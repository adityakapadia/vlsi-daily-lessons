{
const DUE = new Date('2026-12-26T21:00:00+05:30');
const KEY = 'vlsi-day1';
const T1011 = [[0,1],[2,1],[0,3],[2,4],[2,1]];
const PAT = '1011';
const STEPS = [['run',tx('Run it','चलाएँ')],['rule',tx('The rule','नियम')],['mm','Moore/Mealy'],['rtl','Verilog'],['lab','Lab'],['quiz','Quiz'],['done',tx('Finish','पूरा करें')]];

/* ---------- Saved work ---------- */
const blank = () => ({v:1, day:1, step:0, seen:[], startedAt:null, activeSec:0, rule:{ok:0,total:0},
  lab:{table:Array(10).fill(''), attempts:0, passed:false}, quiz:{pick:{}, attempts:0, first:null, best:0},
  form:{}, status:'started', submittedAt:null, updatedAt:0});
let S = blank(), db = null, ready = false, saving = false, dirty = false, timer;
try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && x.v === 1) S = {...blank(), ...x}; } catch {}
const local = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
function save() { S.updatedAt = Date.now(); local(); dirty = true; clearTimeout(timer); timer = setTimeout(push, 900); }
async function push() {
  if (!ready || !dirty) return;
  if (saving) { timer = setTimeout(push, 900); return; }
  saving = true; dirty = false;
  try { await db.doc('progress/day1').set(JSON.parse(JSON.stringify(S))); note(tx('Saved to the server','Server पर सहेज लिया गया')); }
  catch { dirty = true; note(tx('Saved in this browser','इस browser में सहेजा है')); }
  saving = false;
}
const note = t => { $('save').textContent = t; };
async function connect() {
  try {
    db = await window.claude?.use?.('db');
    if (!db) { note(tx('Saved in this browser','इस browser में सहेजा है')); return; }
    const snap = await db.doc('progress/day1').get();
    if (snap.metadata?.fromCache && !snap.exists) { note(tx('Saved in this browser','इस browser में सहेजा है')); return; }
    if (snap.exists) { const d = snap.data(); if ((d.updatedAt || 0) > S.updatedAt) { S = {...blank(), ...JSON.parse(JSON.stringify(d))}; local(); restore(); } }
    ready = true; note(tx('Connected to the server','Server से जुड़ा है')); if (S.updatedAt) { dirty = true; push(); }
  } catch { note(tx('Saved in this browser','इस browser में सहेजा है')); }
}

/* ---------- State diagram, drawn like a metro map ---------- */
function diagram(T, cur, last) {
  const Y = 190, R = 27, X = i => 62 + i * 134, dy = Math.sqrt(R * R - 18 * 18);
  let e = '', lab = '';
  const edge = (a, b, bit) => {
    const hot = last && last[0] === a && last[1] === bit, col = bit ? 'var(--red)' : 'var(--blue)', up = bit ? 1 : -1;
    let d, lx, ly;
    if (b === a + 1 && !(T[a][0] === T[a][1] && !bit)) { d = `M${X(a)+R} ${Y}H${X(b)-R}`; lx = (X(a) + X(b)) / 2; ly = Y; }
    else if (a === b) { const y = Y + up * (R - 2); d = `M${X(a)-9} ${y}C${X(a)-44} ${y+up*62} ${X(a)+44} ${y+up*62} ${X(a)+9} ${y}`; lx = X(a); ly = y + up * 46; }
    else { const s = Math.sign(b - a), y = Y + up * dy, h = 34 + 34 * Math.abs(b - a), x1 = X(a) + s * 18, x2 = X(b) - s * 18;
      d = `M${x1} ${y}C${x1} ${y+up*h} ${x2} ${y+up*h} ${x2} ${y}`; lx = (x1 + x2) / 2; ly = y + up * h * .75; }
    e += `<path class="edge" d="${d}" fill="none" stroke="${col}" stroke-width="${hot ? 9 : 4}" marker-end="url(#a${bit})"/>`;
    lab += `<circle cx="${lx}" cy="${ly}" r="12" fill="${col}"/><text x="${lx}" y="${ly+5}" text-anchor="middle" class="m" style="fill:var(--on)">${bit}</text>`;
  };
  T.forEach((r, a) => [0, 1].forEach(b => { if (r[b] !== '' && r[b] != null) edge(a, +r[b], b); }));
  const st = T.map((_, i) => `<circle cx="${X(i)}" cy="${Y}" r="${R}" fill="${i === cur ? 'var(--amber)' : 'var(--bg)'}" stroke="${i === 4 ? 'var(--green)' : 'var(--ink)'}" stroke-width="5"/><text x="${X(i)}" y="${Y+6}" text-anchor="middle" style="${i === cur ? 'fill:#0d1016' : ''}">S${i}</text>`).join('');
  const mk = [0, 1].map(b => `<marker id="a${b}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="15" markerHeight="15" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z" fill="${b ? 'var(--red)' : 'var(--blue)'}"/></marker>`).join('');
  return `<svg viewBox="0 0 680 360" style="min-width:560px;width:100%;max-width:900px" role="img" aria-label="State diagram"><defs>${mk}</defs>${e}${st}${lab}<text x="${X(4)-4}" y="${Y+54}" style="fill:var(--green)">found = 1</text></svg>`;
}

