import { createHash } from 'node:crypto';

const presets={
  openrouter:{destination:'OpenRouter',url:'https://openrouter.ai/api/v1/systemone',model:'jev-latest',field:'review-key'},
  typesafe:{destination:'TypeSafe',url:'https://api.typesafe.ai/v1/systemone',model:'jev-latest',field:'typesafe-key'},
  zen:{destination:'OpenCode Zen',url:'https://opencode.ai/inference/systemone/v1/systemone',model:'jev-1.13',field:'zen-key'},
};
const loopback=new Set(['localhost','127.0.0.1','[::1]']);
const value=(settings,field)=>typeof settings[field]==='string'?settings[field].trim():'';
const unavailable=note=>({id:null,destination:null,note});
const targetId=(source,{url,model})=>createHash('sha256').update(JSON.stringify([source,url,model])).digest('hex');
export const legacyProviderId=targetId('openrouter',presets.openrouter);

export function resolveProvider(settings){
  const source=value(settings,'review-provider').toLowerCase()||'openrouter';
  if(source==='off')return unavailable('請先在 Susume 擴充面板選擇判定來源。');
  if(Object.hasOwn(presets,source)){
    const {destination,url,model,field}=presets[source];
    const key=value(settings,field);
    if(!key)return unavailable(`缺少 ${destination} 金鑰。請開啟 Susume 擴充面板設定。`);
    return {id:targetId(source,{url,model}),destination,url,model,key};
  }
  if(source!=='custom')return unavailable('判定來源無效。請在 Susume 擴充面板重新選擇。');

  let endpoint;
  try{endpoint=new URL(value(settings,'custom-url'));}catch{return unavailable('請填入完整的自訂 System One 端點網址。');}
  if(!(endpoint.protocol==='https:'||(endpoint.protocol==='http:'&&loopback.has(endpoint.hostname)))||endpoint.username||endpoint.password||endpoint.hash){
    return unavailable('自訂端點須使用 HTTPS 或本機 HTTP，且網址不得含憑證或片段。');
  }
  const model=value(settings,'custom-model');
  if(!model)return unavailable('請填入自訂端點的模型 ID。');
  const scope=value(settings,'custom-key-origin');
  const key=scope==='none'?'':value(settings,'custom-key');
  if(key&&scope!==endpoint.origin)return unavailable('自訂金鑰的適用來源須與端點來源相同；不用金鑰時請填 none。');
  if(!key&&scope&&scope!=='none')return unavailable('自訂端點缺少金鑰；不用金鑰時請將適用來源設為 none。');
  const url=endpoint.href;
  return {id:targetId(source,{url,model}),destination:`自訂端點（${endpoint.origin}）`,url,model,key};
}
