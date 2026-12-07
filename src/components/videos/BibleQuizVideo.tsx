import React from "react";
import { AbsoluteFill, Audio, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import type { z } from "zod";
import type { shortVideoSchema } from "../utils";
import { calculateVolume } from "../utils";


/** December-only background. All motion is derived from the Remotion frame. */
const ChristmasQuizBackground: React.FC<{t: number}> = ({ t }) => (
  <AbsoluteFill style={{background:"linear-gradient(155deg,#f04442 0%,#c81c39 42%,#8b1230 100%)"}}>
    <AbsoluteFill style={{background:"radial-gradient(ellipse at 50% 5%,#ffba7866 0%,transparent 48%)"}} />
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position:"absolute",inset:0}}>
      {/* Warm garland and gently twinkling bulbs. */}
      <path d="M-20 32 Q270 195 540 54 Q810 195 1100 32" fill="none" stroke="#154e3c" strokeWidth="21" strokeLinecap="round"/>
      {Array.from({length:19},(_,i)=>{
        const x=i*60, y=52+107*Math.sin(Math.PI*(x%540)/540);
        const glow=.72+.28*Math.sin(t*2.1+i*1.7);
        return <g key={i} opacity={glow}>
          <circle cx={x} cy={y+16} r="23" fill="#ffcb68" opacity=".17"/>
          <rect x={x-5} y={y-3} width="10" height="11" rx="3" fill="#1c513e"/>
          <circle cx={x} cy={y+14} r="9" fill={i%3===0?"#fff8d8":i%3===1?"#ffce61":"#ff957c"}/>
        </g>;
      })}
      {/* Subtle, continuous snow; no random or external assets. */}
      {Array.from({length:48},(_,i)=>{
        const x=((i*173+47)%1080)+Math.sin(t*.72+i)*14;
        const y=((i*317+73+t*(23+(i%5)*7))%1980)-30;
        return <circle key={"snow"+i} cx={x} cy={y} r={2+i%5} fill="#fff8e7" opacity={.24+(i%4)*.11}/>;
      })}
      {/* Small animated hanging baubles, kept outside the quiz card. */}
      {[{x:95,y:323,c:"#f9c65d"},{x:980,y:315,c:"#fce8b8"}].map((o,i)=><g key={i} transform={`rotate(${Math.sin(t*1.4+i)*4} ${o.x} 90)`}>
        <path d={`M${o.x} 90 V${o.y-36}`} stroke="#ffe6a3" strokeWidth="3" opacity=".7"/>
        <rect x={o.x-12} y={o.y-42} width="24" height="15" rx="4" fill="#ffe4a0"/>
        <circle cx={o.x} cy={o.y} r="34" fill={o.c}/>
        <path d={`M${o.x-29} ${o.y} Q${o.x} ${o.y+20} ${o.x+29} ${o.y}`} stroke="#a82138" strokeWidth="5" fill="none" opacity=".65"/>
        <circle cx={o.x-11} cy={o.y-12} r="7" fill="#fff9e5" opacity=".8"/>
      </g>)}
      {/* Snowy foreground, with the tree and gifts framed in the existing footer space. */}
      <path d="M0 1722 Q230 1665 540 1748 T1080 1702 V1920 H0Z" fill="#f8c9c7"/>
      <path d="M0 1800 Q300 1728 580 1804 T1080 1778 V1920 H0Z" fill="#fff4ec"/>
      <g transform={`translate(84 1540) rotate(${Math.sin(t*.9)*1.3} 108 205)`}>
        <rect x="96" y="175" width="25" height="52" rx="5" fill="#794237"/>
        <path d="M108 16 L36 117 H70 L12 193 H204 L146 117 H181Z" fill="#145b43"/>
        <path d="M108 16 L36 117 H70 L12 193 H108Z" fill="#25815b"/>
        <path d="M25 174 Q108 196 191 174 M53 106 Q108 126 163 106" stroke="#f6cf72" strokeWidth="5" fill="none" opacity=".8"/>
        {[[108,53],[76,103],[141,118],[51,160],[116,157],[167,170]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="7" fill={i%2?"#ffdf75":"#ff9691"} opacity={.73+.27*Math.sin(t*2+i)}/>)}
        <path d="M108 0 L115 13 L130 15 L119 26 L122 41 L108 34 L94 41 L97 26 L86 15 L101 13Z" fill="#ffe78d" opacity={.86+.14*Math.sin(t*2)}/>
      </g>
      {[{x:710,y:1674,w:95,h:76,c:"#1f7757",r:"#ffd97f"},{x:820,y:1646,w:120,h:104,c:"#f5bd64",r:"#bd2440"},{x:950,y:1690,w:75,h:60,c:"#ba2443",r:"#fff1bf"}].map((g,i)=><g key={i} transform={`translate(${g.x} ${g.y+Math.sin(t*1.6+i)*3})`}>
        <rect width={g.w} height={g.h} rx="7" fill={g.c}/>
        <rect x={g.w*.44} width={g.w*.13} height={g.h} fill={g.r}/>
        <rect x="-4" y="-5" width={g.w+8} height="17" rx="4" fill={g.c} stroke={g.r} strokeWidth="2"/>
        <path d={`M${g.w/2} -5 C${g.w*.1} -40,${g.w*.1} 0,${g.w/2} -5 C${g.w*.9} -40,${g.w*.9} 0,${g.w/2} -5`} fill="none" stroke={g.r} strokeWidth="7" strokeLinecap="round"/>
      </g>)}
    </svg>
    {/* Dark lower edge preserves the existing white footer text over the snowy scene. */}
    <div style={{position:"absolute",left:0,right:0,bottom:0,height:230,background:"linear-gradient(transparent,#8b1230d9 60%,#8b1230)"}} />
  </AbsoluteFill>
);