/* ---------- 1. Run it ---------- */
let bits = [], cur = 0, last = null, playing;
const means = tx(['nothing of the pattern yet', '"1" matched', '"10" matched', '"101" matched', '"1011" complete'], ['pattern का कुछ नहीं मिला', '"1" मिला', '"10" मिला', '"101" मिला', '"1011" पूरा मिला']);
function drawRun() {
  $('dia1').innerHTML = diagram(T1011, cur, last);
  let s = 0; const st = [0]; bits.forEach(b => st.push(s = T1011[s][b]));
  const n = 12, from = Math.max(0, bits.length - n + 1), pad = a => a.slice(from).concat(Array(n).fill(null)).slice(0, n);
  $('wav1').innerHTML = wave([['clk','clk'], ['din','bit',pad(bits),'var(--blue)'], ['state','st',pad(st.map(x => 'S' + x))], ['found','bit',pad(st.map(x => +(x === 4))),'var(--green)']], n);
  $('say1').textContent = last ? tx(`${last[1]} arrived in S${last[0]}, so the next clock edge moves to S${cur}: ${means[cur]}.`, `S${last[0]} पर ${last[1]} आया, अगली clock edge पर S${cur}: ${means[cur]}।`) + (cur === 4 ? ' found = 1.' : '') : tx('We start in S0. Send the first bit.', 'शुरुआत S0 से। पहली bit भेजें।');
}
function feed(b) { last = [cur, b]; cur = T1011[cur][b]; bits.push(b); drawRun(); touch(); }
function reset() { clearInterval(playing); bits = []; cur = 0; last = null; drawRun(); }
$('b0').onclick = () => { clearInterval(playing); feed(0); };
$('b1').onclick = () => { clearInterval(playing); feed(1); };
$('rst').onclick = reset;
$('demo').onclick = () => { reset(); const q = [1,0,1,1,0,1,1]; feed(q.shift()); playing = setInterval(() => { q.length ? feed(q.shift()) : clearInterval(playing); }, 900); };

