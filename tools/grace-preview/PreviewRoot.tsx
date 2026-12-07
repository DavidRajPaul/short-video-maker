import React from "react";
import {AbsoluteFill,Audio,Composition,registerRoot,Sequence,staticFile,useCurrentFrame,useVideoConfig} from "remotion";
import {BibleQuizVideo} from "../../src/components/videos/BibleQuizVideo";
import {GraceCover} from "../../src/components/videos/GraceCover";
import {Watermark} from "../../src/components/videos/Watermark";
type Segment={text:string;file:string;seconds:number};
type Props={kind:"morning"|"evening"|"facts"|"quiz";title:string;subtitle:string;segments:Segment[];cover:string};
const defaults:Props={kind:"morning",title:"Strength for Today",subtitle:"Morning prayer",segments:[{text:"Preview",file:"silence.wav",seconds:2}],cover:"morning.svg"};
function Preview(p:Props){
 const f=useCurrentFrame(),{fps,durationInFrames}=useVideoConfig(),t=f/fps;
 const starts=p.segments.map((_,i)=>p.segments.slice(0,i).reduce((n,s)=>n+s.seconds,0));
 const index=Math.max(0,starts.findLastIndex(x=>t>=x));
 if(p.kind==="quiz")return <BibleQuizVideo scenes={p.segments.map(s=>({captions:[],audio:{url:staticFile("grace-preview/"+s.file),duration:s.seconds},video:""}))} music={{url:staticFile("grace-preview/silence.wav"),file:"silence.wav",start:0,end:1}} config={{durationMs:durationInFrames/fps*1000,quizCard:{question:"In which river did John baptize Jesus?",choices:["Jordan","Nile","Euphrates"],cta:"Which answer would you choose?"},musicVolume:undefined}}/>;
 const isFact=p.kind==="facts",progress=Math.min(1,Math.max(0,(t-starts[2])/(p.segments[2]?.seconds||1)));
 const axeY=index===0?230+Math.min(1,t/2)*360:index===1?590:590-progress*350;
 return <AbsoluteFill style={{background:"#102a36",overflow:"hidden"}}>
 <svg viewBox="0 0 1080 1920" width="1080" height="1920" style={{position:"absolute"}}>
 <defs><linearGradient id="sky" x2="0" y2="1"><stop stopColor={p.kind==="morning"?"#283b50":"#111b32"}/><stop offset="1" stopColor={p.kind==="morning"?"#ebb984":"#437c88"}/></linearGradient><linearGradient id="water" x2="0" y2="1"><stop stopColor="#4d9b9c"/><stop offset="1" stopColor="#071c2c"/></linearGradient></defs>
 <rect width="1080" height="1920" fill="url(#sky)"/>
 <circle cx={p.kind==="morning"?740:840} cy="520" r="140" fill={p.kind==="morning"?"#ffe6b3":"#c1dbdb"} opacity=".8"/>
 <path d="M0 940 L260 540 550 860 820 560 1080 900 V1920 H0Z" fill="#284e58"/>
 <path d="M0 1050 Q250 800 580 1050 T1080 1000 V1920 H0Z" fill="#142f3b"/>
 {p.kind==="morning"?<><path d="M0 1920 L440 1010 625 1010 1080 1920" fill="#bc9c78" opacity=".52"/><g transform="translate(520 1050)"><circle cy="-110" r="37" fill="#172d36"/><path d="M-44 -60 Q0 -90 44 -60 L65 155 H-65Z" fill="#172d36"/><path d="M-23 140 L-50 265 M23 140 L52 265" stroke="#172d36" strokeWidth="28" strokeLinecap="round"/></g></>:<><path d="M0 940 Q270 900 540 940 T1080 940 V1920 H0Z" fill="url(#water)"/>{Array.from({length:12},(_,i)=><path key={i} d={`M-120 ${960+i*68} Q75 ${910+i*68} 270 ${960+i*68} T660 ${960+i*68} T1050 ${960+i*68} T1440 ${960+i*68}`} fill="none" stroke="#d5f3e7" strokeWidth={4+i%3} opacity={.18+(i%3)*.08} transform={`translate(${Math.sin(t*1.8+i)*65} 0)`}/>)}
 {isFact?<g transform={`translate(540 ${700+axeY}) rotate(${-18+Math.sin(t*2)*4})`}><path d="M-110 -60 Q-5 -95 85 -55 L100 62 Q10 83 -110 47Z" fill="#a5b4bf" stroke="#e1e7ec" strokeWidth="5"/><rect x="-18" y="-48" width="46" height="98" rx="8" fill="#405361"/><path d="M-103 -58 L-98 48" stroke="#f0e8d5" strokeWidth="8"/></g>:<g transform={`translate(540 ${970+Math.sin(t*2.4)*20}) rotate(${Math.sin(t*2.4)*5})`}><path d="M-280 0 Q0 130 280 0 L220 110 H-220Z" fill="#784d31" stroke="#c0a27c" strokeWidth="8"/><path d="M0 -340 V20" stroke="#d5bd99" strokeWidth="15"/><path d="M10 -310 L220 -45 H10Z" fill="#ddd2b7" opacity=".8"/></g>}</>}
 </svg>
 {p.segments.map((s,i)=><Sequence key={i} from={Math.round(starts[i]*fps)} durationInFrames={Math.max(1,Math.round(s.seconds*fps))}><Audio src={staticFile("grace-preview/"+s.file)}/></Sequence>)}
 <div style={{position:"absolute",left:95,right:140,bottom:460,color:"white",fontFamily:"Arial,sans-serif",fontSize:48,lineHeight:1.18,fontWeight:700,textAlign:"center",textShadow:"0 3px 10px #000",background:"#081623d9",padding:32,borderRadius:20}}>{p.segments[index]?.text}</div>
 {f<Math.round(fps*.7)&&<GraceCover title={p.title} subtitle={p.subtitle} scene={0} background={staticFile("grace-preview/"+p.cover)}/>}
 <Watermark/>
 </AbsoluteFill>
}
registerRoot(()=> <Composition id="GracePilot" component={Preview} width={1080} height={1920} fps={25} durationInFrames={50} defaultProps={defaults} calculateMetadata={({props})=>({durationInFrames:Math.ceil(props.segments.reduce((n,s)=>n+s.seconds,0)*25)})}/>);
