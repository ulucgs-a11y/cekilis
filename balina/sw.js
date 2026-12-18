// Balina: bir kez internetle açıldıktan sonra internetsiz de açılır.
// Önce telefondaki kopyayı hemen gösterir, internet varsa arkada yenisini alır (bir sonraki açılışta gelir).
const PRE='balina-',V=PRE+'1';
const FILES=["./", "./index.html", "./manifest.webmanifest", "./icon-180.png", "./icon-192.png", "./icon-512.png", "./fonts/cinzel-latin.woff2", "./fonts/cinzel-latin-ext.woff2", "./fonts/rubik-latin.woff2", "./fonts/rubik-latin-ext.woff2"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith(PRE)&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET') return;
  const u=new URL(r.url);if(u.origin!==location.origin||!u.pathname.startsWith(new URL('./',location).pathname)) return;
  const nav=r.mode==='navigate',key=nav?new URL('./index.html',location).href:u.origin+u.pathname;
  e.respondWith(caches.open(V).then(async c=>{
    const hit=await c.match(key);
    const net=fetch(nav?key:u.href,{cache:'no-cache'}).then(res=>{if(res&&res.ok&&res.type==='basic') return c.put(key,res.clone()).then(()=>res);return res}).catch(()=>null);
    if(hit){e.waitUntil(net);return hit}
    const res=await net;
    return res||new Response('İnternet yok ve bu sayfa henüz telefona kaydedilmedi. Bir kez internetle açın.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
  }));
});
