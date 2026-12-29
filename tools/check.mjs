// Validates every text file: run `npm run check` after any edit in js/texts-*.js.
import { UNITS, SKILLS, sentences, norm, words, openOk } from '../js/text.js';
import { existsSync } from 'node:fs';

const only = process.argv[2];
let bad = 0, total = 0;
const err = (id, m) => { bad++; console.log(`✗ ${id}: ${m}`); };
const ids = new Set();
const LEN = { 1: [60, 150], 2: [150, 260], 3: [250, 370] };

for (const u of UNITS) {
  if (only && u.id !== only) continue;
  const path = new URL(`../js/${u.file}`, import.meta.url);
  if (!existsSync(path)) { console.log(`- ${u.file} missing`); continue; }
  const list = (await import(path)).default;
  const lv = list.map(t => t.level).join('');
  console.log(`${u.id}: ${list.length} texts, levels ${lv}`);
  for (const t of list) {
    const id = t.id || '?';
    total++;
    if (ids.has(id)) err(id, 'duplicate id'); ids.add(id);
    if (t.unit !== u.id) err(id, `unit should be ${u.id}`);
    for (const k of ['title', 'kind']) if (!t[k]) err(id, `missing ${k}`);
    if (![1, 2, 3].includes(t.level)) err(id, 'level must be 1, 2 or 3');
    if (!Array.isArray(t.paras) || !t.paras.length) { err(id, 'no paras'); continue; }
    const full = t.paras.join('\n');
    const n = words(full), [lo, hi] = LEN[t.level] || [0, 1e9];
    if (n < lo || n > hi) err(id, `${n} words, level ${t.level} wants ${lo}-${hi}`);
    if (/—|–/.test(full + JSON.stringify(t.qs) + JSON.stringify(t.gloss))) err(id, 'em/en dash found');
    const sents = t.paras.flatMap(sentences);
    const g = t.gloss || {};
    if (Object.keys(g).length < 6) err(id, 'gloss needs at least 6 entries');
    for (const w of Object.keys(g)) {
      if (w !== w.toLowerCase()) err(id, `gloss key not lowercase: ${w}`);
      const re = new RegExp(`(^|[^a-z])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^a-z])`, 'i');
      if (!re.test(full)) err(id, `gloss word not in text: ${w}`);
      if (!/[\u0590-\u05FF]/.test(g[w])) err(id, `gloss not Hebrew: ${w}`);
    }
    const qs = t.qs || [];
    const want = { 1: [5, 6], 2: [6, 8], 3: [8, 10] }[t.level] || [1, 99];
    if (qs.length < want[0] || qs.length > want[1]) err(id, `${qs.length} questions, want ${want.join('-')}`);
    const inOne = ev => sents.filter(s => s.includes(ev)).length;
    qs.forEach((q, i) => {
      const at = `${id} q${i + 1}`;
      if (!SKILLS[q.skill]) err(at, `unknown skill ${q.skill}`);
      if (!q.q) err(at, 'missing q');
      if (!q.he || !/[\u0590-\u05FF]/.test(q.he)) err(at, 'missing Hebrew explanation he');
      const needEv = ['mc', 'tf', 'find'].includes(q.t);
      if (needEv) {
        if (!q.ev) err(at, 'missing ev');
        else if (!full.includes(q.ev)) err(at, `ev not found verbatim: "${q.ev}"`);
        else if (!inOne(q.ev)) err(at, `ev crosses a sentence break: "${q.ev}"`);
        else if (q.t === 'find' && inOne(q.ev) !== 1) err(at, 'find ev must match exactly one sentence');
      }
      switch (q.t) {
        case 'mc':
          if (!Array.isArray(q.o) || q.o.length < 3 || q.o.length > 4) err(at, 'mc needs 3-4 options');
          if (!Number.isInteger(q.a) || q.a < 0 || q.a >= (q.o || []).length) err(at, 'mc a out of range');
          if (new Set((q.o || []).map(norm)).size !== (q.o || []).length) err(at, 'duplicate options');
          break;
        case 'tf': if (typeof q.a !== 'boolean') err(at, 'tf a must be boolean'); break;
        case 'find': break;
        case 'word': {
          const p = t.paras[q.p - 1];
          if (!p) { err(at, `paragraph ${q.p} missing`); break; }
          if (!Array.isArray(q.a) || !q.a.length) { err(at, 'word a must be array'); break; }
          if (!norm(p).split(' ').includes(norm(q.a[0]))) err(at, `"${q.a[0]}" not a word in paragraph ${q.p}`);
          break;
        }
        case 'fill':
          if (!/_{3,}/.test(q.q)) err(at, 'fill q needs ____');
          if (!Array.isArray(q.a) || !q.a.length) err(at, 'fill a must be array');
          break;
        case 'order':
          if (!Array.isArray(q.items) || q.items.length < 4 || q.items.length > 5) err(at, 'order needs 4-5 items');
          break;
        case 'open':
          if (!q.model) err(at, 'open needs model');
          if (!Array.isArray(q.keys) || !q.keys.every(k => Array.isArray(k) && k.length)) err(at, 'open keys must be array of arrays');
          else for (const k of q.keys) for (const w of k) if (w !== w.toLowerCase()) err(at, `key not lowercase: ${w}`);
          else if (!openOk(q.model, q.keys)) err(at, 'model answer fails its own keys');
          break;
        default: err(at, `unknown type ${q.t}`);
      }
    });
    const types = new Set(qs.map(q => q.t));
    if (!types.has('tf')) err(id, 'needs at least one tf');
    const hots = qs.filter(q => ['infer', 'cause', 'theme', 'purpose', 'compare', 'fact', 'character'].includes(q.skill)).length;
    if (hots < (t.level === 1 ? 1 : 2)) err(id, `only ${hots} higher-order questions`);
  }
}
console.log(bad ? `\n${bad} problem(s) in ${total} texts` : `\nOK: ${total} texts`);
process.exit(bad ? 1 : 0);
