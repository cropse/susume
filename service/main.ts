import http from 'node:http';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { createServiceHost, readSessionEventRequest, SESSION_EVENTS_PATH } from '@openchamber/sdk';
import { adapters } from './adapters.js';
import { ReviewLoop } from './loop.js';
import { createSettings } from './settings.js';

const token=process.env.OPENCHAMBER_SERVICE_TOKEN;
const port=Number(process.env.OPENCHAMBER_SERVICE_PORT);
if(!token||!Number.isInteger(port)||port<=0||port>65535) throw new Error('Missing service environment');
const host=createServiceHost({env:process.env});
const dir=join(homedir(),'.openchamber-extensions','susume');
const file=join(dir,'reviews-v1.json');
mkdirSync(dir,{recursive:true,mode:0o700});
function loadState(){
  const records=new Map<string,any>();if(!existsSync(file))return records;
  const raw=readFileSync(file,'utf8');try{
    const rows=JSON.parse(raw);if(!Array.isArray(rows))throw Error();
    for(const row of rows){if(!Array.isArray(row)||typeof row[0]!=='string'||typeof row[1]?.enabled!=='boolean')throw Error();records.set(row[0],row[1]);}
  }catch{renameSync(file,file+'.corrupt-'+Date.now());records.clear();}return records;
}
const store=loadState();
const settings=createSettings(()=>host.readSettings(),join(dir,'settings-v1.json'),(_target:string|null,changed:boolean)=>{
  if(changed)for(const id of store.keys())loop.halt(id,'判定來源或端點已變更；請確認目的地後重新開啟。');
  void host.emit('settings',{}).catch(()=>{});
});
const loop=new ReviewLoop({...adapters(host,process.env,fetch,settings.read),store,
  save(){writeFileSync(file+'.tmp',JSON.stringify([...store]),{mode:0o600});renameSync(file+'.tmp',file);},
  notify(id:string,view:any){void host.emit('review',{id,...view}).catch(()=>{});},
});
for(const [id,s] of store){if(s.enabled&&['checking','dispatch'].includes(s.phase))loop.halt(id,'服務在驗收或送出期間重啟；不重送。請查看對話後重新開啟。');}
const schedule=(id:string,finished=false)=>{void loop.run(id,finished).catch(()=>console.error('Review state unavailable; no automatic retry.'));};
http.createServer(async(req,res)=>{
  const reply=(code:number,obj:unknown)=>res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'}).end(JSON.stringify(obj));
  if(req.headers.authorization!==`Bearer ${token}`){reply(401,{});return;}
  try {
    const url=new URL(req.url??'/','http://localhost');
    if(req.method==='GET'&&url.pathname==='/health'){reply(200,{ok:true});return;}
    if(req.method==='GET'&&url.pathname==='/settings'){reply(200,await settings.view());return;}
    const id=url.searchParams.get('id')??'';
    const isId=(s:string)=>/^ses_[a-zA-Z0-9_-]{1,128}$/.test(s);
    const isTarget=(s:unknown)=>typeof s==='string'&&/^[0-9a-f]{64}$/.test(s);
    const readView=async()=>{const provider=await loop.configuration(id);return {...loop.view(id),provider};};
    if(req.method==='GET'&&url.pathname==='/review'&&isId(id)){reply(200,await readView());return;}
    if(req.method!=='POST'||!['/settings','/review','/replay',SESSION_EVENTS_PATH].includes(url.pathname)){reply(404,{});return;}
    let size=0;const chunks:Buffer[]=[];for await(const chunk of req){size+=chunk.length;if(size>128000){reply(413,{});return;}chunks.push(chunk);}
    const raw=Buffer.concat(chunks).toString('utf8');
    if(url.pathname==='/settings'){
      let body;try{body=JSON.parse(raw);}catch{reply(400,{});return;}
      const result=await settings.save(body);reply(result.status,result.body);return;
    }
    if(url.pathname==='/review'||url.pathname==='/replay'){
      let body;try{body=JSON.parse(raw);}catch{reply(400,{});return;}
      if(url.pathname==='/replay'){
        if(!isId(id)||!isTarget(body?.target)){reply(400,{});return;}
        reply(200,await loop.replay(id,body.target));return;
      }
      if(!isId(id)||typeof body?.enabled!=='boolean'){reply(400,{});return;}
      if(body.enabled&&!isTarget(body.target)){reply(400,{});return;}
      if(!await loop.setEnabled(id,body.enabled,body.target)){reply(409,await readView());return;}
      const view=await readView();
      reply(200,view);if(body.enabled&&view.enabled)schedule(id);return;
    }
    const parsed=readSessionEventRequest(raw);if(!parsed){reply(400,{ok:false,error:'Invalid event'});return;}
    const {event}=parsed,sid=event.session.id;
    if(!event.session.parentId&&isId(sid)&&loop.view(sid).enabled){
      if(event.type==='turn-failed'||event.type==='question-asked'||event.type==='permission-asked')loop.halt(sid,'對話失敗或正等待你回答／授權，已暫停。');
      else if(event.type==='turn-finished'&&event.at>=(store.get(sid)?.since??0)){reply(200,{ok:true});schedule(sid,true);return;}
    }
    reply(200,{ok:true});
  }catch{if(!res.headersSent)reply(500,{error:'無法讀寫驗收狀態。'});}
}).listen(port,'127.0.0.1');
