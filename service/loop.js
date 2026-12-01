import { setTimeout as delay } from 'node:timers/promises';
import { createHash } from 'node:crypto';
import { decide, questions } from './review.js';
import { legacyProviderId } from './providers.js';

const blank=()=>({enabled:false,note:'關閉。開啟後，只把 Agent 最終回覆送往選定的判定來源。',at:0});
const changed='判定來源或端點已變更；請確認目的地後重新操作。';
const approved=(state,target)=>target.id&&(state.targetId??legacyProviderId)===target.id;
const reviewable=x=>x.lastIdle&&x.lastIdle===x.latest&&x.outcome==='succeeded';
const sameTurn=(a,b)=>a.latest===b.latest&&a.outcome===b.outcome&&a.requestId===b.requestId&&a.reply===b.reply&&JSON.stringify(a.requirements)===JSON.stringify(b.requirements);
const fingerprint=x=>createHash('sha256').update(x.reply.replace(/\s+/gu,' ').trim()).digest('hex');
function continuationBudget(s,x,max){
  const sameRequest=s?.nudgedRequest===x.requestId;
  const count=sameRequest?(s.nudgeCount??1):0;
  const hashes=sameRequest?(s.replyHashes??[]):[];
  const hash=fingerprint(x);
  const stopNote=count>=max?`未完成：已自動續跑 ${count} 次，達上限 ${max} 次，停止提醒。`:hashes.includes(hash)?'未完成：回覆重複，沒有新進展，停止提醒。':'';
  return {count,hashes,hash,stopNote};
}
const score=value=>Number.isFinite(value)&&value>=0&&value<=1?value:null;
function decisionSignals(answers){
  return Object.fromEntries(Object.entries(questions()).map(([name,{criteria}])=>{
    const a=answers?.[name];
    const yes=score(a?.probabilities?.yes),no=score(a?.probabilities?.no);
    return [name,{choice:typeof a?.choice==='string'&&Object.hasOwn(criteria,a.choice)?a.choice:null,confidence:score(a?.confidence),...(yes!==null||no!==null?{probabilities:{yes,no}}:{})}];
  }));
}
export class ReviewLoop {
  constructor(io){this.io=io;this.jobs=new Map();this.replays=new Set();}
  view(id){const {enabled,note,at}=this.io.store.get(id)??blank();return {enabled,note,at};}
  async configuration(id){
    const target=await this.io.provider();
    const state=id&&this.io.store.get(id);
    if(state?.enabled&&!approved(state,target))this.halt(id,target.note??changed);
    return {id:target.id,destination:target.destination,...(target.note?{note:target.note}:{})};
  }
  update(id,s,data){Object.assign(s,data,{at:Date.now()});this.io.store.set(id,s);this.io.save();this.io.notify(id,this.view(id));}
  toggle(id,on,targetId){
    const prev=this.io.store.get(id);
    const s={...blank(),since:Date.now(),seen:prev?.seen??'',nudgedRequest:prev?.nudgedRequest??'',nudgeCount:prev?.nudgeCount??(prev?.nudgedRequest?1:0),replyHashes:prev?.replyHashes??[]};
    this.update(id,s,{enabled:on,...(targetId?{targetId}:{}),note:on?'已開啟，等待可判定的回合。':blank().note});
  }
  async setEnabled(id,enabled,expected){
    if(!enabled){this.toggle(id,false);return true;}
    const before=this.io.store.get(id);
    const wasEnabled=before?.enabled;
    const target=await this.io.provider();
    if(!target.id||target.id!==expected||before!==this.io.store.get(id)||wasEnabled!==before?.enabled)return false;
    if(!before?.enabled||!approved(before,target))this.toggle(id,true,target.id);
    return true;
  }
  halt(id,note){const s=this.io.store.get(id);if(s?.enabled)this.update(id,s,{enabled:false,note});}
  async replay(id,expected){
    let judgeStatus='not_called',signals;
    const pause=(note,stale=false)=>({kind:'paused',completion:'unknown',wouldSend:false,note,judgeStatus,...(signals?{signals}:{}),...(stale?{stale:true}:{})});
    if(this.replays.has(id))return pause('這個對話的重播尚未完成。');
    this.replays.add(id);
    try{
      const current=await this.io.provider();
      if(!current.id||current.id!==expected)return pause(current.note??changed,true);
      if(await this.io.status(id)!=='idle')return pause('請等本輪結束再重播。');
      const x=await this.io.snapshot(id);
      if(!reviewable(x)||!x.requestId||!x.requirements.length||!x.reply)return pause('找不到可重播的完整回合。');
      const target=await this.io.provider();
      if(target.id!==expected)return pause(target.note??changed,true);
      judgeStatus='failed';
      const answers=await this.io.judge(x,target);
      judgeStatus='answered';signals=decisionSignals(answers);
      const d=decide(x,answers);
      const max=d.send?(await this.io.continuationLimit?.()??3):3;
      if(!sameTurn(x,await this.io.snapshot(id))||await this.io.status(id)!=='idle')return pause('對話已變更，請重播最新一輪。',true);
      if((await this.io.provider()).id!==target.id)return pause(changed,true);
      const {stopNote}=continuationBudget(this.io.store.get(id),x,max);
      const blocked=d.send&&!!stopNote;
      return {kind:blocked?'paused':d.kind,completion:d.completion,wouldSend:d.send&&!blocked,note:blocked?stopNote:d.reason,judgeStatus,signals};
    }catch(error){return pause(error?.publicMessage??(signals?'無法重新核對本輪，請再重播。':'無法完成 Jev 重播。'),!!signals);}
    finally{this.replays.delete(id);}
  }
  // Serialize per-session work; coalesce overlapping finish events, not different sessions.
  run(id,finished=false){if(!this.io.store.get(id)?.enabled)return Promise.resolve();const prev=this.jobs.get(id);if(prev){prev.again=true;prev.finished||=finished;return prev.promise;}const j={again:false,finished};this.jobs.set(id,j);j.promise=(async()=>{try{do{j.again=false;await this.one(id)}while(j.again&&this.io.store.get(id)?.enabled)}finally{this.jobs.delete(id)}})();return j.promise;}
  async one(id,settle=0){const s=this.io.store.get(id);if(!s?.enabled)return;
    const live=()=>this.io.store.get(id)===s&&s.enabled;
    const apply=data=>{if(live())this.update(id,s,data)};
    const retry=async()=>{if(settle<3){await (this.io.delay??delay)(300*(settle+1));if(live())await this.one(id,settle+1);}else apply({enabled:false,note:'回合尚未穩定，請等 Agent 停下後重新開啟。'});};
    try {
      const status=await this.io.status(id);if(!live())return;
      if(status==='waiting'){apply({enabled:false,note:'等待使用者回答或授權，已暫停。'});return;}
      if(status!=='idle'){if(this.jobs.get(id)?.finished)return retry();apply({note:'等待本輪結束。'});return;}
      const x=await this.io.snapshot(id);if(!live())return;
      if(x.stopAt>=s.since||['failed','interrupted'].includes(x.outcome)){apply({enabled:false,note:'偵測到停止或失敗，不再自動續跑。'});return;}
      if(!reviewable(x)){if(this.jobs.get(id)?.finished)return retry();apply({note:'等待可驗收的完整回合。'});return;}
      if(s.seen===x.lastIdle)return;
      if(!x.requestId||!x.requirements.length||!x.reply){apply({enabled:false,note:'缺少可核對的使用者需求或最終回覆，沒有自動續跑。'});return;}
      const target=await this.io.provider();if(!live())return;
      if(!approved(s,target)){apply({enabled:false,note:target.note??changed,phase:'idle'});return;}
      apply({note:`${target.destination} 正在檢查 Agent 最終回覆…`,phase:'checking'});
      const answers=await this.io.judge(x,target);if(!live())return;
      const d=decide(x,answers);
      const max=d.send?(await this.io.continuationLimit?.()??3):3;if(!live())return;
      // Reject late decisions if the target session changed while the provider was answering.
      const latest=await this.io.snapshot(id);if(!live())return;
      if(!sameTurn(latest,x)){apply({phase:'idle',note:'對話已變更；等待最新一輪再判定。'});return;}
      const now=d.send?await this.io.status(id):'idle';if(!live())return;
      const current=await this.io.provider();if(!live())return;
      if(current.id!==target.id){apply({enabled:false,note:current.note??changed,phase:'idle'});return;}
      if(!d.send){apply({seen:x.lastIdle,enabled:d.kind==='done',phase:'idle',note:d.reason});return;}
      const {count,hashes,hash,stopNote}=continuationBudget(s,x,max);
      if(stopNote){
        apply({seen:x.lastIdle,enabled:false,phase:'idle',note:stopNote});return;
      }
      if(now!=='idle'){apply({enabled:now==='busy',phase:'idle',note:now==='busy'?'已有新回合，略過舊判定。':'需要使用者回應，已暫停。'});return;}
      // Record before dispatch: an ambiguous result or a service restart must never replay this send.
      apply({seen:x.lastIdle,nudgedRequest:x.requestId,nudgeCount:count+1,replyHashes:[...hashes,hash],phase:'dispatch',note:d.reason+' 正在通知原 Agent。'});
      await this.io.send(id,d.prompt);
      apply({phase:'sent',note:d.reason+' 已要求原 Agent 繼續。'});
    } catch(error){if(live())apply({enabled:false,note:error?.publicMessage??'無法確認資料或續跑是否成功，已暫停；請查看對話後再開啟。'});}
  }
}
