const vm=require('node:vm');const fs=require('node:fs');const assert=require('node:assert/strict')
const script=fs.readFileSync(require('node:path').join(__dirname,'../public/designer-mobil.js'),'utf8')
function run(s){
 const mqListeners=[],events={},scrollEvents={},timers={}
 function listener(store,k,v){(store[k]??=[]).push(v)}
 let direct=0,seq=0,resize,intersect
 const photo={dataset:{view:'3'}}
 const slides=[3,0,1,2].map(view=>({dataset:{view:String(view)}}))
 const dots=slides.map(()=>({classList:{toggle(_,v){this.active=v}}}))
 const scroller={children:slides,clientWidth:350,scrollLeft:0,scrollTo({left}){this.scrollLeft=left},addEventListener(k,v){listener(scrollEvents,k,v)}}
 const studio={hidden:false,classList:{toggle(k,v){this[k]=v}}}
 const add={textContent:'Lägg i varukorgen · 199 kr',onclick:()=>direct++,setAttribute(k,v){this[k]=v},removeAttribute(k){delete this[k]}}
 const choices=[{value:'1',checked:true,addEventListener(k,v){this[k]=v}},{value:'2',checked:false,addEventListener(k,v){this[k]=v}}]
 const dialog={open:false,querySelectorAll:()=>choices,showModal(){this.open=true},close(){this.open=false}}
 const pre={},work={append(n){n.parentElement=this}},dock={querySelector:()=>pre,append(n){n.parentElement=this}}
 pre.parentElement=dock
 const find={hidden:true},toggle={setAttribute(k,v){this[k]=v}},search={value:''}
 const showSheet={click(){this.opened=true}},enlarge={click(){this.opened=true}}
 const ids={sceneGallery:scroller,miniPreview:{hidden:true},studio,miniEnlarge:{},enlarge,galleryPrev:{},galleryNext:{},galleryDots:{children:dots},add,quantityDialog:dialog,quantityPrice1:{},quantityPrice2:{},quantityConfirm:{},quantityClose:{},quantitySheet:{},showSheet}
 const selectors={'#dock':dock,'#studio .work':work,'#find':find,'#findToggle':toggle,'#search':search,'#add':add,'#studio .stage':{},'.photo':photo}
 const mq={matches:true,addEventListener(k,v){mqListeners.push(v)}}
 const ctx={$:id=>ids[id],document:{querySelector:q=>selectors[q]},matchMedia:q=>q.includes('prefers-reduced')?{matches:false}:mq,
  window:{addEventListener(k,v){listener(events,k,v)}},ResizeObserver:class{constructor(cb){resize=cb}observe(){}},IntersectionObserver:class{constructor(cb){intersect=cb}observe(){}},MutationObserver:class{constructor(cb){}observe(){}},
  setTimeout(fn){timers[++seq]=fn;return seq},clearTimeout(n){delete timers[n]},requestAnimationFrame:fn=>fn(),scrollY:0,pickedView:false,
  object(view,fromGallery){photo.dataset.view=String(view);ctx.window.selectMobileScene(view,fromGallery)},state:{name:'Alma',packs:1},edit:-1,cart:[],packCount:()=>0,packs:s=>s.packs===2?2:1,addedPrice:n=>n===1?199:349}
 vm.runInNewContext(s,ctx)
 assert.equal(add.textContent,'Lägg i varukorgen');assert.equal(pre.parentElement,work);assert.equal(find.hidden,false)
 assert.equal(typeof ids.galleryNext.onclick,'function');assert.equal(typeof events.scroll[0],'function')
 ids.galleryNext.onclick();assert.equal(photo.dataset.view,'0');assert.equal(scroller.scrollLeft,350);assert.equal(dots[1].classList.active,true)
 ids.galleryPrev.onclick();assert.equal(photo.dataset.view,'3');assert.equal(scroller.scrollLeft,0)
 scroller.scrollLeft=700;scrollEvents.scroll[0]();Object.values(timers).forEach(fn=>fn());assert.equal(photo.dataset.view,'1');assert.equal(dots[2].classList.active,true)
 ctx.scrollY=160;events.scroll.forEach(fn=>fn());assert.equal(studio.classList.editingCompact,true);assert.equal(add['aria-haspopup'],'dialog')
 add.onclick();assert.equal(dialog.open,true);assert.equal(direct,0)
 choices[0].checked=false;choices[1].checked=true;choices[1].change();assert.equal(ids.quantityConfirm.textContent,'Lägg i varukorgen · 349 kr')
 ids.quantityConfirm.onclick();assert.equal(ctx.state.packs,2);assert.equal(direct,1);assert.equal(dialog.open,false)
 ctx.scrollY=0;events.scroll.forEach(fn=>fn());assert.equal(studio.classList.editingCompact,false)
 add.onclick();assert.equal(direct,2)
 ctx.scrollY=180;events.scroll.forEach(fn=>fn());assert.equal(studio.classList.editingCompact,true)
 mq.matches=false;mqListeners.forEach(fn=>fn());assert.equal(studio.classList.editingCompact,false)
}
run(script)
console.log('PASS mobile studio: whole script, arrows, dots, swipe, collapse, quantity dialog, restore')
