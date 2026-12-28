// SEK. Every second pack completes a pair, regardless of design.
;(()=>{
 const single=199,pair=349
 const line=i=>i%2===0?single:pair-single
 const total=n=>Math.floor(n/2)*pair+(n%2)*single
 globalThis.TuwiePricing=Object.freeze({single,pair,line,total})
})()
