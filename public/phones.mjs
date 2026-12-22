// The model emits CTC log probabilities for English ARPAbet phones.
export const labels='AA AE AH AO AW AY B CH D DH EH ER EY F G HH IH IY JH K L M N NG OW OY P R S SH T TH UH UW V W Y Z ZH'.split(' ');
export const ipa='ɑ æ ʌ ɔ aʊ aɪ b tʃ d ð ɛ ɝ eɪ f ɡ h ɪ i dʒ k l m n ŋ oʊ ɔɪ p ɹ s ʃ t θ ʊ u v w j z ʒ'.split(' ');
export function prepare(samples){
 const step=320,levels=[];
 let peak=0,clipped=0;
 for(let i=0;i<samples.length;i+=step){
  let sum=0;
  for(let j=i;j<Math.min(i+step,samples.length);j++){
   sum+=samples[j]**2;if(Math.abs(samples[j])>.997)clipped++;
  }
  const rms=Math.sqrt(sum/step);levels.push(rms);peak=Math.max(peak,rms);
 }
 if(peak<.004||clipped>samples.length*.04)throw Error('signal');
 const start=levels.findIndex(x=>x>peak*.035),end=levels.findLastIndex(x=>x>peak*.035);
 if(end-start<4||end-start>235)throw Error('length');
 const x=samples.slice(Math.max(0,start-9)*step,(end+10)*step);
 let mean=0,v=0;
 for(const s of x)mean+=s/x.length;
 for(const s of x)v+=(s-mean)**2/x.length;
 const scale=Math.sqrt(v+1e-7);
 for(let i=0;i<x.length;i++)x[i]=(x[i]-mean)/scale;
 const padded=new Float32Array(x.length+9600);padded.set(x,4800);return padded;
}
export function decode(values,width){
 if(width!==43)throw Error('model');
 const phones=[];let prev=-1;
 for(let i=0;i<values.length;i+=width){
  let best=0;
  for(let j=1;j<width;j++)if(values[i+j]>values[i+best])best=j;
  if(best<labels.length){
   const confidence=Math.exp(values[i+best]);
   if(prev!==best)phones.push({id:best,p:confidence});
   else phones.at(-1).p=Math.max(phones.at(-1).p,confidence);
  }
  prev=best;
 }
 return phones;
}
export const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
export function dictionaryForms(dict,term){
 const words=term.toLowerCase().trim().split(/\s+/);
 let forms=[[]];
 for(const word of words){
  if(!/^[a-z']+$/.test(word))return [];
  const variants=[dict[word]];
  for(let i=2;i<=8;i++)if(dict[word+'('+i+')'])variants.push(dict[word+'('+i+')']);
  const tokens=variants.filter(Boolean).map(v=>v.split(' ').map(k=>labels.indexOf(k.replace(/[0-9]/g,'')))).filter(v=>v.every(i=>i>=0));
  if(!tokens.length)return [];
  forms=forms.flatMap(a=>tokens.map(b=>a.concat(b))).slice(0,64);
 }
 return forms;
}
export function compare(a,b,forms=[]){
 if([a,b].some(s=>s.length<1||s.length>35||s.reduce((v,x)=>v+x.p,0)/s.length<.70))return {kind:'unclear'};
 // If the dictionary and the recognizer disagree on the reference, do not
 // confuse a recognition error or a legitimate accent with a learner error.
 if(forms.length&&!forms.some(f=>same(f,a.map(x=>x.id))))return {kind:'reference'};
 if(same(a.map(x=>x.id),b.map(x=>x.id)))return {kind:'match'};
 if(forms.some(f=>same(f,b.map(x=>x.id))))return {kind:'variant'};
 const d=Array.from({length:a.length+1},(_,i)=>Array.from({length:b.length+1},(_,j)=>i+j));
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+Number(a[i-1].id!==b[j-1].id));
 let i=a.length,j=b.length;
 if(d[i][j]>Math.max(i,j)*.5)return {kind:'retry'};
 const differences=[];
 while(i||j){
  if(i&&j&&d[i][j]===d[i-1][j-1]+Number(a[i-1].id!==b[j-1].id)){
   i--;j--;
   if(a[i].id!==b[j].id&&Math.min(a[i].p,b[j].p)>.85)differences.push({kind:'pair',i,j});
  }else if(i&&d[i][j]===d[i-1][j]+1){i--;if(a[i].p>.92)differences.push({kind:'missing',i})}
  else j--;
 }
 return differences.pop()||{kind:'unclear'};
}
