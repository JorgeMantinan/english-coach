// Interview prep for software developer positions (US style)
window.INTERVIEW = [
  {
    id:"iv01",
    category:"intro",
    question:"Tell me about yourself.",
    answer:"I'm a software developer with X years of experience, mostly working with [your stack]. In my current role at [company], I focus on [what you do: e.g., building web applications, backend services]. I enjoy solving complex problems and working in a team. Lately I've been especially interested in [something relevant to the new job].",
    tips:"Keep it to ~60-90 seconds: present → past → future. Don't recite your whole CV.",
    es:"Cuéntame sobre ti.",
    keywords:["experience","stack","role","focused","interested"]
  },
  {
    id:"iv02",
    category:"intro",
    question:"Why do you want to work here?",
    answer:"I've been following [company] for a while and I'm impressed by [product/mission/tech stack]. I'm looking for a role where I can grow as a developer and contribute to something meaningful. Also, your engineering culture — especially [code reviews, remote work, innovation] — really resonates with me.",
    tips:"Show you researched the company. Be specific, not generic.",
    es:"¿Por qué quieres trabajar aquí?",
    keywords:["followed","impressed","grow","contribute","culture"]
  },
  {
    id:"iv03",
    category:"intro",
    question:"What is your greatest strength?",
    answer:"I'd say problem-solving. When I face a complex bug or a new requirement, I enjoy breaking it down into smaller pieces. For example, at my last job I reduced the API response time by 40% by identifying the slow queries and adding proper indexes.",
    tips:"Pick a strength relevant to the job and back it with a concrete example.",
    es:"¿Cuál es tu mayor fortaleza?",
    keywords:["problem-solving","breaking it down","example","reduced","improved"]
  },
  {
    id:"iv04",
    category:"intro",
    question:"What is your biggest weakness?",
    answer:"I sometimes get too deep into the details. I'm working on it by time-boxing my tasks and asking for feedback earlier. It's gotten much better with practice.",
    tips:"Pick a real but fixable weakness. Always add what you're doing about it.",
    es:"¿Cuál es tu mayor debilidad?",
    keywords:["too deep","working on it","time-boxing","feedback","improving"]
  },
  {
    id:"iv05",
    category:"technical",
    question:"Explain a technical concept you know well to a non-technical person.",
    answer:"I'd pick databases. I explain that a database is like a giant spreadsheet that lives on a server. When an app needs to save or find information — like a user's profile — it asks the database. I'd mention that we use indexes, which are like the index of a book, to find data fast.",
    tips:"Use analogies. Avoid jargon. Show you can communicate clearly.",
    es:"Explica un concepto técnico a una persona no técnica.",
    keywords:["analogy","like","spreadsheet","indexes","simple"]
  },
  {
    id:"iv06",
    category:"technical",
    question:"Tell me about a challenging bug you fixed.",
    answer:"We had a memory leak in production that caused crashes every few days. I started by profiling the app, then found that event listeners were being added but never removed. I fixed it by cleaning up the listeners on component unmount and added a monitoring alert. After that, the crashes stopped.",
    tips:"Structure: context → problem → what YOU did → result. Use 'I' not 'we' for your actions.",
    es:"Háblame de un bug difícil que arreglaste.",
    keywords:["memory leak","profiling","fixed","monitoring","result"]
  },
  {
    id:"iv07",
    category:"technical",
    question:"How do you approach code reviews?",
    answer:"I start by understanding the goal of the pull request. Then I look at correctness first, then design, then style. I ask questions rather than giving orders — like 'what do you think about extracting this into a helper?' I also make sure to acknowledge good work, not just point out problems.",
    tips:"Show humility and teamwork. Mention that you give AND receive feedback well.",
    es:"¿Cómo abordas las revisiones de código?",
    keywords:["goal","correctness","design","questions","acknowledge"]
  },
  {
    id:"iv08",
    category:"technical",
    question:"Describe a time you had a disagreement with a teammate. How did you handle it?",
    answer:"We disagreed about using a third-party library versus building in-house. I suggested we write a quick comparison: pros, cons, and maintenance cost. After seeing the data, we chose the library because the team lacked experience maintaining that kind of tool. We stayed respectful throughout and the relationship was fine afterward.",
    tips:"Show maturity: data over opinions, respect, team-first mentality.",
    es:"Describe una discusión con un compañero y cómo la manejaste.",
    keywords:["disagreed","comparison","data","respectful","relationship"]
  },
  {
    id:"iv09",
    category:"behavioral",
    question:"Tell me about a time you had to meet a tight deadline.",
    answer:"We had two weeks to deliver a feature for a client demo. I worked with the product owner to cut scope to the essentials, then we split the work so each person focused on one area. I also worked one weekend. We shipped on time, and the client was happy. The follow-up features came in the next sprints.",
    tips:"Show prioritization and communication, not just 'I worked harder'.",
    es:"Háblame de una vez que tuviste una fecha límite ajustada.",
    keywords:["cut scope","split the work","shipped","on time","prioritize"]
  },
  {
    id:"iv10",
    category:"behavioral",
    question:"Describe a time you made a mistake at work.",
    answer:"I once pushed a config change that broke staging for a few hours. I immediately notified the team, helped restore the service, and then added a checklist for config changes plus a CI check that validates configs before deploy. I learned to double-check and to make failures harder to reach production.",
    tips:"Own the mistake. Focus on what you LEARNED and how you PREVENTED it from happening again.",
    es:"Describe un error que cometiste en el trabajo.",
    keywords:["notified","restored","checklist","prevented","learned"]
  },
  {
    id:"iv11",
    category:"behavioral",
    question:"How do you handle pressure?",
    answer:"I stay calm and prioritize. When things get stressful, I write down everything that needs to be done, sort by impact and urgency, and tackle the most important one first. I also communicate early — if I'm at risk, I tell my manager instead of hoping it resolves itself.",
    tips:"Give a method, not just 'I handle it well'.",
    es:"¿Cómo manejas la presión?",
    keywords:["prioritize","communicate early","impact","urgency","calm"]
  },
  {
    id:"iv12",
    category:"behavioral",
    question:"Why are you leaving your current job?",
    answer:"I've learned a lot at my current company, especially [skill]. Now I'm looking for an opportunity where I can take on more responsibility and work with [something the new job offers: e.g., larger scale, different tech, international team]. I'm excited about the growth possibilities here.",
    tips:"Never badmouth your current employer. Be positive and forward-looking.",
    es:"¿Por qué te vas de tu trabajo actual?",
    keywords:["learned a lot","looking for","responsibility","growth","excited"]
  },
  {
    id:"iv13",
    category:"situational",
    question:"How would you handle a situation where you don't know the answer?",
    answer:"First, I'd try to research it: documentation, similar code in the codebase, maybe a quick web search. If I'm still stuck after 30 minutes, I'd ask a teammate — but I'd come with what I've tried and my best guess. I believe in being resourceful but also not wasting the team's time.",
    tips:"Show balance: independent but not afraid to ask.",
    es:"¿Cómo manejas una situación en la que no sabes la respuesta?",
    keywords:["research","documentation","ask","tried","resourceful"]
  },
  {
    id:"iv14",
    category:"situational",
    question:"What would you do if you found a critical bug in production on a Friday afternoon?",
    answer:"First, assess the impact: is it affecting users right now? If yes, I'd immediately notify the team and the on-call. Then I'd suggest a rollback if the cause is clear, or a hotfix. We'd deploy the fix, verify it, and then document it for the post-mortem on Monday. The key is fast communication and a careful fix.",
    tips:"Show you understand production seriousness and process.",
    es:"¿Qué harías si encuentras un bug crítico en producción un viernes por la tarde?",
    keywords:["assess","impact","notify","rollback","post-mortem"]
  },
  {
    id:"iv15",
    category:"situational",
    question:"How do you stay updated with new technologies?",
    answer:"I read blogs like Martin Fowler's and the React blog, follow a few engineers on Twitter/X, and listen to podcasts like Syntax or CodeNewbie during my commute. I also like building small side projects to try new tools hands-on. Recently I've been exploring [a relevant tech].",
    tips:"Mention specific sources. Show genuine curiosity.",
    es:"¿Cómo te mantienes actualizado con nuevas tecnologías?",
    keywords:["blogs","podcasts","side projects","exploring","learning"]
  },
  {
    id:"iv16",
    category:"closing",
    question:"Do you have any questions for us?",
    answer:"Yes, a few! What does a typical day look like for this role? How does the team handle code reviews and technical decisions? What's the biggest challenge the team is facing right now? And how do you support professional growth?",
    tips:"ALWAYS have questions. Ask about the role, team, and challenges — not just salary/benefits first.",
    es:"¿Tienes alguna pregunta para nosotros?",
    keywords:["typical day","code reviews","challenges","growth","team"]
  },
  {
    id:"iv17",
    category:"closing",
    question:"Where do you see yourself in five years?",
    answer:"I see myself as a strong engineer who can own features end to end and mentor newer developers. I'm also interested in [tech lead / architecture / a specific domain], and I'd love to grow in that direction if there's room here.",
    tips:"Show ambition but tie it to the company's opportunities.",
    es:"¿Dónde te ves en cinco años?",
    keywords:["own features","mentor","grow","interested","direction"]
  },
  {
    id:"iv18",
    category:"technical",
    question:"What is the difference between SQL and NoSQL databases?",
    answer:"SQL databases are relational — data lives in tables with a fixed schema, and you use SQL to query them. They're great for complex queries and transactions. NoSQL databases are more flexible — document, key-value, or graph models — and scale well horizontally. I choose based on the data model and access patterns.",
    tips:"Don't just define — show WHEN you'd choose each.",
    es:"¿Cuál es la diferencia entre bases de datos SQL y NoSQL?",
    keywords:["relational","schema","flexible","scale","access patterns"]
  },
  {
    id:"iv19",
    category:"technical",
    question:"What is REST and what makes a good API?",
    answer:"REST is an architectural style where resources are identified by URLs and manipulated with HTTP methods — GET, POST, PUT, DELETE. A good API is consistent, well-documented, returns proper status codes, handles errors gracefully, and is versioned so changes don't break clients.",
    tips:"Mention status codes and versioning — interviewers love those details.",
    es:"¿Qué es REST y qué hace buena a una API?",
    keywords:["resources","HTTP methods","status codes","errors","versioned"]
  },
  {
    id:"iv20",
    category:"technical",
    question:"How do you ensure code quality?",
    answer:"At multiple levels: writing unit and integration tests, doing thorough code reviews, keeping functions small and focused, and running linters and static analysis in CI. I also believe in refactoring continuously — not a big rewrite, but small improvements every sprint.",
    tips:"Show a SYSTEMATIC approach, not just 'I write tests'.",
    es:"¿Cómo aseguras la calidad del código?",
    keywords:["tests","code reviews","small functions","CI","refactoring"]
  },
  {
    id:"iv21",
    category:"technical",
    question:"What is your experience with Agile/Scrum?",
    answer:"I've worked in two-week sprints with daily standups, sprint planning, and retrospectives. I'm comfortable estimating with story points, updating tickets, and communicating blockers early. I appreciate the rhythm of sprints, though I also value async work to protect focus time.",
    tips:"Mention ceremonies but also that you understand the PRINCIPLES (communication, improvement).",
    es:"¿Qué experiencia tienes con Agile/Scrum?",
    keywords:["sprints","standups","estimating","blockers","retrospectives"]
  },
  {
    id:"iv22",
    category:"behavioral",
    question:"Tell me about a time you received critical feedback.",
    answer:"In a review, my manager said my pull requests were hard to review because they were too large. I started breaking them into smaller PRs with clear descriptions. My next PR was reviewed in 20 minutes instead of two days. I'm grateful for that feedback because it made me a better teammate.",
    tips:"Show you ACCEPTED the feedback and CHANGED your behavior. Interviewers love this.",
    es:"Háblame de una vez que recibiste feedback crítico.",
    keywords:["critical feedback","smaller PRs","changed","grateful","better teammate"]
  },
  {
    id:"iv23",
    category:"situational",
    question:"How would you onboard yourself into an existing codebase?",
    answer:"I'd start with the README and architecture docs, then clone the repo and run it locally. I'd read the main entry points and trace a common user flow end to end. I'd also schedule short chats with team members to understand the domain. And I'd pick a small ticket to ship early — nothing teaches like shipping.",
    tips:"Show a STRUCTURED approach and eagerness to contribute fast.",
    es:"¿Cómo te incorporarías a una base de código existente?",
    keywords:["README","run locally","trace","chat","small ticket","ship"]
  },
  {
    id:"iv24",
    category:"technical",
    question:"What is the difference between authentication and authorization?",
    answer:"Authentication answers 'who are you?' — like logging in with a username and password or a token. Authorization answers 'what can you do?' — like checking if a user has permission to delete a project. In practice, authN comes first, then authZ checks roles or permissions on each request.",
    tips:"Simple definitions + a practical example. This is a very common question.",
    es:"¿Cuál es la diferencia entre autenticación y autorización?",
    keywords:["who are you","what can you do","permissions","roles","JWT"]
  },
  {
    id:"iv25",
    category:"closing",
    question:"What are your salary expectations?",
    answer:"Based on my research for this role in [city/remote], I'm targeting a range of [X–Y]. I'm open to discussing the full package — salary, equity, and benefits. What's the budget you have in mind for this position?",
    tips:"Research on levels.fyi or Glassdoor. Give a range, then turn the question back.",
    es:"¿Cuáles son tus expectativas salariales?",
    keywords:["research","range","package","equity","budget"]
  },
  {
    id:"iv26",
    category:"technical",
    question:"What is the difference between authentication and authorization?",
    answer:"Authentication answers 'who are you?' — logging in with credentials or a token. Authorization answers 'what can you do?' — checking roles or permissions on each request. AuthN comes first, then AuthZ.",
    tips:"This is very common. Give a clear definition and a practical example.",
    es:"¿Cuál es la diferencia entre autenticación y autorización?",
    keywords:["who are you","what can you do","roles","permissions","JWT"]
  },
  {
    id:"iv27",
    category:"technical",
    question:"How do you handle technical debt?",
    answer:"I acknowledge it, document it, and prioritize it. I try to fix small debts opportunistically during other tasks. For big ones, I make a business case: what's the risk, what's the cost of waiting, and what's the plan.",
    tips:"Show you balance engineering idealism with business reality.",
    es:"¿Cómo manejas la deuda técnica?",
    keywords:["acknowledge","document","prioritize","business case","risk"]
  },
  {
    id:"iv28",
    category:"behavioral",
    question:"Tell me about a time you had to learn something quickly.",
    answer:"We had to adopt Kubernetes for a new service with a two-week deadline. I took an online course, built a small test cluster at home, and pair-programmed with a colleague who had experience. We shipped on time, and I became the go-to person for K8s on the team.",
    tips:"Structure: challenge → actions → result. Show resourcefulness.",
    es:"Háblame de una vez que tuviste que aprender algo rápido.",
    keywords:["online course","hands-on","pair-programmed","shipped","became"]
  },
  {
    id:"iv29",
    category:"situational",
    question:"How would you prioritize tasks when everything feels urgent?",
    answer:"I'd separate 'urgent' from 'important'. I use impact vs effort: quick wins first, then high-impact items. I also communicate with stakeholders to align expectations — sometimes 'urgent' just means nobody asked when it's really needed.",
    tips:"Show a framework (Eisenhower, impact/effort) and communication.",
    es:"¿Cómo priorizarías cuando todo parece urgente?",
    keywords:["urgent vs important","impact","effort","communicate","align"]
  },
  {
    id:"iv30",
    category:"technical",
    question:"What is your experience with CI/CD?",
    answer:"I've set up pipelines with GitHub Actions and GitLab CI. Typical flow: lint, unit tests, build, integration tests, deploy to staging, then manual or automatic promotion to production. I believe in making pipelines fast and reliable — if CI is flaky, people stop trusting it.",
    tips:"Mention specific tools and the PRINCIPLES (fast, reliable, trusted).",
    es:"¿Qué experiencia tienes con CI/CD?",
    keywords:["GitHub Actions","lint","tests","staging","fast","reliable"]
  },
  {
    id:"iv31",
    category:"behavioral",
    question:"Describe a time you mentored a junior developer.",
    answer:"A junior joined our team and struggled with code reviews. Instead of just approving or rejecting, I started pairing with them for 30 minutes twice a week. We reviewed code together and discussed why. Within two months, their PRs needed fewer comments and they started mentoring the next hire.",
    tips:"Show specific actions and measurable improvement.",
    es:"Describe una vez que mentorizaste a un junior.",
    keywords:["paired","code reviews","why","improved","mentored the next"]
  },
  {
    id:"iv32",
    category:"situational",
    question:"What would you do if you disagreed with a technical decision made by your tech lead?",
    answer:"First, I'd make sure I understand their reasoning — maybe I'm missing context. Then I'd present my concerns with data or a small prototype. If they still decide differently, I'd support the decision openly and revisit it later if results warrant it.",
    tips:"Show respect for hierarchy but willingness to advocate with evidence.",
    es:"¿Qué harías si no estuvieras de acuerdo con una decisión técnica del tech lead?",
    keywords:["understand reasoning","data","prototype","support","revisit"]
  },
  {
    id:"iv33",
    category:"technical",
    question:"How do you approach debugging a production issue?",
    answer:"I start by gathering data: logs, metrics, recent changes. I form a hypothesis and test it. If it's critical, I prioritize mitigation (rollback, feature flag) over root cause. Once stable, I do a postmortem to prevent recurrence.",
    tips:"Emphasize: data first, mitigate fast, then root-cause.",
    es:"¿Cómo abordas la depuración de un problema en producción?",
    keywords:["logs","metrics","hypothesis","mitigate","postmortem"]
  },
  {
    id:"iv34",
    category:"intro",
    question:"What kind of work environment do you thrive in?",
    answer:"I do best in environments with strong code review culture, autonomy, and clear goals. I like async communication for deep work and synchronous for complex discussions. I also value teams that treat mistakes as learning opportunities.",
    tips:"Align your answer with the company's known culture (research them).",
    es:"¿En qué entorno de trabajo rindes mejor?",
    keywords:["code review","autonomy","async","learning","mistakes"]
  },
  {
    id:"iv35",
    category:"behavioral",
    question:"Tell me about a time you failed or made a bad decision.",
    answer:"I once chose a new database for a project without fully evaluating the operational cost. Six months later, we were struggling with backups and monitoring. I wrote a postmortem, we migrated to a managed service, and I learned to evaluate 'boring' technology for critical systems.",
    tips:"Own it fully. Show the lesson learned and how you changed.",
    es:"Háblame de un fracaso o mala decisión.",
    keywords:["chose","operational cost","postmortem","migrated","learned"]
  },
  {
    id:"iv36",
    category:"situational",
    question:"How would you onboard yourself into a large legacy codebase?",
    answer:"I'd start with architecture docs and the main entry point, then trace one critical user flow end to end. I'd read recent PRs to understand conventions, run the app locally, and pick a small bug to fix first. I'd also schedule 15-minute chats with original authors of key modules.",
    tips:"Show a systematic approach and eagerness to contribute quickly.",
    es:"¿Cómo te incorporarías a una base de código heredada grande?",
    keywords:["architecture","trace","recent PRs","small bug","original authors"]
  },
  {
    id:"iv37",
    category:"technical",
    question:"Explain the concept of idempotency with an example.",
    answer:"An operation is idempotent if doing it multiple times has the same effect as doing it once. For example, setting a user's status to 'active' is idempotent. But incrementing a counter is not — doing it twice changes the result. HTTP PUT should be idempotent; POST usually isn't.",
    tips:"Give a clear definition and a concrete API example.",
    es:"Explica el concepto de idempotencia con un ejemplo.",
    keywords:["same effect","PUT","POST","counter","setting"]
  },
  {
    id:"iv38",
    category:"closing",
    question:"Why should we hire you over other candidates?",
    answer:"I combine strong fundamentals with real shipping experience. I've delivered features end-to-end, from design discussions to production monitoring. I communicate clearly in English, I'm comfortable with your stack, and I'm excited about [specific company product/challenge]. I'll add value from week one.",
    tips:"Be confident but not arrogant. Tie everything back to THEIR needs.",
    es:"¿Por qué deberíamos contratarte a ti y no a otros?",
    keywords:["fundamentals","shipping","end-to-end","communicate","value from week one"]
  },
  {
    id:"iv39",
    category:"behavioral",
    question:"How do you stay organized when working on multiple tasks?",
    answer:"I keep a personal task list and timebox my day. I use the 'one deep work block' rule: mornings for coding, afternoons for meetings and reviews. I also write down decisions so I don't rely on memory. When context-switching, I leave notes for my future self.",
    tips:"Show a SYSTEM, not just 'I try to stay organized'.",
    es:"¿Cómo te organizas con múltiples tareas?",
    keywords:["timebox","deep work","decisions","context-switching","notes"]
  },
  {
    id:"iv40",
    category:"closing",
    question:"Do you have any questions for us? (Part 2 — deeper questions)",
    answer:"Yes. How does the team handle production incidents? What does the on-call rotation look like? How do you balance feature work vs tech debt? What's the most impactful project you've shipped this year? And how do you support engineers who want to grow into leadership?",
    tips:"Ask questions that show you think long-term about the role and team health.",
    es:"¿Tienes preguntas más profundas para nosotros?",
    keywords:["incidents","on-call","tech debt","impactful","leadership"]
  }
];
