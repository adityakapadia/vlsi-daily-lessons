// GET /api/progress        progress for all days
// GET /api/progress?id=dayN one day
// PUT /api/progress?id=dayN save one day
// Env: COURSE_PASSCODE (you choose it), KV_REST_API_URL and KV_REST_API_TOKEN (from the Upstash integration)
const { createHash, timingSafeEqual } = require('node:crypto');
const HASH = 'vlsi:progress', MAX = 60000, TRIES = 20;
const sha = s => createHash('sha256').update(String(s)).digest();

module.exports = async (req, res) => {
  res.setHeader('cache-control', 'no-store');
  const { COURSE_PASSCODE: pass, KV_REST_API_URL: url, KV_REST_API_TOKEN: token } = process.env;
  if (!pass || pass.length < 8 || !url || !token) return res.status(503).json({ error: 'not configured' });
  const redis = async (...cmd) => {
    const r = await fetch(url, { method: 'POST', headers: { authorization: `Bearer ${token}` }, body: JSON.stringify(cmd) });
    if (!r.ok) throw new Error('redis ' + r.status);
    return (await r.json()).result;
  };
  try {
    // Count wrong passcodes so nobody can guess their way in
    const ip = String(req.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim();
    const failKey = 'vlsi:fail:' + sha(ip).toString('hex').slice(0, 16);
    if (Number(await redis('GET', failKey)) >= TRIES) return res.status(429).json({ error: 'too many tries' });
    let given = ''; try { given = decodeURIComponent(req.headers['x-passcode'] || ''); } catch {}
    if (!timingSafeEqual(sha(given), sha(pass))) {
      if (await redis('INCR', failKey) === 1) await redis('EXPIRE', failKey, 3600);
      return res.status(401).json({ error: 'wrong passcode' });
    }
    const id = req.query.id;
    if (id !== undefined && !/^day([1-9]\d{0,2})$/.test(id)) return res.status(400).json({ error: 'bad id' });
    if (req.method === 'GET' && !id) {
      const flat = await redis('HGETALL', HASH) || [], all = {};
      for (let i = 0; i < flat.length; i += 2) all[flat[i]] = JSON.parse(flat[i + 1]);
      return res.json({ data: all });
    }
    if (req.method === 'GET') { const v = await redis('HGET', HASH, id); return res.json({ data: v ? JSON.parse(v) : null }); }
    if (req.method === 'PUT' && id) {
      const b = req.body;
      if (!b || typeof b !== 'object' || Array.isArray(b)) return res.status(400).json({ error: 'bad body' });
      const text = JSON.stringify(b);
      if (text.length > MAX) return res.status(413).json({ error: 'too large' });
      await redis('HSET', HASH, id, text);
      return res.json({ ok: true });
    }
    return res.status(405).json({ error: 'method' });
  } catch (e) { console.error(e.message); return res.status(502).json({ error: 'storage' }); }
};
