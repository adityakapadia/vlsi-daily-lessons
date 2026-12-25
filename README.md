# VLSI रोज़ का पाठ

जनवरी से दिसंबर 2027 का visual course। Build step नहीं है: static pages और एक serverless function (`api/progress.js`)।

## Vercel पर

1. Repository को Vercel में Import करें। Framework Preset: Other. Build command खाली।
2. Storage में Upstash for Redis जोड़कर project से connect करें। इससे `KV_REST_API_URL` और `KV_REST_API_TOKEN` बनते हैं।
3. Settings में Environment Variables में `COURSE_PASSCODE` डालें: अपना नया passcode, कम से कम 8 अक्षर।
4. Redeploy करें और site के पहले page पर वही passcode डालें।

Storage सेट न हो तब भी site चलती है। तब progress सिर्फ उस browser में रहता है।

## Files

- `course.js`: पूरे साल का नक्शा। दिन के numbers इसी क्रम से बनते हैं, इसलिए lessons का क्रम बदलने से सहेजा progress गलत दिन पर दिखेगा।
- `chapters-01.js`: chapters का content.
- `engine.js`, `widgets.js`: chapter का ढाँचा और interactive चित्र।
- `day1.html`, `day1.js`, `code1.js`: Day 1 का अलग page.
- `sync.js`: browser और server के बीच progress.
