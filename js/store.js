// Progress, kept only in this browser.
const K = 'unseen.1';
const fresh = () => ({ best: {}, tries: {}, skill: {}, last: '', size: 0, dark: null });
export const st = fresh();
try { Object.assign(st, JSON.parse(localStorage.getItem(K) || '{}')); } catch { /* private mode */ }
export const save = () => { try { localStorage.setItem(K, JSON.stringify(st)); } catch { /* private mode */ } };

export function record(id, score, total, perSkill) {
  const pct = Math.round(100 * score / total);
  st.best[id] = Math.max(st.best[id] ?? 0, pct);
  st.tries[id] = (st.tries[id] || 0) + 1;
  for (const [k, [r, n]] of Object.entries(perSkill)) {
    const cur = st.skill[k] || [0, 0];
    st.skill[k] = [cur[0] + r, cur[1] + n];
  }
  st.last = id;
  save();
  return pct;
}
