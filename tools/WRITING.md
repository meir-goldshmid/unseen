# How texts are written

Grade 7 English unseen, Israel. Curriculum: English Curriculum 2020, Basic User II (CEFR A2), vocabulary Band I plus Band II Core I. Ministry ACE-7 texts at the start of grade 7 run 62 (basic), 214 (intermediate) and 319 (advanced) words.

## File format
`js/texts-<unit>.js`: `export default [ {...}, ... ];`

```js
{
  id: 'msg-1', unit: 'msg', level: 1,          // level 1: 60-150 words, 2: 150-260, 3: 250-370
  title: 'A New Neighbour', kind: 'Email',      // kind: Email, Chat, Blog post, Story, Article, Biography, Ad, Menu, Timetable, Recipe, Rules, Guide...
  paras: ['...', '...'],                        // paragraphs; questions say "paragraph 2". A practical text may use one line per item.
  gloss: { 'neighbour': 'שכן', 'move in': 'לעבור לגור' },  // 8-15 harder words, keys lowercase, as they appear in the text; Hebrew value
  qs: [ ... ],
}
```

## Question types
Every question has `skill` and `he` (one short Hebrew line that says why the answer is right, pointing at the text; impersonal, no "you", no praise).
skill is one of: locate, main, sequence, infer, vocab, ref, cause, fact, compare, character, theme, purpose.

- `{ t: 'mc', q, o: [3-4 options], a: index, ev, skill, he }` multiple choice
- `{ t: 'tf', q: 'statement', a: true|false, ev, skill, he }` true/false; the student then taps the sentence that proves it
- `{ t: 'find', q: 'Copy the sentence that shows ...', ev, skill, he }` the student taps the sentence
- `{ t: 'word', q: 'Find a word in paragraph 2 that means "very big".', p: 2, a: ['huge'], skill: 'vocab', he }` one word that appears in that paragraph
- `{ t: 'fill', q: 'Complete: Dana went to the shop to buy ____.', a: ['milk', 'some milk'], skill, he }` short answer, accepted forms
- `{ t: 'order', q: 'Put the events in the correct order.', items: [4-5 events in the CORRECT order], skill: 'sequence', he }`
- `{ t: 'open', q, keys: [['because', 'since'], ['rain', 'rainy']], model: 'Because it was raining.', skill, he }` open answer; every inner list is a group of alternatives and the answer must contain one word from each group. Keep to 1-2 groups of lowercase key words that any correct answer would contain.
- `ev` is copied EXACTLY (character for character) from the text and sits inside one sentence. For `find` it must match exactly one sentence.
- Reference questions ("In paragraph 3, the word 'they' refers to ...") are `mc` with skill `ref`.

## Rules
- Original texts. Never copy textbook or exam texts. Facts in informational texts must be true and checkable.
- Topics a 12-13 year old cares about; Israeli and international settings, names mixed (Noa, Maya, Daniel, Yoni, Ella, Omer, Sara, Leo...).
- A2 English: mostly Band I/II words, past simple, present perfect, will/going to, comparatives, can/must/should, simple relative clauses. Level 3 may have longer sentences and a few new words that the gloss covers.
- Per text: level 1 has 5-6 questions, level 2 has 6-8, level 3 has 8-10. Each text has at least one `tf`, and at least 1 (level 1) or 2 (levels 2-3) higher-order questions (infer, cause, theme, purpose, compare, fact, character). Mix types; questions follow the order of the text.
- Wrong mc options must be plausible but clearly wrong by the text.
- No em or en dashes anywhere. Avoid "a.m./p.m." at the end of a sentence; write "8:00" or "in the morning".
- Hebrew in `he` and gloss: plain, impersonal (e.g. "בפסקה 2 כתוב ש...", "המילה they מחליפה את..."), no "את/ה", no emoji, no exclamation marks.
- Run `node tools/check.mjs <unit>` until it prints OK.
