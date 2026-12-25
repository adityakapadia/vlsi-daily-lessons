// Helpers shared by all pages
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
/* ---------- Waveform ---------- */
function wave(rows, n) {
  const W = 50, L = 92, H = 44; let g = '';
  for (let i = 0; i <= n; i++) g += `<path d="M${L+i*W} 0V${rows.length*H}" stroke="var(--line)" stroke-dasharray="3 4"/>`;
  rows.forEach(([name, kind, v, col = 'var(--ink)'], r) => {
    const hi = r * H + 9, lo = r * H + 35; let d = '';
    g += `<text x="0" y="${r*H+27}">${name}</text>`;
    if (kind === 'clk') { for (let i = 0; i < n; i++) d += `${i ? 'V' + hi : 'M' + L + ' ' + lo + 'V' + hi}H${L+i*W+W/2}V${lo}H${L+(i+1)*W}`; }
    else if (kind === 'bit') { let on = false; v.forEach((b, i) => { const y = b ? hi : lo; if (b == null) { on = false; return; } d += `${on ? 'V' : 'M' + (L+i*W) + ' '}${y}H${L+(i+1)*W}`; on = true; }); }
    else v.forEach((s, i) => { if (s != null) g += `<rect x="${L+i*W+2}" y="${hi}" width="${W-4}" height="26" rx="6" fill="${s === 'S4' ? 'var(--amber)' : 'var(--bg)'}" stroke="var(--ink)"/><text x="${L+i*W+W/2}" y="${r*H+27}" text-anchor="middle" style="${s === 'S4' ? 'fill:#0d1016' : ''}">${s}</text>`; });
    if (d) g += `<path d="${d}" fill="none" stroke="${col}" stroke-width="3"/>`;
  });
  return `<svg width="${L+n*W+4}" height="${rows.length*H+4}" role="img" aria-label="Waveform">${g}</svg>`;
}


// Course map: every lesson gets its day number and date here
const LESSONS = [{day: 1, date: '2026-12-25', name: 'FSM: 1011 detector', month: -1, week: null}];
if (LANG === 'en') MONTHS.forEach((m, i) => { const e = MONTHS_EN[i], w = e[3].trim().split('\n'); m[3] = m[3].trim().split('\n').map((l, k) => l.split('|')[0] + '|' + w[k]).join('\n'); m[0] = e[0]; m[1] = e[1]; m[2] = e[2]; });
MONTHS.forEach((m, mi) => m[3].trim().split('\n').forEach(l => {
  const [mon, week, list, sat] = l.split('|');
  list.split(';').forEach((name, i) => LESSONS.push({day: LESSONS.length + 1, date: new Date(Date.parse(mon) + i * 864e5).toISOString().slice(0, 10), name, month: mi, week, mon, sat}));
}));
const dateHi = s => new Intl.DateTimeFormat(tx('en-GB', 'hi-IN'), {day: 'numeric', month: 'long', timeZone: 'UTC', numberingSystem: 'latn'}).format(new Date(s + 'T00:00Z'));
const dayUrl = d => d === 1 ? tx('day1-en.html', 'day1.html') : 'day.html?d=' + d;
