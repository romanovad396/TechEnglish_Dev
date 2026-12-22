import { handleAccount } from '../../api/account.js';

// Enable account operations only on the configured, public backup origin.
// Preview deployments must never accept production credentials.
export const config = { path: ['/api/account', '/api/account/'] };
const maxBody = 850000;
const responseHeaders = () => new Headers({
  'Content-Type':'application/json; charset=utf-8',
  'Cache-Control':'private, no-store',
  'X-Robots-Tag':'noindex, nofollow',
  'X-Content-Type-Options':'nosniff',
  'X-Frame-Options':'DENY',
  'Referrer-Policy':'no-referrer'
});
const failure = (status,message) => new Response(JSON.stringify({message}),{status,headers:responseHeaders()});

export async function serveAccount(request, {
  origin=process.env.NETLIFY_SITE_ORIGIN,
  accountHandler=handleAccount
} = {}) {
  let site;
  try {
    site=new URL(origin);
    if(site.protocol!=='https:' || site.origin!==origin) throw Error();
  } catch { return failure(503,'Account service is unavailable.'); }
  if(request.method!=='POST') return failure(405,'POST required.');
  const url=new URL(request.url);
  if(url.origin!==site.origin || request.headers.get('origin')!==site.origin)
    return failure(403,'Invalid origin.');
  if(!/^application\/json(?:;|$)/i.test(request.headers.get('content-type')||''))
    return failure(415,'JSON required.');
  if(Number(request.headers.get('content-length'))>maxBody)
    return failure(413,'Request is too large.');
  let body;
  try {
    if(!request.body) return failure(400,'JSON object required.');
    const reader=request.body.getReader();
    const chunks=[];
    let size=0;
    while(true){
      const {done,value}=await reader.read();
      if(done)break;
      size+=value.byteLength;
      if(size>maxBody){
        await reader.cancel().catch(()=>{});
        return failure(413,'Request is too large.');
      }
      chunks.push(Buffer.from(value));
    }
    body=JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch { return failure(400,'Invalid JSON.'); }
  let status=200;
  const headers=responseHeaders();
  const res={
    status(code){status=code;return res;},
    setHeader(name,value){
      headers.delete(name);
      for(const item of Array.isArray(value)?value:[value]) headers.append(name,String(item));
    },
    json(payload){return new Response(JSON.stringify(payload),{status,headers});}
  };
  try {
    return await accountHandler({
      method:request.method,
      headers:{
        origin:request.headers.get('origin'),
        host:site.host,
        'content-type':request.headers.get('content-type'),
        cookie:request.headers.get('cookie')||''
      },
      body
    },res,{callback:site.origin+'/account/'});
  } catch { return failure(503,'Service temporarily unavailable.'); }
}
export default async function account(request){
  return serveAccount(request);
}
