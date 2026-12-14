import './photo.css';
import type {Ctx} from '../ui/context';
import {measureFace,fitFaceMeasurements,type FaceMeasurements} from './fit';
import {referenceCharacter} from './reference';
import {openLocalAI,preferLocalAI} from '../keys/local';
export function photoFace(ctx:Ctx,download:()=>Promise<void>){
 preferLocalAI();
 let pinnedURL:string|undefined;
 const pin=(file:File)=>{
  document.getElementById('photo-reference-peek')?.remove();if(pinnedURL)URL.revokeObjectURL(pinnedURL);pinnedURL=URL.createObjectURL(file);
  const peek=document.body.appendChild(document.createElement('aside'));peek.id='photo-reference-peek';peek.className='clone-reference-peek';peek.innerHTML='<header><b>Photo reference</b><button aria-label="Hide photo reference">✕</button></header><img alt="Your private reference photo"/><p>First face fit · refine in Detailed</p>';peek.querySelector('img')!.src=pinnedURL;
  peek.querySelector('button')!.onclick=()=>{peek.remove();if(pinnedURL)URL.revokeObjectURL(pinnedURL);pinnedURL=undefined;};
 };

 const actions=document.createElement('div');actions.className='clone-actions';actions.innerHTML='<button id="photo-face-open" class="clone-primary">Create from photo</button><button id="clone-download-glb">Export 3D model · GLB</button><button id="reference-face-use" class="clone-reference">Use reference face</button><button id="local-ai-open">Local AI settings</button>';
 document.querySelector('#panel header')!.append(actions);
 document.querySelector('#save-character')!.textContent='Save project · JSON';document.querySelector('#save-character')!.setAttribute('title','Save editable character settings. Use Export 3D model for a GLB file.');
 document.querySelector('#open-character')!.textContent='Open project / model';
 actions.querySelector('#local-ai-open')!.addEventListener('click',()=>openLocalAI());
 actions.querySelector('#clone-download-glb')!.addEventListener('click',async()=>{const b=actions.querySelector<HTMLButtonElement>('#clone-download-glb')!;b.disabled=true;try{await download();}finally{b.disabled=false;}});
 actions.querySelector('#reference-face-use')!.addEventListener('click',async()=>{await ctx.whenIdle();if(ctx.store.imported)ctx.store.leaveImported();ctx.store.replaceAll(referenceCharacter());await ctx.whenIdle();ctx.viewer.focusFace(true);document.querySelector<HTMLInputElement>('#face')!.checked=true;});
 let dialog:HTMLDialogElement|undefined,url:string|undefined,measurements:FaceMeasurements|undefined;
 actions.querySelector('#photo-face-open')!.addEventListener('click',()=>{
 if(dialog?.open)return;
 dialog?.remove();dialog=document.body.appendChild(document.createElement('dialog'));dialog.id='photo-face-dialog';dialog.className='clone-dialog';
 dialog.innerHTML='<form method="dialog"><header><h2>Create a face from a photo</h2><button aria-label="Close photo face">✕</button></header></form><p>Choose one clear portrait. Face analysis runs on this device. Your photo is not uploaded.</p><div class="clone-preview"><div><label>Reference photo<input id="face-photo-file" type="file" accept="image/jpeg,image/png,image/webp" /></label><img id="face-photo-preview" class="clone-photo-preview" alt="Your private face reference" hidden /></div><div><h3>First face fit</h3><p>This fits visible facial proportions to the editable 3D face. It does not reconstruct hidden angles or copy the skin texture. A front-facing photo gives the best starting point.</p><label>Fit strength<input id="face-fit-strength" type="range" min="0" max="100" value="75" /></label><button id="face-photo-analyze" disabled>Analyze face on this device</button><p id="face-photo-status" class="clone-status" role="status"></p><button id="face-photo-apply" class="clone-primary" disabled>Apply first face fit</button><p class="clone-note">Your body, clothes, hair and colors stay as they are. Refine them in Detailed. Undo restores the previous face. The reference image stays in this tab only.</p></div></div>';
 const get=<T extends HTMLElement>(id:string)=>dialog!.querySelector<T>('#'+id)!;
 const input=get<HTMLInputElement>('face-photo-file'),image=get<HTMLImageElement>('face-photo-preview'),status=get('face-photo-status'),analyze=get<HTMLButtonElement>('face-photo-analyze'),apply=get<HTMLButtonElement>('face-photo-apply');
 let revision=0,busy=false;
 input.onchange=async()=>{const file=input.files?.[0];measurements=undefined;apply.disabled=true;analyze.disabled=true;++revision;if(url)URL.revokeObjectURL(url);image.hidden=true;
  if(!file)return;if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>15e6){status.textContent='Choose a JPEG, PNG or WebP under 15 MB.';return;}
  url=URL.createObjectURL(file);image.src=url;try{await image.decode();if(image.naturalWidth<100||image.naturalHeight<100)throw Error('Use a larger portrait (at least 100 pixels each way).');image.hidden=false;analyze.disabled=false;status.textContent='Photo ready. Analyze it to measure the face.';}catch(e){status.textContent=(e as Error).message;}
 };
 analyze.onclick=async()=>{if(busy)return;busy=true;const version=revision;analyze.disabled=true;apply.disabled=true;status.textContent='Loading the local face model and analyzing…';try{const {detectFace}=await import('./vision');const points=await detectFace(image);if(version!==revision||!dialog?.open)return;measurements=measureFace(points,image.naturalWidth,image.naturalHeight);status.textContent=`One face analyzed. Head tilt compensated. Ready for an editable first fit.`;apply.disabled=false;}catch(e){if(version===revision)status.textContent=(e as Error).message;}finally{busy=false;if(dialog?.open&&version===revision)analyze.disabled=false;}};
 apply.onclick=async()=>{if(!measurements)return;apply.disabled=true;input.disabled=true;const before=structuredClone(ctx.store.params);try{await ctx.whenIdle();if(ctx.store.imported)throw Error('Choose an editable Ara character before fitting a photo. Imported GLBs do not have these face sliders.');const next=fitFaceMeasurements(measurements,before,ctx.cat,Number(get<HTMLInputElement>('face-fit-strength').value)/100);ctx.store.replaceAll(next);await ctx.whenIdle();ctx.viewer.focusFace(true);document.querySelector<HTMLInputElement>('#face')!.checked=true;if(input.files?.[0])pin(input.files[0]);dialog!.close();}catch(e){status.textContent=(e as Error).message;}finally{apply.disabled=false;input.disabled=false;}};
 dialog.addEventListener('close',()=>{++revision;if(url){URL.revokeObjectURL(url);url=undefined;}measurements=undefined;},{once:true});dialog.showModal();
 });
}
