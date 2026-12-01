import { latestTurnBoundary, questions, snapshot } from './review.js';
import { resolveProvider } from './providers.js';
import { continuationLimit } from './settings.js';
export const publicError=message=>Object.assign(new Error(message),{publicMessage:message});
const pageSize=12,maxTurnRows=384;
export function adapters(host,env,request=fetch,readSettings=()=>host.readSettings()){
  const get=async path=>{
    const base=env.OPENCHAMBER_OPENCODE_URL,token=env.OPENCHAMBER_SERVICE_TOKEN;
    if(!base||!token)throw publicError('無法取得授權的 OpenCode 唯讀連線。請確認擴充套件權限。');
    const url=new URL(path,base);if(!['localhost','127.0.0.1','[::1]'].includes(url.hostname))throw publicError('OpenCode 連線不是本機授權端點。');
    const r=await request(url,{headers:{Authorization:`Bearer ${token}`,Accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(10000)});
    if(!r.ok)throw publicError(`無法讀取 session（HTTP ${r.status}）。請檢查 OpenCode 唯讀權限。`);return r.json();
  };
  return {
    status:async id=>(await host.sessions.status(id)).status,
    send:(id,text)=>host.sessions.send(id,text),
    provider:async()=>resolveProvider(await readSettings()),
    continuationLimit:async()=>continuationLimit(await readSettings()),
    async snapshot(id){
      const path='/api/session/'+encodeURIComponent(id);const envelope=await get(path);const info=envelope?.data??envelope;
      if(info.id!==id||info.revert||info.parentID)throw publicError('此 session 為子對話、已回退或無法辨識，請在一般主對話驗收。');
      if(info.metadata?.openchamber?.goal?.status==='active')throw publicError('內建 Goal 正在續跑。請只啟用一個續跑機制。');
      const rows=[],seen=new Set(),atBoundary=latestTurnBoundary();let cursor;
      const finish=()=>{try{return snapshot(rows.reverse())}catch(e){throw publicError(e.message)}};
      for(let page=0;page<=maxTurnRows/pageSize;page++){
        const limit=String(pageSize);
        const q=new URLSearchParams(cursor?{cursor,limit}:{order:'desc',limit});const body=await get(path+'/message?'+q);
        if(!Array.isArray(body?.data)||!body.cursor||typeof body.cursor!=='object'||Array.isArray(body.cursor)||(body.cursor.next!=null&&(typeof body.cursor.next!=='string'||!body.cursor.next)))throw publicError('無法確認完整的回合資料。');
        for(const m of body.data){
          if(rows.length===maxTurnRows)throw publicError('本輪訊息過多，無法完整核對；未做判定。');
          if(!m?.id||!Number.isFinite(m.time?.created)||seen.has(m.id))throw publicError('回合分頁重複或格式不完整。');
          seen.add(m.id);rows.push(m);
          if(atBoundary(m))return finish();
        }
        if(!body.cursor.next)return finish();
        if(!body.data.length||body.cursor.next===cursor)throw publicError('無法確認完整的回合資料。');
        cursor=body.cursor.next;
      }throw publicError('本輪訊息過多，無法完整核對；未做判定。');
    },
    async judge(x,target){
      if(!target?.id)throw publicError('沒有可用的判定來源。');
      const {reply}=x;
      const {url,model,key,destination}=target;
      try{
        const r=await request(url,{method:'POST',redirect:'error',signal:AbortSignal.timeout(20000),headers:{...(key?{Authorization:`Bearer ${key}`}:{ }),'Content-Type':'application/json'},body:JSON.stringify({model,state:{reply},questions:questions()})});
        if(!r.ok)throw publicError(`Jev 無法判定（${destination}，HTTP ${r.status}）；請確認金鑰、模型存取及額度。`);
        const {answers}=await r.json();
        if(!answers||typeof answers!=='object'||Array.isArray(answers))throw publicError('判定服務未回傳有效的 answers。');
        return answers;
      }catch(error){if(error?.publicMessage)throw error;throw publicError(`無法完成 ${destination} 的 Jev 判定。`);}
    },
  };
}
