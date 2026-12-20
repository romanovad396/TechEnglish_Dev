const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const code=fs.readFileSync(__dirname+'/../public/chip.js','utf8');
function chip(initial={}){
 const store=new Map(Object.entries(initial).map(([k,v])=>[k,JSON.stringify(v)]));
 const win={studyStore:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}};
 const doc={body:null,querySelector:()=>null,querySelectorAll:()=>[]};
 new Function('window','document','setTimeout',code)(win,doc,()=>{});
 return win.StudyChip;
}
test('a streak stays available until local midnight and resets after a missed date',()=>{
 const {summary}=chip();
 const dates=['2026-12-31','2027-01-01','2027-01-01','2026-12-30','2027-02-31','2027-04-15'];
 const s=summary(new Date(2027,0,2,23,59),dates,{'2027-01-02':12,'2026-12-31':102,'2027-01-01':90});
 assert.equal(s.streak,3);assert.equal(s.best,3);assert.equal(s.count,3);
 assert.equal(s.today,12);assert.equal(s.total,204);assert.equal(s.done,false);
 assert.equal(s.week.length,7);assert.equal(s.week.filter(d=>d.active).length,3);
 assert.equal(summary(new Date(2027,0,3),dates,{}).streak,0);
 const restart=summary(new Date(2027,0,3),[...dates,'2027-01-03'],{});
 assert.equal(restart.streak,1);assert.equal(restart.best,3);
});
test('time intervals split across midnight and leap day without rounding away seconds',()=>{
 const {addTime}=chip(),times={};
 const end=new Date(2028,1,29).getTime();
 addTime(times,end-4500,end+2250);
 addTime(times,end+2250,end+4000);
 assert.deepEqual(times,{'2028-02-28':4.5,'2028-02-29':4});
});
test('legacy dates and recorded seconds are preserved, sessions count once per day',()=>{
 const instance=chip({'techenglish-course-v1':{goal:20,dates:['2001-12-01']},'techenglish-byte-v1':{dates:['2001-12-01','2001-12-02']},'te-study-time':{'2001-12-01':600}});
 const before=instance.stats();
 assert.equal(before.count,2);assert.equal(before.total,600);assert.equal(before.streak,0);
 instance.complete();instance.complete();
 const after=instance.stats();
 assert.equal(after.goal,20);assert.equal(after.count,3);assert.equal(after.streak,1);
 assert.ok(after.done);assert.equal(after.best,2);
});
