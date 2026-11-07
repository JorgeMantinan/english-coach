# English Coach 🎓

Interactive English learning app for Spanish-speaking programmers preparing for US tech jobs.

**Live:** https://mantienglish.vercel.app

## Features

- **845+ exercises** across 14 modules: grammar, phrasal verbs, tech vocabulary, false friends, idioms, collocations, business email, listening, meeting dialogues, interview prep, and pronunciation
- **Duolingo-style daily lessons** with XP, streaks, and adaptive scheduling (spaced repetition)
- **Every answer explains itself** — correct answer, why it's right (EN) and the Spanish version, for right *and* wrong answers
- **Translate anything with 🌐** — prompts, sentences, options, explanations, reading passages and the phrase of the day, EN ⇄ ES, on demand (cached locally)
- **Listen to every option** — each answer choice has its own 🔊 button (Spanish text is read with a Spanish voice)
- **Back button (←)** — revisit any answered question with its feedback still on screen
- **📖 Dictionary** — browse/search every phrasal verb, connector, idiom, collocation and vocab list like a real dictionary, with translations, examples, audio and a practice button
- **Timed exams** (6 types) with deferred feedback, category breakdown, and certificates
- **Level test** that estimates your CEFR level (A2–C1)
- **Sounds & Pronunciation** module — English vowels vs Spanish, consonant traps, minimal pairs with audio, letter rules (incl. the four sounds of *ough*)
- **Smart Review** — weak spots vs mastered items, with re-practice
- **Dark mode**
- **Cloud sync** via GitHub Gist (progress syncs across phone and PC)
- **Progress export/import** as JSON
- **Keyboard shortcuts**: Enter (check/continue), 1–4 (pick option), Space (replay audio)
- **US English** voice via Web Speech API — no external audio files

## Tech

Pure HTML/CSS/JavaScript. No frameworks, no build step, no dependencies. Open `index.html` locally or deploy anywhere that serves static files.

## Run locally

Double-click `index.html`, or:

```bash
npx serve .
```

## Tests

```bash
node smoke-test.js     # data integrity + question builders (no dependencies)
npm i --no-save jsdom  # one-off, only for the UI test
node ui-test.js        # boots the real UI: sessions, feedback, back button,
                       # dictionary, translation and audio buttons
```

## Deploy

Connected to GitHub — **every push to `master` deploys automatically**, and
`mantienglish.vercel.app` is registered as a project domain, so it always
serves the latest production build.

```bash
git push origin master              # deploys on its own via Vercel Git
vercel deploy --prod --scope manti  # manual fallback (note the --scope)
```

## Content modules

| Module | Items |
|---|---|
| Grammar | 120 |
| Tech vocabulary | 160 |
| Phrasal verbs | 150 |
| Listening phrases | 80 |
| Connectors | 70 |
| False friends | 60 |
| Idioms | 50 |
| Collocations | 50 |
| Business email | 40 |
| Interview questions | 40 |
| Meeting dialogues | 25 |
| Minimal pairs | 20 |
| Letter rules | 20 |
| Consonant sounds | 16 |
