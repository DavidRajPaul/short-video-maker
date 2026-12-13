// Brain teaser reliability fix (David, 13 Dec 2026: "Fix brain teaser posts").
// Cause found: the shared publisher's quiz check only knew 18 Bible book names, so quizzes from
// Joshua (Dec 2, Dec 3) and Ruth (Dec 10) were refused after their puzzle was reserved. Later
// puzzles from Esther, Nehemiah, Daniel and Ezekiel would fail the same way.
export const OLD_CHECK=String.raw`!/\b(?:Genesis|Exodus|Leviticus|Numbers|Deuteronomy|Matthew|Mark|Luke|John|Samuel|Judges|Jonah|Acts|Psalms|Proverbs|Romans|Kings|Revelation)\b/i.test(description)`;
export const BOOKS="Genesis|Exodus|Leviticus|Numbers|Deuteronomy|Joshua|Judges|Ruth|Samuel|Kings|Chronicles|Ezra|Nehemiah|Esther|Job|Psalms?|Proverbs|Ecclesiastes|Song of Solomon|Song of Songs|Isaiah|Jeremiah|Lamentations|Ezekiel|Daniel|Hosea|Joel|Amos|Obadiah|Jonah|Micah|Nahum|Habakkuk|Zephaniah|Haggai|Zechariah|Malachi|Matthew|Mark|Luke|John|Acts|Romans|Corinthians|Galatians|Ephesians|Philippians|Colossians|Thessalonians|Timothy|Titus|Philemon|Hebrews|James|Peter|Jude|Revelation";
// Same rule, all 66 books: the description must name a book followed by a chapter number.
export const NEW_CHECK=String.raw`!/\b(?:`+BOOKS+String.raw`)\s+\d{1,3}\b/i.test(description)`;
export const PUB_NODE="Normalize Publishing Input";
export const RETRY_NODES=[["Read Bible Puzzle History",3,5000],["Create PRIVATE Quiz Video — Railway",2,15000]];

export function patchPublisher(g){
  const w=structuredClone(g);
  const n=w.nodes.find(x=>x.name===PUB_NODE);
  if(!n||n.type!=="n8n-nodes-base.code")throw Error("Publisher check node missing");
  const code=String(n.parameters?.jsCode??"");
  if(code.includes(NEW_CHECK))throw Error("Publisher already patched");
  if(code.split(OLD_CHECK).length!==2)throw Error("Publisher check text not found exactly once");
  n.parameters.jsCode=code.replace(OLD_CHECK,NEW_CHECK);
  return w;
}
export function patchQuiz(g){
  const w=structuredClone(g);
  for(const [name,tries,wait] of RETRY_NODES){
    const n=w.nodes.find(x=>x.name===name);if(!n)throw Error("Missing quiz node "+name);
    if(!/googleSheets|httpRequest/.test(n.type))throw Error(name+" type changed");
    n.retryOnFail=true;n.maxTries=tries;n.waitBetweenTries=wait;
  }
  return w;
}
// Builds the caption exactly as "Choose Unused Verified Puzzle" does, for testing the check.
export function captionOf(p){const [, , , ,question,options,letter,answer,ref]=p;return ["🧠 BIBLE BRAIN TEASER!","",question,...options.map((s,i)=>String.fromCharCode(65+i)+". "+s),"","💬 Comment A, B, or C first!","👇 Then tap more for the answer.","","✨ ✨ ✨","⬇️ ⬇️ ⬇️","","✅ ANSWER: "+letter+". "+answer,"📖 "+ref,"","#BibleQuiz #GraceInAMinute"].join("\n");}
