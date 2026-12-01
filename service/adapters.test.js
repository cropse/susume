import {test,expect} from 'bun:test';
import {adapters} from './adapters.js';
import {MARK} from './review.js';

const message=(i,type,extra={})=>({id:`msg_${i}`,time:{created:i},type,...extra});
const user=(i,text)=>message(i,'user',{text});
const assistant=(i,text)=>message(i,'assistant',{content:[{type:'text',text}]});
const idle=i=>message(i,'idle',{outcome:'succeeded'});

function historyFixture(rows){
  const id='ses_example',reads=[];
  const io=adapters({}, {OPENCHAMBER_OPENCODE_URL:'http://127.0.0.1:4599',OPENCHAMBER_SERVICE_TOKEN:'fixture'},async url=>{
    if(!url.pathname.endsWith('/message'))return Response.json({id});
    const params=url.searchParams;
    reads.push(Object.fromEntries(params));
    const cursor=params.get('cursor');
    const order=cursor?.split(':')[0]??params.get('order');
    const offset=cursor?Number(cursor.split(':')[1]):0,limit=Number(params.get('limit'));
    const ordered=order==='desc'?[...rows].reverse():rows;
    const data=ordered.slice(offset,offset+limit);
    return Response.json({data,cursor:data.length?{next:`${order}:${offset+data.length}`}:{}});
  });
  return {read:()=>io.snapshot(id),reads};
}

test('long history is not fetched past the most recent turn boundary',async()=>{
  const old=Array.from({length:600},(_,i)=>user(i,'Unrelated old message'));
  const f=historyFixture([...old,idle(600),user(601,'Review the result.'),assistant(602,'Current final answer.'),idle(603)]);
  expect(await f.read()).toMatchObject({requirements:['Review the result.'],reply:'Current final answer.',requestId:'msg_601',lastIdle:'msg_603',latest:'msg_603'});
  expect(f.reads).toEqual([{order:'desc',limit:'12'}]);
});

test('newest-first pagination keeps the request across a Jev-generated continuation and retains same-turn corrections',async()=>{
  const old=Array.from({length:600},(_,i)=>user(i,'Unrelated old message'));
  const intermediate=Array.from({length:12},(_,i)=>assistant(606+i,'Intermediate step'));
  const f=historyFixture([...old,idle(600),user(601,'Diagnose the import.'),user(602,'Do not modify anything.'),assistant(603,'Still diagnosing.'),idle(604),user(605,MARK+'Continue.'),...intermediate,assistant(618,'Current final answer.'),idle(619)]);
  expect(await f.read()).toMatchObject({requirements:['Diagnose the import.','Do not modify anything.'],requestId:'msg_602',reply:'Current final answer.',lastIdle:'msg_619',latest:'msg_619'});
  expect(f.reads).toEqual([{order:'desc',limit:'12'},{cursor:'desc:12',limit:'12'}]);
});

test('accepts the first turn when the server signals end of history with an empty page',async()=>{
  const f=historyFixture([user(1,'Review this.'),assistant(2,'Reviewed.'),idle(3)]);
  expect(await f.read()).toMatchObject({requirements:['Review this.'],reply:'Reviewed.',lastIdle:'msg_3',stopAt:0});
  expect(f.reads).toEqual([{order:'desc',limit:'12'},{cursor:'desc:3',limit:'12'}]);
});

test('a user correction during an automated continuation does not hide the original constraints',async()=>{
  const f=historyFixture([idle(1),user(2,'Review only. Wait for my approval before changes.'),assistant(3,'Reviewing.'),idle(4),user(5,MARK+'Continue.'),user(6,'Include the second file.'),assistant(7,'Review in progress.'),idle(8)]);
  expect(await f.read()).toMatchObject({requirements:['Review only. Wait for my approval before changes.','Include the second file.'],requestId:'msg_6',reply:'Review in progress.'});
});

