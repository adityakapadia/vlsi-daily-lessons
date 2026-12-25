# VLSI daily lessons

A visual course for January to December 2027, in English (default) and Hindi. No build step: static pages and one serverless function (`api/progress.js`).

## On Vercel

1. Import the repository. Framework Preset: Other. Leave the build command empty.
2. In Storage, add Upstash for Redis and connect it to the project. This creates `KV_REST_API_URL` and `KV_REST_API_TOKEN`.
3. In Settings, Environment Variables, add `COURSE_PASSCODE`: a new passcode of at least 8 characters.
4. Redeploy, then enter the same passcode on the first page of the site.

The site also works without storage. Progress then stays in that browser only.

## Files

- `course.js`: map of the whole year. Day numbers come from this order, so reordering lessons would show saved progress on the wrong day. `course.en.js` is its English text, row for row.
- `chapters-0N.js`: lessons in Hindi, with code, widgets and answer keys. `chapters-0N.en.js` is the English text over them. From February on, a lesson file holds both languages as `tx(english, hindi)`, and `tasks-0N.js` holds its simulator tasks (`sv: true` means Icarus cannot run it, `sv: 'uvm'` means it needs the UVM library, `sv: 'c'` marks a C task).
- `files.js`: which files a day needs. A lesson page loads only those. Extend `PARTS` with each new batch. `chapters-lib.js` holds what all lesson files share.
- `lang.js`: the language choice, and `tx(english, hindi)` for text in scripts.
- `engine.js`, `widgets.js`: the shared lesson page and its interactive figures.
- `day1.html` (Hindi), `day1-en.html` (English), `day1.js`, `code1.js`: Day 1 has its own page.
- `sync.js`: progress between browser and server.
