// Network-first, no persistent asset cache: always load the latest published model.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 if(event.request.mode!=='navigate'||new URL(event.request.url).origin!==self.location.origin)return;
 event.respondWith(fetch(event.request,{cache:'no-cache'}).catch(()=>new Response('<!doctype html><html lang="th"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>ศาลเจ้า 3D</title><p>กรุณาเชื่อมต่ออินเทอร์เน็ตเพื่อเปิดศาลเจ้า 3D</p><button onclick="location.reload()">ลองใหม่</button></html>',{headers:{'Content-Type':'text/html; charset=utf-8'}})));
});