test('retains an interrupted outcome at the boundary of the new request',async()=>{
  const f=historyFixture([user(1,'Old task.'),message(2,'idle',{outcome:'interrupted'}),user(3,'Recheck.'),assistant(4,'Still working.'),idle(5)]);
  expect(await f.read()).toMatchObject({requirements:['Recheck.'],reply:'Still working.',lastIdle:'msg_5',stopAt:2});
});

test('does not review truncated context when the current request itself exceeds the read budget',async()=>{
  const steps=Array.from({length:384},(_,i)=>assistant(i+2,'Intermediate step'));
  const f=historyFixture([user(1,'Wait for my approval.'),...steps,idle(386)]);
  await expect(f.read()).rejects.toThrow('本輪');
  expect(f.reads).toHaveLength(33);
});

test('reads the current global continuation cap through host settings and defaults for invalid input',async()=>{
  let settings={};
  const io=adapters({readSettings:async()=>settings},{});
  for(const [raw,expected] of [[undefined,3],['',3],['1',1],[' 20 ',20],['0',3],['21',3],['1.5',3],['2e0',3],['5x',3],['4',4]]){
    settings={'max-continuations':raw};
    expect(await io.continuationLimit()).toBe(expected);
  }
});

test('authenticated V2 reader follows cursor and refuses a partial history',async()=>{
  const id='ses_example',paths=[];
  const io=adapters({}, {OPENCHAMBER_OPENCODE_URL:'http://127.0.0.1:4599',OPENCHAMBER_SERVICE_TOKEN:'fixture'},async(url,opt)=>{
    expect(opt.headers.Authorization).toBe('Bearer fixture');paths.push(url.pathname+url.search);
    if(!url.pathname.endsWith('/message'))return Response.json({id});
    if(!url.searchParams.has('cursor'))return Response.json({data:[{id:'msg_1',time:{created:1},type:'user',text:'test'}],cursor:{next:'p2'}});
    return Response.json({data:[]});
  });
  await expect(io.snapshot(id)).rejects.toThrow('完整');expect(paths.at(-1)).toContain('cursor=p2');
});
test('reverted sessions are paused before reading any messages',async()=>{
  const id='ses_reverted';let reads=0;
  const io=adapters({}, {OPENCHAMBER_OPENCODE_URL:'http://127.0.0.1:4599',OPENCHAMBER_SERVICE_TOKEN:'fixture'},async()=>{reads++;return Response.json({id,revert:{messageID:'msg_1'}})});
  await expect(io.snapshot(id)).rejects.toThrow('回退');expect(reads).toBe(1);
});
test('real API authentication failure yields a status message, never a fabricated verdict or a leaked key',async()=>{
  const io=adapters({readSettings:async()=>({'review-key':'fake-test-key'})}, {},async()=>new Response('secret detail',{status:401}));
  const target=await io.provider();
  try{await io.judge({requirements:['Run check.'],reply:'Pass.'},target);throw Error('accepted');}catch(e){expect(e.publicMessage).toContain('401');expect(e.publicMessage).not.toContain('secret');}
});

test('remote judge receives only final reply and four yes/no choice questions',async()=>{
  const io=adapters({readSettings:async()=>({'review-key':'fixture'})}, {},async(url,opt)=>{
    expect(url).toBe('https://openrouter.ai/api/v1/systemone');
    const body=JSON.parse(opt.body);
    expect(body.state).toEqual({reply:'Want me to run it?'});
    expect(Object.keys(body.questions)).toEqual(['finished','needs_user','has_recommendation','explains_root_cause']);
    for(const question of Object.values(body.questions)){
      expect(question.type).toBe('choice');
      expect(Object.keys(question.criteria).sort()).toEqual(['no','yes']);
    }
    expect(body.questions.needs_user.criteria.no).toContain('Day 1');
    expect(body.questions.needs_user.criteria.yes).toContain('explicit release approval');
    expect(body.questions.needs_user.instructions).toContain('not evidence by itself');
    expect(JSON.stringify(body)).not.toContain('PRIVATE');
    return Response.json({answers:{finished:{choice:'no',confidence:.55}}});
  });
  await expect(io.judge({requirements:['PRIVATE request'],reply:'Want me to run it?',todos:[],evidence:['PRIVATE'],requestId:'PRIVATE'},await io.provider())).resolves.toHaveProperty('finished.choice','no');
});

