import { expect, test } from 'bun:test';
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createSettings } from './settings.js';
import { resolveProvider } from './providers.js';

test('old settings import only once, and switching providers uses the selected saved key after restart',async()=>{
  const dir=await mkdtemp(join(tmpdir(),'susume-settings-'));
  try{
    const file=join(dir,'settings-v1.json');
    let imports=0;
    const readLegacy=async()=>{imports++;return {'review-key':'old-or-key','typesafe-key':'old-ts-key','max-continuations':'7'};};
    const store=createSettings(readLegacy,file,()=>{});
    await Promise.all([store.view(),store.read(),store.view()]);
    expect(imports).toBe(1);
    expect(await store.save({revision:0,source:'openrouter',maxContinuations:7,key:''})).toMatchObject({status:200,body:{revision:0}});
    const change=await store.save({revision:0,source:'typesafe',maxContinuations:6,key:'new-ts-key'});
    expect(change.status).toBe(200);
    expect(JSON.stringify(change.body)).not.toMatch(/(?:old|new)-(?:or|ts)-key/);
    expect(await readFile(file,'utf8')).toContain('old-or-key');
    const restarted=createSettings(async()=>{throw Error('host storage is unavailable');},file,()=>{});
    expect(await restarted.view()).toMatchObject({revision:1,maxContinuations:6});
    expect((await restarted.view()).warning).toBeUndefined();
    expect(resolveProvider(await restarted.read()).key).toBe('new-ts-key');
    expect((await restarted.save({revision:1,source:'openrouter',maxContinuations:6})).status).toBe(200);
    expect(resolveProvider(await restarted.read()).key).toBe('old-or-key');
  }finally{await rm(dir,{recursive:true,force:true});}
});

test('custom auth keeps a legacy key for its origin only and never returns a stored query string',async()=>{
  const dir=await mkdtemp(join(tmpdir(),'susume-settings-'));
  try{
    const readLegacy=async()=>({'review-provider':'custom','custom-url':'https://old.example/judge?hidden=private','custom-model':'m','custom-key':'old-key','custom-key-origin':'https://old.example'});
    const store=createSettings(readLegacy,join(dir,'settings-v1.json'),()=>{});
    expect((await store.view()).custom).toEqual({url:'',privateUrl:true,model:'m',auth:'bearer'});
    const before={revision:0,source:'custom',maxContinuations:3,customModel:'m',customAuth:'bearer'};
    expect((await store.save({...before,customUrl:'',maxContinuations:4})).status).toBe(200);
    expect(resolveProvider(await store.read()).url).toBe('https://old.example/judge?hidden=private');
    const moved={...before,revision:1,customUrl:'https://new.example/judge'};
    expect((await store.save(moved)).status).toBe(400);
    expect(resolveProvider(await store.read()).key).toBe('old-key');
    expect((await store.save({...moved,key:'new-origin-key'})).status).toBe(200);
    expect(resolveProvider(await store.read()).key).toBe('new-origin-key');
    expect((await store.save({...moved,revision:2,customUrl:'http://127.0.0.1:8777/judge',customAuth:'none'})).status).toBe(200);
    expect(resolveProvider(await store.read()).key).toBe('');
  }finally{await rm(dir,{recursive:true,force:true});}
});

test('corrupt settings never fall back to old provider settings, even during explicit recovery',async()=>{
  const dir=await mkdtemp(join(tmpdir(),'susume-settings-'));
  try{
    const file=join(dir,'settings-v1.json');
    await writeFile(file,'{"revision":1,"values":{"review-provider":7}}');
    const targets=[];
    const legacy=async()=>({'review-key':'legacy'});
    const store=createSettings(legacy,file,(id,changed)=>{if(changed)targets.push(id);});
    expect(resolveProvider(await store.read()).id).toBeNull();
    expect(await store.view()).toMatchObject({source:null,warning:expect.any(String)});
    const restarted=createSettings(legacy,file,(id,changed)=>{if(changed)targets.push(id);});
    expect(resolveProvider(await restarted.read()).id).toBeNull();
    expect((await restarted.save({revision:0,source:'openrouter',maxContinuations:3,key:'new-key'})).status).toBe(200);
    expect(resolveProvider(await restarted.read()).key).toBe('new-key');
    expect((await readdir(dir)).some(name=>name.startsWith('settings-v1.json.corrupt-'))).toBe(true);
    expect(targets).toHaveLength(1);
  }finally{await rm(dir,{recursive:true,force:true});}
});

test('a broken legacy read cannot silently select OpenRouter, but the panel can save a new key',async()=>{
  const dir=await mkdtemp(join(tmpdir(),'susume-settings-'));
  try{
    const file=join(dir,'settings-v1.json');
    const store=createSettings(async()=>{throw Error('private details')},file,()=>{});
    expect(resolveProvider(await store.read()).id).toBeNull();
    expect(await store.view()).toMatchObject({source:null,warning:expect.any(String)});
    const result=await store.save({revision:0,source:'typesafe',maxContinuations:3,key:'new-key'});
    expect(result.status).toBe(200);
    expect(resolveProvider(await store.read()).key).toBe('new-key');
    expect(result.body.warning).toBeUndefined();
    expect(JSON.stringify(result)).not.toMatch(/private details|new-key/);
  }finally{await rm(dir,{recursive:true,force:true});}
});

