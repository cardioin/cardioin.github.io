/* Guarda no aparelho os arquivos do site (as páginas ficam cifradas) para as buscas abrirem
   mesmo se a internet cair. acessos.json fica de fora de propósito: o login exige internet.
   A lista traz a impressão digital de cada arquivo: só o que mudou é baixado de novo. */
const ARQUIVOS={
 "cid10/conteudo.bin": "ddde9309051921ba36ae",
 "cid10/index.html": "e29ecffa8b36c9ed2c09",
 "conteudo.bin": "c546fae4d243c5eaec4f",
 "documentos/0da857b98ff46294ad83.bin": "3c3248daa6bb7a594a2d",
 "documentos/4e38a973cc9023623fda.bin": "670e44989ac5cc5e1939",
 "documentos/55a5960e47bddceaa57a.bin": "dd844ac0bc88b4ddf056",
 "documentos/8a6adba3f05aec1e5013.bin": "342ed5bf0913a944b684",
 "documentos/conteudo.bin": "59da462856d33df7f13a",
 "documentos/d2e8ae0f6007c2bcf997.bin": "2f811a4f5b9f496dcb3b",
 "documentos/index.html": "d2b7fea73e980e1a09cf",
 "index.html": "f9cba1f0f8200c411e7d",
 "manifest.webmanifest": "9565665e2ec7401817b1",
 "sigtap/conteudo.bin": "f6f212ce29e77c6aee8f",
 "sigtap/index.html": "af9913683c67fadc4012",
 "simbolo-cardioin.png": "0edb7adec9e1d3aa7828"
};
const NOME='cardioin-acesso';
const base=self.registration.scope;
const chave=f=>base+f+'?v='+ARQUIVOS[f];
async function baixar(c,f){
 if(await c.match(chave(f)))return;
 const r=await fetch(base+f,{cache:'no-cache'});
 if(!r.ok)throw new Error(f);
 const h=new Uint8Array(await crypto.subtle.digest('SHA-256',await r.clone().arrayBuffer()));
 if(Array.from(h,b=>('0'+b.toString(16)).slice(-2)).join('').slice(0,20)!==ARQUIVOS[f])throw new Error('versão diferente: '+f);
 await c.put(chave(f),r);
}
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(NOME);for(const f in ARQUIVOS)await baixar(c,f)})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const c=await caches.open(NOME),vale=new Set(Object.keys(ARQUIVOS).map(chave));
 for(const r of await c.keys())if(!vale.has(r.url))await c.delete(r);
 await self.clients.claim();
})()));
self.addEventListener('message',e=>{if(e.data==='trocar')self.skipWaiting()});
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||!u.href.startsWith(base)||u.searchParams.has('rede'))return;
 let f=u.href.slice(base.length).replace(/[?#].*$/,'');
 if(e.request.mode==='navigate'){
  if(ARQUIVOS[f+'/index.html']&&f){e.respondWith(Response.redirect(base+f+'/',302));return}
  if(f===''||f.endsWith('/'))f+='index.html';
 }
 if(!ARQUIVOS[f])return;
 e.respondWith(caches.open(NOME).then(c=>c.match(chave(f))).then(r=>r||fetch(e.request)));
});
