// Pure patch: adds the paper-cut card fields to the quiz picker's render request. Touches nothing else.
export const OLD_CARD='quizCard:{question,choices:options,hook:"A little Bible trick question!",cta:"Comment A, B or C!"}';
export const NEW_CARD='quizCard:{question,choices:options,hook:"A little Bible trick question!",cta:"Comment A, B or C!",design:"paper",number:BANK.indexOf(p)+1,testament:cardTestament,difficulty:cardDifficulty,sceneKey:id}';
export const OLD_RETURN='\nreturn [{json:{puzzleId:id,';
export const CARD_LINES='\n// Christmas paper-cut quiz card fields (theme follows the month in the renderer).\nconst cardTestament=/^([123]\\s*)?(Matthew|Mark|Luke|John|Acts|Romans|Corinthians|Galatians|Ephesians|Philippians|Colossians|Thessalonians|Timothy|Titus|Philemon|Hebrews|James|Peter|Jude|Revelation)\\b/i.test(String(ref??"").trim())?"new":"old";\nconst cardDifficulty=({"david-jonathan-friend":"easy","solomon-asks-wisdom":"easy","esther-queen-persia":"easy","daniel-lions-den":"easy","three-men-fiery-furnace":"easy","gabriel-mary-message":"easy","shepherds-birth-announcement":"easy","wise-men-gifts":"easy","jesus-temptation-forty":"easy","matthew-tax-collector":"easy","five-loaves-two-fish":"easy","jesus-asleep-boat":"easy","judas-thirty-silver":"easy","peter-three-denials":"easy","thomas-resurrection-doubt":"easy","elijah-mount-carmel":"hard","naaman-seven-washes":"hard","belshazzar-writing-wall":"hard","simeon-baby-jesus":"hard","nain-widows-son":"hard","malchus-cut-ear":"hard","lydia-purple-cloth":"hard","eutychus-window-fall":"hard"})[id]||"medium";';
const count=(s,x)=>s.split(x).length-1;
export function patchCode(code){
 if(code.includes('design:"paper"'))throw Error('already patched');
 if(count(code,OLD_CARD)!==1||count(code,OLD_RETURN)!==1)throw Error('picker code changed; refusing to patch');
 return code.replace(OLD_RETURN,CARD_LINES+OLD_RETURN).replace(OLD_CARD,NEW_CARD);
}
export function candidate(graph){
 const nodes=structuredClone(graph.nodes);let hit=0;
 for(const n of nodes)if(n.name==='Choose Unused Verified Puzzle'){n.parameters.jsCode=patchCode(n.parameters.jsCode);hit++;}
 if(hit!==1)throw Error('picker node not found once');
 return {nodes,connections:structuredClone(graph.connections)};
}
