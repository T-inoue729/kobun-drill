// ネット優先（更新がすぐ届く）。取得できないときだけキャッシュを使う。全ドリルを1つのキャッシュにまとめる。
const C='kobun-drill-v1';
const FILES=["./hinshutsu112/data.js", "./hinshutsu112/index.html", "./hinshutsu112/main.js", "./hinshutsu112/theme.css", "./icon-180.png", "./icon-192.png", "./icon-32.png", "./icon-512.png", "./index.html", "./keigo/data.js", "./keigo/gen.js", "./keigo/index.html", "./keigo/main.js", "./keigo/theme.css", "./manifest.webmanifest", "./nyushi/data.js", "./nyushi/index.html", "./nyushi/main.js", "./nyushi/theme.css", "./renbetsu/data.js", "./renbetsu/gen.js", "./renbetsu/index.html", "./renbetsu/main.js", "./renbetsu/theme.css", "./shared/core.css", "./shared/core.js", "./shared/gen-words.js", "./tango64/data.js", "./tango64/gen.js", "./tango64/index.html", "./tango64/main.js", "./tango64/theme.css", "./tango70/data.js", "./tango70/gen.js", "./tango70/index.html", "./tango70/main.js", "./tango70/theme.css", "./", "./hinshutsu112/", "./keigo/", "./nyushi/", "./renbetsu/", "./tango64/", "./tango70/"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 e.respondWith(fetch(e.request).then(r=>{if(r&&r.ok&&new URL(e.request.url).origin===location.origin){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r})
  .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./'))));
});
