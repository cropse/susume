import {test,expect} from 'bun:test';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createServer} from 'node:http';
import {setTimeout as delay} from 'node:timers/promises';

test('packaged Node service ignores system notifications during review and does not run alongside an active Goal',async()=>{
  const home=await mkdtemp(join(tmpdir(),'jev-review-fixture-'));
  const id='ses_example';const token='local-smoke-service';const sends=[];let judges=0,customCalls=0;
  const settings={'review-key':'local-smoke-key','typesafe-key':'local-typesafe-key','max-continuations':'3'};
  let settingsReads=0;
  const migrated='ses_migrated', stateDir=join(home,'.openchamber-extensions','susume');
  await mkdir(stateDir,{recursive:true});
  await writeFile(join(stateDir,'reviews-v1.json'),JSON.stringify([[migrated,{enabled:true,note:'Legacy review',at:1,seen:'msg_c',nudgedRequest:'msg_a',nudgeCount:3,replyHashes:['legacy-hash']}]]));
  const old=Array.from({length:600},(_,i)=>({id:`old_${i}`,time:{created:i-600},type:'user',text:'Unrelated old message'}));
  const image={mime:'image/png',source:{type:'inline'},data:'aW1hZ2U=',name:'screenshot.png'};
  const rows=[...old,{id:'old_idle',time:{created:0},type:'idle',outcome:'succeeded'},
    {id:'msg_a',time:{created:1},type:'user',text:'Run the first local test.\nRun the second local test.',files:[image]},
    {id:'msg_notice',time:{created:1.5},type:'synthetic',text:'Background notification; not a user instruction.'},
    {id:'msg_b',time:{created:2},type:'assistant',content:[{type:'text',text:'First test passed. Want me to run the second?'}]},
    {id:'msg_c',time:{created:3},type:'idle',outcome:'succeeded'}];
   let observedPayload,goalActive=false;const messageReads=[];const upstream=createServer(async(req,res)=>{
    const answer=(o,code=200)=>res.writeHead(code,{'Content-Type':'application/json'}).end(JSON.stringify(o));
    let raw='';for await(const chunk of req)raw+=chunk;
     if(req.url==='/judge'){if(req.headers.authorization!=='Bearer local-smoke-key')return answer({},403);judges++;observedPayload=JSON.parse(raw);const pick=choice=>({choice,confidence:.55});return answer({answers:{finished:pick(judges===3?'yes':'no'),needs_user:pick(judges===4?'yes':'no'),has_recommendation:pick('no'),explains_root_cause:pick('no')}});}
    if(req.url==='/custom'){if(req.headers.authorization||JSON.parse(raw).model!=='local-judge')return answer({},403);customCalls++;return answer({answers:{finished:{choice:'yes',confidence:.9}}});}
    if(req.headers.authorization!==`Bearer ${token}`)return answer({},401);
    if(req.url==='/service/call'){const {method,input}=JSON.parse(raw);if(method==='sessions.send')sends.push(input);if(method==='settings.read')settingsReads++;return answer({result:method==='settings.read'?{settings}:method==='sessions.status'?{status:'idle'}:method==='sessions.send'?{sent:true}:{} });}
     if([id,migrated].some(session=>req.url==='/api/session/'+session))return answer({data:{id:req.url.split('/').at(-1),...(goalActive?{metadata:{openchamber:{goal:{status:'active'}}}}:{})}});
    if([id,migrated].some(session=>req.url?.startsWith('/api/session/'+session+'/message?'))){
      const params=new URL(req.url,'http://localhost').searchParams;
      messageReads.push(Object.fromEntries(params));
      const cursor=params.get('cursor'),offset=Number(cursor?.split(':')[1]??0),limit=Number(params.get('limit'));
       const history=req.url.includes('/'+migrated+'/')?rows.slice(0,605):rows;
      const ordered=(cursor?.split(':')[0]??params.get('order'))==='desc'?[...history].reverse():history;
      const data=ordered.slice(offset,offset+limit);
      return answer({data,cursor:data.length?{next:`${cursor?.split(':')[0]??params.get('order')}:${offset+data.length}`}:{}});
    }
    return answer({},404);
  });
  upstream.listen(0,'127.0.0.1');await once(upstream,'listening');const base=`http://127.0.0.1:${upstream.address().port}`;
  const slot=createServer();slot.listen(0,'127.0.0.1');await once(slot,'listening');const port=slot.address().port;await new Promise(r=>slot.close(r));
  const preload=join(home,'isolate.cjs');await writeFile(preload,`const real=fetch;global.fetch=(u,o)=>{const s=String(u);if(s==='https://openrouter.ai/api/v1/systemone')return real('${base}/judge',o);if(!s.startsWith('${base}/'))throw Error('unexpected network');return real(u,o)};`);
  const child=spawn('node',['--require',preload,'service/main.js'],{env:{...process.env,USERPROFILE:home,HOME:home,OPENCHAMBER_SERVICE_PORT:String(port),OPENCHAMBER_SERVICE_TOKEN:token,OPENCHAMBER_HOST_CALLBACK_URL:base,OPENCHAMBER_OPENCODE_URL:base},stdio:'ignore'});
  const call=(path,body)=>fetch(`http://127.0.0.1:${port}`+path,{method:body?'POST':'GET',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});
  try{
    for(let i=0;i<80;i++){if(await call('/health').then(r=>r.ok,()=>false))break;await delay(25);}
    expect((await fetch(`http://127.0.0.1:${port}/health`)).status).toBe(401);
    expect((await(await call('/health')).json()).ok).toBe(true);
    const getSettings=await call('/settings');
    expect(getSettings.status).toBe(200);
    expect((await fetch(`http://127.0.0.1:${port}/settings`)).status).toBe(401);
    const settingsText=await getSettings.text();
    expect(settingsText).not.toContain('local-smoke-key');
    expect(settingsText).not.toContain('local-typesafe-key');
    expect(JSON.parse(settingsText)).toMatchObject({revision:0,source:'openrouter',maxContinuations:3,keys:{openrouter:true,typesafe:true,zen:false,custom:false}});
    const path='/review?id='+id;const before=await(await call(path)).json();expect(before.enabled).toBe(false);
    expect(before.provider).toEqual({id:expect.any(String),destination:'OpenRouter'});
    const consent={target:before.provider.id};
    const replayPath='/replay?id='+id;
    expect((await fetch(`http://127.0.0.1:${port}`+replayPath,{method:'POST'})).status).toBe(401);
    expect((await call(replayPath,{})).status).toBe(400);
    expect((await call(path,{enabled:true,target:'0'.repeat(64)})).status).toBe(409);
    expect(await(await call(replayPath,consent)).json()).toMatchObject({completion:'incomplete',wouldSend:true});
    expect(messageReads).toEqual([{order:'desc',limit:'12'},{order:'desc',limit:'12'}]);
    expect(sends).toHaveLength(0);expect(await(await call(path)).json()).toEqual(before);
    expect((await call(path,{enabled:true,...consent})).status).toBe(200);
    for(let i=0;i<80&&!sends.length;i++)await delay(25);
    expect(sends).toHaveLength(1);expect(sends[0]?.sessionId).toBe(id);expect(sends[0]?.prompt).toContain('Continue with the work that remains unfinished.');expect(judges).toBe(2);expect(observedPayload.model).toBe('jev-latest');
    expect(observedPayload.state).toEqual({reply:'First test passed. Want me to run the second?'});
    expect(Object.keys(observedPayload.questions)).toEqual(['finished','needs_user','has_recommendation','explains_root_cause']);
    const event={v:1,requestId:'request',event:{id:'event',type:'turn-finished',at:Date.now(),session:{id,parentId:null},project:{directory:null},linked:[]}};
    rows.push({id:'msg_d',time:{created:4},type:'synthetic',text:sends[0].prompt},
      {id:'msg_e',time:{created:5},type:'assistant',content:[{type:'text',text:'First test: PASS. Second test: PASS.'}]},{id:'msg_f',time:{created:6},type:'idle',outcome:'succeeded'});
    expect((await call('/session-events',event)).status).toBe(200);
    const waitFor=async phrase=>{for(let i=0;i<80;i++){const state=await(await call(path)).json();if(state.note.includes(phrase))return state;await delay(25);}throw Error('Timed out waiting for '+phrase);};
    expect((await waitFor('沒有明確的未做事項')).enabled).toBe(true);expect(judges).toBe(3);expect(sends).toHaveLength(1);
    rows.push({id:'msg_g',time:{created:7},type:'user',text:'Wait for my approval before the next change.'},
      {id:'msg_h',time:{created:8},type:'assistant',content:[{type:'text',text:'Waiting for your approval.'}]},{id:'msg_i',time:{created:9},type:'idle',outcome:'succeeded'});
    event.event.id='event2';expect((await call('/session-events',event)).status).toBe(200);
    expect((await waitFor('原始要求明確限制繼續')).enabled).toBe(false);expect(judges).toBe(4);expect(sends).toHaveLength(1);
    expect((await call(path,{enabled:true,...consent})).status).toBe(200);
    event.event.type='question-asked';event.event.question={id:'q',kind:'form'};
    expect((await call('/session-events',event)).status).toBe(200);
    expect((await(await call(path)).json()).enabled).toBe(false);expect(sends).toHaveLength(1);
    expect(await(await call('/review?id='+migrated)).json()).toMatchObject({enabled:true,note:'Legacy review'});
    expect(await(await call('/replay?id='+migrated,consent)).json()).toMatchObject({wouldSend:false,judgeStatus:'answered',note:expect.stringContaining('上限 3')});
    const beforeSaveReads=messageReads.length;
    const firstSave=await call('/settings',{revision:0,source:'typesafe',maxContinuations:4});
    expect(firstSave.status).toBe(200);
    expect(await firstSave.json()).toMatchObject({revision:1,source:'typesafe',maxContinuations:4,keys:{typesafe:true}});
    expect((await call('/settings',{revision:0,source:'zen',maxContinuations:3})).status).toBe(409);
    expect((await call('/settings',{revision:1,source:'off',maxContinuations:3})).status).toBe(400);
    const back=await call('/settings',{revision:1,source:'openrouter',maxContinuations:3});
    expect(back.status).toBe(200);
    expect((await(await call('/review?id='+migrated)).json()).enabled).toBe(false);
    const saveCustom=await call('/settings',{revision:2,source:'custom',maxContinuations:3,customUrl:base+'/custom',customModel:'local-judge',customAuth:'none'});
    expect(saveCustom.status).toBe(200);
    expect(await saveCustom.json()).toMatchObject({revision:3,source:'custom',custom:{url:base+'/custom',model:'local-judge',auth:'none'}});
    expect(messageReads).toHaveLength(beforeSaveReads);expect(judges).toBe(5);expect(sends).toHaveLength(1);
    expect(await(await call('/replay?id='+migrated,consent)).json()).toMatchObject({judgeStatus:'not_called',stale:true,wouldSend:false});
    expect(customCalls).toBe(0);
    const switched=await(await call('/review?id='+migrated)).json();
    const customTarget=switched.provider.id;
    expect(customTarget).toMatch(/^[0-9a-f]{64}$/);
    expect(switched.enabled).toBe(false);
    expect(switched.provider.destination).toBe(`自訂端點（${base}）`);
    const customReplay=await call('/replay?id='+migrated,{target:customTarget});
    expect(customReplay.status).toBe(200);
    expect(await customReplay.json()).toMatchObject({completion:'complete',wouldSend:false});
    expect(customCalls).toBe(1);
    expect(sends).toHaveLength(1);
    rows.push({id:'msg_j',time:{created:10},type:'user',text:'',files:[image]},
      {id:'msg_k',time:{created:11},type:'assistant',content:[{type:'text',text:'There is more to do.'}]},{id:'msg_l',time:{created:12},type:'idle',outcome:'succeeded'});
    expect(await(await call(replayPath,{target:customTarget})).json()).toMatchObject({judgeStatus:'not_called',wouldSend:false});
    expect((await call(path,{enabled:true,target:customTarget})).status).toBe(200);
    expect((await waitFor('缺少可核對的使用者需求')).enabled).toBe(false);
    expect(customCalls).toBe(1);expect(sends).toHaveLength(1);
    goalActive=true;
    const beforeGoalReads=messageReads.length;
    expect(await(await call(replayPath,{target:customTarget})).json()).toMatchObject({judgeStatus:'not_called',wouldSend:false,note:expect.stringContaining('內建 Goal')});
    expect((await call(path,{enabled:true,target:customTarget})).status).toBe(200);
    expect((await waitFor('內建 Goal')).enabled).toBe(false);
    expect(messageReads).toHaveLength(beforeGoalReads);
    expect(customCalls).toBe(1);expect(sends).toHaveLength(1);
    expect(settingsReads).toBe(1);
  }finally{const done=once(child,'exit');child.kill();await done;upstream.closeAllConnections();await new Promise(r=>upstream.close(r));await rm(home,{recursive:true,force:true});}
},12000);
