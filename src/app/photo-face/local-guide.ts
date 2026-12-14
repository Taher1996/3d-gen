import type {Catalog} from '../../core/assets';
import type {HumanParams} from '../../core/params';
/** Compact character instructions for a local model; keeps the full upstream film/game guides separate. */
export function localCharacterGuide(cat:Catalog,brief:string,current:HumanParams):string {
 const ids=(key:keyof Catalog)=>(cat[key] as {id:string}[]).map(v=>v.id);
 const modifiers=cat.sliders.filter(g=>g.category==='Face').flatMap(g=>g.sliders.map(s=>({id:s.id,min:s.bipolar?-1:0,max:1})));
 return `You edit an existing 3D human. Return ONLY a JSON object: {"kind":"ara-character","version":1,"params":{...changed fields...}}. Do not output code or explanations. Preserve fields you are not asked to change. You cannot reconstruct a photograph, invent meshes or create new hair/clothing IDs; the photo face tool handles photos separately.
Current editable character: ${JSON.stringify(current)}
Request: ${brief}
Allowed numeric fields (0..1): gender (0 woman, 1 man), muscle, weight, height, proportions, attractiveness, makeup. ageYears: 11..90. Color strings: hairColor, beardColor, skinTint, outfitTint, tattooInk (#RRGGBB). name: string. hair, eyes, eyebrows, eyelashes, outfit, shoes, hat, skin use only listed IDs, or none where appropriate. expression: neutral, smile, happy, sad, angry, surprised, disgusted, fearful, determined. Do not change ethnic body-blend fields from a photo or appearance description.
Assets: ${JSON.stringify({hair:ids('hair'),eyes:ids('eyes'),eyebrows:ids('eyebrows'),eyelashes:ids('eyelashes'),outfit:ids('outfits'),shoes:ids('shoes'),hat:ids('hats'),skin:['auto',...ids('skins')]})}
Face modifiers: ${JSON.stringify(modifiers)}
If changing modifiers, include the existing modifier entries along with changes. Return a small, valid patch. Example: {"kind":"ara-character","version":1,"params":{"name":"Edited face","ageYears":28,"hair":"bob01"}}`;
}
