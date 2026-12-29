import { UNITS, SKILLS, sentences, norm, words, openOk } from './text.js';
import { st, save, record } from './store.js';
import { METHOD, QWORDS, LINKS } from './method.js';

const app = document.getElementById('app');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LEVEL = { 1: 'קל', 2: 'בינוני', 3: 'מתקדם' };
const ALL = [];
const byId = {};

// ---------- data ----------
async function load() {
  await Promise.all(UNITS.map(async u => {
    try { u.texts = (await import(`./${u.file}`)).default; } catch { u.texts = []; }
  }));
  for (const u of UNITS) for (const t of u.texts) { t.u = u; ALL.push(t); byId[t.id] = t; }
}

// ---------- shell ----------
const SUN = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1" stroke="currentColor" stroke-width="2"/></svg>';
const MOON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>';
function theme() {
  const dark = st.dark ?? matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name=theme-color]').content = dark ? '#101014' : '#fffdf5';
  return dark;
}
function bar(cur) {
  const dark = document.documentElement.dataset.theme === 'dark';
  const a = (h, l) => `<a href="${h}"${cur === h ? ' aria-current="page"' : ''}>${l}</a>`;
  return `<header class="bar"><a class="logo" href="#/" lang="en">Unseen</a><nav>${a('#/', 'טקסטים')}${a('#/me', 'התקדמות')}${a('#/how', 'שיטה')}
    <button class="th" id="th" aria-label="${dark ? 'מצב בהיר' : 'מצב כהה'}">${dark ? SUN : MOON}</button></nav></header>`;
}
function wire() {
  const b = document.getElementById('th');
  if (b) b.onclick = () => {
    st.dark = document.documentElement.dataset.theme !== 'dark'; save();
    const d = theme();
    b.innerHTML = d ? SUN : MOON; b.setAttribute('aria-label', d ? 'מצב בהיר' : 'מצב כהה');
  };
}

// ---------- home ----------
const nextText = () => byId[st.last] && st.best[st.last] < 80 ? byId[st.last] : ALL.find(t => !(t.id in st.best)) || ALL[0];
function card(t) {
  const b = st.best[t.id];
  return `<a class="card ${t.u.id}" href="#/t/${t.id}">
    <span class="kd">${esc(t.kind)}</span>
    <b lang="en">${esc(t.title)}</b>
    <span class="ft"><span class="lvl l${t.level}">${LEVEL[t.level]}</span>${b != null ? `<span class="sc${b >= 80 ? ' ok' : ''}">${b}%</span>` : ''}</span></a>`;
}
function home() {
  const n = nextText();
  const done = ALL.filter(t => t.id in st.best).length;
  app.innerHTML = `<div class="home">${bar('#/')}
  <section class="hero">
    <h1 lang="en"><span>Un</span><span class="hid">seen</span></h1>
    <div class="hrow">
      <div><p>אנגלית · הבנת הנקרא · כיתה ז׳</p>
      ${n ? `<a class="btn big" href="#/t/${n.id}">${done ? 'להמשיך' : 'להתחיל'}<small lang="en">${esc(n.title)}</small></a>` : ''}</div>
      <p class="demo" lang="en" dir="ltr" aria-hidden="true">Maya was <mark>so tired that she fell asleep</mark> on the bus.</p>
    </div>
  </section>
  <nav class="jump">${UNITS.map(u => `<button class="${u.id}" data-u="${u.id}">${u.he}</button>`).join('')}</nav>
  <main>${UNITS.map(u => `<section class="unit ${u.id}" id="u-${u.id}">
      <div class="uh"><h2>${u.he}</h2><span lang="en">${u.en}</span></div>
      <div class="cards">${u.texts.map(card).join('') || '<p class="soft">בקרוב</p>'}</div></section>`).join('')}
  </main><footer><a href="#/how">שיטה ומילות שאלה</a></footer></div>`;
  wire();
  app.querySelectorAll('[data-u]').forEach(b => b.onclick = () => document.getElementById(`u-${b.dataset.u}`).scrollIntoView({ behavior: 'smooth' }));
}

// ---------- method ----------
function method() {
  app.innerHTML = `${bar('#/how')}<main class="page">
    <h1>שיטה</h1><ol class="steps">${METHOD.map(([h, p]) => `<li><b>${h}</b><span>${p}</span></li>`).join('')}</ol>
    <h2>מילות שאלה</h2><dl class="qw">${QWORDS.map(([e, h]) => `<dt lang="en" dir="ltr">${e}</dt><dd>${h}</dd>`).join('')}</dl>
    <h2>מילות קישור</h2><dl class="qw">${LINKS.map(([e, h]) => `<dt lang="en" dir="ltr">${e}</dt><dd>${h}</dd>`).join('')}</dl>
  </main>`;
  wire();
}

