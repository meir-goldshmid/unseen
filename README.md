# Unseen

English reading comprehension ("unseen") for grade 7, in Hebrew. Static site, no build.

Live: https://meir-goldshmid.github.io/unseen/

## Curriculum
Ministry of Education, English Curriculum 2020 for Junior High: grade 7 is Basic User II (CEFR A2), vocabulary Band I and Band II Core I. Written reception can-do statements covered by the units:

- Messages: personal letters, emails and posts on familiar subjects
- Stories: short narratives (setting, characters, plot, theme), dialogue and narrative
- Facts: main points of informational texts on concrete everyday topics
- People & Places: texts describing people, places, everyday life and culture
- Find It: specific information in practical, predictable texts (ads, menus, timetables)
- How To: instructions, regulations, recipes

Each unit has a basic, intermediate and advanced level, in line with the ACE-7 texts (about 60, 210 and 320 words). Questions mix locating information with higher-order skills (inference, cause and effect, fact or opinion, sequence, theme, purpose).

## Files
- `js/texts-*.js` the texts and questions. Format and writing rules: `tools/WRITING.md`.
- `npm run check` validates every text (evidence quotes, lengths, question shapes). Run it after any edit.
- `js/app.js` the app; `js/method.js` the method page; progress is kept in localStorage only.

Run locally: `npm start`, then open http://localhost:8080.
