export async function request(body,signal){
 let response;
 try{response=await fetch('/api/account',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:signal||(typeof AbortSignal!=='undefined'&&AbortSignal.timeout?AbortSignal.timeout(35000):undefined)});}
 catch{throw new Error('Connection interrupted. Please try again.');}
 const payload=await response.json().catch(()=>null);
 if(!payload)throw new Error('Service temporarily unavailable.');
 if(!response.ok){const error=new Error(payload.message);error.status=response.status;error.code=payload.code;if(Number.isFinite(payload.retryAfter)&&payload.retryAfter>0)error.retryAfter=payload.retryAfter;throw error;}
 return payload;
}