// ---------- progress ----------
function me() {
  const done = ALL.filter(t => t.id in st.best);
  const avg = done.length ? Math.round(done.reduce((s, t) => s + st.best[t.id], 0) / done.length) : 0;
  const rows = Object.entries(SKILLS).map(([k, he]) => {
    const [r, n] = st.skill[k] || [0, 0];
    const p = n ? Math.round(100 * r / n) : null;
    return { k, he, r, n, p };
  }).sort((a, b) => (a.p ?? 101) - (b.p ?? 101));
  app.innerHTML = `${bar('#/me')}<main class="page">
    <h1>התקדמות</h1>
    <div class="stats"><div><b>${done.length}<small>/${ALL.length}</small></b><span>טקסטים</span></div><div><b>${avg}%</b><span>ממוצע</span></div></div>
    <h2>לפי מיומנות</h2>
    <ul class="skills">${rows.map(s => `<li><span>${s.he}</span><i class="meter"><i style="width:${s.p ?? 0}%" class="${s.p == null ? '' : s.p >= 80 ? 'ok' : s.p >= 55 ? 'mid' : 'low'}"></i></i><span class="pc">${s.p == null ? '·' : s.p + '%'}</span><small>${s.n ? `${s.r}/${s.n}` : ''}</small></li>`).join('')}</ul>
    ${done.length ? `<h2>טקסטים</h2><div class="cards">${done.map(card).join('')}</div>` : ''}
    <button class="lnk" id="reset">איפוס התקדמות</button>
  </main>`;
  wire();
  const r = document.getElementById('reset');
  r.onclick = () => {
    if (!r.dataset.sure) { r.dataset.sure = 1; r.textContent = 'למחוק הכל? לחיצה נוספת'; return; }
    for (const k of ['best', 'tries', 'skill']) st[k] = {};
    st.last = ''; save(); me();
  };
}

// ---------- reader ----------
let S = null; // current session
const voices = () => speechSynthesis.getVoices().filter(v => /^en[-_]/i.test(v.lang));
function stopSpeech() { if ('speechSynthesis' in window) speechSynthesis.cancel(); document.querySelectorAll('.speaking').forEach(e => e.classList.remove('speaking')); const b = document.getElementById('say'); if (b) b.setAttribute('aria-pressed', 'false'); }

function glossify(text, gloss) {
  const keys = Object.keys(gloss).sort((a, b) => b.length - a.length);
  if (!keys.length) return esc(text);
  const re = new RegExp(`(^|[^A-Za-z])(${keys.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?=$|[^A-Za-z])`, 'gi');
  let out = '', last = 0, m;
  while ((m = re.exec(text))) {
    const at = m.index + m[1].length;
    out += esc(text.slice(last, at)) + `<button class="g" data-g="${esc(m[2].toLowerCase())}">${esc(m[2])}</button>`;
    last = at + m[2].length;
  }
  return out + esc(text.slice(last));
}

function shuffle(a) { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }

function reader(id) {
  const t = byId[id];
  if (!t) { location.hash = '#/'; return; }
  stopSpeech();
  let k = 0;
  const paras = t.paras.map(p => sentences(p).map(s => ({ s, i: k++ })));
  S = { t, paras, sents: paras.flat(), qi: 0, res: [], pick: null, ans: null, checked: false, orders: t.qs.map(q => q.t === 'order' ? shuffle(q.items.map((_, i) => i)) : null) };
  const n = words(t.paras.join(' '));
  app.innerHTML = `${bar('')}<main class="read ${t.u.id}" style="--fs:${st.size || 0}">
    <section class="tx">
      <div class="th1"><a class="up" href="#/" data-home>${t.u.he}</a><span class="kd" lang="en">${esc(t.kind)}</span><span class="lvl l${t.level}">${LEVEL[t.level]}</span></div>
      <h1 lang="en" dir="ltr">${esc(t.title)}</h1>
      <div class="tools"><button class="tb" id="say" aria-pressed="false">הקראה</button><button class="tb" id="fm" aria-label="הקטנת גופן">A−</button><button class="tb" id="fp" aria-label="הגדלת גופן">A+</button><span class="soft">${n} מילים</span></div>
      <article id="art" lang="en" dir="ltr">${paras.map((p, pi) => `<p data-n="${pi + 1}">${p.map(x => `<span class="s" data-i="${x.i}">${glossify(x.s, t.gloss || {})}</span>`).join(' ')}</p>`).join('')}</article>
    </section>
    <aside class="qp" id="qp" aria-live="polite"></aside>
  </main><div class="pop" id="pop" hidden></div>`;
  wire();
  document.querySelector('[data-home]').onclick = e => { e.preventDefault(); location.hash = '#/'; setTimeout(() => document.getElementById(`u-${t.u.id}`)?.scrollIntoView(), 0); };
  const art = document.getElementById('art');
  art.addEventListener('click', onText);
  document.getElementById('fm').onclick = () => font(-1);
  document.getElementById('fp').onclick = () => font(1);
  document.getElementById('say').onclick = speak;
  document.addEventListener('click', closePop, { capture: true });
  scrollTo(0, 0);
  question();
}

