import { test, expect } from 'bun:test';
import { ReviewLoop } from './loop.js';
import { legacyProviderId } from './providers.js';

const base={requirements:['修好匯出'],requestId:'user1',reply:'還沒修改。要我修嗎？',lastIdle:'idle1',latest:'idle1',outcome:'succeeded',stopAt:0};
const pick=choice=>({choice,confidence:.99});
const decision=choice=>({finished:pick(choice==='done'?'yes':'no'),needs_user:pick(choice==='pause'?'yes':'no'),has_recommendation:pick('no'),explains_root_cause:pick('no')});

function fixture(overrides={}){
  const s=structuredClone(base),sent=[];let audits=0;
  const io={store:new Map(),save(){},notify(){},snapshot:async()=>structuredClone(s),status:async()=>'idle',provider:async()=>({id:legacyProviderId,destination:'OpenRouter',key:'test'}),judge:async()=>{audits++;return decision('continue')},send:async(id,p)=>{sent.push(p)},...overrides};
  const loop=new ReviewLoop(io);
  return {loop,s,sent,io,replay:()=>loop.replay('a',legacyProviderId),advance(id,requestId=s.requestId){s.lastIdle=s.latest=id;s.requestId=requestId},get audits(){return audits}};
}

test('no TODO needed: opt-in, ignore duplicate events and stop on repeated reply',async()=>{
  const f=fixture();await f.loop.run('a');expect(f.audits).toBe(0);
  f.loop.toggle('a',true);await f.loop.run('a');await f.loop.run('a');
  expect(f.sent).toHaveLength(1);expect(f.audits).toBe(1);expect(f.loop.view('a')).not.toHaveProperty('target');
  f.advance('idle2');await f.loop.run('a');
  expect(f.sent).toHaveLength(1);expect(f.loop.view('a').enabled).toBe(false);
  expect(f.loop.view('a').note).toContain('沒有新進展');
  f.loop.toggle('a',true);await f.loop.run('a');expect(f.sent).toHaveLength(1);
  f.advance('idle3','user2');f.loop.toggle('a',true);await f.loop.run('a');expect(f.sent).toHaveLength(2);
});

test('new replies can continue this request at most three times, even after toggling',async()=>{
  const f=fixture();f.loop.toggle('a',true);
  for(let i=1;i<=4;i++){
    f.advance('idle'+i);f.s.reply='Still incomplete, new partial result '+i;await f.loop.run('a');
  }
  expect(f.sent).toHaveLength(3);expect(f.loop.view('a').enabled).toBe(false);
  expect(f.loop.view('a').note).toContain('3');
  f.loop.toggle('a',true);await f.loop.run('a');expect(f.sent).toHaveLength(3);
});

test('updated shared cap applies to replay and dispatch without resetting previous nudges',async()=>{
  let max=5;
  const f=fixture({continuationLimit:async()=>max});
  f.loop.toggle('a',true);
  for(let i=1;i<=4;i++){
    f.advance('idle'+i);f.s.reply='Partial result '+i;await f.loop.run('a');
  }
  expect(f.sent).toHaveLength(4);
  max=2;
  f.advance('idle5');f.s.reply='Partial result 5';
  const before=structuredClone(f.io.store.get('a'));
  expect(await f.replay()).toMatchObject({wouldSend:false,note:expect.stringContaining('上限 2')});
  expect(f.io.store.get('a')).toEqual(before);
  await f.loop.run('a');
  expect(f.sent).toHaveLength(4);expect(f.io.store.get('a').nudgeCount).toBe(4);
  max=5;
  f.loop.toggle('a',true);await f.loop.run('a');expect(f.sent).toHaveLength(4);
  f.advance('idle6');f.s.reply='Partial result 6';await f.loop.run('a');
  expect(f.sent).toHaveLength(5);expect(f.io.store.get('a').nudgeCount).toBe(5);
});

test('read-only replay uses configured key and returns a would-send decision without dispatch or state writes',async()=>{
  let usedKey;const f=fixture({provider:async()=>({id:legacyProviderId,destination:'OpenRouter',key:'existing-key'}),judge:async(s,target)=>{usedKey=target.key;return decision('continue')},save(){throw Error('must not save')}});
  const before=f.loop.view('a');const result=await f.replay();
  expect(usedKey).toBe('existing-key');expect(result).toMatchObject({completion:'incomplete',kind:'continue',wouldSend:true});
  expect(result.signals).toEqual(decision('continue'));
  expect(result).not.toHaveProperty('prompt');expect(f.sent).toHaveLength(0);expect(f.loop.view('a')).toEqual(before);
});

