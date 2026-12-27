'use strict'
// A única tela que qualquer pessoa vê: ensina a instalar ou pede a senha.
const $=s=>document.querySelector(s),ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1
const pronto='serviceWorker' in navigator?navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready):Promise.reject(Error('sw'))
pronto.catch(()=>{})
$(ios&&!navigator.standalone?'#instalar':'#senha').hidden=false
$('form').onsubmit=async e=>{
 e.preventDefault();const b=$('button'),aviso=$('#aviso');b.disabled=true;aviso.textContent='Abrindo…'
 try{
  await pronto
  const p=await Cofre.baixar(),k=await Cofre.derivar($('input').value,p.sal)
  await Cofre.abrir(p,k);await Cofre.guardar(k);navigator.storage?.persist?.().catch(()=>{});location.reload()
 }catch(er){b.disabled=false;aviso.textContent=er.name==='OperationError'?'Senha errada. Confira e tente de novo.':'Não consegui abrir. Verifique a internet e tente de novo.'}
}
