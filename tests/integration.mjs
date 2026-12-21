import PocketBase from 'pocketbase';
import assert from 'node:assert/strict';
const base='http://127.0.0.1:8090',id=Date.now().toString(36),password='TestPassword123!';
const a=new PocketBase(base),b=new PocketBase(base),a2=new PocketBase(base);
const emailA=`test-a-${id}@example.test`,emailB=`test-b-${id}@example.test`;
let w;
try{
  await a.collection('users').create({email:emailA,password,passwordConfirm:password});
  await b.collection('users').create({email:emailB,password,passwordConfirm:password});
  await a.collection('users').authWithPassword(emailA,password);
  await b.collection('users').authWithPassword(emailB,password);
  w=await a.collection('workspaces').create({owner:a.authStore.record.id,name:'Integration test',problem:'Check local persistence',data:{requirements:[]}});
  assert.equal((await a.collection('workspaces').getOne(w.id)).name,'Integration test');
  await a2.collection('users').authWithPassword(emailA,password);
  assert.equal((await a2.collection('workspaces').getOne(w.id)).name,'Integration test');
  await assert.rejects(()=>b.collection('workspaces').getOne(w.id));
  await assert.rejects(()=>b.collection('workspaces').update(w.id,{name:'Hijacked'}));
  await assert.rejects(()=>b.collection('workspaces').create({owner:a.authStore.record.id,name:'Hijacked',problem:'no'}));
  console.log('PASS registration, authentication, workspace persistence, cross-user read/update/create denial');
}finally{
  if(w)await a.collection('workspaces').delete(w.id).catch(()=>{});
  if(a.authStore.record)await a.collection('users').delete(a.authStore.record.id).catch(()=>{});
  if(b.authStore.record)await b.collection('users').delete(b.authStore.record.id).catch(()=>{});
}
