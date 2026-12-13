import fs from 'node:fs';
const base=process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL && 'https://'+process.env.VERCEL_PROJECT_PRODUCTION_URL);
if(!base)throw Error('Set SITE_URL to the public HTTPS origin');
const origin=new URL(base).origin;
if(!origin.startsWith('https://'))throw Error('SITE_URL requires HTTPS');
const paths=JSON.parse(fs.readFileSync('routes.json','utf8'));
const icons='<link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48"><link rel="icon" href="/favicon.svg" type="image/svg+xml" sizes="any"><link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180">';
for(const path of new Set([...paths,'/account/','/study/'])){
 const file='public'+path+'index.html';
 const html=fs.readFileSync(file,'utf8').replaceAll(icons,'');
 fs.writeFileSync(file,html.replace('</head>',icons+'</head>'));
}
const tag='<script type="module" src="/analytics.js"></script>';
const production=process.env.VERCEL_ENV==='production';
if(production){
  const sdk=fs.readFileSync(new URL(import.meta.resolve('@vercel/analytics')), 'utf8');
  fs.writeFileSync('public/analytics.js',sdk+'\n'+fs.readFileSync('analytics-init.js','utf8'));
}
for(const path of paths){
 const file='public'+path+'index.html';
 const html=fs.readFileSync(file,'utf8').replaceAll(tag,'').replace(/<link rel="canonical"[^>]*>/g,'');
 fs.writeFileSync(file,html.replace('</head>',(production?tag:'')+'<link rel="canonical" href="'+origin+path+'"></head>'));
}
fs.writeFileSync('public/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+paths.map(path=>'<url><loc>'+origin+path+'</loc></url>').join('')+'</urlset>');
fs.writeFileSync('public/robots.txt','User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /study/\nDisallow: /account/\nSitemap: '+origin+'/sitemap.xml\n');
