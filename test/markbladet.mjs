import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {once} from 'node:events'
import ssh from 'ssh2'
import Sftp from 'ssh2-sftp-client'
import {PDFDocument} from 'pdf-lib'
import {normalize,dispatch,manifest,pressReady,sampleFiles,sendSample,lookup} from '../lib/press.mjs'

const images=await Promise.all(['Alma','Leo'].map(async name=>normalize('data:image/png;base64,'+
  (await readFile(new URL('./fixtures/'+name+'.png',import.meta.url))).toString('base64'))))
const ref='TEST0123456789'
const order={paid:true,number:'TW0123456789ABCD',images,email:'customer@example.invalid',
  ship:{name:'Ägir & Åsa <A>',address:{line1:'Test 1',line2:'c/o A & B',city:'Örebro',postal_code:'123 45',country:'SE'}}}
const env={SHOP_EMAIL:'shop@example.invalid',PREPRI_PASSWORD:'local',PREPRI_HOST_SHA256:'a'.repeat(64),PREPRI_NON_PRINT_CONFIRMED:'yes'}
const live={...env,SHOP_APPROVED:'yes',PREPRI_APPROVED:'yes',PREPRI_LIVE:'yes',SHOP_OPEN:'yes',PREPRI_NON_PRINT_CONFIRMED:'no'}

