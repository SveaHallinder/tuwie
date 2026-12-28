import terms from './terms.mjs'
import '../public/config.js'
import '../public/commerce.js'
export function policies(e,live){
 const c=globalThis.TuwieConfig
 const who=[c.seller,'Org.nr '+c.registration,'Momsnr '+c.vat,c.address,c.email,c.phone,c.fTax?'Godkänd för F-skatt':''].filter(Boolean).join(' · ')
 return {live,terms,seller:who,email:c.email}
}
