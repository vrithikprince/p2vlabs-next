// Paths use the original 768 x 1024 photo coordinates.
const portraits = {
  payal: { position: '0%', box: '382 469 318 318',
    path: 'M380 797L380 781L370 758H421Q418 733 438 727L427 708L432 705L445 728L452 725Q453 706 445 687L457 637L470 591L462 563L460 546L456 531L458 514L453 513L455 496L478 497Q513 472 545 512L566 554L582 595Q625 601 624 655L591 662L589 690L599 693L567 793Z' },
  palash: { position: '50%', box: '226 477 342 342',
    path: 'M220 829L230 789L253 785Q234 759 273 731L263 707L269 704L281 724L294 694Q323 679 336 636Q352 608 383 600L373 579L370 556Q348 528 384 502Q405 484 444 504Q461 514 455 558Q470 554 452 586L476 599Q505 591 528 622Q542 648 534 682L532 727L541 789L569 790V830Z M304 790L322 764L335 729L364 701L379 763L391 772L340 786Z' },
  vrithik: { position: '100%', box: '219 328 356 356',
    path: 'M263 695L315 680L348 687Q356 629 346 610Q349 574 368 531L364 515L375 503Q355 507 335 476L329 474L333 461L324 454L326 441L317 416L298 422Q291 396 331 369Q375 336 407 373Q426 391 419 441L431 470L446 465L451 484Q518 522 515 559L510 693Z' },
}

export default function FounderPortrait({id,name}) {
  const {position,box,path}=portraits[id]
  const clip='portrait-'+id
  return (
    <div className="founder-portrait">
      <svg viewBox={box} role="img" aria-label={name} style={{backgroundPosition:position+' center'}}>
        <defs><clipPath id={clip}><path d={path} clipRule="evenodd"/></clipPath></defs>
        <path d={path} stroke="white" strokeWidth="10" strokeLinejoin="round" fill="none"/>
        <image href={'/growth-lab/cast/'+id+'.webp'} width="768" height="1024" clipPath={'url(#'+clip+')'}/>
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
