import { connectHost } from '@openchamber/sdk';
import { applyHostReady, mountButton, mountSwitch, mountText } from '@openchamber/sdk/ui';
import { replayDiagnostics, type ReplayDiagnostics } from './replay-diagnostics';

const host=connectHost();
type Provider={id:string|null;destination:string|null;note?:string};
type View={enabled:boolean;note:string;at:number;provider?:Provider};
let session:string|null=null, generation=0, seenAt=-1, lastConfirmed=false;
let replayGeneration=0,loadingView=false,replaying=false,provider:Provider|null=null;
const destination=mountText(document.querySelector('#destination')!,{text:''});
const details=mountText(document.querySelector('#details')!,{text:''});
const replayResult=mountText(document.querySelector('#replay-result')!,{text:''});
const diagnostics=document.querySelector('#replay-diagnostics')!;
const replay=mountButton(document.querySelector('#replay')!,{label:'只重播判定',variant:'outline',size:'xs',disabled:true,onClick:()=>void replayNow()});
const toggle=mountSwitch(document.querySelector('#toggle')!,{
  label:'這個對話的自動驗收',disabled:true,checked:false,
  description:'只檢查 Agent 最終回覆。',
  onChange:enabled=>{void refresh(enabled);},
});
function syncControls(){
  destination.update({text:provider?.destination?`最終回覆將送至：${provider.destination}`:provider?.note??''});
  toggle.update({disabled:!session||loadingView||(!lastConfirmed&&!provider?.id),checked:lastConfirmed});
  replay.update({disabled:!session||loadingView||!provider?.id||replaying,loading:replaying});
}
async function replayNow(){
  const id=session,target=provider?.id;if(!id||!target||loadingView||replaying)return;
  const g=++replayGeneration;
  replaying=true;syncControls();
  diagnostics.textContent='';
  replayResult.update({text:'正在用已設定的 Jev 重播，不會送出續跑。'});
  try{
    const result=await host.serviceRequest({method:'POST',path:'/replay',query:{id},body:JSON.stringify({target})});
    if(g!==replayGeneration)return;
    if(result.status!==200)throw new Error();
    const data=JSON.parse(result.body) as {note:string;wouldSend:boolean;stale?:boolean}&ReplayDiagnostics;
    replayResult.update({text:'重播（未發訊息）：'+data.note+(data.wouldSend?' Jev 判定可續跑；重播不套用開關及已判定檢查。':'')});
    diagnostics.textContent=replayDiagnostics(data).join('\n');
    if(data.stale)void refresh();
  }catch{if(g===replayGeneration)replayResult.update({text:'無法完成重播。沒有從此操作送出續跑。'});}
  finally{if(g===replayGeneration){replaying=false;syncControls();}}
}
function display(v:View){
  if(v.provider)provider=v.provider;
  if(v.at>=seenAt){seenAt=v.at;lastConfirmed=v.enabled;details.update({text:v.note});}
  syncControls();
}
async function refresh(enabled?:boolean){
  const id=session,target=provider?.id;if(!id)return;
  const g=++generation;
  loadingView=true;syncControls();
  try{
    const result=await host.serviceRequest({method:enabled===undefined?'GET':'POST',path:'/review',query:{id},...(enabled===undefined?{}:{body:JSON.stringify({enabled,target})})});
    if(g!==generation)return;
    if(result.status!==200&&result.status!==409)throw new Error();
    display(JSON.parse(result.body));
    if(result.status===409)details.update({text:'判定來源已變更；請確認目的地再開啟。'});
  }catch{if(g===generation){if(enabled!==undefined){void refresh();return;}provider=null;details.update({text:'無法確認目前狀態。請檢查擴充套件權限並重新展開；若要立即停用，可在設定中停用擴充套件。'});}}
  finally{if(g===generation){loadingView=false;syncControls();}}
}
host.onReady(ctx=>applyHostReady(ctx,document.documentElement));
host.onSession(s=>{const id=s?.id??null;if(id===session&&generation)return;session=id;generation++;replayGeneration++;seenAt=-1;lastConfirmed=false;provider=null;loadingView=false;replaying=false;syncControls();replayResult.update({text:''});diagnostics.textContent='';details.update({text:id?'正在讀取設定…':'請先開啟一個對話。'});if(id)void refresh();});
host.onServiceEvent(({topic,data})=>{
  if(topic==='settings')void refresh();
  if(topic==='review'&&data&&typeof data==='object'&&!Array.isArray(data)&&data.id===session)display(data as unknown as View);
});
const main=document.querySelector('main')!;new ResizeObserver(()=>{void host.setHeight(Math.ceil(main.getBoundingClientRect().height)+2).catch(()=>{});}).observe(main);
