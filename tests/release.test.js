import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
const root=fileURLToPath(new URL('../',import.meta.url));
const read=(name)=>fs.readFileSync(path.join(root,name),'utf8');
test('preview build produces unique canonical and social metadata, public sitemap and crawlable noindex pages',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'te-release-'));
 try{
  const routes=JSON.parse(read('routes.json'));
  for(const name of ['build.js','routes.json','package.json'])fs.copyFileSync(path.join(root,name),path.join(dir,name));
  for(const route of [...routes,'/study/','/account/']){
   const file='public'+route+'index.html';fs.mkdirSync(path.dirname(path.join(dir,file)),{recursive:true});
   fs.copyFileSync(path.join(root,file),path.join(dir,file));
  }
  const env={...process.env,SITE_URL:'https://example.test',VERCEL_ENV:'preview'};
  const run=()=>execFileSync(process.execPath,['build.js'],{cwd:dir,env});
  const built=name=>fs.readFileSync(path.join(dir,name),'utf8');
  run();
  const snapshot=built('public/index.html');run();assert.equal(built('public/index.html'),snapshot);
  for(const route of [...routes,'/account/']){
   const page=built('public'+route+'index.html');
   assert.equal(page.split('class="info-links"').length,2,route);
   for(const slug of ['about','privacy','terms','feedback','install'])assert.ok(page.includes('href="/'+slug+'/"'));
  }
  const sitemap=built('public/sitemap.xml');
  const robots=built('public/robots.txt');
  assert.equal(new Set(routes).size,routes.length);
  assert.equal([...sitemap.matchAll(/<loc>/g)].length,routes.length);
  for(const route of routes){
   const html=built('public'+route+'index.html');
   assert.ok(sitemap.includes('<loc>https://example.test'+route+'</loc>'));
   assert.equal([...html.matchAll(/rel="canonical"/g)].length,1);
   assert.ok(html.includes('rel="canonical" href="https://example.test'+route+'"'));
   for(const prop of ['title','description','site_name','image','url','locale']){
    assert.equal([...html.matchAll(new RegExp('property="og:'+prop+'"','g'))].length,1,route+' '+prop);
   }
   assert.ok(html.includes('property="og:url" content="https://example.test'+route+'"'));
   assert.doesNotMatch(html,/name="robots" content="noindex/);
   assert.doesNotMatch(html,/src="\/analytics.js"/);
  }
  for(const route of ['/','/ru/']){
   const html=built('public'+route+'index.html');
   for(const lang of ['en','ru','x-default'])assert.equal([...html.matchAll(new RegExp('<link rel="alternate" hreflang="'+lang+'"','g'))].length,1);
  }
  for(const route of ['/study/','/account/']){
   assert.match(built('public'+route+'index.html'),/name="robots" content="noindex/);
   assert.ok(!sitemap.includes('<loc>https://example.test'+route+'</loc>'));
   assert.ok(!robots.includes('Disallow: '+route));
  }
  assert.match(robots,/Disallow: \/api\//);
  assert.match(robots,/Sitemap: https:\/\/example.test\/sitemap.xml/);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
test('public CSP forbids arbitrary inline scripts and preserves the isolated flashcard preview',()=>{
 const {headers}=JSON.parse(read('vercel.json'));
 const values=source=>Object.fromEntries(headers.find(rule=>rule.source===source).headers.map(h=>[h.key,h.value]));
 const global=values('/(.*)');
 const policy=global['Content-Security-Policy'];
 assert.match(policy,/default-src 'self'/);
 assert.match(policy,/connect-src 'self'/);
 assert.doesNotMatch(policy,/script-src[^;]*unsafe-inline/);
 assert.match(global['Permissions-Policy'],/microphone=\(\)/);
 const window={};new Function('window',read('public/lab/portfolio.js'))(window);
 const code=window.Portfolio.app({title:'Deck',pairs:'a | b\nc | d\ne | f'}).match(/<script>([\s\S]*?)<\/script>/)[1];
 const hash=createHash('sha256').update(code).digest('base64');
 assert.ok(policy.includes("'sha256-"+hash+"'"));
 assert.equal(values('/(study|account)/(.*)')['Cache-Control'],'private, no-store');
 assert.match(values('/study/art/(.*)')['Cache-Control'],/^public,/);
});
test('optimized hero is present, smaller and prioritized without lazy loading',()=>{
 const hero=fs.readFileSync(path.join(root,'public/study/art/hero.webp'));
 assert.equal(hero.toString('ascii',0,4),'RIFF');assert.equal(hero.toString('ascii',8,12),'WEBP');
 assert.ok(hero.length<fs.statSync(path.join(root,'public/study/art/hero.png')).size);
 for(const page of ['public/index.html','public/ru/index.html','public/study/main.js']){
  const img=read(page).match(/<img[^>]*hero\.webp[^>]*>/)?.[0];
  assert.ok(img,page);assert.match(img,/width="976" height="656"/);
  assert.match(img,/fetchpriority="high"/);assert.doesNotMatch(img,/loading="lazy"/);
 }
});
