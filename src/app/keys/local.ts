/** A loopback-only AI connection. Requests never fall back to a hosted provider. */
import {events,ProviderError} from './http';
import type {SavedKey} from './store';
import type {Written} from './ai';
const KEY='myreal3dclone.local-ai.v1';
export interface LocalSettings {enabled:boolean;url:string;model:string;token?:string}
export function localSettings():LocalSettings {
 try{const p=JSON.parse(localStorage.getItem(KEY)||'{}');return {enabled:p.enabled===true,url:typeof p.url==='string'?p.url:'http://localhost:11434/v1',model:typeof p.model==='string'?p.model:'',token:typeof p.token==='string'?p.token:''};}catch{return {enabled:false,url:'http://localhost:11434/v1',model:''};}
}
export function localUrl(value:string):string {
 const u=new URL(value.trim());
 if(!['http:','https:'].includes(u.protocol)||!['localhost','127.0.0.1','[::1]'].includes(u.hostname)||u.username||u.password||u.search||u.hash)throw Error('Use a local server address, such as http://localhost:11434/v1 or http://localhost:1234/v1.');
 const path=u.pathname.replace(/\/+$/,'');return u.origin+(path||'/v1');
}
export function saveLocal(p:LocalSettings){localUrl(p.url);if(/(?:[:/-])cloud(?:$|[:/-])/i.test(p.model))throw Error('Choose a downloaded local model rather than a cloud model.');localStorage.setItem(KEY,JSON.stringify({...p,url:localUrl(p.url)}));window.dispatchEvent(new Event('myreal3dclone-local-ai'));}
export function preferLocalAI(){const p=localSettings();if(!p.enabled){p.enabled=true;saveLocal(p);}}
async function call(path:string,body?:unknown,signal?:AbortSignal,settings=localSettings()){
 let r:Response;
 try {r=await fetch(localUrl(settings.url)+path,{method:body?'POST':'GET',headers:{...(body?{'content-type':'application/json'}:{}),...(settings.token?{authorization:`Bearer ${settings.token}`}:{})},body:body?JSON.stringify(body):undefined,signal,credentials:'omit',referrerPolicy:'no-referrer'});}
 catch {if(signal?.aborted)throw new ProviderError('Stopped.','stopped');throw new ProviderError('Cannot reach local AI. Start Ollama or LM Studio, allow this site in its CORS settings, and allow local-network access if your browser asks.','network');}
 if(!r.ok)throw new ProviderError(`Local AI returned HTTP ${r.status}: ${(await r.text()).slice(0,240)}`,'other');
 return r;
}
export async function localModels(settings:LocalSettings):Promise<string[]>{const r=await call('/models',undefined,AbortSignal.timeout(8000),settings),j=await r.json();return (j.data??[]).map((m:{id?:unknown})=>m.id).filter((id:unknown):id is string=>typeof id==='string'&&!/(?:[:/-])cloud(?:$|[:/-])/i.test(id)).slice(0,100);}
export async function localWrite(_saved:SavedKey,o:{model:string;messages:{role:string;text:string}[];maxTokens:number;signal?:AbortSignal;onText(n:number,text:string):void;onThinking?():void}):Promise<Written>{
 const settings=localSettings();if(!settings.enabled||!settings.model)throw new ProviderError('Connect a local model first.','key');
 const r=await call('/chat/completions',{model:o.model,stream:true,max_tokens:Math.min(o.maxTokens,8192),temperature:.2,messages:o.messages.map(m=>({role:m.role,content:m.text}))},o.signal,settings);
 let text='',stop:Written['stop']='end';const usage={input:0,cached:0,output:0};
 for await(const e of events(r,o.signal)){
  if(e.data==='[DONE]')break;
  let j;try{j=JSON.parse(e.data);}catch{continue;}
  if(j.error)throw new ProviderError(String(j.error.message??j.error),'other');
  const c=j.choices?.[0];if(c?.delta?.reasoning_content)o.onThinking?.();
  if(typeof c?.delta?.content==='string'){text+=c.delta.content;o.onText(text.length,text);}
  if(c?.finish_reason==='length')stop='length';
  if(j.usage)Object.assign(usage,{input:j.usage.prompt_tokens??0,output:j.usage.completion_tokens??0});
 }
 if(!text.trim())throw new ProviderError('The local model returned no text. Check that a chat/instruct model is loaded.','other');
 return {text,usage,stop};
}
let dialog:HTMLDialogElement|undefined;
export function openLocalAI(then?:()=>void){
 if(dialog?.open){dialog.focus();return;}
 dialog?.remove();dialog=document.body.appendChild(document.createElement('dialog'));dialog.id='local-ai-dialog';dialog.className='clone-dialog';
 dialog.innerHTML=`<form method="dialog"><header><h2>Local AI</h2><button aria-label="Close local AI">✕</button></header></form><p>Connect an AI model running on this computer. Prompts go directly to your local server.</p><div class="clone-row"><button type="button" data-preset="http://localhost:11434/v1">Ollama</button><button type="button" data-preset="http://localhost:1234/v1">LM Studio</button></div><label>Local API address<input id="local-ai-url" spellcheck="false" /></label><label>API token, if your local server requires one<input id="local-ai-token" type="password" autocomplete="off" /></label><div class="clone-row"><button id="local-ai-check" type="button">Find local models</button><button id="local-ai-detect" type="button">Detect Ollama / LM Studio</button></div><label>Model<select id="local-ai-model"><option value="">Check the connection first</option></select></label><p id="local-ai-status" role="status"></p><button id="local-ai-save" type="button" disabled>Use this local AI</button><details><summary>No local AI installed yet?</summary><p>Install Ollama or LM Studio on your Windows PC, download a chat/instruct model that fits your hardware, and start its local server. Then choose Find local models here.</p><p>For Ollama, allow this site with <code>OLLAMA_ORIGINS</code> set to <code id="local-ai-origin"></code> and restart Ollama. Keep the server on localhost. LM Studio has an Enable CORS setting.</p><p>The app cannot install software on your PC from a web page. Photo face analysis works locally in the browser without this connection.</p></details>`;
 const get=<T extends HTMLElement>(id:string)=>dialog!.querySelector<T>('#'+id)!;
 const state=localSettings(),url=get<HTMLInputElement>('local-ai-url'),token=get<HTMLInputElement>('local-ai-token'),model=get<HTMLSelectElement>('local-ai-model'),status=get('local-ai-status'),save=get<HTMLButtonElement>('local-ai-save');
 url.value=state.url;token.value=state.token??'';get('local-ai-origin').textContent=location.origin;
 if(state.model){model.add(new Option(state.model,state.model));model.value=state.model;save.disabled=false;}
 const invalidate=()=>{save.disabled=true;model.replaceChildren(new Option('Check the connection first',''));status.textContent='Check this server before connecting.';};url.oninput=invalidate;token.oninput=invalidate;
 for(const b of dialog.querySelectorAll<HTMLButtonElement>('[data-preset]'))b.onclick=()=>{url.value=b.dataset.preset!;invalidate();};
 const check=get<HTMLButtonElement>('local-ai-check');check.onclick=async()=>{check.disabled=true;save.disabled=true;status.textContent='Checking this computer…';try{const models=await localModels({enabled:true,url:url.value,token:token.value,model:''});model.replaceChildren(...models.map(id=>new Option(id,id)));save.disabled=!models.length;status.textContent=models.length?`${models.length} local model(s) available.`:'Server reached, but no downloaded chat models were listed.';}catch(e){status.textContent=(e as Error).message;}finally{check.disabled=false;}};
 const detect=get<HTMLButtonElement>('local-ai-detect');detect.onclick=async()=>{detect.disabled=true;check.disabled=true;save.disabled=true;status.textContent='Looking for a local AI server…';try{let found=false;for(const address of ['http://localhost:11434/v1','http://localhost:1234/v1']){try{const models=await localModels({enabled:true,url:address,token:token.value,model:''});url.value=address;model.replaceChildren(...models.map(id=>new Option(id,id)));save.disabled=!models.length;status.textContent=models.length?'Local server found. Choose a model and connect.':'Server found. Download/load a chat model in your AI app first.';found=true;break;}catch{/* Try the next loopback service. */}}if(!found){invalidate();status.textContent='No local AI server was reachable. Start Ollama or LM Studio, then try again. Your browser may also need local-network permission.';}}finally{detect.disabled=false;check.disabled=false;}};
 save.onclick=()=>{try{saveLocal({enabled:true,url:url.value,token:token.value,model:model.value});dialog!.close();}catch(e){status.textContent=(e as Error).message;}};
 dialog.onclose=()=>then?.();dialog.showModal();
}