/* ---------- 2. The rule ---------- */
let rq = [3, 0]; const order = [[3,0],[1,1],[4,0],[2,0],[4,1],[0,0],[1,0],[3,1],[0,1],[2,1]]; let ri = 0;
function drawRule() {
  rq = order[ri % order.length]; const [s, b] = rq;
  $('rq').textContent = tx(`The machine is in S${s} (${s ? '"' + PAT.slice(0, s) + '" matched so far' : 'nothing matched'}) and now ${b} arrives. Next state?`, `मशीन S${s} पर है (${s ? '"' + PAT.slice(0, s) + '" मिल चुका है' : 'कुछ नहीं मिला'}) और अब ${b} आता है। अगली state?`);
  $('ropts').innerHTML = [0,1,2,3,4].map(i => `<button class="plain" data-r="${i}">S${i}</button>`).join(''); $('rans').innerHTML = ''; ruleScore();
}
const ruleScore = () => { $('rscore').textContent = S.rule.total ? tx(`${S.rule.ok} of ${S.rule.total} correct so far. Ten questions cover all 10 arrows.`, `अब तक ${S.rule.total} में से ${S.rule.ok} सही। 10 सवालों में सभी 10 arrows आ जाते हैं।`) : ''; };
$('ropts').onclick = ev => {
  const t = ev.target.closest('[data-r]'); if (!t) return;
  const [s, b] = rq, a = T1011[s][b], str = PAT.slice(0, s) + b, ok = +t.dataset.r === a;
  S.rule.total++; if (ok) S.rule.ok++; save(); ruleScore();
  $('ropts').querySelectorAll('button').forEach((x, i) => { x.disabled = true; if (i === a) x.className = 'go'; });
  let li = '';
  for (let k = Math.min(4, str.length); k >= 0; k--) {
    const suf = k ? str.slice(-k) : '', hit = k === a;
    li += `<li><span class="${hit ? 'hit' : 'miss'}">${k ? suf : tx('empty', 'खाली')}</span><small>${hit ? (k ? tx(`the first ${k} bits of the pattern are the same, so S${k}`, `pattern की पहली ${k} bit यही हैं, इसलिए S${k}`) : tx('nothing matches, so S0', 'कुछ नहीं मिला, इसलिए S0')) : tx(`the pattern begins with ${PAT.slice(0, k)}, no match`, `pattern ${PAT.slice(0, k)} से शुरू होता है, मेल नहीं`)}</small></li>`;
    if (hit) break;
  }
  $('rans').innerHTML = `<p class="say">${ok ? tx('Correct.', 'सही।') : tx(`The correct answer is S${a}.`, `सही जवाब S${a} है।`)} ${tx(`The bits so far are ${str}. From the longest ending to the shortest:`, `अब तक की bits ${str} हैं। लंबे अंत से छोटे की ओर:`)}</p><ul class="align">${li}</ul><div class="bar"><button class="go" id="rnext">${tx('Next question', 'अगला सवाल')}</button></div>`;
  $('rnext').onclick = () => { ri++; drawRule(); };
};

/* ---------- 3. Moore and Mealy ---------- */
let mb = [1,0,1,1,0,1,1,0,0,1];
function drawMM() {
  $('mbits').innerHTML = mb.map((b, i) => `<button class="${b ? 'one' : 'zero'}" data-m="${i}" aria-label="bit ${i+1}: ${b}">${b}</button>`).join('');
  const TM = [[0,1],[2,1],[0,3],[2,1]]; let s = 0, m = 0; const mo = [0], me = [], so = [], sm = ['S0'];
  mb.forEach(b => { so.push('S' + s); s = T1011[s][b]; mo.push(+(s === 4)); me.push(+(m === 3 && b === 1)); m = TM[m][b]; sm.push('S' + m); }); so.push('S' + s);
  $('wav3').innerHTML = wave([['clk','clk'], ['din','bit',mb,'var(--blue)'], ['Moore state','st',so], ['Moore out','bit',mo,'var(--green)'], ['Mealy state','st',sm], ['Mealy out','bit',me,'var(--red)']].map(r => (r[2] && r[2].length < 11 && r[1] === 'bit' ? [r[0], r[1], [...r[2], null], r[3]] : r)), 11);
  const at = me.map((x, i) => x ? i + 1 : 0).filter(Boolean);
  $('say3').textContent = at.length ? tx(`The Mealy output came in cycle ${at.join(' and ')}, the Moore output in cycle ${at.map(x => x + 1).join(' and ')}.`, `Mealy output cycle ${at.join(' और ')} में आया, Moore output cycle ${at.map(x => x + 1).join(' और ')} में।`) : tx('This input does not contain 1011. Change a bit and see.', 'इस input में 1011 कहीं नहीं है। कोई bit बदलकर देखें।');
}
$('mbits').onclick = e => { const t = e.target.closest('[data-m]'); if (!t) return; const i = +t.dataset.m; mb[i] ^= 1; drawMM(); $('mbits').children[i].focus(); };