function font(d) { st.size = Math.max(-1, Math.min(3, (st.size || 0) + d)); save(); document.querySelector('.read').style.setProperty('--fs', st.size); }

function speak() {
  const b = document.getElementById('say');
  if (!('speechSynthesis' in window)) { b.disabled = true; return; }
  if (b.getAttribute('aria-pressed') === 'true') { stopSpeech(); return; }
  stopSpeech();
  b.setAttribute('aria-pressed', 'true');
  const v = voices();
  const voice = v.find(x => /en-US/i.test(x.lang) && /natural|google|samantha|aria|jenny/i.test(x.name)) || v.find(x => /en-US/i.test(x.lang)) || v[0];
  S.sents.forEach((x, n) => {
    const u = new SpeechSynthesisUtterance(x.s);
    u.lang = 'en-US'; if (voice) u.voice = voice; u.rate = .9;
    const el = document.querySelector(`.s[data-i="${x.i}"]`);
    u.onstart = () => { document.querySelectorAll('.speaking').forEach(e => e.classList.remove('speaking')); el?.classList.add('speaking'); };
    if (n === S.sents.length - 1) u.onend = stopSpeech;
    speechSynthesis.speak(u);
  });
}

function closePop(e) {
  const pop = document.getElementById('pop');
  if (pop && !pop.hidden && !e.target.closest('.g')) pop.hidden = true;
}

function onText(e) {
  const q = S.t.qs[S.qi];
  const picking = q && !S.checked && (q.t === 'find' || q.t === 'tf');
  const s = e.target.closest('.s');
  if (picking && s) {
    S.pick = +s.dataset.i;
    document.querySelectorAll('.s.pk').forEach(x => x.classList.remove('pk'));
    s.classList.add('pk');
    question(true);
    return;
  }
  const g = e.target.closest('.g');
  if (g) {
    const pop = document.getElementById('pop');
    pop.textContent = S.t.gloss[g.dataset.g] || '';
    pop.hidden = false;
    const r = g.getBoundingClientRect();
    pop.style.top = `${r.bottom + scrollY + 6}px`;
    pop.style.left = `${Math.max(8, Math.min(innerWidth - pop.offsetWidth - 8, r.left + r.width / 2 - pop.offsetWidth / 2))}px`;
  }
}

const sentOf = ev => S.sents.find(x => x.s.includes(ev));
function mark(ev) {
  document.querySelectorAll('.s.hl').forEach(x => x.classList.remove('hl'));
  const x = ev && sentOf(ev);
  if (!x) return;
  const el = document.querySelector(`.s[data-i="${x.i}"]`);
  el.classList.add('hl');
  if (matchMedia('(max-width: 899px)').matches) return;
  el.scrollIntoView({ block: 'center', behavior: 'smooth' });
}

function judge(q) {
  const a = S.ans;
  switch (q.t) {
    case 'mc': return a === q.a;
    case 'tf': return a === q.a && S.pick != null && S.sents[S.pick].s.includes(q.ev);
    case 'find': return S.pick != null && S.sents[S.pick].s.includes(q.ev);
    case 'word': return q.a.some(w => norm(w) === norm(a));
    case 'fill': { const n = norm(a); return !!n && q.a.some(w => { const x = norm(w); return n === x || ` ${n} `.includes(` ${x} `); }); }
    case 'order': return a.length === q.items.length && a.every((v, i) => v === i);
    case 'open': return openOk(a, q.keys);
  }
  return false;
}

