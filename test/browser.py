"""Isolated UI tests. No network calls to Stripe, mail or production."""
from playwright.sync_api import sync_playwright
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import os, threading, json, pathlib, shutil, subprocess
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
  for mode,n in [('demo',2),('payment',1),('payment',2),('sandbox',2),('split',2)]:
   trial=mode=='sandbox'
   live=mode!='demo'
   errors=[];sent=[];external=[];missing_status=False
   p=b.new_page(viewport={'width':width,'height':844})
   p.set_default_timeout(5000)
   p.on('pageerror',lambda e: errors.append(str(e)))
   p.on('response',lambda r: errors.append(str(r.status)+' '+r.url) if r.status>=400 and r.url!=base+"/.netlify/functions/session" else None)
   p.on('console',lambda m:errors.append('name in console') if 'Demo Q' in m.text else errors.append(m.text[:160]) if m.type=="error" and not (p.url==base+"/admin" and "401" in m.text) else None)
   purchase={}
   def respond(r):
    url=r.request.url
    if 'Demo%20Q' in url or 'Demo+Q' in url:errors.append('name in URL')
    if url.startswith('https://checkout.stripe.com/'):
     return r.fulfill(status=303,headers={'Location':base+('/?testorder=cs_test_0123456789ABCDEF' if trial else '/?tack='+purchase['checkout']['id'])})
    if not url.startswith(base):
     external.append(url.split('/')[2]);return r.abort()
    if url==base+'/.netlify/functions/session':return r.fulfill(status=401,json={'ok':False})
    if '/.netlify/functions/shop' in url:
     if 'session=' in url:return r.fulfill(json=dict(confirmed=True,sweden=True,packs=n))
     if 'check=' in url:
      assert url.endswith('?check='+purchase['checkout']['id'])
      return r.fulfill(json=purchase['receipt'])
     if r.request.method=='POST':
      sent.append(r.request.post_data_json)
      if trial:return r.fulfill(json=dict(url='https://checkout.stripe.com/demo'))
      result=subprocess.run(['node','../test/purchase.mjs',mode],input=r.request.post_data,
                            text=True,stdout=subprocess.PIPE,timeout=12,check=True)
      purchase.update(json.loads(result.stdout))
      return r.fulfill(json=purchase['checkout'])
     if missing_status:return r.fulfill(json={})
     return r.fulfill(json=dict(live=live,seller='Exempelbutik'))
    return r.continue_()
   p.route('**/*',respond)
   try:
    def content(selector):return p.inner_text(selector).replace('\xa0',' ')
    p.goto(base+('/?stripeprov=1' if trial else '/'))
    p.get_by_text('Endast nödvändiga',exact=True).click()
    def check_offers(available):
     p.evaluate('() => shopData')
     offers=json.loads(p.text_content('#productData'))['offers']
     assert [o['price'] for o in offers]==[199,349]
     assert all(o.get('availability')==('https://schema.org/InStock' if available else None) for o in offers)
     assert not p.locator('img[alt="Klarna"]').count()
    check_offers(live and not trial)
    if mode=='demo':
     # Example text must only illustrate designs, even after changing the motif.
     for selector in ['#tiles .choose','#looks .lookCard','#trio button']:
      p.locator(selector).first.click()
      assert p.input_value('#name')==''
      p.click('#add')
      assert p.locator('#name:focus[aria-invalid=true]').count() and not p.locator('#purchase[open]').count()
      p.goto(base+'/')
     # A customer may actually have the same name as a former sample.
     p.fill('#quick','Alma Lind')
     p.locator('#trio button').first.click()
     assert p.input_value('#name')=='Alma Lind'
     p.click('#add');p.click('[data-act=pay]')
     p.wait_for_selector('#finishBuy')
     # Carts saved by the old designer might still carry the example automatically.
     p.evaluate('''() => {
      const saved=JSON.parse(sessionStorage.tuwie135)
      delete saved[0].nameConfirmed
      sessionStorage.tuwie135=JSON.stringify(saved)
     }''')
     p.goto(base+'/?legacy=1#varukorg')
     p.click('[data-act=pay]')
     p.wait_for_selector('#name:focus')
     assert 'Kontrollera namnet' in content('#nameHint') and not p.locator('#purchase[open]').count()
     p.click('#add');p.click('[data-act=pay]')
     p.wait_for_selector('#finishBuy')
     p.evaluate("sessionStorage.removeItem('tuwie135')")
     p.goto(base+'/')
     p.click('#openArt')
     p.set_input_files('#upload','../test/fixtures/Leo.png')
     p.click('#asFull');p.click('#add')
     p.wait_for_selector('.basketName')
     assert 'Egen bild' in content('.basketName')
     missing_status=True
     p.goto(base+'/?offline=1#varukorg')
     check_offers(False)
     p.click('[data-act=pay]')
     p.wait_for_selector('.feedbackBuy')
     assert 'Ladda om' in content('.feedbackBuy') and not sent
     missing_status=False
     p.evaluate("sessionStorage.removeItem('tuwie135')")
     p.goto(base+'/?fresh=1')
    p.click('.intro .cta')
    assert not p.input_value('#name')
    p.fill('#name','   ');p.click('#add')
    assert p.locator('#name:focus[aria-invalid=true]').count() and not sent
    assert not p.is_visible('#purchase') and not p.evaluate('sessionStorage.tuwie135')
    p.fill('#name','Demo Q')
    assert p.is_checked('[name=packs][value="1"]')
    if n==2 and mode!="split":p.check('[name=packs][value="2"]')
    price='199 kr' if n==1 else '349 kr'
    if mode=='split':
     p.click('#add');p.click('[data-act=new]');p.fill('#name','Demo Q2');p.check('[name=packs][value="1"]')
    else:assert price in content('#add')
    if mode=='split':assert '150 kr' in content('#add')
    p.click('#add')
    if mode=='split':
     assert '349 kr' in content('.baseBuy')
     p.click('[data-act=del0]');assert '199 kr' in content('.baseBuy')
     p.click('[data-act=undo]');assert '349 kr' in content('.baseBuy')
    p.click('[data-act=pay]')
    button='#realPay' if live else '#finishBuy'
    p.wait_for_selector(button)
    assert not p.locator('.paymentNote img[alt="Klarna"]').count()
    assert p.is_enabled(button)
    if width<=820:
     assert not p.locator('.summaryBuy').evaluate('el=>el.open')
     p.click('.summaryBuy summary')
     p.wait_for_selector('.summaryBuy .basketName')
    assert 'Demo Q' in content('.summaryBuy'),content('.summaryBuy')
    assert content('.summaryBuy').count(price)==1
    assert ('39,80 kr' if n==1 else '69,80 kr') in content('.summaryBuy')
    if live and not trial:assert 'Exempelbutik' in content('#checkoutSeller')
    if not live:
     assert not p.is_checked('#saveDemo')
     p.click(button)
     assert p.locator('#buymail:focus[aria-invalid=true]').count() and not sent
     p.click('[data-act=fill]')
     p.fill('#buyzip','123')
     p.click(button)
     assert p.locator('#buyzip:focus[aria-invalid=true]').count() and not sent
     p.fill('#buyzip','123 45')
    p.check('#proofOk');p.click(button)
    assert p.locator('#termsOk:focus[aria-invalid=true]').count() and not sent
    p.check('#termsOk');assert p.is_enabled(button)
    p.uncheck('#proofOk');p.click(button)
    assert p.locator('#proofOk:focus[aria-invalid=true]').count() and not sent
    p.check('#proofOk')
    if not live:
     p.check('[name=card][value=fail]');p.click(button)
     assert 'nekades' in content('#declineBuy') and not sent
     p.check('[name=card][value=ok]')
    assert p.locator('#purchase').evaluate('(d)=>d.scrollWidth<=d.clientWidth+1')
    p.click(button)
    if live:
     p.wait_for_selector('.policyBox a[href="/kopvillkor"]',timeout=15000)
     assert len(sent)==1 and (sent[0]['packs'] if trial else len(sent[0]['items']))==n
     assert sent[0]['approval']=={'proof':True,'terms':True,'version':'1'}
     assert 'Demo Q' not in json.dumps(sent)
     text=content('.policyBox')
     if not trial:assert purchase['receipt']['number'] in text
    else:
     p.wait_for_selector('[data-act=preview]')
     text=content('.receiptBuy')
     p.click('[data-act=preview]')
     p.frame_locator('iframe').get_by_text('Tack för din beställning!').wait_for()
     assert price in p.frame_locator('iframe').locator('body').inner_text()
    for part in [price,'Svea Hallinder' if live and not trial else 'Tuwie','ångerrätt','Köpvillkor','moms']:assert part in text,part
    if not trial:p.wait_for_function('!sessionStorage.tuwie135 && !localStorage.tuwie135')
    for path in ['/kopvillkor','/integritetspolicy','/cookies','/admin']:
     p.goto(base+path)
     if path!='/admin':
      if live:p.wait_for_function("document.querySelector('.footPay span').textContent==='Betalning via Stripe'")
      assert ('Testläge' in content('.footPay'))== (not live)
      assert not p.locator('.footIcons img[alt="Klarna"]').count()
     assert p.locator('footer .legalLinks a').count()==3
     p.click('[data-consent]')
     p.get_by_text('Acceptera alla',exact=True).click()
     assert p.evaluate('JSON.parse(localStorage.tuwieConsent).analytics')
     p.click('[data-consent]')
     p.get_by_text('Endast nödvändiga',exact=True).click()
     assert not p.evaluate('JSON.parse(localStorage.tuwieConsent).marketing')
    assert not errors and not external,(errors,external)
    print(width,mode,n,'PASS',flush=True)
   except Exception:
    print(errors,external,p.url,p.locator('body').inner_text()[-500:]);raise
   finally:p.close()
 b.close()
