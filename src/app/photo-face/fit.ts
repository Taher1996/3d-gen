/** A conservative first fit from single-photo proportions; no identity/depth/texture recovery is claimed. */
import type {HumanParams} from '../../core/params';
import type {Catalog} from '../../core/assets';
export interface Point {x:number;y:number;z?:number}
export interface FaceMeasurements {faceRatio:number;eyeWidth:number;eyeGap:number;eyeOpening:number;noseWidth:number;noseHeight:number;mouthWidth:number;upperLip:number;lowerLip:number;jawWidth:number;rollDegrees:number}
const clamp=(v:number)=>Math.max(-.65,Math.min(.65,Number(v.toFixed(3))));
export function measureFace(points:Point[],width:number,height:number):FaceMeasurements {
 if(points.length<468||!points.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)))throw Error('The face detector returned incomplete landmarks.');
 const raw=points.map(p=>({x:p.x*width,y:p.y*height}));
 const mean=(a:number,b:number)=>({x:(raw[a].x+raw[b].x)/2,y:(raw[a].y+raw[b].y)/2});
 const l=mean(33,133),r=mean(263,362),roll=Math.atan2(r.y-l.y,r.x-l.x),cos=Math.cos(roll),sin=Math.sin(roll);
 const p=raw.map(q=>({x:q.x*cos+q.y*sin,y:-q.x*sin+q.y*cos}));
 const dx=(a:number,b:number)=>Math.abs(p[a].x-p[b].x),dy=(a:number,b:number)=>Math.abs(p[a].y-p[b].y);
 const fw=dx(234,454),fh=dy(10,152);if(fw<30||fh<40)throw Error('The face is too small. Use a closer, clearer portrait.');
 return {faceRatio:fw/fh,eyeWidth:(dx(33,133)+dx(263,362))/2/fw,eyeGap:dx(133,362)/fw,eyeOpening:(dy(159,145)+dy(386,374))/2/fw,noseWidth:dx(98,327)/fw,noseHeight:dy(168,2)/fh,mouthWidth:dx(61,291)/fw,upperLip:dy(0,13)/fh,lowerLip:dy(14,17)/fh,jawWidth:dx(172,397)/fw,rollDegrees:roll*180/Math.PI};
}
export function fitFaceMeasurements(m:FaceMeasurements,current:HumanParams,catalog:Catalog,strength=1):HumanParams {
 // Calibrated against the renderer's baseline face, rather than unmeasured population ratios.
 const changes:Record<string,number>={
  'head/head-scale-horiz':clamp(-.16+(m.faceRatio-.80746)*2.5),
  'head/head-oval':Math.max(0,clamp(.25+(.80746-m.faceRatio)*2)),
  'nose/nose-scale-horiz':clamp(-.12+(m.noseWidth-.21423)*5),
  'nose/nose-scale-vert':clamp((m.noseHeight-.31521)*3),
  'mouth/mouth-scale-horiz':clamp(.02+(m.mouthWidth-.33643)*4),
  'mouth/mouth-upperlip-height':clamp((m.upperLip-.03624)*12),
  'mouth/mouth-lowerlip-height':clamp((m.lowerLip-.06175)*10),
  'mouth/mouth-upperlip-volume':clamp(.22+(m.upperLip-.03624)*10),
  'mouth/mouth-lowerlip-volume':clamp(.2+(m.lowerLip-.06175)*8),
  'chin/chin-width':clamp(-.12+(m.jawWidth-.79492)*2),
  'eyes/eye-scale':clamp((m.eyeWidth-.20502)*4),
  'eyes/eye-scale:decr|incr':clamp((m.eyeWidth-.20502)*4),
  'eyes/eye-height2':clamp((m.eyeOpening-.06438)*6),
  'eyes/eye-height2:decr|incr':clamp((m.eyeOpening-.06438)*6),
  'eyes/eye-trans':clamp((m.eyeGap-.24978)*2),
  'eyes/eye-trans:in|out':clamp((m.eyeGap-.24978)*2),
 };
 const ids=new Map(catalog.sliders.flatMap(g=>g.sliders.map(s=>[s.id,s] as const))),modifiers={...current.modifiers};
 for(const [id,value] of Object.entries(changes)){
  const slider=ids.get(id);if(!slider)continue;const target=slider.bipolar?value:Math.max(0,value),old=current.modifiers[id]??0;
  modifiers[id]=Math.round((old+(target-old)*Math.max(0,Math.min(1,strength)))*1000)/1000;
 }
 return {...current,modifiers,attractiveness:.5};
}
