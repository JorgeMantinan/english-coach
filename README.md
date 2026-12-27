# English Coach 🎓

> 🇬🇧 English · 🇪🇸 [Español](README.es.md)

[![tests](https://github.com/JorgeMantinan/english-coach/actions/workflows/ci.yml/badge.svg)](https://github.com/JorgeMantinan/english-coach/actions/workflows/ci.yml)
[![uptime](https://github.com/JorgeMantinan/english-coach/actions/workflows/uptime.yml/badge.svg)](https://github.com/JorgeMantinan/english-coach/actions/workflows/uptime.yml)

Interactive English learning app for Spanish-speaking learners who want to
speak real, fluent English — for work, travel and the stage.

**Live:** https://mantienglish.amplify.app · **Privacy:** [privacy.html](privacy.html)

## Features

- **🗣️ Spoken conversations** — the app asks you a question **out loud** and you
  answer **out loud**: it listens, compares what you said with the model answer
  and scores the key points you actually pronounced, so you get a fluency
  readout before anyone else hears you
- **🎤 AI-graded oral exam** — your spoken answer goes to the AI, which grades
  grammar, vocabulary, fluency and relevance, answers in Spanish and hands you a
  model answer to study (passphrase-gated: only people you give the phrase to
  can take it)
- **4 learning profiles** — Developer 💻, Travel ✈️, General 🌐 and
  Music & Dance 🎭 (auditions, gigs, studio and stage vocabulary): each one
  hides the lessons that don't fit and shapes its own daily lesson
- **1,000+ exercises** across 20+ lesson cards: grammar, phrasal verbs, tech
  vocabulary, false friends, idioms, collocations, business email, listening,
  meeting dialogues, interview prep, pronunciation and more
- **Gamified daily lessons** with XP, streaks, and adaptive scheduling (spaced repetition)
- **Every answer explains itself** — correct answer, why it's right (EN) and the Spanish version, for right *and* wrong answers
- **Translate anything with 🌐** — prompts, sentences, options, explanations, reading passages and the phrase of the day, EN ⇄ ES, on demand (cached locally)
- **Listen to every option** — each answer choice has its own 🔊 button (Spanish text is read with a Spanish voice)
- **Back button (←)** — revisit any answered question with its feedback still on screen
- **📖 Dictionary** — browse/search every phrasal verb, connector, idiom, collocation and vocab list like a real dictionary, with translations, examples, audio and a practice button
- **Timed exams** with deferred feedback, category breakdown, and certificates
- **Level test** that estimates your CEFR level (A2–C1)
- **Sounds & Pronunciation** module — English vowels vs Spanish, consonant traps, minimal pairs with audio, letter rules (incl. the four sounds of *ough*)
- **Smart Review** — weak spots vs mastered items, with re-practice
- **⚙️ Settings** — one master volume for voices and sounds, EN/ES language toggle, dark mode
- **Cloud sync** — progress, notes and reports follow your account across devices (AWS Amplify + Postgres, row-level security)
- **Reports feed for the developer** — every user's "Report a problem" lands in one admin view; notes stay private per account
- **Progress export/import** as JSON
- **Keyboard shortcuts**: Enter (check/continue), 1–4 (pick option), Space (replay audio)
- **US English** voice via Web Speech API — no external audio files

## Tech

Vanilla HTML/CSS/JavaScript frontend — no frameworks. Backend on
**AWS Amplify Gen 3**: Postgres with row-level security (accounts, progress,
reports feed), Google + email auth, and a server-side `/api/oral-grade`
endpoint where the AI key lives — never in the browser.

## Run locally

Double-click `index.html` for local-only mode (no login), or run the full
stack (gateway + Postgres + dev server on `localhost:3000`):

```bash
aws amplifygen3 local run
```

## License

PolyForm Noncommercial1.0.0 — free for personal, educational and noncommercial
use; **any commercial use requires a separate license** (open an issue to
request it). See [LICENSE](LICENSE).

## Tests

```bash
node smoke-test.js     # data integrity + question builders (no dependencies)
npm i --no-save jsdom  # one-off, only for the UI test
node ui-test.js        # boots the real UI: sessions, feedback, back button,
                       # dictionary, translation and audio buttons
```

GitHub Actions runs both on every push and pull request (`ci.yml`).

## Deploy

Production runs on **AWS Amplify** — `https://mantienglish.amplify.app`
(Gen 3: static site + backend in one app).

```bash
git push origin master                      # code to GitHub (CI runs the tests)
aws amplifygen3 deploy -e production --profile manti   # deploy to production
```

## Content modules

| Module | Items |
|---|---|
| Grammar | 151 |
| Tech vocabulary | 180 |
| Phrasal verbs | 170 |
| Listening phrases | 96 |
| Connectors | 90 |
| False friends | 76 |
| Idioms | 70 |
| Collocations | 70 |
| Business email | 56 |
| Interview questions | 76 |
| Meeting dialogues | 50 |
| Travel vocabulary | 40 |
| Performing Arts vocabulary | 53 |
| Minimal pairs | 20 |
| Letter rules | 20 |
| Consonant sounds | 16 |
