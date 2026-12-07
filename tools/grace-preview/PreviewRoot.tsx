import React from "react";
import {Composition,registerRoot,staticFile} from "remotion";
import {PortraitVideo} from "../../src/components/videos/PortraitVideo";
import {MusicVolumeEnum} from "../../src/types/shorts";
type Segment={text:string;file:string;seconds:number;video?:string};
type Props={kind:"morning"|"evening"|"quiz";title:string;subtitle:string;segments:Segment[];cover:string;image?:string};
const defaults:Props={kind:"morning",title:"Strength for Today",subtitle:"Morning prayer",segments:[{text:"Preview",file:"silence.wav",seconds:2}],cover:"morning.jpg"};
function Preview(p:Props){
 const scenes=p.segments.map(s=>{const words=s.text.split(/\s+/);return {captions:p.kind==="quiz"?[]:words.map((text,i)=>({text:" "+text,startMs:Math.round(i*s.seconds*1000/words.length),endMs:Math.round((i+1)*s.seconds*1000/words.length)})),audio:{url:staticFile("grace-preview/"+s.file),duration:s.seconds},video:s.video?staticFile("grace-preview/"+s.video):""}});
 const durationMs=p.segments.reduce((n,s)=>n+s.seconds,0)*1000;
 return <PortraitVideo scenes={scenes} music={{url:staticFile("grace-preview/silence.wav"),file:"silence.wav",start:0,end:1}} config={{durationMs,musicVolume:MusicVolumeEnum.muted,captionPosition:"bottom",captionBackgroundColor:"#152638",cover:p.kind==="quiz"?undefined:{title:p.title,subtitle:p.subtitle,scene:0,background:staticFile("grace-preview/"+p.cover)},quizCard:p.kind==="quiz"?{question:"Who interpreted Pharaoh's dreams?",choices:["Moses","Joseph","Daniel"],cta:"Comment A, B or C!",image:p.image?staticFile("grace-preview/"+p.image):undefined}:undefined}}/>;
}
registerRoot(()=> <Composition id="GracePilot" component={Preview} width={1080} height={1920} fps={25} durationInFrames={50} defaultProps={defaults} calculateMetadata={({props})=>({durationInFrames:Math.ceil(props.segments.reduce((n,s)=>n+s.seconds,0)*25)})}/>);
