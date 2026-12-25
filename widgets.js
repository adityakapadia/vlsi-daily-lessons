// Interactive चित्र। हर widget (box, arg) लेता है और खुद को चलाता है।
const slider = (id, label, min, max, step, val, unit) => `<div><label for="${id}">${label}: <output id="${id}o">${val}</output> ${unit}</label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"></div>`;
const onSlide = (box, fn) => { const run = () => { const v = {}; box.querySelectorAll('input[type=range]').forEach(i => { v[i.id] = +i.value; $(i.id + 'o').textContent = i.value; }); fn(v); }; box.addEventListener('input', run); run(); };
const r2 = x => Math.round(x * 100) / 100;
const W = {
  // Async और sync reset की तुलना
  reset(box) {
    let at = 3, len = 1;
    box.innerHTML = `<div class="sl">${slider('ra', 'Reset कब दबे (आधे cycle में)', 1, 9, 1, 3, '')}${slider('rl', 'कितने आधे cycle दबा रहे', 1, 6, 1, 1, '')}</div><div class="scroll" id="rw"></div><p class="say" id="rs"></p>`;
    onSlide(box, v => { at = v.ra; len = v.rl; const n = 8, low = h => h >= at && h < at + len, H = n * 2;
      const run = as => { let q = 1; const o = []; for (let h = 0; h < H; h++) { if (as && low(h)) q = 0; if (h % 2 === 0 && h) q = low(h) ? 0 : 1; o.push(q); } return o; };
      const A = run(true), B = run(false), U = 34, L = 92;
      const line = (a, y, c) => `<path d="${a.map((b, i) => `${i ? 'V' : 'M' + L + ' '}${b ? y : y + 24}H${L + (i + 1) * U}`).join('')}" fill="none" stroke="${c}" stroke-width="3"/>`;
      const rows = [['clk', [...Array(H)].map((_, i) => +(i % 2 === 0)), 'var(--ink)'], ['rst_n', [...Array(H)].map((_, i) => +!low(i)), 'var(--red)'], ['async q', A, 'var(--green)'], ['sync q', B, 'var(--blue)']];
      $('rw').innerHTML = `<svg width="${L + H * U + 4}" height="176" role="img" aria-label="Reset waveform">${rows.map((r, i) => `<text x="0" y="${i * 44 + 26}">${r[0]}</text>${line(r[1], i * 44 + 8, r[2])}`).join('')}</svg>`;
      const sees = B.includes(0);
      $('rs').textContent = sees ? 'दोनों flops reset हुए। Async वाला तुरंत, sync वाला अगली rising edge पर।' : 'Reset किसी rising edge पर दबा हुआ नहीं था। Sync flop ने उसे देखा ही नहीं, async flop reset हो गया।';
    });
  },
  // Setup और hold slack
  timing(box) {
    box.innerHTML = `<div class="sl">${slider('tc', 'Clock period', 1, 10, .1, 5, 'ns')}${slider('tq', 'Clock-to-Q', .1, 1, .05, .3, 'ns')}${slider('td', 'Combinational delay', 0, 9, .1, 3, 'ns')}${slider('ts', 'Setup time', .05, 1, .05, .2, 'ns')}${slider('th', 'Hold time', .05, 1, .05, .1, 'ns')}${slider('sk', 'Skew (capture clock की देरी)', -1, 1, .1, 0, 'ns')}</div><svg id="tv" width="100%" height="150" role="img" aria-label="Setup और hold का चित्र"></svg><p class="big" id="t1"></p><p class="big" id="t2"></p>`;
    onSlide(box, v => { const arr = v.tq + v.td, cap = v.tc + v.sk, su = r2(cap - v.ts - arr), ho = r2(arr - v.sk - v.th), w = $('tv').clientWidth || 600, X = t => 20 + (t + 1) / 12.5 * (w - 40), bar = (a, b, y, c) => `<rect x="${X(Math.min(a, b))}" y="${y}" width="${Math.max(2, Math.abs(X(b) - X(a)))}" height="24" rx="4" fill="${c}"/>`;
      $('tv').innerHTML = `${bar(0, v.tq, 34, 'var(--ink)')}${bar(v.tq, arr, 34, 'var(--blue)')}${bar(cap - v.ts, cap, 84, 'var(--red)')}${bar(v.sk, v.sk + v.th, 84, 'var(--amber)')}<path d="M${X(0)} 20V120M${X(cap)} 20V120" stroke="var(--ink)" stroke-width="2" stroke-dasharray="5 4"/><text x="${X(0)}" y="14" text-anchor="middle">launch</text><text x="${X(cap)}" y="14" text-anchor="middle">capture</text><text x="${X(0) + 4}" y="76">data का रास्ता</text><text x="${X(v.sk)}" y="128">hold</text><text x="${X(cap)}" y="128" text-anchor="end">setup</text>`;
      const f = (id, n, s) => { $(id).className = 'big ' + (s >= 0 ? 'hit' : 'miss'); $(id).textContent = `${n} slack = ${s} ns, ${s >= 0 ? 'ठीक' : 'violation'}`; }; f('t1', 'Setup', su); f('t2', 'Hold', ho); });
  },
  // MTBF
  mtbf(box) {
    box.innerHTML = `<div class="sl">${slider('fc', 'Clock', 50, 1000, 10, 400, 'MHz')}${slider('fd', 'Data बदलने की दर', 1, 200, 1, 50, 'MHz')}${slider('ta', 'Flop का tau', 10, 60, 1, 30, 'ps')}${slider('nf', 'Synchronizer flops', 1, 3, 1, 2, '')}</div><p class="big" id="mt"></p><p id="mn"></p>`;
    onSlide(box, v => { const T = 1e6 / v.fc, tr = v.nf === 1 ? .1 * T : (v.nf - 1) * T * .9, lg = (tr / v.ta) / Math.LN10 - Math.log10(20e-12 * v.fc * 1e6 * v.fd * 1e6), yr = lg - Math.log10(3.156e7);
      $('mt').textContent = 'MTBF: ' + (lg < 0 ? 'एक second से कम' : yr < 0 ? (lg < 3.56 ? Math.round(10 ** lg) + ' seconds' : Math.round(10 ** (lg - 3.556)) + ' घंटे') : yr < 4 ? Math.round(10 ** yr) + ' साल' : 'करीब 10 की घात ' + Math.floor(yr) + ' साल');
      $('mn').textContent = `Settle होने का समय: ${Math.round(tr)} ps, यानी tau का ${r2(tr / v.ta)} गुना। यहाँ T0 = 20 ps और period का 10% setup व routing में माना है। असली मान library से आते हैं।`; });
  },
  // FIFO: pointer और flags। arg.naive: सिर्फ 3-bit pointers
  fifo(box, arg = {}) {
    let w = 0, r = 0, n = 0, mem = Array(8).fill(null), msg = 'लिखना शुरू करें।', naive = !!arg.naive;
    const draw = () => { const wi = w % 8, ri = r % 8, same = wi === ri, wrap = (w >> 3) % 2 !== (r >> 3) % 2, full = naive ? same && false : same && wrap, empty = naive ? same : same && !wrap;
      box.innerHTML = `${arg.toggle ? `<div class="bar"><button class="${naive ? 'on' : 'plain'}" data-a="n">3-bit pointers</button><button class="${naive ? 'plain' : 'on'}" data-a="x">4-bit pointers</button></div>` : ''}<div class="cells">${mem.map((m, i) => `<div class="${m != null && w - r > (i - ri + 8) % 8 ? 'full' : ''}">${m ?? '·'}</div>`).join('')}${mem.map((_, i) => `<i>${i === wi ? 'W ' : ''}${i === ri ? 'R' : ''}</i>`).join('')}</div>
      <p class="big">wptr ${(w % (naive ? 8 : 16)).toString(2).padStart(naive ? 3 : 4, '0')}, rptr ${(r % (naive ? 8 : 16)).toString(2).padStart(naive ? 3 : 4, '0')}</p><p>असल में ${w - r} entries, empty = ${+empty}, full = ${naive ? 'पता नहीं चल सकता' : +full}</p><div class="bar"><button class="zero" data-a="w">Write</button><button class="one" data-a="r">Read</button><button class="plain" data-a="0">Reset</button></div><p class="say" aria-live="polite">${msg}</p>`;
      box.st = {full, empty}; };
    box.onclick = e => { const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return; const {full, empty} = box.st;
      if (a === '0' || a === 'n' || a === 'x') { w = r = n = 0; mem = Array(8).fill(null); msg = 'खाली FIFO।'; if (a === 'n') naive = true; if (a === 'x') naive = false; }
      if (a === 'w') { if (w - r === 8) { if (naive) msg = 'FIFO भरा है पर pointers बराबर हैं, इसलिए empty = 1 दिख रहा है। यही अस्पष्टता है।'; else msg = 'Full है, write रोका गया।'; } else { mem[w % 8] = String.fromCharCode(65 + n++ % 26); w++; msg = w - r === 8 ? 'आठवीं entry लिखी गई। Pointers को देखें।' : 'लिखा, wptr एक आगे।'; } }
      if (a === 'r') { if (empty) msg = naive && w - r === 8 ? 'Data है, पर empty = 1 होने से read रुक गया।' : 'Empty है, read रोका गया।'; else { msg = `${mem[r % 8]} पढ़ा, rptr एक आगे।`; r++; } }
      draw(); box.querySelector(`[data-a="${a}"]`)?.focus(); };
    draw();
  },
  // Synchronizer का waveform
  sync2(box) {
    let d = [0, 0, 1, 1, 1, 0, 0, 1, 0, 0];
    const draw = () => { const f1 = [0], f2 = [0]; d.forEach((x, i) => { f2.push(f1[i]); f1.push(x); });
      box.innerHTML = `<div class="bar bits">${d.map((b, i) => `<button class="${b ? 'one' : 'zero'}" data-i="${i}" aria-label="cycle ${i + 1}">${b}</button>`).join('')}</div><div class="scroll">${wave([['clk', 'clk'], ['async d', 'bit', [...d, null], 'var(--red)'], ['flop 1', 'bit', f1, 'var(--ink)'], ['flop 2', 'bit', f2, 'var(--green)']], 11)}</div>`; };
    box.onclick = e => { const i = e.target.closest('[data-i]')?.dataset.i; if (i == null) return; d[i] ^= 1; draw(); box.querySelector(`[data-i="${i}"]`).focus(); }; draw();
  }
};
