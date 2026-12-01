import { applyHostReady, mountButton } from '@openchamber/sdk/ui';
import { connectHost } from '@openchamber/sdk';

type Source='openrouter'|'typesafe'|'zen'|'custom';
type Settings={revision:number;source:Source|null;maxContinuations:number;keys:Record<Source,boolean>;custom:{url:string;privateUrl?:boolean;model:string;auth:'none'|'bearer'};warning?:string};
const labels={openrouter:'OpenRouter API 金鑰',typesafe:'TypeSafe API 金鑰',zen:'OpenCode Zen API 金鑰',custom:'自訂 API 金鑰'};

function mountSettings(host:ReturnType<typeof connectHost>){
  const form=document.querySelector<HTMLFormElement>('#settings-form')!;
  const source=document.querySelector<HTMLSelectElement>('#provider-choice')!;
  const fields=document.querySelector<HTMLElement>('#provider-fields')!;
  const limit=document.querySelector<HTMLInputElement>('#continuation-limit')!;
  const message=document.querySelector<HTMLElement>('#settings-message')!;
  const reload=document.querySelector<HTMLButtonElement>('#reload-settings')!;
  let fieldId=0;
  let settings:Settings|null=null,busy=false;
  let key:HTMLInputElement|undefined,url:HTMLInputElement|undefined,model:HTMLInputElement|undefined,auth:HTMLSelectElement|undefined,clearKey:HTMLInputElement|undefined;
  const saveButton=mountButton(document.querySelector('#save-settings')!,{label:'儲存設定',size:'xs',disabled:true,onClick:save});

  function note(text:string,error=false){message.textContent=text;message.dataset.error=String(error);}
  function field<T extends HTMLElement>(label:string,control:T){
    const row=document.createElement('div'),caption=document.createElement('label');
    control.id=`susume-setting-${++fieldId}`;caption.htmlFor=control.id;caption.textContent=label;
    row.append(caption,control);fields.append(row);return row;
  }
  function input(label:string,type:string,value='',placeholder=''){
    const control=document.createElement('input');control.type=type;control.value=value;control.placeholder=placeholder;control.maxLength=2000;
    control.autocomplete=type==='password'?'new-password':'off';control.spellcheck=false;field(label,control);return control;
  }
  function renderFields(){
    fields.replaceChildren();key=url=model=clearKey=undefined;auth=undefined;
    const selected=source.value as Source|'';
    if(!settings||!selected)return;
    if(selected==='custom'){
      url=input('端點網址','url',settings.custom.url,settings.custom.privateUrl?'沿用已儲存的網址':'https://jev.example.com/v1/systemone');
      url.required=!settings.custom.privateUrl;
      model=input('模型 ID','text',settings.custom.model,'jev-latest');model.required=true;model.maxLength=200;
      auth=document.createElement('select');auth.add(new Option('無認證','none'));auth.add(new Option('Bearer API 金鑰','bearer'));
      auth.value=settings.custom.auth;field('認證方式',auth);
    }
    key=input(labels[selected],'password','',settings.keys[selected]?'已儲存，留空保留':'輸入 API 金鑰');
    if(settings.keys[selected]){
      clearKey=document.createElement('input');clearKey.type='checkbox';
      const row=field('清除已儲存的金鑰',clearKey);row.classList.add('clear-key');row.prepend(clearKey);
      clearKey.addEventListener('change',()=>{
        if(clearKey?.checked){key!.value='';if(auth){auth.value='none';auth.dispatchEvent(new Event('change'));}}
        if(key)key.disabled=!!clearKey?.checked;
      });
    }
    if(auth){
      const control=key,authChoice=auth;
      const sync=()=>{control.parentElement!.hidden=authChoice.value==='none';if(control.parentElement!.hidden)control.value='';};
      auth.addEventListener('change',()=>{if(authChoice.value==='bearer'&&clearKey){clearKey.checked=false;control.disabled=false;}sync();});sync();
    }
  }
  function setBusy(next:boolean){
    busy=next;source.disabled=limit.disabled=next||!settings;
    fields.querySelectorAll<HTMLInputElement|HTMLSelectElement>('input,select').forEach(control=>{control.disabled=next;});
    if(key&&clearKey?.checked)key.disabled=true;
    reload.disabled=next;saveButton.update({disabled:next||!settings||!source.value});
  }
  function apply(data:Settings){
    settings=data;
    if(data.source===null&&!source.querySelector('option[value=""]')){
      const placeholder=new Option('請選擇判定來源','');placeholder.disabled=true;placeholder.hidden=true;source.prepend(placeholder);
    }
    source.value=data.source??'';limit.value=String(data.maxContinuations);renderFields();
  }
  async function load(){
    if(busy)return;
    setBusy(true);reload.hidden=true;note('讀取設定…');
    try{
      const result=await host.serviceRequest({method:'GET',path:'/settings'});
      if(result.status!==200)throw Error();
      const data=JSON.parse(result.body) as Settings;apply(data);reload.hidden=!data.warning;note(data.warning??'',!!data.warning);
    }catch{reload.hidden=false;note('無法讀取設定。',true);}
    finally{setBusy(false);}
  }
  source.addEventListener('change',()=>{renderFields();setBusy(busy);note(settings?.warning??'',!!settings?.warning);});
  host.onReady(ctx=>{applyHostReady(ctx,document.documentElement);if(!settings)void load();});
  reload.addEventListener('click',()=>void load());
  // OpenChamber's iframe has allow-scripts, not allow-forms.
  form.addEventListener('keydown',event=>{
    if(event.key==='Enter'&&!event.isComposing&&event.target instanceof HTMLInputElement){event.preventDefault();save();}
  });
  function save(){
    if(!settings||busy||!source.value)return;
    if(!form.reportValidity())return;
    const draft={revision:settings.revision,source:source.value,maxContinuations:limit.valueAsNumber,
      ...(clearKey?.checked?{clearKey:true}:{}),
      ...(key?.value&&auth?.value!=='none'?{key:key.value}:{}),
      ...(url&&model&&auth?{customUrl:url.value,customModel:model.value,customAuth:auth.value}:{})};
    void (async()=>{
      setBusy(true);note('儲存中…');
      try{
        const result=await host.serviceRequest({method:'POST',path:'/settings',body:JSON.stringify(draft)});
        const data=JSON.parse(result.body);
        if(result.status!==200){reload.hidden=result.status!==409&&!settings.warning;note(data.note??'無法儲存設定。',true);return;}
        apply(data);reload.hidden=true;note(data.warning?'已儲存。'+data.warning:'已儲存。',!!data.warning);
      }catch{note('無法儲存設定。',true);}
      finally{setBusy(false);}
    })();
  }
}

mountSettings(connectHost());
