// Oral fluency exam for US job interviews: 8 questions the app reads out loud,
// answered by voice. The transcript of each answer is graded by AI
// (OpenCode Go first, Gemini free tier as fallback) in api/oral-grade.js,
// behind a passphrase so only the owner can spend the quota.
window.ORAL_EXAM = [
  {
    id: "oe1",
    category: "Introduction",
    question: "Can you tell me about yourself and what you do as a developer?",
    keys: ["backend", "developer", "experience", "apis", "javascript", "requirements", "tested"],
    modelAnswer: "I'm a backend developer with five years of experience building APIs and web services. I mostly work with JavaScript and Python, and I enjoy turning messy requirements into clean, well-tested code.",
    es: "Cuéntame sobre ti y qué haces como desarrollador."
  },
  {
    id: "oe2",
    category: "Strengths",
    question: "What do you consider your strongest skill as a developer, and why?",
    keys: ["strongest", "skill", "debugging", "calm", "logs", "root cause"],
    modelAnswer: "I think my strongest skill is debugging. I stay calm when production is broken, I read the logs carefully, and I usually find the root cause before I change anything.",
    es: "¿Cuál consideras tu habilidad más fuerte como desarrollador y por qué?"
  },
  {
    id: "oe3",
    category: "Past experience",
    question: "Tell me about a difficult bug you solved. What happened and how did you fix it?",
    keys: ["bug", "reproduced", "race condition", "payment", "fixed", "lock", "tests"],
    modelAnswer: "We had a bug where orders disappeared after checkout. I reproduced it locally, found a race condition in the payment worker, and fixed it by adding a lock. The tests caught it from then on.",
    es: "Háblame de un bug difícil que resolviste. Qué pasó y cómo lo arreglaste."
  },
  {
    id: "oe4",
    category: "Technical",
    question: "How would you explain what an API is to a non-technical person?",
    keys: ["waiter", "restaurant", "request", "result", "programs", "talk"],
    modelAnswer: "An API is like a waiter in a restaurant. You tell them what you want, they take your request to the kitchen, and they bring back the result. It's the part that lets two programs talk to each other.",
    es: "Explica qué es una API como si yo no fuera técnico."
  },
  {
    id: "oe5",
    category: "Problem solving",
    question: "A production service is down right now. What would you do first?",
    keys: ["alerts", "dashboards", "logs", "deployments", "roll back", "communicate"],
    modelAnswer: "First I would check the alerts and the dashboards to see what broke. Then I would look at the recent deployments and the logs. If it's urgent, I would roll back the last release and communicate with the team.",
    es: "Un servicio de producción está caído ahora mismo. Cuéntame qué harías primero."
  },
  {
    id: "oe6",
    category: "Teamwork",
    question: "Describe a time you disagreed with a teammate. How did you handle it?",
    keys: ["disagreed", "teammate", "pros and cons", "simpler", "design", "retros"],
    modelAnswer: "I once disagreed with a teammate about the database schema. Instead of arguing, I suggested that we write down the pros and cons of each option. In the end we chose the simpler design, and we still talk about it in retros.",
    es: "Describe una vez que no estuviste de acuerdo con un compañero. ¿Cómo lo manejaste?"
  },
  {
    id: "oe7",
    category: "Stakeholders",
    question: "A client asks for a change that would delay the deadline. How do you respond?",
    keys: ["understand", "problem", "options", "scope", "deadline", "iteration"],
    modelAnswer: "I would first understand what problem the change solves. Then I would offer options: we can ship the original scope on time and add the change in the next iteration, or we can move the deadline.",
    es: "Un cliente pide un cambio que retrasaría el plazo. ¿Cómo respondes?"
  },
  {
    id: "oe8",
    category: "Expectations",
    question: "Why do you want to work with a US-based team, and what do you expect from the role?",
    keys: ["feedback", "ownership", "grow", "engineer", "ships", "teammates"],
    modelAnswer: "I want to work with a US team because I enjoy fast feedback and clear ownership. I expect to grow as an engineer, write code that ships every week, and learn from experienced teammates.",
    es: "¿Por qué quieres trabajar con un equipo de EE. UU. y qué esperas del puesto?"
  }
];
