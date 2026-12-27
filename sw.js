'use strict'
importScripts('cofre.js')
// O app destravado fica em app-VERSAO, neste aparelho. Os dados da pessoa nunca passam por aqui.
const VERSAO='d12ad4470a60',APP='app-'+VERSAO,CASCA='casca-'+VERSAO
self.addEventListener('install',e=>e.waitUntil((async()=>{
 await (await caches.open(CASCA)).addAll(["./", "cofre.js", "dg180.png", "dg192.png", "dg512.png", "manifest.webmanifest", "porta.css", "porta.js"].map(u=>new Request(u,{cache:'reload'})))
 // Atualização: com a chave já guardada, destrava a versão nova sem pedir a senha. Se falhar, fica a antiga.
 const k=await Cofre.chave();if(k&&await Cofre.abrir(await Cofre.baixar(),k)!==APP)throw Error('versão')
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const ks=await caches.keys(),tem=ks.includes(APP)
 for(const k of ks)if(k.startsWith('casca-')&&k!==CASCA||k.startsWith('app-')&&k!==APP&&tem)await caches.delete(k)
 await self.clients.claim()
})()))
async function achar(req){
 const url=req.mode==='navigate'?new URL('index.html',self.registration.scope).href:req.url,ks=await caches.keys(),apps=ks.filter(k=>k.startsWith('app-')&&!k.endsWith('-montando'))
 const ordem=apps.includes(APP)?[APP]:apps;let app
 for(const k of ordem)if(await caches.match('index.html',{cacheName:k})){app=k;break}
 for(const k of [app,CASCA])if(k){const r=await caches.match(url,{cacheName:k,ignoreSearch:true});if(r)return r}
 return fetch(req)
}
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&e.request.cache!=='no-store'&&new URL(e.request.url).origin===location.origin)e.respondWith(achar(e.request))})
