import {PNG} from 'pngjs'
// Render the rounded, rotated preview into an opaque email image for mobile clients.
export function mailPanel(raw){
 const src=PNG.sync.read(Buffer.from(raw,'base64'))
 if(src.width!==709||src.height!==307)throw Error('Fel format')
 const data=Buffer.alloc(720*326*4),a=.066,c=Math.cos(a),s=Math.sin(a)
 for(let y=0;y<326;y++)for(let x=0;x<720;x++){
  const u=(x-360)*c-(y-163)*s,v=(x-360)*s+(y-163)*c
  const dx=Math.abs(u)-194,dy=Math.abs(v)-67
  const d=Math.hypot(Math.max(0,dx),Math.max(0,dy))+Math.min(0,Math.max(dx,dy))-30
  const i=(720*y+x)*4,shade=1-.13*Math.exp(-Math.max(0,d+Math.min(1,-v/80)*7)/11)
  data[i]=Math.round(227*shade);data[i+1]=Math.round(237*shade);data[i+2]=Math.round(248*shade);data[i+3]=255
  if(d>=0)continue
  const j=(Math.floor((v+97)*307/194)*709+Math.floor((u+224)*709/448))*4
  const alpha=src.data[j+3]/255
  for(let k=0;k<3;k++)data[i+k]=Math.round(255*(1-alpha)+src.data[j+k]*alpha)
 }
 return {size:3,qty:3,panel:true,image:'data:image/png;base64,'+PNG.sync.write({width:720,height:326,data},{colorType:2}).toString('base64')}
}
