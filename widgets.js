// Interactive figures. Each widget takes (box, arg) and runs itself.
const slider = (id, label, min, max, step, val, unit) => `<div><label for="${id}">${label}: <output id="${id}o">${val}</output> ${unit}</label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"></div>`;
const onSlide = (box, fn) => { const run = () => { const v = {}; box.querySelectorAll('input[type=range]').forEach(i => { v[i.id] = +i.value; $(i.id + 'o').textContent = i.value; }); fn(v); }; box.addEventListener('input', run); run(); };
const r2 = x => Math.round(x * 100) / 100;
const W = {
  // Async against sync reset
  reset(box) {
    let at = 3, len = 1;
    box.innerHTML = `<div class="sl">${slider('ra', tx('When reset goes low (half cycles)', 'Reset कब दबे (आधे cycle में)'), 1, 9, 1, 3, '')}${slider('rl', tx('How long it stays low (half cycles)', 'कितने आधे cycle दबा रहे'), 1, 6, 1, 1, '')}</div><div class="scroll" id="rw"></div><p class="say" id="rs"></p>`;
    onSlide(box, v => { at = v.ra; len = v.rl; const n = 8, low = h => h >= at && h < at + len, H = n * 2;
      const run = as => { let q = 1; const o = []; for (let h = 0; h < H; h++) { if (as && low(h)) q = 0; if (h % 2 === 0 && h) q = low(h) ? 0 : 1; o.push(q); } return o; };
      const A = run(true), B = run(false), U = 34, L = 92;
      const line = (a, y, c) => `<path d="${a.map((b, i) => `${i ? 'V' : 'M' + L + ' '}${b ? y : y + 24}H${L + (i + 1) * U}`).join('')}" fill="none" stroke="${c}" stroke-width="3"/>`;
      const rows = [['clk', [...Array(H)].map((_, i) => +(i % 2 === 0)), 'var(--ink)'], ['rst_n', [...Array(H)].map((_, i) => +!low(i)), 'var(--red)'], ['async q', A, 'var(--green)'], ['sync q', B, 'var(--blue)']];
      $('rw').innerHTML = `<svg width="${L + H * U + 4}" height="176" role="img" aria-label="Reset waveform">${rows.map((r, i) => `<text x="0" y="${i * 44 + 26}">${r[0]}</text>${line(r[1], i * 44 + 8, r[2])}`).join('')}</svg>`;
      const sees = B.includes(0);
      $('rs').textContent = sees ? tx('Both flops were reset: the async one at once, the sync one at the next rising edge.', 'दोनों flops reset हुए। Async वाला तुरंत, sync वाला अगली rising edge पर।') : tx('Reset was not low at any rising edge. The sync flop never saw it. The async flop was reset.', 'Reset किसी rising edge पर दबा हुआ नहीं था। Sync flop ने उसे देखा ही नहीं, async flop reset हो गया।');
    });
  },
  // Setup and hold slack
  timing(box) {
    box.innerHTML = `<div class="sl">${slider('tc', 'Clock period', 1, 10, .1, 5, 'ns')}${slider('tq', 'Clock-to-Q', .1, 1, .05, .3, 'ns')}${slider('td', 'Combinational delay', 0, 9, .1, 3, 'ns')}${slider('ts', 'Setup time', .05, 1, .05, .2, 'ns')}${slider('th', 'Hold time', .05, 1, .05, .1, 'ns')}${slider('sk', tx('Skew (capture clock delay)', 'Skew (capture clock की देरी)'), -1, 1, .1, 0, 'ns')}</div><svg id="tv" width="100%" height="150" role="img" aria-label="Setup and hold"></svg><p class="big" id="t1"></p><p class="big" id="t2"></p>`;
    onSlide(box, v => { const arr = v.tq + v.td, cap = v.tc + v.sk, su = r2(cap - v.ts - arr), ho = r2(arr - v.sk - v.th), w = $('tv').clientWidth || 600, X = t => 20 + (t + 1) / 12.5 * (w - 40), bar = (a, b, y, c) => `<rect x="${X(Math.min(a, b))}" y="${y}" width="${Math.max(2, Math.abs(X(b) - X(a)))}" height="24" rx="4" fill="${c}"/>`;
      $('tv').innerHTML = `${bar(0, v.tq, 34, 'var(--ink)')}${bar(v.tq, arr, 34, 'var(--blue)')}${bar(cap - v.ts, cap, 84, 'var(--red)')}${bar(v.sk, v.sk + v.th, 84, 'var(--amber)')}<path d="M${X(0)} 20V120M${X(cap)} 20V120" stroke="var(--ink)" stroke-width="2" stroke-dasharray="5 4"/><text x="${X(0)}" y="14" text-anchor="middle">launch</text><text x="${X(cap)}" y="14" text-anchor="middle">capture</text><text x="${X(0) + 4}" y="76">${tx('data path', 'data का रास्ता')}</text><text x="${X(v.sk)}" y="128">hold</text><text x="${X(cap)}" y="128" text-anchor="end">setup</text>`;
      const f = (id, n, s) => { $(id).className = 'big ' + (s >= 0 ? 'hit' : 'miss'); $(id).textContent = `${n} slack = ${s} ns, ${s >= 0 ? tx('met', 'ठीक') : 'violation'}`; }; f('t1', 'Setup', su); f('t2', 'Hold', ho); });
  },
  // MTBF
  mtbf(box) {
    box.innerHTML = `<div class="sl">${slider('fc', 'Clock', 50, 1000, 10, 400, 'MHz')}${slider('fd', tx('Data change rate', 'Data बदलने की दर'), 1, 200, 1, 50, 'MHz')}${slider('ta', tx('Flop tau', 'Flop का tau'), 10, 60, 1, 30, 'ps')}${slider('nf', 'Synchronizer flops', 1, 3, 1, 2, '')}</div><p class="big" id="mt"></p><p id="mn"></p>`;
    onSlide(box, v => { const T = 1e6 / v.fc, tr = v.nf === 1 ? .1 * T : (v.nf - 1) * T * .9, lg = (tr / v.ta) / Math.LN10 - Math.log10(20e-12 * v.fc * 1e6 * v.fd * 1e6), yr = lg - Math.log10(3.156e7);
      $('mt').textContent = 'MTBF: ' + (lg < 0 ? tx('under a second', 'एक second से कम') : yr < 0 ? (lg < 3.56 ? Math.round(10 ** lg) + ' seconds' : Math.round(10 ** (lg - 3.556)) + tx(' hours', ' घंटे')) : yr < 4 ? Math.round(10 ** yr) + tx(' years', ' साल') : tx('about 10 to the power ', 'करीब 10 की घात ') + Math.floor(yr) + tx(' years', ' साल'));
      $('mn').textContent = tx(`Settling time: ${Math.round(tr)} ps, or ${r2(tr / v.ta)} times tau. This assumes T0 = 20 ps and 10% of the period spent on setup and routing. Real values come from the library.`, `Settle होने का समय: ${Math.round(tr)} ps, यानी tau का ${r2(tr / v.ta)} गुना। यहाँ T0 = 20 ps और period का 10% setup व routing में माना है। असली मान library से आते हैं।`); });
  },
  // FIFO pointers and flags. arg.naive: 3-bit pointers only
  fifo(box, arg = {}) {
    let w = 0, r = 0, n = 0, mem = Array(8).fill(null), msg = tx('Start writing.', 'लिखना शुरू करें।'), naive = !!arg.naive;
    const draw = () => { const wi = w % 8, ri = r % 8, same = wi === ri, wrap = (w >> 3) % 2 !== (r >> 3) % 2, full = naive ? same && false : same && wrap, empty = naive ? same : same && !wrap;
      box.innerHTML = `${arg.toggle ? `<div class="bar"><button class="${naive ? 'on' : 'plain'}" data-a="n">3-bit pointers</button><button class="${naive ? 'plain' : 'on'}" data-a="x">4-bit pointers</button></div>` : ''}<div class="cells">${mem.map((m, i) => `<div class="${m != null && w - r > (i - ri + 8) % 8 ? 'full' : ''}">${m ?? '·'}</div>`).join('')}${mem.map((_, i) => `<i>${i === wi ? 'W ' : ''}${i === ri ? 'R' : ''}</i>`).join('')}</div>
      <p class="big">wptr ${(w % (naive ? 8 : 16)).toString(2).padStart(naive ? 3 : 4, '0')}, rptr ${(r % (naive ? 8 : 16)).toString(2).padStart(naive ? 3 : 4, '0')}</p><p>${tx(`Really holds ${w - r} entries, empty = ${+empty}, full = ${naive ? 'cannot be known' : +full}`, `असल में ${w - r} entries, empty = ${+empty}, full = ${naive ? 'पता नहीं चल सकता' : +full}`)}</p><div class="bar"><button class="zero" data-a="w">Write</button><button class="one" data-a="r">Read</button><button class="plain" data-a="0">Reset</button></div><p class="say" aria-live="polite">${msg}</p>`;
      box.st = {full, empty}; };
    box.onclick = e => { const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return; const {full, empty} = box.st;
      if (a === '0' || a === 'n' || a === 'x') { w = r = n = 0; mem = Array(8).fill(null); msg = tx('Empty FIFO.', 'खाली FIFO।'); if (a === 'n') naive = true; if (a === 'x') naive = false; }
      if (a === 'w') { if (w - r === 8) { if (naive) msg = tx('The FIFO is full, but the pointers are equal, so empty = 1. That is the ambiguity.', 'FIFO भरा है पर pointers बराबर हैं, इसलिए empty = 1 दिख रहा है। यही अस्पष्टता है।'); else msg = tx('Full, so the write was blocked.', 'Full है, write रोका गया।'); } else { mem[w % 8] = String.fromCharCode(65 + n++ % 26); w++; msg = w - r === 8 ? tx('Eighth entry written. Look at the pointers.', 'आठवीं entry लिखी गई। Pointers को देखें।') : tx('Written, wptr moved up by one.', 'लिखा, wptr एक आगे।'); } }
      if (a === 'r') { if (empty) msg = naive && w - r === 8 ? tx('There is data, but empty = 1 blocked the read.', 'Data है, पर empty = 1 होने से read रुक गया।') : tx('Empty, so the read was blocked.', 'Empty है, read रोका गया।'); else { msg = tx(`Read ${mem[r % 8]}, rptr moved up by one.`, `${mem[r % 8]} पढ़ा, rptr एक आगे।`); r++; } }
      draw(); box.querySelector(`[data-a="${a}"]`)?.focus(); };
    draw();
  },
  // Synchronizer waveform
  sync2(box) {
    let d = [0, 0, 1, 1, 1, 0, 0, 1, 0, 0];
    const draw = () => { const f1 = [0], f2 = [0]; d.forEach((x, i) => { f2.push(f1[i]); f1.push(x); });
      box.innerHTML = `<div class="bar bits">${d.map((b, i) => `<button class="${b ? 'one' : 'zero'}" data-i="${i}" aria-label="cycle ${i + 1}">${b}</button>`).join('')}</div><div class="scroll">${wave([['clk', 'clk'], ['async d', 'bit', [...d, null], 'var(--red)'], ['flop 1', 'bit', f1, 'var(--ink)'], ['flop 2', 'bit', f2, 'var(--green)']], 11)}</div>`; };
    box.onclick = e => { const i = e.target.closest('[data-i]')?.dataset.i; if (i == null) return; d[i] ^= 1; draw(); box.querySelector(`[data-i="${i}"]`).focus(); }; draw();
  },
  // Step through: arg.frames = [[html, caption], ...]
  frames(box, {frames}) {
    let i = 0;
    const draw = () => { box.innerHTML = `${frames[i][0]}<p class="say" aria-live="polite">${frames[i][1]}</p><div class="bar"><button class="plain" data-f="-1" ${i ? '' : 'disabled'}>${tx('Back', 'पीछे')}</button><button class="go" data-f="1" ${i < frames.length - 1 ? '' : 'disabled'}>${tx('Next', 'आगे')}</button><span style="align-self:center">${i + 1} / ${frames.length}</span></div>`; };
    box.onclick = e => { const f = e.target.closest('[data-f]')?.dataset.f; if (!f) return; i += +f; draw(); (box.querySelector(`[data-f="${f}"]:not(:disabled)`) || box.querySelector('[data-f]:not(:disabled)')).focus(); };
    draw();
  },
  // Three paths, the slowest sets the frequency
  paths(box) {
    box.innerHTML = `<div class="sl">${slider('p1', tx('Path A logic', 'रास्ता A की logic'), .5, 9, .1, 3, 'ns')}${slider('p2', tx('Path B logic', 'रास्ता B की logic'), .5, 9, .1, 6.5, 'ns')}${slider('p3', tx('Path C logic', 'रास्ता C की logic'), .5, 9, .1, 2, 'ns')}</div><div id="pb"></div><p class="big" id="pf"></p>`;
    onSlide(box, v => { const a = [v.p1, v.p2, v.p3].map(x => r2(x + .5)), m = Math.max(...a); $('pb').innerHTML = a.map((x, i) => `<p style="margin:6px 0;max-width:none">${'ABC'[i]}: ${x} ns<span style="display:block;height:18px;border-radius:4px;width:${x * 10}%;background:var(--${x === m ? 'red' : 'blue'})"></span></p>`).join(''); $('pf').textContent = tx(`Minimum period ${m} ns, maximum ${Math.round(1000 / m)} MHz`, `कम से कम period ${m} ns, अधिकतम ${Math.round(1000 / m)} MHz`); });
  },
  // Clock gating: plain AND against latch and AND
  gate(box) {
    box.innerHTML = `<div class="sl">${slider('ge', tx('When enable rises (quarter cycles)', 'Enable कब बदले (चौथाई cycle में)'), 1, 14, 1, 5, '')}${slider('gl', tx('How long it stays 1', 'कितनी देर 1 रहे'), 1, 14, 1, 7, '')}</div><div class="scroll" id="gw"></div><p class="say" id="gs"></p>`;
    onSlide(box, v => { const H = 28, U = 20, L = 110, ck = i => +(i % 4 < 2), en = i => +(i >= v.ge && i < v.ge + v.gl); let q = 0; const A = [], B = []; for (let i = 0; i < H; i++) { if (!ck(i)) q = en(i); A.push(ck(i) & en(i)); B.push(ck(i) & q); }
      const line = (a, y, c) => `<path d="${a.map((b, i) => `${i ? 'V' : 'M' + L + ' '}${b ? y : y + 24}H${L + (i + 1) * U}`).join('')}" fill="none" stroke="${c}" stroke-width="3"/>`;
      const rows = [['clk', [...Array(H)].map((_, i) => ck(i)), 'var(--ink)'], ['enable', [...Array(H)].map((_, i) => en(i)), 'var(--blue)'], [tx('AND only', 'सिर्फ AND'), A, 'var(--red)'], ['latch + AND', B, 'var(--green)']];
      $('gw').innerHTML = `<svg width="${L + H * U + 4}" height="176" role="img" aria-label="Clock gating waveform">${rows.map((r, i) => `<text x="0" y="${i * 44 + 26}">${r[0]}</text>${line(r[1], i * 44 + 8, r[2])}`).join('')}</svg>`;
      const cut = A.some((x, i) => x && (i % 4 === 0 ? !A[i + 1] : !A[i - 1])); $('gs').textContent = cut ? tx('The AND-only clock has a cut pulse. A flop may or may not treat it as a clock.', 'AND वाली clock में अधूरा pulse है। Flop उसे clock मान भी सकता है और नहीं भी।') : tx('At this moment AND is clean too, but the pulse is cut as soon as enable shifts a little.', 'इस समय पर AND भी साफ़ है, पर enable थोड़ा खिसकते ही pulse कट जाएगा।'); });
  },
  // Sampling binary and Gray counters mid-change
  gray(box) {
    let n = 3; const g = x => x ^ (x >> 1), b4 = x => x.toString(2).padStart(4, '0');
    const mix = (a, b) => { const o = new Set(); for (let m = 0; m < 16; m++) o.add((a & ~m) | (b & m)); return [...o]; };
    const draw = () => { const k = (n + 1) % 16, B = mix(n, k), G = mix(g(n), g(k)); box.innerHTML = `<p class="big">${tx(`${n} to ${k}`, `${n} से ${k}`)}</p><div class="two"><div><h4>Binary</h4><p class="align">${b4(n)}, ${b4(k)}</p><p>${tx(`Read mid-change, ${B.length} possible values: ${B.sort((x, y) => x - y).join(', ')}`, `बीच में पढ़ने पर ${B.length} संभव मान: ${B.sort((x, y) => x - y).join(', ')}`)}</p></div><div><h4>Gray</h4><p class="align">${b4(g(n))}, ${b4(g(k))}</p><p>${tx(`Only ${G.length} possible values: the old ${n} or the new ${k}`, `संभव मान सिर्फ ${G.length}: पुराना ${n} या नया ${k}`)}</p></div></div><div class="bar"><button class="go" data-n="1">${tx('Next', 'अगला')}</button><button class="plain" data-n="7">${tx('Show 7 to 8', '7 से 8 देखें')}</button></div>`; };
    box.onclick = e => { const a = e.target.closest('[data-n]')?.dataset.n; if (!a) return; n = a === '7' ? 7 : (n + 1) % 16; draw(); box.querySelector(`[data-n="${a}"]`).focus(); }; draw();
  },
  // Round robin next to fixed priority
  arb(box) {
    let req = [1, 1, 0, 1], last = 3, rr = [0, 0, 0, 0], fx = [0, 0, 0, 0], msg = tx('Choose requests, then press Clock.', 'Requests चुनकर clock दें।');
    const draw = () => { box.innerHTML = `<div class="bar bits">${req.map((r, i) => `<button class="${r ? 'one' : 'plain'}" data-q="${i}" aria-pressed="${!!r}" style="width:auto;padding:0 12px">req ${i}</button>`).join('')}</div><div class="bar"><button class="go" data-q="c">Clock</button><button class="plain" data-q="z">Reset</button></div><p class="say" aria-live="polite">${msg}</p><div class="two"><div><h4>${tx('Round robin: grants so far', 'Round robin: कितनी बार मिला')}</h4><p class="align">${rr.join(' / ')}</p></div><div><h4>${tx('Fixed: grants so far', 'Fixed: कितनी बार मिला')}</h4><p class="align">${fx.join(' / ')}</p></div></div>`; };
    box.onclick = e => { const q = e.target.closest('[data-q]')?.dataset.q; if (q == null) return;
      if (q === 'z') { last = 3; rr = [0, 0, 0, 0]; fx = [0, 0, 0, 0]; msg = tx('Counts cleared.', 'गिनती शून्य।'); } else if (q === 'c') { const w = [1, 2, 3, 4].map(k => (last + k) % 4).find(i => req[i]), f = req.indexOf(1); if (f < 0) msg = tx('No requests.', 'कोई request नहीं।'); else { rr[w]++; fx[f]++; last = w; msg = tx(`Round robin chose ${w}, fixed chose ${f}.`, `Round robin ने ${w} को चुना, fixed ने ${f} को।`); } } else req[q] ^= 1;
      draw(); box.querySelector(`[data-q="${q}"]`).focus(); }; draw();
  }
};
/* SystemVerilog figures (Days 27 to 46) */
Object.assign(W, {
  // fork ... join, join_any, join_none: when does the parent go on?
  forkj(box) {
    let kind = 'join', v = {ka: 3, kb: 7, kc: 5};
    box.innerHTML = `<div class="sl">${slider('ka', tx('Thread A', 'Thread A'), 1, 9, 1, 3, 'ns')}${slider('kb', tx('Thread B', 'Thread B'), 1, 9, 1, 7, 'ns')}${slider('kc', tx('Thread C', 'Thread C'), 1, 9, 1, 5, 'ns')}</div><div class="bar" id="kk"></div><div id="kd"></div><p class="say" id="ks" aria-live="polite"></p>`;
    const draw = () => { const t = [v.ka, v.kb, v.kc], go = kind === 'join' ? Math.max(...t) : kind === 'join_any' ? Math.min(...t) : 0, left = t.filter(x => x > go).length;
      $('kk').innerHTML = ['join', 'join_any', 'join_none'].map(k => `<button class="${k === kind ? 'on' : 'plain'}" data-q="${k}" aria-pressed="${k === kind}">${k}</button>`).join('');
      const bar = (n, from, to, c) => `<p style="margin:6px 0;max-width:none">${n}<span style="display:block;height:18px;border-radius:4px;margin-left:${from * 10}%;width:${(to - from) * 10}%;min-width:3px;background:var(--${c})"></span></p>`;
      $('kd').innerHTML = t.map((x, i) => bar('ABC'[i], 0, x, 'blue')).join('') + bar(tx('Parent after the fork', 'Fork के बाद parent'), go, 10, 'green');
      $('ks').textContent = tx(`The parent goes on at ${go} ns. Threads still running then: ${left}.`, `Parent ${go} ns पर आगे बढ़ता है। तब भी चल रहे threads: ${left}.`); };
    onSlide(box, x => { v = x; draw(); });
    box.onclick = e => { const q = e.target.closest('[data-q]')?.dataset.q; if (q) { kind = q; draw(); } }; draw();
  },
  // rand next to randc
  bag(box) {
    let r = [], c = [], left = [];
    const draw = () => { box.innerHTML = `<div class="bar"><button class="go" data-q="1">${tx('Randomize', 'Randomize करें')}</button><button class="plain" data-q="z">Reset</button></div><h4>rand bit [1:0]</h4><p class="align big">${r.join(' ') || '-'}</p><h4>randc bit [1:0]</h4><p class="align big">${c.map((x, i) => x + (i % 4 === 3 ? ' |' : '')).join(' ') || '-'}</p><p class="say" aria-live="polite">${left.length ? tx(`randc still has these left in this round: ${[...left].sort().join(', ')}`, `इस चक्कर में randc के पास बचे मान: ${[...left].sort().join(', ')}`) : tx('A new round begins: all four values are available.', 'नया चक्कर शुरू: चारों मान उपलब्ध हैं।')}</p>`; };
    box.onclick = e => { const q = e.target.closest('[data-q]')?.dataset.q; if (!q) return; if (q === 'z' || r.length >= 16) { r = []; c = []; left = []; } if (q === '1') { if (!left.length) left = [0, 1, 2, 3]; r.push(rnd(0, 3)); c.push(left.splice(rnd(0, left.length - 1), 1)[0]); } draw(); }; draw();
  },
  // dist weights
  dist(box) {
    let v = {dr: 70, dw: 25, di: 5}, n = [0, 0, 0];
    box.innerHTML = `<div class="sl">${slider('dr', tx('READ weight', 'READ का weight'), 0, 100, 5, 70, '')}${slider('dw', tx('WRITE weight', 'WRITE का weight'), 0, 100, 5, 25, '')}${slider('di', tx('IDLE weight', 'IDLE का weight'), 0, 100, 5, 5, '')}</div><div class="bar"><button class="go" data-q="1">${tx('100 randomize calls', '100 बार randomize')}</button></div><div id="dd"></div><p class="say" id="ds" aria-live="polite"></p>`;
    const draw = () => { const w = [v.dr, v.dw, v.di], s = w[0] + w[1] + w[2], t = n[0] + n[1] + n[2]; $('dd').innerHTML = ['READ', 'WRITE', 'IDLE'].map((k, i) => `<p style="margin:6px 0;max-width:none">${k}: ${tx('expected', 'अपेक्षित')} ${s ? r2(100 * w[i] / s) : 0}%, ${tx('got', 'मिला')} ${t ? r2(100 * n[i] / t) : 0}%<span style="display:block;height:18px;border-radius:4px;min-width:2px;width:${t ? 100 * n[i] / t : 0}%;background:var(--${['blue', 'red', 'green'][i]})"></span></p>`).join('');
      $('ds').textContent = !s ? tx('All weights are 0, so nothing can be chosen and randomize() fails.', 'सारे weights 0 हैं, इसलिए कुछ नहीं चुना जा सकता और randomize() fail होगा।') : t ? tx(`${t} calls so far. The more calls, the closer the result.`, `अब तक ${t} बार। जितनी ज़्यादा बार, नतीजा उतना पास।`) : tx('Set the weights, then press the button.', 'Weights चुनें, फिर button दबाएँ।'); };
    onSlide(box, x => { v = x; n = [0, 0, 0]; draw(); });
    box.onclick = e => { if (!e.target.closest('[data-q]')) return; const w = [v.dr, v.dw, v.di], s = w[0] + w[1] + w[2]; if (s) for (let i = 0; i < 100; i++) { let x = Math.random() * s, k = 0; while (x >= w[k]) x -= w[k++]; n[k]++; } draw(); }; draw();
  },
  // Bounded mailbox: put blocks when full, get blocks when empty
  mbox(box) {
    let q = [], n = 0, putW = null, getW = false, msg = tx('The mailbox is empty and has room for 3.', 'Mailbox खाली है और इसमें 3 की जगह है।');
    const draw = () => { box.innerHTML = `<div class="bar"><button class="one" data-q="1" ${putW !== null ? 'disabled' : ''}>put()</button><button class="zero" data-q="g" ${getW ? 'disabled' : ''}>get()</button><button class="plain" data-q="z">Reset</button></div><p class="align big">[ ${[0, 1, 2].map(i => q[i] ?? '_').join(' | ')} ]</p><p>Generator: ${putW !== null ? tx(`waiting to put ${putW}`, `${putW} डालने के इंतज़ार में`) : tx('running', 'चल रहा है')}<br>Driver: ${getW ? tx('waiting for an item', 'item के इंतज़ार में') : tx('running', 'चल रहा है')}</p><p class="say" aria-live="polite">${msg}</p>`; };
    box.onclick = e => { const b = e.target.closest('[data-q]')?.dataset.q; if (!b) return;
      if (b === 'z') { q = []; n = 0; putW = null; getW = false; msg = tx('Empty again.', 'फिर से खाली।'); }
      else if (b === '1') { const x = 'T' + n++; if (getW) { getW = false; msg = tx(`${x} went in, and the waiting driver took it at once.`, `${x} आया और इंतज़ार कर रहे driver ने तुरंत ले लिया।`); } else if (q.length === 3) { putW = x; msg = tx('Full: put() blocks, so the generator waits.', 'भरा है: put() रुक गया, generator इंतज़ार करेगा।'); } else { q.push(x); msg = tx(`${x} is in the mailbox.`, `${x} mailbox में है।`); } }
      else if (q.length) { const x = q.shift(); msg = tx(`The driver took ${x}.`, `Driver ने ${x} लिया।`); if (putW !== null) { q.push(putW); msg += tx(` That made room, so ${putW} went in.`, ` जगह बनी, इसलिए ${putW} अंदर गया।`); putW = null; } }
      else { getW = true; msg = tx('Empty: get() blocks, so the driver waits.', 'खाली है: get() रुक गया, driver इंतज़ार करेगा।'); } draw(); }; draw();
  },
  // Handles: shallow and deep copy
  copy(box) {
    let deep = false, a = {len: 4, id: 7}, b = null, msg = tx('One packet, one header.', 'एक packet, एक header।');
    const obj = (t, l, h) => `<div><h4>${t}</h4><p class="align">len = ${l}<br>h &rarr; ${h}</p></div>`;
    const draw = () => { box.innerHTML = `<div class="bar"><button class="${deep ? 'plain' : 'on'}" data-q="s" aria-pressed="${!deep}">${tx('Shallow', 'Shallow')}</button><button class="${deep ? 'on' : 'plain'}" data-q="d" aria-pressed="${deep}">${tx('Deep', 'Deep')}</button><button class="go" data-q="c">b = a.copy()</button><button class="plain" data-q="1" ${b ? '' : 'disabled'}>b.len = 99</button><button class="plain" data-q="h" ${b ? '' : 'disabled'}>b.h.id = 99</button></div><div class="two">${obj('a', a.len, 'H1')}${b ? obj('b', b.len, b.own ? 'H2' : 'H1') : ''}</div><p class="align big">H1.id = ${a.id}${b?.own ? `, H2.id = ${b.id}` : ''}</p><p class="say" aria-live="polite">${msg}</p>`; };
    box.onclick = e => { const q = e.target.closest('[data-q]')?.dataset.q; if (!q) return;
      if (q === 's' || q === 'd') { deep = q === 'd'; a = {len: 4, id: 7}; b = null; msg = tx('Now make the copy.', 'अब copy बनाएँ।'); }
      if (q === 'c') { b = {len: a.len, id: a.id, own: deep}; msg = deep ? tx('b got its own header, H2.', 'b को अपना header H2 मिला।') : tx('Only the handle was copied: both point to H1.', 'सिर्फ handle copy हुआ: दोनों H1 की ओर इशारा करते हैं।'); }
      if (q === '1' && b) { b.len = 99; msg = tx('len is a plain value, so a.len did not change.', 'len साधारण मान है, इसलिए a.len नहीं बदला।'); }
      if (q === 'h' && b) { if (b.own) { b.id = 99; msg = tx('Only H2 changed. a is safe.', 'सिर्फ H2 बदला। a सुरक्षित है।'); } else { a.id = 99; msg = tx('H1 changed, so a.h.id is 99 too. This is the bug.', 'H1 बदल गया, इसलिए a.h.id भी 99 है। यही bug है।'); } } draw(); }; draw();
  }
});
/* Assertions and coverage (Days 47 to 66) */
Object.assign(W, {
  // Click a small waveform and see where a property passes or fails. arg.props = [[text, signals, fn(w, i) -> null (no attempt) | true | false | 'open'], ...]
  sva(box, {props}) {
    const N = 8; let p = 0, w = {};
    const fill = () => { w = {}; props[p][1].forEach((s, k) => { w[s] = Array.from({length: N}, (_, i) => props[p][3][k][i]); }); };
    const draw = () => { const [t, sig, f] = props[p], res = Array.from({length: N}, (_, i) => f(w, i)), c = {fail: 0, pass: 0, open: 0, vac: 0};
      res.forEach(r => c[r === null ? 'vac' : r === 'open' ? 'open' : r ? 'pass' : 'fail']++);
      const cell = 'padding:0;min-width:0;height:36px;border-radius:4px;font-size:15px';
      box.innerHTML = `${props.length > 1 ? `<div class="bar">${props.map((x, i) => `<button class="${i === p ? 'on' : 'plain'}" data-p="${i}" aria-pressed="${i === p}">${i + 1}</button>`).join('')}</div>` : ''}<p class="align">${esc(t)}</p><div style="display:grid;grid-template-columns:54px repeat(${N},1fr);gap:3px;align-items:center"><span>clk</span>${res.map((_, i) => `<span style="text-align:center">${i + 1}</span>`).join('')}${sig.map(s => `<b>${s}</b>` + w[s].map((v, i) => `<button class="${v ? 'on' : 'plain'}" style="${cell}" data-s="${s}" data-i="${i}" aria-label="${s} ${tx('at clock', 'clock')} ${i + 1}: ${v}">${v}</button>`).join('')).join('')}<span></span>${res.map(r => `<b style="text-align:center;color:var(--${r === false ? 'red' : 'green'})">${r === null ? '' : r === 'open' ? '?' : r ? '✓' : '✗'}</b>`).join('')}</div><p class="say" aria-live="polite">${tx(`Passed: ${c.pass}, failed: ${c.fail}, no attempt that counts: ${c.vac}${c.open ? `, still open at the end: ${c.open}` : ''}.`, `पास: ${c.pass}, फेल: ${c.fail}, जो गिने नहीं जाते: ${c.vac}${c.open ? `, अंत में अधूरे: ${c.open}` : ''}.`)}</p>`; };
    box.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.p) { p = +b.dataset.p; fill(); } else if (b.dataset.s) { const a = w[b.dataset.s], i = +b.dataset.i; a[i] = a[i] ? 0 : 1; } draw(); };
    fill(); draw();
  },
  // Coverage grid: random hits fill it slowly, a directed click closes a hole
  cover(box, {rows, cols, weight, dead}) {
    let n = {}, tot = 0, last = '';
    const draw = () => { const all = rows.length * cols.length, hit = Object.keys(n).length;
      box.innerHTML = `<div class="bar"><button class="go" data-q="1">${tx('5 random tests', '5 random tests')}</button><button class="plain" data-q="z">Reset</button></div><div style="display:grid;grid-template-columns:auto repeat(${cols.length},1fr);gap:4px;align-items:center"><span></span>${cols.map(c => `<b style="text-align:center;font-size:14px">${c}</b>`).join('')}${rows.map((r, i) => `<b>${r}</b>` + cols.map((c, k) => { const v = n[i + ',' + k] || 0; return `<button class="${v ? 'on' : 'plain'}" style="padding:0;min-width:0;height:44px" data-c="${i},${k}" aria-label="${r}, ${c}: ${v}">${v}</button>`; }).join('')).join('')}</div><p class="say" aria-live="polite">${tx(`Coverage ${Math.round(100 * hit / all)}%, ${hit} of ${all} bins, ${tot} tests.`, `Coverage ${Math.round(100 * hit / all)}%, ${all} में से ${hit} bins, ${tot} tests.`)} ${last}</p>`; };
    const add = k => { n[k] = (n[k] || 0) + 1; tot++; };
    box.onclick = e => { const b = e.target.closest('button'); if (!b) return; last = '';
      if (b.dataset.q === 'z') { n = {}; tot = 0; }
      else if (b.dataset.q) for (let t = 0; t < 5; t++) { let x = Math.random() * weight.reduce((a, c) => a + c, 0), i = 0; while (x >= weight[i]) x -= weight[i++]; const k = Math.floor(i / cols.length) + ',' + i % cols.length; add(k); }
      else { add(b.dataset.c); if (dead === b.dataset.c) last = tx('Random tests never come here. You needed a directed test.', 'Random tests यहाँ कभी नहीं आते। Directed test ही चाहिए था।'); }
      draw(); }; draw();
  }
});
/* UVM and interview figures (Days 67 to 91) */
Object.assign(W, {
  // Clickable hierarchy. arg.nodes = [[path, class, text], ...], parents first
  tree(box, {nodes}) {
    let k = 0;
    const draw = () => { box.innerHTML = `<div>${nodes.map(([p, c], i) => { const d = p.split('.').length - 1; return `<button class="${i === k ? 'on' : 'plain'}" data-i="${i}" aria-pressed="${i === k}" style="display:block;margin:4px 0 4px ${d * 26}px;padding:6px 12px;text-align:left"><b>${p.split('.').pop()}</b> <span style="font-weight:400">${c}</span></button>`; }).join('')}</div><p class="align">${nodes[k][0]}</p><p class="say" aria-live="polite">${nodes[k][2]}</p>`; };
    box.onclick = e => { const i = e.target.closest('[data-i]')?.dataset.i; if (i == null) return; k = +i; draw(); box.querySelector(`[data-i="${i}"]`).focus(); }; draw();
  },
  // Factory: create against new, with type and instance override
  fact(box) {
    let how = 'create', type = false, inst = false;
    const draw = () => { const pickd = n => how === 'new' ? 'driver' : inst && n === 'd2' ? 'slow_driver' : type ? 'bad_driver' : 'driver', b = (q, on, t) => `<button class="${on ? 'on' : 'plain'}" data-q="${q}" aria-pressed="${on}">${t}</button>`;
      box.innerHTML = `<div class="bar">${b('new', how === 'new', 'new()')}${b('create', how === 'create', 'type_id::create()')}</div><div class="bar">${b('t', type, tx('Type override: bad_driver', 'Type override: bad_driver'))}${b('i', inst, tx('Instance override for d2: slow_driver', 'd2 का instance override: slow_driver'))}</div><div class="two">${['d1', 'd2'].map(n => `<div><h4>env.${n}</h4><p class="align big">${pickd(n)}</p></div>`).join('')}</div><p class="say" aria-live="polite">${how === 'new' && (type || inst) ? tx('new() never asks the factory, so the override has no effect. There is no error message either.', 'new() factory से पूछता ही नहीं, इसलिए override का असर नहीं हुआ। Error भी नहीं आती।') : inst && type ? tx('For d2 the instance override wins over the type override.', 'd2 के लिए instance override, type override से ऊपर है।') : type || inst ? tx('The env was not edited. Only the test asked for something else.', 'Env को छुआ नहीं गया। सिर्फ test ने कुछ और माँगा।') : tx('Nothing is overridden.', 'कोई override नहीं है।')}</p>`; };
    box.onclick = e => { const q = e.target.closest('[data-q]')?.dataset.q; if (!q) return; if (q === 't') type = !type; else if (q === 'i') inst = !inst; else how = q; draw(); box.querySelector(`[data-q="${q}"]`).focus(); }; draw();
  },
  // Verbosity filter
  verb(box) {
    const L = ['UVM_NONE', 'UVM_LOW', 'UVM_MEDIUM', 'UVM_HIGH', 'UVM_FULL', 'UVM_DEBUG'], M = [['info', 0, 'test starts'], ['info', 1, '100 items sent'], ['info', 2, 'reset done'], ['info', 3, 'item addr=1f'], ['error', -1, 'got 7, expected 8'], ['info', 5, 'state = S2']]; let v = 2;
    const draw = () => { box.innerHTML = `<div class="bar">${L.map((l, i) => `<button class="${i === v ? 'on' : 'plain'}" data-i="${i}" aria-pressed="${i === v}">${l.slice(4)}</button>`).join('')}</div>${M.map(([s, l, t]) => { const on = l <= v; return `<p class="align" style="margin:4px 0;max-width:none;opacity:${on ? 1 : .35}">${on ? '✓' : '✗'} ${s === 'error' ? '<b class="miss">uvm_error</b>' : 'uvm_info, ' + L[l]}: ${t}</p>`; }).join('')}<p class="say" aria-live="polite">${tx(`+UVM_VERBOSITY=${L[v]} prints ${M.filter(m => m[1] <= v).length} of 6 lines. The error is always there.`, `+UVM_VERBOSITY=${L[v]} पर 6 में से ${M.filter(m => m[1] <= v).length} lines छपती हैं। Error हमेशा दिखती है।`)}</p>`; };
    box.onclick = e => { const i = e.target.closest('[data-i]')?.dataset.i; if (i == null) return; v = +i; draw(); box.querySelector(`[data-i="${i}"]`).focus(); }; draw();
  },
  // config_db: which components does a path reach?
  cfg(box) {
    const P = ['uvm_test_top.e.agt0.drv', 'uvm_test_top.e.agt0.mon', 'uvm_test_top.e.agt1.drv', 'uvm_test_top.e.agt1.mon', 'uvm_test_top.e.sb'], S = ['*', 'uvm_test_top.e.agt0.*', '*.drv', 'uvm_test_top.e.agt?.mon', 'uvm_test_top.e.agt0', 'e.agt0.drv']; let k = 1;
    const re = s => new RegExp('^' + s.replace(/\./g, '\\.').replace(/\*/g, '.*').replace(/\?/g, '.') + '$');
    const draw = () => { const n = P.filter(p => re(S[k]).test(p)).length; box.innerHTML = `<div class="bar">${S.map((s, i) => `<button class="${i === k ? 'on' : 'plain'}" data-i="${i}" aria-pressed="${i === k}">${s}</button>`).join('')}</div><p class="align">set(null, "${S[k]}", "gap", 3)</p>${P.map(p => { const on = re(S[k]).test(p); return `<p class="align" style="margin:4px 0;max-width:none;opacity:${on ? 1 : .4}">${on ? '✓' : '✗'} ${p}</p>`; }).join('')}<p class="say" aria-live="polite">${n ? tx(`${n} components find the value with get(this, "", "gap", gap).`, `${n} components को get(this, "", "gap", gap) से मान मिलेगा।`) : k === 5 ? tx('Nobody: with null as context the path must start with uvm_test_top.', 'किसी को नहीं: context null हो तो path uvm_test_top से शुरू होना चाहिए।') : tx('None of these: only the agent itself would find it, not its children.', 'इनमें से किसी को नहीं: सिर्फ agent को खुद मिलेगा, उसके बच्चों को नहीं।')}</p>`; };
    box.onclick = e => { const i = e.target.closest('[data-i]')?.dataset.i; if (i == null) return; k = +i; draw(); box.querySelector(`[data-i="${i}"]`).focus(); }; draw();
  },
  // Analysis port: one write, all subscribers; reused object against a new one
  fan(box) {
    let own = false, n = 0, q = [];
    const draw = () => { const show = own ? q : q.map(() => q[q.length - 1]); box.innerHTML = `<div class="bar"><button class="${own ? 'plain' : 'on'}" data-q="s" aria-pressed="${!own}">${tx('Same object again', 'वही object बार-बार')}</button><button class="${own ? 'on' : 'plain'}" data-q="n" aria-pressed="${own}">${tx('New object each time', 'हर बार नया object')}</button></div><div class="bar"><button class="go" data-q="w">ap.write(it)</button><button class="plain" data-q="z">Reset</button></div><h4>${tx('Scoreboard queue, looked at now', 'Scoreboard की queue, अभी देखने पर')}</h4><p class="align big">[ ${show.join(' | ') || '-'} ]</p><h4>${tx('Coverage: samples taken', 'Coverage: लिए गए samples')}</h4><p class="align big">${q.length}</p><p class="say" aria-live="polite">${q.length < 2 ? tx('Write a few times.', 'कुछ बार write करें।') : own ? tx('Each entry kept its own value.', 'हर entry का अपना मान बचा है।') : tx('All entries are handles to one object, so they all show the last value.', 'सारी entries एक ही object के handles हैं, इसलिए सब आखिरी मान दिखाती हैं।')}</p>`; };
    box.onclick = e => { const a = e.target.closest('[data-q]')?.dataset.q; if (!a) return; if (a === 'w') { if (q.length === 8) q = []; q.push(10 + 7 * n++); } else { if (a !== 'z') own = a === 'n'; q = []; n = 0; } draw(); box.querySelector(`[data-q="${a}"]`).focus(); }; draw();
  },
  // Objections: when does the run phase end?
  objn(box) {
    box.innerHTML = `<div class="sl">${slider('oa', tx('Sequence A drops at', 'Sequence A drop करता है'), 10, 90, 5, 40, 'ns')}${slider('ob', tx('Sequence B raises at', 'Sequence B raise करता है'), 0, 90, 5, 25, 'ns')}${slider('oc', tx('B works for', 'B का काम'), 5, 60, 5, 30, 'ns')}${slider('od', tx('Drain time', 'Drain time'), 0, 40, 5, 0, 'ns')}</div><div id="ow"></div><p class="say" id="os" aria-live="polite"></p>`;
    onSlide(box, v => { const late = v.ob >= v.oa + v.od && v.ob > 0, last = late ? v.oa : Math.max(v.oa, v.ob + v.oc), end = last + v.od, X = t => t / 2, bar = (n, a, b, c) => `<p style="margin:6px 0;max-width:none">${n}<span style="display:block;height:18px;border-radius:4px;margin-left:${X(a)}%;width:${Math.max(.6, X(b) - X(a))}%;background:var(--${c})"></span></p>`;
      $('ow').innerHTML = bar(tx('A holds an objection', 'A का objection'), 0, v.oa, 'blue') + bar(late ? tx('B wanted to work here', 'B यहाँ काम करना चाहता था') : tx('B holds an objection', 'B का objection'), v.ob, v.ob + v.oc, late ? 'red' : 'blue') + bar('Drain', last, end, 'amber') + bar('run_phase', 0, end, 'green');
      $('os').textContent = late ? tx(`The phase ended at ${end} ns, before B raised its objection. B never ran.`, `Phase ${end} ns पर खत्म हो गया, B के raise से पहले। B चला ही नहीं।`) : tx(`The last objection drops at ${last} ns, so the phase ends at ${end} ns.`, `आखिरी objection ${last} ns पर हटा, इसलिए phase ${end} ns पर खत्म हुआ।`); });
  },
  // Interview cards: say the answer aloud, then compare. arg.cards = [[question, answer], ...]
  cards(box, {cards}) {
    let pile = cards.map((_, i) => i), open = false, ok = 0;
    const draw = () => { const c = cards[pile[0]]; box.innerHTML = c ? `<p>${tx(`Known: ${ok} of ${cards.length}`, `आते हैं: ${cards.length} में से ${ok}`)}</p><p class="big">${c[0]}</p>${open ? `<div class="say">${c[1]}</div><div class="bar"><button class="go" data-q="y">${tx('I said that', 'मैंने यही कहा')}</button><button class="plain" data-q="n">${tx('Not yet, ask again', 'अभी नहीं, फिर पूछें')}</button></div>` : `<div class="bar"><button class="go" data-q="o">${tx('Show the answer', 'जवाब दिखाएँ')}</button></div>`}` : `<p class="big">${tx(`All ${cards.length} answered.`, `सभी ${cards.length} हो गए।`)}</p><div class="bar"><button class="plain" data-q="z">${tx('Once more', 'एक बार और')}</button></div>`; };
    box.onclick = e => { const q = e.target.closest('[data-q]')?.dataset.q; if (!q) return; if (q === 'o') open = true; if (q === 'y') { pile.shift(); ok++; open = false; } if (q === 'n') { pile.push(pile.shift()); open = false; } if (q === 'z') { pile = cards.map((_, i) => i); ok = 0; } draw(); box.querySelector('[data-q]')?.focus(); }; draw();
  },
  // FIFO depth for a burst
  depth(box) {
    box.innerHTML = `<div class="sl">${slider('db', tx('Burst length', 'Burst की लंबाई'), 10, 200, 10, 120, tx('words', 'words'))}${slider('dw', tx('Write clock', 'Write clock'), 20, 200, 10, 100, 'MHz')}${slider('dr', tx('Read clock', 'Read clock'), 20, 200, 10, 50, 'MHz')}${slider('di', tx('A read happens every', 'Read हर'), 1, 4, 1, 1, tx('read clocks', 'read clocks में एक'))}</div><svg id="dv" width="100%" height="170" role="img" aria-label="${tx('Fill level during the burst', 'Burst के दौरान level')}"></svg><p class="big" id="dt"></p><p id="dn"></p>`;
    onSlide(box, v => { const t = v.db / v.dw * 1000, rd = v.dr / v.di, out = Math.floor(v.db * rd / v.dw + 1e-9), d = Math.max(rd >= v.dw ? 1 : v.db - out, 1), w = $('dv').clientWidth || 600, t2 = rd >= v.dw ? t : v.db / rd * 1000, T = Math.max(t, t2) * 1.05, X = x => 34 + x / T * (w - 44), Y = y => 150 - y / v.db * 130;
      $('dv').innerHTML = `<path d="M34 10V150H${w - 6}" fill="none" stroke="var(--ink)" stroke-width="2"/><path d="M${X(0)} ${Y(0)}L${X(t)} ${Y(rd >= v.dw ? 1 : d)}L${X(t2)} ${Y(0)}" fill="none" stroke="var(--blue)" stroke-width="4"/><path d="M${X(t)} 150V${Y(d)}" stroke="var(--red)" stroke-width="2" stroke-dasharray="5 4"/><text x="38" y="20">${tx('level', 'level')}</text><text x="${X(t)}" y="166" text-anchor="middle">${tx('burst ends', 'burst खत्म')}</text>`;
      $('dt').textContent = rd >= v.dw ? tx('Reads keep up: only the synchronizer delay needs room.', 'Reads साथ चलते हैं: जगह सिर्फ synchronizer की देरी के लिए चाहिए।') : tx(`Depth at least ${d}`, `गहराई कम से कम ${d}`); $('dn').textContent = tx(`The burst takes ${r2(t)} ns. In that time ${Math.min(out, v.db)} words can be read, so ${v.db} − ${Math.min(out, v.db)} = ${Math.max(0, v.db - out)} are left.`, `Burst ${r2(t)} ns का है। इतने में ${Math.min(out, v.db)} words पढ़े जा सकते हैं, इसलिए ${v.db} − ${Math.min(out, v.db)} = ${Math.max(0, v.db - out)} बचते हैं।`); });
  },
  // CMOS inverter transfer curve, long-channel model
  inv(box) {
    box.innerHTML = `<div class="sl">${slider('iw', 'Wp / Wn', .5, 6, .1, 2, '')}${slider('iv', 'VDD', 1, 3.3, .1, 1.8, 'V')}</div><svg id="iv2" width="100%" height="230" role="img" aria-label="Inverter transfer curve"></svg><p class="big" id="it"></p><p id="in"></p>`;
    onSlide(box, v => { const V = v.iv, vt = .4, kn = 1, kp = v.iw / 2, I = (k, g, d) => g <= vt ? 0 : d >= g - vt ? k / 2 * (g - vt) ** 2 * (1 + .05 * d) : k * ((g - vt) * d - d * d / 2) * (1 + .05 * d);
      const out = x => { let a = 0, b = V; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; I(kn, x, m) > I(kp, V - x, V - m) ? b = m : a = m; } return (a + b) / 2; }, r = Math.sqrt(kp / kn), vm = (vt + r * (V - vt)) / (1 + r), S = 190, X = x => 40 + x / V * S, Y = y => 200 - y / V * S;
      $('iv2').innerHTML = `<path d="M40 8V200H240" fill="none" stroke="var(--ink)" stroke-width="2"/><path d="M${X(0)} ${Y(0)}L${X(V)} ${Y(V)}" stroke="var(--ink)" stroke-dasharray="4 4"/><path d="${Array.from({length: 96}, (_, i) => `${i ? 'L' : 'M'}${X(i / 95 * V)} ${Y(out(i / 95 * V))}`).join('')}" fill="none" stroke="var(--blue)" stroke-width="4"/><circle cx="${X(vm)}" cy="${Y(vm)}" r="6" fill="var(--red)"/><text x="236" y="222" text-anchor="end">Vin</text><text x="4" y="20">Vout</text>`;
      $('it').textContent = tx(`Switching point ${r2(vm)} V, half of VDD is ${r2(V / 2)} V`, `Switching point ${r2(vm)} V, VDD का आधा ${r2(V / 2)} V`); $('in').textContent = Math.abs(vm - V / 2) < .02 ? tx('Both transistors are equally strong here.', 'यहाँ दोनों transistors बराबर ताकतवर हैं।') : vm > V / 2 ? tx('The PMOS is stronger, so the point moves up.', 'PMOS ज़्यादा ताकतवर है, इसलिए point ऊपर गया।') : tx('The NMOS is stronger, so the point moves down.', 'NMOS ज़्यादा ताकतवर है, इसलिए point नीचे गया।'); });
  },
  // Power: dynamic and leakage
  pwr(box) {
    box.innerHTML = `<div class="sl">${slider('pv', 'VDD', .6, 1.2, .05, 1, 'V')}${slider('pf', tx('Clock', 'Clock'), 0, 1000, 50, 500, 'MHz')}${slider('pa', tx('Activity', 'Activity'), 0, 50, 5, 20, '%')}${slider('pl', tx('Leakage at 1 V', '1 V पर leakage'), 0, 40, 5, 10, 'mA')}</div><div id="pb2"></div><p class="big" id="pt"></p><p>${tx('Switched capacitance: 1 nF. In this model leakage current is proportional to VDD; in a real chip it depends on temperature and threshold voltage much more.', 'Switched capacitance: 1 nF. इस model में leakage current VDD के अनुपात में है; असली chip में वह तापमान और threshold voltage पर कहीं ज़्यादा निर्भर है।')}</p>`;
    onSlide(box, v => { const d = v.pa / 100 * v.pv ** 2 * v.pf, l = v.pl * v.pv * v.pv, bar = (n, x, c) => `<p style="margin:6px 0;max-width:none">${n}: ${Math.round(x * 10) / 10} mW<span style="display:block;height:18px;border-radius:4px;min-width:2px;width:${Math.min(100, x / 3)}%;background:var(--${c})"></span></p>`; $('pb2').innerHTML = bar('Dynamic', d, 'blue') + bar('Leakage', l, 'red'); $('pt').textContent = tx(`Total ${Math.round((d + l) * 10) / 10} mW`, `कुल ${Math.round((d + l) * 10) / 10} mW`); });
  },
  // Logical effort: how many inverters should drive a big load?
  leff(box) {
    box.innerHTML = `<div class="sl">${slider('lf2', tx('Load, compared with the first gate', 'Load, पहले gate की तुलना में'), 4, 1000, 4, 64, tx('times', 'गुना'))}</div><div id="lb"></div><p class="big" id="lt"></p>`;
    onSlide(box, v => { const D = [1, 2, 3, 4, 5, 6].map(n => n * v.lf2 ** (1 / n) + n), m = Math.min(...D), k = D.indexOf(m) + 1; $('lb').innerHTML = D.map((d, i) => `<p style="margin:6px 0;max-width:none">${tx(`${i + 1} stages, each ${r2(v.lf2 ** (1 / (i + 1)))} times bigger: delay ${r2(d)}`, `${i + 1} stages, हर एक ${r2(v.lf2 ** (1 / (i + 1)))} गुना बड़ा: delay ${r2(d)}`)}<span style="display:block;height:14px;border-radius:4px;width:${Math.min(100, d / m * 25)}%;background:var(--${i + 1 === k ? 'green' : 'blue'})"></span></p>`).join(''); $('lt').textContent = tx(`Fastest: ${k} stages`, `सबसे तेज़: ${k} stages`); });
  }
});
/* UVM agent and environment (Days 94 to 103) */
Object.assign(W, {
  // Sequencer arbitration: three sequences wait, the driver asks for the next item
  sqarb(box) {
    const Q = [['A', 100], ['B', 100], ['C', 500]]; let mode = 'FIFO', left, log;
    const init = () => { left = [3, 3, 3]; log = []; }; init();
    let order = [0, 1, 2];
    const draw = () => { box.innerHTML = `<div class="bar">${['FIFO', 'STRICT_FIFO'].map(m => `<button class="${m === mode ? 'on' : 'plain'}" data-q="${m}" aria-pressed="${m === mode}">${m}</button>`).join('')}</div><div class="two" style="grid-template-columns:repeat(3,1fr)">${Q.map(([n, p], i) => `<div><h4>${n}</h4><p>${tx('Priority', 'Priority')} ${p}<br>${tx('Items left', 'बचे items')}: ${left[i]}</p></div>`).join('')}</div><div class="bar"><button class="go" data-q="g" ${left.some(x => x) ? '' : 'disabled'}>get_next_item</button><button class="plain" data-q="z">Reset</button></div><p class="align big">${log.join(' ') || '-'}</p><p class="say" aria-live="polite">${mode === 'FIFO' ? tx('FIFO: the one that has waited longest goes first. The priority is ignored.', 'FIFO: जो सबसे देर से रुका है वह पहले। Priority नहीं देखी जाती।') : tx('STRICT_FIFO: the highest priority goes first. Among equals, the one that has waited longest.', 'STRICT_FIFO: सबसे ऊँची priority पहले। बराबर वालों में जो सबसे देर से रुका है।')}</p>`; };
    box.onclick = e => { const q = e.target.closest('[data-q]')?.dataset.q; if (!q) return;
      if (q === 'g') { const w = order.filter(i => left[i]), k = mode === 'FIFO' ? w[0] : w.reduce((a, i) => Q[i][1] > Q[a][1] ? i : a, w[0]); left[k]--; log.push(Q[k][0]); order = [...order.filter(i => i !== k), k]; } else { if (q !== 'z') mode = q; init(); order = [0, 1, 2]; }
      draw(); (box.querySelector(`[data-q="${q}"]:not(:disabled)`) || box.querySelector('[data-q="z"]')).focus(); }; draw();
  },
  // Scoreboard queue: play the design yourself
  sbq(box) {
    let q = [], n = 0, ok = 0, err = [], msg = '';
    const reset = () => { q = []; n = 0; ok = 0; err = []; msg = tx('Send some items in.', 'कुछ items अंदर भेजें।'); }; reset();
    const draw = () => { box.innerHTML = `<div class="bar"><button class="zero" data-q="i">${tx('Item goes in', 'Item अंदर')}</button><button class="zero" data-q="o">${tx('Right output', 'सही output')}</button><button class="plain" data-q="w">${tx('Wrong output', 'गलत output')}</button><button class="plain" data-q="s">${tx('One item gets lost', 'एक item खो जाए')}</button></div><div class="bar"><button class="go" data-q="e">${tx('End of test', 'Test का अंत')}</button><button class="plain" data-q="z">Reset</button></div><h4>${tx('Expected', 'अपेक्षित')}</h4><p class="align big">[ ${q.join(' | ') || '-'} ]</p><p>${tx('Matches', 'मेल खाए')}: ${ok}, UVM_ERROR: ${err.length}</p><p class="say" aria-live="polite">${msg}</p>`; };
    const cmp = v => { const e = q.shift(); if (e === undefined) { err.push(1); msg = tx(`SB_EXTRA: got ${v}, nothing was expected.`, `SB_EXTRA: ${v} मिला, कुछ अपेक्षित नहीं था।`); } else if (e === v) { ok++; msg = tx(`${v} is right.`, `${v} सही है।`); } else { err.push(1); msg = tx(`SB_DATA: got ${v}, expected ${e}.`, `SB_DATA: ${v} मिला, ${e} अपेक्षित था।`); } };
    let dut = [];
    box.onclick = e => { const a = e.target.closest('[data-q]')?.dataset.q; if (!a) return;
      if (a === 'z') { reset(); dut = []; }
      if (a === 'i') { const v = 10 + n++; q.push(v); dut.push(v); if (q.length > 7) { q.shift(); dut.shift(); } msg = tx(`The input monitor reports ${v}.`, `Input monitor ने ${v} बताया।`); }
      if (a === 'o') { if (dut.length) cmp(dut.shift()); else { cmp(99); } }
      if (a === 'w') { dut.shift(); cmp(77); }
      if (a === 's') { if (dut.length) { const v = dut.shift(); msg = tx(`The design lost ${v}. Nobody has noticed yet. Continue with right outputs.`, `Design ने ${v} खो दिया। अभी किसी को पता नहीं। आगे सही outputs दें।`); } else msg = tx('The design is empty.', 'Design खाली है।'); }
      if (a === 'e') { if (q.length) { err.push(1); msg = tx(`SB_LOST: ${q.length} items never came out.`, `SB_LOST: ${q.length} items बाहर नहीं आए।`); } else msg = tx('Nothing left over.', 'कुछ बाकी नहीं।'); }
      draw(); box.querySelector(`[data-q="${a}"]`).focus(); }; draw();
  }
});
/* June: C, aptitude, interview preparation */
Object.assign(W, {
  // Eight bits and the usual operations
  bitop(box) {
    let x = 0b00101100, n = 2, last = '';
    const hex = v => '0x' + v.toString(16).toUpperCase().padStart(2, '0');
    const OP = [['x | (1 << n)', () => x | 1 << n], ['x & ~(1 << n)', () => x & ~(1 << n)], ['x ^ (1 << n)', () => x ^ 1 << n], ['x & (x - 1)', () => x & x - 1], ['x & -x', () => x & -x], ['x << 1', () => x << 1], ['x >> 1', () => x >> 1], ['~x', () => ~x]];
    const draw = () => { box.innerHTML = `<p>${tx('Click a bit to choose n. Then click an operation.', 'n चुनने के लिए किसी bit पर click करें। फिर एक operation पर।')}</p><div class="bar" style="gap:4px;flex-wrap:nowrap">${[7, 6, 5, 4, 3, 2, 1, 0].map(i => `<button class="${i === n ? 'on' : 'plain'}" data-b="${i}" aria-pressed="${i === n}" aria-label="bit ${i}" style="flex:1;min-width:0;padding:8px 0"><b>${x >> i & 1}</b><br><small>${i}</small></button>`).join('')}</div><p class="align big">x = ${hex(x)}, n = ${n}</p><div class="bar">${OP.map(([t], i) => `<button class="plain" data-o="${i}"><code>${esc(t)}</code></button>`).join('')}</div><p class="say" aria-live="polite">${last || '&nbsp;'}</p>`; };
    box.onclick = e => { const b = e.target.closest('[data-b]')?.dataset.b, o = e.target.closest('[data-o]')?.dataset.o; if (b != null) { n = +b; draw(); box.querySelector(`[data-b="${b}"]`).focus(); } if (o != null) { const y = OP[o][1]() & 255; last = `<code>${esc(OP[o][0])}</code>: ${hex(x)} &rarr; ${hex(y)}`; x = y; draw(); box.querySelector(`[data-o="${o}"]`).focus(); } }; draw();
  },
  // Padding in a struct: change the order of the members
  pad(box) {
    let m = [['char a', 1], ['int b', 4], ['char c', 1], ['double d', 8], ['short e', 2]];
    const draw = () => { let u = 0; const cells = []; m.forEach(([t, s]) => { while (u % s) { cells.push(''); u++; } for (let i = 0; i < s; i++) cells.push(t.split(' ')[1]); u += s; }); while (u % 8) { cells.push(''); u++; }
      box.innerHTML = `<div>${m.map(([t, s], i) => `<div class="bar" style="margin:4px 0;align-items:center"><code style="min-width:90px">${t};</code><span style="min-width:70px">${s} byte</span><button class="plain" data-u="${i}" ${i ? '' : 'disabled'} aria-label="${tx('Move up', 'ऊपर')} ${t}">${tx('Up', 'ऊपर')}</button></div>`).join('')}</div><div style="display:grid;grid-template-columns:repeat(8,1fr);gap:3px;max-width:420px">${cells.map((c, i) => `<span title="byte ${i}" style="text-align:center;border:1px solid var(--line);padding:4px 0;${c ? 'background:var(--ink);color:var(--bg)' : ''}">${c || '-'}</span>`).join('')}</div><p class="say" aria-live="polite">sizeof = ${u}, ${tx('padding', 'padding')} ${cells.filter(c => !c).length} byte</p>`; };
    box.onclick = e => { const i = e.target.closest('[data-u]')?.dataset.u; if (i == null || +i === 0) return; [m[i], m[i - 1]] = [m[i - 1], m[i]]; draw(); (box.querySelector(`[data-u="${i - 1}"]:not(:disabled)`) || box.querySelector('[data-u="1"]')).focus(); }; draw();
  },
  // Speaking clock: parts with a time limit, a random question if there are any
  clock(box, {parts, ask}) {
    let t = 0, id = null, q = ask ? 0 : -1; const total = parts.reduce((a, p) => a + p[1], 0), mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    const draw = () => { let s = 0; const k = parts.findIndex(p => (s += p[1]) > t); box.innerHTML = `${ask ? `<p class="big">${ask[q]}</p>` : ''}<p class="align big" role="timer">${mmss(t)} / ${mmss(total)}</p><ol>${parts.map(([n, d], i) => `<li style="${id && i === k ? 'font-weight:700' : ''}">${n} (${mmss(d)})</li>`).join('')}</ol><div class="bar"><button class="go" data-q="s">${id ? tx('Stop', 'रोकें') : tx('Start', 'शुरू')}</button><button class="plain" data-q="z">Reset</button>${ask ? `<button class="plain" data-q="n">${tx('Another question', 'दूसरा सवाल')}</button>` : ''}</div><p class="say" aria-live="polite">${t >= total ? tx('Time is up. Did you finish your last sentence?', 'समय पूरा। क्या आखिरी वाक्य पूरा हुआ?') : ''}</p>`; };
    const stop = () => { clearInterval(id); id = null; };
    box.onclick = e => { const a = e.target.closest('[data-q]')?.dataset.q; if (!a) return; if (a === 's') { if (id) stop(); else { if (t >= total) t = 0; id = setInterval(() => { t++; if (t >= total) stop(); const f = box.contains(document.activeElement) ? document.activeElement.dataset.q : null; draw(); if (f) box.querySelector(`[data-q="${f}"]`).focus(); }, 1000); } } else { stop(); t = 0; if (a === 'n') q = (q + 1 + Math.floor(Math.random() * (ask.length - 1))) % ask.length; } draw(); box.querySelector(`[data-q="${a}"]`).focus(); }; draw();
  }
});
/* July: APB */
Object.assign(W, {
  // One APB transfer, clock by clock
  apb(box) {
    let wr = true, waits = 1, err = false, t = 0;
    const draw = () => { const n = 4 + waits, last = 2 + waits, on = i => i >= 1 && i <= last, r = f => Array.from({length: n + 1}, (_, i) => i <= t ? f(i) : null);
      const st = t === 0 ? 'IDLE' : t === 1 ? 'SETUP' : t <= last ? 'ACCESS' : 'IDLE';
      const say = t === 0 ? tx('PSEL = 0. The bus is idle.', 'PSEL = 0. Bus खाली है।') : t === 1 ? tx(`PSEL = 1, PENABLE = 0. ${wr ? 'Address, direction and write data' : 'Address and direction'} are there. Always exactly one clock.`, `PSEL = 1, PENABLE = 0. ${wr ? 'Address, दिशा और write data' : 'Address और दिशा'} आ गए। हमेशा ठीक एक clock.`) : t < last ? tx('PENABLE = 1, but PREADY = 0: a wait state. The requester holds everything.', 'PENABLE = 1, पर PREADY = 0: wait state. Requester सब कुछ रोके रखता है।') : t === last ? (err ? tx('PREADY = 1 and PSLVERR = 1: the transfer ends with an error.', 'PREADY = 1 और PSLVERR = 1: transfer error के साथ खत्म।') : wr ? tx('PREADY = 1: at the end of this clock the completer takes PWDATA.', 'PREADY = 1: इस clock के अंत में completer PWDATA ले लेता है।') : tx('PREADY = 1: at the end of this clock the requester takes PRDATA.', 'PREADY = 1: इस clock के अंत में requester PRDATA ले लेता है।')) : tx('Finished. A next transfer could also have begun here with SETUP.', 'पूरा। अगला transfer यहीं SETUP से शुरू भी हो सकता था।');
      const b = (k, x) => `<button class="${k === x ? 'on' : 'plain'}" aria-pressed="${k === x}"`;
      box.innerHTML = `<div class="bar">${b(wr, true)} data-q="w">Write</button>${b(wr, false)} data-q="r">Read</button>${b(err, true)} data-q="e">${tx('Error', 'Error')}</button></div><div class="bar"><label for="apbw" style="margin:8px 0">Wait states: ${waits}</label><input id="apbw" type="range" min="0" max="3" value="${waits}"></div><div class="scroll">${wave([['PCLK', 'clk'], ['PSEL', 'bit', r(i => +on(i))], ['PENABLE', 'bit', r(i => +(i >= 2 && i <= last))], ['PWRITE', 'bit', r(i => on(i) ? +wr : null)], ['PADDR', 'bus', r(i => on(i) ? '04' : null)], [wr ? 'PWDATA' : 'PRDATA', 'bus', r(i => (wr ? on(i) : i === last && !err) ? '1F4' : null)], ['PREADY', 'bit', r(i => i >= 2 && i <= last ? +(i === last) : null)], ['PSLVERR', 'bit', r(i => +(err && i === last))]], n)}</div><p class="align big">${st}</p><p class="say" aria-live="polite">${say}</p><div class="bar"><button class="go" data-q="n" ${t < n - 1 ? '' : 'disabled'}>${tx('Next clock', 'अगली clock')}</button><button class="plain" data-q="z">Reset</button></div>`; };
    box.oninput = e => { if (e.target.id === 'apbw') { waits = +e.target.value; t = 0; draw(); $('apbw').focus(); } };
    box.onclick = e => { const q = e.target.closest('[data-q]')?.dataset.q; if (!q) return; if (q === 'n') t++; else { t = 0; if (q === 'w') wr = true; if (q === 'r') wr = false; if (q === 'e') err = !err; } draw(); (box.querySelector(`[data-q="${q}"]:not(:disabled)`) || box.querySelector('[data-q="z"]')).focus(); }; draw();
  },
  // The register map of the timer, with strobes
  regs(box) {
    const N = [['00 CTRL', 2], ['04 LOAD', 32], ['08 COUNT', 0], ['0C STATUS', 1], ['10 SCRATCH', 32]], D = [0x000001F4, 0xFFFFFFFF, 0xAABBCCDD, 1]; let v, k = 4, s = 15, d = 2, msg = '';
    const hex = x => (x >>> 0).toString(16).toUpperCase().padStart(8, '0'), init = () => { v = [0, 0, 0, 1, 0]; msg = tx('Choose a register, data and strobes. Then write.', 'Register, data और strobes चुनें। फिर write करें।'); }; init();
    const draw = () => { box.innerHTML = `<div>${N.map(([n], i) => `<button class="${i === k ? 'on' : 'plain'}" data-r="${i}" aria-pressed="${i === k}" style="display:flex;justify-content:space-between;width:100%;max-width:340px;margin:4px 0"><b>${n}</b><code>${hex(v[i])}</code></button>`).join('')}</div><div class="bar">${D.map((x, i) => `<button class="${i === d ? 'on' : 'plain'}" data-d="${i}" aria-pressed="${i === d}"><code>${hex(x)}</code></button>`).join('')}</div><div class="bar"><span style="align-self:center">PSTRB</span>${[3, 2, 1, 0].map(b => `<button class="${s >> b & 1 ? 'one' : 'plain'}" data-b="${b}" aria-label="strobe ${b}">${s >> b & 1}</button>`).join('')}</div><div class="bar"><button class="go" data-q="w">Write</button><button class="plain" data-q="h">${tx('Timer reaches 0', 'Timer 0 पर पहुँचा')}</button><button class="plain" data-q="z">Reset</button></div><p class="say" aria-live="polite">${msg}</p>`; };
    box.onclick = e => { const b = e.target.closest('button'); if (!b) return; const {r, d: dd, b: ss, q} = b.dataset; if (r != null) k = +r; if (dd != null) d = +dd; if (ss != null) s ^= 1 << ss; if (q === 'z') { init(); v[3] = 0; } if (q === 'h') { v[3] = 1; msg = tx('The hardware sets done in STATUS.', 'Hardware STATUS में done लगाता है।'); }
      if (q === 'w') { let m = 0; for (let i = 0; i < 4; i++) if (s >> i & 1) m |= 255 << 8 * i; const x = D[d]; if (k === 2) msg = tx('PSLVERR: COUNT is read only. Nothing changes.', 'PSLVERR: COUNT सिर्फ पढ़ा जा सकता है। कुछ नहीं बदला।'); else if (k === 3) { const c = m & x & 1; if (c) v[3] = 0; msg = c ? tx('Writing 1 to bit 0 clears done.', 'Bit 0 में 1 लिखने से done साफ हुआ।') : tx('Bit 0 was not written as 1, so done stays.', 'Bit 0 में 1 नहीं लिखा, इसलिए done वही रहा।'); } else { const w = k === 0 ? m & 3 : m, old = v[k]; v[k] = (old & ~w | x & w) >>> 0; if (k === 1) v[2] = v[1]; msg = tx(`${hex(old)} becomes ${hex(v[k])}.`, `${hex(old)} अब ${hex(v[k])} है।`) + (k === 0 ? tx(' Only bits 1:0 exist.', ' सिर्फ bits 1:0 मौजूद हैं।') : k === 1 ? tx(' COUNT takes the new value too.', ' COUNT भी नई value लेता है।') : ''); } }
      const sel = r != null ? `[data-r="${r}"]` : dd != null ? `[data-d="${dd}"]` : ss != null ? `[data-b="${ss}"]` : `[data-q="${q}"]`; draw(); box.querySelector(sel).focus(); }; draw();
  }
});
/* August: register model and bug injection */
Object.assign(W, {
  // Desired, mirrored and real value of one register
  ral(box) {
    let v, exp = true, next = 1, msg = '';
    const zero = () => { v = [0, 0, 0]; next = 1; msg = tx('All three are 0 after reset. Press the buttons and guess first.', 'Reset के बाद तीनों 0 हैं। पहले अनुमान लगाएँ, फिर दबाएँ।'); }; zero();
    const N = [tx('desired', 'desired'), tx('mirrored', 'mirrored'), tx('in the DUT', 'DUT में')], T = [tx('what I want', 'जो मैं चाहता हूँ'), tx('what the model believes', 'जो model मानता है'), tx('what is true', 'जो सच है')];
    const O = [['set', () => { v[0] = next++; msg = tx('Only the wish changes. No transfer on the bus.', 'सिर्फ इच्छा बदली। Bus पर कोई transfer नहीं।'); }], ['update', () => { if (v[0] === v[1]) msg = tx('desired = mirrored, so nothing is sent.', 'desired = mirrored, इसलिए कुछ नहीं भेजा।'); else { v[1] = v[2] = v[0]; msg = tx('One write on the bus with the desired value.', 'desired value के साथ bus पर एक write.'); } }], ['write', () => { v[0] = v[1] = v[2] = next++; msg = tx('One write. Afterwards all three are equal.', 'एक write. इसके बाद तीनों बराबर।'); }], ['read', () => { v[0] = v[1] = v[2]; msg = tx('One read. The model takes over what the DUT says, without checking.', 'एक read. Model बिना जाँचे वही मान लेता है जो DUT बताता है।'); }], ['mirror', () => { msg = v[1] === v[2] ? tx('One read, compared with the mirror: equal.', 'एक read, mirror से तुलना: बराबर।') : tx(`UVM_ERROR: read ${v[2]}, mirror ${v[1]}.`, `UVM_ERROR: ${v[2]} पढ़ा, mirror ${v[1]}.`); v[0] = v[1] = v[2]; }], ['raw', () => { v[2] = next++; if (exp) { v[0] = v[1] = v[2]; msg = tx('The monitor saw the write, the predictor updated the model.', 'Monitor ने write देखा, predictor ने model बदला।'); } else msg = tx('Nobody told the model. The mirror is out of date.', 'Model को किसी ने नहीं बताया। Mirror पुराना है।'); }], ['hw', () => { v[2] = next++; msg = tx('The hardware changed the register itself. No bus, so no predictor can know.', 'Hardware ने register खुद बदला। Bus पर कुछ नहीं, इसलिए कोई predictor नहीं जान सकता।'); }]];
    const L = {set: 'set()', update: 'update()', write: 'write()', read: 'read()', mirror: 'mirror(UVM_CHECK)', raw: tx('Other master writes', 'दूसरा master लिखे'), hw: tx('Hardware changes it', 'Hardware बदले')};
    const draw = () => { box.innerHTML = `<div class="bar"><button class="${exp ? 'on' : 'plain'}" data-e="1" aria-pressed="${exp}">${tx('With predictor', 'Predictor के साथ')}</button><button class="${exp ? 'plain' : 'on'}" data-e="0" aria-pressed="${!exp}">${tx('Auto predict only', 'सिर्फ auto predict')}</button></div><table>${v.map((x, i) => `<tr><td><b>${N[i]}</b><br>${T[i]}</td><td class="big ${x === v[2] ? '' : 'miss'}" style="font-size:28px">${x}</td></tr>`).join('')}</table><div class="bar">${O.map(([k]) => `<button class="${k === 'raw' || k === 'hw' ? 'plain' : 'go'}" data-q="${k}">${L[k]}</button>`).join('')}<button class="plain" data-q="z">Reset</button></div><p class="say" aria-live="polite">${msg}</p>`; };
    box.onclick = e => { const b = e.target.closest('button'); if (!b) return; const {q, e: x} = b.dataset; if (x != null) exp = x === '1'; else if (q === 'z') zero(); else O.find(o => o[0] === q)[1](); draw(); box.querySelector(x != null ? `[data-e="${x}"]` : `[data-q="${q}"]`).focus(); }; draw();
  },
  // Which test finds which bug? arg: tests = [[name, [bug numbers]], ...], bugs = [text, ...]
  mut(box, {tests, bugs}) {
    const on = new Set([0]);
    const draw = () => { const found = bugs.map((_, b) => [...on].filter(t => tests[t][1].includes(b + 1)).length), n = found.filter(Boolean).length;
      box.innerHTML = `<h4>${tx('Tests in the regression', 'Regression में tests')}</h4><div class="bar">${tests.map(([t], i) => `<button class="${on.has(i) ? 'on' : 'plain'}" data-t="${i}" aria-pressed="${on.has(i)}">${t}</button>`).join('')}</div><h4>Bugs</h4>${bugs.map((b, i) => `<p class="align" style="margin:4px 0;max-width:none;opacity:${found[i] ? 1 : .55}">${found[i] ? '✓' : '✗'} ${i + 1} ${b}${found[i] ? ` (${found[i]})` : ''}</p>`).join('')}<p class="say" aria-live="polite">${tx(`${n} of ${bugs.length} found.`, `${bugs.length} में से ${n} मिले।`)} ${n === bugs.length ? [...on].every(t => tests[t][1].some(b => found[b - 1] === 1)) ? tx('Every test here is needed.', 'यहाँ हर test ज़रूरी है।') : tx('One of these tests is superfluous for this list. Which?', 'इस सूची के लिए इनमें से एक test फालतू है। कौन सा?') : ''}</p>`; };
    box.onclick = e => { const t = e.target.closest('[data-t]')?.dataset.t; if (t == null) return; on.has(+t) ? on.delete(+t) : on.add(+t); draw(); box.querySelector(`[data-t="${t}"]`).focus(); }; draw();
  }
});
/* September: Python and computer architecture */
Object.assign(W, {
  // Try a regular expression on log lines. arg: lines = [text, ...], pats = [pattern, ...]
  rx(box, {lines, pats}) {
    box.innerHTML = `<div class="bar">${pats.map((_, i) => `<button class="plain" data-p="${i}">${tx('Pattern', 'Pattern')} ${i + 1}</button>`).join('')}</div><label for="rxi">${tx('Your pattern', 'आपका pattern')}</label><input id="rxi" autocomplete="off" autocapitalize="off" spellcheck="false" style="font-family:'JetBrains Mono',monospace"><div id="rxo" aria-live="polite"></div>`;
    const inp = box.querySelector('#rxi'), out = box.querySelector('#rxo');
    const draw = () => { let re; try { re = new RegExp(inp.value.replace(/\(\?P</g, '(?<')); } catch { out.innerHTML = `<p class="say">${tx('This pattern is not complete yet.', 'यह pattern अभी पूरा नहीं है।')}</p>`; return; }
      let n = 0; out.innerHTML = lines.map(l => { const m = inp.value ? re.exec(l) : null; if (m) n++; const t = m ? `${esc(l.slice(0, m.index))}<mark>${esc(m[0])}</mark>${esc(l.slice(m.index + m[0].length))}` : esc(l); return `<pre style="margin:4px 0;opacity:${m ? 1 : .6}">${t}${m && m.length > 1 ? `\n<b>${m.slice(1).map((g, i) => `(${i + 1}) ${g === undefined ? 'None' : esc(g)}`).join('   ')}</b>` : ''}</pre>`; }).join('') + `<p class="say">${tx(`${n} of ${lines.length} lines match.`, `${lines.length} में से ${n} lines मिलीं।`)}</p>`; };
    box.onclick = e => { const p = e.target.closest('[data-p]')?.dataset.p; if (p == null) return; inp.value = pats[p]; draw(); };
    inp.oninput = draw; inp.value = pats[0]; draw();
  },
  // Runs on n workers. arg: runs = [minutes, ...]
  par(box, {runs}) {
    let n = 2, long = false;
    const draw = () => { const L = runs.map((d, i) => ({d, i})); if (long) L.sort((a, b) => b.d - a.d || a.i - b.i); const free = Array(n).fill(0), rows = Array.from({length: n}, () => []); for (const j of L) { const k = free.indexOf(Math.min(...free)); rows[k].push(j); free[k] += j.d; } const end = Math.max(...free), sum = runs.reduce((a, b) => a + b, 0);
      box.innerHTML = `<label for="parn">${tx(`Parallel jobs: ${n}`, `एक साथ jobs: ${n}`)}</label><input id="parn" type="range" min="1" max="8" value="${n}"><div class="bar"><button class="${long ? 'on' : 'plain'}" data-q="l" aria-pressed="${long}">${tx('Long runs first', 'लंबे runs पहले')}</button></div>${rows.map(r => `<div style="display:flex;gap:2px;margin:4px 0;height:36px">${r.map(j => `<span style="flex:0 0 calc(${100 * j.d / end}% - 2px);background:var(--ink);color:var(--bg);display:flex;align-items:center;justify-content:center;font-size:14px;overflow:hidden">${j.d}</span>`).join('')}</div>`).join('')}<p class="align">${end} min</p><p class="say" aria-live="polite">${tx(`One after the other: ${sum} minutes. That is ${r1(sum / end)} times faster.`, `एक के बाद एक: ${sum} मिनट। यानी ${r1(sum / end)} गुना तेज़।`)} ${end === Math.max(...runs) ? tx('The longest run alone sets the limit now. More jobs do not help.', 'अब सबसे लंबा run ही सीमा है। और jobs से फायदा नहीं।') : ''}</p>`; };
    box.oninput = e => { if (e.target.id === 'parn') { n = +e.target.value; draw(); box.querySelector('#parn').focus(); } }; box.onclick = e => { if (e.target.closest('[data-q]')) { long = !long; draw(); box.querySelector('[data-q]').focus(); } }; draw();
  },
  // Pipeline diagram. arg: progs = [[name, [[text, rd, [sources], load?], ...]], ...]
  pipe(box, {progs, fwd = false}) {
    let p = 0, f = fwd;
    const draw = () => { const P = progs[p][1], last = {}, D = []; let st = 0; const rows = P.map(([t, rd, src, load], j) => { const a = j ? D[j - 1] + 1 : 2; let e = a; for (const s of src) if (s && last[s] != null) { const i = last[s]; e = Math.max(e, D[i] + (f ? P[i][3] ? 2 : 1 : 3)); } D.push(e); st += e - a; if (rd) last[rd] = j; return {t, i0: j ? 0 : 1, a, e}; }); rows.forEach((r, j) => { if (j) r.i0 = rows[j - 1].a; });
      const end = D[D.length - 1] + 3, cell = (r, c) => c < r.i0 ? '' : c < r.a ? ['IF', c > r.i0] : c <= r.e ? ['ID', c > r.a] : ['', 'EX', 'MEM', 'WB'][c - r.e] ? [['', 'EX', 'MEM', 'WB'][c - r.e], false] : '';
      box.innerHTML = `<div class="bar">${progs.map(([n], i) => `<button class="${i === p ? 'on' : 'plain'}" data-p="${i}" aria-pressed="${i === p}">${n}</button>`).join('')}</div><div class="bar"><button class="${f ? 'plain' : 'on'}" data-f="0" aria-pressed="${!f}">${tx('Without forwarding', 'Forwarding के बिना')}</button><button class="${f ? 'on' : 'plain'}" data-f="1" aria-pressed="${f}">${tx('With forwarding', 'Forwarding के साथ')}</button></div><div class="scroll"><table style="font:15px 'JetBrains Mono',monospace;white-space:nowrap"><tr><th></th>${Array.from({length: end}, (_, i) => `<th style="padding:4px 6px">${i + 1}</th>`).join('')}</tr>${rows.map(r => `<tr><td style="padding:4px 8px 4px 0">${esc(r.t)}</td>${Array.from({length: end}, (_, i) => { const x = cell(r, i + 1); return `<td style="padding:4px 6px;${x ? x[1] ? 'background:var(--red);color:var(--on)' : 'background:var(--bg)' : ''}">${x ? x[0] : ''}</td>`; }).join('')}</tr>`).join('')}</table></div><p class="say" aria-live="polite">${tx(`${end} clocks, ${st} of them stalls. CPI = ${r2x(end / P.length)}. Red: the instruction waits.`, `${end} clocks, उनमें ${st} stalls. CPI = ${r2x(end / P.length)}. लाल: instruction रुकी है।`)}</p>`; };
    box.onclick = e => { const b = e.target.closest('button'); if (!b) return; const {p: x, f: y} = b.dataset; if (x != null) p = +x; if (y != null) f = y === '1'; draw(); box.querySelector(x != null ? `[data-p="${x}"]` : `[data-f="${y}"]`).focus(); }; draw();
  },
  // One and two bit branch predictor side by side
  bp(box) {
    let one = 0, two = 1, h = '', m1 = 0, m2 = 0; const PAT = {l: 'TTTN', a: 'TN'};
    const T = x => x ? 'T' : 'N', NAME = ['strongly N', 'weakly N', 'weakly T', 'strongly T'];
    const go = t => { if (one !== t) m1++; if ((two >= 2) !== !!t) m2++; one = t; two = Math.max(0, Math.min(3, two + (t ? 1 : -1))); h += T(t); };
    const draw = () => { box.innerHTML = `<table><tr><td><b>1 bit</b><br>${tx('as last time', 'जैसा पिछली बार')}</td><td class="big">${T(one)}</td></tr><tr><td><b>2 bit</b><br>${two}: ${NAME[two]}</td><td class="big">${T(two >= 2)}</td></tr></table><p>${tx('What did the branch really do?', 'Branch ने असल में क्या किया?')}</p><div class="bar"><button class="go" data-q="1">Taken</button><button class="go" data-q="0">Not taken</button><button class="plain" data-q="l">${tx('Loop: TTTN', 'Loop: TTTN')}</button><button class="plain" data-q="a">${tx('Alternating: TN', 'बारी-बारी: TN')}</button><button class="plain" data-q="z">Reset</button></div><p class="align" style="overflow-wrap:anywhere;max-width:none">${h || '·'}</p><p class="say" aria-live="polite">${tx(`${h.length} branches. Wrong: 1 bit ${m1}, 2 bit ${m2}.`, `${h.length} branches. गलत: 1 bit ${m1}, 2 bit ${m2}.`)}</p>`; };
    box.onclick = e => { const q = e.target.closest('[data-q]')?.dataset.q; if (!q) return; if (q === 'z') { one = 0; two = 1; h = ''; m1 = m2 = 0; } else if (PAT[q]) [...PAT[q]].forEach(c => go(+(c === 'T'))); else go(+q); draw(); box.querySelector(`[data-q="${q}"]`).focus(); }; draw();
  },
  // Cache with 64 bytes, blocks of 16 bytes, 1, 2 or 4 ways, LRU
  cache(box, {ways = [1, 2, 4], addrs = [0x00, 0x04, 0x10, 0x40, 0x44, 0x80, 0xB0]}) {
    let w = ways[0], sets, hits = 0, all = 0, msg = '', now = -1; const hx = x => x.toString(16).toUpperCase().padStart(2, '0'), init = () => { sets = Array.from({length: 4 / w}, () => []); hits = all = 0; now = -1; msg = tx('The cache is empty. Choose an address.', 'Cache खाली है। कोई address चुनें।'); }; init();
    const draw = () => { box.innerHTML = `${ways.length > 1 ? `<div class="bar">${ways.map(x => `<button class="${x === w ? 'on' : 'plain'}" data-w="${x}" aria-pressed="${x === w}">${x} way${x > 1 ? 's' : ''}</button>`).join('')}</div>` : ''}<table>${sets.map((s, i) => `<tr><th>Set ${i}</th>${Array.from({length: w}, (_, k) => { const b = s[k]; return `<td style="border:2px solid var(--ink);padding:4px 10px;${b != null && b === now ? 'background:var(--ink);color:var(--bg)' : ''}">${b == null ? tx('empty', 'खाली') : `tag ${Math.floor(b / sets.length)}<br><small>${hx(b * 16)}-${hx(b * 16 + 15)}</small>`}</td>`; }).join('')}</tr>`).join('')}</table><div class="bar">${addrs.map(a => `<button class="go" data-a="${a}">0x${hx(a)}</button>`).join('')}<button class="plain" data-a="z">${tx('Empty it', 'खाली करें')}</button></div><p class="say" aria-live="polite">${msg}${all ? ` ${tx(`Hits: ${hits} of ${all}.`, `Hits: ${all} में से ${hits}.`)}` : ''}</p>`; };
    box.onclick = e => { const b = e.target.closest('button'); if (!b) return; const {a, w: x} = b.dataset; if (x) { w = +x; init(); } else if (a === 'z') init(); else { const bl = Math.floor(a / 16), i = bl % sets.length, s = sets[i], k = s.indexOf(bl), hit = k >= 0; let out = null; all++; if (hit) { s.splice(k, 1); hits++; } else if (s.length === w) out = s.pop(); s.unshift(bl); now = bl; msg = `0x${hx(+a)}: tag ${Math.floor(bl / sets.length)}, set ${i}, offset ${a % 16}. ${hit ? 'Hit.' : out != null ? tx(`Miss, block ${hx(out * 16)} has to go.`, `Miss, block ${hx(out * 16)} को जाना पड़ा।`) : tx('Miss, there was still room.', 'Miss, अभी जगह थी।')}`; } draw(); box.querySelector(x ? `[data-w="${x}"]` : `[data-a="${a}"]`).focus(); }; draw();
  },
  // MESI with two caches
  mesi(box) {
    let s, v, mem, n, msg; const zero = () => { s = ['I', 'I']; v = [null, null]; mem = 5; n = 6; msg = tx('Nobody has the block. Memory holds 5.', 'Block किसी के पास नहीं। Memory में 5 है।'); }; zero();
    const act = (k, i) => { const j = 1 - i, P = 'P' + i, Q = 'P' + j; if (k === 'r') { if (s[i] !== 'I') msg = tx(`${P} reads ${v[i]}: hit, no bus traffic.`, `${P} ने ${v[i]} पढ़ा: hit, bus पर कुछ नहीं।`); else if (s[j] === 'I') { s[i] = 'E'; v[i] = mem; msg = tx(`Miss. Nobody else has it, so ${P} gets E.`, `Miss. किसी और के पास नहीं, इसलिए ${P} को E.`); } else { const d = s[j] === 'M'; if (d) mem = v[j]; s = ['S', 'S']; v[i] = mem; msg = d ? tx(`${Q} had the only true value. It writes it back, then both are S.`, `सही value सिर्फ ${Q} के पास थी। वह वापस लिखता है, फिर दोनों S.`) : tx('Both have the same clean copy: S.', 'दोनों के पास वही साफ copy: S.'); } } else if (k === 'w') { const was = s[i], d = s[j] === 'M'; if (d) mem = v[j]; const inv = s[j] !== 'I'; if (inv) { s[j] = 'I'; v[j] = null; } s[i] = 'M'; v[i] = n++; msg = was === 'M' || was === 'E' ? tx(`${P} was alone and writes without asking.`, `${P} अकेला था, बिना पूछे लिखता है।`) : inv ? tx(`${P} invalidates the copy in ${Q}${d ? ', after its write back' : ''}, then writes.`, `${P}, ${Q} की copy को invalid करता है${d ? ', उसके write back के बाद' : ''}, फिर लिखता है।`) : tx(`Write miss: ${P} fetches the block and gets M.`, `Write miss: ${P} block लाता है और M पाता है।`); } else { const d = s[i] === 'M'; if (d) mem = v[i]; msg = s[i] === 'I' ? tx('Nothing to throw out.', 'निकालने को कुछ नहीं।') : d ? tx('M: must be written back first.', 'M: पहले वापस लिखना ज़रूरी।') : tx('Clean: simply forget it.', 'साफ है: बस भूल जाएँ।'); s[i] = 'I'; v[i] = null; } };
    const draw = () => { box.innerHTML = `<div class="two">${[0, 1].map(i => `<div style="border:2px solid var(--ink);padding:12px"><h4 style="margin:0">P${i}</h4><p class="align big">${s[i]} ${v[i] ?? '-'}</p><div class="bar"><button class="go" data-q="r${i}" aria-label="P${i} read">Read</button><button class="go" data-q="w${i}" aria-label="P${i} write">Write</button><button class="plain" data-q="e${i}" aria-label="P${i} evict">Evict</button></div></div>`).join('')}</div><p class="align ${s.includes('M') ? 'miss' : ''}">Memory: ${mem}${s.includes('M') ? tx(' (old)', ' (पुराना)') : ''}</p><p class="say" aria-live="polite">${msg}</p><div class="bar"><button class="plain" data-q="z">Reset</button></div>`; };
    box.onclick = e => { const q = e.target.closest('[data-q]')?.dataset.q; if (!q) return; if (q === 'z') zero(); else act(q[0], +q[1]); draw(); box.querySelector(`[data-q="${q}"]`).focus(); }; draw();
  },
  // Virtual memory with a TLB of two entries
  vm(box) {
    const PT = {0: 7, 1: 3, 2: 9}, A = [0x0ABC, 0x0004, 0x1010, 0x2FFF, 0x3000]; let tlb, msg; const h = (x, n = 4) => x.toString(16).toUpperCase().padStart(n, '0'), zero = () => { tlb = []; msg = tx('The TLB is empty. Choose a virtual address.', 'TLB खाली है। कोई virtual address चुनें।'); }; zero();
    const draw = () => { box.innerHTML = `<div class="two"><div><h4>TLB</h4><table>${[0, 1].map(i => `<tr><td>${tlb[i] == null ? tx('empty', 'खाली') : `page ${tlb[i]} → ${PT[tlb[i]]}`}</td></tr>`).join('')}</table></div><div><h4>Page table</h4><table>${[0, 1, 2, 3].map(p => `<tr><td>page ${p}</td><td>${PT[p] ?? tx('not in memory', 'memory में नहीं')}</td></tr>`).join('')}</table></div></div><div class="bar">${A.map(a => `<button class="go" data-a="${a}">0x${h(a)}</button>`).join('')}<button class="plain" data-a="z">TLB flush</button></div><p class="say" aria-live="polite">${msg}</p>`; };
    box.onclick = e => { const a = e.target.closest('[data-a]')?.dataset.a; if (a == null) return; if (a === 'z') zero(); else { const v = +a, p = v >> 12, o = v & 4095, k = tlb.indexOf(p), res = () => `0x${h(PT[p] * 4096 + o)}`; if (k >= 0) { tlb.splice(k, 1); tlb.unshift(p); msg = tx(`Page ${p}, offset ${h(o, 3)}. TLB hit: ${res()}.`, `Page ${p}, offset ${h(o, 3)}. TLB hit: ${res()}.`); } else if (PT[p] == null) msg = tx(`Page ${p}: TLB miss, and the page table has no entry. Page fault: the operating system takes over.`, `Page ${p}: TLB miss, और page table में entry नहीं। Page fault: अब operating system सँभालेगा।`); else { tlb.unshift(p); tlb.length = Math.min(tlb.length, 2); msg = tx(`Page ${p}, offset ${h(o, 3)}. TLB miss, look into the page table: ${res()}. The entry moves into the TLB.`, `Page ${p}, offset ${h(o, 3)}. TLB miss, page table में देखा: ${res()}. Entry अब TLB में है।`); } } draw(); box.querySelector(`[data-a="${a}"]`).focus(); }; draw();
  }
});
