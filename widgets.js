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