// Original vector scenery: no external image requests and no answer-specific portraits.
function QuizContextArt({question,t}:{question:string;t:number}) {
 const q=question.toLowerCase();
 // Only illustrate contextual scenery, never a name, number, location choice or correct option.
 const theme=/ark|boat|fish|sea|river|water/.test(q)?"water":/tree|garden|field|shepherd|stone/.test(q)?"land":/king|pharaoh|palace|dream/.test(q)?"palace":null;
 if(!theme)return null;
 return <svg aria-hidden="true" viewBox="0 0 560 130" style={{width:"100%",height:125,marginTop:12,flexShrink:0,overflow:"hidden",borderRadius:22}}>
 <rect width="560" height="130" rx="20" fill={theme==="water"?"#154b69":theme==="land"?"#315b50":"#503b55"}/>
 <circle cx="450" cy="29" r="20" fill="#ffe3a0" opacity=".85"/>
 {theme==="water"?[0,1,2].map(i=><path key={i} d={`M-40 ${65+i*22} Q35 ${48+i*22} 110 ${65+i*22} T260 ${65+i*22} T410 ${65+i*22} T560 ${65+i*22} T710 ${65+i*22}`} transform={`translate(${Math.sin(t*1.5+i)*15} 0)`} stroke={["#82c9d7","#5a9eaf","#29788c"][i]} strokeWidth="12" fill="none"/>):theme==="land"?<><path d="M0 100 L130 30 275 105 395 40 560 100 V130 H0Z" fill="#709273"/><path d="M0 110 Q140 70 280 110 T560 108 V130 H0Z" fill="#b6a66b"/></>:<>{[80,210,340,470].map(x=><g key={x}><rect x={x} y="16" width="22" height="98" rx="5" fill="#d2aa7c"/><rect x={x-10} y="14" width="42" height="10" rx="3" fill="#e7c69a"/></g>)}<path d="M0 112 H560 V130 H0Z" fill="#c09a73"/></>}
 </svg>
}

/**
 * Dedicated Bible-quiz presentation. Unlike the devotional renderer, no timed
 * Whisper captions are drawn. The full question and all three choices remain
 * visible together from the first frame until the very last frame.
 * Pure frame-driven animation makes visual output deterministic and asset-free.
 */
