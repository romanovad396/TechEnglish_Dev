import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=path=>fs.readFileSync(new URL('../'+path,import.meta.url),'utf8');
test('private routes prohibit caching, indexing and external scripts without deindexing public pages',()=>{
 const config=JSON.parse(read('vercel.json'));
 const all=config.headers.find(x=>x.source==='/(.*)');
 const workspace=config.headers.find(x=>x.source==='/(study|account)/(.*)');
 const account=config.headers.find(x=>x.source==='/account/(.*)');
 const byKey=route=>Object.fromEntries(route.headers.map(h=>[h.key,h.value]));
 assert.equal(byKey(all)['X-Content-Type-Options'],'nosniff');
 assert.equal(byKey(all)['X-Frame-Options'],'DENY');
 assert.equal(byKey(all)['X-Robots-Tag'],undefined);
 assert.equal(byKey(workspace)['X-Robots-Tag'],'noindex, nofollow');
 assert.equal(byKey(workspace)['Cache-Control'],'private, no-store');
 assert.match(byKey(account)['Content-Security-Policy'],/script-src 'self';/);
 assert.match(byKey(account)['Content-Security-Policy'],/frame-ancestors 'none'/);
});
test('fresh-install schema contains the same migration and reservation contract',()=>{
 const migration=read('supabase/migrations/20261221_security_hardening.sql');
 assert.ok(read('schema.sql').includes(migration));
 assert.match(migration,/octet_length\(data::text\)<=800000\) not valid/);
 assert.match(migration,/if uid is null then return false/);
 assert.match(migration,/if global_used>=100 then return false/);
 assert.match(migration,/q.used<6/);
 assert.match(migration,/q.daily_used<30/);
 assert.match(migration,/if count_used is null then return false/);
 assert.match(migration,/revoke all on public.mentor_daily_total from public,anon,authenticated/);
 assert.match(migration,/security definer set search_path = ''/);
 assert.match(migration,/commit;\s*$/);
});

test('the sandboxed flashcard preview allows only its fixed script by content hash',async()=>{
 const {createHash}=await import('node:crypto');
 const window={};
 new Function('window',read('public/lab/portfolio.js'))(window);
 const preview=d=>window.Portfolio.app(d).match(/<script>([\s\S]*?)<\/script>/)[1];
 const sample=preview({title:'Deck',pairs:'a | b\nc | d\ne | f'});
 assert.equal(preview({title:'<script>unsafe()</script>',pairs:'<img> | text\nc | d\ne | f'}),sample);
 const hash="'sha256-"+createHash('sha256').update(sample).digest('base64')+"'";
 const policy=JSON.parse(read('vercel.json')).headers.find(x=>x.source==='/study/(.*)').headers.find(h=>h.key==='Content-Security-Policy').value;
 assert.ok(policy.includes("script-src 'self' "+hash+";"));
 assert.doesNotMatch(policy,/script-src[^;]*unsafe-inline/);
 assert.match(read('public/lab/portfolio.js'),/setAttribute\('sandbox','allow-scripts'\)/);
});
