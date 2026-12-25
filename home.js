{
let remote = {};
const ready = d => d === 1 || !!CH[d];
const best = d => { const a = localDay(d), b = remote['day' + d]; return !a ? b : !b ? a : (b.updatedAt || 0) > (a.updatedAt || 0) ? b : a; };
const chip = l => { const p = best(l.day), st = p?.status === 'complete' ? 'ok' : p?.startedAt ? 'run' : '';
  const t = `<b>${l.day}</b> ${esc(l.name)}`;
  return ready(l.day) ? `<a class="chip ${st}" href="${dayUrl(l.day)}">${t}${st === 'ok' ? '<small>' + tx('done', 'पूरा') + '</small>' : st ? '<small>' + tx('in progress', 'जारी') + '</small>' : ''}</a>` : `<span class="chip soon">${t}</span>`; };
function draw() {
  const done = LESSONS.filter(l => best(l.day)?.status === 'complete').length, made = LESSONS.filter(l => ready(l.day));
  $('count').textContent = tx(`${done} of ${LESSONS.length} lessons complete`, `${LESSONS.length} में से ${done} पाठ पूरे`); $('prog').max = LESSONS.length; $('prog').value = done;
  const nx = made.find(l => best(l.day)?.status !== 'complete');
  $('nextday').hidden = !nx; if (nx) { $('nextday').href = dayUrl(nx.day); $('nextday').textContent = tx(`Open Day ${nx.day}: ${nx.name}`, `Day ${nx.day} खोलें: ${nx.name}`); }
  let html = `<section class="band mon"><h3>${tx('Start here', 'शुरुआत')}</h3><div class="chips">${chip(LESSONS[0])}</div></section>`;
  MONTHS.forEach((m, mi) => { const ws = [...new Set(LESSONS.filter(l => l.month === mi).map(l => l.mon))];
    html += `<section class="band mon"><h3>${m[0]}: ${m[1]}</h3><p><b>${tx('Proof for the month:', 'महीने का सबूत:')}</b> ${m[2]}</p>${ws.map(w => { const ls = LESSONS.filter(l => l.mon === w); return `<div class="wk2"><p><b>${tx(`From ${dateHi(w)}: ${ls[0].week}`, `${dateHi(w)} से: ${ls[0].week}`)}</b></p><div class="chips">${ls.map(chip).join('')}</div><p><span>${tx('Saturday:', 'शनिवार:')}</span> ${ls[0].sat}</p></div>`; }).join('')}</section>`; });
  $('map').innerHTML = html;
}
async function sync() {
  if (!getPass()) { $('sstate').textContent = tx('Progress is saved in this browser only. Enter the passcode to see it on every device.', 'अभी progress सिर्फ इस browser में सहेजा जा रहा है। Passcode डालने पर वह हर device पर दिखेगा।'); return; }
  $('sstate').textContent = tx('Connecting…', 'जोड़ रहे हैं…');
  try { remote = (await api('GET')).data; draw();
    for (const l of LESSONS) { const a = localDay(l.day), b = remote['day' + l.day]; if (a?.updatedAt && (!b || a.updatedAt > (b.updatedAt || 0))) await api('PUT', 'day' + l.day, a); }
    $('sstate').textContent = tx('Progress is saved to the server. Use the same passcode on your other devices.', 'Progress server पर सहेजा जा रहा है। दूसरे device पर यही passcode डालें।');
  } catch (e) { $('sstate').textContent = {401: tx('Wrong passcode.', 'Passcode गलत है।'), 429: tx('Too many wrong passcodes. Try again in an hour.', 'बहुत बार गलत passcode डाला गया। एक घंटे बाद कोशिश करें।'), 503: tx('Server storage is not set up yet. Progress is safe in this browser.', 'Server पर storage अभी सेट नहीं है। Progress इस browser में सुरक्षित है।')}[e.status] || tx('Could not reach the server. Progress is safe in this browser.', 'Server से संपर्क नहीं हुआ। Progress इस browser में सुरक्षित है।'); if (e.status === 401) setPass(''); }
}
$('pf').onsubmit = e => { e.preventDefault(); setPass($('pass').value.trim()); $('pass').value = ''; sync(); };
$('off').onclick = () => { setPass(''); remote = {}; draw(); sync(); };
draw(); sync();
}