/* ---------- 4. Verilog ---------- */
const VARS = [
 [tx('Correct code', 'सही code'), CODE_OK, [], tx('<p class="say hit">PASS: 0 errors in 500</p><p>The clocked block uses <code>&lt;=</code> and the combinational block uses <code>=</code>. <code>nxt = S0</code> is written first, so no path is left without a value.</p>', '<p class="say hit">PASS: 500 में 0 errors</p><p>Clock वाले block में <code>&lt;=</code>, combinational block में <code>=</code>। <code>nxt = S0</code> पहले ही लिखा है, इसलिए कोई रास्ता बिना value के नहीं बचता।</p>')],
 [tx('Mistake: latch', 'गलती: latch'), CODE_LATCH, ['S3: if'], tx('<p class="say miss">FAIL: every 1011 was missed</p><p>In S3, when <code>din = 1</code>, <code>nxt</code> gets no value, so it holds the old one. In hardware this is a latch. S4 is never assigned, so the machine can never get there. The compiler gave no error about this.</p>', '<p class="say miss">FAIL: हर 1011 छूट गया</p><p>S3 पर <code>din = 1</code> होने पर <code>nxt</code> को कोई value नहीं मिलती, इसलिए वह पुरानी value पकड़ लेता है। Hardware में यह latch है। S4 कभी लिखा ही नहीं गया, इसलिए मशीन वहाँ पहुँच नहीं सकती। Compiler ने इस पर कोई error नहीं दी।</p>')],
 [tx('Mistake: blocking', 'गलती: blocking'), CODE_BLOCK, ['state = '], tx('<p class="say hit">PASS: 0 errors in 500, and the code is still wrong</p><p>If another <code>posedge clk</code> block reads <code>state</code>, whether it gets the old or the new value depends on the simulator’s order. This is called a race condition. This small design has no second block, so the test could not catch it. <b>PASS only means that what was checked worked.</b></p>', '<p class="say hit">PASS: 500 में 0 errors, फिर भी code गलत है</p><p>अगर कोई दूसरा <code>posedge clk</code> block <code>state</code> पढ़ता है, तो उसे पुरानी value मिलेगी या नई, यह simulator के क्रम पर निर्भर होगा। इसे race condition कहते हैं। इस छोटे design में दूसरा block है ही नहीं, इसलिए test इसे पकड़ नहीं पाया। <b>PASS का मतलब सिर्फ इतना है कि जो जाँचा गया, वह चला।</b></p>')],
 [tx('Mistake: no reset', 'गलती: reset नहीं'), CODE_RESET, ['always @(posedge clk)', '    state <= nxt;'], tx('<p class="say miss">FAIL: only 1 error in 500, found = x at the very first check</p><p>After that, <code>default: nxt = S0</code> rescued the simulation and the problem was hidden. In a real chip, flip-flops can start with any value. If the testbench had used <code>!=</code> instead of <code>!==</code>, it would have missed even this x.</p>', '<p class="say miss">FAIL: 500 में सिर्फ 1 error, पहली ही जाँच में found = x</p><p>उसके बाद <code>default: nxt = S0</code> ने simulation को सँभाल लिया और problem छिप गई। असली chip में flip-flops किसी भी value से शुरू हो सकते हैं। Testbench में <code>!==</code> की जगह <code>!=</code> होता, तो यह x भी न पकड़ा जाता।</p>')]];
