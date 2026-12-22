const cacheName='te-offline-v3';
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(c=>c.add('/offline.html'))));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('te-offline-')&&key!==cacheName)await caches.delete(key);
 await self.clients.claim();
})()));
// Never cache an account response. Only return this fixed document for failed navigation.
function recovery(){
 return new Response(`<!doctype html><html lang="ru"><head><meta charset="utf-8"><script>(()=>{const f=new URLSearchParams(location.hash.slice(1));if(!f.has('access_token')&&!f.has('refresh_token'))return;window.teSignupLink=f.get('type')==='signup'&&f.has('access_token');history.replaceState(null,'',location.pathname+location.search)})();</script>
<meta name="viewport" content="width=device-width, initial-scale=1"><title>TechEnglish · Проблема с подключением</title>
<style>body{background:#0c1225;color:#edf2ff;font:17px/1.55 system-ui;margin:10vh auto;padding:18px;max-width:470px}main{padding:24px;border:1px solid #55698d;border-radius:22px;background:#202d4a}h1{font-size:24px;line-height:1.25}a{display:block;border-radius:10px;padding:12px;text-align:center;background:#c0f682;color:#152316;font-weight:700;text-decoration:none}small{color:#c8cfee}</style></head>
<body><main><strong>TechEnglish.dev</strong><h1>Не удалось подключиться</h1>
<p>Если ты открыл письмо, почта уже могла подтвердиться. Проверь соединение или смени сеть и попробуй войти. Регистрироваться заново не нужно.</p>
<p><a href="/account/?mode=login">Войти · Sign in</a></p><small lang="en">Connection timed out. Your email may already be confirmed. Check your network, then sign in.</small></main></body></html>`,{headers:{
 'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer',
 'Content-Security-Policy':"default-src 'none'; script-src 'sha256-L5Qn4N9hDgjrZAw8qW2QyF/CGx8khh+7VLMOLP8Ezes='; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"
 }});
}
async function accountNavigation(request){
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),12000);
 try{
  const response=await fetch(request,{signal:controller.signal});
  return response.status>=500?recovery():response;
 }catch{return recovery()}
 finally{clearTimeout(timer)}
}
self.addEventListener('fetch',event=>{
 const r=event.request,u=new URL(r.url);
 if(r.method==='GET'&&r.mode==='navigate'&&u.origin===self.location.origin&&u.pathname==='/account/'&&(!u.search||u.search==='?mode=login'||u.search==='?mode=register')){
  event.respondWith(accountNavigation(r));return;
 }
 if(r.method!=='GET'||r.mode!=='navigate'||u.origin!==self.location.origin||/^\/(api|account|study)(\/|$)/.test(u.pathname))return;
 event.respondWith(fetch(r).catch(async()=>await (await caches.open(cacheName)).match('/offline.html')||Response.error()));
});
