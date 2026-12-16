// Usage: node tools/quiz-preview/render.mjs <outdir> <cases.json> [frames=0,330]
import {bundle} from "@remotion/bundler";
import {selectComposition,renderStill} from "@remotion/renderer";
import {readFileSync,mkdirSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {resolve} from "node:path";
const [out,casesFile,framesArg="0,330"]=process.argv.slice(2);
mkdirSync(out,{recursive:true});
const cases=JSON.parse(readFileSync(casesFile,"utf8"));
// Silent stand-in audio (data URL), since stills never play sound.
const silence="data:audio/mpeg;base64,"+execFileSync("ffmpeg",["-v","error","-f","lavfi","-i","anullsrc=r=24000:cl=mono","-t","1","-c:a","libmp3lame","-b:a","32k","-f","mp3","-"]).toString("base64");
// Fonts come from local files so previews work without a browser network fetch.
const serveUrl=await bundle({entryPoint:resolve("tools/quiz-preview/QuizPreviewRoot.tsx"),publicDir:process.env.QUIZ_PREVIEW_PUBLIC??resolve("public"),
  webpackOverride:c=>({...c,resolve:{...c.resolve,alias:{...(c.resolve?.alias??{}),"@remotion/google-fonts/PlayfairDisplay":resolve("tools/quiz-preview/fontPlayfair.ts"),"@remotion/google-fonts/Montserrat":resolve("tools/quiz-preview/fontMontserrat.ts")}}})});
for(const c of cases){
  const durs=[1.6,2.6,4.2,3.3];
  const inputProps={music:{file:"x",url:silence,start:0,end:20},scenes:durs.map(d=>({captions:[],video:"",audio:{url:silence,duration:d}})),config:{durationMs:(durs.reduce((a,b)=>a+b)+2.5)*1000,paddingBack:2500,quizCard:{design:"paper",...c}}};
  const composition=await selectComposition({serveUrl,id:"QuizPreview",inputProps});
  for(const f of framesArg.split(",").map(Number)){
    const file=resolve(out,`${c.sceneKey??"q"}-f${f}.png`);
    await renderStill({serveUrl,composition,inputProps,frame:Math.min(f,composition.durationInFrames-1),output:file});
    console.log(file);
  }
}
