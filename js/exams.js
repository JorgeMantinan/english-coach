// Exam definitions. Each exam: id, title, desc, icon, minutes, questionCount, source (pool names), passScore
window.EXAMS = [
  {
    id: "general",
    title: "General English",
    icon: "🌐",
    desc: "Grammar, vocabulary, false friends and connectors. The broadest test of your everyday English.",
    minutes: 20,
    count: 25,
    sources: ["grammar", "false-friends", "phrasal", "connectors", "tech"],
    pass: 15
  },
  {
    id: "grammar-exam",
    title: "Grammar Exam",
    icon: "📐",
    desc: "Tenses, articles, prepositions, conditionals, modals, passive voice and more.",
    minutes: 15,
    count: 20,
    sources: ["grammar"],
    pass: 12
  },
  {
    id: "tech-exam",
    title: "Tech English",
    icon: "💻",
    desc: "Programming vocabulary, phrasal verbs used in tech, and workplace listening.",
    minutes: 15,
    count: 20,
    sources: ["tech", "phrasal", "listening"],
    pass: 12
  },
  {
    id: "vocab-exam",
    title: "Vocabulary Exam",
    icon: "📖",
    desc: "Phrasal verbs, connectors, idioms and collocations — how natural do you sound?",
    minutes: 15,
    count: 20,
    sources: ["phrasal", "connectors", "idioms", "collocations"],
    pass: 12
  },
  {
    id: "business-exam",
    title: "Business & Email",
    icon: "💼",
    desc: "Professional phrases for emails, meetings, and workplace communication.",
    minutes: 12,
    count: 15,
    sources: ["business-email", "meetings-quiz", "collocations"],
    pass: 9
  },
  {
    id: "final-exam",
    title: "Final Exam (Comprehensive)",
    icon: "🎓",
    desc: "The ultimate challenge: everything mixed. 40 questions, 30 minutes. Pass to earn your certificate.",
    minutes: 30,
    count: 40,
    sources: ["grammar", "false-friends", "phrasal", "connectors", "tech", "listening", "idioms", "collocations", "business-email"],
    pass: 24
  },

  // ---- Level practice (NOT official exams) ----
  // Difficulty comes from items in this app tagged with that CEFR level
  // (`ce` field), so the questions really are of similar difficulty.
  // The descriptions say so explicitly: this is practice, not an official test.
  {
    id: "lvl-a1",
    level: "A1",
    title: "Level A1 practice",
    icon: "🌱",
    desc: "Similar a este nivel A1 — no es un examen oficial. Questions tagged A1.",
    minutes: 12,
    count: 15,
    sources: [],
    pass: 9
  },
  {
    id: "lvl-a2",
    level: "A2",
    title: "Level A2 practice",
    icon: "🌿",
    desc: "Similar a este nivel A2 — no es un examen oficial. Questions tagged A2.",
    minutes: 15,
    count: 20,
    sources: [],
    pass: 12
  },
  {
    id: "lvl-b1",
    level: "B1",
    title: "Level B1 practice",
    icon: "🌳",
    desc: "Similar a este nivel B1 — no es un examen oficial. Questions tagged B1.",
    minutes: 18,
    count: 25,
    sources: [],
    pass: 15
  },
  {
    id: "lvl-b2",
    level: "B2",
    title: "Level B2 practice",
    icon: "🏔️",
    desc: "Similar a este nivel B2 — no es un examen oficial. Questions tagged B2.",
    minutes: 15,
    count: 20,
    sources: [],
    pass: 12
  }
];
