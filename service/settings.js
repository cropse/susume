import { copyFileSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { resolveProvider } from './providers.js';

const keyFields={openrouter:'review-key',typesafe:'typesafe-key',zen:'zen-key',custom:'custom-key'};
const sources=new Set(Object.keys(keyFields));
const secretFields=Object.values(keyFields);
const allowed=new Set([...secretFields,'review-provider','max-continuations','custom-url','custom-model','custom-key-origin']);
const text=(value)=>typeof value==='string'?value.trim():'';
const selected=settings=>text(settings['review-provider']).toLowerCase()||'openrouter';
const unconfigured={'review-provider':'off'};
function withoutEmptyKeys(values){
  for(const field of secretFields)if(!text(values[field]))delete values[field];
  return values;
}
export function continuationLimit(settings){
  const raw=text(settings['max-continuations']);
  return /^(?:[1-9]|1\d|20)$/.test(raw)?Number(raw):3;
}

function publicView(settings,revision){
  let url=text(settings['custom-url']),privateUrl=false;
  try{
    const parsed=new URL(url);
    if(parsed.username||parsed.password||parsed.search||parsed.hash){url='';privateUrl=true;}
  }catch{url='';}
  const source=selected(settings);
  return {
    revision,source:sources.has(source)?source:null,maxContinuations:continuationLimit(settings),
    keys:Object.fromEntries(Object.entries(keyFields).map(([name,field])=>[name,!!text(settings[field])])),
    custom:{url,privateUrl,model:text(settings['custom-model']),auth:text(settings['custom-key-origin']).toLowerCase()==='none'||!text(settings['custom-key'])?'none':'bearer'},
  };
}

export function createSettings(readLegacy,file,onSaved){
  let saved={revision:0,values:{},recovery:false};
  let importing;
  const recoveryNote='設定無法讀取，已暫停判定。請重新設定後儲存。';
  const legacyNote='無法匯入既有設定。請重新載入，或選擇判定來源並重新儲存。';
  const persist=value=>{
    const temp=`${file}.${process.pid}.tmp`;
    try{writeFileSync(temp,JSON.stringify(value),{mode:0o600,flag:'wx'});renameSync(temp,file);}
    finally{try{rmSync(temp,{force:true});}catch{/* Do not replace the original write error. */}}
  };
  try{
    const parsed=JSON.parse(readFileSync(file,'utf8'));
    if(!Number.isSafeInteger(parsed?.revision)||parsed.revision<0||!parsed.values||typeof parsed.values!=='object'||Array.isArray(parsed.values)||Object.entries(parsed.values).some(([field,value])=>!allowed.has(field)||typeof value!=='string'))throw Error('Invalid settings file');
    if(parsed.recovery===true){saved={format:2,revision:parsed.revision,values:unconfigured,recovery:true};}
    else saved=parsed;
  }catch(error){if(error.code!=='ENOENT'){
    saved={format:2,revision:0,values:unconfigured,recovery:true};
    try{copyFileSync(file,`${file}.corrupt-${Date.now()}-${process.pid}`);persist(saved);}catch{/* Leave the original in place if recovery cannot be persisted. */}
  }}
  async function initialize(){
    if(saved.format===2)return true;
    // Coalesce the first reads. Once persisted, even a restart uses only this file.
    importing??=(async()=>{
      try{
        const legacy=await readLegacy();
        if(saved.format===2)return true; // An explicit save won while a retry was pending.
        const fields=Object.fromEntries(Object.entries(legacy).filter(([field,value])=>allowed.has(field)&&typeof value==='string'));
        const replacement={format:2,revision:saved.revision,values:withoutEmptyKeys({...fields,...saved.values}),recovery:false};
        persist(replacement);
        saved=replacement;
        return true;
      }catch{return false;}
    })().finally(()=>{importing=undefined;});
    return importing;
  }
  const read=async()=>await initialize()?{...saved.values}:unconfigured;
  const view=async()=>{
    const ready=await initialize(),warning=saved.recovery?recoveryNote:ready?'':legacyNote;
    const values=ready?saved.values:{...saved.values,...unconfigured};
    return {...publicView(values,saved.revision),...(warning?{warning}:{})};
  };
  async function save(input){
    const invalid=note=>({status:400,body:{note}});
    if(!input||!Number.isSafeInteger(input.revision))return invalid('設定格式不正確。');
    const {source,maxContinuations}=input;
    if(!sources.has(source)||!Number.isInteger(maxContinuations)||maxContinuations<1||maxContinuations>20)return invalid('請選擇來源，並填入 1–20 的續跑上限。');
    if(input.key!==undefined&&(typeof input.key!=='string'||input.key.length>2000||/[^\x21-\x7e]/u.test(input.key.trim())))return invalid('API 金鑰格式不正確。');
    if(input.clearKey!==undefined&&typeof input.clearKey!=='boolean')return invalid('金鑰設定格式不正確。');
    const key=text(input.key), changes={};
    if(input.clearKey&&key)return invalid('不能同時清除與替換金鑰。');
    const ready=await initialize();
    if(input.revision!==saved.revision)return {status:409,body:{note:'設定已在其他地方更新；請重新載入。'}};
    const current=saved.values;
    if(source!==selected(current))changes['review-provider']=source;
    if(maxContinuations!==continuationLimit(current))changes['max-continuations']=String(maxContinuations);
    if(key||input.clearKey)changes[keyFields[source]]=key;

    if(source==='custom'){
      if(typeof input.customUrl!=='string'||input.customUrl.length>2000||typeof input.customModel!=='string'||input.customModel.length>200||!['none','bearer'].includes(input.customAuth))return invalid('請填入完整網址、模型 ID 和認證方式。');
      const previousUrl=text(current['custom-url']);
      const requestedUrl=text(input.customUrl);
      const keepingPrivate=!requestedUrl&&publicView(current,saved.revision).custom.privateUrl;
      let endpoint;
      try{endpoint=new URL(keepingPrivate?previousUrl:requestedUrl);}catch{return invalid('請填入完整的自訂 System One 端點網址。');}
      if(!keepingPrivate&&(endpoint.search||endpoint.username||endpoint.password||endpoint.hash))return invalid('網址不得包含帳密、查詢參數或片段；金鑰請填在專用欄位。');
      if(!keepingPrivate&&endpoint.href!==previousUrl)changes['custom-url']=endpoint.href;
      if(text(input.customModel)!==text(current['custom-model']))changes['custom-model']=text(input.customModel);
      if(input.customAuth==='none'){
        if(text(current['custom-key-origin'])!=='none')changes['custom-key-origin']='none';
        if(!input.clearKey)delete changes['custom-key'];
      }else{
        if(input.clearKey)return invalid('清除自訂金鑰時請選擇無認證。');
        const previousOrigin=text(current['custom-key-origin']);
        if(!key&&(!text(current['custom-key'])||previousOrigin!==endpoint.origin))return invalid('請輸入此端點的新金鑰，或選擇無認證。');
        if(previousOrigin!==endpoint.origin)changes['custom-key-origin']=endpoint.origin;
      }
    }

    const next=withoutEmptyKeys({...current,...changes,'review-provider':source});
    const target=resolveProvider(next);
    if(source==='custom'&&!target.id)return invalid(target.note);
    if(Object.keys(changes).length||saved.recovery||!ready){
      const replacement={format:2,revision:saved.revision+1,values:next,recovery:false};
      persist(replacement);
      saved=replacement;
      const previous=resolveProvider(current);
      const targetChanged=!ready||previous.id!==target.id||selected(current)!==source;
      onSaved(target.id,targetChanged);
    }
    return {status:200,body:publicView(next,saved.revision)};
  }
  return {read,view,save};
}
