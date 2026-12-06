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
  },
  // ===== Fullstack TypeScript specific (your stack) =====
  {
    id:"iv41",
    category:"technical",
    question:"What's the difference between Server Components and Client Components in Next.js?",
    answer:"Server Components run on the server and never ship their JS to the browser — great for data fetching and heavy dependencies. Client Components run in the browser and can use useState, useEffect, and event handlers. You opt in with 'use client'. I usually keep components server-side by default and only mark the leaves that need interactivity as client.",
    tips:"Emphasize: server by default, 'use client' as the exception. Mention bundle size benefit.",
    es:"¿Cuál es la diferencia entre Server Components y Client Components en Next.js?",
    keywords:["server by default","use client","bundle size","data fetching","interactivity"]
  },
  {
    id:"iv42",
    category:"technical",
    question:"How do you handle data fetching in a Next.js App Router app?",
    answer:"For read-heavy pages I fetch directly in the Server Component — no useEffect, no loading state. For mutations I use Server Actions or a route handler. I use React Suspense for streaming, and revalidatePath or revalidateTag after writes so the cache invalidates. For client-side polling I still use SWR or React Query.",
    tips:"Show you understand the shift away from useEffect-fetching. Mention cache invalidation.",
    es:"¿Cómo haces data fetching en una app Next.js App Router?",
    keywords:["Server Component","Suspense","Server Actions","revalidatePath","cache","SWR"]
  },
  {
    id:"iv43",
    category:"technical",
    question:"Explain what hydration means and when it can cause problems.",
    answer:"Hydration is when React takes the server-rendered HTML and attaches event handlers so it becomes interactive. Problems happen when the server and client render different output — for example reading window or Date.now() during render, or random IDs. The fix is to move that logic into useEffect or make the component client-only.",
    tips:"Classic Next.js interview question. Know the 'mismatch' failure mode.",
    es:"Explica qué es la hidratación y cuándo causa problemas.",
    keywords:["attach event handlers","mismatch","window","useEffect","client-only"]
  },
  {
    id:"iv44",
    category:"technical",
    question:"How do you secure a Next.js API route or Server Action?",
    answer:"I verify the session server-side — never trust anything from the client. In middleware I check the JWT cookie for protected routes, and inside the handler I re-validate with the auth library because middleware can be bypassed. For mutations I also verify CSRF where relevant and validate the body with zod before touching the database.",
    tips:"Key point: middleware is not enough — re-check inside the handler. Mention zod.",
    es:"¿Cómo aseguras una ruta API o Server Action en Next.js?",
    keywords:["verify server-side","middleware not enough","re-validate","zod","CSRF"]
  },
  {
    id:"iv45",
    category:"technical",
    question:"What problem does NestJS's dependency injection solve?",
    answer:"DI lets you declare what a class needs — 'inject this UserRepository' — and Nest wires it up. That makes services testable because you can swap a real repository for a mock, and it keeps modules decoupled. In practice I register providers in the module and constructor-inject them into services.",
    tips:"Connect DI to testability and decoupling — that's what interviewers want to hear.",
    es:"¿Qué problema resuelve la inyección de dependencias en NestJS?",
    keywords:["testable","swap mock","decoupled","constructor injection","providers"]
  },
  {
    id:"iv46",
    category:"technical",
    question:"How would you structure a NestJS module for payments?",
    answer:"A payments module with a PaymentsController for HTTP, a PaymentsService for business logic, and a StripeProvider that wraps the Stripe SDK. I'd add an IdempotencyGuard or middleware for idempotency keys, DTOs with zod for input validation, and an event module to handle the Stripe webhooks with signature verification. Unit tests mock the Stripe provider; integration tests hit a test database.",
    tips:"Show layered architecture: controller → service → provider. Mention webhooks + idempotency.",
    es:"¿Cómo estructurarías un módulo NestJS para pagos?",
    keywords:["controller","service","provider","idempotency","webhooks","DTO","mock"]
  },
  {
    id:"iv47",
    category:"technical",
    question:"How do you run a database migration safely in production?",
    answer:"Generate the migration, review the SQL, test it on a staging copy with production-like data volume. For risky changes I use an expand-and-contract pattern: add the new column first, backfill, switch reads, then drop the old column in a later release. Never combine a destructive migration with a deploy that still reads the old schema.",
    tips:"'Expand and contract' is the senior answer. Show you think about zero-downtime.",
    es:"¿Cómo ejecutas una migración de base de datos en producción de forma segura?",
    keywords:["expand and contract","backfill","staging","zero-downtime","review SQL"]
  },
  {
    id:"iv48",
    category:"technical",
    question:"What is the N+1 problem and how do you fix it in Prisma?",
    answer:"The N+1 problem happens when you fetch a list and then lazily load a relation for each row — 1 query for the list plus N queries for the relations. In Prisma I fix it with include or select to fetch relations in a single query, or by batching IDs and using findMany. You can also see it in logs when one request makes dozens of queries.",
    tips:"This is a very common ORM interview question. Give the concrete Prisma fix.",
    es:"¿Qué es el problema N+1 y cómo lo arreglas en Prisma?",
    keywords:["include","select","findMany","lazy load","single query","logs"]
  },
  {
    id:"iv49",
    category:"technical",
    question:"Why do Stripe webhooks need signature verification?",
    answer:"Because anyone can POST to your endpoint pretending to be Stripe. You verify the Stripe-Signature header with your webhook secret using their SDK's constructEvent. If verification fails you return 400 and don't process anything. I also make the handler idempotent since Stripe retries deliveries, so processing the same event twice must be safe.",
    tips:"Security + idempotency. Both matter. Mention Stripe retries.",
    es:"¿Por qué los webhooks de Stripe necesitan verificación de firma?",
    keywords:["impersonate","Stripe-Signature","constructEvent","idempotent","retries","400"]
  },
  {
    id:"iv50",
    category:"technical",
    question:"What's an idempotency key and why does it matter for payments?",
    answer:"An idempotency key is a unique string the client sends with a payment request. If the same request is retried — because of a network timeout or a user double-click — Stripe sees the same key and returns the original result instead of charging twice. I generate a UUID on the client per checkout attempt and send it with the Payment Intent.",
    tips:"Essential payments concept. Give a real failure scenario (retry → double charge).",
    es:"¿Qué es una clave de idempotencia y por qué importa en pagos?",
    keywords:["UUID","retry","double charge","network timeout","Payment Intent"]
  },
  {
    id:"iv51",
    category:"technical",
    question:"When would you use a background queue instead of doing work in the request?",
    answer:"When the work is slow, unreliable, or might need retries — sending emails, generating PDFs, processing images, calling third-party APIs. Doing it inline makes the request slow and fragile. I push a job to BullMQ and return 202 immediately. The worker retries with backoff and failed jobs go to a dead letter queue I can inspect.",
    tips:"Name your real examples: PDF generation, emails, webhooks. Mention 202 + retries + DLQ.",
    es:"¿Cuándo usarías una cola de fondo en vez de hacerlo en la petición?",
    keywords:["slow","unreliable","retries","202","backoff","dead letter queue"]
  },
  {
    id:"iv52",
    category:"technical",
    question:"How do you invalidate a Redis cache after a database write?",
    answer:"Delete the key right after the write succeeds — 'delete the key, don't set a new value' is usually safer. For lists I delete the list key and any detail keys. If multiple services write, I use Redis pub/sub to broadcast invalidation. For truly hot data I use a short TTL as a safety net so a missed delete self-heals.",
    tips:"Cache invalidation is famously hard — show humility plus a practical pattern.",
    es:"¿Cómo invalidas una caché Redis después de escribir en la base de datos?",
    keywords:["delete the key","short TTL","pub/sub","self-heal","don't set new value"]
  },
  {
    id:"iv53",
    category:"technical",
    question:"What is Row Level Security in Supabase and how do you use it?",
    answer:"RLS is Postgres-level security: you enable it on a table and write policies that say which rows a user can read or write based on things like auth.uid(). The client can't bypass it because the rules run in the database. I use it so a user only sees their own rows even if someone tampers with the query on the client.",
    tips:"You use Supabase — this is your differentiator. Emphasize 'database-enforced, not app-enforced'.",
    es:"¿Qué es Row Level Security en Supabase y cómo lo usas?",
    keywords:["policies","auth.uid()","database-enforced","bypass","own rows"]
  },
  {
    id:"iv54",
    category:"technical",
    question:"How do you share types between a Next.js frontend and a NestJS backend?",
    answer:"I keep a shared-types package in the monorepo that both apps import. Prisma generates types from the schema, and I derive DTO types from zod schemas so the client and server agree on the contract. In CI I add a typecheck across the workspace so a breaking type change fails before it ships.",
    tips:"You literally do this with turbo + pnpm. Mention the monorepo and CI typecheck.",
    es:"¿Cómo compartes tipos entre el frontend Next.js y el backend NestJS?",
    keywords:["shared-types package","zod","monorepo","turbo","CI typecheck","contract"]
  },
  {
    id:"iv55",
    category:"technical",
    question:"What's the difference between a monolith and a monorepo?",
    answer:"A monolith is one deployable application; a monorepo is one git repository holding many packages or apps. They're unrelated — you can have a monorepo of microservices or a monorepo with one app. We use a monorepo with turbo so the API, web, and shared packages version together, but they deploy independently.",
    tips:"People confuse these. Clearing it up shows real understanding.",
    es:"¿Cuál es la diferencia entre un monolito y un monorepositorio?",
    keywords:["deployable","git repository","turbo","independently","version together"]
  },
  {
    id:"iv56",
    category:"technical",
    question:"How do you handle errors across a fullstack TypeScript app?",
    answer:"At the boundary — zod validates input and throws typed errors. Services throw domain errors, controllers map them to HTTP status codes with a global exception filter. On the frontend I use error boundaries per route and surface toast messages. Everything logs to Sentry with request context, and I never leak stack traces or internal messages to the client.",
    tips:"Boundary validation + global filter + error boundaries + Sentry. That's a complete answer.",
    es:"¿Cómo manejas errores en una app fullstack TypeScript?",
    keywords:["zod","exception filter","error boundaries","Sentry","don't leak internals"]
  },
  {
    id:"iv57",
    category:"technical",
    question:"How do you test a Stripe webhook handler?",
    answer:"I construct a real Stripe event object, sign it with the webhook secret using Stripe's test helpers, and POST it to the handler. That exercises signature verification, idempotency, and the business logic. I also add a test that a bad signature returns 400, and one that replaying the same event doesn't double-charge.",
    tips:"Testing signed webhooks is a strong, specific answer.",
    es:"¿Cómo testearías un manejador de webhooks de Stripe?",
    keywords:["constructEvent","test helpers","bad signature 400","replay","idempotent"]
  },
  {
    id:"iv58",
    category:"behavioral",
    question:"Tell me about a time you improved performance in a fullstack app.",
    answer:"Our dashboard was slow because of the N+1 problem in Prisma — it ran 200 queries per page load. I added include to batch the relations and added Redis caching for the aggregated metrics. Page load went from 3 seconds to 400 milliseconds. I also added a Sentry performance trace so we'd catch regressions.",
    tips:"STAR + a real metric. N+1 + cache + measurable improvement is a great story.",
    es:"Háblame de una vez que mejoraste el rendimiento en una app fullstack.",
    keywords:["N+1","include","Redis","3 seconds to 400ms","Sentry","measurable"]
  },
  {
    id:"iv59",
    category:"technical",
    question:"How do you approach feature flags in a TypeScript codebase?",
    answer:"I evaluate flags on the server — usually in middleware or a server component — and pass the result down, so the client can't enable a feature it shouldn't see. Flags are typed in a shared package so a typo fails typecheck. I always pair a flag with a kill switch and an expiry date so we don't accumulate dead flags forever.",
    tips:"Server-side evaluation + typed flags + cleanup. Senior answer.",
    es:"¿Cómo abordas las feature flags en un código TypeScript?",
    keywords:["server-side","typed","kill switch","expiry","dead flags"]
  },
  {
    id:"iv60",
    category:"technical",
    question:"What do you look for in a code review of a Next.js pull request?",
    answer:"First correctness and data fetching patterns — is it doing client fetches that belong on the server? Then security: are we trusting client input, is auth checked server-side? Then performance: unnecessary re-renders, missing keys, unbounded queries. Finally readability and tests. I leave comments as questions when I'm not sure of the context.",
    tips:"Show a systematic review checklist — this is a very common real interview task.",
    es:"¿Qué buscas en una revisión de código de un pull request de Next.js?",
    keywords:["data fetching","security","auth server-side","re-renders","keys","tests","questions"]
  },
  {
    id:"iv61",
    category:"behavioral",
    question:"Describe a time you had to deliver bad news to a stakeholder.",
    answer:"When a client found out their deadline would slip by two weeks, I set up a call the same day instead of hiding behind email. I explained the cause, showed the recovery plan, and offered two options: cut scope or move the date. They chose to cut scope, and we kept the relationship strong.",
    tips:"Show honesty and ownership. Bad news delivered early is respected, not punished.",
    es:"Describe una vez que tuviste que dar malas noticias a una parte interesada.",
    keywords:["deadline slipped","same day","recovery plan","cut scope","relationship"]
  },
  {
    id:"iv62",
    category:"situational",
    question:"What would you do if a ticket turned out to be much bigger than estimated?",
    answer:"I'd flag it to the product owner the same day instead of quietly working nights. I'd show what's done, what's left, and a revised estimate, then propose splitting the ticket or cutting scope. Early communication turns a surprise into a decision the team can make together.",
    tips:"Emphasize early communication and renegotiation over silent overtime.",
    es:"¿Qué harías si un ticket resultara mucho más grande de lo estimado?",
    keywords:["flag it early","revised estimate","split the ticket","cut scope","communication"]
  },
  {
    id:"iv63",
    category:"technical",
    question:"What is the difference between a process and a thread?",
    answer:"A process is a running program with its own memory space, while a thread is a unit of execution inside a process. Threads in the same process share memory, which makes communication fast but makes race conditions possible. Processes are isolated, so they're safer but heavier to communicate across.",
    tips:"Define both, then contrast them with shared memory versus isolation.",
    es:"¿Cuál es la diferencia entre un proceso y un hilo?",
    keywords:["memory space","shared memory","race conditions","isolated","execution"]
  },
  {
    id:"iv64",
    category:"technical",
    question:"How do you keep secrets out of your codebase?",
    answer:"I keep secrets in environment variables loaded from a secret manager, never in source code. I add secret scanning to CI so a leaked key fails the build. And I rotate any secret that ever touched a repository, even a test one.",
    tips:"Name concrete mechanisms: environment variables, secret scanning in CI, rotation.",
    es:"¿Cómo evitas que los secretos lleguen a tu código?",
    keywords:["environment variables","secret scanning","CI","rotate","never in source"]
  },
  {
    id:"iv65",
    category:"intro",
    question:"How would your teammates describe you?",
    answer:"They'd probably describe me as the person who stays calm during incidents and writes things down. I'm known for clear pull requests and generous code review comments. Two teammates have told me my documentation saved them days of digging.",
    tips:"Back the description with a specific example, not just adjectives.",
    es:"¿Cómo te describirían tus compañeros de equipo?",
    keywords:["calm during incidents","pull requests","code review","documentation","specific example"]
  },
  {
    id:"iv66",
    category:"closing",
    question:"When could you start?",
    answer:"I could start in about three weeks: two weeks to hand off my current work and one week of buffer. If the team needs me sooner, I can start onboarding earlier and finish the handoff remotely in the evenings.",
    tips:"Give a concrete date and show enthusiasm. Mention your handoff plan.",
    es:"¿Cuándo podrías empezar?",
    keywords:["three weeks","handoff","buffer","onboarding","remotely"]
  },
  {
    id:"iv67",
    category:"situational",
    question:"How would you handle a production incident while you are on vacation?",
    answer:"Before I leave, I'd make sure the runbook is current and hand off any in-progress work. If it happened anyway, I'd stay reachable for a short call, but the on-call engineer should lead with the docs I left. When I got back, I'd review the incident and fix whatever the runbook got wrong.",
    tips:"Show you prepare before vacation and that the team is not dependent on you personally.",
    es:"¿Cómo manejarías un incidente en producción mientras estás de vacaciones?",
    keywords:["runbook","hand off","on-call","reachable","review when back"]
  },
  {
    id:"iv68",
    category:"technical",
    question:"How do you monitor a service in production?",
    answer:"I'd start with the four golden signals: latency, traffic, errors, and saturation. I'd build dashboards for those, alert on symptoms users feel instead of internal metrics, and attach a runbook to every alert. Then I'd review the noise monthly so the team still trusts the alerts.",
    tips:"Mention the four golden signals and alerting on user-facing symptoms.",
    es:"¿Cómo monitorizas un servicio en producción?",
    keywords:["four golden signals","latency","errors","saturation","runbook","alert noise"]
  },
  {
    id:"iv69",
    category:"intro",
    question:"What are your professional goals for the next few years?",
    answer:"I want to grow into a role where I own systems end to end and help newer engineers level up. Along the way I want to keep deepening my skills in distributed systems and get better at mentoring. I'm looking for a team where that kind of growth is possible.",
    tips:"Tie your goals to what this role can offer. Show direction without demanding a specific title.",
    es:"¿Cuáles son tus objetivos profesionales para los próximos años?",
    keywords:["own systems end to end","mentoring","distributed systems","growth","team"]
  },
  {
    id:"iv70",
    category:"technical",
    question:"How do you decide when to refactor versus rewrite?",
    answer:"I refactor by default. When the tests are solid and the architecture still fits the problem, I improve it in small steps. I only consider a rewrite when the core assumptions are wrong or the maintenance cost outweighs rebuilding — and even then I'd do it incrementally behind the same interfaces.",
    tips:"Argue for incremental change. A full-rewrite answer usually signals inexperience.",
    es:"¿Cómo decides cuándo refactorizar y cuándo reescribir?",
    keywords:["refactor by default","small steps","maintenance cost","incrementally","interfaces"]
  },
  {
    id:"iv71",
    category:"behavioral",
    question:"Tell me about a time you helped your team improve a process.",
    answer:"Our deploys took over 40 minutes, so people only released on Tuesdays. I added caching to the pipeline, split the test suite, and moved the slow integration tests to a nightly run. Deploys dropped to 12 minutes, and we started shipping every day.",
    tips:"Pick a process problem, describe your specific actions, and quantify the result.",
    es:"Háblame de una vez que ayudaste a tu equipo a mejorar un proceso.",
    keywords:["deploys","pipeline","nightly run","quantify","shipping"]
  },
  {
    id:"iv72",
    category:"situational",
    question:"What would you do if you discovered a security vulnerability in production?",
    answer:"I'd avoid exploiting it and report it privately to the security team the same day. Then I'd help assess the impact, patch it behind a feature flag if needed, and rotate any credentials that could have been exposed. Afterward I'd push for a review so similar issues get caught earlier.",
    tips:"Emphasize responsible disclosure, fast communication, and prevention — never a public demo of the exploit.",
    es:"¿Qué harías si descubrieras una vulnerabilidad de seguridad en producción?",
    keywords:["report privately","assess","rotate credentials","feature flag","prevention"]
  },
  {
    id:"iv73",
    category:"technical",
    question:"What is eventual consistency and when is it acceptable?",
    answer:"Eventual consistency means copies of the data may briefly disagree, but they converge once the writes stop. It's acceptable where a short delay is tolerable, like view counts or notification badges. For payments or booking seats I'd choose strong consistency, because a stale read has a real cost.",
    tips:"Give a definition plus a clear example of where each consistency model fits.",
    es:"¿Qué es la consistencia eventual y cuándo es aceptable?",
    keywords:["converge","short delay","strong consistency","stale read","tradeoff"]
  },
  {
    id:"iv74",
    category:"behavioral",
    question:"Tell me about a time you had to say no to a request.",
    answer:"A stakeholder asked for a custom report in the middle of a sprint. I explained that we were committed to the release, then offered an alternative: the standard export covered most of their needs, and I'd schedule the custom report for the next sprint. They agreed, and we still shipped on time.",
    tips:"Saying no is a skill. Show that you offer alternatives instead of a flat refusal.",
    es:"Háblame de una vez que tuviste que decir que no a una petición.",
    keywords:["explained","offered an alternative","next sprint","shipped on time","push back"]
  },
  {
    id:"iv75",
    category:"closing",
    question:"What would your first 90 days look like here?",
    answer:"I'd spend the first two weeks onboarding: reading the docs, setting up my environment, and shipping a small fix. By 30 days I'd be picking up normal tickets without much hand-holding, and by 90 days I'd own a feature end to end and be reviewing other people's pull requests.",
    tips:"Show a realistic ramp: learn first, contribute early, own real work by 90 days.",
    es:"¿Cómo serían tus primeros 90 días en este puesto?",
    keywords:["onboarding","small fix","normal tickets","own a feature","end to end"]
  },
  {
    id:"iv76",
    category:"technical",
    question:"How do you keep a codebase easy for new developers to join?",
    answer:"Good README files, a setup script that works on the first try, clear module boundaries, and tests that show how the code is used. I also value small pull requests and comments where the logic is subtle. Onboarding speed is a real metric of code health.",
    tips:"Frame onboarding as an engineering metric, not just kindness to newcomers.",
    es:"¿Cómo mantienes una base de código fácil de entender para nuevos desarrolladores?",
    keywords:["README","setup script","small pull requests","onboarding speed","code health"]
  }
];
