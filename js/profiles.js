// Profiles: the same app for four audiences. The active profile decides
// which lesson cards show, which pools feed the daily lesson and which
// conversation topics are asked. Stored per device and carried by CloudSync.
window.Profiles = (function () {
  const KEY = "englishCoach.profile.v1";

  const DEFS = {
    dev: {
      name: "Developer",
      nameEs: "Desarrollador",
      icon: "💻",
      desc: "Programming, meetings and tech work — the original focus.",
      descEs: "Programación, reuniones y mundo tech — el enfoque original.",
      hidden: [],
      convTopics: null // null = every topic
    },
    travel: {
      name: "Travel",
      nameEs: "Viajes",
      icon: "✈️",
      desc: "English for trips: airports, hotels, restaurants and getting around.",
      descEs: "Inglés para viajes: aeropuertos, hoteles, restaurantes y moverte por ahí.",
      hidden: ["tech", "tech-stack", "meetings", "interview", "business-email",
        "collocations", "reading", "hr-vocab", "listening", "oral-exam", "performing"],
      convTopics: ["small talk", "travel"]
    },
    general: {
      name: "General",
      nameEs: "General",
      icon: "🌐",
      desc: "Everyday and workplace English, no tech background needed.",
      descEs: "Inglés cotidiano y laboral, sin necesidad de fondo técnico.",
      hidden: ["tech", "tech-stack", "meetings", "interview", "oral-exam", "performing"],
      convTopics: ["small talk", "career", "client"]
    },
    performing: {
      name: "Music & Dance",
      nameEs: "Música y baile",
      icon: "🎭",
      desc: "English for singers and dancers: auditions, gigs, studio and stage.",
      descEs: "Inglés para cantantes y bailarines: audiciones, conciertos, estudio y escenario.",
      hidden: ["tech", "tech-stack", "meetings", "interview", "business-email",
        "hr-vocab", "reading", "oral-exam"],
      convTopics: ["small talk", "travel", "stage"]
    }
  };

  function active() {
    let v = "";
    try { v = localStorage.getItem(KEY) || ""; } catch (e) { v = ""; }
    return DEFS[v] ? v : "dev";
  }

  function set(id) {
    if (!DEFS[id]) id = "dev";
    try { localStorage.setItem(KEY, id); } catch (e) {}
    return id;
  }

  function def(id) { return DEFS[id || active()]; }

  function hiddenSet(id) {
    return new Set(def(id).hidden || []);
  }

  // null = every topic is fine for this profile
  function allowsTopic(topic, id) {
    const t = def(id).convTopics;
    return !t || t.indexOf(topic) !== -1;
  }

  // Which Speak prompt focus a profile practises: travel drops the workplace,
  // tech and music-industry sentences, general drops the tech and industry
  // ones, developer keeps all.
  function allowFocus(focus, id) {
    const f = String(focus || "");
    const p = id || active();
    if (p === "travel") return f !== "technical vocabulary" && f !== "meetings" && f !== "music industry";
    if (p === "general") return f !== "technical vocabulary" && f !== "music industry";
    if (p === "performing") return f !== "technical vocabulary" && f !== "meetings";
    return true;
  }

  // Topic tests a profile may take: the tech exam (and business email for
  // travel) are developer territory. Level practice stays for everyone —
  // it is CEFR-calibrated, not themed.
  function allowExam(examId, id) {
    const p = id || active();
    if (p === "travel") return examId !== "tech-exam" && examId !== "business-exam";
    if (p === "general") return examId !== "tech-exam";
    if (p === "performing") return examId !== "tech-exam" && examId !== "business-exam";
    return true;
  }

  return { KEY, DEFS, active, set, def, hiddenSet, allowsTopic, allowFocus, allowExam };
})();
