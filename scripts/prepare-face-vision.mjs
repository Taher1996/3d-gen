import {createHash} from 'node:crypto';
import {cpSync,existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
const root=new URL('../',import.meta.url),out=new URL('public/face-vision/',root);
const pin=JSON.parse(readFileSync(new URL('deployment/face-vision.json',root),'utf8'));
mkdirSync(out,{recursive:true});
const file=new URL('face_landmarker.task',out);
const sha=b=>createHash('sha256').update(b).digest('hex');
if(!existsSync(file)||sha(readFileSync(file))!==pin.sha256){
 const r=await fetch(pin.url,{signal:AbortSignal.timeout(120000)});if(!r.ok)throw Error(`Face model download failed: ${r.status}`);
 const b=Buffer.from(await r.arrayBuffer());if(sha(b)!==pin.sha256)throw Error('Face model checksum mismatch');writeFileSync(file,b);
}
cpSync(new URL('node_modules/@mediapipe/tasks-vision/wasm',root),new URL('wasm/',out),{recursive:true});
cpSync(new URL('third-party/photo-face/Apache-2.0.txt',root),new URL('LICENSE.txt',out));
cpSync(new URL('node_modules/@mediapipe/tasks-vision/README.md',root),new URL('RUNTIME-README.md',out));
writeFileSync(new URL('NOTICE.txt',out),'MediaPipe Face Landmarker, Google. Runtime and Face Mesh V2 model: Apache License 2.0.\nModel source: '+pin.url+'\nModel card: https://storage.googleapis.com/mediapipe-assets/Model%20Card%20MediaPipe%20Face%20Mesh%20V2.pdf\nThe user\'s reference photographs are not distributed with this software.\n');
console.log('Face-analysis model verified; local browser runtime prepared.');
