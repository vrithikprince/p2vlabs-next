// Generate the site's icons and link card from the same vector as the masthead.
// Next 14 joins file URLs with Windows backslashes when locating its font
// and WASM files. Resolve those asset URLs in this generator process only.
if (process.platform === 'win32') {
  const { registerHooks } = await import('node:module')
  registerHooks({
    load(url, context, next) {
      const mod = next(url, context)
      if (url.endsWith('/@vercel/og/index.node.js')) {
        mod.source = mod.source.toString().replace(
          /join\(import\.meta\.url, "\.\.\/([^"]+)"\)/g,
          'new URL("./$1", import.meta.url)'
        )
      }
      return mod
    }
  })
}
const { ImageResponse } = await import('next/og.js')
import React from 'react'
import { readFile, writeFile } from 'node:fs/promises'
const asset = name => new URL('../public/' + name, import.meta.url)
const mark = await readFile(asset('growth-lab/mark.svg'), 'utf8')
const art = 'data:image/svg+xml;base64,' + Buffer.from(mark).toString('base64')
const el = React.createElement
const box = (style,...children) => el('div',{style:{display:'flex', ...style}},...children)
const logo = width => el('img',{src:art,width,height:Math.round(width*76/64)})
async function render(node,width,height=width) {
  return Buffer.from(await new ImageResponse(node,{width,height}).arrayBuffer())
}
const navy = '#101633'
const icon = size => render(box({width:size,height:size,alignItems:'center',justifyContent:'center',backgroundColor:navy},logo(Math.round(size*.72))),size)
for (const [name,size] of [['icon.png',512],['apple-icon.png',180]]) await writeFile(asset(name),await icon(size))
const sizes=[16,32,48], frames=await Promise.all(sizes.map(icon))
const header=Buffer.alloc(6+16*frames.length)
header.writeUInt16LE(1,2)
header.writeUInt16LE(frames.length,4)
let offset=header.length
frames.forEach((frame,i)=>{
  const pos=6+16*i
  header[pos]=header[pos+1]=sizes[i]
  header.writeUInt16LE(1,pos+4)
  header.writeUInt16LE(32,pos+6)
  header.writeUInt32LE(frame.length,pos+8)
  header.writeUInt32LE(offset,pos+12)
  offset+=frame.length
})
await writeFile(asset('favicon.ico'),Buffer.concat([header,...frames]))
const tile=mark.replace('0 0 64 76','-12 -6 88 88').replace(/(<svg[^>]+>)/,'$1<rect x="-12" y="-6" width="88" height="88" rx="16" fill="#101633"/>')
for(const name of ['icons/icon.svg','icons/icon-16.svg'])await writeFile(asset(name),tile)
const card=box({width:1200,height:630,padding:72,alignItems:'center',justifyContent:'space-between',backgroundImage:'linear-gradient(135deg, #263ebb, #0c122c)',color:'white'},
 box({flexDirection:'column'},
 box({fontSize:36,color:'#ceff35'},'PIXELS TO VISUALS'),
 box({fontSize:150,letterSpacing:-10,fontWeight:900},'P2V Labs'),
 box({fontSize:48,marginTop:22},'SEO, AEO & Online Growth'),
 box({fontSize:30,marginTop:44,color:'#ceff35'},'p2vlabs.in')),
 box({backgroundColor:navy,borderRadius:180,width:336,height:336,alignItems:'center',justifyContent:'center',border:'2px solid #a4bcff'},logo(208)))
await writeFile(asset('growth-lab/share.png'),await render(card,1200,630))
