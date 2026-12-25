// Language: English by default, Hindi on request. Load this file first on every page.
const LANG = (() => { try { return localStorage.getItem('vlsi-lang') === 'hi' ? 'hi' : 'en'; } catch { return 'en'; } })();
const tx = (en, hi) => LANG === 'en' ? en : hi;
document.documentElement.lang = LANG;
const CH_EN = {};   // English text for chapters: chapters-0N.en.js fills it
// English text over the shared Hindi chapter: code, widgets and answer keys stay in one place
const localize = (c, e) => LANG === 'hi' || !e ? c : {...c, ...e,
  steps: c.steps.map((s, i) => ({...s, ...e.steps[i], arg: e.steps[i].frames ? {frames: e.steps[i].frames} : s.arg})),
  quiz: c.quiz.map((q, i) => [e.quiz[i][0], e.quiz[i][1], q[2], e.quiz[i][2]]),
  lab: {...c.lab, ...e.lab},
  task: c.task && {...c.task, text: e.task}};
addEventListener('DOMContentLoaded', () => { if (LANG === 'hi') document.querySelectorAll('[data-t]').forEach(x => { x.textContent = x.dataset.t; });
  const b = document.getElementById('lang'); if (!b) return;
  b.textContent = tx('हिंदी', 'English'); b.lang = tx('hi', 'en');
  b.addEventListener('click', () => { try { localStorage.setItem('vlsi-lang', tx('hi', 'en')); } catch {}
    if (/day1(-en)?\.html/.test(location.pathname) || /\/day1(-en)?$/.test(location.pathname)) location.href = tx('day1.html', 'day1-en.html'); else location.reload(); }); });
