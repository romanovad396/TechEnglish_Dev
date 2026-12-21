const {test}=require('node:test');
const assert=require('node:assert/strict');
test('registration, optional surname and retained profile with isolated account API',async t=>{
 const {default:handler}=await import('../api/account.js');
 const old={...process.env};
 t.after(()=>{process.env=old});
 process.env.SUPABASE_URL='https://service.example';
 process.env.SUPABASE_ANON_KEY='test-only';
 let metadata,stored=null;
 t.mock.method(global,'fetch',async(path,options)=>{
  if(new URL(path).pathname==='/auth/v1/signup'){
   metadata=JSON.parse(options.body).data;return Response.json({});
  }
  if(path.endsWith('/auth/v1/user'))return Response.json({id:'learner',email:'learner@example.test',user_metadata:metadata});
  if(path.includes('study_progress'))return Response.json(stored?[stored]:[]);
  throw Error('unexpected endpoint');
 });
 async function send(body){
  let code=200;
  return handler({method:'POST',headers:{'content-type':'application/json',host:'example.test',origin:'https://example.test',cookie:'te_session=test'},body},{
   setHeader(){},status(n){code=n;return this},json(data){return {code,data}}
  });
 }
 const input={action:'register',email:'learner@example.test',password:'fake-test-only-phrase'};
 assert.equal((await send({...input,firstName:'  '})).code,400);
 assert.equal((await send({...input,firstName:'  Jo '})).code,200);
 assert.deepEqual(metadata,{te_first:'Jo',te_last:''});
 const profile=async()=>JSON.parse((await send({action:'session'})).data.data['te-profile']);
 assert.deepEqual(await profile(),{first:'Jo',last:''});
 stored={version:4,data:{'te-profile':'{"first":"Jo","last":"Li"}'}};
 assert.deepEqual(await profile(),{first:'Jo',last:'Li'});
});