test('replay exposes four sanitized answers and preserves zero scores, never provider text',async()=>{
  const f=fixture({judge:async()=>({finished:{choice:'untrusted response text',confidence:'untrusted response text'},needs_user:{choice:'no',confidence:0,probabilities:{yes:'untrusted',no:0}}}),save(){throw Error('must not save')}});
  const result=await f.replay();
  expect(result.judgeStatus).toBe('answered');
  expect(Object.keys(result.signals)).toEqual(['finished','needs_user','has_recommendation','explains_root_cause']);
  expect(result.signals.finished).toEqual({choice:null,confidence:null});
  expect(result.signals.needs_user).toEqual({choice:'no',confidence:0,probabilities:{yes:null,no:0}});
  expect(result.signals.explains_root_cause).toEqual({choice:null,confidence:null});
  expect(result.wouldSend).toBe(false);
  expect(JSON.stringify(result)).not.toContain('untrusted');
  expect(f.sent).toHaveLength(0);expect(f.io.store.size).toBe(0);
});

test('replay keeps diagnostics for a changed turn but marks them stale and does not send',async()=>{
  const f=fixture({judge:async()=>{f.advance('newIdle','newUser');return decision('continue')},save(){throw Error('must not save')}});
  expect(await f.replay()).toMatchObject({wouldSend:false,judgeStatus:'answered',stale:true,signals:decision('continue')});
  expect(f.sent).toHaveLength(0);expect(f.io.store.size).toBe(0);
});

test('replay distinguishes no judge call from a failed provider call',async()=>{
  const busy=fixture({status:async()=>'busy',save(){throw Error('must not save')}});
  const failed=fixture({judge:async()=>{throw Error('private details')},save(){throw Error('must not save')}});
  for(const [f,judgeStatus] of [[busy,'not_called'],[failed,'failed']]){
    const result=await f.replay();
    expect(result).toMatchObject({wouldSend:false,judgeStatus});
    expect(result).not.toHaveProperty('signals');expect(JSON.stringify(result)).not.toContain('private details');
    expect(f.sent).toHaveLength(0);expect(f.io.store.size).toBe(0);
  }
  expect(busy.audits).toBe(0);
});

test('replay reports a reached cap or repeated reply without changing stored state',async()=>{
  const f=fixture();f.loop.toggle('a',true);
  for(let i=1;i<=3;i++){
    f.advance('idle'+i);f.s.reply='Partial result '+i;await f.loop.run('a');
    if(i===1){
      f.advance('repeated-idle');
      expect(await f.replay()).toMatchObject({kind:'paused',completion:'incomplete',wouldSend:false,note:expect.stringContaining('沒有新進展')});
    }
  }
  f.advance('idle4');f.s.reply='Partial result 4';
  const before=structuredClone(f.io.store.get('a'));
  expect(await f.replay()).toMatchObject({kind:'paused',completion:'incomplete',wouldSend:false,note:expect.stringContaining('3')});
  expect(f.io.store.get('a')).toEqual(before);expect(f.sent).toHaveLength(3);
});

test('a clean completion sends nothing and stays ready for a new request',async()=>{
  let choice='done';const f=fixture({judge:async()=>decision(choice)});
  f.loop.toggle('a',true);await f.loop.run('a');expect(f.sent).toHaveLength(0);expect(f.loop.view('a').enabled).toBe(true);
  choice='continue';f.advance('idle2','user2');await f.loop.run('a');expect(f.sent).toHaveLength(1);
});

test('switch off during audit prevents a late send',async()=>{
  let release,entered;const started=new Promise(r=>entered=r);
  const f=fixture({judge:async()=>{entered();await new Promise(r=>release=r);return decision('continue')}});
  f.loop.toggle('a',true);const work=f.loop.run('a');await started;f.loop.toggle('a',false);release();await work;expect(f.sent).toHaveLength(0);
});

test('missing credentials, waiting for user, an uncertain verdict and interrupted turns do not send',async()=>{
  for(const f of [fixture({provider:async()=>({id:null,destination:null,note:'缺少金鑰'})}),fixture({status:async()=>'waiting'}),fixture({judge:async()=>decision('pause')}),fixture({snapshot:async()=>({...base,outcome:'interrupted'})})]){
    f.loop.toggle('a',true);await f.loop.run('a');expect(f.sent).toHaveLength(0);expect(f.loop.view('a').enabled).toBe(false);
  }
});

