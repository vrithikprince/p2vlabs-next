// Keep the same square crops in the original 768 x 1024 photographs.
const crops = {
  payal: '382 469 318 318',
  palash: '226 477 342 342',
  vrithik: '219 328 356 356',
}

export default function FounderPortrait({id,name}) {
  return (
    <div className="founder-portrait">
      <svg viewBox={crops[id]} role="img" aria-label={name}>
        <image href={'/growth-lab/cast/'+id+'.webp'} width="768" height="1024"/>
      </svg>
      {id==='palash' && (
        <div className="profile-sticker">
          <img src="/growth-lab/aman-gupta.webp" alt="Aman Gupta" width="512" height="242"/>
          <img src="/growth-lab/hum-bhi-kar-lenge.svg" alt="Hum Bhi Kar Lenge!" width="316" height="138"/>
        </div>
      )}
    </div>
  )
}
