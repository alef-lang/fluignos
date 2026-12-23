/* Conexão única da Fluignos: configuração, login e cópia do banco antigo. */
(function(){
'use strict';
var V='https://www.gstatic.com/firebasejs/10.12.2/';
var ANTIGO='https://portal-treinamentos-lang-default-rtdb.firebaseio.com';
var c=Object.assign({},window.FLU_CONFIG||{});
if(!c.databaseURL)c.databaseURL='https://fluignos-default-rtdb.firebaseio.com';
var ok=!!(c.apiKey&&c.projectId&&!/COLE_AQUI/.test(c.apiKey+c.appId));
var base=(document.currentScript&&document.currentScript.src||'').replace(/[^/]*$/,'');
var F=window.FLU={cfg:c,configurado:ok,antigo:ANTIGO,usuario:null,logado:false};
var espera=null;
function el(t,a,x){var e=document.createElement(t);for(var k in a||{})e.setAttribute(k,a[k]);if(x)e.textContent=x;return e}
function estilo(){if(document.getElementById('flu-css'))return;var s=el('style',{id:'flu-css'});s.textContent=
'.flu-f{position:fixed;inset:0;z-index:900;display:grid;place-items:center;padding:16px;background:rgba(10,20,34,.72)}'+
'.flu-c{box-sizing:border-box;width:min(380px,100%);background:#1b3556;color:#e8edf3;border:1px solid #c9a84c;border-radius:12px;padding:24px;font:400 15px/1.5 "DM Sans",system-ui,sans-serif}'+
'.flu-c h2{margin:0 0 4px;font:700 20px/1.2 Inter,system-ui,sans-serif;color:#e8c97a}.flu-c p{margin:0 0 14px;color:#c3d0e0;font-size:14px}'+
'.flu-c label{display:block;font-size:13px;margin:10px 0 4px}.flu-c input{box-sizing:border-box;width:100%;min-height:42px;padding:0 12px;border:1px solid #8fa9c8;border-radius:6px;background:#172e4c;color:#fff;font:inherit}'+
'.flu-c input:focus,.flu-c button:focus-visible,.flu-p:focus-visible{outline:2px solid #e8c97a;outline-offset:2px}'+
'.flu-c button{min-height:42px;border-radius:6px;font:600 14px "DM Sans",system-ui,sans-serif;cursor:pointer;width:100%;margin-top:14px;background:#e8edf3;color:#1b3556;border:1px solid #e8edf3}'+
'.flu-c button.l{margin-top:6px;background:transparent;color:#c3d0e0;border-color:transparent;text-decoration:underline;font-weight:400}'+
'.flu-e{color:#fca5a5;font-size:13.5px;min-height:20px;margin-top:10px}'+
'.flu-p{position:fixed;left:20px;bottom:18px;z-index:60;min-height:36px;padding:6px 14px;border-radius:8px;border:1px solid #c9a84c;background:#1b3556;color:#e8edf3;font:600 12.5px "DM Sans",system-ui,sans-serif;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}'+
'@media print{.flu-f,.flu-p{display:none!important}}';document.head.appendChild(s)}
function pilula(t,fn){estilo();var o=document.querySelector('.flu-p');if(o)o.remove();var b=el('button',{type:'button','class':'flu-p'},t);b.onclick=fn;document.body.appendChild(b)}
var ERR={'auth/invalid-credential':'E-mail ou senha não conferem.','auth/wrong-password':'E-mail ou senha não conferem.','auth/user-not-found':'E-mail ou senha não conferem.','auth/invalid-email':'Este e-mail não parece completo.','auth/too-many-requests':'Muitas tentativas. Vale esperar alguns minutos.','auth/network-request-failed':'Sem conexão com o Firebase.','auth/operation-not-allowed':'Falta ativar "E-mail/senha" em Authentication, no console.','auth/configuration-not-found':'Falta iniciar o Authentication no console.','auth/api-key-not-valid.-please-pass-a-valid-api-key.':'A apiKey em banco/config.js não é válida.'};
F.erro=function(e){return ERR[e&&e.code]||String(e&&e.message||e)};
function formulario(A,auth,sim,nao){estilo();var pg=F._pagina;
 var f=el('div',{'class':'flu-f'}),q=el('form',{'class':'flu-c',role:'dialog','aria-modal':'true','aria-label':'Entrar na Fluignos'});
 q.appendChild(el('h2',{},'Entrar na Fluignos'));q.appendChild(el('p',{},pg?'O conteúdo desta página só aparece depois do login. Neste navegador, só precisa entrar uma vez.':'O login libera a leitura e a gravação no banco. Neste navegador, só precisa entrar uma vez.'));
 q.appendChild(el('label',{'for':'flu-m'},'E-mail'));var m=el('input',{id:'flu-m',type:'email',autocomplete:'username',required:''});q.appendChild(m);
 q.appendChild(el('label',{'for':'flu-s'},'Senha'));var s=el('input',{id:'flu-s',type:'password',autocomplete:'current-password',required:''});q.appendChild(s);
 var x=el('div',{'class':'flu-e',role:'alert'});q.appendChild(x);
 var b=el('button',{type:'submit'},'Entrar'),l=el('button',{type:'button','class':'l'},'Usar sem entrar (salva só neste navegador)');q.appendChild(b);if(!pg)q.appendChild(l);f.appendChild(q);document.body.appendChild(f);m.focus();
 q.onsubmit=function(ev){ev.preventDefault();b.disabled=true;b.textContent='Entrando…';x.textContent='';
  A.signInWithEmailAndPassword(auth,m.value.trim(),s.value).then(function(r){f.remove();sim(r.user)}).catch(function(e){x.textContent=F.erro(e);b.disabled=false;b.textContent='Entrar'})};
 l.onclick=function(){f.remove();pilula('Entrar para salvar na nuvem',function(){location.reload()});nao(new Error('sem login: salvando só neste navegador'))}}
/* devolve uma promessa que só resolve com o usuário logado */
F.entrar=function(app){
 if(!ok){estilo();if(!document.querySelector('.flu-p')&&!/\/banco\//.test(location.pathname)){var a=el('a',{'class':'flu-p',href:base+'index.html'},'Banco ainda não configurado');document.body.appendChild(a)}
  return Promise.reject(new Error('banco ainda não configurado (banco/config.js)'))}
 if(espera)return espera;
 espera=import(V+'firebase-auth.js').then(function(A){var auth=A.getAuth(app);F.sair=function(){try{Object.keys(localStorage).forEach(function(k){if(k.indexOf('flu_pag_')===0)localStorage.removeItem(k)})}catch(e){}return A.signOut(auth)};
  return auth.authStateReady().then(function(){return auth.currentUser||new Promise(function(s,n){formulario(A,auth,s,n)})})})
  .then(function(u){F.usuario=u;F.logado=true;return u});
 return espera};
function prazo(p,ms){return Promise.race([p,new Promise(function(_,n){setTimeout(function(){n(new Error('sem resposta do banco em '+ms/1000+'s'))},ms)})])}
F.prazo=prazo;
F.lerAntigo=function(no){return prazo(fetch(ANTIGO+'/'+no+'.json').then(function(r){if(!r.ok){var e=new Error('o banco antigo recusou a leitura ('+r.status+')');e.recusou=r.status===401||r.status===403;throw e}return r.json()}),15000)};
/* na primeira vez, copia o módulo do banco antigo. Nunca apaga nada no antigo e não sobrescreve o novo. */
F.migrar=function(M,db,no){
 var marca=M.ref(db,'_migracao/'+no),alvo=M.ref(db,no);
 return prazo(M.get(marca),15000).then(function(s){if(s.exists())return;
  return prazo(M.get(alvo),15000).then(function(a){if(a.exists())return M.set(marca,{t:Date.now(),origem:'já existia'});
   var rec=false;return F.lerAntigo(no).catch(function(e){if(e.recusou){rec=true;return null}throw new Error('cópia pendente: '+e.message+'. Conferir em banco/index.html')}).then(function(d){
    return (d===null?Promise.resolve():prazo(M.set(alvo,d),20000)).then(function(){return M.set(marca,{t:Date.now(),origem:rec?'antigo não libera leitura':d===null?'vazio no antigo':'copiado do antigo'})})})})})};
/* páginas cujo conteúdo mora no banco: entra, busca e monta */
function aviso(t,p,href,rot){estilo();var o=document.querySelector('.flu-f');if(o)o.remove();var f=el('div',{'class':'flu-f'}),c=el('div',{'class':'flu-c',role:'status'});c.appendChild(el('h2',{},t));c.appendChild(el('p',{},p));
 if(rot){var b=el('button',{type:'button'},rot);b.onclick=function(){href?location.href=href:location.reload()};c.appendChild(b)}f.appendChild(c);document.body.appendChild(f)}
function montar(html){var o=document.querySelector('.flu-f');if(o)o.remove();
 var t=document.createElement('template');t.innerHTML=html;var sc=[].slice.call(t.content.querySelectorAll('script'));sc.forEach(function(x){x.remove()});
 document.body.insertBefore(t.content,document.body.firstChild);
 sc.forEach(function(x){var n=document.createElement('script');n.textContent=x.textContent;document.body.appendChild(n)});
 if(location.hash.length>1){var a=document.getElementById(decodeURIComponent(location.hash.slice(1)));if(a)setTimeout(function(){a.scrollIntoView()},60)}}
F.pagina=function(id){F._pagina=id;var K='flu_pag_'+id;
 if(!ok)return aviso('Banco ainda não configurado','Falta a configuração em banco/config.js.',base+'index.html','Abrir a página do banco');
 var M;Promise.all([import(V+'firebase-app.js'),import(V+'firebase-database.js')]).then(function(r){M=r[1];var app=r[0].getApps().length?r[0].getApp():r[0].initializeApp(c);
  return F.entrar(app).then(function(){aviso('Carregando','Buscando o conteúdo no banco.');return prazo(M.get(M.ref(M.getDatabase(app),'_paginas/'+id)),15000)})})
 .then(function(s){var v=s.exists()&&s.val().html;if(!v)return aviso('O conteúdo ainda não está no banco','Ele entra uma vez só, pelo arquivo conteudo-fluignos.json, na página do banco.',base+'index.html','Abrir a página do banco');
  try{localStorage.setItem(K,v)}catch(e){}montar(v)})
 .catch(function(e){var g=null;try{g=F.logado&&localStorage.getItem(K)}catch(x){}
  if(g&&!/permission.denied/i.test(e.code+' '+e.message))return montar(g);
  aviso('Não consegui abrir o conteúdo',F.erro(e)+(/permission.denied/i.test(e.code+' '+e.message)?' As regras do banco ainda não liberam o seu usuário.':''),/permission/i.test(String(e.message))?base+'index.html':'',/permission/i.test(String(e.message))?'Abrir a página do banco':'Tentar de novo')})};
})();
