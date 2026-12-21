const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const window={};
for(const file of ['lab/cases','lab/dialogues','study/course','study/sound']){
 new Function('window',fs.readFileSync(path.join(__dirname,'../public',file+'.js'),'utf8'))(window);
}
const {corpus,match,clean}=window.SoundLab;
test('pronunciation index contains 120 distinct recording keys and 25 spoken examples',()=>{
 const rows=corpus();assert.equal(rows.length,145);
 assert.equal(new Set(rows.filter(r=>r.id).map(r=>r.id)).size,120);
 for(const row of rows)assert.ok(row.text.trim()&&!row.text.includes('['));
 assert.ok(rows.filter(r=>match(r.text,'research')).length>=6);
});
test('whole phrases match across whitespace without matching substrings',()=>{
 const text='Open a Pull  Request today.';
 assert.deepEqual(match(text,'pull request'),[7,20]);
 assert.equal(match('researcher','research'),null);
 assert.equal(clean('Hello, WORLD!'),'hello world');
});
