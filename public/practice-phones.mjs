import {bytes,mono} from './speech-audio.mjs';
import {compare,dictionaryForms,ipa,labels} from './phones.mjs';
const MODEL='https://huggingface.co/ozanmrcan/hubert-base-phoneme-en-onnx-int8/resolve/76832aa3a11bbca55a2124575f6ebf28072b31f0/phoneme.onnx';
const HASH='dc4b4c26a83ecff7ec5d837f78a0650ddcca52c6ec656f9716b3153f915494e0';
const SIZE=121931851;
let cached;
async function model(signal,progress){
 if(cached)return cached;
 const response=await fetch(MODEL,{signal,credentials:'omit',referrerPolicy:'no-referrer'});
 if(!response.ok)throw Error('download');
 const reader=response.body.getReader(),data=new Uint8Array(SIZE);let n=0;
 try{
  for(;;){
   const {value,done}=await reader.read();if(done)break;
   if(n+value.length>SIZE)throw Error('size');
   data.set(value,n);n+=value.length;progress(n/SIZE);
  }
 }finally{await reader.cancel().catch(()=>{})}
 if(n!==SIZE)throw Error('size');
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),x=>x.toString(16).padStart(2,'0')).join('');
 if(digest!==HASH)throw Error('integrity');
 cached=data.buffer;return cached;
}
export async function assess(reference,attempt,term,region,signal,progress){
 const [a,b]=await Promise.all([bytes(reference,signal).then(x=>mono(x)),attempt.arrayBuffer().then(x=>mono(x))]);
 signal.throwIfAborted();
 // Validate recordings against dictionary pronunciations only for American
 // samples. British and other accents are compared to the selected speaker.
 let forms=[];
 if(/^(US|GA)$/i.test(region)){
  const {dictionary}=await import('./ort/cmu.mjs');forms=dictionaryForms(dictionary,term);
 }
 const data=await model(signal,progress);
 signal.throwIfAborted();
 const result=await new Promise((resolve,reject)=>{
  const worker=new Worker(new URL('./phone-worker.mjs',import.meta.url),{type:'module'});
  const finish=(callback,value)=>{
   clearTimeout(timer);signal.removeEventListener('abort',cancel);worker.terminate();callback(value);
  };
  const cancel=()=>finish(reject,Error('cancelled'));
  const timer=setTimeout(()=>finish(reject,Error('timeout')),120000);
  signal.addEventListener('abort',cancel,{once:true});
  worker.onmessage=e=>e.data.error?finish(reject,Error(e.data.error)):finish(resolve,e.data);
  worker.onerror=()=>finish(reject,Error('worker'));
  const copy=data.slice(0);
  worker.postMessage({model:copy,reference:a,attempt:b},[copy,a.buffer,b.buffer]);
 });
 const {a:ref,b:spoken}=result,verdict=compare(ref,spoken,forms);
 return {verdict,ref:ref.map(x=>ipa[x.id]),spoken:spoken.map(x=>ipa[x.id]),hint:verdict.i===undefined?null:labels[ref[verdict.i].id]};
}
export const tips={
 TH:['thin / sin / tin','Place the tip of your tongue gently between the teeth; let air pass without voicing.','Слегка помести кончик языка между зубами, пропусти воздух без голоса.'],
 DH:['then / den','Use the same tongue position as /θ/, but add your voice.','Положение языка как для /θ/, но добавь голос.'],
 IH:['ship / sheep','Keep the vowel short and relaxed.','Сделай гласный коротким и расслабленным.'],
 IY:['sheep / ship','Raise the front of your tongue and keep the vowel clear.','Подними переднюю часть языка; произнеси ясный /i/.'],
 AE:['cat / cut','Open your jaw and keep the tongue toward the front.','Открой рот шире, язык ближе к передней части рта.'],
 SH:['ship / sip','Move your tongue slightly back from /s/ and round your lips a little.','Отодвинь язык немного назад относительно /s/ и слегка округли губы.'],
 V:['vest / west','Touch the lower lip to the upper teeth and use your voice.','Коснись нижней губой верхних зубов и добавь голос.'],
 W:['west / vest','Round your lips without touching your teeth; then release.','Округли губы, не касаясь зубов, затем раскрой их.'],
 L:['light / right','Touch the ridge behind your upper teeth with the tongue tip.','Коснись кончиком языка бугорка за верхними зубами.'],
 R:['right / light','Keep the tongue from touching the roof of your mouth.','При произнесении /ɹ/ язык не касается нёба.'],
 NG:['sing / sin','Raise the back of the tongue and send air through the nose.','Подними заднюю часть языка, направь воздух через нос.'],
 T:['cat / cap','Close the air briefly with the tongue near the upper tooth ridge.','На мгновение перекрой воздух языком у бугорка за верхними зубами.']
};
