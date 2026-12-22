import fs from 'node:fs';
fs.mkdirSync('public/ort',{recursive:true});
for(const name of ['ort.wasm.min.mjs','ort-wasm-simd-threaded.mjs','ort-wasm-simd-threaded.wasm']){
 fs.copyFileSync('node_modules/onnxruntime-web/dist/'+name,'public/ort/'+name);
}
fs.copyFileSync('node_modules/cmu-pronouncing-dictionary/index.js','public/ort/cmu.mjs');
fs.copyFileSync('node_modules/cmu-pronouncing-dictionary/license','public/ort/CMU-LICENSE.txt');
const base=process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL && 'https://'+process.env.VERCEL_PROJECT_PRODUCTION_URL);
if(!base)throw Error('Set SITE_URL to the public HTTPS origin');
const origin=new URL(base).origin;
if(!origin.startsWith('https://'))throw Error('SITE_URL requires HTTPS');
const paths=JSON.parse(fs.readFileSync('routes.json','utf8'));
const entry='<span class="entry-links"><a href="/account/?mode=login" data-nav data-ru="Войти">Sign in</a><a href="/account/?mode=register" data-nav data-ru="Регистрация">Create account</a></span>';
const icons='<link rel="stylesheet" href="/editor.css">'+'<link rel="manifest" href="/manifest.webmanifest"><script defer src="/install.js"></script><link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48"><link rel="icon" href="/favicon.svg" type="image/svg+xml" sizes="any"><link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180">';
const infoLinks='<nav class="info-links"><a href="/about/" data-ru="О проекте">About</a><a href="/privacy/" data-ru="Конфиденциальность">Privacy</a><a href="/terms/" data-ru="Условия использования">Terms of use</a><a href="/feedback/" data-ru="Обратная связь">Feedback</a><a href="/install/" data-ru="Установить">Install</a></nav>';
for(const path of new Set([...paths,'/account/','/study/'])){
 const file='public'+path+'index.html';
 let html=fs.readFileSync(file,'utf8').replaceAll(icons,'').replaceAll(infoLinks,'');
 if(path!=='/study/'){
   html=html.replace(/<header>[\s\S]*?<\/header>/,header=>header
     .replace(/<span class="entry-links">[\s\S]*?<\/span>/,'')
     .replace('<a href="/account/">My account</a>','')
     .replace('</nav>',entry+'</nav>'));
   if(!html.includes(entry))throw Error('Missing account navigation '+path);
 }
 if(path==='/account/'&&!html.includes('</footer>'))html=html.replace('</body>','<footer></footer></body>');
 html=html.replace('</footer>',infoLinks+'</footer>');
 fs.writeFileSync(file,html.replace('</head>',icons+'</head>'));
}
const tag='<script type="module" src="/analytics.js"></script>';
const production=process.env.VERCEL_ENV==='production';
if(production){
  const sdk=fs.readFileSync(new URL(import.meta.resolve('@vercel/analytics')), 'utf8');
  fs.writeFileSync('public/analytics.js',sdk+'\n'+fs.readFileSync('analytics-init.js','utf8'));
}
const verification=[['google-site-verification','GOOGLE_SITE_VERIFICATION'],['yandex-verification','YANDEX_VERIFICATION'],['msvalidate.01','BING_SITE_VERIFICATION']]
 .map(([name,key])=>{
   const value=process.env[key]?.trim();
   if(!value||!production)return '';
   if(!/^[A-Za-z0-9_=-]+$/.test(value))throw Error('Invalid verification code in '+key);
   return '<meta name="'+name+'" content="'+value+'">';
 }).join('');
const alternates=[['en','/'],['ru','/ru/'],['x-default','/']].map(([lang,path])=>
 '<link rel="alternate" hreflang="'+lang+'" href="'+origin+path+'">').join('');
const website='<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@type':'WebSite',name:'TechEnglish Dev',alternateName:'TechEnglish.dev',url:origin+'/'})+'</script>';
// Use the existing editorial metadata; keep all URLs on the stable public origin.
const escapeAttribute=value=>value.replace(/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[\da-fA-F]+);)/g,'&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const social=(html,path)=>{
 const title=html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim();
 const description=html.match(/<meta name="description" content="([^"]*)"/i)?.[1];
 if(!title||!description)throw Error('Missing title or description: '+path);
 const meta=(key,value,kind='property')=>'<meta '+kind+'="'+key+'" content="'+escapeAttribute(value)+'">';
 const lang=html.match(/<html[^>]*lang="([^"]+)"/i)?.[1];
 return meta('og:type','website')+meta('og:site_name','TechEnglish Dev')+meta('og:title',title)+meta('og:description',description)+meta('og:url',origin+path)+meta('og:locale',lang==='ru'?'ru_RU':'en_US')+meta('og:image',origin+'/study/art/hero.png')+meta('og:image:width','976')+meta('og:image:height','656')+meta('twitter:card','summary_large_image','name');
};
for(const path of paths){
 const file='public'+path+'index.html';
 const html=fs.readFileSync(file,'utf8').replace(/<!-- seo:start -->[\s\S]*?<!-- seo:end -->/g,'').replaceAll(tag,'').replace(/<link rel="canonical"[^>]*>/g,'');
 fs.writeFileSync(file,html.replace('</head>','<!-- seo:start -->'+(production?tag:'')+social(html,path)+(path==='/'?website+verification:'')+(['/', '/ru/'].includes(path)?alternates:'')+'<!-- seo:end -->'+'<link rel="canonical" href="'+origin+path+'"></head>'));
}
fs.writeFileSync('public/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+paths.map(path=>'<url><loc>'+origin+path+'</loc></url>').join('')+'</urlset>');
fs.writeFileSync('public/robots.txt','User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: '+origin+'/sitemap.xml\n');

