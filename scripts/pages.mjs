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
const links=pages.map(([slug,title])=>'<a href="/'+slug+'">'+title+'</a>').join('')
// Samma navigation även på de statiska sidorna, utan att läsa in designverktyget.
const store=readFileSync('public/index.html','utf8')
const navigation=store.match(/<header>[\s\S]*?<\/dialog>/)[0]
 .replaceAll('href="#','href="/#')
const theme=store.match(/<link rel="stylesheet" href="butiksdesign\.css[^>]*>/)[0]
const icons=store.match(/<(?:meta name="theme-color"|link rel="(?:icon|apple-touch-icon)")[^>]*>/g).join('\n')
for(const [slug,title,rows,key] of pages){
 const body=rows.map(([h,p])=>'<h2>'+esc(h)+'</h2><p>'+esc(p).replace(/(\d) kr\b/g,'$1&nbsp;kr')+'</p>').join('')
 writeFileSync('public/'+slug+'.html',`<!doctype html><html lang="sv"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title} | Tuwie</title>
<link rel="canonical" href="https://tuwie.se/${slug}">${theme}${icons}
<body>${navigation}<main class="policyPage"><h1>${title}</h1><section data-policy="${key}">${body}</section><a href="/">Till butiken</a></main>
<footer><div class="legalLinks">${links}<button type="button" data-consent>Cookieinställningar</button></div></footer><script src="/policy.js"></script><script src="/consent.js"></script></body></html>`)
}
writeFileSync('public/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['',...pages.map(p=>p[0])].map(p=>'<url><loc>https://tuwie.se/'+p+'</loc></url>').join('')+'</urlset>')
