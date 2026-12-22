// Preserve the recorded voice and pitch; adjust only the amplitude.
const limit=16*1024*1024;
const cache=new Map();
export async function bytes(url,signal){
 const timeout=AbortSignal.timeout?.(15000);
 const combined=signal&&timeout&&AbortSignal.any?AbortSignal.any([signal,timeout]):signal||timeout;
 const response=await fetch(url,{signal:combined,credentials:'omit'});
 if(!response.ok||Number(response.headers.get('content-length'))>limit)throw Error('audio');
 const value=await response.arrayBuffer();
 if(value.byteLength>limit)throw Error('audio');
 return value;
}
export async function mono(data,rate=16000){
 const Audio=window.AudioContext||window.webkitAudioContext;
 if(!Audio)throw Error('audio');
 const decoder=new Audio();
 let source;
 try{source=await decoder.decodeAudioData(data.slice(0))}finally{await decoder.close().catch(()=>{})}
 if(source.duration>60)throw Error('length');
 const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext;
 const context=new Offline(1,Math.ceil(source.duration*rate),rate),node=context.createBufferSource();
 node.buffer=source;node.connect(context.destination);node.start();
 return (await context.startRendering()).getChannelData(0);
}
export function normalized(input,rate=24000){
 const step=Math.round(rate*.025),frames=[];
 for(let i=0;i<input.length;i+=step){
  let sum=0;
  for(let j=i;j<Math.min(i+step,input.length);j++){sum+=input[j]**2}
  frames.push(Math.sqrt(sum/Math.min(step,input.length-i)));
 }
 const top=Math.max(...frames);
 if(top<.001)throw Error('silent');
 const active=frames.filter(r=>r>top*.10).sort((a,b)=>a-b);
 const typical=active[Math.floor((active.length-1)*.65)];
 // Target -15 dBFS active RMS, cap gain and use soft knee above 0.8.
 const gain=Math.min(12,Math.max(.25,.178/typical));
 return Float32Array.from(input,v=>{
  const x=Math.abs(v*gain);
  return Math.sign(v)*(x>.8?.8+.18*Math.tanh((x-.8)/.18):x);
 });
}
export function wav(samples,rate=24000){
 const result=new ArrayBuffer(44+samples.length*2),v=new DataView(result);
 const s=(o,t)=>[...t].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));
 s(0,'RIFF');v.setUint32(4,result.byteLength-8,true);s(8,'WAVE');s(12,'fmt ');
 v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);
 v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);s(36,'data');
 v.setUint32(40,samples.length*2,true);
 for(let i=0;i<samples.length;i++)v.setInt16(44+i*2,Math.round(Math.max(-1,Math.min(1,samples[i]))*32767),true);
 return new Blob([result],{type:'audio/wav'});
}
export async function loud(url,signal){
 if(cache.has(url))return cache.get(url);
 const raw=await bytes(url,signal),samples=await mono(raw,24000);
 const result=wav(normalized(samples));
 if(cache.size>=12)cache.delete(cache.keys().next().value);cache.set(url,result);
 return result;
}
