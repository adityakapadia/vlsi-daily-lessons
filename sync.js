// Progress lives in this browser first, and on the server too once a passcode is given.
// Lesson pages only know window.claude.use('db'), so this file provides that interface.
const PASS_KEY = 'vlsi-passcode';
const getPass = () => { try { return localStorage.getItem(PASS_KEY) || ''; } catch { return ''; } };
const setPass = p => { try { p ? localStorage.setItem(PASS_KEY, p) : localStorage.removeItem(PASS_KEY); } catch {} };
async function api(method, id, body) {
  const r = await fetch('/api/progress' + (id ? '?id=' + encodeURIComponent(id) : ''), {method, cache: 'no-store',
    headers: {'x-passcode': encodeURIComponent(getPass()), ...(body ? {'content-type': 'application/json'} : {})}, body: body ? JSON.stringify(body) : undefined});
  if (!r.ok) throw Object.assign(new Error('sync ' + r.status), {status: r.status});
  return r.json();
}
const remoteDb = {doc: path => { const id = path.split('/')[1]; return {
  get: async () => { const {data} = await api('GET', id); return {exists: !!data, data: () => data, metadata: {fromCache: false}}; },
  set: data => api('PUT', id, data)}; }};
window.claude = {use: async name => name === 'db' && getPass() ? remoteDb : null};
const localDay = d => { try { return JSON.parse(localStorage.getItem('vlsi-day' + d)); } catch { return null; } };
