import {readFileSync,writeFileSync} from 'node:fs'
import {policies} from '../lib/policies.mjs'
// Only the approved public contact fields belong in the static fallback.
const contact=process.env.CONTEXT==='production'?Object.fromEntries(
 ['SHOP_SELLER','SHOP_ADDRESS','SHOP_EMAIL','SHOP_PHONE'].map(k=>[k,process.env[k]])
):{}
const {terms,privacy}=policies(contact,false)
const cookies=[
 ['Nödvändiga funktioner','Varukorgen (tuwie135) och uppgifter om pågående betalning (tuwiePending) sparas i flikens sessionslagring. Stäng fliken för att avsluta sessionen. En befintlig varukorg från en äldre version flyttas till sessionslagring.'],
 ['Favoriter och inställningar','Dina valda motivnummer (lillaFav) finns kvar lokalt tills du rensar dem. Du kan rensa varukorg och favoriter i sidfoten på startsidan. Vi sparar dina cookieval (tuwieConsent) lokalt i tolv månader. Du kan ändra dem när som helst via Cookieinställningar.'],
 ['Analys och marknadsföring','Vi använder just nu inga verktyg för analys eller marknadsföring.'],
 ['Betalning och administration','Den vanliga testkassan kontaktar inte Stripe. Vid riktiga köp och separata betaltester i admin öppnas Stripes kassa. På Stripes egen betalsida gäller deras information om kakor. För inloggade administratörer används en säker sessionskaka (__Host-tuwie) i högst en timme.'],
 ['Frågor','Du når oss på kontakt@tuwie.se.']
]
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const pages=[['kopvillkor','Köpvillkor',terms,'terms'],['integritetspolicy','Integritetspolicy',privacy,'privacy'],['cookies','Cookies',cookies,'']]
// Samma navigation som i butiken, även i den statiska reservversionen.
const store=readFileSync('public/index.html','utf8')
function component(tag){
 const start=store.indexOf('<'+tag)
 return store.slice(start,store.indexOf('</'+tag+'>',start)+tag.length+3)
  .replaceAll('href="#','href="/#')
  .replaceAll(/ onclick="[^"]*"/g,'')
  .replace('<button>Favoriter</button>','<a href="/#favoriter">Favoriter</a>')
  .replace('<button>Varukorg</button>','<a href="/#varukorg">Varukorg</a>')
}
const menu=component('dialog')
const header=component('header'),footer=component('footer')
const styles=store.match(/<link rel="(?:preload|stylesheet)"[^>]+>/g)
 .filter(link=>/woff2|butiksdesign|sidfot/.test(link)).join('\n')
for(const [slug,title,rows,key] of pages){
 const body=rows.map(([h,p])=>'<h2>'+esc(h)+'</h2><p>'+esc(p)+'</p>').join('')
 writeFileSync('public/'+slug+'.html',`<!doctype html><html lang="sv"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title} | Tuwie</title>
<link rel="canonical" href="https://tuwie.se/${slug}"><link rel="icon" href="/tuwie.svg">
${styles}
<body>${header}${menu}
<main class="policyPage"><h1>${title}</h1><section data-policy="${key}">${body}</section><a href="/">Till butiken</a></main>
${footer}<script src="/help.js?v=40"></script><script src="/policy.js?v=41"></script><script src="/consent.js?v=40"></script></body></html>`)
}
writeFileSync('public/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['',...pages.map(p=>p[0])].map(p=>'<url><loc>https://tuwie.se/'+p+'</loc></url>').join('')+'</urlset>')
