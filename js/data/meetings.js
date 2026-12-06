// Meeting / work-dialogue scenarios (American tech workplace)
window.MEETINGS = [
  {
    id:"mt01", title:"Daily Standup", minutes:5,
    context:"Your daily standup. Each person says what they did yesterday, what they'll do today, and any blockers.",
    lines:[
      {speaker:"Alex", text:"Morning everyone. Let's do a quick standup. Sarah, want to start?"},
      {speaker:"Sarah", text:"Sure. Yesterday I finished the login page and fixed the OAuth bug. Today I'm working on the dashboard. No blockers."},
      {speaker:"You", text:"Yesterday I reviewed the API pull requests and wrote tests for the payment module. Today I'll start the new endpoint. I'm blocked on the staging server access."},
      {speaker:"Alex", text:"Got it. I'll ping the DevOps team about your access. Anything else?"},
      {speaker:"Sarah", text:"Just a heads-up: the design review is at 2 PM."},
      {speaker:"Alex", text:"Thanks. Let's sync up after that. Have a good day, everyone."}
    ],
    keyPhrases:["What did you do yesterday?","What are you working on today?","Do you have any blockers?","I'm blocked on...","Heads-up...","Let's sync up after that."],
    quiz:[
      {q:"What is Sarah working on today?", options:["The login page","The dashboard","The payment module"], answer:1},
      {q:"What is the speaker blocked on?", options:["A bug","The staging server access","The design review"], answer:1}
    ]
  },
  {
    id:"mt02", title:"Sprint Planning", minutes:15,
    context:"The team plans the next two-week sprint. The product owner presents tickets and the team estimates effort.",
    lines:[
      {speaker:"Emma (PO)", text:"Welcome to sprint planning. I pulled the top items from the backlog. First up: the search feature."},
      {speaker:"You", text:"How much scope are we talking about? Just text search, or also filters?"},
      {speaker:"Emma (PO)", text:"Text search for now. Filters are a follow-up ticket."},
      {speaker:"Jake", text:"That sounds like an 8-pointer to me. We need the backend endpoint and the frontend UI."},
      {speaker:"You", text:"I agree. But we should also include error handling for empty results."},
      {speaker:"Emma (PO)", text:"Good point. Let me add acceptance criteria for that. Anything else?"},
      {speaker:"Jake", text:"I'd rather we didn't take on too much. The team is still recovering from last sprint."},
      {speaker:"Emma (PO)", text:"Understood. Let's keep the sprint light and aim for quality over speed."}
    ],
    keyPhrases:["How much scope are we talking about?","I'd rather we didn't...","Let's keep the sprint light.","Quality over speed.","Let me add acceptance criteria."],
    quiz:[
      {q:"What is the first feature in the sprint?", options:["Filters","Text search","Error handling"], answer:1},
      {q:"Why does Jake want to keep the sprint light?", options:["He is on vacation","The team is recovering from last sprint","The PO asked for it"], answer:1}
    ]
  },
  {
    id:"mt03", title:"Code Review Discussion", minutes:8,
    context:"Two developers discuss a pull request on a video call or in person.",
    lines:[
      {speaker:"Maya", text:"Hey, can you take a look at my pull request when you have a minute?"},
      {speaker:"You", text:"Sure, I'm reviewing it now. The logic looks solid, but I have a couple of comments."},
      {speaker:"Maya", text:"Of course. I'm still learning the codebase, so feel free to be picky."},
      {speaker:"You", text:"This function is doing too much. Can you break it into smaller helpers?"},
      {speaker:"Maya", text:"Yeah, fair point. I'll refactor it today."},
      {speaker:"You", text:"Also, we need unit tests for the error path."},
      {speaker:"Maya", text:"Makes sense. Anything else blocking the merge?"},
      {speaker:"You", text:"Nope, just those two things. Otherwise it looks great."}
    ],
    keyPhrases:["Can you take a look at my pull request?","I have a couple of comments.","Can you break it into smaller helpers?","Anything else blocking the merge?","It looks great."],
    quiz:[
      {q:"What is the main feedback on the code?", options:["The function is too long","The tests fail","The naming is wrong"], answer:0},
      {q:"Is the PR ready to merge after the changes?", options:["Yes","No, it needs a rewrite","We don't know"], answer:0}
    ]
  },
  {
    id:"mt04", title:"1:1 with your manager", minutes:10,
    context:"Your weekly one-on-one with your manager. You discuss progress, blockers, and career growth.",
    lines:[
      {speaker:"Manager", text:"Hey! How's the week going?"},
      {speaker:"You", text:"Pretty good. I finished the migration and the staging tests passed."},
      {speaker:"Manager", text:"Nice work. Any blockers I should know about?"},
      {speaker:"You", text:"Not really. I'm waiting on design assets for the new page, but it's not urgent."},
      {speaker:"Manager", text:"Okay, I'll follow up with design. How do you feel about the workload?"},
      {speaker:"You", text:"It's manageable, but the meetings on Tuesdays and Thursdays are a lot."},
      {speaker:"Manager", text:"I hear you. Let me see if we can move some of those to async updates."},
      {speaker:"You", text:"That would help a lot. Also, I'd like to get more experience with the backend."},
      {speaker:"Manager", text:"Let's put that in your growth plan. I'll find a ticket for you next sprint."}
    ],
    keyPhrases:["How's the week going?","Any blockers I should know about?","How do you feel about the workload?","I'd like to get more experience with...","Let's put that in your growth plan."],
    quiz:[
      {q:"What is the speaker waiting on?", options:["A code review","Design assets","A server upgrade"], answer:1},
      {q:"What do they want more experience with?", options:["The frontend","The backend","DevOps"], answer:1}
    ]
  },
  {
    id:"mt05", title:"Incident / Outage Discussion", minutes:12,
    context:"Production is down. The team is on an emergency call figuring out what happened and how to fix it.",
    lines:[
      {speaker:"Lead", text:"Okay team, we have a P1. The API is returning 500s for all users."},
      {speaker:"You", text:"I'm checking the logs now. The errors started at 2:14 PM."},
      {speaker:"DevOps", text:"The deploy went out at 2:10. It's probably related to the new release."},
      {speaker:"Lead", text:"Can we roll back to the previous version?"},
      {speaker:"DevOps", text:"I'm on it. Rollback will take about five minutes."},
      {speaker:"You", text:"Found it. The migration dropped a column the app still uses."},
      {speaker:"Lead", text:"Good catch. Let's restore the column first, then roll back if needed."},
      {speaker:"You", text:"The column is back and the errors are gone."},
      {speaker:"Lead", text:"Great work, everyone. Let's do a post-mortem tomorrow morning."}
    ],
    keyPhrases:["We have a P1.","Can we roll back?","I'm on it.","Good catch.","Let's do a post-mortem."],
    quiz:[
      {q:"What caused the outage?", options:["A bad deploy that dropped a column","A DDoS attack","A database backup"], answer:0},
      {q:"What will they do tomorrow?", options:["Ship a new feature","Do a post-mortem","Fire someone"], answer:1}
    ]
  },
  {
    id:"mt06", title:"Design Review", minutes:10,
    context:"You're reviewing a UI design with the product designer. You give feedback and discuss feasibility.",
    lines:[
      {speaker:"Designer", text:"Here's the mockup for the new settings page. What do you think?"},
      {speaker:"You", text:"It looks clean. One question: is this dark mode toggle necessary in v1?"},
      {speaker:"Designer", text:"It's a nice-to-have. The users have been asking for it."},
      {speaker:"You", text:"We can do it, but it'll add two days to the estimate."},
      {speaker:"Designer", text:"That's okay. What about the responsive layout for mobile?"},
      {speaker:"You", text:"Doable. The table will need to become cards on small screens."},
      {speaker:"Designer", text:"Already in the mockups. Check the second frame."},
      {speaker:"You", text:"Perfect. I'll start on it after the current sprint."}
    ],
    keyPhrases:["What do you think?","Is this necessary in v1?","It'll add two days to the estimate.","Doable.","I'll start on it after..."],
    quiz:[
      {q:"What adds two days to the estimate?", options:["Dark mode","Mobile layout","The settings page"], answer:0},
      {q:"When will the developer start?", options:["Now","After the current sprint","Next year"], answer:1}
    ]
  },
  {
    id:"mt07", title:"Interviewing a Candidate", minutes:12,
    context:"You're in a technical interview panel. You ask the candidate about their experience and a coding problem.",
    lines:[
      {speaker:"Candidate", text:"Hi, thanks for having me."},
      {speaker:"You", text:"Welcome! To start, can you walk me through your background?"},
      {speaker:"Candidate", text:"Sure. I've been a backend developer for four years, mostly with Node.js and PostgreSQL."},
      {speaker:"You", text:"Great. Let's do a coding exercise. Given an array of integers, find the two numbers that sum to a target."},
      {speaker:"Candidate", text:"I'd use a hash map to store the complements. That gives us O(n) time."},
      {speaker:"You", text:"Nice approach. How would you handle duplicate numbers?"},
      {speaker:"Candidate", text:"The map handles it naturally because we check before inserting."},
      {speaker:"You", text:"Exactly. Do you have any questions for us?"},
      {speaker:"Candidate", text:"Yes. How does the team handle code reviews and on-call?"}
    ],
    keyPhrases:["Can you walk me through your background?","Let's do a coding exercise.","Nice approach.","Do you have any questions for us?"],
    quiz:[
      {q:"What is the candidate's main stack?", options:["Java and MySQL","Node.js and PostgreSQL","Python and MongoDB"], answer:1},
      {q:"What data structure does the candidate use?", options:["A hash map","A binary tree","A stack"], answer:0}
    ]
  },
  {
    id:"mt08", title:"Talking about a Bug", minutes:6,
    context:"You found a bug in production. You explain it to a teammate on Slack or in person.",
    lines:[
      {speaker:"You", text:"Hey, can you help me with something? I found a bug in the checkout flow."},
      {speaker:"Teammate", text:"Sure, what's happening?"},
      {speaker:"You", text:"When the user applies a coupon and then removes it, the total doesn't update."},
      {speaker:"Teammate", text:"Hmm, that sounds like a state management issue. Does it happen every time?"},
      {speaker:"You", text:"Only if you apply and remove the coupon quickly. If you wait a second, it works."},
      {speaker:"Teammate", text:"Classic race condition. The update request is still in flight when you remove the coupon."},
      {speaker:"You", text:"That makes sense. I'll add a debounce and write a test for it."},
      {speaker:"Teammate", text:"Good plan. Let me know if you need a second pair of eyes."}
    ],
    keyPhrases:["Can you help me with something?","What's happening?","Does it happen every time?","That makes sense.","Let me know if you need a second pair of eyes."],
    quiz:[
      {q:"When does the bug happen?", options:["Always","When you apply and remove a coupon quickly","Only on mobile"], answer:1},
      {q:"What is the likely cause?", options:["A race condition","A missing API key","A CSS issue"], answer:0}
    ]
  },
  {
    id:"mt09", title:"Remote Standup via Slack", minutes:4,
    context:"You're writing your standup update in Slack because your team is distributed across time zones.",
    lines:[
      {speaker:"You", text:"Morning! Standup update: Yesterday I finished the CSV export and fixed the timezone bug in the report. Today I'm starting the PDF export. Blocker: none."},
      {speaker:"Alex", text:"Nice, the export is looking good. Can you also update the API docs for the new endpoint?"},
      {speaker:"You", text:"Will do. Should I add examples in curl and JavaScript?"},
      {speaker:"Alex", text:"Both would be great, thanks!"},
      {speaker:"Sarah", text:"Also, can you review my PR when you get a chance? It's the one for the notifications."},
      {speaker:"You", text:"On it after standup."}
    ],
    keyPhrases:["Standup update:...","Blocker: none.","Can you also update the API docs?","On it after standup."],
    quiz:[
      {q:"What is the speaker working on today?", options:["CSV export","PDF export","Timezone bug"], answer:1},
      {q:"What does Sarah ask for?", options:["A new feature","A code review","A meeting"], answer:1}
    ]
  },
  {
    id:"mt10", title:"Retro / Retrospective", minutes:12,
    context:"End of sprint retrospective. The team discusses what went well and what to improve.",
    lines:[
      {speaker:"Facilitator", text:"Let's start the retro. What went well this sprint?"},
      {speaker:"You", text:"The new CI pipeline saved us a lot of time. Deploys are much faster now."},
      {speaker:"Jake", text:"Agreed. Also, the code reviews were thorough without being slow."},
      {speaker:"Facilitator", text:"Great. Now, what didn't go so well?"},
      {speaker:"You", text:"We had too many meetings on Wednesday. It was hard to get deep work done."},
      {speaker:"Sarah", text:"The design handoff was late again. That blocked me for a day."},
      {speaker:"Facilitator", text:"Good points. Action items: we'll block 'no meeting Wednesday' mornings, and I'll talk to design about handoff timing."},
      {speaker:"You", text:"Sounds good. One more: the staging environment was down twice."},
      {speaker:"Facilitator", text:"Noted. I'll escalate that to DevOps."}
    ],
    keyPhrases:["What went well?","What didn't go so well?","Action items:...","I'll escalate that to...","The handoff was late."],
    quiz:[
      {q:"What went well?", options:["The CI pipeline","The design handoff","The staging environment"], answer:0},
      {q:"What is the action about Wednesday?", options:["No meetings in the morning","Deploy day","Team lunch"], answer:0}
    ]
  },
  {
    id:"mt11", title:"Explaining a Technical Concept to a Non-Technical Person", minutes:8,
    context:"A product manager asks you to explain why the feature is taking longer than expected.",
    lines:[
      {speaker:"PM", text:"Hey, the client is asking about the timeline for the reports feature. Why is it taking longer than we planned?"},
      {speaker:"You", text:"Sure. The short version: the data comes from three different systems, and each one formats dates differently."},
      {speaker:"PM", text:"So we need to convert all of them?"},
      {speaker:"You", text:"Exactly. We're building a normalization layer so everything speaks the same format. It's extra work, but it prevents bugs later."},
      {speaker:"PM", text:"Got it. Can you put that in simple terms for the client?"},
      {speaker:"You", text:"Of course. I'd say: 'We're making sure the reports are accurate by connecting three systems. This takes a bit more time upfront, but saves us headaches down the road.'"},
      {speaker:"PM", text:"Perfect, I'll use that."}
    ],
    keyPhrases:["The short version:...","In simple terms:...","It's extra work, but it prevents bugs later.","Down the road."],
    quiz:[
      {q:"Why is the feature taking longer?", options:["The team is understaffed","Three systems format dates differently","The client changed requirements"], answer:1},
      {q:"What does 'down the road' mean?", options:["On the street","In the future","In the office"], answer:1}
    ]
  },
  {
    id:"mt12", title:"Asking for Help", minutes:5,
    context:"You're stuck on a problem and need help from a senior teammate. You reach out on Slack.",
    lines:[
      {speaker:"You", text:"Hi Priya, hope you're doing well. I'm stuck on the authentication middleware and was wondering if you had 10 minutes to pair on it?"},
      {speaker:"Priya", text:"Sure, I'm free after 3 PM. What have you tried so far?"},
      {speaker:"You", text:"I checked the logs and the token seems valid. But the middleware still returns 401."},
      {speaker:"Priya", text:"Hmm, check if you're reading the Authorization header correctly. Sometimes the case sensitivity trips people up."},
      {speaker:"You", text:"That was it! The header was lowercase. Thanks so much."},
      {speaker:"Priya", text:"No problem. Feel free to ping me anytime you're stuck."}
    ],
    keyPhrases:["I'm stuck on...","Was wondering if you had 10 minutes to pair?","What have you tried so far?","Feel free to ping me anytime."],
    quiz:[
      {q:"What was the problem?", options:["An expired token","Wrong case in the Authorization header","A missing middleware"], answer:1},
      {q:"When is Priya free?", options:["Before 3 PM","After 3 PM","Tomorrow"], answer:1}
    ]
  },
  {
    id:"mt13", title:"Giving a Demo to Stakeholders", minutes:10,
    context:"You're presenting a new feature to non-technical stakeholders in a demo meeting.",
    lines:[
      {speaker:"You", text:"Thanks for joining. Today I'll show you the new reporting dashboard we built."},
      {speaker:"Stakeholder", text:"Great, we've been waiting for this."},
      {speaker:"You", text:"Let me share my screen. Here you can see the main metrics: active users, revenue, and churn."},
      {speaker:"Stakeholder", text:"Can we filter by region?"},
      {speaker:"You", text:"Yes, just click here and pick a region. The charts update in real time."},
      {speaker:"Stakeholder", text:"Impressive. What about exporting?"},
      {speaker:"You", text:"You can export to CSV or PDF right from this button."},
      {speaker:"Stakeholder", text:"This is exactly what we needed. When can we roll it out to the regional teams?"},
      {speaker:"You", text:"If everything looks good, we can deploy next Monday."}
    ],
    keyPhrases:["Let me share my screen.","The charts update in real time.","This is exactly what we needed.","When can we roll it out?"],
    quiz:[
      {q:"What metrics are shown?", options:["Only revenue","Active users, revenue, and churn","Server logs"], answer:1},
      {q:"When can they deploy?", options:["Next Monday","Today","Next year"], answer:0}
    ]
  },
  {
    id:"mt14", title:"Negotiating a Deadline", minutes:8,
    context:"Your manager asks if you can finish a feature by Friday. You need more time and explain why.",
    lines:[
      {speaker:"Manager", text:"How's it going with the search feature? Can we ship it by Friday?"},
      {speaker:"You", text:"I'm making good progress, but Friday is tight. The index optimization is taking longer than expected."},
      {speaker:"Manager", text:"What would be a more realistic date?"},
      {speaker:"You", text:"Tuesday would be safer. That gives me time to test the edge cases and write documentation."},
      {speaker:"Manager", text:"Is there anything I can do to help speed things up?"},
      {speaker:"You", text:"If someone could handle the code reviews quickly, that would help a lot."},
      {speaker:"Manager", text:"Done. I'll ask Maya to prioritize your PRs."},
      {speaker:"You", text:"Thanks. With that, I think Tuesday is solid."}
    ],
    keyPhrases:["Friday is tight.","What would be a more realistic date?","That gives me time to...","Is there anything I can do to help?","I think Tuesday is solid."],
    quiz:[
      {q:"Why is Friday tight?", options:["The developer is sick","Index optimization is slow","Too many meetings"], answer:1},
      {q:"What would speed things up?", options:["More meetings","Faster code reviews","A new feature"], answer:1}
    ]
  },
  {
    id:"mt15", title:"Onboarding Call — First Day", minutes:10,
    context:"Your first day at a new job. HR and your buddy walk you through tools and processes.",
    lines:[
      {speaker:"Buddy", text:"Welcome to the team! How's your first morning going?"},
      {speaker:"You", text:"Great, thanks! I just got access to Slack and GitHub."},
      {speaker:"Buddy", text:"Perfect. We use Jira for tickets and Confluence for docs. I'll send you the links."},
      {speaker:"You", text:"Sounds good. What's the team's communication style like?"},
      {speaker:"Buddy", text:"We're pretty async. We use Slack for quick questions and save meetings for discussions that need back-and-forth."},
      {speaker:"You", text:"I like that. And how do code reviews work?"},
      {speaker:"Buddy", text:"Open a PR, request one review, and wait for CI to pass. If it's urgent, tag me on Slack."},
      {speaker:"You", text:"Got it. Is there anything I should read first?"},
      {speaker:"Buddy", text:"The architecture doc in Confluence is a great start. Let's grab coffee later and I'll introduce you to everyone."}
    ],
    keyPhrases:["Welcome to the team!","We're pretty async.","Open a PR and request one review.","If it's urgent, tag me on Slack."],
    quiz:[
      {q:"What do they use for tickets?", options:["GitHub Issues","Jira","Notion"], answer:1},
      {q:"What is the team's communication style?", options:["Mostly meetings","Pretty async","Email only"], answer:1}
    ]
  },
  {
    id:"mt16", title:"Discussing Architecture", minutes:12,
    context:"Two engineers discuss whether to use microservices or keep the monolith for a new feature.",
    lines:[
      {speaker:"You", text:"I've been thinking about the new notification service. Should we build it as a microservice or keep it in the monolith?"},
      {speaker:"Colleague", text:"What's driving the question? Is it a scaling concern?"},
      {speaker:"You", text:"Partly. The notification volume will grow fast, and we don't want it to take down the main app."},
      {speaker:"Colleague", text:"That's fair. But remember, a new service means a new deploy pipeline, new monitoring, and new failure modes."},
      {speaker:"You", text:"True. What if we extract it later once the volume is real?"},
      {speaker:"Colleague", text:"I'd start in the monolith behind a feature flag. If it grows, we can extract it cleanly."},
      {speaker:"You", text:"Makes sense. Less operational overhead for now."},
      {speaker:"Colleague", text:"Exactly. Optimize for learning first, scale second."}
    ],
    keyPhrases:["What's driving the question?","Remember that...","I'd start in the monolith behind a feature flag.","Optimize for learning first, scale second."],
    quiz:[
      {q:"What is the concern about microservices?", options:["Too expensive","New deploy pipeline and failure modes","They don't work with Node.js"], answer:1},
      {q:"What do they decide?", options:["Build a microservice now","Keep it in the monolith behind a feature flag","Cancel the feature"], answer:1}
    ]
  },
  {
    id:"mt17", title:"Lunch Chat with American Coworkers", minutes:6,
    context:"Small talk at lunch with American coworkers. Good for practicing everyday conversation.",
    lines:[
      {speaker:"Coworker", text:"So, how are you liking the new project so far?"},
      {speaker:"You", text:"It's been great. The codebase is clean and the team is really helpful."},
      {speaker:"Coworker", text:"Yeah, the tech lead is strict about code quality. It pays off."},
      {speaker:"You", text:"Definitely. By the way, are you going to the company picnic next month?"},
      {speaker:"Coworker", text:"For sure! Last year's was a blast. They had a barbecue and a trivia contest."},
      {speaker:"You", text:"Sounds fun. I'll sign up."},
      {speaker:"Coworker", text:"Do it. Oh, have you tried the new coffee machine downstairs? It's amazing."},
      {speaker:"You", text:"Not yet, I'll check it out after lunch."}
    ],
    keyPhrases:["How are you liking...?","It pays off.","By the way,...","For sure!","Sounds fun.","I'll check it out."],
    quiz:[
      {q:"What do they like about the tech lead?", options:["His jokes","He's strict about code quality","He buys coffee"], answer:1},
      {q:"What was last year's picnic like?", options:["Boring","A blast with barbecue and trivia","Cancelled"], answer:1}
    ]
  },
  {
    id:"mt18", title:"Explaining Why You're Late to a Meeting", minutes:4,
    context:"You're joining a meeting a few minutes late. You apologize briefly (Americans appreciate a short apology).",
    lines:[
      {speaker:"You", text:"Hey, sorry I'm late. My previous meeting ran over."},
      {speaker:"Host", text:"No worries, we just started. Grab a seat."},
      {speaker:"You", text:"Thanks. What did I miss?"},
      {speaker:"Host", text:"We're going over the Q3 goals. Sarah is presenting now."},
      {speaker:"You", text:"Got it, I'll catch up."},
      {speaker:"Host", text:"There's a summary in the shared doc if you want to skim it later."}
    ],
    keyPhrases:["Sorry I'm late.","My previous meeting ran over.","No worries.","What did I miss?","I'll catch up."],
    quiz:[
      {q:"Why is the speaker late?", options:["Traffic","Previous meeting ran over","Overslept"], answer:1},
      {q:"What does the host offer?", options:["Coffee","A summary in the shared doc","A new seat"], answer:1}
    ]
  },
  {
    id:"mt19", title:"Negotiating Scope in a Client Call", minutes:10,
    context:"A client wants extra features without changing the deadline. You need to push back politely.",
    lines:[
      {speaker:"Client", text:"We were also hoping to add the reporting dashboard to this release."},
      {speaker:"You", text:"I understand the value of that. Unfortunately, it wasn't in the original scope, and adding it now would put the current deadline at risk."},
      {speaker:"Client", text:"How much extra time would it need?"},
      {speaker:"You", text:"Realistically, about two weeks. We could ship the current scope on time and deliver the dashboard as phase two."},
      {speaker:"Client", text:"That's longer than we hoped. Could we cut something else instead?"},
      {speaker:"You", text:"We could look at the notification preferences page — it's lower priority and would free up about a week."},
      {speaker:"Client", text:"Let me think about that. Can you send a summary by end of day?"},
      {speaker:"You", text:"Absolutely. I'll email you the options with time estimates."}
    ],
    keyPhrases:["I understand the value of that.","Unfortunately, it wasn't in the original scope.","Realistically,...","We could ship... and deliver... as phase two.","I'll email you the options."],
    quiz:[
      {q:"What does the client want to add?", options:["A new backend","The reporting dashboard","Notification preferences"], answer:1},
      {q:"What compromise does the developer suggest?", options:["Cut the deadline","Cut notification preferences","Add a new hire"], answer:1}
    ]
  },
  {
    id:"mt20", title:"Asking for a Raise or Promotion", minutes:10,
    context:"A 1:1 with your manager where you discuss career growth and compensation.",
    lines:[
      {speaker:"You", text:"Thanks for meeting. I wanted to talk about my growth here. I've been in this role for two years now."},
      {speaker:"Manager", text:"Of course. What's on your mind?"},
      {speaker:"You", text:"I've taken on a lot more responsibility — mentoring juniors, owning the payments service, and leading the last two releases. I'd like to discuss a promotion to senior."},
      {speaker:"Manager", text:"I appreciate you bringing this up. You've definitely grown. What kind of timeline are you thinking?"},
      {speaker:"You", text:"Ideally by the end of this quarter. I've documented my impact: reduced payment errors by 40% and improved deploy time from 30 to 8 minutes."},
      {speaker:"Manager", text:"Those are strong results. Let me talk to HR about the process and criteria. Can we revisit in two weeks?"},
      {speaker:"You", text:"That works. In the meantime, is there anything specific I should focus on to strengthen the case?"},
      {speaker:"Manager", text:"Just keep doing what you're doing — maybe document your architecture contributions too."}
    ],
    keyPhrases:["I'd like to discuss a promotion.","I've taken on a lot more responsibility.","I've documented my impact.","What kind of timeline are you thinking?","Let me talk to HR."],
    quiz:[
      {q:"What metric does the speaker mention?", options:["Reduced errors by 40%, deploy from 30 to 8 min","Doubled revenue","Hired 5 people"], answer:0},
      {q:"When will they revisit?", options:["Next week","In two weeks","End of the year"], answer:1}
    ]
  },
  {
    id:"mt21", title:"Explaining a Delay to Stakeholders", minutes:8,
    context:"The release is delayed. You explain why and present a recovery plan.",
    lines:[
      {speaker:"Stakeholder", text:"I heard the release might slip. What's going on?"},
      {speaker:"You", text:"Yes, I want to be transparent. We found a critical data integrity issue in testing yesterday."},
      {speaker:"Stakeholder", text:"How bad is it?"},
      {speaker:"You", text:"If we shipped as-is, a small percentage of orders could have incorrect totals. We're fixing it now."},
      {speaker:"Stakeholder", text:"When can we expect the new date?"},
      {speaker:"You", text:"We need three more days for the fix and a full regression pass. So next Tuesday instead of Friday."},
      {speaker:"Stakeholder", text:"That's disappointing but I'd rather ship it right. What do you need from us?"},
      {speaker:"You", text:"Just patience. And if the client asks, we can say: 'We found an edge case in QA and are ensuring a flawless launch.'"}
    ],
    keyPhrases:["I want to be transparent.","If we shipped as-is,...","What do you need from us?","We found an edge case in QA.","Ensuring a flawless launch."],
    quiz:[
      {q:"What's the problem?", options:["A server outage","A data integrity issue with order totals","A missing feature"], answer:1},
      {q:"What do they tell the client?", options:["The truth in full detail","An edge case was found in QA","Nothing"], answer:1}
    ]
  },
  {
    id:"mt22", title:"Giving Negative Feedback in a Code Review (Written)", minutes:6,
    context:"You're writing review comments on a PR. Tone matters — be direct but respectful.",
    lines:[
      {speaker:"You (writing)", text:"Overall nice work on the validation logic! A few comments:\n\n1. This function is 80 lines — could you split it into smaller helpers?\n2. The error message could be more specific for the user.\n3. We need at least one test for the edge case where input is empty.\n\nHappy to pair on any of these if helpful."},
      {speaker:"Teammate (replying)", text:"Thanks for the thorough review! I'll split the function today. For the error message, do you have a preference?"},
      {speaker:"You (writing)", text:"Something like 'Please enter a valid email address' would be clearer than 'Invalid input'."},
      {speaker:"Teammate (replying)", text:"Perfect, updating now. Should be ready for re-review in an hour."}
    ],
    keyPhrases:["Overall nice work!","Could you split it into smaller helpers?","Happy to pair on any of these.","Thanks for the thorough review."],
    quiz:[
      {q:"What is the main feedback?", options:["The logic is wrong","The function should be split into smaller pieces","The PR should be closed"], answer:1},
      {q:"What tone does the reviewer use?", options:["Harsh","Direct but respectful","Passive-aggressive"], answer:1}
    ]
  },
  {
    id:"mt23", title:"New Team Member Intro (First Standup)", minutes:6,
    context:"You're the new person. Introduce yourself briefly at standup.",
    lines:[
      {speaker:"Lead", text:"Before we start, we have a new teammate. Everyone, this is Jorge — he'll be joining the platform team."},
      {speaker:"You", text:"Hi everyone! I'm Jorge, originally from Spain. I've been a backend developer for five years, mostly with Node and Postgres. I'm really excited to be here."},
      {speaker:"Teammate", text:"Welcome, Jorge! Where are you based?"},
      {speaker:"You", text:"I'm in Madrid, so I'm on CET. I overlap with you all from about 3 PM your time."},
      {speaker:"Lead", text:"Great. Jorge, your onboarding buddy is Sarah — she'll get you set up with access today."},
      {speaker:"You", text:"Perfect, thanks Sarah. Looking forward to working with all of you."}
    ],
    keyPhrases:["I'm really excited to be here.","Where are you based?","Your onboarding buddy is...","Looking forward to working with you."],
    quiz:[
      {q:"Where is Jorge based?", options:["New York","Madrid","London"], answer:1},
      {q:"Who is the onboarding buddy?", options:["The lead","Sarah","No one"], answer:1}
    ]
  },
  {
    id:"mt24", title:"Handling a Difficult Question in a Demo", minutes:8,
    context:"A stakeholder asks a tough question you don't know the answer to.",
    lines:[
      {speaker:"Stakeholder", text:"What happens to the data if the primary database goes down?"},
      {speaker:"You", text:"That's a great question. We have replicas that fail over automatically, but let me verify the exact RTO with the team to give you a precise answer."},
      {speaker:"Stakeholder", text:"Fair enough. And what about data backups?"},
      {speaker:"You", text:"We take hourly snapshots and retain them for 30 days. Restoration has been tested quarterly."},
      {speaker:"Stakeholder", text:"Good. Can you share the architecture diagram after this call?"},
      {speaker:"You", text:"Absolutely. I'll send it within the hour along with the failover documentation."}
    ],
    keyPhrases:["That's a great question.","Let me verify... to give you a precise answer.","Absolutely. I'll send it within the hour."],
    quiz:[
      {q:"How does the developer handle the unknown?", options:["Guesses","Says they don't know and will verify","Ignores the question"], answer:1},
      {q:"How long are backups retained?", options:["7 days","30 days","Forever"], answer:1}
    ]
  },
  {
    id:"mt25", title:"Water Cooler: Weekend Talk", minutes:5,
    context:"Small talk about the weekend with American coworkers — very common and useful for fluency.",
    lines:[
      {speaker:"Coworker", text:"Got any plans for the weekend?"},
      {speaker:"You", text:"Not much — probably hike with my dog and catch up on some gaming. You?"},
      {speaker:"Coworker", text:"We're driving up to the mountains. My kids have been wanting to go all summer."},
      {speaker:"You", text:"Nice! Any good trails up there?"},
      {speaker:"Coworker", text:"Yeah, there's an easy loop around the lake — about three miles. Great for kids."},
      {speaker:"You", text:"Sounds perfect. Enjoy it!"},
      {speaker:"Coworker", text:"You too. See you Monday!"}
    ],
    keyPhrases:["Got any plans for the weekend?","Not much — probably...","Catch up on...","Sounds perfect. Enjoy it!","See you Monday!"],
    quiz:[
      {q:"What is the developer doing?", options:["Hiking with dog and gaming","Going to the mountains","Working"], answer:0},
      {q:"How long is the trail?", options:["One mile","Three miles","Ten miles"], answer:1}
    ]
  },
  {
    id:"mt26", title:"Telling Your Manager You're Stuck", minutes:6,
    context:"You've been stuck on a problem for a while and need to be honest about it.",
    lines:[
      {speaker:"You", text:"Hey, do you have a minute? I want to be transparent about the search feature."},
      {speaker:"Manager", text:"Of course. How's it going?"},
      {speaker:"You", text:"I've been stuck on the indexing part for two days. I've tried three approaches and none perform well enough."},
      {speaker:"Manager", text:"Thanks for flagging it early. What have you tried?"},
      {speaker:"You", text:"Full-text search, a trigram index, and a caching layer. Each one has a bottleneck."},
      {speaker:"Manager", text:"Have you asked Jake? He solved something similar last quarter."},
      {speaker:"You", text:"No, I didn't want to bother him. But you're right — I'll reach out this afternoon."},
      {speaker:"Manager", text:"Good. And remember: being stuck is normal. Asking for help is a strength, not a weakness."}
    ],
    keyPhrases:["I want to be transparent about...","I've been stuck on...","Have you tried asking...?","Being stuck is normal."],
    quiz:[
      {q:"How long has the developer been stuck?", options:["Two hours","Two days","Two weeks"], answer:1},
      {q:"What does the manager suggest?", options:["Rewrite everything","Ask Jake for help","Take a vacation"], answer:1}
    ]
  },
  {
    id:"mt27", title:"Explaining a Technical Tradeoff to Product", minutes:10,
    context:"Product wants a feature fast. You need to explain the technical tradeoff without jargon.",
    lines:[
      {speaker:"PM", text:"Can we ship the real-time notifications by Friday?"},
      {speaker:"You", text:"We could, but it would mean using polling instead of WebSockets. That drains more battery on mobile."},
      {speaker:"PM", text:"What does that mean for the user?"},
      {speaker:"You", text:"They'd get notifications a few seconds later, and their phone would use more data. For most users it's fine, but power users would notice."},
      {speaker:"PM", text:"How long for the proper version?"},
      {speaker:"You", text:"Two more weeks. We'd use WebSockets and it would feel instant."},
      {speaker:"PM", text:"Let's do the fast one now and schedule the proper one next sprint."},
      {speaker:"You", text:"Sounds good. I'll add a ticket so we don't forget."}
    ],
    keyPhrases:["We could, but...","What does that mean for the user?","They'd notice...","Let's do the fast one now and..."],
    quiz:[
      {q:"What's the tradeoff?", options:["Cost vs speed","Battery/data vs shipping fast","Team size"], answer:1},
      {q:"What do they decide?", options:["Skip the feature","Ship fast now, proper version later","Wait two weeks"], answer:1}
    ]
  },
  {
    id:"mt28", title:"First 1:1 with a New Teammate", minutes:8,
    context:"A new person joins. You're their buddy. Have a friendly getting-to-know-you chat.",
    lines:[
      {speaker:"You", text:"Hey Maria, welcome aboard! How's your first morning going?"},
      {speaker:"Maria", text:"Good, thanks! Still setting up my environment, but everyone's been helpful."},
      {speaker:"You", text:"That's great. Don't hesitate to ask — we've all been new. What stack did you work with before?"},
      {speaker:"Maria", text:"Mostly Java and Spring. I'm excited to learn more about Node and React here."},
      {speaker:"You", text:"Nice, you'll pick it up fast. Any questions about how we work?"},
      {speaker:"Maria", text:"Just one — how do you handle code reviews? Is it formal?"},
      {speaker:"You", text:"Pretty casual. Open a PR, request a review, discuss in the comments. We use emojis a lot 😄"},
      {speaker:"Maria", text:"Haha, perfect. Thanks for making this easy."}
    ],
    keyPhrases:["Don't hesitate to ask.","What stack did you work with before?","You'll pick it up fast.","Any questions about how we work?"],
    quiz:[
      {q:"What is Maria's background?", options:["Python","Java and Spring","PHP"], answer:1},
      {q:"How are code reviews described?", options:["Formal and slow","Casual with emojis","Nonexistent"], answer:1}
    ]
  },
  {
    id:"mt29", title:"Saying No to an Extra Meeting", minutes:5,
    context:"Someone invites you to a meeting that's not essential. You politely decline and offer an async alternative.",
    lines:[
      {speaker:"Colleague", text:"Hey, can you join our design sync tomorrow at 3?"},
      {speaker:"You", text:"I'd rather not, if that's okay. I have a deep-work block that afternoon."},
      {speaker:"Colleague", text:"No worries. We mainly need your input on the API shape."},
      {speaker:"You", text:"Happy to help — could you share the doc and I'll leave comments? Or we could do a quick async review on Slack."},
      {speaker:"Colleague", text:"That works. I'll send the doc over."},
      {speaker:"You", text:"Perfect. If there's something that really needs live discussion, let me know and I'll make time."}
    ],
    keyPhrases:["I'd rather not, if that's okay.","I have a deep-work block.","Could you share the doc and I'll leave comments?","If it really needs live discussion..."],
    quiz:[
      {q:"Why does the developer decline?", options:["They dislike the colleague","They have a deep-work block","They're on vacation"], answer:1},
      {q:"What alternative do they offer?", options:["Cancel the meeting","Async review on Slack / doc comments","A different time"], answer:1}
    ]
  },
  {
    id:"mt30", title:"Presenting a Small Win in All-Hands", minutes:6,
    context:"Your team shares updates in a company-wide all-hands. You present a small victory.",
    lines:[
      {speaker:"Host", text:"Next up, Jorge from the platform team has a quick update."},
      {speaker:"You", text:"Thanks! Quick win to share: last month our API response time averaged 800ms. After the caching work Sarah and I did, it's now under 200ms."},
      {speaker:"Host", text:"That's a huge improvement. What did you change?"},
      {speaker:"You", text:"We added a Redis cache layer for the hottest endpoints and fixed an N+1 query that was hammering the database."},
      {speaker:"Host", text:"Nice. What's the impact for users?"},
      {speaker:"You", text:"Pages load about four times faster, and we've seen a 12% increase in completed checkouts."},
      {speaker:"Host", text:"Awesome work. Congrats to the platform team!"},
      {speaker:"You", text:"Thanks, everyone. Shoutout to Sarah for the query optimization."}
    ],
    keyPhrases:["Quick win to share:...","After the work we did,...","Shoutout to...","That's a huge improvement."],
    quiz:[
      {q:"What was the response time before/after?", options:["800ms → 200ms","200ms → 800ms","No change"], answer:0},
      {q:"What was the user impact?", options:["Slower pages","12% more completed checkouts","No impact"], answer:1}
    ]
  },
  {
    id:"mt31", title:"Handling a Hostile or Sharp Question", minutes:7,
    context:"In a demo, a stakeholder asks a pointed question. Stay calm and professional.",
    lines:[
      {speaker:"Stakeholder", text:"Why did this take three months? My team estimated two weeks."},
      {speaker:"You", text:"That's a fair question. The original estimate was for the happy path. During the work we discovered we needed to handle edge cases around data migration that weren't in the original scope."},
      {speaker:"Stakeholder", text:"Couldn't you have found that earlier?"},
      {speaker:"You", text:"Possibly. In hindsight, we should have spiked the migration risk in week one. I've noted that for our next project so we surface risks faster."},
      {speaker:"Stakeholder", text:"Okay. Is it done now?"},
      {speaker:"You", text:"Yes, it went live yesterday and metrics look good. I'll send you the dashboard link."}
    ],
    keyPhrases:["That's a fair question.","The original estimate was for...","In hindsight, we should have...","I've noted that for next time."],
    quiz:[
      {q:"Why did it take longer?", options:["The team was lazy","Undiscovered data migration edge cases","Wrong technology"], answer:1},
      {q:"How does the developer respond to the sharp follow-up?", options:["Gets defensive","Admits hindsight and notes a lesson","Ignores it"], answer:1}
    ]
  },
  {
    id:"mt32", title:"Asking for Help Understanding American Small Talk", minutes:5,
    context:"You hear coworkers using expressions you don't understand. You ask naturally.",
    lines:[
      {speaker:"You", text:"Hey, quick question — earlier someone said they were 'swamped' this week. What does that mean?"},
      {speaker:"Coworker", text:"Oh, 'swamped' means really busy, overwhelmed. Like so much work you can't keep up."},
      {speaker:"You", text:"Got it. So if I say 'I'm swamped right now', that means I'm too busy?"},
      {speaker:"Coworker", text:"Exactly. It's a polite way to say no to extra work."},
      {speaker:"You", text:"Nice. Any other phrases I should know for busy weeks?"},
      {speaker:"Coworker", text:"'Buried in work', 'up to my ears', and 'juggling a lot' all mean the same thing."},
      {speaker:"You", text:"Haha, Americans have a lot of ways to say 'busy'. Thanks!"},
      {speaker:"Coworker", text:"Anytime. Ask away — that's how you pick it up."}
    ],
    keyPhrases:["What does that mean?","Got it. So if I say...","Any other phrases I should know?","Ask away — that's how you pick it up."],
    quiz:[
      {q:"What does 'swamped' mean?", options:["Wet","Very busy","Angry"], answer:1},
      {q:"What other phrases mean the same?", options:["Relaxed, free, easy","Buried in work, up to my ears","Done, finished, complete"], answer:1}
    ]
  },
  {
    id:"mt33", title:"Code Review of a Next.js PR", minutes:8,
    context:"You're reviewing a teammate's pull request that adds a Server Component with data fetching.",
    lines:[
      {speaker:"You", text:"I left a few comments on your PR. Overall the structure looks good."},
      {speaker:"Teammate", text:"Thanks! Anything blocking?"},
      {speaker:"You", text:"One thing — you're fetching the user list in a Client Component with useEffect. Since this page has no interactivity above the fold, could you move the fetch into the Server Component?"},
      {speaker:"Teammate", text:"Oh right, I defaulted to useEffect out of habit. Good catch."},
      {speaker:"You", text:"Also, the query isn't paginated — on production that table has 50k rows. Let's add a take and a cursor."},
      {speaker:"Teammate", text:"Makes sense. Anything else?"},
      {speaker:"You", text:"Just add a test for the empty state. Otherwise it's solid — nice work on the loading skeleton."},
      {speaker:"Teammate", text:"Will do. I'll push the changes this afternoon."}
    ],
    keyPhrases:["I left a few comments on your PR.","Anything blocking?","Could you move the fetch into...","Good catch.","Nice work on..."],
    quiz:[
      {q:"What is the main feedback?", options:["Wrong types","Fetch belongs in Server Component + pagination needed","Too many tests"], answer:1},
      {q:"What's the tone?", options:["Harsh","Constructive with praise","Passive-aggressive"], answer:1}
    ]
  },
  {
    id:"mt34", title:"Debugging a Stripe Webhook Failure", minutes:10,
    context:"Payments aren't updating. You and a teammate investigate a failing Stripe webhook.",
    lines:[
      {speaker:"You", text:"Customers are paying but their accounts still say unpaid. I think the webhook isn't being processed."},
      {speaker:"Teammate", text:"Check the Stripe dashboard — are the webhook deliveries failing?"},
      {speaker:"You", text:"Yes, a bunch are failing with 400. The signature verification is rejecting them."},
      {speaker:"Teammate", text:"Did we rotate the webhook secret and forget to update the env var?"},
      {speaker:"You", text:"That's it. The secret was rotated last week. Let me update the environment variable and redeploy."},
      {speaker:"Teammate", text:"Also make sure we replay the failed events from the dashboard after the fix."},
      {speaker:"You", text:"Good idea. And I'll add a monitoring alert so we catch 4xx spikes on webhooks."},
      {speaker:"Teammate", text:"Perfect. This is why we shouldn't rotate secrets on a Friday."}
    ],
    keyPhrases:["Are the deliveries failing?","Signature verification is rejecting them.","Did we rotate...?","Replay the failed events.","I'll add a monitoring alert."],
    quiz:[
      {q:"What caused the failure?", options:["Stripe outage","Rotated webhook secret not updated in env","Wrong URL"], answer:1},
      {q:"What two actions do they take?", options:["Replay events + add alerting","Ignore it + restart","Rewrite the handler"], answer:0}
    ]
  },
  {
    id:"mt35", title:"Estimating a Prisma Migration Story", minutes:8,
    context:"Sprint planning. You're estimating a ticket that adds a new relation and backfills data.",
    lines:[
      {speaker:"PM", text:"Next ticket: we need to add an organization table and link existing users to it. Story points?"},
      {speaker:"You", text:"The schema change is easy — maybe 3 points. But the backfill is the risk. We have 200k users and we need to assign them to orgs."},
      {speaker:"Teammate", text:"Can we backfill in a script instead of a migration?"},
      {speaker:"You", text:"Yes, a batched script with a transaction per 1k rows. I'd estimate 5 points total including the migration and a rollback plan."},
      {speaker:"PM", text:"What's the risk if we skip the rollback plan?"},
      {speaker:"You", text:"If the backfill is wrong we'd have orphaned users and no clean way to undo it. I'd rather spend the extra hour."},
      {speaker:"PM", text:"Fair. Let's take it at 5 and make the rollback a checklist item."},
      {speaker:"You", text:"Works for me. I'll write the expand part first so nothing breaks mid-deploy."}
    ],
    keyPhrases:["The schema change is easy, but...","The backfill is the risk.","A batched script with...","What's the risk if...?","I'd rather spend the extra hour."],
    quiz:[
      {q:"What's the risky part?", options:["The schema change","The backfill of 200k users","The UI"], answer:1},
      {q:"How do they handle risk?", options:["Skip it","Batched script + rollback plan","Ask the client"], answer:1}
    ]
  },
  {
    id:"mt36", title:"Explaining a Performance win to Product", minutes:7,
    context:"You improved the dashboard from 3s to 400ms. Product wants to know why it matters.",
    lines:[
      {speaker:"PM", text:"I heard the dashboard got faster. Can you put that in business terms?"},
      {speaker:"You", text:"Sure. Page load went from 3 seconds to 400 milliseconds."},
      {speaker:"PM", text:"What does that mean for users?"},
      {speaker:"You", text:"Sales reps open the dashboard dozens of times a day. At 3 seconds each, that's over an hour of waiting per person per week. Now it's essentially instant."},
      {speaker:"PM", text:"Wow. What did you change?"},
      {speaker:"You", text:"We had a database query problem — it was running hundreds of queries per page. We batched them and added caching."},
      {speaker:"PM", text:"Any risk of it getting slow again?"},
      {speaker:"You", text:"I added a performance trace in Sentry so we'll see it regress before users complain."}
    ],
    keyPhrases:["Put that in business terms.","What does that mean for users?","At 3 seconds each,...","Any risk of it getting slow again?","So we'll see it regress before users complain."],
    quiz:[
      {q:"What was the improvement?", options:["3s → 400ms","3s → 1s","400ms → 3s"], answer:0},
      {q:"How is it protected from regression?", options:["It isn't","Sentry performance trace","More caching"], answer:1}
    ]
  },
  {
    id:"mt37", title:"Discussing Monorepo Task Pipeline", minutes:6,
    context:"Build times are slow. You discuss the turbo pipeline with a teammate.",
    lines:[
      {speaker:"Teammate", text:"CI is taking 12 minutes now. Did something change in the monorepo?"},
      {speaker:"You", text:"I added a new package and turbo isn't caching the web build. The task pipeline might be wrong."},
      {speaker:"Teammate", text:"Can you show me the turbo.json?"},
      {speaker:"You", text:"Here. The dependsOn for build doesn't include the shared-types build, so it rebuilds everything."},
      {speaker:"Teammate", text:"Right. If we add ^build to dependsOn, turbo will build dependencies first and cache the rest."},
      {speaker:"You", text:"That should cut it a lot. Let me also add an output glob so the cache actually hits."},
      {speaker:"Teammate", text:"Nice. Once that's in, CI should be back under 5 minutes."},
      {speaker:"You", text:"I'll open a PR with the turbo.json fix and the cache config."}
    ],
    keyPhrases:["Did something change in the monorepo?","The task pipeline might be wrong.","Can you show me the turbo.json?","That should cut it a lot.","I'll open a PR."],
    quiz:[
      {q:"Why is CI slow?", options:["Bad code","turbo isn't caching because dependsOn is wrong","Too many tests"], answer:1},
      {q:"What do they change?", options:["Delete the monorepo","turbo.json dependsOn + output glob","Move to npm"], answer:1}
    ]
  },
  {
    id:"mt38", title:"Onboarding: Asking About Your New Stack", minutes:8,
    context:"First week on a new fullstack team. You ask your buddy about the stack and conventions.",
    lines:[
      {speaker:"You", text:"Hey, quick question — what's the split between Server and Client Components in this codebase?"},
      {speaker:"Buddy", text:"We're server-first. Most pages are Server Components; only interactive widgets get 'use client'."},
      {speaker:"You", text:"Got it. And for mutations, are we using Server Actions or route handlers?"},
      {speaker:"Buddy", text:"Server Actions for simple forms, route handlers when we need the API for the mobile app too."},
      {speaker:"You", text:"That makes sense. How do you handle auth — middleware only, or do handlers re-check?"},
      {speaker:"Buddy", text:"Both. Middleware for redirects, but every handler re-validates the session. Never trust the client."},
      {speaker:"You", text:"And Prisma — any conventions for transactions?"},
      {speaker:"Buddy", text:"Use $transaction for anything multi-step. We had a bug last year from partial writes."},
      {speaker:"You", text:"This is really helpful. Thanks for the tour of the conventions."}
    ],
    keyPhrases:["What's the split between...?","We're server-first.","For mutations, are we using...?","Never trust the client.","Any conventions for...?"],
    quiz:[
      {q:"What's the default component type?", options:["Client","Server","Equal mix"], answer:1},
      {q:"How is auth handled?", options:["Middleware only","Both middleware and handler re-check","Cookies only"], answer:1}
    ]
  },
  {
    id:"mt39", title:"Release Sign-off Meeting", minutes:7,
    context:"The release candidate is ready. QA, the tech lead, and you decide whether to ship or hold.",
    lines:[
      {speaker:"QA Lead", text:"Release candidate three is built. From QA's side, all the regression tests pass."},
      {speaker:"You", text:"Nice. I verified the database migration on the staging copy this morning and it finished in under two minutes."},
      {speaker:"Tech Lead", text:"Any open bugs?"},
      {speaker:"QA Lead", text:"One minor visual glitch on the settings page, and one medium bug: the export button does nothing on Safari."},
      {speaker:"You", text:"The Safari bug is in our date picker library. I can ship a workaround today, but the real fix needs an upstream release."},
      {speaker:"Tech Lead", text:"Is the export button a blocker for the launch?"},
      {speaker:"QA Lead", text:"It's on the critical path for our reporting customers, so I'd call it a blocker."},
      {speaker:"You", text:"Then my recommendation is to hold the release, ship the workaround tomorrow morning, and go out Wednesday afternoon."},
      {speaker:"Tech Lead", text:"Agreed. No Friday deploys anyway. Let's sign off Wednesday if the workaround passes QA."}
    ],
    keyPhrases:["From QA's side,...","Any open bugs?","I'd call it a blocker.","My recommendation is to hold the release.","Let's sign off Wednesday."],
    quiz:[
      {q:"Why is the release held?", options:["QA found no tests passing","A Safari bug blocks reporting customers","The migration failed"], answer:1},
      {q:"When do they plan to ship?", options:["Tuesday morning","Wednesday afternoon","Friday evening"], answer:1}
    ]
  },
  {
    id:"mt40", title:"Blameless Postmortem Review", minutes:12,
    context:"Two days after an outage, the team reviews what happened and assigns action items. The rule: blameless, focus on causes.",
    lines:[
      {speaker:"Facilitator", text:"Let's keep this blameless. Timeline first, then root cause, then action items."},
      {speaker:"You", text:"The errors started at 2:14 PM. I saw a spike of 500s on the checkout endpoint."},
      {speaker:"DevOps", text:"The load test began at 2:10. Rollback started at 2:26 and the error rate was normal again by 2:31."},
      {speaker:"Facilitator", text:"So about 17 minutes of impact. What actually broke?"},
      {speaker:"You", text:"The load test lowered the database connection pool to five, and nothing restored it afterward."},
      {speaker:"Facilitator", text:"Why didn't staging catch it?"},
      {speaker:"You", text:"The same script runs there too, but staging has almost no traffic, so the pool never runs out."},
      {speaker:"Facilitator", text:"Clear. Action items: reset the pool automatically when the test ends, owned by DevOps, and alert when pool usage hits 80 percent."},
      {speaker:"Teammate", text:"I'll own the alert. Can we ship it before the next load test on Thursday?"}
    ],
    keyPhrases:["Let's keep this blameless.","Timeline first, then root cause, then action items.","What actually broke?","Action items: ...","I'll own the alert."],
    quiz:[
      {q:"What caused the outage?", options:["A bad database migration","A load test left the connection pool low","A traffic spike from real users"], answer:1},
      {q:"Why didn't staging catch it?", options:["Staging was down","Staging has too little traffic to drain the pool","The tests were disabled"], answer:1}
    ]
  },
  {
    id:"mt41", title:"Backlog Refinement Session", minutes:9,
    context:"Mid-sprint, the team reviews upcoming tickets so the next planning goes fast. You ask questions and split fuzzy tickets.",
    lines:[
      {speaker:"Product Owner", text:"Let's refine the top five tickets for next sprint. First up: password reset by email."},
      {speaker:"You", text:"Is this just the reset email, or do we also need rate limiting on the request endpoint?"},
      {speaker:"Product Owner", text:"Good question. Rate limiting is a separate ticket, but note the dependency."},
      {speaker:"You", text:"Then I'd split it. The email flow is a three-pointer, and the rate limiting is another two."},
      {speaker:"Product Owner", text:"Works for me. Next ticket: export the reports to PDF."},
      {speaker:"Jake", text:"That one is fuzzy. We don't have a design for the header yet."},
      {speaker:"Product Owner", text:"Agreed, it's not ready. I'll get the design and we'll refine it next week."},
      {speaker:"You", text:"One more: the search ticket mentions filters, but filters were deferred last sprint."},
      {speaker:"Product Owner", text:"Right, I'll update the acceptance criteria so nobody builds the wrong thing."}
    ],
    keyPhrases:["Let's refine the top five tickets.","Is this just... or do we also need...?","I'd split it.","That one is fuzzy.","It's not ready.","I'll update the acceptance criteria."],
    quiz:[
      {q:"How do they handle the password reset ticket?", options:["Build it as one big ticket","Split it into two smaller tickets","Drop it from the sprint"], answer:1},
      {q:"Why is the PDF export deferred?", options:["It costs too much","There is no design for the header yet","The team is on vacation"], answer:1}
    ]
  },
  {
    id:"mt42", title:"1:1: On-Call and Workload", minutes:9,
    context:"Your weekly one-on-one. You bring up on-call stress and ask how the rotation should change.",
    lines:[
      {speaker:"Manager", text:"How's it going? Anything you want to cover today?"},
      {speaker:"You", text:"Yes. I've been on call twice this month and both pages came in overnight. I'm tired of it."},
      {speaker:"Manager", text:"Thanks for telling me. How many people are on the rotation right now?"},
      {speaker:"You", text:"Just three, and I'm the only one who knows the payments service."},
      {speaker:"Manager", text:"That's the real problem. I'll add two more engineers to the rotation this quarter and pair them with you on payments."},
      {speaker:"You", text:"That would help a lot. Also, could we skip pages for non-critical warnings and route them to the morning digest?"},
      {speaker:"Manager", text:"Good idea. Send me the alert list and we'll cut the noise together."},
      {speaker:"You", text:"Will do. Anything else from your side?"},
      {speaker:"Manager", text:"Just keep up the great work on the export feature. See you next week."}
    ],
    keyPhrases:["Anything you want to cover today?","Thanks for telling me.","That would help a lot.","Send me the alert list and we'll cut the noise together.","See you next week."],
    quiz:[
      {q:"Why is on-call hard for the speaker?", options:["The rotation is only three people and they know payments","They dislike night shifts in general","They are new to the team"], answer:0},
      {q:"What will the manager do?", options:["Remove the speaker from on-call","Add two engineers to the rotation","Cancel all alerts"], answer:1}
    ]
  },
  {
    id:"mt43", title:"Story Estimation with Planning Poker", minutes:7,
    context:"Sprint planning. The team estimates a ticket with planning poker and talks through a wide range.",
    lines:[
      {speaker:"Scrum Master", text:"Next ticket: add two-factor authentication to login. Cards out in five seconds."},
      {speaker:"You", text:"I'll say eight. The UI is simple, but the backup codes and the recovery flow are not."},
      {speaker:"Jake", text:"I was going to say three. It's just a token field and a verify button."},
      {speaker:"You", text:"What about users who lose their phone? Without a recovery path we'd lock people out of their accounts."},
      {speaker:"Jake", text:"Fair point. I hadn't thought about the edge cases."},
      {speaker:"Scrum Master", text:"Let's discuss for two minutes, then vote again."},
      {speaker:"You", text:"If we ship a minimal recovery code flow first, I can bring it down to five."},
      {speaker:"Scrum Master", text:"Sold. Five points, with the recovery codes as an acceptance criterion."}
    ],
    keyPhrases:["Cards out in five seconds.","I'll say...","I hadn't thought about the edge cases.","Let's vote again.","Sold.","As an acceptance criterion."],
    quiz:[
      {q:"Why does the speaker estimate eight points?", options:["The UI is very complex","Backup codes and recovery flow add risk","The ticket is urgent"], answer:1},
      {q:"What do they finally agree on?", options:["Three points","Five points with recovery codes","Eight points"], answer:1}
    ]
  },
  {
    id:"mt44", title:"Cross-Team Sync on an API Change", minutes:8,
    context:"Another team depends on your API. You meet to announce a breaking change and agree on a migration plan.",
    lines:[
      {speaker:"Other Team Lead", text:"Thanks for making time. We heard the users endpoint is changing."},
      {speaker:"You", text:"Right. Next month we're renaming the id field to user_id and adding cursor pagination."},
      {speaker:"Other Team Lead", text:"That breaks our mobile client. When exactly would it go live?"},
      {speaker:"You", text:"August 15. Until then both fields return the same value, so you can migrate early."},
      {speaker:"Other Team Lead", text:"Can you keep the old field until September? Two release cycles is tight for us."},
      {speaker:"You", text:"We can keep it one more month, but we'll log every request that still uses the old field so you know when you're clear."},
      {speaker:"Other Team Lead", text:"That works. I'll own the client update and confirm by August 30."},
      {speaker:"You", text:"Perfect. I'll post the migration guide in the shared channel today."}
    ],
    keyPhrases:["Thanks for making time.","That breaks our mobile client.","When exactly would it go live?","That works.","I'll own the client update.","I'll post the migration guide."],
    quiz:[
      {q:"What is changing in the API?", options:["The endpoint is being deleted","The id field is renamed and pagination is added","Nothing until next year"], answer:1},
      {q:"What do they agree to for the old field?", options:["Remove it immediately","Keep it one more month with usage logging","Keep it forever"], answer:1}
    ]
  },
  {
    id:"mt45", title:"Spike Review: Evaluating a New Library", minutes:8,
    context:"A one-week spike is finished. You and a teammate present the results to the tech lead and decide what to adopt.",
    lines:[
      {speaker:"Tech Lead", text:"You've had a week to evaluate the two PDF libraries. What did you find?"},
      {speaker:"You", text:"Both generate PDFs correctly. The first one is faster, but its API is callback-based and awkward to wrap."},
      {speaker:"Teammate", text:"The second one is slower on big documents, but it's promise-based and the output matches our template exactly."},
      {speaker:"Tech Lead", text:"How big is the speed gap on real data?"},
      {speaker:"You", text:"On a 40-page report it's 1.2 seconds versus 2 seconds. Users generate a report once, so I don't think speed is the deciding factor."},
      {speaker:"Teammate", text:"Agreed. Maintenance matters more: the second library ships releases monthly and has a clear migration guide."},
      {speaker:"Tech Lead", text:"And the license?"},
      {speaker:"You", text:"Both are permissive. My recommendation is the second one — easier to test and simpler for the team to maintain."},
      {speaker:"Tech Lead", text:"Sounds reasonable. Write a short decision doc and link it in the ticket."}
    ],
    keyPhrases:["What did you find?","What's the deciding factor?","My recommendation is...","Write a short decision doc.","Link it in the ticket."],
    quiz:[
      {q:"Why is the second library preferred?", options:["It generates PDFs much faster","It is easier to test and maintain","It has no documentation"], answer:1},
      {q:"How big is the speed gap on a 40-page report?", options:["1.2 seconds versus 2 seconds","10 seconds versus 60 seconds","There is no difference"], answer:0}
    ]
  },
  {
    id:"mt46", title:"Demo Prep with Product", minutes:6,
    context:"The day before the stakeholder demo, you and the product manager walk through the flow and decide what to show.",
    lines:[
      {speaker:"PM", text:"Walk me through what you'll show on Thursday. I want to make sure we hit the right highlights."},
      {speaker:"You", text:"Sure. I'll start with the new onboarding flow, then show the reports dashboard and the CSV export."},
      {speaker:"PM", text:"Can we show the real-time charts? The client asked about those."},
      {speaker:"You", text:"We can, but the data in staging is a week old. I'll refresh the seed data the night before so it looks current."},
      {speaker:"PM", text:"Good. What about the settings page? It's still half-finished."},
      {speaker:"You", text:"I'd skip it. We'd be demoing incomplete screens and inviting questions we can't answer yet."},
      {speaker:"PM", text:"Fair. Let's keep it to ten minutes and leave five for questions."},
      {speaker:"You", text:"Works for me. I'll do a dry run on Wednesday afternoon and post the script in the channel."}
    ],
    keyPhrases:["Walk me through what you'll show.","Can we show...?","I'd skip it.","Let's keep it to ten minutes.","I'll do a dry run."],
    quiz:[
      {q:"Why will the speaker refresh the staging data?", options:["To speed up the demo","So the charts look current","To fix a broken chart"], answer:1},
      {q:"What do they decide about the settings page?", options:["Show it first","Skip it","Finish it before Thursday"], answer:1}
    ]
  },
  {
    id:"mt47", title:"1:1: Feedback on Your Code Reviews", minutes:8,
    context:"Your manager brings up feedback from teammates: your pull request comments sometimes sound too blunt. You discuss how to improve.",
    lines:[
      {speaker:"Manager", text:"How's everything going? One thing I wanted to mention: a couple of teammates said your PR comments can come across as blunt."},
      {speaker:"You", text:"Oh, I didn't realize that. I try to be direct so nobody has to guess."},
      {speaker:"Manager", text:"Direct is good; blunt is different. For example, 'this is wrong' lands harder than 'did you consider handling the empty case here?'"},
      {speaker:"You", text:"That's fair. I'll reread my comments before posting and soften the ones that only point out problems."},
      {speaker:"Manager", text:"Thanks. And pair the criticism with something that worked — people receive feedback much better that way."},
      {speaker:"You", text:"Will do. Is there anything else I should know about how the team sees my reviews?"},
      {speaker:"Manager", text:"Actually, everyone appreciates that you respond quickly. Keep that up."}
    ],
    keyPhrases:["One thing I wanted to mention:...","Direct is good; blunt is different.","Did you consider...?","I'll reread my comments before posting.","Keep that up."],
    quiz:[
      {q:"What feedback does the manager give?", options:["Your reviews are too slow","Your comments can sound too blunt","You approve PRs without reading them"], answer:1},
      {q:"Which comment sounds softer?", options:["Did you consider handling the empty case here?","This is wrong.","Fix this now."], answer:0}
    ]
  },
  {
    id:"mt48", title:"Pair Programming on a Tricky Bug", minutes:7,
    context:"You pair with a teammate to track down a bug that only shows up in production.",
    lines:[
      {speaker:"Teammate", text:"Okay, what do we know so far? Start from the beginning."},
      {speaker:"You", text:"Users see an empty cart after they've been idle for a while. Fresh sessions work fine."},
      {speaker:"Teammate", text:"Idle sessions only — so my guess is the session is expiring. Let's check the logs for one of those users."},
      {speaker:"You", text:"Good idea. Here: the request comes back with a 401, and the client clears the cart on any error."},
      {speaker:"Teammate", text:"Found it. The client treats an expired session like a real failure instead of refreshing the token."},
      {speaker:"You", text:"So the fix is on the frontend: refresh the token first, and only clear the cart on a genuine 401."},
      {speaker:"Teammate", text:"Right. You take the refresh logic, and I'll write the test for the expiry path."},
      {speaker:"You", text:"Deal. Let's push it as one pull request so the changes stay together."}
    ],
    keyPhrases:["Start from the beginning.","Let's check the logs for...","Found it.","You take..., and I'll...","Deal."],
    quiz:[
      {q:"When does the bug happen?", options:["Only after the session has been idle","Every time the cart is opened","Only on mobile phones"], answer:0},
      {q:"What is the fix?", options:["Clear the cart on every error","Refresh the token before clearing the cart","Disable the cart completely"], answer:1}
    ]
  },
  {
    id:"mt49", title:"Interview Debrief with the Panel", minutes:6,
    context:"Right after a candidate interview, the panel compares notes and decides whether to move forward.",
    lines:[
      {speaker:"Interviewer 1", text:"Thanks for joining the debrief. Let's go around: how did the coding exercise go?"},
      {speaker:"You", text:"Strong. She reached an optimal solution in about fifteen minutes and explained her tradeoffs clearly."},
      {speaker:"Interviewer 2", text:"Agreed on the code. I was less sure about her answer on working with a difficult teammate — it stayed pretty vague."},
      {speaker:"You", text:"Fair. I'd want one more example with specifics. What did you think of the system design round?"},
      {speaker:"Interviewer 1", text:"Solid. She drew the data flow first and asked about consistency requirements before jumping to solutions."},
      {speaker:"Interviewer 2", text:"Then my recommendation is a lean toward hire, with one more behavioral question in the next round."},
      {speaker:"You", text:"Works for me. I'll write up my scorecard before the end of the day."}
    ],
    keyPhrases:["Let's go around:...","I'd want one more example with specifics.","My recommendation is a lean toward hire.","I'll write up my scorecard."],
    quiz:[
      {q:"What was weak in the candidate's performance?", options:["The coding exercise","The answer about a difficult teammate","The system design round"], answer:1},
      {q:"What does the panel decide?", options:["A no-hire","A lean toward hire with another round","An immediate offer"], answer:1}
    ]
  },
  {
    id:"mt50", title:"Failed Deploy: Rollback or Roll Forward", minutes:7,
    context:"A deploy introduced a bug in the export job. The team decides whether to roll back or fix forward.",
    lines:[
      {speaker:"Tech Lead", text:"The export job has been failing since the 10 AM deploy. Do we roll back or fix forward?"},
      {speaker:"You", text:"Rolling back is safer. That change touched the job runner, so other scheduled jobs could be affected too."},
      {speaker:"DevOps", text:"Rollback takes about five minutes, but we'd lose the two migrations that already ran."},
      {speaker:"You", text:"Those migrations are additive, so the previous version still runs fine against the new schema."},
      {speaker:"Tech Lead", text:"Then let's roll back first and debug afterward. How soon can we be back?"},
      {speaker:"DevOps", text:"Five minutes. I'll start it now."},
      {speaker:"You", text:"I'll watch the error rate and post in the incident channel until it's clean."},
      {speaker:"Tech Lead", text:"Perfect. Once we're stable, we'll fix the job and ship it this afternoon."}
    ],
    keyPhrases:["Do we roll back or fix forward?","Rolling back is safer.","Those migrations are additive.","Let's roll back first and debug afterward.","I'll watch the error rate."],
    quiz:[
      {q:"What does the team decide to do first?", options:["Fix forward immediately","Roll back, then debug","Wait until tomorrow"], answer:1},
      {q:"Why is the rollback safe for the migrations?", options:["They were never run","They are additive, so the old version still works","Migrations always roll back automatically"], answer:1}
    ]
  }
];
