// NOTE: this file's logic was moved to lib/antilink.js and is now wired
// directly into index.js's message handler, because the `cmd({ on: 'body' })`
// registration style used here isn't supported by this bot's command loader
// (it only matches actual typed commands like `.tagall`), so this file's
// handler was silently never executing. Kept as a no-op to avoid confusion.
