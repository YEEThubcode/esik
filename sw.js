/* EŞİK service worker: çevrimdışı çalışma ve bildirimler */
const V="esik-2.0.4";
const SHELL=['./','index.html','app.js','kas.js','manifest.webmanifest','img/uygulama-ikonu-180.png','img/uygulama-ikonu-192.png','img/uygulama-ikonu-512.png','img/evre-1.jpg','img/evre-2.jpg','img/evre-3.jpg','img/evre-4.jpg','img/evre-5.jpg','img/rutbe-1.svg','img/rutbe-2.svg','img/rutbe-3.svg','img/rutbe-4.svg','img/rutbe-5.svg','img/rutbe-6.svg','img/rutbe-7.svg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.origin===location.origin){e.respondWith(fetch(r.mode==='navigate'?new Request(r.url,{cache:'no-cache',credentials:'same-origin'}):new Request(r,{cache:'no-cache'})).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(ca=>ca.put(r,c))}return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('./'))));return}
 if(u.host==='fonts.googleapis.com'||u.host==='fonts.gstatic.com'){e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const c=res.clone();caches.open(V).then(ca=>ca.put(r,c));return res})))}});
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(x){d={title:'EŞİK',body:e.data?e.data.text():''}}
 e.waitUntil(self.registration.showNotification(d.title||'EŞİK',{body:d.body||'',icon:'img/uygulama-ikonu-192.png',badge:'img/uygulama-ikonu-192.png',tag:d.tag||'esik',data:{url:d.url||'./'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=new URL((e.notification.data&&e.notification.data.url)||'./',self.registration.scope).href;
 e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(ws=>{for(const w of ws){if('focus' in w){if('navigate' in w)w.navigate(url);return w.focus()}}return clients.openWindow(url)}))});
