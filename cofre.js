'use strict'
// Abre o pacote com a senha e guarda os arquivos neste aparelho. Usado pela página e pelo sw.js.
const Cofre=(()=>{
 const tipos={html:'text/html;charset=utf-8',js:'text/javascript;charset=utf-8',css:'text/css;charset=utf-8',svg:'image/svg+xml',webp:'image/webp',png:'image/png',ttf:'font/ttf',txt:'text/plain;charset=utf-8'}
 const banco=()=>new Promise((ok,erro)=>{const r=indexedDB.open('cofre',1);r.onupgradeneeded=()=>r.result.createObjectStore('chave');r.onsuccess=()=>ok(r.result);r.onerror=()=>erro(r.error)})
 async function usar(modo,f){const b=await banco();try{return await new Promise((ok,erro)=>{const r=f(b.transaction('chave',modo).objectStore('chave'));r.onsuccess=()=>ok(r.result);r.onerror=()=>erro(r.error)})}finally{b.close()}}
 const chave=()=>usar('readonly',s=>s.get('k')).catch(()=>null),guardar=k=>usar('readwrite',s=>s.put(k,'k'))
 // Pacote: 16 bytes de sal, 12 de nonce, 12 da versão e o conteúdo cifrado (AES-256-GCM).
 async function baixar(){const r=await fetch('pacote.bin',{cache:'no-store'});if(!r.ok)throw Error('rede');const b=new Uint8Array(await r.arrayBuffer());return {sal:b.slice(0,16),nonce:b.slice(16,28),versao:b.slice(28,40),corpo:b.slice(40)}}
 async function derivar(senha,sal){
  const s=new TextEncoder().encode(senha.toLowerCase().replace(/[^a-z0-9]/g,''))
  const base=await crypto.subtle.importKey('raw',s,'PBKDF2',false,['deriveKey'])
  return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:sal,iterations:600000},base,{name:'AES-GCM',length:256},false,['decrypt'])
 }
 async function abrir(p,k){
  const b=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:p.nonce,additionalData:p.versao},k,p.corpo)),n=new DataView(b.buffer).getUint32(0),lista=JSON.parse(new TextDecoder().decode(b.subarray(4,4+n)))
  const nome='app-'+new TextDecoder().decode(p.versao),novo=await caches.open(nome+'-montando');let i=4+n
  const arquivos=lista.map(([f,t])=>{const r=[f,b.slice(i,i+t)];i+=t;return r})
  for(const [f,c] of arquivos)await novo.put(f,new Response(c,{headers:{'Content-Type':tipos[f.split('.').pop()]||'application/octet-stream'}}))
  // Só passa a valer depois de completo.
  const c=await caches.open(nome);for(const [f] of arquivos)if(f!=='index.html')await c.put(f,await novo.match(f))
  await c.put('index.html',await novo.match('index.html'));await caches.delete(nome+'-montando')
  return nome
 }
 return {chave,guardar,baixar,derivar,abrir}
})()
