"""Isolated UI tests. No network calls to Stripe, mail or production."""
from playwright.sync_api import sync_playwright
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import os, threading, json, pathlib, shutil
os.chdir(pathlib.Path(__file__).resolve().parents[1]/'public')
class Files(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def do_GET(self):
  if self.path in ['/cookies','/integritetspolicy','/kopvillkor','/admin']:self.path+='.html'
  return super().do_GET()
server=ThreadingHTTPServer(('127.0.0.1',0),Files)
threading.Thread(target=server.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(server.server_port)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME') or shutil.which('chromium'))
 for width in [320,390,1440]:
  p=b.new_page(viewport={'width':width,'height':844})
  p.set_default_timeout(3000)
  p.on('pageerror',lambda e: print(e))
  p.route('**/*',lambda r:r.fulfill(json={'live':False}) if '.netlify' in r.request.url else r.continue_() if r.request.url.startswith(base) else r.abort())
  p.goto(base+'/#design')
  p.get_by_text('Endast nödvändiga',exact=True).click()
  p.fill('#name','Al')
  p.click('#tabs button:nth-child(3)')
  p.click('[data-ink="#a52654"]')
  p.fill('#textScale','115')
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  p.fill('#customInk','#bb0077')
  p.fill('#textScale','75')
  assert p.get_attribute('#flat text','fill')=='#bb0077'
  assert float(p.get_attribute('#flat text','font-size'))==39
  assert p.evaluate('''async()=>{let img=new Image();img.src=(await renderPrint(state)).image;await img.decode();let c=document.createElement('canvas');c.width=709;c.height=307;let ctx=c.getContext('2d');ctx.drawImage(img,0,0);let d=ctx.getImageData(310,0,390,307).data;return d.some((v,i)=>i%4===0&&v===187&&d[i+1]===0&&d[i+2]===119)}''')
  p.click('#forward');p.click('#add')
  assert p.get_attribute('.sampleBuy text','fill')=='#bb0077'
  p.click('[data-act=edit0]')
  p.click('#tabs button:nth-child(3)')
  assert p.input_value('#textScale')=='75'
  p.click('#resetScale');p.click('#autoInk')
  assert p.get_attribute('#flat text','fill')=='#16243d'
  assert p.is_hidden('#rowTools')
  p.fill('#name','Alma Lind')
  p.fill('#line2','070')
  p.click('[data-row="1"]')
  p.click('[data-ink="#a52654"]')
  p.fill('#textScale','90')
  p.click('[data-row="2"]')
  assert p.input_value('#textScale')=='100'
  assert p.get_attribute('#autoInk','aria-pressed')=='true'
  p.fill('#customInk','#0077cc')
  p.fill('#textScale','60')
  def styles(selector):
   return p.eval_on_selector_all(selector+' text','els=>els.map(t=>[t.getAttribute("fill"),Number(t.getAttribute("font-size"))])')
  saved=styles('#flat')
  assert saved[0][0]=='#a52654' and saved[1]==['#0077cc',22.8],saved
  assert p.evaluate("""async()=>{
    const img=new Image()
    img.src=(await renderPrint(state)).image
    await img.decode()
    const c=document.createElement('canvas')
    c.width=709;c.height=307
    const ctx=c.getContext('2d')
    ctx.drawImage(img,0,0)
    return [[165,38,84],[0,119,204]].every(([r,g,b],row)=>{
      const data=ctx.getImageData(310,row*153,390,153).data
      return data.some((v,i)=>i%4===0&&v===r&&data[i+1]===g&&data[i+2]===b)
    })
  }""")
  p.click('#forward');p.click('#add')
  assert styles('.sampleBuy')==saved
  p.click('[data-act=edit0]')
  p.click('#tabs button:nth-child(3)')
  assert styles('#flat')==saved
  assert p.inner_text('#scaleValue')=='Olika'
  p.click('[data-row="1"]')
  assert p.input_value('#textScale')=='90'
  p.click('#resetScale');p.click('#autoInk')
  assert styles('#flat')[1]==saved[1]
  p.click('[data-row="0"]')
  p.click('[data-ink="#225549"]')
  p.fill('#textScale','80')
  assert all(color=='#225549' for color,size in styles('#flat'))
  p.click('[data-row="2"]')
  assert p.input_value('#textScale')=='80'
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  p.close()
  print(width,'PASS',flush=True)
