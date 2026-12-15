import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
export const config=JSON.parse(readFileSync(new URL('./miracles-series.json',import.meta.url),'utf8'));
function day(date){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date))throw Error('Expected YYYY-MM-DD');
 const t=Date.parse(date+'T00:00:00Z');
 if(!Number.isFinite(t)||new Date(t).toISOString().slice(0,10)!==date)throw Error('Invalid date');
 return t/86400000;
}
export function preview(date,ledger={},settings=config){
 if(settings.mode!=='preview'||settings.publishEnabled!==false)throw Error('Live mode unsupported');
 const offset=day(date)-day(settings.schedule.anchorDate);
 if(offset<0||offset%settings.schedule.intervalDays!==0)return {status:'not-due',date};
 const episode=settings.episodes.find(e=>ledger[e.id]?.status!=='published');
 if(!episode)return {status:'hold',reason:'No reviewed episode available',date};
 if(ledger[episode.id]&&['claimed','publishing','ambiguous'].includes(ledger[episode.id].status))return {status:'hold',reason:'Existing run requires reconciliation',date};
 if(episode.slides.length!==7||settings.format.width!==1080||settings.format.height!==1350)throw Error('Unexpected format');
 const prompts=episode.slides.map((s,i)=>{
 if(s.index!==i+1||!s.heading||!s.body||!s.reference||!s.scene||s.heading.split(/\s+/).length>8||s.body.split(/\s+/).length>30)throw Error('Invalid slide '+(i+1));
 return {...s,prompt:settings.artDirection+' Scene: '+s.scene,filename:String(i+1).padStart(2,'0')+'.jpg'};
 });
 if(!episode.caption||!episode.scripture||!episode.next)throw Error('Incomplete episode');
 return {status:'preview',publishEnabled:false,date,episodeId:episode.id,caption:episode.caption,next:episode.next,format:settings.format,slides:prompts};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 console.log(JSON.stringify(preview(process.argv[2]??new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())),null,2));
}
