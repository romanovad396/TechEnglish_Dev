const {test}=require('node:test'),assert=require('node:assert/strict');
const mod=import('../public/phones.mjs'),audio=import('../public/speech-audio.mjs');
test('quiet recordings are amplified without clipping',async()=>{
 const {normalized,wav}=await audio;
 const quiet=Float32Array.from({length:24000},(_,i)=>.045*Math.sin(i*.09));
 const loud=normalized(quiet);
 assert.ok(Math.max(...loud)>Math.max(...quiet)*2);
 assert.ok(Math.max(...loud)<1);
 assert.equal((await wav(loud).arrayBuffer()).byteLength,48044);
 assert.throws(()=>normalized(new Float32Array(100)),/silent/);
});
test('CTC collapses repeated phones, but not across blank',async()=>{
 const {decode}=await mod;
 const values=new Float32Array(43*5).fill(-12);
 [16,16,40,16,41].forEach((id,i)=>values[i*43+id]=-.02);
 assert.deepEqual(decode(values,43).map(x=>x.id),[16,16]);
});
test('compare native variants, report confident UH/IH difference, reject mismatched reference',async()=>{
 const {compare,dictionaryForms,labels}=await mod;
 const phones=s=>s.split(' ').map(x=>({id:labels.indexOf(x),p:.98}));
 const ref=phones('SH IH P'),attempt=phones('SH IY P');
 const expected=dictionaryForms({ship:'SH IH1 P'},'ship');
 assert.equal(compare(ref,attempt,expected).kind,'pair');
 assert.equal(compare(ref,ref,expected).kind,'match');
 assert.equal(compare(ref,attempt,expected.concat([attempt.map(x=>x.id)])).kind,'variant');
 assert.equal(compare(phones('F IH N'),phones('S IH N'),dictionaryForms({thin:'TH IH1 N'},'thin')).kind,'reference');
 assert.equal(compare(ref,attempt.map(x=>({...x,p:.51})),expected).kind,'unclear');
});
test('signal gate rejects silence, padding retains boundary phones',async()=>{
 const {prepare}=await mod;
 assert.throws(()=>prepare(new Float32Array(16000)),/signal/);
 const input=Float32Array.from({length:16000},(_,i)=>Math.sin(i*.12)*.3);
 const output=prepare(input);
 assert.equal(output.length,input.length+9600);
 assert.ok(output.slice(0,4800).every(v=>v===0));
});
