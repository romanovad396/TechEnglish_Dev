export async function request(body,signal){
 const response=await fetch('/api/account',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal});
 const payload=await response.json().catch(()=>({message:'Сервис временно недоступен.'}));
 if(!response.ok){const error=new Error(payload.message);error.status=response.status;throw error;}
 return payload;
}