test('explicit key removal never resumes using a legacy key, even after restart',async()=>{
  const dir=await mkdtemp(join(tmpdir(),'susume-settings-'));
  try{
    const file=join(dir,'settings-v1.json');
    const legacy=async()=>({'review-key':'legacy-key'});
    const targets=[];
    const saves=[];
    const store=createSettings(legacy,file,(id,changed)=>{saves.push(changed);if(changed)targets.push(id);});
    expect((await store.save({revision:0,source:'openrouter',maxContinuations:3,key:'replacement'})).status).toBe(200);
    expect(targets).toEqual([]);
    const cleared=await store.save({revision:1,source:'openrouter',maxContinuations:3,clearKey:true});
    expect(cleared).toMatchObject({status:200,body:{keys:{openrouter:false}}});
    expect(targets).toEqual([null]);
    expect(saves).toEqual([false,true]);
    expect(await readFile(file,'utf8')).not.toMatch(/replacement|legacy-key|"review-key"/);
    const restarted=createSettings(legacy,file,()=>{});
    expect(resolveProvider(await restarted.read()).id).toBeNull();
  }finally{await rm(dir,{recursive:true,force:true});}
});

test('old Off remains unconfigured until a provider is chosen, and Off cannot be saved',async()=>{
  const dir=await mkdtemp(join(tmpdir(),'susume-settings-'));
  try{
    const file=join(dir,'settings-v1.json');
    const readLegacy=async()=>({'review-provider':'off','review-key':'legacy-key'});
    const store=createSettings(readLegacy,file,()=>{});
    expect(await store.view()).toMatchObject({revision:0,source:null});
    expect(resolveProvider(await store.read()).id).toBeNull();
    expect((await store.save({revision:0,source:'off',maxContinuations:3})).status).toBe(400);
    const restarted=createSettings(readLegacy,file,()=>{});
    expect(resolveProvider(await restarted.read()).id).toBeNull();
    expect((await restarted.save({revision:0,source:'openrouter',maxContinuations:3})).status).toBe(200);
    expect(resolveProvider(await restarted.read()).key).toBe('legacy-key');
  }finally{await rm(dir,{recursive:true,force:true});}
});

test('migration preserves sparse overrides and does not resurrect a previously cleared key',async()=>{
  const dir=await mkdtemp(join(tmpdir(),'susume-settings-'));
  try{
    const file=join(dir,'settings-v1.json');
    await writeFile(file,JSON.stringify({revision:4,values:{'review-provider':'typesafe','typesafe-key':'','max-continuations':'8'},recovery:false}));
    const store=createSettings(async()=>({'review-key':'legacy-key','typesafe-key':'cleared-key','max-continuations':'5','unrelated':'ignore'}),file,()=>{});
    expect(await store.view()).toMatchObject({revision:4,source:'typesafe',maxContinuations:8,keys:{openrouter:true,typesafe:false}});
    expect(resolveProvider(await store.read()).id).toBeNull();
    expect(await readFile(file,'utf8')).not.toMatch(/cleared-key|unrelated|"typesafe-key"/);
    const restarted=createSettings(async()=>({'typesafe-key':'changed-key'}),file,()=>{});
    expect(resolveProvider(await restarted.read()).id).toBeNull();
  }finally{await rm(dir,{recursive:true,force:true});}
});

test('a failed import can be retried without writing the failure over existing overrides',async()=>{
  const dir=await mkdtemp(join(tmpdir(),'susume-settings-'));
  try{
    const file=join(dir,'settings-v1.json');
    const sparse=JSON.stringify({revision:2,values:{'max-continuations':'6'}});
    await writeFile(file,sparse);
    let available=false;
    const store=createSettings(async()=>{if(!available)throw Error('unavailable');return {'review-key':'legacy-key'};},file,()=>{});
    expect(resolveProvider(await store.read()).id).toBeNull();
    expect(await readFile(file,'utf8')).toBe(sparse);
    available=true;
    expect((await store.view()).warning).toBeUndefined();
    expect(resolveProvider(await store.read()).key).toBe('legacy-key');
  }finally{await rm(dir,{recursive:true,force:true});}
});

test('a retry that finishes after an explicit save cannot restore a cleared key',async()=>{
  const dir=await mkdtemp(join(tmpdir(),'susume-settings-'));
  try{
    const file=join(dir,'settings-v1.json');
    await writeFile(file,JSON.stringify({revision:1,values:{'review-key':'override'}}));
    const first=Promise.withResolvers(),second=Promise.withResolvers(),retryStarted=Promise.withResolvers();
    let reads=0;
    const store=createSettings(()=>{
      if(++reads===1)return first.promise;
      retryStarted.resolve();return second.promise;
    },file,()=>{});
    const save=store.save({revision:1,source:'openrouter',maxContinuations:3,clearKey:true});
    // Queue a retry once the failed import releases its slot, before the save
    // caller resumes. Keep the host response pending until the save commits.
    first.reject(Error('host temporarily unavailable'));
    await Promise.resolve();
    await Promise.resolve();
    const retry=store.read();
    await retryStarted.promise;
    expect(await save).toMatchObject({status:200,body:{keys:{openrouter:false}}});
    second.resolve({'review-key':'old-key'});
    expect(resolveProvider(await retry).id).toBeNull();
    expect(await readFile(file,'utf8')).not.toContain('old-key');
  }finally{await rm(dir,{recursive:true,force:true});}
},2000);