function drawCode(i) {
  $('ctabs').innerHTML = VARS.map((v, k) => `<button class="${k === i ? 'on' : 'plain'}" data-c="${k}" aria-pressed="${k === i}">${v[0]}</button>`).join('');
  $('code').innerHTML = VARS[i][1].split('\n').map(l => VARS[i][2].some(b => l.includes(b)) ? `<span class="bad">${esc(l)}</span>` : esc(l)).join('\n');
  $('cnote').innerHTML = VARS[i][3];
}
$('ctabs').onclick = e => { const t = e.target.closest('[data-c]'); if (t) { drawCode(+t.dataset.c); $('ctabs').children[+t.dataset.c].focus(); } };

/* ---------- 5. Lab ---------- */
const labT = () => [0,1,2,3,4].map(i => [S.lab.table[i*2], S.lab.table[i*2+1]]);
function drawLab() {
  $('ltab').innerHTML = [0,1,2,3,4].map(i => `<tr><th>S${i}</th>${[0,1].map(b => `<td><select id="l${i}${b}" data-l="${i*2+b}" aria-label="S${i}, bit ${b}"><option value="">${tx('Choose', 'चुनें')}</option>${[0,1,2,3,4].map(k => `<option value="${k}" ${S.lab.table[i*2+b] === String(k) ? 'selected' : ''}>S${k}</option>`).join('')}</select></td>`).join('')}</tr>`).join('');
  $('dia5').innerHTML = diagram(labT(), -1, null);
  if (S.lab.passed) labOk(); else $('lres').innerHTML = '';
}
const labOk = () => { $('lres').innerHTML = tx('<p class="say hit">Your machine matches the golden model on all 2046 inputs. Lab passed.</p><p>If two 5-state machines differ, the difference shows within 9 bits. So this check up to 10 bits is a full proof, not just a sample.</p>', '<p class="say hit">सभी 2046 inputs पर आपकी मशीन golden model से मेल खाती है। Lab पास।</p><p>5 states की दो मशीनें अलग हों, तो फर्क 9 bits के अंदर दिख जाता है। इसलिए 10 bits तक की यह जाँच सिर्फ नमूना नहीं, पूरा सबूत है।</p>'); };
$('ltab').onchange = e => { S.lab.table[+e.target.dataset.l] = e.target.value; S.lab.passed = false; $('dia5').innerHTML = diagram(labT(), -1, null); $('lres').innerHTML = ''; save(); marks(); };
$('check').onclick = () => {
  if (S.lab.table.some(x => x === '')) { $('lres').innerHTML = `<p class="say miss">${tx('Fill in all 10 boxes first.', 'पहले सभी 10 खाने भरें।')}</p>`; return; }
  const T = labT().map(r => r.map(Number)); S.lab.attempts++; let bad = null;
  for (let n = 1; n <= 10 && !bad; n++) for (let v = 0; v < 1 << n; v++) {
    const s = v.toString(2).padStart(n, '0'); let q = 0; for (const c of s) q = T[q][+c];
    if ((q === 4) !== s.endsWith('1101')) { let p = 0; bad = {s, got: +(q === 4), path: ['S0', ...[...s].map(c => 'S' + (p = T[p][+c]))]}; break; }
  }
  S.lab.passed = !bad;
  if (bad) $('lres').innerHTML = `<p class="say miss">${tx('Found a difference. Input:', 'फर्क मिला। Input:')} <span class="align">${bad.s}</span></p><p>${tx(`Path of your machine: ${bad.path.join(', ')}. At the end it gave found = ${bad.got}, and the golden model gave ${1 - bad.got}. Apply the "longest ending" rule at each step of this path to find the wrong arrow.`, `आपकी मशीन का रास्ता: ${bad.path.join(', ')}। अंत में उसने found = ${bad.got} दिया, golden model ने ${1 - bad.got}। इसी रास्ते पर हर कदम पर "सबसे लंबा अंत" वाला नियम लगाकर गलत arrow ढूँढें।`)}</p>`;
  else labOk();
  save(); marks();
};

