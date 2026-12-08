const CACHE='qbank-v102';
const CORE=['./','./index.html','./manifest.json','./icon.svg'];
const VIDS=[139,142,143,144,145,146].map(n=>'./videos/june2025/q'+n+'.mp4');
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE).then(()=>Promise.all(VIDS.map(v=>c.add(v).catch(()=>{})))))) ;self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET') return;
  const u=new URL(r.url);
  if(r.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('index.html')){
    e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(CACHE).then(c=>c.put('./index.html',cp));return res;}).catch(()=>caches.match('./index.html')));return;}
  if(r.headers.has('range')&&u.pathname.endsWith('.mp4')){
    e.respondWith(caches.match(u.pathname.replace(/^.*\/videos/,'./videos')).then(async m=>{ if(!m) return fetch(r);
      const buf=await m.arrayBuffer(); const rg=/bytes=(\d+)-(\d*)/.exec(r.headers.get('range'));
      const s=+rg[1], en=rg[2]?+rg[2]:buf.byteLength-1;
      return new Response(buf.slice(s,en+1),{status:206,headers:{'Content-Type':'video/mp4','Content-Range':`bytes ${s}-${en}/${buf.byteLength}`,'Content-Length':String(en-s+1)}});}).catch(()=>fetch(r)));return;}
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok&&u.origin===location.origin){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp));}return res;})));
});
