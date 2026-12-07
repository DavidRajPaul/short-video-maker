import { AbsoluteFill, Img, staticFile } from "remotion";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as loadCinzel } from "@remotion/google-fonts/Cinzel";
const {fontFamily:playfair}=loadPlayfair();
const {fontFamily:cinzel}=loadCinzel();

export type Cover = { title: string; scene: number; background?: string; subtitle?: string };
export function GraceCover({ title, scene, background, subtitle }: Cover) {
  // Stable per-title variation. Avoid network fonts and retain text over full-bleed imagery.
  const seed=Array.from(title).reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,0);
  const accents=["#f7ca77","#b7e0df","#ffe4ba","#d5dbfb","#ffd1b5","#bce5c4"];
  const accent=accents[seed%accents.length];
  const top=seed%3===0;
  const center=seed%3===1;
  const serif=seed%2===0;
  return <AbsoluteFill style={{background:"#111"}}>
    <Img src={background??staticFile(`grace/scene-${scene}.jpg`)} style={{width:"100%",height:"100%",objectFit:"cover"}}/>
    <AbsoluteFill style={{background:top?"linear-gradient(180deg,rgba(8,13,22,.9),rgba(8,13,22,.55) 35%,transparent 73%)":"linear-gradient(0deg,rgba(8,13,22,.94),rgba(8,13,22,.52) 45%,transparent 85%)"}}/>
    <div style={{position:"absolute",left:"9%",right:"13%",...(top?{top:"23%"}:{bottom:"29%"}),textAlign:center?"center":"left",color:"#fff9ee",fontSize:title.length>45?74:title.length>32?90:112,lineHeight:1.02,fontWeight:800,fontFamily:serif?playfair:cinzel,letterSpacing:serif?-1:-2,textShadow:"0 4px 24px #080d16,0 2px 5px #080d16",overflowWrap:"break-word"}}>
      {subtitle&&<div style={{fontSize:32,color:accent,fontFamily:"Arial,sans-serif",fontWeight:700,marginBottom:24,letterSpacing:3,textTransform:"uppercase"}}>{subtitle}</div>}
      <div>{title}</div>
      <div style={{height:5,width:84,background:accent,marginTop:32,marginLeft:center?"auto":0,marginRight:center?"auto":0,borderRadius:4}}/>
    </div>
  </AbsoluteFill>
}
