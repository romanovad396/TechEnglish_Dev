import * as ort from './ort/ort.wasm.min.mjs';
import {decode,prepare} from './phones.mjs';
ort.env.wasm.numThreads=1;ort.env.wasm.proxy=false;
let session;
async function infer(samples){
 const x=prepare(samples);
 const tensor=new ort.Tensor('float32',x,[1,x.length]);
 const result=await session.run({[session.inputNames[0]]:tensor});
 const y=result[session.outputNames[0]];
 return decode(y.data,y.dims.at(-1));
}
self.onmessage=async({data})=>{
 try{
  if(data.model)session=await ort.InferenceSession.create(data.model,{executionProviders:['wasm'],graphOptimizationLevel:'basic'});
  const a=await infer(data.reference),b=await infer(data.attempt);
  self.postMessage({a,b});
 }catch(e){self.postMessage({error:e.message})}
};