/* ---------- 6. Quiz ---------- */
const Q = tx([
 ['An overlapping 1011 Moore detector is in S3 and 0 arrives. Next state?', ['S0','S1','S2','S4'], 2, 'The bits are 1010. They end in "10", which is how the pattern begins, so S2.'],
 ['How many times does an overlapping detector find 1011 in 1011011011?', ['1','2','3','4'], 2, 'The matches complete at bits 4, 7 and 10.'],
 ['Now you need a non-overlapping 1011 detector. Where should it go from S4 when 0 arrives?', ['S0','S1','S2','Stay in S4'], 0, 'After a match the old bits are forgotten. A 0 is no use as a new start, so S0.'],
 ['In a combinational block, one path of a case gives nxt no value. What does synthesis make?', ['Flip-flop','Latch','Tri-state buffer','Nothing, the block is removed'], 1, 'The old value must be held and there is no clock edge, so a latch.'],
 ['A signal with occasional glitches is a direct input of an FSM. Which output can show the glitch in the same cycle?', ['Moore output only','Registered output only','None of them','Mealy output'], 3, 'A Mealy output has a direct combinational path from input to output.'],
 ['An FSM passes all 500 random tests. What is the best conclusion?', ['The design is bug-free','No difference in the cases checked; you still need to look at coverage','Reset need not be tested','The code is synthesizable'], 1, 'In the blocking example the test passed and the code was still wrong.']], [
 ['Overlapping 1011 Moore detector S3 पर है और 0 आता है। अगली state?', ['S0','S1','S2','S4'], 2, 'Bits 1010 हैं। इनका अंत "10" pattern की शुरुआत है, इसलिए S2.'],
 ['1011011011 में overlapping detector कितनी बार 1011 पकड़ेगा?', ['1','2','3','4'], 2, 'Matches bit 4, 7 और 10 पर पूरे होते हैं।'],
 ['अब 1011 detector non-overlapping चाहिए। S4 पर 0 आए तो कहाँ जाना चाहिए?', ['S0','S1','S2','S4 पर ही'], 0, 'Match पूरा होते ही पुरानी bits भूल जानी हैं। नई शुरुआत में 0 किसी काम का नहीं, इसलिए S0.'],
 ['Combinational block में case के एक रास्ते पर nxt को value नहीं दी। Synthesis में क्या बनेगा?', ['Flip-flop','Latch','Tri-state buffer','कुछ नहीं, block हट जाएगा'], 1, 'पुरानी value पकड़नी है और clock edge नहीं है, इसलिए latch.'],
 ['एक signal में बीच-बीच में glitch आते हैं और वह सीधे FSM का input है। किस output पर glitch उसी cycle में दिख सकता है?', ['सिर्फ Moore output','सिर्फ registered output','किसी पर नहीं','Mealy output'], 3, 'Mealy output में input से output तक सीधा combinational रास्ता होता है।'],
 ['एक FSM सारे 500 random tests में PASS है। सबसे सही निष्कर्ष?', ['Design bug-free है','जाँचे गए मामलों में फर्क नहीं दिखा; coverage देखनी होगी','Reset की जाँच ज़रूरी नहीं','Code synthesizable है'], 1, 'Blocking वाले उदाहरण में test पास था और code फिर भी गलत था।']]);
