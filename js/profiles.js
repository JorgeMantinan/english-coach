// Profiles: the same app for three audiences. The active profile decides
// which lesson cards show, which pools feed the daily lesson and which
// conversation topics are asked. Stored per device and carried by CloudSync.
window.Profiles = (function () {
  const KEY = "englishCoach.profile.v1";

  const DEFS = {
    dev: {
      name: "Developer",
      icon: "💻",
      desc: "Programming, meetings and tech work — the original focus.",
      hidden: [],
      convTopics: null // null = every topic
    },
    travel: {
      name: "Travel",
      icon: "✈️",
      desc: "English for trips: airports, hotels, restaurants and getting around.",
      hidden: ["tech", "tech-stack", "meetings", "interview", "business-email",
        "collocations", "reading", "hr-vocab", "listening", "oral-exam"],
      convTopics: ["small talk", "travel"]
    },
    general: {
      name: "General",
      icon: "🌐",
      desc: "Everyday and workplace English, no tech background needed.",
      hidden: ["tech", "tech-stack", "meetings", "interview", "oral-exam"],
      convTopics: ["small talk", "career", "client"]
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

  return { KEY, DEFS, active, set, def, hiddenSet, allowsTopic };
})();
