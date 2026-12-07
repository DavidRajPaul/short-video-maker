import {mkdir,writeFile} from "node:fs/promises";
import {resolve} from "node:path";
import {execFileSync} from "node:child_process";
import {existsSync} from "node:fs";
import {bundle} from "@remotion/bundler";
import {selectComposition,renderMedia,renderStill} from "@remotion/renderer";
const dir=resolve("public/grace-preview"); await mkdir(dir,{recursive:true}); await mkdir("grace-preview-output",{recursive:true});
const samples=[
{kind:"morning",title:"Strength for Today",subtitle:"Morning prayer",voice:"af_heart",texts:["Some mornings, even small tasks feel overwhelming.","You do not have to carry tomorrow's worries today. Take one faithful step at a time.","Father, give me strength for the work before me. Help me meet today with patience and trust in you. Amen."]},
{kind:"evening",title:"Why Was Jesus Asleep?",subtitle:"Mark 4:38 · KJV",voice:"af_heart",texts:["Why was Jesus asleep during the storm?","And he was in the hinder part of the ship, asleep on a pillow: and they awake him, and say unto him, Master, carest thou not that we perish?","Mark does not tell us why he slept. Jesus calmed the storm and asked his disciples about their fear and faith. The passage invites us to trust him even when we are afraid."]},
{kind:"quiz",title:"Bible Brain Teaser",subtitle:"Bible quiz",voice:"am_michael",texts:["Who interpreted Pharaoh\u0027s dreams?","A. Moses. B. Joseph. C. Daniel.","Which answer would you choose? The answer is in the description."]}
];
execFileSync("ffmpeg",["-y","-v","error","-f","lavfi","-i","anullsrc=r=24000:cl=mono","-t","1",resolve(dir,"silence.wav")]);
// Separate the WASM phonemizer from the ESM rendering process. Never block visual QA on TTS.
const inputs=[];
const voiceWorker=resolve(dir,"voice.cjs");
await writeFile(voiceWorker,`const fs=require("node:fs");(async()=>{const {KokoroTTS}=require("kokoro-js");const tts=await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX",{dtype:"q8",device:"cpu"});for(const s of JSON.parse(fs.readFileSync(process.argv[2],"utf8"))){const a=await tts.generate(s.text,{voice:s.voice,speed:s.speed});fs.writeFileSync(s.path,Buffer.from(a.toWav()));}})().catch(e=>{console.error(String(e));process.exit(1)});`);
const tasks=samples.flatMap(s=>s.texts.map((text,i)=>({text,voice:s.voice,speed:s.kind==="morning"?.85:.9,path:resolve(dir,s.kind+"-"+i+".wav")})));
await writeFile(resolve(dir,"voice-tasks.json"),JSON.stringify(tasks));
let voiceMode="kokoro";
try{execFileSync(process.execPath,[voiceWorker,resolve(dir,"voice-tasks.json")],{timeout:180000,stdio:"pipe",maxBuffer:16*1024*1024});}catch(e){console.warn("Kokoro preview unavailable; producing explicitly silent layout previews.",e.status??e.code);voiceMode="silent-layout-only";}
for(const s of samples){const segments=[];for(let i=0;i<s.texts.length;i++){const text=s.texts[i],file=s.kind+"-"+i+".wav",dest=resolve(dir,file);if(voiceMode!=="kokoro"||!existsSync(dest))throw Error("Narration unavailable; no placeholder previews allowed");const seconds=Number(execFileSync("ffprobe",["-v","error","-show_entries","format=duration","-of","default=nw=1:nk=1",dest],{encoding:"utf8"}));if(!Number.isFinite(seconds)||seconds<=0)throw Error("invalid audio duration");segments.push({text,file,seconds});}inputs.push({kind:s.kind,title:s.title,subtitle:s.subtitle,segments,cover:s.kind+".jpg"});}
await writeFile("grace-preview-output/VOICE_STATUS.txt",voiceMode+"\nSilent layout previews do not satisfy narration approval.\n");
// Use official, independently selected Pexels source pages. Fail rather than fabricate artwork.
const stockIds={morning:[5206136,6860999,8469032],evening:[4605090,30855446,6860448]};
async function fetchClip(id,out){
 const key=process.env.PEXELS_API_KEY;
 let url="https://www.pexels.com/download/video/"+id+"/";
 if(key){const res=await fetch("https://api.pexels.com/videos/videos/"+id,{headers:{Authorization:key},signal:AbortSignal.timeout(20000)});if(!res.ok)throw Error("Pexels API HTTP "+res.status);const data=await res.json();const files=data.video_files.filter(f=>f.link?.startsWith("https://")&&f.width>=720).sort((a,b)=>Number(b.height>b.width)-Number(a.height>a.width)||Math.abs(a.width-1080)-Math.abs(b.width-1080));if(!files.length)throw Error("No stock asset");url=files[0].link;}
 execFileSync("curl",["-fL","--retry","1","--max-time","90","--max-filesize","150000000","-A","Mozilla/5.0","-o",out,url],{stdio:"pipe"});
}
for(const input of inputs){
 if(input.kind==="quiz"){
  execFileSync("curl",["-fL","--max-time","30","-A","GraceInAMinute/1.0 educational quiz","-o",resolve(dir,"quiz-context.jpg"),"https://upload.wikimedia.org/wikipedia/commons/8/87/Luxor-Tempel.jpg"]);
  input.image="quiz-context.jpg";continue;
 }
 for(const [i,seg] of input.segments.entries()){
  const id=stockIds[input.kind][i],raw=resolve(dir,input.kind+"-"+i+".raw.mp4"),video=input.kind+"-"+i+".mp4";
  await fetchClip(id,raw);
  execFileSync("ffmpeg",["-y","-v","error","-stream_loop","-1","-i",raw,"-t",String(seg.seconds+.2),"-vf","scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280,setsar=1","-an","-c:v","libx264","-preset","fast","-pix_fmt","yuv420p",resolve(dir,video)]);
  seg.video=video;
  if(i===0)execFileSync("ffmpeg",["-y","-v","error","-ss","0.6","-i",resolve(dir,video),"-frames:v","1",resolve(dir,input.cover)]);
 }
}
await writeFile("grace-preview-output/ASSETS.txt","Pexels stock IDs: "+JSON.stringify(stockIds)+"\nQuiz: Luxor-Tempel.jpg, Ägypten Kulturreisen, CC0, https://commons.wikimedia.org/wiki/File:Luxor-Tempel.jpg\nPreview uses actual portrait renderer; captions estimated from narration segments; production Whisper captions and music mixing not verified.\n");

const serveUrl=await bundle({entryPoint:resolve("tools/grace-preview/PreviewRoot.tsx"),publicDir:resolve("public")});
for(const inputProps of inputs){const composition=await selectComposition({serveUrl,id:"GracePilot",inputProps});await renderStill({serveUrl,composition,inputProps,frame:0,output:resolve("grace-preview-output",inputProps.kind+"-cover.png")});await renderMedia({serveUrl,composition,inputProps,codec:"h264",scale:.5,concurrency:2,outputLocation:resolve("grace-preview-output",inputProps.kind+".mp4")});}
await writeFile("grace-preview-output/scripts.json",JSON.stringify(inputs,null,2));