function drawQuiz(show) {
  $('quiz').innerHTML = Q.map((q, i) => `<fieldset><legend>${i+1}. ${q[0]}</legend>${q[1].map((o, k) => `<label for="q${i}${k}"><input type="radio" id="q${i}${k}" name="q${i}" value="${k}" ${S.quiz.pick[i] === k ? 'checked' : ''}><span>${o}</span></label>`).join('')}<div>${show ? `<b class="${S.quiz.pick[i] === q[2] ? 'hit' : 'miss'}">${S.quiz.pick[i] === q[2] ? tx('Correct.', 'सही।') : tx('Correct answer: ', 'सही जवाब: ') + q[1][q[2]] + '.'}</b> ${q[3]}` : ''}</div></fieldset>`).join('');
  $('qgo').textContent = show ? tx('Try again', 'फिर से कोशिश करें') : tx('Check answers', 'जवाब जाँचें'); shown = show;
}
let shown = false;
$('quiz').onchange = e => { if (shown) { drawQuiz(true); return; } S.quiz.pick[+e.target.name.slice(1)] = +e.target.value; save(); };
$('qgo').onclick = () => {
  if (shown) { S.quiz.pick = {}; save(); drawQuiz(false); $('qres').textContent = ''; return; }
  const left = Q.filter((_, i) => S.quiz.pick[i] == null).length; if (left) { $('qres').textContent = tx(`${left} questions left.`, `${left} सवाल बाकी हैं।`); return; }
  const sc = Q.filter((q, i) => S.quiz.pick[i] === q[2]).length; S.quiz.attempts++;
  if (S.quiz.first == null) { S.quiz.first = sc; S.quiz.firstWrong = Q.map((q, i) => S.quiz.pick[i] === q[2] ? 0 : i + 1).filter(Boolean); }
  S.quiz.best = Math.max(S.quiz.best, sc); save(); drawQuiz(true); marks();
  $('qres').textContent = `${tx(`${sc} of 6 correct.`, `6 में से ${sc} सही।`)} ${sc >= 5 ? tx('Quiz passed.', 'Quiz पास।') : tx('Read the reasons, then try again.', 'गलत सवालों की वजह पढ़ें, फिर दोबारा करें।')}`;
};

/* ---------- 7. Finish ---------- */
const F = ['f-out','f-why','f-hard','f-conf','f-note'];
F.forEach(id => $(id).addEventListener('input', () => { S.form[id] = $(id).value; save(); todo(); }));
const need = () => [[S.lab.passed, tx('Lab: pass the 1101 machine', 'Lab: 1101 मशीन पास करें')], [S.quiz.best >= 5, tx('Quiz: at least 5 of 6 correct', 'Quiz: 6 में से कम से कम 5 सही')], [/RESULT\s+PASS\b.*errors=0\b/.test(S.form['f-out'] || ''), tx('Paste the RESULT PASS line from the simulator', 'Simulator से RESULT PASS वाली line चिपकाएँ')], [(S.form['f-why'] || '').trim().length >= 25, tx('Write the reason for S4 in your own words', 'S4 वाला कारण अपने शब्दों में लिखें')], [S.form['f-hard'] && S.form['f-conf'], tx('Choose both feedback answers', 'दोनों feedback चुनें')]].filter(x => !x[0]).map(x => x[1]);
function todo() { const n = need(); $('todo').innerHTML = n.map(x => `<li>${x}</li>`).join(''); $('submit').disabled = n.length > 0; }
function finish(status) {
  S.status = status; S.submittedAt = Date.now(); S.onTime = S.submittedAt <= DUE.getTime(); save(); clearTimeout(timer); push(); final(); marks(); $('final').scrollIntoView({block:'center'});
}
function final() {
  if (!S.submittedAt) { $('final').innerHTML = ''; return; }
  const full = S.status === 'complete', line = full ? tx('Day 1 complete', 'Day 1 पूरा') : tx('Day 1 needs help', 'Day 1 में मदद चाहिए');
  const sum = tx(`${line}. Lab ${S.lab.passed ? 'passed' : 'not passed'} (${S.lab.attempts} checks), first quiz score ${S.quiz.first ?? '-'}/6, best ${S.quiz.best}/6, ${Math.round(S.activeSec / 60)} minutes, ${S.onTime ? 'on time' : 'late'}.`, `${line}. Lab ${S.lab.passed ? 'पास' : 'बाकी'} (${S.lab.attempts} जाँच), quiz पहली बार ${S.quiz.first ?? '-'}/6, सबसे अच्छा ${S.quiz.best}/6, ${Math.round(S.activeSec / 60)} मिनट, ${S.onTime ? 'समय पर' : 'समय के बाद'}.`);
  $('final').innerHTML = `<h4>${full ? (S.onTime ? tx('Day 1 complete, on time', 'Day 1 पूरा, समय पर') : tx('Day 1 complete, after the target time', 'Day 1 पूरा, तय समय के बाद')) : tx('Your work so far is recorded', 'अभी तक का काम दर्ज हो गया')}</h4><p id="sum">${esc(sum)}</p><p>${tx('Send this line to Claude in the project thread so the next lessons can adapt to you.', 'यह line Claude को project के thread में भेजें, ताकि आगे के पाठ आपके हिसाब से बदलें।')} <a href="day.html?d=2" style="color:inherit;font-weight:700">${tx('Open Day 2', 'Day 2 खोलें')}</a></p><div class="bar"><button class="on" id="cps" type="button">${tx('Copy line', 'Line copy करें')}</button></div>`;
  $('cps').onclick = () => copy(sum, $('cps'));
}
async function copy(t, b) { const o = b.textContent; try { await navigator.clipboard.writeText(t); b.textContent = tx('Copied', 'Copy हो गया'); } catch { b.textContent = tx('Could not copy, select the text instead', 'Copy नहीं हुआ, text चुनकर copy करें'); } setTimeout(() => { b.textContent = o; }, 2000); }
$('fb').onsubmit = e => { e.preventDefault(); if (!need().length) finish('complete'); };
$('help').onclick = () => finish('needs_help');
$('cp').textContent = CODE_PORTS; $('ct').textContent = CODE_TB;
document.querySelectorAll('[data-copy]').forEach(b => { b.onclick = () => copy(b.dataset.copy === 'p' ? CODE_PORTS : CODE_TB, b); });

