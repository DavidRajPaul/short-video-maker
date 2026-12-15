import assert from 'node:assert/strict';
import {optimizeGraceCaption} from './grace-seo-fail-open.mjs';
export const quizNodes={youtube:'Prepare youtube Public Quiz Input',facebook:'Prepare facebook Public Quiz Input',instagram:'Prepare instagram Public Quiz Input'};
export const modes={youtube:'publishYouTube',facebook:'publishFacebook',instagram:'publishInstagram'};
export function enrich(items,platform){
 try{
 if(!Array.isArray(items))return items;
 return items.map(item=>{
 const p=item?.json?.publisherInput;
 if(p?.contentType!=='bible_quiz'||p.mode!==modes[platform]||typeof p.description!=='string')return item;
 const description=optimizeGraceCaption({format:'bible_quiz',platform,caption:p.description});
 if(typeof description!=='string'||description===p.description||!description.endsWith(p.description))return item;
 return {...item,json:{...item.json,publisherInput:{...p,description}}};
 });
 }catch{return items;}
}
export function wrap(original,platform){
 assert.equal(typeof original,'string');assert.ok(Object.hasOwn(quizNodes,platform));assert.ok(!original.includes('GRACE_SEO_CANARY_V1'));
 // Original node runs as-is; only its returned metadata is optionally enriched.
 return '/* GRACE_SEO_CANARY_V1 */\nconst __graceOriginal = await (async()=>{\n'+original+'\n})();\ntry {\n'+optimizeGraceCaption.toString()+'\nconst modes='+JSON.stringify(modes)+';\n'+enrich.toString()+'\nreturn enrich(__graceOriginal,'+JSON.stringify(platform)+');\n}catch{return __graceOriginal;}';
}
export function candidate(graph){
 const copy=structuredClone(graph);
 for(const [platform,name] of Object.entries(quizNodes)){
 const n=copy.nodes.filter(n=>n.name===name);assert.equal(n.length,1);assert.equal(n[0].type,'n8n-nodes-base.code');assert.ok(!n[0].disabled);assert.ok(!n[0].parameters.mode||n[0].parameters.mode==='runOnceForAllItems');
 const next=copy.connections[name]?.main?.flat()??[];assert.equal(next.length,1);assert.equal(next[0].node,'Publish Quiz to '+platform);
 n[0].parameters.jsCode=wrap(n[0].parameters.jsCode,platform);
 new ((async()=>{}).constructor)('$input','$json','$',n[0].parameters.jsCode);
 }
 const changed=copy.nodes.filter((n,i)=>JSON.stringify(n)!==JSON.stringify(graph.nodes[i])).map(n=>n.name);
 assert.deepEqual(changed.sort(),Object.values(quizNodes).sort());assert.deepEqual(copy.connections,graph.connections);
 return copy;
}
