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
  }
];