function ready(q) {
  const a = S.ans;
  if (q.t === 'mc') return a != null;
  if (q.t === 'tf') return a != null && S.pick != null;
  if (q.t === 'find') return S.pick != null;
  if (q.t === 'order') return a && a.length === q.items.length;
  return !!(a && norm(a));
}

function right(q) {
  switch (q.t) {
    case 'mc': return `<span lang="en" dir="ltr">${esc(q.o[q.a])}</span>`;
    case 'tf': return `<b lang="en">${q.a ? 'True' : 'False'}</b><q lang="en" dir="ltr">${esc(sentOf(q.ev).s)}</q>`;
    case 'find': return `<q lang="en" dir="ltr">${esc(sentOf(q.ev).s)}</q>`;
    case 'word': case 'fill': return `<span lang="en" dir="ltr">${esc(q.a[0])}</span>`;
    case 'order': return `<ol lang="en" dir="ltr">${q.items.map(x => `<li>${esc(x)}</li>`).join('')}</ol>`;
    case 'open': return `<span lang="en" dir="ltr">${esc(q.model)}</span>`;
  }
}

function body(q, i) {
  const dis = S.checked ? ' disabled' : '';
  switch (q.t) {
    case 'mc': return `<div class="opts" lang="en" dir="ltr">${q.o.map((o, j) => {
      const c = S.checked ? (j === q.a ? ' good' : j === S.ans ? ' bad' : '') : (j === S.ans ? ' on' : '');
      return `<button class="op${c}" data-o="${j}"${dis}><i>${'abcd'[j]}</i>${esc(o)}</button>`; }).join('')}</div>`;
    case 'tf': {
      const c = v => S.checked ? (v === q.a ? ' good' : v === S.ans ? ' bad' : '') : (v === S.ans ? ' on' : '');
      return `<div class="tf" lang="en"><button class="op${c(true)}" data-tf="1"${dis}>True</button><button class="op${c(false)}" data-tf="0"${dis}>False</button></div>
        <div class="pickbox${S.pick != null ? ' has' : ''}">${S.pick != null ? `<q lang="en" dir="ltr">${esc(S.sents[S.pick].s)}</q>` : 'הוכחה: לבחור משפט בטקסט'}</div>`;
    }
    case 'find': return `<div class="pickbox${S.pick != null ? ' has' : ''}">${S.pick != null ? `<q lang="en" dir="ltr">${esc(S.sents[S.pick].s)}</q>` : 'לבחור משפט בטקסט'}</div>`;
    case 'word': case 'fill': return `<input class="in" id="in" lang="en" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" value="${esc(S.ans || '')}"${dis}>`;
    case 'open': return `<textarea class="in" id="in" lang="en" dir="ltr" rows="2" autocapitalize="sentences" spellcheck="false"${dis}>${esc(S.ans || '')}</textarea>`;
    case 'order': {
      const chosen = S.ans || [];
      const ord = S.orders[i];
      return `<div class="ord" lang="en" dir="ltr">${ord.map(j => {
        const at = chosen.indexOf(j);
        const c = S.checked ? (at === j ? ' good' : ' bad') : '';
        return `<button class="op${at >= 0 ? ' on' : ''}${c}" data-ord="${j}"${dis}><i>${at >= 0 ? at + 1 : ''}</i>${esc(q.items[j])}</button>`; }).join('')}</div>`;
    }
  }
}

