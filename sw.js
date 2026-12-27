/* Guarda no aparelho os arquivos do site (as páginas ficam cifradas) para as buscas abrirem
   mesmo se a internet cair. acessos.json fica de fora de propósito: o login exige internet.
   A lista traz a impressão digital de cada arquivo: só o que mudou é baixado de novo. */
const ARQUIVOS={
 "cid10/conteudo.bin": "430243b19bd9081f783d",
 "cid10/index.html": "e29ecffa8b36c9ed2c09",
 "conteudo.bin": "0947688cf2103cbb78f6",
 "index.html": "f9cba1f0f8200c411e7d",
 "manifest.webmanifest": "9565665e2ec7401817b1",
 "sigtap/conteudo.bin": "e9678d41a6e94b3967f4",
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