test.each([
  [undefined,'https://openrouter.ai/api/v1/systemone','jev-latest','openrouter-fixture'],
  ['typesafe','https://api.typesafe.ai/v1/systemone','jev-latest','typesafe-fixture'],
  ['zen','https://opencode.ai/inference/systemone/v1/systemone','jev-1.13','zen-fixture'],
  ['custom','https://local.example:8443/team/decision','pinned-model','custom-fixture'],
])('routes provider %s using only its own API key',async(source,endpoint,model,key)=>{
  const io=adapters({readSettings:async()=>({'review-provider':source,'review-key':'openrouter-fixture','typesafe-key':'typesafe-fixture','zen-key':'zen-fixture','custom-key':'custom-fixture','custom-key-origin':'https://local.example:8443','custom-url':'https://local.example:8443/team/decision','custom-model':'pinned-model'})}, {OPENCHAMBER_SERVICE_TOKEN:'host-only'},async(url,options)=>{
    expect(url).toBe(endpoint);expect(JSON.parse(options.body).model).toBe(model);
    expect(options.redirect).toBe('error');expect(new Headers(options.headers).get('authorization')).toBe(`Bearer ${key}`);
    return Response.json({model,answers:{finished:{type:'choice',choice:'yes',confidence:1,probabilities:{yes:1,no:0}}},usage:{input_tokens:10,output_tokens:1}});
  });
  expect(typeof io.provider).toBe('function');
  await expect(io.judge({reply:'Done.'},await io.provider())).resolves.toHaveProperty('finished.choice','yes');
});

test('off, unknown sources and missing provider-specific keys never fall through to OpenRouter',async()=>{
  for(const source of ['off','typo','typesafe','zen']){
    const io=adapters({readSettings:async()=>({'review-provider':source,'review-key':'legacy'})},{},()=>{throw Error('unexpected fetch')});
    expect(typeof io.provider).toBe('function');
    expect(await io.provider()).toMatchObject({id:null,destination:null,note:expect.any(String)});
  }
});

test('custom destination cannot inherit a saved key across origins and can explicitly run keyless',async()=>{
  const settings={'review-provider':'custom','custom-url':'https://other.example/check','custom-model':'m','custom-key':'saved-key','custom-key-origin':'https://previous.example'};
  const io=adapters({readSettings:async()=>settings},{},async(_,options)=>{
    expect(new Headers(options.headers).has('authorization')).toBe(false);
    return Response.json({answers:{}});
  });
  expect(typeof io.provider).toBe('function');
  expect(await io.provider()).toMatchObject({id:null,note:expect.stringContaining('金鑰')});
  settings['custom-url']='http://127.0.0.1:8011/check';settings['custom-key-origin']='none';
  const target=await io.provider();expect(target.id).toBeString();
  await expect(io.judge({reply:'Sample.'},target)).resolves.toEqual({});
});

test('custom validates URL, credential scope and model without dialing',async()=>{
  const settings={'review-provider':'custom','custom-url':'https://safe.example/check','custom-model':'m'};
  const io=adapters({readSettings:async()=>settings},{},()=>{throw Error('unexpected fetch')});
  expect(typeof io.provider).toBe('function');
  for(const url of ['https://user:pass@safe.example/check','ftp://localhost/check','http://remote.example/check','not a URL']){
    settings['custom-url']=url;expect(await io.provider()).toMatchObject({id:null});
  }
  settings['custom-url']='http://[::1]:8011/check';expect((await io.provider()).id).toBeString();
  settings['custom-model']=' ';expect(await io.provider()).toMatchObject({id:null});
});
