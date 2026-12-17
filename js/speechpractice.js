// Speech practice via Web Speech API (SpeechRecognition).
// Chrome/Edge support it; Safari/Firefox have limited/no support.
window.SpeechPractice = (function () {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

  function isSupported() {
    return !!SR;
  }

  // Words/phrases to practice, grouped by sound focus
  const PROMPTS = [
    // th voiceless
    { text: "I think this is the right path.", focus: "th /θ/ — tongue between teeth", es:"think, this, path — th sin vibrar" },
    { text: "Thank you for the three things.", focus: "th /θ/", es:"thank, three — th al principio" },
    { text: "I went through the whole month.", focus: "th /θ/", es:"through, whole, month" },
    { text: "Thirty-three thin threads are on the loom.", focus: "th /θ/", es:"thirty, three, thin, threads" },
    { text: "The math test was worth thirteen points.", focus: "th /θ/", es:"math, test, thirteen" },
    { text: "Thorough thinking beats a thin excuse.", focus: "th /θ/", es:"thorough, thinking, thin" },
    { text: "Throw the thirsty thief a clean thread.", focus: "th /θ/", es:"throw, thirsty, thief" },
    // th voiced
    { text: "This is the other one.", focus: "th /ð/ — voiced", es:"this, the, other — th con voz" },
    { text: "They told me their mother lives there.", focus: "th /ð/", es:"they, their, mother, there" },
    { text: "Neither of them would rather wait.", focus: "th /ð/", es:"neither, them, rather" },
    { text: "Those feathers on the leather jacket look odd.", focus: "th /ð/", es:"those, feathers, leather" },
    { text: "The author smoothed the leather with his hand.", focus: "th /ð/", es:"author, the, with" },
    // short U /ʌ/
    { text: "But the bus was not much fun.", focus: "/ʌ/ — short U", es:"but, bus, not, much, fun — suena a 'a' de casa" },
    { text: "My brother cut his thumb on the cup.", focus: "/ʌ/", es:"brother, cut, thumb, cup" },
    { text: "Nothing but dust under the rusted truck.", focus: "/ʌ/", es:"nothing, but, dust, truck" },
    { text: "The company's budget must cover the summer.", focus: "/ʌ/", es:"company, budget, summer" },
    { text: "Double-check the numbers before lunch.", focus: "/ʌ/", es:"double, before, lunch" },
    // long U /uː/
    { text: "The blue moon looks cool tonight.", focus: "/uː/ — long U", es:"blue, moon, cool — u tensa" },
    { text: "Two students chose the food at school.", focus: "/uː/", es:"two, students, chose, food, school" },
    { text: "Who knew the new crew would prove so good?", focus: "/uː/", es:"who, knew, crew, prove" },
    { text: "Move your mouse to the upper right corner.", focus: "/uː/", es:"move, mouse, upper" },
    { text: "June's coupon covers the full tuition.", focus: "/uː/", es:"june, coupon, tuition" },
    // FOOT /ʊ/
    { text: "Put the good book on the foot of the bed.", focus: "/ʊ/ — short relaxed U", es:"put, good, book, foot — u relajada" },
    { text: "A good cook could look at the cookbook.", focus: "/ʊ/", es:"good, cook, could, book" },
    { text: "Would you take the hook off the wall?", focus: "/ʊ/", es:"would, hook, off" },
    { text: "The woman in the wool coat stood still.", focus: "/ʊ/", es:"woman, wool, stood" },
    // TRAP /æ/
    { text: "A black cat sat on a happy mat.", focus: "/æ/ — open American A", es:"black, cat, sat, happy, mat — boca abierta" },
    { text: "The man had a hand in the bag.", focus: "/æ/", es:"man, had, hand, bag" },
    { text: "Can Dad's van carry that flat pack?", focus: "/æ/", es:"dad, van, flat, pack" },
    { text: "Practice the same pattern again and again.", focus: "/æ/", es:"practice, same, pattern" },
    // DRESS /ɛ/
    { text: "Seven red pens are on the desk.", focus: "/ɛ/", es:"seven, red, pens, desk — e de 'pero'" },
    { text: "Get the best message sent before the deadline.", focus: "/ɛ/", es:"get, best, message, deadline" },
    { text: "Many friends help when the budget gets tight.", focus: "/ɛ/", es:"many, friends, help, budget" },
    { text: "Tell the team that the test passed.", focus: "/ɛ/", es:"tell, team, test" },
    // GOAT /oʊ/
    { text: "I hope the boat can go home.", focus: "/oʊ/", es:"hope, boat, go, home — diptongo o→u" },
    { text: "Don't throw the old phone in the road.", focus: "/oʊ/", es:"don't, throw, old, phone" },
    { text: "Most folks know the code won't load slowly.", focus: "/oʊ/", es:"most, folks, know, code" },
    { text: "Load the buffer, then close the socket.", focus: "/oʊ/", es:"load, buffer, close, socket" },
    // FACE /eɪ/
    { text: "They made a cake on a rainy day.", focus: "/eɪ/", es:"made, cake, rainy, day — diptongo e→i" },
    { text: "The train came late, so we waited at the gate.", focus: "/eɪ/", es:"train, came, late, waited, gate" },
    { text: "Take the same page and save the date.", focus: "/eɪ/", es:"take, page, save, date" },
    { text: "Pay the base rate before the eighteenth.", focus: "/eɪ/", es:"pay, base, rate, eighteenth" },
    // MOUTH /aʊ/
    { text: "How about a house with a round mouse?", focus: "/aʊ/", es:"how, about, house, round — diptongo a→u" },
    { text: "Now the crowd shouts out loud about the count.", focus: "/aʊ/", es:"now, crowd, shouts, loud, count" },
    { text: "Brown cows browse around the southern ground.", focus: "/aʊ/", es:"brown, cows, around, southern" },
    { text: "Count it out loud, the amount is about right.", focus: "/aʊ/", es:"count, loud, amount, out" },
    // CHOICE /ɔɪ/
    { text: "The boy found a coin in the soil.", focus: "/ɔɪ/", es:"boy, found, coin, soil — 'oy' de 'hoy'" },
    { text: "Enjoy the choice before you deploy it.", focus: "/ɔɪ/", es:"enjoy, choice, deploy" },
    { text: "The noisy joint destroyed the spoils.", focus: "/ɔɪ/", es:"noisy, joint, destroyed" },
    { text: "Employ the reliable tool before the deadline.", focus: "/ɔɪ/", es:"employ, reliable, tool" },
    // R
    { text: "The red car ran around the river.", focus: "/r/ — English R, no trill", es:"red, car, ran, around, river — r sin vibrar" },
    { text: "Roger wrote a rough draft for the report.", focus: "/r/", es:"roger, wrote, rough, report" },
    { text: "The correct error was already repaired.", focus: "/r/", es:"correct, error, repaired" },
    // L light vs dark
    { text: "Little Lyla left her ball in the hall.", focus: "/l/ — light and dark L", es:"little, Lyla, left, ball, hall" },
    { text: "The label on the blue envelope was legible.", focus: "/l/", es:"label, blue, envelope, legible" },
    { text: "Clearly the whole crew will pull the lever.", focus: "/l/", es:"clearly, whole, pull, lever" },
    // W
    { text: "We went west when the wind was weak.", focus: "/w/", es:"we, went, west, wind, weak" },
    { text: "The wireless warranty was withdrawn in winter.", focus: "/w/", es:"wireless, warranty, withdrawn, winter" },
    { text: "Wear the warm sweater while you work.", focus: "/w/", es:"wear, warm, sweater, while, work" },
    // common tricky words
    { text: "She sells seashells by the seashore.", focus: "s /ʃ/ contrast", es:"s vs sh — sell/s vs shell/ʃ" },
    { text: "Six silver spoons sit on the shelf.", focus: "s /ʃ/ contrast", es:"six, silver, spoons, shelf" },
    { text: "Peter Piper picked a peck of pickled peppers.", focus: "/p/ aspiration", es:"p aspirada al inicio" },
    { text: "Please put the paper copy in the proper folder.", focus: "/p/ aspiration", es:"please, put, paper, proper" },
    { text: "The sixth sick sheikh's sixth sheep is sick.", focus: "th + s", es:"palabra difícil para practicar" },
    { text: "Which witch watched the wristwatch?", focus: "wh + w", es:"which, witch, watched, wristwatch" },
    { text: "How much wood would a woodchuck chuck?", focus: "/w/ + /tʃ/", es:"wood, would, woodchuck, chuck" },
    { text: "Rory rarely rolls the rear wheel.", focus: "/r/ vs /w/", es:"r y w — sin vibrar la r" },
    // numbers out loud
    { text: "I have three meetings before noon.", focus: "numbers out loud", es:"three, meetings, noon" },
    { text: "Please call me at six fifteen tomorrow.", focus: "numbers out loud", es:"six fifteen = 6:15" },
    { text: "There are twelve tickets in the backlog.", focus: "numbers out loud", es:"twelve, tickets, backlog" },
    { text: "The invoice is for one thousand two hundred dollars.", focus: "numbers out loud", es:"thousand, hundred, dollars" },
    { text: "Only two of the five tests failed.", focus: "numbers out loud", es:"two, five, tests" },
    { text: "We shipped four releases in ninety days.", focus: "numbers out loud", es:"four, ninety, releases" },
    { text: "I need fifty percent coverage before the merge.", focus: "numbers out loud", es:"fifty, percent, coverage" },
    { text: "Round it to the nearest hundred.", focus: "numbers out loud", es:"nearest, hundred" },
    { text: "The server rebooted at two twenty-two.", focus: "numbers out loud", es:"two twenty-two = 2:22" },
    { text: "Eighty users signed up in the first week.", focus: "numbers out loud", es:"eighty, signed, week" },
    { text: "Put seventeen items in the cart, not seventy.", focus: "numbers out loud", es:"seventeen vs seventy" },
    { text: "The meeting lasts forty-five minutes.", focus: "numbers out loud", es:"forty-five, minutes" },
    // contractions
    { text: "I'm on my way to the office.", focus: "contractions", es:"I'm = I am" },
    { text: "We can't deploy until the tests pass.", focus: "contractions", es:"can't = cannot" },
    { text: "I'll follow up with the client after the meeting.", focus: "contractions", es:"I'll = I will" },
    { text: "They're reviewing the pull request right now.", focus: "contractions", es:"they're = they are" },
    { text: "He didn't push the fix to main yet.", focus: "contractions", es:"didn't = did not" },
    { text: "She'd rather reschedule to Thursday.", focus: "contractions", es:"she'd = she would" },
    { text: "We've already closed the last two tickets.", focus: "contractions", es:"we've = we have" },
    { text: "It's not a blocker, but it's worth fixing.", focus: "contractions", es:"it's = it is" },
    // question intonation
    { text: "Are you coming to the meeting?", focus: "question intonation", es:"entonación de pregunta" },
    { text: "Did you finish the report I asked for?", focus: "question intonation", es:"sube al final" },
    { text: "Could you send me the file when you get a chance?", focus: "question intonation", es:"could you — cortesía" },
    { text: "Would you rather review the code today or tomorrow?", focus: "question intonation", es:"would you rather" },
    { text: "Is the database migration already running?", focus: "question intonation", es:"is the … running?" },
    // workplace / meetings / programming
    { text: "Let's sync up tomorrow morning to go over the design.", focus: "connected speech", es:"frase de trabajo conectada" },
    { text: "Can you walk me through the deployment process?", focus: "connected speech", es:"walk me through = explícame" },
    { text: "We need to roll out the new feature to all users.", focus: "connected speech", es:"roll out = lanzar" },
    { text: "The tests are failing on the main branch.", focus: "technical vocabulary", es:"vocabulario técnico hablado" },
    { text: "Let's push this to production after the code review.", focus: "technical vocabulary", es:"push, production, code review" },
    { text: "I'll open a ticket and assign it to the backend team.", focus: "technical vocabulary", es:"ticket, assign, backend" },
    { text: "Can you take a look at my pull request?", focus: "technical vocabulary", es:"take a look, pull request" },
    { text: "The staging environment looks broken this morning.", focus: "technical vocabulary", es:"staging, environment, broken" },
    { text: "Let's take this offline and keep the meeting short.", focus: "meetings", es:"take it offline = hablarlo aparte" },
    { text: "I need an estimate before I can commit to the deadline.", focus: "meetings", es:"estimate, commit, deadline" },
    { text: "Who's leading the standup today?", focus: "meetings", es:"standup = reunión diaria" },
    { text: "We're blocked waiting on the API keys.", focus: "meetings", es:"blocked, waiting, API keys" },
    { text: "Please mute your microphone when you're not speaking.", focus: "meetings", es:"mute, microphone, speaking" },
    { text: "I'll draft the agenda and share it before the call.", focus: "meetings", es:"draft, agenda, call" },
    { text: "The client moved the deadline up by two days.", focus: "meetings", es:"client, moved, deadline" },
    { text: "We should refactor this before it becomes a problem.", focus: "technical vocabulary", es:"refactor, becomes, problem" },
    { text: "Let's circle back on that after the demo.", focus: "meetings", es:"circle back = retomar" },
    { text: "I'll loop in the designer on that thread.", focus: "meetings", es:"loop in, designer, thread" },
    { text: "The release is scheduled for next Wednesday.", focus: "meetings", es:"release, scheduled, Wednesday" },
    // fast speech
    { text: "I'm gonna grab a coffee, do you want one?", focus: "fast speech", es:"gonna = going to" },
    { text: "What are you gonna do this weekend?", focus: "fast speech", es:"gonna = going to" },
    { text: "Gotta run, talk to you later.", focus: "fast speech", es:"gotta = got to" },
    { text: "Kinda busy right now, can I call you back?", focus: "fast speech", es:"kinda = kind of" },
    { text: "He should've said something earlier.", focus: "fast speech", es:"should've = should have" },
    // daily life US
    { text: "I'd like a medium coffee with oat milk, please.", focus: "daily life US", es:"medium, oat milk, please" },
    { text: "Can I pay with a card at the register?", focus: "daily life US", es:"pay, card, register = caja" },
    { text: "We're renting a two-bedroom apartment near the station.", focus: "daily life US", es:"renting, apartment, station" },
    { text: "The pharmacist said to take one pill after breakfast.", focus: "daily life US", es:"pharmacist, pill, breakfast" },
    { text: "Sign here and the package will arrive on Thursday.", focus: "daily life US", es:"sign, package, arrive" },
    // more real-work sentences (round 2)
    { text: "Can we push the meeting to later this afternoon?", focus: "question intonation", es:"push the meeting = mover la reunión" },
    { text: "The hotfix is ready for QA to test.", focus: "technical vocabulary", es:"hotfix, QA, test" },
    { text: "She's out of office until next Monday.", focus: "contractions", es:"out of office, until" },
    { text: "Do you have a minute to pair on this?", focus: "meetings", es:"pair = programar en pareja" },
    { text: "We're seeing a spike in errors since the last release.", focus: "connected speech", es:"spike, errors, since" },
    { text: "Please reply all so the whole team sees it.", focus: "meetings", es:"reply all, whole team" },
    { text: "Whatcha thinking about for the retro?", focus: "fast speech", es:"whatcha = what are you" },
    { text: "Could you approve the change before five?", focus: "question intonation", es:"approve, change, before five" },
    { text: "The cache cleared itself after the restart.", focus: "technical vocabulary", es:"cache, cleared, restart" },
    { text: "I'll be offline for lunch from noon to one.", focus: "daily life US", es:"offline, noon to one" },
    // more real-work sentences (round 3)
    { text: "Sorry, I was on mute the whole time.", focus: "contractions", es:"on mute, whole time" },
    { text: "Can you resend the invite with the new time?", focus: "question intonation", es:"resend, invite, new time" },
    { text: "We're two story points short for this sprint.", focus: "connected speech", es:"story points, sprint" },
    { text: "The nightly build passed, so we're good to merge.", focus: "technical vocabulary", es:"nightly build, merge" },
    { text: "I'll ping you as soon as the server is back up.", focus: "meetings", es:"ping, back up" },
    { text: "How does that sound to everyone else?", focus: "question intonation", es:"How does that sound?" },
    { text: "Let me double-check the numbers before I send them.", focus: "connected speech", es:"double-check, send them" },
    { text: "My internet keeps dropping every few minutes.", focus: "daily life US", es:"keeps dropping, minutes" },
    { text: "He didn't even mention the outage in the retro.", focus: "fast speech", es:"didn't even, retro" },
    { text: "Just so you know, the office is closed on Monday.", focus: "meetings", es:"just so you know, closed on Monday" },
    // music industry: the Music & Dance profile practises these out loud
    { text: "I have an audition for a musical next Monday.", focus: "music industry", es:"audition = audición" },
    { text: "We are soundchecking at the venue before doors open.", focus: "music industry", es:"soundcheck, venue = prueba de sonido, sala" },
    { text: "The promoter asked us to come back next month.", focus: "music industry", es:"promoter = promotor" },
    { text: "My agent booked three gigs for the fall.", focus: "music industry", es:"agent, gigs = agente, conciertos" },
    { text: "Save the chorus for the encore, not the first verse.", focus: "music industry", es:"chorus, encore, verse = estribillo, bis, estrofa" },
    { text: "I warm up my voice before every rehearsal.", focus: "music industry", es:"warm up, rehearsal = calentar, ensayo" },
    { text: "Streaming royalties pay less than a live show.", focus: "music industry", es:"royalties = regalías" },
    { text: "The choreography has eight counts to learn.", focus: "music industry", es:"choreography, counts = coreografía, cuentas" }
  ];

  function pickPrompts(n, pool) {
    const a = (pool || PROMPTS).slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a.slice(0, n || 8);
  }

  // ---------- comparing what was said with the target ----------
  // The recognizer writes digits ("7") where the target says the word
  // ("seven"), and drops articles ("a" vs "an"). The learner did nothing
  // wrong there, so those must not cost points.
  const NUM_WORDS = {
    zero: "0", one: "1", two: "2", three: "3", four: "4", five: "5", six: "6",
    seven: "7", eight: "8", nine: "9", ten: "10", eleven: "11", twelve: "12",
    thirteen: "13", fourteen: "14", fifteen: "15", sixteen: "16", seventeen: "17",
    eighteen: "18", nineteen: "19", twenty: "20", thirty: "30", forty: "40",
    fifty: "50", sixty: "60", seventy: "70", eighty: "80", ninety: "90",
    hundred: "100", thousand: "1000"
  };
  // hesitation noises the engine inserts — not pronunciation errors
  const FILLERS = { um: 1, uh: 1, erm: 1, er: 1, ah: 1, mm: 1 };

  // Tokens of a sentence, normalised for comparison but keeping the original
  // spelling alongside so a mistake can be reported with the real word.
  function tokens(s) {
    const raw = String(s == null ? "" : s)
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter(Boolean);
    const norm = [];
    const kept = []; // index into `raw` for each normalised token
    raw.forEach((w, i) => {
      if (FILLERS[w]) return;
      norm.push(NUM_WORDS[w] || (w === "an" ? "a" : w));
      kept.push(i);
    });
    return { raw, norm, kept };
  }

  function canon(s) {
    return tokens(s).norm.join(" ");
  }

  // Simple similarity: normalized Levenshtein-ish
  function similarity(a, b) {
    a = canon(a);
    b = canon(b);
    if (a === b) return 1;
    if (!a || !b) return 0;
    const longer = a.length > b.length ? a : b;
    const shorter = a.length > b.length ? b : a;
    if (longer.length === 0) return 1;
    return (longer.length - editDistance(longer, shorter)) / longer.length;
  }

  function editDistance(a, b) {
    const m = a.length, n = b.length;
    const dp = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
    for (let j = 0; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1,
          dp[i][j - 1] + 1,
          dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
        );
      }
    }
    return dp[m][n];
  }

  // Word-by-word alignment so the learner sees exactly which word was missed
  // ("you said choose, the target says chose") instead of just a number.
  function wordDiff(target, heard) {
    const A = tokens(target), B = tokens(heard);
    const a = A.norm, b = B.norm;
    const dp = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
    for (let i = a.length - 1; i >= 0; i--) {
      for (let j = b.length - 1; j >= 0; j--) {
        dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
    const missing = [], extra = [];
    let i = 0, j = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { i++; j++; }
      else if (dp[i + 1][j] >= dp[i][j + 1]) { missing.push(A.raw[A.kept[i]]); i++; }
      else { extra.push(B.raw[B.kept[j]]); j++; }
    }
    while (i < a.length) { missing.push(A.raw[A.kept[i]]); i++; }
    while (j < b.length) { extra.push(B.raw[B.kept[j]]); j++; }
    return { missing, extra, matched: a.length - missing.length, total: a.length };
  }

  // Free scoring for conversation practice: how many key points of the model
  // answer the learner actually said, plus enough words to count as a real
  // answer. No AI needed — this is the rehearsal of the oral exam.
  // A single-word key also matches an inflected form (key "finish" hears
  // "finishing"), so the score is not lost to a suffix.
  function practiceScore(keys, heard) {
    const t = tokens(heard);
    const said = t.norm;
    const phrase = " " + said.join(" ") + " ";
    const hit = [], missing = [];
    (keys || []).forEach(k => {
      const parts = String(k).toLowerCase().replace(/[^a-z0-9\s]/g, " ")
        .split(/\s+/).filter(Boolean)
        .map(w => NUM_WORDS[w] || (w === "an" ? "a" : w));
      if (!parts.length) return;
      let found;
      if (parts.length === 1) {
        const w = parts[0];
        found = said.some(x => x === w ||
          (w.length >= 4 && x.indexOf(w) === 0) ||
          (x.length >= 4 && w.indexOf(x) === 0));
      } else {
        found = phrase.indexOf(" " + parts.join(" ") + " ") !== -1;
      }
      if (found) hit.push(k); else missing.push(k);
    });
    const total = (keys || []).length;
    const coverage = total ? hit.length / total : 0;
    const length = Math.min(1, said.length / 12); // a real answer is ~12+ words
    return {
      score: Math.round(100 * (0.7 * coverage + 0.3 * length)),
      hit, missing, words: said.length
    };
  }

  // Record until the LEARNER presses stop — the exam and conversation
  // answers are conversations, not single sentences. The engine winds down
  // after a pause, so it is restarted while the mic stays open, every final
  // segment is accumulated, and the live words go through onLive. Fatal
  // errors (no microphone permission) go through onFatal so the UI resets.
  function beginRecording(lang, onLive, onFatal) {
    if (!SR) return null;
    let stopped = false;
    let rec = null;
    let finals = [];
    let sessionFinals = 0;
    let pending = null; // the stop() waiting for the engine to wind down
    let maxTimer = null;

    function finish(err) {
      const p = pending;
      pending = null;
      clearTimeout(maxTimer);
      if (p) {
        p(err
          ? { text: "", alternatives: [], error: err }
          : { text: finals.join(" ").trim(), alternatives: [] });
      }
    }

    function build() {
      const r = new SR();
      r.lang = lang || "en-US";
      r.continuous = true;
      r.interimResults = true;
      r.maxAlternatives = 5;
      r.onresult = (e) => {
        let finalCount = 0;
        let live = "";
        for (let i = 0; i < e.results.length; i++) {
          const res = e.results[i];
          const t = res[0] && res[0].transcript ? res[0].transcript.trim() : "";
          if (res.isFinal) {
            finalCount++;
            if (i >= sessionFinals && t) finals.push(t);
          } else if (t) {
            live = t;
          }
        }
        if (finalCount > sessionFinals) sessionFinals = finalCount;
        if (onLive && !stopped) {
          onLive((finals.length ? finals.join(" ") + " " : "") + live);
        }
      };
      r.onerror = (e) => {
        const err = e && e.error;
        if (err === "not-allowed" || err === "service-not-allowed" || err === "network") {
          stopped = true;
          if (onFatal) onFatal(err);
          finish({ text: "", alternatives: [], error: err });
        }
        // "no-speech" / "aborted" fall through to onend → restart or resolve
      };
      r.onend = () => {
        if (stopped) { finish(null); return; }
        // the engine winds down after a pause: reset the per-session counter
        // (a new session restarts the result indexes) and keep the mic open
        sessionFinals = 0;
        try { r.start(); } catch (e) { finish(null); }
      };
      return r;
    }

    rec = build();
    try {
      rec.start();
    } catch (e) {
      if (onFatal) onFatal("start-failed");
      return { stop: () => Promise.resolve({ text: "", alternatives: [], error: "start-failed" }) };
    }
    maxTimer = setTimeout(() => { // hard cap: never hold the mic forever
      stopped = true;
      try { rec.stop(); } catch (e) { /* ignore */ }
      finish(null);
    }, 180000);

    return {
      stop: () => new Promise((resolve) => {
        if (stopped && !pending) {
          resolve({ text: finals.join(" ").trim(), alternatives: [] });
          return;
        }
        stopped = true;
        pending = resolve;
        try { if (rec) rec.stop(); } catch (e) { /* ignore */ }
        // some engines never fire onend after stop(): fall back after a beat
        setTimeout(() => { if (pending) finish(null); }, 600);
      })
    };
  }

  // Recognize speech once. Resolves with the top transcript plus the other
  // candidates the engine heard — they are kept for the report, so a bad
  // score can be told apart from a bad transcription.
  function recognizeOnce(lang) {
    return new Promise((resolve, reject) => {
      if (!SR) { reject(new Error("Speech recognition not supported in this browser.")); return; }
      const rec = new SR();
      rec.lang = lang || "en-US";
      rec.interimResults = false;
      rec.maxAlternatives = 5;
      rec.onresult = (e) => {
        const alts = [];
        const list = e.results[0];
        for (let k = 0; k < list.length; k++) alts.push(list[k].transcript);
        resolve({ text: list[0].transcript, alternatives: alts });
      };
      rec.onerror = (e) => reject(new Error(e.error || "recognition-failed"));
      rec.onend = () => { /* noop */ };
      try { rec.start(); } catch (e) { reject(e); }
    });
  }

  return { isSupported, pickPrompts, similarity, wordDiff, practiceScore, beginRecording, recognizeOnce, PROMPTS };
})();
