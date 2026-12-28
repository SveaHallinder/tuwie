// SEK. Every second pack completes a pair, regardless of design.
;(()=>{
 const single=199,pair=349
 const line=i=>i%2===0?single:pair-single
 const total=n=>Math.floor(n/2)*pair+(n%2)*single
 globalThis.TuwiePricing=Object.freeze({single,pair,line,total})
})()
// Historic checkout records did not include prices before the new tariff.
globalThis.TuwieHistory=Object.freeze({
 line:entry=>entry.price??[99,149,219,179][entry.qty],
 prices:draft=>draft.prices??draft.images.map(()=>179)
})
