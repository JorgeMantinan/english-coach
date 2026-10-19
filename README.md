# English Coach 🎓

Interactive English learning app for Spanish-speaking programmers preparing for US tech jobs.

**Live:** https://mantienglish.vercel.app

## Features

- **845+ exercises** across 14 modules: grammar, phrasal verbs, tech vocabulary, false friends, idioms, collocations, business email, listening, meeting dialogues, interview prep, and pronunciation
- **Duolingo-style daily lessons** with XP, streaks, and adaptive scheduling (spaced repetition)
- **Timed exams** (6 types) with deferred feedback, category breakdown, and certificates
- **Level test** that estimates your CEFR level (A2–C1)
- **Sounds & Pronunciation** module — English vowels vs Spanish, consonant traps, minimal pairs with audio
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

## Deploy

```bash
vercel deploy --prod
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