export const BibleQuizVideo: React.FC<z.infer<typeof shortVideoSchema>> = ({ scenes, music, config }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const quiz = config.quizCard!;
  const [volume, muted] = calculateVolume(config.musicVolume);
  const t = frame / fps;
  const questionFont = quiz.question.length > 94 ? 50 : quiz.question.length > 66 ? 58 : 68;
  const optionFont = Math.min(62, quiz.choices.some(o=>o.length>19) ? 47 : 59);
  const bar = Math.min(1, frame / Math.max(1, durationInFrames - 1)) * 100;
  const bob = Math.sin(t * 2.7) * 15;
  const tilt = Math.sin(t * 2.3) * 2.4;
  const font = "Arial, Helvetica, sans-serif";
  // The daily 4 PM IST render uses the festive scene throughout December, then restores the ark.
  const isChristmasMonth = new Date(Date.now() + 330 * 60 * 1000).getUTCMonth() === 11;
  return (
    <AbsoluteFill style={{overflow:"hidden",background:"#79d7ff",fontFamily:font}}>
      {/* Continuous playful storybook animation, never stock footage. */}
      {isChristmasMonth ? <ChristmasQuizBackground t={t}/> : <>
      <AbsoluteFill style={{background:"linear-gradient(180deg,#4aa9f4 0%,#8be8e7 61%,#ffe1aa 100%)"}} />
      <div style={{position:"absolute",left:760,top:160,width:220,height:220,borderRadius:"50%",background:"#ffe97b",boxShadow:"0 0 0 22px #ffe97b40,0 0 80px #fff1a0"}} />
      {Array.from({length:8},(_,i)=><div key={"ray"+i} style={{position:"absolute",left:864,top:270,width:250,height:8,background:"#fff5a18a",borderRadius:10,transformOrigin:"0 50%",transform:`rotate(${i*45+t*5}deg)`}} />)}
      {[{x:35,y:300,s:1},{x:685,y:470,s:.85},{x:240,y:740,s:.65}].map((c,i)=>
        <div key={i} style={{position:"absolute",left:c.x+Math.sin(t*.45+i)*45,top:c.y,transform:`scale(${c.s})`,opacity:.95}}>
          <div style={{position:"absolute",left:0,top:25,width:210,height:76,borderRadius:80,background:"#fff"}} />
          <div style={{position:"absolute",left:44,top:-6,width:120,height:112,borderRadius:"50%",background:"#fff"}} />
          <div style={{position:"absolute",left:128,top:5,width:130,height:98,borderRadius:"50%",background:"#fff"}} />
        </div>)}
      <div style={{position:"absolute",left:780+Math.sin(t*.9)*60,top:590,fontSize:92,opacity:.88,transform:`rotate(${Math.sin(t*2)*10}deg)`}}>v</div>
      {/* Gently animated sea behind the ark. */}
      {[0,1,2].map((i)=><div key={i} style={{position:"absolute",left:-80,top:1530+i*118,width:1320,height:310,background:["#238cd1","#1977bf","#1160ab"][i],borderRadius:"50% 50% 0 0",transform:`translateX(${Math.sin(t*.8+i)*70}px) translateY(${Math.sin(t*1.4+i)*14}px)`}} />)}
      {/* Little floating ark with two peekaboo animals; it rocks continuously. */}
      <div style={{position:"absolute",left:310,top:1515+bob,width:830,height:360,transform:`scale(.43) rotate(${tilt}deg)`,transformOrigin:"top left"}}>
        <div style={{position:"absolute",left:250,top:50,width:340,height:185,background:"#c98b4f",border:"12px solid #874c27",borderRadius:28}} />
        <div style={{position:"absolute",left:213,top:14,width:415,height:52,background:"#ad6235",clipPath:"polygon(50% 0,100% 100%,0 100%)"}}/>
        {[320,460].map((x,i)=><div key={x} style={{position:"absolute",left:x,top:90,width:92,height:102,borderRadius:45,background:i===0?"#eec282":"#b9cad7",border:"7px solid #765a44"}}>
          {[19,54].map(ex=><div key={ex} style={{position:"absolute",left:ex,top:32,width:11,height:17,borderRadius:10,background:"#263746"}} />)}
          <div style={{position:"absolute",left:27,top:68,width:33,height:8,borderRadius:20,background:"#785b43"}}/>
        </div>)}
        <div style={{position:"absolute",left:76,top:212,width:692,height:138,background:"#a75b32",clipPath:"polygon(0 0,100% 0,86% 100%,14% 100%)",borderTop:"19px solid #f2b866"}} />
        {[257,297].map(y=><div key={y} style={{position:"absolute",left:186,top:y,width:470,height:11,background:"#efb96d",borderRadius:12}} />)}
      </div>
      </>}
      <div style={{position:"absolute",left:0,right:0,top:180,height:88,display:"flex",alignItems:"center",justifyContent:"center"}}>
        <span style={{background:"#163e69",color:"#fff",padding:"19px 58px",borderRadius:70,fontSize:39,fontWeight:900,letterSpacing:3,boxShadow:"0 10px 26px #1a517d60"}}>GRACE IN A MINUTE</span>
      </div>
      <div style={{position:"absolute",left:64,right:64,top:445,bottom:340,background:"#103757F5",border:"7px solid #ffd26b",borderRadius:48,padding:"45px 46px",color:"#fff",boxShadow:"0 25px 80px #032b518a",display:"flex",flexDirection:"column",justifyContent:"center",opacity:1}}>
          <div style={{fontSize:44,color:"#ffe17a",fontWeight:950,textAlign:"center",letterSpacing:2}}>BIBLE BRAIN TEASER</div>
          <QuizContextArt question={quiz.question} t={t}/>
          <div style={{fontSize:questionFont,fontWeight:900,textAlign:"center",lineHeight:1.15,margin:"26px 0 28px",overflowWrap:"break-word"}}>{quiz.question}</div>
          <div style={{display:"flex",flexDirection:"column",gap:22}}>
            {quiz.choices.map((choice,i)=><div key={i} style={{background:["#fff6d7","#eef7ff","#faeeff"][i],color:"#12385c",minHeight:100,display:"flex",alignItems:"center",justifyContent:"center",textAlign:"center",borderRadius:28,padding:"13px 28px",fontSize:optionFont,fontWeight:900,boxShadow:"0 7px 0 #092842",overflowWrap:"anywhere"}}>{String.fromCharCode(65+i)}. {choice}</div>)}
          </div>
          <div style={{marginTop:34,textAlign:"center",color:"#ffe17a",fontSize:41,fontWeight:800}}>{quiz.cta ?? "Comment A, B or C! 👇"}</div>
          <div style={{marginTop:22,textAlign:"center",fontSize:30,color:"#e6edf5"}}>Answer in the description</div>
        </div>
      <div style={{position:"absolute",left:65,right:65,bottom:170,display:"flex",justifyContent:"space-between",alignItems:"center",color:"#fff",fontWeight:900,fontSize:30,textShadow:"0 3px 9px #12385c"}}>
        <span>FUN BIBLE QUIZ</span><span>YOUR TURN!</span>
      </div>
      <div style={{position:"absolute",left:70,right:70,bottom:132,height:13,borderRadius:20,background:"#ffffff7a",overflow:"hidden"}}>
        <div style={{height:"100%",width:bar+"%",background:"#ffdf6c"}} />
      </div>
      {/* Narration is timed independently of the persistent text card. */}
      {scenes.map((scene,i)=>{
        const start=Math.round(scenes.slice(0,i).reduce((n,s)=>n+s.audio.duration,0)*fps);
        return <Sequence key={i} from={start} durationInFrames={Math.max(1,Math.round(scene.audio.duration*fps))}><Audio src={scene.audio.url}/></Sequence>;
      })}
      <Audio loop src={music.url} startFrom={music.start*fps} endAt={music.end*fps} volume={volume*.45} muted={muted}/>
    </AbsoluteFill>
  );
};