test('restart cannot resend either a duplicate decision or a second nudge on the same request',async()=>{
  const a=fixture();a.loop.toggle('a',true);await a.loop.run('a');expect(a.sent).toHaveLength(1);
  const b=fixture({store:new Map(JSON.parse(JSON.stringify([...a.io.store])))});
  await b.loop.run('a');expect(b.sent).toHaveLength(0);expect(b.audits).toBe(0);
  b.advance('idle2');await b.loop.run('a');expect(b.sent).toHaveLength(0);
});

test('a correction arriving during Jev review invalidates the old decision',async()=>{
  const f=fixture({judge:async()=>{f.advance('idle2','user2');return decision('continue')}});
  f.loop.toggle('a',true);await f.loop.run('a');expect(f.sent).toHaveLength(0);
});

test('an in-place change to a user instruction during Jev review invalidates it even with identical IDs',async()=>{
  const f=fixture({judge:async()=>{f.s.requirements=['不要修改匯出'];return decision('continue')}});
  f.loop.toggle('a',true);await f.loop.run('a');expect(f.sent).toHaveLength(0);
});

test('finished event retries briefly before idle; permanently busy never sends',async()=>{
  let queries=0;const a=fixture({delay:async()=>{},status:async()=>++queries===1?'busy':'idle'});
  a.loop.toggle('a',true);await a.loop.run('a',true);expect(a.sent).toHaveLength(1);
  const b=fixture({delay:async()=>{},status:async()=>'busy'});
  b.loop.toggle('b',true);await b.loop.run('b',true);expect(b.sent).toHaveLength(0);expect(b.loop.view('b').enabled).toBe(false);
});

const custom={id:'custom-a',destination:'自訂端點（https://custom.example）',url:'https://custom.example/judge',key:'fixture-only'};

test('stale replay stops before reading a transcript and exposes only the current public destination',async()=>{
  let reads=0;
  const f=fixture({provider:async()=>custom,snapshot:async()=>{reads++;return base;}});
  const result=await f.replay();
  expect(result).toMatchObject({wouldSend:false,judgeStatus:'not_called',stale:true});
  expect(reads).toBe(0);expect(f.audits).toBe(0);
  expect(typeof f.loop.configuration).toBe('function');
  expect(await f.loop.configuration()).toEqual({id:custom.id,destination:custom.destination});
});

test('legacy consent cannot use a new backend; explicit re-enable can',async()=>{
  const f=fixture({provider:async()=>custom});
  f.loop.toggle('a',true);
  await f.loop.run('a');
  expect(f.loop.view('a').enabled).toBe(false);expect(f.audits).toBe(0);
  expect(typeof f.loop.setEnabled).toBe('function');
  expect(await f.loop.setEnabled('a',true,legacyProviderId)).toBe(false);
  expect(await f.loop.setEnabled('a',true,custom.id)).toBe(true);
  expect(f.io.store.get('a').targetId).toBe(custom.id);
  expect(JSON.stringify(f.io.store.get('a'))).not.toContain(custom.key);
  await f.loop.run('a');expect(f.sent).toHaveLength(1);
});

test('switching a configured destination in flight pauses instead of sending its old verdict',async()=>{
  let current=custom;
  const f=fixture({provider:async()=>current,judge:async()=>{current={...custom,id:'custom-b'};return decision('continue');}});
  expect(typeof f.loop.setEnabled).toBe('function');
  expect(await f.loop.setEnabled('a',true,custom.id)).toBe(true);
  await f.loop.run('a');
  expect(f.sent).toHaveLength(0);expect(f.loop.view('a').enabled).toBe(false);
});

test('a duplicate enable pending a settings read cannot undo a newer permission halt',async()=>{
  let release;
  const f=fixture({provider:()=>new Promise(resolve=>{release=resolve;})});
  f.loop.toggle('a',true);
  const pending=f.loop.setEnabled('a',true,legacyProviderId);
  f.loop.halt('a','等待授權');
  release({id:legacyProviderId,destination:'OpenRouter'});
  expect(await pending).toBe(false);
  expect(f.loop.view('a')).toMatchObject({enabled:false,note:'等待授權'});
});
