const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const window={};
vm.runInNewContext(fs.readFileSync(__dirname+'/../public/words.js','utf8'),{window});
const {samples,valid}=window.WordStudio;
test('English audio only, preserving different accents and removing duplicates',()=>{
 const rows=samples('==German==\n{{audio|de|de.ogg}}\n==English==\n===Pronunciation===\n{{audio|en|En-us-code.ogg|a=US}}\n{{audio|en|En-us-code.ogg}}\n{{audio|en|uk.wav|a=UK}}\n==Spanish==\n{{audio|en|other.wav}}');
 assert.equal(rows.length,2);assert.equal(rows[1].region,'UK');
});
test('English section at end is supported; skip tagged speech synthesis and external URLs',()=>{
 const rows=samples('==English==\n{{audio|en|tts.ogg|q=TTS}} {{audio|en|https://fake.example/x.ogg}} {{audio|en|En-code.mp3}}');
 assert.equal(rows.length,1);assert.equal(rows[0].name,'En-code.mp3');
 assert.equal(samples('==Italian==\n{{audio|en|En-code.mp3}}').length,0);
});
test('keep programming punctuation and prevent compound API requests',()=>{
 for(const x of ['C++','C#','Wi-Fi','node.js','pull request'])assert.ok(valid(x));
 for(const x of ['','bad|request','https://example.com','a'.repeat(65)])assert.ok(!valid(x));
});
