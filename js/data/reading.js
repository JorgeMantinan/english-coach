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
  },
  {
    id:"rd16", type:"email", title:"Re: On-call rotation update",
    text:"Hi team,\n\nStarting next week, the on-call rotation expands from three to five people. Pages still come through the alert channel, but the primary responder now rotates weekly instead of daily.\n\nIf you're in the rotation, please read the runbook for the payments service before your first week. Maya has added a short checklist for the most common alerts.\n\nReply to this thread by Thursday if the new schedule conflicts with your time off.\n\nThanks,\nAlex",
    questions:[
      { q:"How often will the primary responder rotate?", options:["Weekly","Daily","Every two weeks","Monthly"], answer:0 },
      { q:"What should rotation members read before their first week?", options:["The company handbook","The payments service runbook","The design system","The release notes"], answer:1 },
      { q:"By when should you reply about conflicts?", options:["By Thursday","By Monday","By the end of the month","No reply is needed"], answer:0 }
    ]
  },
  {
    id:"rd17", type:"slack", title:"#design-system channel",
    text:"Priya: heads up — I'm renaming the Button component variants in the design system today\nYou: will that break anything in the app?\nPriya: only if you import the old variant names directly. The codemod is in PR #204\nYou: got it. Should I run it on the web app too?\nPriya: yes, please. It touches about 40 files there\nYou: on it. I'll push the changes before standup tomorrow",
    questions:[
      { q:"What is Priya doing today?", options:["Fixing a bug in production","Renaming Button component variants","Deploying the web app","Writing documentation"], answer:1 },
      { q:"How might the app be affected?", options:["Nothing will change","The app will break completely","Only direct imports of the old variant names will break","Every screen would need a redesign"], answer:2 },
      { q:"What will the speaker do before standup tomorrow?", options:["Revert the rename","Push the codemod changes","Write the runbook","Ask Priya to revert it"], answer:1 }
    ]
  },
  {
    id:"rd18", type:"ticket", title:"JIRA: ENG-517",
    text:"Title: Coupon total does not update when removed quickly\n\nPriority: Medium\nAssignee: Jorge\n\nSteps to reproduce:\n1. Add any item to the cart\n2. Apply a valid coupon\n3. Remove the coupon immediately\n4. The total still shows the discounted amount\n\nExpected: Total returns to the original price\nActual: Total keeps the discount\n\nNote: Likely a race condition — the update request is still in flight when the coupon is removed.",
    questions:[
      { q:"What happens when the coupon is removed quickly?", options:["The total keeps the discounted price","The cart is emptied","The coupon code cannot be entered","The page crashes on checkout"], answer:0 },
      { q:"What is the suspected cause?", options:["An expired coupon","A race condition","A missing database index","A full browser cache"], answer:1 },
      { q:"Who owns this ticket?", options:["Priya","Jorge","Maya","The design team"], answer:1 }
    ]
  },
  {
    id:"rd19", type:"doc", title:"Incident response playbook",
    text:"When an alert fires:\n\n1. Acknowledge the alert within five minutes.\n2. Check the dashboard and identify the affected service.\n3. If users are impacted, post in #incidents and page the tech lead.\n4. Mitigate first: roll back, disable the feature flag, or fail over.\n5. Only after the service is stable, start looking for the root cause.\n6. Write a short summary in the incident channel when it is resolved.\n\nEvery incident gets a written review within two business days. The review is blameless: we fix processes, not people.",
    questions:[
      { q:"What is the first step after an alert fires?", options:["Acknowledge the alert within five minutes","Write the postmortem","Page the CEO","Restart the whole cluster"], answer:0 },
      { q:"When do you start looking for the root cause?", options:["Immediately","After the service is stable","The following month","Only if the alert repeats"], answer:1 },
      { q:"How is the incident review described?", options:["Optional","Only for outages over an hour","Blameless","Handled by HR"], answer:2 }
    ]
  },
  {
    id:"rd20", type:"slack", title:"#code-review channel",
    text:"Maya: can someone review PR #231 when you get a chance? It's the fix for the empty cart bug\nYou: on it. Give me ten minutes\nYou: left two comments — the refresh logic looks right, but the error path still clears the cart\nJake: good catch. That was the original bug\nMaya: fixed and pushed. CI is green now\nYou: approving. Nice work, everyone",
    questions:[
      { q:"What is the pull request about?", options:["A new login page","The fix for the empty cart bug","A database migration","A design mockup"], answer:1 },
      { q:"What did the speaker comment on?", options:["The error path still clears the cart","The pull request is too large","The design is wrong","The tests are failing"], answer:0 },
      { q:"What is the final status of the pull request?", options:["CI is still failing","CI is green and it is approved","It was closed without merging","It is waiting for a design review"], answer:1 }
    ]
  },
  {
    id:"rd21", type:"email", title:"Re: Flaky test in the payments suite",
    text:"Hi team,\n\nWe've had a flaky test in the payments suite for two weeks: test_refund_status fails roughly one run in ten. It only fails in CI, never locally, which points to a timing issue.\n\nPlease stop rerunning the pipeline to make it green. Add a note to the ticket instead so we can track how often it happens.\n\nJake will rewrite the test to wait for the actual state change instead of a fixed delay. It should land before Friday.\n\nThanks,\nAlex",
    questions:[
      { q:"How often does the test fail?", options:["Every run","Roughly one run in ten","Only on Mondays","Only in production"], answer:1 },
      { q:"What should you do when it fails?", options:["Rerun the pipeline until it passes","Add a note to the ticket","Delete the test","Escalate to the manager"], answer:1 },
      { q:"What is the likely cause of the failures?", options:["A timing issue","A broken database","A missing environment variable","An outdated browser"], answer:0 }
    ]
  },
  {
    id:"rd22", type:"ticket", title:"JIRA: ENG-523",
    text:"Title: Session expires but the client clears the cart instead of refreshing\n\nPriority: High\nAssignee: Maya\n\nSteps to reproduce:\n1. Log in and add an item to the cart\n2. Leave the tab open until the access token expires\n3. Click Checkout\n4. The cart is emptied and the user is signed out\n\nExpected: The client refreshes the token and keeps the cart\nActual: The client treats the 401 as a failure and clears local state\n\nNote: The client should refresh the token before it expires.\n\nLabels: bug, frontend, auth",
    questions:[
      { q:"What is the actual behavior?", options:["The token is refreshed automatically","The cart is cleared and the user is signed out","Checkout succeeds but slowly","The page shows a 500 error"], answer:1 },
      { q:"Who is assigned to the ticket?", options:["Maya","Alex","Jake","Priya"], answer:0 },
      { q:"What is the expected behavior?", options:["The cart is emptied for security","The token refreshes and the cart is kept","The user must log in again every hour","The cart is sent to the server"], answer:1 }
    ]
  },
  {
    id:"rd23", type:"doc", title:"Team working agreement",
    text:"Our team agreement for the next quarter:\n\n1. Core collaboration hours are 10 AM to 3 PM local time. Outside those hours, focus on deep work.\n2. Standup is fifteen minutes. Blockers go in the channel, not in a side meeting.\n3. Pull requests get a first response within one business day.\n4. No deploys after 3 PM on Friday. If we break something, we roll back instead of patching late.\n5. Meeting notes go in the shared doc before the end of the day, even when nothing was decided.\n\nReview this document at the end of the quarter and change what isn't working.",
    questions:[
      { q:"What are the core collaboration hours?", options:["8 AM to 4 PM","10 AM to 3 PM","All day","9 AM to 5 PM"], answer:1 },
      { q:"How quickly should pull requests get a first response?", options:["Within one business day","Within one hour","Within one week","Only after a reminder"], answer:0 },
      { q:"What should happen if a Friday deploy breaks something?", options:["Patch it immediately","Roll back instead of patching late","Wait until Monday morning","Ask the client first"], answer:1 }
    ]
  }
];