/* ---------- Route, time and views ---------- */
const done = k => k === 'lab' ? S.lab.passed : k === 'quiz' ? S.quiz.best >= 5 : k === 'done' ? S.status === 'complete' : S.seen.includes(k);
function marks() {
  $('route').innerHTML = STEPS.map(([k, n], i) => `<li class="${i <= S.step ? 'past' : ''} ${done(k) ? 'ok' : ''}"><button data-g="${i}" aria-label="${n}" ${i === S.step ? 'aria-current="step"' : ''}><i>${i+1}</i>${n}</button></li>`).join('');
  todo();
}
function go(i, user) {
  if (user && i > S.step) { const k = STEPS[S.step][0]; if (!S.seen.includes(k)) S.seen.push(k); }
  S.step = Math.max(0, Math.min(STEPS.length - 1, i)); if (user) { touch(); save(); }
  document.querySelectorAll('[data-s]').forEach(x => { x.hidden = x.dataset.s !== STEPS[S.step][0]; });
  $('prev').disabled = S.step === 0; $('next').style.visibility = S.step === STEPS.length - 1 ? 'hidden' : ''; marks();
  if (user) $('route').scrollIntoView({block:'start'});
}
$('route').onclick = e => { const t = e.target.closest('[data-g]'); if (t) go(+t.dataset.g, true); };
$('prev').onclick = () => go(S.step - 1, true); $('next').onclick = () => go(S.step + 1, true);
let act = 0; function touch() { act = Date.now(); if (!S.startedAt) { S.startedAt = act; save(); } }
['pointerdown','keydown','scroll'].forEach(x => addEventListener(x, e => { if (e.isTrusted) act = Date.now(); }, {passive:true}));
setInterval(() => { if (S.startedAt && !S.submittedAt && !document.hidden && Date.now() - act < 180000) { S.activeSec += 15; if (S.activeSec % 60 === 0) save(); else local(); } }, 15000);
function restore() { F.forEach(id => { $(id).value = S.form[id] || ''; }); drawLab(); drawQuiz(false); ruleScore(); final(); go(S.step); }
$('due').textContent = tx('Day 1 target: Saturday 26 December, by 9 PM IST', 'Day 1 का लक्ष्य: शनिवार 26 दिसंबर, रात 9 बजे तक');
drawRun(); drawRule(); drawMM(); drawCode(0); restore(); connect();
}
