import {marked} from 'marked'
import fs from 'node:fs'
import '../public/config.js'
const c=TuwieConfig
const values={'[ORGANISATIONSNUMMER]':c.registration,'[MOMSREGISTRERINGSNUMMER]':c.vat,'Kärrstigen 7 A, 183 51 Täby':c.address,'[E-POST]':c.email,'[TELEFON]':c.phone,
 '[DATUM]':c.date,'[SKÖTSELRÅD: bekräfta eller ersätt med de slutliga skötselråden.]':c.care,'[LEVERANSTID: ange den totala normala leveranstiden.]':c.delivery,
 '[E-POSTLEVERANTÖR]':c.provider,'[ÖVRIGA LEVERANTÖRER, t.ex. bokföring]':c.processors,'[BESKRIV VAD LEVERANTÖREN GÖR]':c.processing,
 '[LOGGTID]':c.logTime,'[STRIPE COOKIES]':c.stripeCookies,'[LAGRINGSTID FÖR STRIPE]':c.stripeTime,'[7]':c.abandonedDays}
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const seller=esc([c.seller,'Org.nr '+c.registration,'Momsnr '+c.vat,c.address,c.email,c.phone,c.fTax?'Godkänd för F-skatt':''].filter(Boolean).join(' · '))
const links='<a href="/kopvillkor">Köpvillkor</a><a href="/integritetspolicy">Integritetspolicy</a><a href="/cookies">Cookies</a><button type="button" data-consent>Cookieinställningar</button>'
const part='<div class="legalLinks">'+links+'</div><small>© Tuwie · '+seller+'</small>'
const footer='<footer><div><a class="word" href="/">Tuwie</a><a href="/#design">Skapa namnlappar</a></div>'+part+'</footer>'
for(const file of ['index','admin']){
 const path='public/'+file+'.html'
 let html=fs.readFileSync(path,'utf8')
 html=html.replace(/<!--company-->[\s\S]*?<!--endcompany-->/,'<!--company-->'+(file==='index'?part:footer)+'<!--endcompany-->')
 fs.writeFileSync(path,html)
}
const pages=['kopvillkor','integritetspolicy','cookies']
for(const page of pages){
 let md=fs.readFileSync('legal/'+page+'.md','utf8')
 md=md.replace('- [F-SKATT]',c.fTax?'- Godkänd för F-skatt':'')
 md=md.split('\n').map(line=>line.replace('[30]',line.startsWith('Säkerhetskopior')?c.backupDays:c.printDays).replace('[12]',line.includes('Kundtjänst')?c.supportMonths:c.consentMonths)).join('\n')
 for(const [key,value] of Object.entries(values))md=md.replaceAll(key,()=>esc(value))
 const title=esc(md.split('\n')[0].slice(2))
 if(page==='kopvillkor'){
  const terms=md.trim().split(/^## /m).map(block=>{
   const [heading,...lines]=block.trim().split('\n')
   return [heading.replace(/^# /,''),lines.join('\n').trim().replaceAll('**','').replace(/\[([^\]]+)\]\(([^)]+)\)/g,(_,label,url)=>label+' ('+(url.startsWith('/')?'https://tuwie.se':'')+url+')')]
  })
  fs.writeFileSync('lib/terms.mjs','// Generated from legal/kopvillkor.md by scripts/pages.mjs\nexport default '+JSON.stringify(terms,null,2)+'\n')
 }
 const body=marked.parse(md).replaceAll('<table>','<div class="tableWrap" tabindex="0"><table>').replaceAll('</table>','</table></div>').replace('href="/cookies#installningar"','data-consent id="installningar" href="#installningar"')
 const url='https://tuwie.se/'+page
 fs.writeFileSync('public/'+page+'.html','<!doctype html><html lang="sv"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+title+' | Tuwie</title><link rel="canonical" href="'+url+'"><meta property="og:url" content="'+url+'"><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/butik.css"><link rel="stylesheet" href="/legal.css"><body><main class="policyPage"><a class="word" href="/">Tuwie</a>'+body+'<a href="/">← Till butiken</a></main>'+footer+'<script src="/config.js"></script><script src="/consent.js"></script></body></html>')
}
fs.writeFileSync('public/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['',...pages].map(p=>'<url><loc>https://tuwie.se/'+p+'</loc></url>').join('')+'</urlset>')
