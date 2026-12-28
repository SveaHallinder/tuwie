import {PDFDocument} from 'pdf-lib'
import {PNG} from 'pngjs'
import Sftp from 'ssh2-sftp-client'
export function normalize(image){
 if(typeof image!=='string'||!image.startsWith('data:image/png;base64,'))throw Error()
 const b=Buffer.from(image.slice(22),'base64')
 if(b.length<60||b.readUInt32BE(16)!==709||b.readUInt32BE(20)!==307||b[24]!==8||![2,6].includes(b[25])||b[28])throw Error()
 const png=PNG.sync.read(b)
 return PNG.sync.write(png).toString('base64')
}
export async function proof(image){
 const {data,width:w,height:h}=PNG.sync.read(Buffer.from(image,'base64'))
 if(w!==709||h!==307)throw Error("Invalid label dimensions")
 const k=24,W=w+k*2,H=h+k*2,raw=Buffer.alloc(W*H*4)
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
 const a=(Math.max(0,Math.min(h-1,y-k))*w+Math.max(0,Math.min(w-1,x-k)))*4
 raw.writeUInt32BE(data.readUInt32BE(a),(y*W+x)*4)
 }
 const doc=await PDFDocument.create(),u=72/25.4,page=doc.addPage([32*u,15*u])
 page.setTrimBox(u,u,30*u,13*u);page.setBleedBox(0,0,32*u,15*u)
 page.drawImage(await doc.embedPng(PNG.sync.write({width:W,height:H,data:raw})),{x:0,y:0,width:32*u,height:15*u})
 return Buffer.from(await doc.save())
}

// Tuwie account sheet from Markbladet. Credentials stay on the server.
const account = {CUSTOMER:'63', USER:'198', PRODUCT:'286', DELIVERY:'110', LOGIN:'Tuwie'}
const productionRef = /^TW[A-F0-9]{14}$/
const sampleRef = /^TEST[A-F0-9]{10}$/
const matches = e => Object.entries(account).every(([k,v]) =>
  e['PREPRI_'+k] === undefined || e['PREPRI_'+k] === v)

function fingerprint(value=''){
  if (/^[a-f0-9]{64}$/i.test(value)) return value.toLowerCase()
  if (/^SHA256:[A-Za-z0-9+/]{43}=?$/.test(value))
    return Buffer.from(value.slice(7),'base64').toString('hex')
  return null
}
const connected = e => Boolean(matches(e) && e.PREPRI_PASSWORD && fingerprint(e.PREPRI_HOST_SHA256))
export const pressReady = e => connected(e) && e.PREPRI_APPROVED === 'yes' && e.PREPRI_NON_PRINT_CONFIRMED !== 'yes'

function field(value,optional=false){
  if (optional && value==null) return ''
  if (typeof value !== 'string' || (!optional && !value.trim()) ||
      /[\x00-\x1f\x7f\ufffe\uffff\ud800-\udfff]/u.test(value)) throw Error('Invalid XML field')
  return value.trim().replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
}

function plan(o,e,sample){
  if (!matches(e) || typeof o.number !== 'string' ||
      !(sample ? sampleRef : productionRef).test(o.number) ||
      (sample ? o.paid!==false : o.paid!==true) ||
      !Array.isArray(o.images) || !o.images.length || o.images.length>10)
    throw Error('Invalid print order')
  const a=o.ship?.address
  const zip=a?.postal_code?.trim().replaceAll(' ','')
  if(a?.country!=='SE'||!/^\d{5}$/.test(zip))throw Error('Invalid delivery address')
  const files=Array.from(o.images,(image,i)=>{
    if(typeof image!=='string'||!image.length)throw Error('Missing image')
    const name=o.number+'_'+(i+1)
    return {image,name,filename:name+'.pdf'}
  })
  // Each line is a complete set of 135 labels. Never combine separate sets on one sheet.
  const lines=files.map(f=>[
    '<OrderLine><ProductId>'+account.PRODUCT+'</ProductId><ArticleNumber/>',
    '<DocumentName>'+f.name+'</DocumentName><Pages>1</Pages><QuantityOrdered>1</QuantityOrdered>',
    '<Printfile>'+f.filename+'</Printfile></OrderLine>'
  ].join('')).join('\n')
  const xml=[
    '<?xml version="1.0" encoding="utf-8"?>','<Order>',
    '<CustomerId>'+account.CUSTOMER+'</CustomerId><UserId>'+account.USER+'</UserId><CustomerNo/>',
    '<EmailAddress>'+field(e.SHOP_EMAIL)+'</EmailAddress>',
    '<OrderReference>'+o.number+'</OrderReference><OrderComment/>',
    '<DeliveryOptionId>'+account.DELIVERY+'</DeliveryOptionId>',
    '<DeliveryAddress><RecipientLine1>'+field(o.ship.name)+'</RecipientLine1>',
    '<AddressLine1>'+field(a.line1)+'</AddressLine1><AddressLine2>'+field(a.line2,true)+'</AddressLine2>',
    '<PostalCode>'+zip+'</PostalCode><City>'+field(a.city)+'</City><Country>SE</Country>',
    '</DeliveryAddress><DeliverySmsNotification/><OrderLines>',lines,'</OrderLines></Order>'
  ].join('\n')
  return {files,xml}
}
export const manifest=(o,e)=>plan(o,e,false).xml

