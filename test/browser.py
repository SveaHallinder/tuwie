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
  for mode,n in [('demo',2),('payment',1),('payment',2),('sandbox',2),('split',2)]:
   trial=mode=='sandbox'
   live=mode!='demo'
   errors=[];sent=[];external=[]
   p=b.new_page(viewport={'width':width,'height':844})
   p.set_default_timeout(5000)
   p.on('pageerror',lambda e: errors.append(str(e)))
   p.on('console',lambda m:errors.append('name in console') if 'Demo Q' in m.text else None)
   uid='a'*32
   def respond(r):
    url=r.request.url
    if 'Demo%20Q' in url or 'Demo+Q' in url:errors.append('name in URL')
    if url.startswith('https://checkout.stripe.com/'):
     return r.fulfill(status=303,headers={'Location':base+('/?testorder=cs_test_0123456789ABCDEF' if trial else '/?tack='+uid)})
    if not url.startswith(base):
     external.append(url.split('/')[2]);return r.abort()
    if '/.netlify/functions/shop' in url:
     if 'session=' in url:return r.fulfill(json=dict(confirmed=True,sweden=True,packs=n))
     if 'check=' in url:return r.fulfill(json=dict(number='TW123456',packs=n,seller='Svea Hallinder',email='demo@example.com'))
     if r.request.method=='POST':
      sent.append(r.request.post_data_json)
      return r.fulfill(json=dict(id=uid,url='https://checkout.stripe.com/demo'))
     return r.fulfill(json=dict(live=live,seller='Exempelbutik'))
    return r.continue_()
   p.route('**/*',respond)
   try:
    p.goto(base+('/?stripeprov=1#design' if trial else '/#design'))
    p.get_by_text('Endast nödvändiga',exact=True).click()
    p.fill('#name','Demo Q');p.click('#forward')
    assert p.is_checked('[name=packs][value="2"]')
    if n==1 or mode=="split":p.check('[name=packs][value="1"]')
    price='199 kr' if n==1 else '349 kr'
    if mode=='split':
     p.click('#add');p.click('[data-act=new]');p.fill('#name','Demo Q2');p.click('#forward');p.check('[name=packs][value="1"]')
    else:assert price in p.inner_text('#add')
    if mode=='split':assert '150 kr' in p.inner_text('#add')
    p.click('#add')
    if mode=='split':
     assert '349 kr' in p.inner_text('.baseBuy')
     p.click('[data-act=del0]');assert '199 kr' in p.inner_text('.baseBuy')
     p.click('[data-act=undo]');assert '349 kr' in p.inner_text('.baseBuy')
    p.click('[data-act=pay]')
    button='#realPay' if live else '#finishBuy'
    assert p.is_disabled(button)
    assert 'Demo Q' in p.inner_text('.summaryBuy')
    assert price in p.inner_text('.summaryBuy')
    assert ('39,80 kr' if n==1 else '69,80 kr') in p.inner_text('.summaryBuy')
    if live and not trial:assert 'Exempelbutik' in p.inner_text('#checkoutSeller')
    if not live:assert not p.is_checked('#saveDemo')
    if not live:p.click('[data-act=fill]')
    p.check('#proofOk');assert p.is_disabled(button)
    p.check('#termsOk');assert p.is_enabled(button)
    p.uncheck('#proofOk');assert p.is_disabled(button)
    p.check('#proofOk')
    assert p.locator('#purchase').evaluate('(d)=>d.scrollWidth<=d.clientWidth+1')
    p.click(button)
    if live:
     p.wait_for_selector('.policyBox a[href="/kopvillkor"]')
     assert len(sent)==1 and (sent[0]['packs'] if trial else len(sent[0]['items']))==n
     assert sent[0]['approval']=={'proof':True,'terms':True,'version':'1'}
     assert 'Demo Q' not in json.dumps(sent)
     text=p.inner_text('.policyBox')
    else:
     p.wait_for_selector('[data-act=preview]')
     text=p.inner_text('.receiptBuy')
     p.click('[data-act=preview]')
     p.frame_locator('iframe').get_by_text('Tack för din beställning!').wait_for()
     assert price in p.frame_locator('iframe').locator('body').inner_text()
    for part in [price,'Svea Hallinder' if live and not trial else 'Tuwie','ångerrätt','Köpvillkor','moms']:assert part in text,part
    if not trial:p.wait_for_function('!sessionStorage.tuwie135 && !localStorage.tuwie135')
    for path in ['/kopvillkor','/integritetspolicy','/cookies','/admin']:
     p.goto(base+path)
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