function question(keepFocus) {
  const qp = document.getElementById('qp');
  const t = S.t, i = S.qi, q = t.qs[i];
  if (!q) return finish();
  const ok = S.checked ? S.res[i] : null;
  const picking = !S.checked && (q.t === 'find' || q.t === 'tf');
  document.getElementById('art').classList.toggle('picking', picking);
  qp.classList.toggle('min', !!S.min);
  qp.innerHTML = `<div class="qh"><span>שאלה ${i + 1} מתוך ${t.qs.length}</span><span class="sk">${SKILLS[q.skill]}</span><button class="tog" id="tog" aria-label="${S.min ? 'הגדלה' : 'הקטנה'}" aria-expanded="${!S.min}"></button></div>
    <div class="dots">${t.qs.map((_, j) => `<i class="${j < S.res.length ? (S.res[j] ? 'r' : 'w') : j === i ? 'c' : ''}"></i>`).join('')}</div>
    <p class="q" lang="en" dir="ltr">${esc(q.q)}</p>
    ${body(q, i)}
    ${S.checked ? `<div class="fb ${ok ? 'good' : 'bad'}"><b>${ok ? 'נכון' : q.t === 'tf' && S.ans === q.a ? 'התשובה נכונה, המשפט לא' : 'לא נכון'}</b>${ok && q.t !== 'open' ? '' : `<div class="ra">${right(q)}</div>`}<p>${esc(q.he)}</p>
      ${!ok && q.t === 'open' ? '<button class="lnk" id="mine">התשובה שלי נכונה</button>' : ''}</div>
      <button class="btn" id="next">${i + 1 < t.qs.length ? 'הבאה' : 'סיום'}</button>`
    : `<button class="btn" id="chk"${ready(q) ? '' : ' disabled'}>בדיקה</button>`}`;
  qp.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { S.ans = +b.dataset.o; question(); });
  qp.querySelectorAll('[data-tf]').forEach(b => b.onclick = () => { S.ans = b.dataset.tf === '1'; question(); });
  qp.querySelectorAll('[data-ord]').forEach(b => b.onclick = () => {
    const j = +b.dataset.ord, a = S.ans || [];
    S.ans = a.includes(j) ? a.slice(0, a.indexOf(j)) : [...a, j];
    question();
  });
  const inp = qp.querySelector('#in');
  if (inp) {
    inp.oninput = () => { S.ans = inp.value; qp.querySelector('#chk').disabled = !ready(q); };
    inp.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && ready(q)) { e.preventDefault(); check(); } };
    if (!S.checked && !keepFocus && matchMedia('(hover: hover)').matches) inp.focus();
  }
  qp.querySelector('#tog').onclick = () => { S.min = !S.min; question(true); };
  qp.querySelector('#chk')?.addEventListener('click', check);
  qp.querySelector('#next')?.addEventListener('click', next);
  qp.querySelector('#mine')?.addEventListener('click', () => { S.res[i] = true; question(); });
  if (S.checked) qp.querySelector('#next').focus({ preventScroll: true });
}

function check() {
  const q = S.t.qs[S.qi];
  if (!ready(q)) return;
  S.checked = true;
  S.res[S.qi] = judge(q);
  document.querySelectorAll('.s.pk').forEach(x => x.classList.remove('pk'));
  if (q.ev) mark(q.ev);
  question();
}

function next() {
  S.qi++; S.ans = null; S.pick = null; S.checked = false;
  document.querySelectorAll('.s.hl').forEach(x => x.classList.remove('hl'));
  question();
  if (matchMedia('(max-width: 899px)').matches) document.getElementById('qp').scrollTop = 0;
}

function finish() {
  const t = S.t, qp = document.getElementById('qp');
  document.getElementById('art').classList.remove('picking');
  qp.classList.remove('min');
  const per = {};
  t.qs.forEach((q, i) => { const p = per[q.skill] || (per[q.skill] = [0, 0]); p[0] += S.res[i] ? 1 : 0; p[1]++; });
  const score = S.res.filter(Boolean).length;
  const pct = record(t.id, score, t.qs.length, per);
  const list = t.u.texts, nx = list[list.indexOf(t) + 1] || ALL[ALL.indexOf(t) + 1];
  qp.innerHTML = `<div class="end"><b class="big">${score}/${t.qs.length}</b><span>${pct}%</span></div>
    <ul class="sum">${t.qs.map((q, i) => `<li class="${S.res[i] ? 'r' : 'w'}"><span lang="en" dir="ltr">${esc(q.q)}</span><small>${SKILLS[q.skill]}</small></li>`).join('')}</ul>
    <div class="row"><button class="btn ghost" id="again">שוב</button>${nx ? `<a class="btn" href="#/t/${nx.id}">הטקסט הבא</a>` : ''}<a class="btn ghost" href="#/">כל הטקסטים</a></div>`;
  qp.querySelector('#again').onclick = () => reader(t.id);
  if (matchMedia('(max-width: 899px)').matches) qp.scrollIntoView({ block: 'end' });
}

// ---------- router ----------
function route() {
  document.removeEventListener('click', closePop, { capture: true });
  stopSpeech();
  const h = location.hash.slice(2);
  if (h.startsWith('t/')) reader(h.slice(2));
  else if (h === 'me') me();
  else if (h === 'how') method();
  else home();
  if (!h.startsWith('t/')) scrollTo(0, 0);
}

theme();
await load();
addEventListener('hashchange', route);
route();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