async function build(o,e,sample){
  const {files,xml}=plan(o,e,sample)
  const batch=[]
  for(const f of files) batch.push({name:f.filename,data:await proof(f.image)})
  batch.push({name:o.number+'.xml',data:Buffer.from(xml,'utf8')})
  return batch
}

async function transfer(batch,e,client=new Sftp()){
  const pin=fingerprint(e.PREPRI_HOST_SHA256)
  try {
    await client.connect({host:'drop.markbladet.se',port:2222,hostHash:'sha256',
      hostVerifier:hash=>Boolean(pin && hash===pin),username:account.LOGIN,
      password:e.PREPRI_PASSWORD,readyTimeout:7000,retries:0})
    // Prepri watches the root. Publish the XML last, using a single rename.
    for(const {name,data} of batch){
      const target=name.endsWith('.xml') ? name+'.part' : name
      await client.put(data,target,{writeStreamOptions:{flags:'wx'}})
      if((await client.stat(target)).size!==data.length)throw Error('Incomplete file')
      if(target!==name)await client.rename(target,name)
    }
  } finally {await client.end().catch(()=>{})}
}

export async function dispatch(o,e,client){
  if(!pressReady(e)||e.PREPRI_LIVE!=='yes'||e.SHOP_OPEN!=='yes'||e.SHOP_APPROVED!=='yes')
    throw Error('Production disabled')
  await transfer(await build(o,e,false),e,client)
}

// No order object or address from checkout is accepted by the sample path.
export async function sampleFiles(number,images){
  return build({number,images,paid:false,ship:{name:'Tuwie TEST',
    address:{line1:'Testgatan 1',postal_code:'123 45',city:'Teststad',country:'SE'}}},
    {SHOP_EMAIL:'test@example.invalid'},true)
}
export async function sendSample(number,images,e,client){
  if(!connected(e)||e.PREPRI_NON_PRINT_CONFIRMED!=='yes'||
      [e.PREPRI_APPROVED,e.PREPRI_LIVE,e.SHOP_OPEN].some(x=>x && x!=='no'))
    throw Error('Sample transfer disabled')
  await transfer(await sampleFiles(number,images),e,client)
}

// Status 2 means packed and freight booked. It does not confirm handover.
export async function lookup(number,e,request=fetch){
  if(!e.PREPRI_API_KEY)return {state:'unconfigured'}
  if(!matches(e)||typeof number!=='string'||!(productionRef.test(number)||sampleRef.test(number)))
    return {state:'mismatch'}
  try{
    const result=await request('https://markbladetdigitaltryck.powerinit.com/api/prepri/orderbyreference/'+number,{
      headers:{Authorization:'APIKEY '+e.PREPRI_API_KEY,CustomerId:account.CUSTOMER,Accept:'application/json'},
      redirect:'error',signal:AbortSignal.timeout(6000)})
    if(result.status===404)return {state:'missing'}
    if(!result.ok)return {state:'unavailable'}
    const record=await result.json()
    if(record?.ErrorMessage==='Unknown OrderReference')return {state:'missing'}
    if(record?.ErrorMessage)return {state:'unavailable'}
    if(record.reference!==number||![-1,0,1,2].includes(record.status))return {state:'mismatch'}
    const date=Date.parse(record.statusChanged)
    return {state:['cancelled','received','printing','packed'][record.status+1],changed:Number.isFinite(date)?date:null}
  }catch{return {state:'unavailable'}}
}
