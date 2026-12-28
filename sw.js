/* Keeps the whole app on the phone so it opens with no signal.
   Change VERSION with every update: phones fetch the new copy, then use it the next time the app is opened. */
const VERSION='my-fitness-4';
const FILES=['./','index.html','app.js','muscles.js','tutor.js','body.js','manifest.json','icon-180.png','icon-192.png','icon-512.png','fonts/gabarito-latin-wght-normal.woff2','fonts/figtree-latin-wght-normal.woff2'];
addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'}))))));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('my-fitness-')&&n!==VERSION).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(caches.open(VERSION).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
