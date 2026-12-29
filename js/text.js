// Shared by the app and tools/check.mjs.
export const UNITS = [
  { id: 'msg', file: 'texts-msg.js', en: 'Messages', he: 'הודעות ומכתבים' },
  { id: 'story', file: 'texts-story.js', en: 'Stories', he: 'סיפורים' },
  { id: 'info', file: 'texts-info.js', en: 'Facts', he: 'כתבות מידע' },
  { id: 'people', file: 'texts-people.js', en: 'People & Places', he: 'אנשים ומקומות' },
  { id: 'find', file: 'texts-find.js', en: 'Find It', he: 'מודעות ולוחות' },
  { id: 'how', file: 'texts-how.js', en: 'How To', he: 'הוראות ומתכונים' },
];

export const SKILLS = {
  locate: 'מציאת פרט', main: 'רעיון מרכזי', sequence: 'סדר אירועים', infer: 'הסקת מסקנות',
  vocab: 'מילים מההקשר', ref: 'למי זה מתייחס', cause: 'סיבה ותוצאה', fact: 'עובדה או דעה',
  compare: 'השוואה', character: 'דמויות', theme: 'המסר', purpose: 'מטרת הטקסט',
};

// A sentence ends at . ! or ? (and any closing quote) when a space and a capital letter, digit or quote follow.
const ABBR = /(?:^|\s)(?:Mr|Mrs|Ms|Dr|St|Mt|a\.m|p\.m|e\.g|i\.e|etc)\.["'”’)]*$/;
export function sentences(para) {
  const out = [];
  const re = /[.!?]+["'”’)]*\s+(?=["'“‘(]?[A-Z0-9])/g;
  let from = 0, m;
  while ((m = re.exec(para))) {
    const head = para.slice(from, m.index + m[0].trimEnd().length);
    if (ABBR.test(head)) continue;
    out.push(head.trim()); from = m.index + m[0].length;
  }
  const rest = para.slice(from).trim(); if (rest) out.push(rest);
  return out;
}

export const norm = s => String(s).toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
export const words = s => (String(s).trim().match(/\S+/g) || []).length;

// Open answers: every group needs one key, matched as a whole word (or phrase), allowing -s -es -d -ed -ing endings.
const SUF = ['', 's', 'es', 'd', 'ed', 'ing'];
export function openOk(answer, keys) {
  const ws = norm(answer).split(' ');
  const has = k => {
    const kw = norm(k).split(' ');
    for (let i = 0; i + kw.length <= ws.length; i++) {
      if (kw.every((w, j) => j < kw.length - 1 ? ws[i + j] === w : SUF.some(s => ws[i + j] === w + s))) return true;
    }
    return false;
  };
  return keys.every(g => g.some(has));
}
