import type {FaceLandmarker} from '@mediapipe/tasks-vision';
import type {Point} from './fit';
let model:Promise<FaceLandmarker>|undefined;
async function landmarker(){
 if(!model)model=(async()=>{const {FaceLandmarker,FilesetResolver}=await import('@mediapipe/tasks-vision');
  const root=new URL(`${import.meta.env.BASE_URL}face-vision/`,location.href);
  return FaceLandmarker.createFromOptions(await FilesetResolver.forVisionTasks(new URL('wasm/',root).href),{baseOptions:{modelAssetPath:new URL('face_landmarker.task',root).href,delegate:'CPU'},runningMode:'IMAGE',numFaces:2,minFaceDetectionConfidence:.6,minFacePresenceConfidence:.6,outputFaceBlendshapes:false});
 })().catch(e=>{model=undefined;throw e;});
 return model;
}
export async function detectFace(image:HTMLImageElement):Promise<Point[]>{
 const detector=await landmarker();
 const canvas=document.createElement('canvas'),scale=Math.min(1,1600/Math.max(image.naturalWidth,image.naturalHeight));
 canvas.width=Math.round(image.naturalWidth*scale);canvas.height=Math.round(image.naturalHeight*scale);canvas.getContext('2d')!.drawImage(image,0,0,canvas.width,canvas.height);
 const result=detector.detect(canvas);
 if(result.faceLandmarks.length!==1)throw Error(result.faceLandmarks.length?'More than one face found. Use a photo of one person.':'No clear face found. Try a brighter, front-facing portrait.');
 return result.faceLandmarks[0];
}
