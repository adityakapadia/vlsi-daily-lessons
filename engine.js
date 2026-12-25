// Chapter का साझा ढाँचा: पढ़ना, अभ्यास, quiz, simulator, feedback
{
const D = +new URLSearchParams(location.search).get('d') || 0, C = CH[D], L = LESSONS[D - 1];
if (!C || !L) $('app').innerHTML = '<div class="band"><h2>यह पाठ अभी तैयार नहीं है</h2><p><a href="index.html">पूरा course देखें</a></p></div>';
else {
document.title = `Day ${D}: ${L.name}`; $('here').textContent = `Day ${D} का पाठ`; $('due').textContent = `Day ${D} का लक्ष्य: ${dateHi(L.date)}, रात 11 बजे तक`;
const DUE = Date.parse(L.date + 'T23:00:00+05:30'), KEY = 'vlsi-day' + D, need3 = 3;
const TABS = [...C.steps.map(s => s.name), 'अभ्यास', 'Quiz', 'पूरा करें'], N = C.steps.length;
const blank = () => ({v: 1, day: D, step: 0, seen: [], startedAt: null, activeSec: 0, lab: {passed: false, attempts: 0, streak: 0}, quiz: {pick: {}, attempts: 0, first: null, best: 0}, form: {}, status: 'started', submittedAt: null, updatedAt: 0});
let S = blank(), db = null, ready = false, busy = false, dirty = false, timer, act = 0, cur, shown = false;
{ const x = localDay(D); if (x?.v === 1) S = {...S, ...x}; }
const local = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const note = t => { $('save').textContent = t; };
const ONLY = 'इस browser में सहेजा है';
function save() { S.updatedAt = Date.now(); local(); note(ONLY); dirty = true; clearTimeout(timer); timer = setTimeout(push, 900); }
async function push() { if (!ready || !dirty) return; if (busy) { timer = setTimeout(push, 900); return; } busy = true; dirty = false; try { await db.doc('progress/day' + D).set(S); note('Server पर सहेज लिया गया'); } catch { dirty = true; note(ONLY); } busy = false; }

$('app').innerHTML = `<div class="band"><h2>Day ${D}: ${C.title}</h2><p>${C.goal}</p><ol id="route"></ol></div>
${C.steps.map((s, i) => `<section class="band" data-s="${i}"><h3>${s.h}</h3>${s.html}${s.w ? `<div class="play" id="w${i}"></div>` : ''}${s.after || ''}</section>`).join('')}
<section class="band" data-s="${N}"><h3>${C.lab.h}</h3><p>${C.lab.text} लगातार ${need3} सही जवाब पर अभ्यास पास होता है।</p><div class="play"><p class="q" id="lq"></p><form id="lf" class="bar"><label class="sr" for="la">जवाब</label><input id="la" inputmode="decimal" autocomplete="off" style="max-width:200px"><button class="go">जाँचें</button></form><div id="lr" aria-live="polite"></div><p id="ls"></p></div></section>
<section class="band" data-s="${N + 1}"><h3>${C.quiz.length} सवाल, पास होने के लिए ${C.quiz.length - 1} सही</h3><div id="quiz"></div><div class="bar"><button id="qgo" class="go"></button></div><p id="qres" class="say" aria-live="polite"></p></section>
<section class="band" data-s="${N + 2}"><h3>${C.task ? 'Simulator पर चलाएँ और' : 'अपने शब्दों में लिखें और'} Day ${D} पूरा करें</h3>
${C.task ? `<p>${C.task.text} <a href="https://www.edaplayground.com">EDA Playground</a> में testbench बाईं तरफ और design दाईं तरफ रखें, फिर Icarus Verilog चुनकर Run करें।</p><div class="two code2">${['design', 'tb'].map(k => `<div><h4>${k === 'tb' ? 'Testbench' : 'Design की शुरुआत'}</h4><button class="plain" data-copy="${k}" type="button">Copy</button><pre>${esc(C.task[k])}</pre></div>`).join('')}</div>` : ''}
<form id="fb">${C.task ? '<label for="f-out">Simulation की RESULT वाली line</label><input id="f-out" placeholder="RESULT ... checks=... errors=...">' : ''}
<label for="f-why">${C.why}</label><textarea id="f-why" rows="3"></textarea><div class="two"><div><label for="f-hard">पाठ कैसा लगा?</label><select id="f-hard"><option value="">चुनें</option><option>बहुत आसान</option><option>ठीक</option><option>कठिन</option></select></div><div><label for="f-conf">किसी और को समझा पाएँगे?</label><select id="f-conf"><option value="">चुनें</option><option>हाँ, अकेले</option><option>थोड़ी मदद से</option><option>अभी नहीं</option></select></div></div>
<label for="f-note">कहाँ अटके, या क्या बदलें? (ज़रूरी नहीं)</label><textarea id="f-note" rows="2"></textarea><ul id="todo"></ul><div class="bar"><button id="submit" class="go">Day ${D} पूरा करें</button><button id="help" class="plain" type="button">अटक गया हूँ, अभी तक का काम दर्ज करें</button></div></form><div id="final" aria-live="polite"></div>
<h4>References</h4><ul>${C.refs.map(r => `<li>${r}</li>`).join('')}</ul></section>
<div class="band foot"><button id="prev" class="plain">पिछला</button><span id="save"></span><button id="next" class="go">अगला</button></div>`;

/* अभ्यास */
function ask() { cur = C.lab.gen(); $('lq').textContent = cur.q; $('la').value = ''; $('lr').innerHTML = ''; labState(); }
const labState = () => { $('ls').textContent = S.lab.passed ? 'अभ्यास पास। चाहें तो और सवाल करें।' : `लगातार सही: ${S.lab.streak} / ${need3}`; };
$('lf').onsubmit = e => { e.preventDefault(); if (cur.used) return ask(); const v = parseFloat($('la').value.replace(',', '.')); if (Number.isNaN(v)) { $('lr').innerHTML = '<p>एक संख्या लिखें।</p>'; return; }
  const ok = Math.abs(v - cur.a) <= (cur.tol ?? 0.011); cur.used = true; S.lab.attempts++; S.lab.streak = ok ? S.lab.streak + 1 : 0; if (S.lab.streak >= need3) S.lab.passed = true;
  $('lr').innerHTML = `<p class="say ${ok ? 'hit' : 'miss'}">${ok ? 'सही।' : 'सही जवाब ' + cur.a + ' है।'}</p><p>${cur.why}</p><button class="go" type="button" id="ln">अगला सवाल</button>`; $('ln').onclick = () => { ask(); $('la').focus(); }; labState(); touch(); save(); marks(); };

/* Quiz */
function drawQuiz(show) { shown = show;
  $('quiz').innerHTML = C.quiz.map((q, i) => `<fieldset><legend>${i + 1}. ${q[0]}</legend>${q[1].map((o, k) => `<label for="q${i}${k}"><input type="radio" id="q${i}${k}" name="q${i}" value="${k}" ${S.quiz.pick[i] === k ? 'checked' : ''}><span>${o}</span></label>`).join('')}<div>${show ? `<b class="${S.quiz.pick[i] === q[2] ? 'hit' : 'miss'}">${S.quiz.pick[i] === q[2] ? 'सही।' : 'सही जवाब: ' + q[1][q[2]] + '।'}</b> ${q[3]}` : ''}</div></fieldset>`).join(''); $('qgo').textContent = show ? 'फिर से कोशिश करें' : 'जवाब जाँचें'; }
$('quiz').onchange = e => { if (shown) return drawQuiz(true); S.quiz.pick[+e.target.name.slice(1)] = +e.target.value; save(); };
$('qgo').onclick = () => { if (shown) { S.quiz.pick = {}; save(); drawQuiz(false); $('qres').textContent = ''; return; }
  const left = C.quiz.filter((_, i) => S.quiz.pick[i] == null).length; if (left) { $('qres').textContent = `${left} सवाल बाकी हैं।`; return; }
  const wrong = C.quiz.map((q, i) => S.quiz.pick[i] === q[2] ? 0 : i + 1).filter(Boolean), sc = C.quiz.length - wrong.length; S.quiz.attempts++;
  if (S.quiz.first == null) { S.quiz.first = sc; S.quiz.firstWrong = wrong; } S.quiz.best = Math.max(S.quiz.best, sc); save(); drawQuiz(true); marks(); $('qres').textContent = `${C.quiz.length} में से ${sc} सही। ${sc >= C.quiz.length - 1 ? 'Quiz पास।' : 'कारण पढ़कर दोबारा करें।'}`; };

/* पूरा करना */
const F = ['f-out', 'f-why', 'f-hard', 'f-conf', 'f-note'].filter(id => $(id));
F.forEach(id => $(id).addEventListener('input', () => { S.form[id] = $(id).value; save(); marks(); }));
const quizOk = () => S.quiz.best >= C.quiz.length - 1;
const need = () => [[S.lab.passed, 'अभ्यास पास करें'], [quizOk(), 'Quiz पास करें'], [!C.task || /RESULT\s+PASS\b.*errors=0\b/.test(S.form['f-out'] || ''), 'Simulator से RESULT PASS वाली line चिपकाएँ'], [(S.form['f-why'] || '').trim().length >= 25, 'जवाब अपने शब्दों में लिखें'], [S.form['f-hard'] && S.form['f-conf'], 'दोनों feedback चुनें']].filter(x => !x[0]).map(x => x[1]);
function finish(st) { S.status = st; S.submittedAt = Date.now(); S.onTime = S.submittedAt <= DUE; save(); clearTimeout(timer); push(); final(); marks(); }
function final() { if (!S.submittedAt) { $('final').innerHTML = ''; return; } const full = S.status === 'complete';
  const sum = `Day ${D} ${full ? 'पूरा' : 'में मदद चाहिए'}. अभ्यास ${S.lab.passed ? 'पास' : 'बाकी'} (${S.lab.attempts} सवाल), quiz पहली बार ${S.quiz.first ?? '-'}/${C.quiz.length}${S.quiz.firstWrong?.length ? ' (गलत: ' + S.quiz.firstWrong.join(', ') + ')' : ''}, ${Math.round(S.activeSec / 60)} मिनट, ${S.onTime ? 'समय पर' : 'समय के बाद'}, ${S.form['f-hard'] || '-'}. ${S.form['f-note'] || ''}`;
  const nx = CH[D + 1]; $('final').innerHTML = `<h4>${full ? `Day ${D} पूरा, ${S.onTime ? 'समय पर' : 'तय समय के बाद'}` : 'अभी तक का काम दर्ज हो गया'}</h4><p>${esc(sum)}</p><p>यह line Claude को project के thread में भेजें, ताकि आगे के पाठ आपके हिसाब से बदलें।</p><div class="bar"><button class="on" id="cps" type="button">Line copy करें</button>${nx ? `<a href="${dayUrl(D + 1)}" style="color:inherit;font-weight:700;padding:10px">Day ${D + 1} खोलें</a>` : ''}</div>`; $('cps').onclick = () => copy(sum, $('cps')); }
async function copy(t, b) { const o = b.textContent; try { await navigator.clipboard.writeText(t); b.textContent = 'Copy हो गया'; } catch { b.textContent = 'Copy नहीं हुआ'; } setTimeout(() => { b.textContent = o; }, 2000); }
$('fb').onsubmit = e => { e.preventDefault(); if (!need().length) finish('complete'); }; $('help').onclick = () => finish('needs_help');
document.querySelectorAll('[data-copy]').forEach(b => { b.onclick = () => copy(C.task[b.dataset.copy], b); });

/* रास्ता */
const done = i => i < N ? S.seen.includes(i) : i === N ? S.lab.passed : i === N + 1 ? quizOk() : S.status === 'complete';
function marks() { $('route').innerHTML = TABS.map((n, i) => `<li class="${i <= S.step ? 'past' : ''} ${done(i) ? 'ok' : ''}"><button data-g="${i}" aria-label="${n}" ${i === S.step ? 'aria-current="step"' : ''}><i>${i + 1}</i>${n}</button></li>`).join(''); const n = need(); $('todo').innerHTML = n.map(x => `<li>${x}</li>`).join(''); $('submit').disabled = n.length > 0; }
const born = new Set();
function go(i, user) { if (user && i > S.step && S.step < N && !S.seen.includes(S.step)) S.seen.push(S.step); S.step = Math.max(0, Math.min(TABS.length - 1, i)); if (user) { touch(); save(); }
  document.querySelectorAll('[data-s]').forEach(x => { x.hidden = +x.dataset.s !== S.step; }); const st = C.steps[S.step]; if (st?.w && !born.has(S.step)) { born.add(S.step); W[st.w]($('w' + S.step), st.arg); }
  $('prev').disabled = S.step === 0; $('next').style.visibility = S.step === TABS.length - 1 ? 'hidden' : ''; marks(); if (user) $('route').scrollIntoView({block: 'start'}); }
$('route').onclick = e => { const t = e.target.closest('[data-g]'); if (t) go(+t.dataset.g, true); }; $('prev').onclick = () => go(S.step - 1, true); $('next').onclick = () => go(S.step + 1, true);
function touch() { act = Date.now(); if (!S.startedAt) S.startedAt = act; }
['pointerdown', 'keydown', 'scroll'].forEach(x => addEventListener(x, e => { if (e.isTrusted) act = Date.now(); }, {passive: true}));
setInterval(() => { if (S.startedAt && !S.submittedAt && !document.hidden && Date.now() - act < 180000) { S.activeSec += 15; S.activeSec % 60 ? local() : save(); } }, 15000);
function restore() { F.forEach(id => { $(id).value = S.form[id] || ''; }); drawQuiz(false); labState(); final(); go(S.step); }
ask(); restore();
(async () => { note(ONLY); try { db = await claude.use('db'); if (!db) return; const s = await db.doc('progress/day' + D).get(); if (s.exists && (s.data().updatedAt || 0) > S.updatedAt) { S = {...blank(), ...s.data()}; local(); restore(); } ready = true; note('Server से जुड़ा है'); if (S.updatedAt) { dirty = true; push(); } } catch { note(ONLY); } })();
}
}
