// Reading comprehension — real workplace texts (emails, Slack, tickets, docs)
window.READING = [
  {
    id:"rd01", type:"email", title:"Re: Sprint planning moved",
    text:"Hi team,\n\nQuick heads-up: tomorrow's sprint planning has been moved from 10 AM to 2 PM ET. Sarah has a customer call she can't move.\n\nPlease review the backlog before the meeting so we can move fast. If you have questions about any ticket, drop a comment in Jira.\n\nThanks,\nAlex",
    questions:[
      { q:"What time is the meeting now?", options:["10 AM","2 PM ET","2 PM PT","Cancelled"], answer:1 },
      { q:"Why was it moved?", options:["Alex is sick","Sarah has a customer call","The room was booked","It's a holiday"], answer:1 },
      { q:"What should you do before the meeting?", options:["Write code","Review the backlog","Call Sarah","Deploy"], answer:1 }
    ]
  },
  {
    id:"rd02", type:"slack", title:"#eng-deploy channel",
    text:"Jake: heads up, I'm deploying the payments fix to staging now\nMaya: 🙌 thanks. Did you add the regression test?\nJake: yes, test_payment_retry is in the PR\nMaya: perfect. Let me know when it's live and I'll QA it\nJake: will do. Should be up in 10",
    questions:[
      { q:"What is Jake doing?", options:["Deploying to production","Deploying to staging","Writing docs","On vacation"], answer:1 },
      { q:"What did Maya ask about?", options:["The deadline","A regression test","The budget","Lunch"], answer:1 },
      { q:"How long until it's up?", options:["10 minutes","1 hour","Tomorrow","Already done"], answer:0 }
    ]
  },
  {
    id:"rd03", type:"ticket", title:"JIRA: ENG-442",
    text:"Title: Search returns stale results after filtering\n\nPriority: High\nAssignee: Jorge\n\nSteps to reproduce:\n1. Open the search page\n2. Type 'invoice' and filter by date range\n3. Clear the filter\n4. Results still show the old filtered list\n\nExpected: Results should reset to the full list\nActual: Results stay filtered\n\nLabels: bug, frontend, search",
    questions:[
      { q:"What is the bug?", options:["Search is slow","Search shows stale filtered results","Filter crashes","Login fails"], answer:1 },
      { q:"What is the priority?", options:["Low","Medium","High","Critical"], answer:2 },
      { q:"Who is assigned?", options:["Jake","Maya","Jorge","Alex"], answer:2 }
    ]
  },
  {
    id:"rd04", type:"email", title:"Offer follow-up",
    text:"Hi Jorge,\n\nThank you for interviewing with us last week. We were impressed by your backend experience and your problem-solving approach.\n\nWe'd like to extend an offer for the Senior Developer position. The base salary is $145,000, with equity and full benefits including medical, dental, and a 401(k) with 4% match.\n\nYou'd have 10 days to respond. Please let us know if you have questions about the package.\n\nBest regards,\nHR Team",
    questions:[
      { q:"What position is the offer for?", options:["Junior Developer","Senior Developer","Tech Lead","Intern"], answer:1 },
      { q:"What is the base salary?", options:["$125,000","$145,000","$165,000","Not mentioned"], answer:1 },
      { q:"How long do you have to respond?", options:["5 days","10 days","2 weeks","No deadline"], answer:1 },
      { q:"What benefits are included?", options:["Only salary","Medical, dental, 401(k)","Stock only","Nothing"], answer:1 }
    ]
  },
  {
    id:"rd05", type:"doc", title:"Onboarding: Your first week",
    text:"Welcome to the team! Here's what to expect:\n\nDay 1: IT will set up your laptop and accounts. Your buddy will give you a tour.\nDay 2-3: Read the architecture docs and set up your local dev environment.\nDay 4: Shadow a teammate in their standup and code review.\nDay 5: Ship your first small fix — a one-line typo change counts!\n\nRemember: nobody expects you to be productive in week one. Ask questions early and often.",
    questions:[
      { q:"When do you set up your dev environment?", options:["Day 1","Day 2-3","Day 4","Day 5"], answer:1 },
      { q:"What happens on Day 4?", options:["Laptop setup","Read docs","Shadow a teammate","Ship a fix"], answer:2 },
      { q:"What is the expectation for week one?", options:["Be productive immediately","No expectations of productivity","Lead a project","Train others"], answer:1 }
    ]
  },
  {
    id:"rd06", type:"slack", title:"DM from your manager",
    text:"Hey, quick note — I noticed you've been staying late a lot this month. I appreciate the dedication, but I want to make sure you're not burning out.\n\nCan we chat in our 1:1 tomorrow about workload? If something feels off, I'd rather know early.\n\nNo pressure to reply now. Just wanted to check in.",
    questions:[
      { q:"What is the manager concerned about?", options:["Your code quality","Burnout","Your salary","A deadline"], answer:1 },
      { q:"When do they want to talk?", options:["Now","Tomorrow in 1:1","Next week","Never"], answer:1 },
      { q:"What is the tone?", options:["Angry","Supportive","Formal","Dismissive"], answer:1 }
    ]
  },
  {
    id:"rd07", type:"email", title:"Production incident postmortem",
    text:"Postmortem: API outage on March 12\n\nSummary: Between 14:02 and 14:37 UTC, the /api/v2 endpoint returned 503 errors for 12% of requests.\n\nRoot cause: A database migration dropped a column that the API still referenced. The migration was not caught because our staging environment uses a different schema.\n\nImpact: 2,400 failed requests. No data loss.\n\nAction items:\n1. Add schema drift detection (owner: Maya, due Friday)\n2. Run migrations in staging before production (owner: Jake)\n3. Add a canary check for /api/v2 (owner: Jorge)",
    questions:[
      { q:"How long did the outage last?", options:["5 minutes","35 minutes","All day","3 days"], answer:1 },
      { q:"What caused it?", options:["A bad deploy","A dropped database column","A DDoS attack","Hardware failure"], answer:1 },
      { q:"Was there data loss?", options:["Yes, severe","Yes, minor","No","Unknown"], answer:2 },
      { q:"Who owns the canary check?", options:["Maya","Jake","Jorge","Alex"], answer:2 }
    ]
  },
  {
    id:"rd08", type:"ticket", title:"Pull Request #182",
    text:"feat: add CSV export to reports page\n\nThis PR adds a 'Download CSV' button to the reports dashboard. It exports the currently filtered view.\n\nChanges:\n- Added /api/reports/export endpoint\n- Added ExportButton component\n- Added unit tests for the CSV serializer\n\nNotes:\n- Max export size is 10,000 rows (documented)\n- Timezone is handled by the existing date utility\n\nPlease review: @maya @jake",
    questions:[
      { q:"What does this PR add?", options:["A new chart","CSV export","A login fix","Dark mode"], answer:1 },
      { q:"What is the max export size?", options:["1,000 rows","5,000 rows","10,000 rows","No limit"], answer:2 },
      { q:"Who is asked to review?", options:["Maya and Jake","Alex only","HR","No one"], answer:0 }
    ]
  },
  {
    id:"rd09", type:"email", title:"PTO approval",
    text:"Hi Jorge,\n\nYour time-off request for August 12-23 has been approved. Enjoy your vacation!\n\nA few reminders:\n- Please hand off any in-progress work to your buddy before you leave\n- Set an out-of-office message on Slack and email\n- You have 15 PTO days remaining after this request\n\nIf anything changes, you can modify the request in Workday.\n\nBest,\nPeople Ops",
    questions:[
      { q:"When is the vacation?", options:["August 12-23","July 12-23","August 12-30","Not approved"], answer:0 },
      { q:"What should you do before leaving?", options:["Finish everything","Hand off work to buddy","Quit","Nothing"], answer:1 },
      { q:"How many PTO days remain after?", options:["15","10","0","Unlimited"], answer:0 }
    ]
  },
  {
    id:"rd10", type:"doc", title:"Code review guidelines",
    text:"Our code review process:\n\n1. Keep PRs small (under 400 lines when possible)\n2. Write a clear description: what and why\n3. Request at least one reviewer\n4. Respond to comments within one business day\n5. If you disagree, discuss — don't just dismiss\n6. Merge only after CI passes and one approval\n\nRemember: the goal is shared understanding, not gatekeeping. Be kind. Assume good intent.",
    questions:[
      { q:"What is the recommended PR size?", options:["Under 100 lines","Under 400 lines","Under 1000 lines","No limit"], answer:1 },
      { q:"How many approvals are needed?", options:["Zero","One","Two","Three"], answer:1 },
      { q:"What is the goal of review?", options:["Finding faults","Shared understanding","Slowing down","Job security"], answer:1 }
    ]
  },
  {
    id:"rd11", type:"email", title:"Re: Question about the API",
    text:"Hi Jorge,\n\nThanks for your question. Yes, the /users endpoint requires authentication. You'll need to include a Bearer token in the Authorization header.\n\nThe token expires after 24 hours. There's a /auth/refresh endpoint if you need to extend the session.\n\nLet me know if you run into issues.\n\nBest,\nAPI Team",
    questions:[
      { q:"What does the /users endpoint require?", options:["Nothing","Authentication","A password","A VPN"], answer:1 },
      { q:"How long does the token last?", options:["1 hour","24 hours","7 days","Forever"], answer:1 },
      { q:"How do you extend the session?", options:["Call /auth/refresh","Re-login","Nothing","Ask support"], answer:0 }
    ]
  },
  {
    id:"rd12", type:"slack", title:"#incidents channel",
    text:"🚨 ALERT: Error rate on checkout endpoint is at 8% (baseline is 0.2%)\n\nMaya: I'm looking at the logs now\nJake: Deploy went out 20 min ago — likely related\nMaya: Confirmed. Rolling back now\nJake: Do we need to page the on-call?\nMaya: No, rollback is done. Error rate dropping.\nMaya: All clear. Will write a postmortem tomorrow.",
    questions:[
      { q:"What is the error rate now vs normal?", options:["8% vs 0.2%","0.2% vs 8%","8% vs 8%","1% vs 0.2%"], answer:0 },
      { q:"What is Maya doing?", options:["Writing code","Rolling back","Going home","Writing a postmortem"], answer:1 },
      { q:"Was the on-call paged?", options:["Yes","No","Maybe","Tomorrow"], answer:1 }
    ]
  },
  {
    id:"rd13", type:"email", title:"Performance review cycle",
    text:"Hi team,\n\nQ3 performance reviews start next Monday. Here's the timeline:\n\n- Self-assessment due: Oct 15\n- Manager review due: Oct 22\n- Calibration: Oct 25-29\n- Results shared: Nov 5\n\nPlease use the new format in Workday. Focus on impact, not hours. If you need help writing your self-assessment, your manager or your buddy can help.\n\nThanks,\nPeople Ops",
    questions:[
      { q:"When are self-assessments due?", options:["Oct 15","Oct 22","Oct 29","Nov 5"], answer:0 },
      { q:"What should you focus on?", options:["Hours worked","Impact","Office politics","Vacation days"], answer:1 },
      { q:"When are results shared?", options:["Oct 15","Oct 29","Nov 5","December"], answer:2 }
    ]
  },
  {
    id:"rd14", type:"doc", title:"Deployment checklist",
    text:"Before every production deploy:\n\n□ All tests passing in CI\n□ Code reviewed and approved\n□ Database migrations tested in staging\n□ Feature flags configured (if applicable)\n□ Rollback plan documented\n□ Team notified in #deploys\n□ Deploy window confirmed (no Friday evenings)\n\nAfter deploy:\n□ Monitor error rates for 30 minutes\n□ Verify key user flows manually\n□ Announce in #deploys when stable",
    questions:[
      { q:"What must pass before deploying?", options:["Nothing","CI tests","Design review","Legal"], answer:1 },
      { q:"When should you NOT deploy?", options:["Monday mornings","Friday evenings","Lunch time","Afternoons"], answer:1 },
      { q:"How long should you monitor after?", options:["5 minutes","30 minutes","2 hours","No monitoring"], answer:1 }
    ]
  },
  {
    id:"rd15", type:"email", title:"Re: Remote work policy",
    text:"Hi Jorge,\n\nThanks for asking about our remote policy. We're hybrid: in the office Tuesdays and Thursdays, remote the other days.\n\nFully remote is possible for exceptional candidates, but it requires manager approval and comes with a slight salary adjustment based on location.\n\nWe provide a $500 home-office stipend for remote employees.\n\nLet me know if you'd like to discuss further.\n\nBest,\nRecruiting",
    questions:[
      { q:"What is the hybrid schedule?", options:["Office Mon/Wed","Office Tue/Thu","Office every day","Fully remote"], answer:1 },
      { q:"Is fully remote possible?", options:["No, never","Yes, with approval","Only for managers","Only on Fridays"], answer:1 },
      { q:"What is the home-office stipend?", options:["$200","$500","$1,000","None"], answer:1 }
    ]
  }
];
