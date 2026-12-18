export async function post(data, onRetry, request=fetch) {
  const scan=data.action==='scan'||data.action==='continue'
  const body=JSON.stringify(data)
  for (let attempt=0;attempt<2;attempt++) {
    const controller=new AbortController()
    const timer=setTimeout(()=>controller.abort(),32000)
    let response, result
    try {
      response=await request('/api/audit',{
        method:'POST',headers:{'Content-Type':'application/json'},body,signal:controller.signal
      })
      result=await response.json()
    } catch {
      // Mobile browsers can lose the connection before or during body download.
    } finally {
      clearTimeout(timer)
    }
    if(response?.ok && (scan ? result?.report || result?.ticket : result?.sent)) return result
    if(response && !response.ok && typeof result?.error==='string') throw Error(result.error)
    if(!scan) throw Error('Delivery could not be confirmed. Check your inbox before trying again.')
    if(response?.status===429) throw Error('Too many requests. Please try again in 15 minutes.')
    if(response && !response.ok && ![408,502,503,504].includes(response.status))
      throw Error('The audit service returned HTTP '+response.status+'. Please try again later.')
    if(!attempt) {
      onRetry?.()
      await new Promise(resolve=>setTimeout(resolve,900))
      continue
    }
    const next=data.action==='continue'?'Resume from your saved progress.':'Run the audit again with the same domain.'
    throw Error('The connection to Pip was interrupted. Check your connection. '+next)
  }
}
