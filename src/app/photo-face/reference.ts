import {DEFAULT_PARAMS,type HumanParams} from '../../core/params';
/** First visual reference, not a reconstruction of unseen geometry. The source photo is not distributed. */
export function referenceCharacter():HumanParams {
 return {...structuredClone(DEFAULT_PARAMS),name:'Reference face',gender:0,age:.5,muscle:.45,weight:.45,height:.46,attractiveness:.5,
  hair:'toigo_curled_under_bob',hairColor:'#30231f',hairTint:'#302420',eyes:'brown',eyebrows:'eyebrow009',eyelashes:'eyelashes02',
  makeup:.22,lipstick:'nude',eyeMakeup:'soft',earrings:'small_hoops',earringMetal:'gold',outfit:'female_casualsuit01',shoes:'shoes03',
  modifiers:{'head/head-oval':.255,'head/head-scale-horiz':-.166,'chin/chin-width':-.16,'nose/nose-scale-horiz':.03,'nose/nose-scale-vert':.05,'nose/nose-point':.04,'mouth/mouth-upperlip-volume':.292,'mouth/mouth-lowerlip-volume':.227,'mouth/mouth-scale-horiz':.195,'mouth/mouth-upperlip-height':.086,'mouth/mouth-lowerlip-height':.034,'eyes/eye-trans':.028,'eyes/eye-trans:in|out':.028,'eyebrows/eyebrows-angle':.08,'neck/neck-scale-horiz':-.12}};
}
