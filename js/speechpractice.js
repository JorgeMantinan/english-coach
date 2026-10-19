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
    // th voiced
    { text: "This is the other one.", focus: "th /ð/ — voiced", es:"this, the, other — th con voz" },
    { text: "They told me their mother lives there.", focus: "th /ð/", es:"they, their, mother, there" },
    // short U /ʌ/
    { text: "But the bus was not much fun.", focus: "/ʌ/ — short U", es:"but, bus, not, much, fun — suena a 'a' de casa" },
    { text: "My brother cut his thumb on the cup.", focus: "/ʌ/", es:"brother, cut, thumb, cup" },
    // long U /uː/
    { text: "The blue moon looks cool tonight.", focus: "/uː/ — long U", es:"blue, moon, cool — u tensa" },
    { text: "Two students chose the food at school.", focus: "/uː/", es:"two, students, chose, food, school" },
    // FOOT /ʊ/
    { text: "Put the good book on the foot of the bed.", focus: "/ʊ/ — short relaxed U", es:"put, good, book, foot — u relajada" },
    // TRAP /æ/
    { text: "A black cat sat on a happy mat.", focus: "/æ/ — open American A", es:"black, cat, sat, happy, mat — boca abierta" },
    { text: "The man had a hand in the bag.", focus: "/æ/", es:"man, had, hand, bag" },
    // DRESS /ɛ/
    { text: "Seven red pens are on the desk.", focus: "/ɛ/", es:"seven, red, pens, desk — e de 'pero'" },
    // GOAT /oʊ/
    { text: "I hope the boat can go home.", focus: "/oʊ/", es:"hope, boat, go, home — diptongo o→u" },
    // FACE /eɪ/
    { text: "They made a cake on a rainy day.", focus: "/eɪ/", es:"made, cake, rainy, day — diptongo e→i" },
    // MOUTH /aʊ/
    { text: "How about a house with a round mouse?", focus: "/aʊ/", es:"how, about, house, round — diptongo a→u" },
    // CHOICE /ɔɪ/
    { text: "The boy found a coin in the soil.", focus: "/ɔɪ/", es:"boy, found, coin, soil — 'oy' de 'hoy'" },
    // R
    { text: "The red car ran around the river.", focus: "/r/ — English R, no trill", es:"red, car, ran, around, river — r sin vibrar" },
    // L light vs dark
    { text: "Little Lyla left her ball in the hall.", focus: "/l/ — light and dark L", es:"little, Lyla, left, ball, hall" },
    // W
    { text: "We went west when the wind was weak.", focus: "/w/", es:"we, went, west, wind, weak" },
    // common tricky words
    { text: "She sells seashells by the seashore.", focus: "s /ʃ/ contrast", es:"s vs sh — sell/s vs shell/ʃ" },
    { text: "Peter Piper picked a peck of pickled peppers.", focus: "/p/ aspiration", es:"p aspirada al inicio" },
    { text: "The sixth sick sheikh's sixth sheep is sick.", focus: "th + s", es:"palabra difícil para practicar" },
    { text: "Red lorry, yellow lorry, red lorry, yellow lorry.", focus: "/r/ vs /l/", es:"r y l — el clásico" },
    { text: "How much wood would a woodchuck chuck?", focus: "/w/ + /tʃ/", es:"wood, would, woodchuck, chuck" },
    // workplace phrases
    { text: "Let's sync up tomorrow morning to go over the design.", focus: "connected speech", es:"frase de trabajo conectada" },
    { text: "Can you walk me through the deployment process?", focus: "question intonation", es:"entonación de pregunta" },
    { text: "I'll follow up with the client after the meeting.", focus: "connected speech", es:"frase de trabajo" },
    { text: "We need to roll out the new feature to all users.", focus: "connected speech", es:"frase de trabajo" },
    { text: "The tests are failing on the main branch.", focus: "technical vocabulary", es:"vocabulario técnico hablado" }
  ];

  function pickPrompts(n) {
    const a = PROMPTS.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a.slice(0, n || 8);
  }

  // Simple similarity: normalized Levenshtein-ish
  function similarity(a, b) {
    a = a.toLowerCase().replace(/[^a-z0-9\s]/g, "").replace(/\s+/g, " ").trim();
    b = b.toLowerCase().replace(/[^a-z0-9\s]/g, "").replace(/\s+/g, " ").trim();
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

  // Recognize speech once, resolve with transcript
  function recognizeOnce(lang) {
    return new Promise((resolve, reject) => {
      if (!SR) { reject(new Error("Speech recognition not supported in this browser.")); return; }
      const rec = new SR();
      rec.lang = lang || "en-US";
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (e) => {
        const t = e.results[0][0].transcript;
        resolve(t);
      };
      rec.onerror = (e) => reject(new Error(e.error || "recognition-failed"));
      rec.onend = () => { /* noop */ };
      try { rec.start(); } catch (e) { reject(e); }
    });
  }

  return { isSupported, pickPrompts, similarity, recognizeOnce, PROMPTS };
})();