test('IDs, XML escaping, post code and privacy',()=>{
  const xml=manifest(order,env)
  for(const [key,value] of Object.entries({CustomerId:63,UserId:198,ProductId:286,DeliveryOptionId:110,
    OrderReference:order.number,PostalCode:'12345',RecipientLine1:'Ägir &amp; Åsa &lt;A&gt;',AddressLine2:'c/o A &amp; B'}))
    assert.ok(xml.includes('<'+key+'>'+value+'</'+key+'>'))
  assert.ok(!xml.includes('customer@')&&!xml.includes('Printfile2'))
  for(const change of [{paid:false},{number:'../test'},{images:[]},{ship:{...order.ship,name:'a\0b'}},
      {ship:{...order.ship,address:{...order.ship.address,country:'NO'}}},
      {ship:{...order.ship,address:{...order.ship.address,postal_code:'abc'}}}])
    assert.throws(()=>manifest({...order,...change},env))
})
test('one set, same design twice, two different sets',async()=>{
  for(const list of [[images[0]],[images[0],images[0]],images]){
    const files=await sampleFiles(ref,list)
    const xml=files.pop().data.toString()
    assert.equal(files.length,list.length)
    assert.equal(xml.match(/<QuantityOrdered>1<\/QuantityOrdered>/g).length,list.length)
    for(const f of files){
      assert.ok(xml.includes('<Printfile>'+f.name+'</Printfile>'))
      const doc=await PDFDocument.load(f.data)
      assert.equal(doc.getPageCount(),1)
      const p=doc.getPage(0)
      for(const [box,want] of [[p.getMediaBox(),[0,0,32,15]],[p.getBleedBox(),[0,0,32,15]],[p.getTrimBox(),[1,1,30,13]]])
        assert.deepEqual([box.x,box.y,box.width,box.height].map(n=>Math.round(n*25.4/72*100)/100),want)
    }
  }
})
test('test and live gates fail closed before any network access',async()=>{
  let connected=false
  const stop={connect:async()=>{connected=true;throw Error()},end:async()=>{}}
  for(const k of ['PREPRI_LIVE','PREPRI_APPROVED','SHOP_APPROVED','SHOP_OPEN','PREPRI_PASSWORD','PREPRI_HOST_SHA256'])
    await assert.rejects(dispatch(order,{...live,[k]:''},stop))
  for(const k of ['PREPRI_CUSTOMER','PREPRI_USER','PREPRI_PRODUCT','PREPRI_DELIVERY','PREPRI_LOGIN'])
    assert.equal(pressReady({...live,[k]:'wrong'}),false)
  for(const bad of [{...env,PREPRI_NON_PRINT_CONFIRMED:''},live,{...env,PREPRI_LIVE:'yes'}])
    await assert.rejects(sendSample(ref,images,bad,stop))
  await assert.rejects(sendSample(order.number,images,env,stop))
  await assert.rejects(dispatch({...order,number:ref},live,stop))
  await assert.rejects(dispatch({...order,images:[images[0],'invalid']},live,stop))
  assert.equal(connected,false)
})
test('a short write prevents XML publication',async()=>{
  const names=[]
  const client={async connect(){},async put(data,name){names.push(name)},async stat(){return {size:0}},async end(){}}
  await assert.rejects(dispatch(order,live,client),/Incomplete/)
  assert.deepEqual(names,[order.number+'_1.pdf'])
})
test('status mapping, missing, mismatch, network failure',async()=>{
  const config={PREPRI_API_KEY:'local'}
  for(const [status,state] of [[-1,'cancelled'],[0,'received'],[1,'printing'],[2,'packed'],[3,'mismatch']]){
    let headers
    const result=await lookup(ref,config,async (url,options)=>{
      headers=options.headers
      assert.equal(url,'https://markbladetdigitaltryck.powerinit.com/api/prepri/orderbyreference/'+ref)
      return Response.json({status,reference:ref,statusChanged:'2026-12-01T10:00:00Z'})
    })
    assert.equal(headers.CustomerId,'63')
    assert.equal(headers.Authorization,'APIKEY local')
    assert.equal(result.state,state)
  }
  assert.equal((await lookup(ref,{})).state,'unconfigured')
  assert.equal((await lookup(ref,config,async()=>Response.json({ErrorMessage:'Unknown OrderReference'}))).state,'missing')
  assert.equal((await lookup(ref,config,async()=>Response.json({ErrorMessage:'Login error'}))).state,'unavailable')
  assert.equal((await lookup(ref,config,async()=>Response.json({status:2,reference:'other'}))).state,'mismatch')
  assert.equal((await lookup(ref,config,async()=>new Response(null,{status:404}))).state,'missing')
  assert.equal((await lookup(ref,config,async()=>{throw Error()})).state,'unavailable')
})
test('loopback SFTP uploads exact PDF bytes, refuses overwrite and publishes XML last',{timeout:15000},async t=>{
  const key=ssh.utils.generateKeyPairSync('ed25519')
  const pin=createHash('sha256').update(ssh.utils.parseKey(key.private).getPublicSSH()).digest('base64').replace(/=+$/,'')
  const files=new Map(),closed=[]
  const {OPEN_MODE,STATUS_CODE}=ssh.utils.sftp
  const server=new ssh.Server({hostKeys:[key.private]},c=>{
    c.on('error',()=>{})
    c.on('authentication',ctx=>ctx.username==='Tuwie'&&ctx.method==='password'&&ctx.password==='local'?ctx.accept():ctx.reject())
    c.on('ready',()=>c.on('session',accept=>accept().on('sftp',start=>{
      const s=start(),ok=id=>s.status(id,STATUS_CODE.OK),fail=id=>s.status(id,STATUS_CODE.FAILURE)
      s.on('OPEN',(id,path,flags)=>{
        if(!(flags&OPEN_MODE.EXCL)||files.has(path)||path.includes('/'))return fail(id)
        files.set(path,Buffer.alloc(0))
        s.handle(id,Buffer.from(path))
      })
      s.on('WRITE',(id,h,offset,data)=>{
        const path=h.toString(),old=files.get(path)
        if(old.length!==offset)return fail(id)
        files.set(path,Buffer.concat([old,data]))
        ok(id)
      })
      s.on('CLOSE',(id,h)=>{closed.push(h.toString());ok(id)})
      s.on('STAT',(id,path)=>files.has(path)?s.attrs(id,{size:files.get(path).length,mode:0o100600}):fail(id))
      s.on('RENAME',(id,src,dst)=>{
        if(!files.has(src)||files.has(dst))return fail(id)
        files.set(dst,files.get(src));files.delete(src);ok(id)
      })
    })))
  })
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  t.after(()=>server.close())
  class LocalClient extends Sftp {
    connect(opts){
      assert.equal(opts.host,'drop.markbladet.se')
      assert.equal(opts.port,2222)
      return super.connect({...opts,host:'127.0.0.1',port:server.address().port})
    }
  }
  const config={...env,PREPRI_HOST_SHA256:'SHA256:'+pin}
  await assert.rejects(sendSample(ref,images,env,new LocalClient()))
  assert.equal(files.size,0)
  await sendSample(ref,images,config,new LocalClient())
  assert.deepEqual(closed,[ref+'_1.pdf',ref+'_2.pdf',ref+'.xml.part'])
  assert.deepEqual([...files.keys()],[ref+'_1.pdf',ref+'_2.pdf',ref+'.xml'])
  const xml=files.get(ref+'.xml').toString()
  assert.ok(xml.includes('<OrderReference>'+ref+'</OrderReference>'))
  for(let n=1;n<=2;n++){
    const name=ref+'_'+n+'.pdf'
    assert.ok(xml.includes('<Printfile>'+name+'</Printfile>'))
    assert.equal((await PDFDocument.load(files.get(name))).getPageCount(),1)
  }
  await assert.rejects(sendSample(ref,images,config,new LocalClient()))
  assert.equal(closed.length,3)
  await dispatch(order,{...live,PREPRI_HOST_SHA256:config.PREPRI_HOST_SHA256},new LocalClient())
  assert.equal(files.get(order.number+'.xml').toString(),manifest(order,live))
})
