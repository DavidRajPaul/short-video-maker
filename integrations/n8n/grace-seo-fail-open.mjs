// Staged metadata helper. Not installed in any live workflow.
export function optimizeGraceCaption(input) {
  // Pure, deterministic, optional enrichment of a caption that is already valid.
  const original = input?.caption;
  try {
    const {format, platform} = input;
    const limits = {instagram:2200, facebook:2200, youtube:5000};
    if (!Object.hasOwn(limits,platform) || typeof original!=="string" || !original.trim() || original.length>limits[platform]) return original;
    const plain=original.replace(/#[\p{L}\p{N}_]+/gu,"").toLowerCase();
    // Only select terms grounded in the original approved text. Never invent facts or change dates.
    const rules = {
      morning_prayer: [
        [/\bpeace\b/,"Morning prayer for peace"], [/\bstrength\b/,"Morning prayer for strength"],
        [/\bpatience\b/,"Morning prayer for patience"], [/\bgratitude\b|\bthankful\b/,"Morning prayer of gratitude"],
        [/\bfamily\b/,"Morning prayer for family"], [/\bprotection\b/,"Morning prayer for protection"]
      ],
      evening_verse: [
        [/\bobedience\b|god[’']s will/,"Bible verse about obedience"], [/\bpeace\b/,"Bible verse about peace"],
        [/\bfaith\b/,"Bible verse about faith"], [/\bhope\b/,"Bible verse about hope"],
        [/\bstrength\b/,"Bible verse about strength"], [/\bpatience\b/,"Bible verse about patience"]
      ],
      bible_quiz: [],
      christmas_countdown: [[/\bbirth of christ\b|\bbirth of jesus\b/,"Christmas countdown to the birth of Christ"]],
      christian_quote: [[/\bhope\b/,"Christian encouragement about hope"],[/\bfaith\b/,"Christian encouragement about faith"]],
      bible_story: [], christian_meditation: []
    };
    const defaults = {morning_prayer:"Morning prayer for today",evening_verse:"Bible verse of the day",bible_quiz:"Daily Bible quiz",christmas_countdown:"Christmas countdown",christian_quote:"Christian encouragement",bible_story:"Bible story",christian_meditation:"Christian meditation"};
    if (!Object.hasOwn(rules,format)) return original;
    const match=rules[format].find(([pattern])=>pattern.test(plain));
    const phrase=match?match[1]:defaults[format];
    if(plain.includes(phrase.toLowerCase()))return original;
    // Avoid adding a generic heading when the original already starts with an equivalent phrase.
    if(!match && plain.includes(defaults[format].toLowerCase()))return original;
    const prefix=platform==="youtube"?phrase+".\n\n":phrase+" —\n\n";
    const candidate=prefix+original;
    // Preserve the complete original including answer, verse, date, hashtag and licensing information.
    return candidate.length<=limits[platform]?candidate:original;
  } catch { return original; }
}
