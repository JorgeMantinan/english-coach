// Pronunciation data — ALL General American phonemes, with per-word IPA.
// Words are { w, ipa } objects. Render shows IPA under each word; "+" expands the list.
window.PRON = {
  vowels: [
    {
      id:"v_i_long", ipa:"/iː/", name:"FLEECE (long E)", pair:"v_i_short",
      es:"La 'i' larga de 'mí', tensa, con la boca sonriente.",
      words:[{w:"sheep",ipa:"/ʃiːp/"},{w:"see",ipa:"/siː/"},{w:"tree",ipa:"/triː/"},{w:"meet",ipa:"/miːt/"},{w:"key",ipa:"/kiː/"},{w:"need",ipa:"/niːd/"},{w:"read",ipa:"/riːd/"},{w:"believe",ipa:"/bɪˈliːv/"},{w:"people",ipa:"/ˈpiːpl̩/"},{w:"machine",ipa:"/məˈʃiːn/"},{w:"week",ipa:"/wiːk/"},{w:"keep",ipa:"/kiːp/"},{w:"please",ipa:"/pliːz/"},{w:"meeting",ipa:"/ˈmiːtiŋ/"}],
      tip:"Tensa y larga. Los labios se estiran como en sonrisa.", contrast:"ship /ɪ/ vs sheep /iː/"
    },
    {
      id:"v_i_short", ipa:"/ɪ/", name:"KIT (short I)", pair:"v_i_long",
      es:"Una 'i' corta, relajada, casi entre 'i' y 'e'.",
      words:[{w:"ship",ipa:"/ʃɪp/"},{w:"sit",ipa:"/sɪt/"},{w:"big",ipa:"/bɪɡ/"},{w:"live",ipa:"/lɪv/"},{w:"bit",ipa:"/bɪt/"},{w:"hit",ipa:"/hɪt/"},{w:"swim",ipa:"/swɪm/"},{w:"busy",ipa:"/ˈbɪzi/"},{w:"gym",ipa:"/dʒɪm/"},{w:"women",ipa:"/ˈwɪmɪn/"},{w:"will",ipa:"/wɪl/"},{w:"did",ipa:"/dɪd/"},{w:"minute",ipa:"/ˈmɪnɪt/"},{w:"system",ipa:"/ˈsɪstəm/"},{w:"build",ipa:"/bɪld/"}],
      tip:"Más relajada y abierta que la 'i' española. NO tan tensa como /iː/.", contrast:"sheep /iː/ vs ship /ɪ/"
    },
    {
      id:"v_e", ipa:"/ɛ/", name:"DRESS", pair:"v_ae",
      es:"La 'e' de 'pero' o 'mesa'. Casi igual que en español, un poco más abierta.",
      words:[{w:"bed",ipa:"/bɛd/"},{w:"red",ipa:"/rɛd/"},{w:"best",ipa:"/bɛst/"},{w:"get",ipa:"/ɡɛt/"},{w:"met",ipa:"/mɛt/"},{w:"let",ipa:"/lɛt/"},{w:"head",ipa:"/hɛd/"},{w:"many",ipa:"/ˈmɛni/"},{w:"said",ipa:"/sɛd/"},{w:"friend",ipa:"/frɛnd/"},{w:"set",ipa:"/sɛt/"},{w:"test",ipa:"/tɛst/"},{w:"any",ipa:"/ˈɛni/"},{w:"end",ipa:"/ɛnd/"}],
      tip:"Casi igual que en español. 'Bed' suena como 'bed' con e de 'pero'.", contrast:"bad /æ/ vs bed /ɛ/"
    },
    {
      id:"v_ae", ipa:"/æ/", name:"TRAP", pair:"v_ah",
      es:"Una 'a' muy abierta, entre la 'a' de 'casa' y la 'e' de 'pero'. La boca MUY abierta.",
      words:[{w:"cat",ipa:"/kæt/"},{w:"bad",ipa:"/bæd/"},{w:"man",ipa:"/mæn/"},{w:"hand",ipa:"/hænd/"},{w:"bat",ipa:"/bæt/"},{w:"hat",ipa:"/hæt/"},{w:"math",ipa:"/mæθ/"},{w:"happy",ipa:"/ˈhæpi/"},{w:"bank",ipa:"/bæŋk/"},{w:"apple",ipa:"/ˈæpl̩/"},{w:"mat",ipa:"/mæt/"},{w:"halve",ipa:"/hæv/"},{w:"can",ipa:"/kæn/"},{w:"last",ipa:"/læst/"},{w:"family",ipa:"/ˈfæməli/"},{w:"example",ipa:"/ɪɡˈzæmpl̩/"}],
      tip:"Es LA vocal más americana. Más abierta que la 'a' española. Practícala mucho.", contrast:"cat /æ/ vs car /ɑːr/"
    },
    {
      id:"v_ah", ipa:"/ɑː/", name:"PALM (father)", pair:"v_ae",
      es:"La 'a' larga de 'padre', boca abierta y relajada.",
      words:[{w:"father",ipa:"/ˈfɑːðər/"},{w:"spa",ipa:"/spɑː/"},{w:"calm",ipa:"/kɑːm/"},{w:"palm",ipa:"/pɑːm/"},{w:"drama",ipa:"/ˈdrɑːmə/"},{w:"pasta",ipa:"/ˈpɑːstə/"},{w:"plaza",ipa:"/ˈplɑːzə/"},{w:"karma",ipa:"/ˈkɑːrmə/"},{w:"hot",ipa:"/hɑːt/"},{w:"stop",ipa:"/stɑːp/"},{w:"top",ipa:"/tɑːp/"},{w:"box",ipa:"/bɑːks/"},{w:"doctor",ipa:"/ˈdɑːktər/"},{w:"problem",ipa:"/ˈprɑːbləm/"}],
      tip:"En EE. UU. esta 'a' es la de 'father' y se FUNDE con la de 'hot, stop, box' (father-bother merger): casi todos los americanos las dicen igual. 'Cat' sí es otra: /æ/.", contrast:"cat /æ/ vs father /ɑː/"
    },
    {
      id:"v_aw", ipa:"/ɔː/", name:"THOUGHT (aw)", pair:"v_ah",
      es:"El sonido 'aw' de 'todo' pero sin la 'd'. Como 'all', 'call'.",
      words:[{w:"all",ipa:"/ɔːl/"},{w:"call",ipa:"/kɔːl/"},{w:"bought",ipa:"/bɔːt/"},{w:"thought",ipa:"/θɔːt/"},{w:"saw",ipa:"/sɔː/"},{w:"walk",ipa:"/wɔːk/"},{w:"ball",ipa:"/bɔːl/"},{w:"flaw",ipa:"/flɔː/"},{w:"daughter",ipa:"/ˈdɔːtər/"},{w:"talk",ipa:"/tɔːk/"},{w:"cause",ipa:"/kɔːz/"},{w:"salt",ipa:"/sɔːlt/"},{w:"off",ipa:"/ɔːf/"},{w:"cost",ipa:"/kɔːst/"},{w:"long",ipa:"/lɔːŋ/"},{w:"author",ipa:"/ˈɔːθər/"}],
      tip:"En EE. UU. es la 'aw' de 'all' y con el cot-caught merger se funde con 'off, cost, long'. Muchos americanos la mezclan con /ɑː/. Ambos son válidos.", contrast:"cat /æ/ vs all /ɔː/"
    },
    {
      id:"v_o", ipa:"/oʊ/", name:"GOAT (American o)", pair:"v_oo",
      es:"El diptongo de 'no' en español, más largo. Empieza en 'o' y termina en 'u' suave.",
      words:[{w:"go",ipa:"/ɡoʊ/"},{w:"home",ipa:"/hoʊm/"},{w:"no",ipa:"/noʊ/"},{w:"know",ipa:"/noʊ/"},{w:"boat",ipa:"/boʊt/"},{w:"snow",ipa:"/snoʊ/"},{w:"slow",ipa:"/sloʊ/"},{w:"only",ipa:"/ˈoʊnli/"},{w:"phone",ipa:"/foʊn/"},{w:"most",ipa:"/moʊst/"},{w:"over",ipa:"/ˈoʊvər/"},{w:"code",ipa:"/koʊd/"},{w:"open",ipa:"/ˈoʊpən/"}],
      tip:"En inglés americano es un diptongo o→u. 'No' suena como 'nou'.", contrast:"go /oʊ/ vs glue /uː/"
    },
    {
      id:"v_u_long", ipa:"/uː/", name:"GOOSE (long U)", pair:"v_u_short",
      es:"La 'u' larga de 'luna', más tensa, con los labios muy redondeados.",
      words:[{w:"blue",ipa:"/bluː/"},{w:"food",ipa:"/fuːd/"},{w:"moon",ipa:"/muːn/"},{w:"true",ipa:"/truː/"},{w:"two",ipa:"/tuː/"},{w:"who",ipa:"/huː/"},{w:"group",ipa:"/ɡruːp/"},{w:"school",ipa:"/skuːl/"},{w:"move",ipa:"/muːv/"},{w:"fruit",ipa:"/fruːt/"},{w:"user",ipa:"/ˈjuːzər/"},{w:"computer",ipa:"/kəmˈpjuːtər/"}],
      tip:"Más tensa que la 'u' española. Los labios forman un círculo pequeño y firme.", contrast:"book /ʊ/ vs blue /uː/"
    },
    {
      id:"v_u_short", ipa:"/ʊ/", name:"FOOT", pair:"v_u_long",
      es:"Una 'u' corta y relajada, entre la 'u' y la 'o' del español.",
      words:[{w:"book",ipa:"/bʊk/"},{w:"put",ipa:"/pʊt/"},{w:"good",ipa:"/ɡʊd/"},{w:"full",ipa:"/fʊl/"},{w:"look",ipa:"/lʊk/"},{w:"could",ipa:"/kʊd/"},{w:"would",ipa:"/wʊd/"},{w:"should",ipa:"/ʃʊd/"},{w:"foot",ipa:"/fʊt/"},{w:"woman",ipa:"/ˈwʊmən/"}],
      tip:"Más corta y relajada que /uː/. 'Book' NO es 'buk' fuerte, es suave.", contrast:"food /uː/ vs book /ʊ/"
    },
    {
      id:"v_uh", ipa:"/ʌ/", name:"STRUT (short U)", pair:"v_u_long",
      es:"Suena como la 'o' de 'pero' o la 'a' de 'casa' (corta y relajada). NO es la 'u' española.",
      words:[{w:"but",ipa:"/bʌt/"},{w:"cup",ipa:"/kʌp/"},{w:"sun",ipa:"/sʌn/"},{w:"love",ipa:"/lʌv/"},{w:"cut",ipa:"/kʌt/"},{w:"gut",ipa:"/ɡʌt/"},{w:"nut",ipa:"/nʌt/"},{w:"much",ipa:"/mʌtʃ/"},{w:"does",ipa:"/dʌz/"},{w:"done",ipa:"/dʌn/"},{w:"jump",ipa:"/dʒʌmp/"},{w:"from",ipa:"/frʌm/"},{w:"something",ipa:"/ˈsʌmθɪŋ/"},{w:"money",ipa:"/ˈmʌni/"},{w:"brother",ipa:"/ˈbrʌðər/"},{w:"enough",ipa:"/ɪˈnʌf/"},{w:"bug",ipa:"/bʌɡ/"}],
      tip:"Los hispanohablantes la confunden con /uː/. 'But' suena más cerca de 'bot' corta. 'Does' = /dʌz/: rima con 'buzz', la 's' final es Z sonora y el sonido es el mismo en británico y americano — no es 'dis' ni 'das'.", contrast:"blue /uː/ vs but /ʌ/"
    },
    {
      id:"v_ah_r", ipa:"/ɑːr/", name:"START (a + r)", pair:"v_er",
      es:"La 'a' larga con 'r' americana (no vibra).",
      words:[{w:"car",ipa:"/kɑːr/"},{w:"start",ipa:"/stɑːrt/"},{w:"hard",ipa:"/hɑːrd/"},{w:"arm",ipa:"/ɑːrm/"},{w:"far",ipa:"/fɑːr/"},{w:"park",ipa:"/pɑːrk/"},{w:"dark",ipa:"/dɑːrk/"},{w:"bar",ipa:"/bɑːr/"},{w:"party",ipa:"/ˈpɑːrti/"},{w:"garden",ipa:"/ˈɡɑːrdn̩/"}],
      tip:"La 'r' americana no vibra: la lengua se curva sin tocar el paladar.", contrast:"cat /æ/ vs car /ɑːr/"
    },
    {
      id:"v_or", ipa:"/ɔːr/", name:"NORTH (o + r)", pair:"v_ah_r",
      es:"Una 'o' larga con 'r'. Como 'por' pero con la r suave.",
      words:[{w:"for",ipa:"/fɔːr/"},{w:"more",ipa:"/mɔːr/"},{w:"door",ipa:"/dɔːr/"},{w:"four",ipa:"/fɔːr/"},{w:"north",ipa:"/nɔːrθ/"},{w:"horse",ipa:"/hɔːrs/"},{w:"warm",ipa:"/wɔːrm/"},{w:"board",ipa:"/bɔːrd/"},{w:"floor",ipa:"/flɔːr/"},{w:"before",ipa:"/bɪˈfɔːr/"},{w:"report",ipa:"/rɪˈpɔːrt/"},{w:"morning",ipa:"/ˈmɔːrniŋ/"},{w:"order",ipa:"/ˈɔːrdər/"}],
      tip:"La r es la inglesa (no vibra). 'Four' suena como 'for' con o de 'todo'.", contrast:"for /ɔːr/ vs car /ɑːr/"
    },
    {
      id:"v_er", ipa:"/ɜːr/", name:"NURSE (central + r)", pair:"v_ah_r",
      es:"Una 'e' o 'i' central, con la 'r' inglesa. Como 'perro' sin vibrar la r, alargando la 'e'.",
      words:[{w:"bird",ipa:"/bɜːrd/"},{w:"girl",ipa:"/ɡɜːrl/"},{w:"work",ipa:"/wɜːrk/"},{w:"nurse",ipa:"/nɜːrs/"},{w:"her",ipa:"/hɜːr/"},{w:"word",ipa:"/wɜːrd/"},{w:"first",ipa:"/fɜːrst/"},{w:"learn",ipa:"/lɜːrn/"},{w:"heard",ipa:"/hɜːrd/"},{w:"early",ipa:"/ˈɜːrli/"}],
      tip:"La 'r' al final o en medio cambia la vocal: 'bird' es un sonido único central.", contrast:"bed /ɛ/ vs bird /ɜːr/"
    },
    {
      id:"v_aɪ", ipa:"/aɪ/", name:"PRICE", pair:"v_ah",
      es:"El diptongo de 'ai' en 'aire'. Como 'my', 'time', 'like'.",
      words:[{w:"my",ipa:"/maɪ/"},{w:"time",ipa:"/taɪm/"},{w:"like",ipa:"/laɪk/"},{w:"five",ipa:"/faɪv/"},{w:"night",ipa:"/naɪt/"},{w:"high",ipa:"/haɪ/"},{w:"right",ipa:"/raɪt/"},{w:"light",ipa:"/laɪt/"},{w:"fly",ipa:"/flaɪ/"},{w:"buy",ipa:"/baɪ/"},{w:"why",ipa:"/waɪ/"},{w:"line",ipa:"/laɪn/"},{w:"drive",ipa:"/draɪv/"}],
      tip:"Diptongo a→i. 'Time' suena como 'taim'. Es uno de los diptongos más comunes.", contrast:"time /aɪ/ vs team /iː/"
    },
    {
      id:"v_au", ipa:"/aʊ/", name:"MOUTH", pair:"v_ah",
      es:"El diptongo de 'au' en 'causa'. Como 'house', 'now'.",
      words:[{w:"house",ipa:"/haʊs/"},{w:"now",ipa:"/naʊ/"},{w:"how",ipa:"/haʊ/"},{w:"out",ipa:"/aʊt/"},{w:"down",ipa:"/daʊn/"},{w:"mouth",ipa:"/maʊθ/"},{w:"count",ipa:"/kaʊnt/"},{w:"round",ipa:"/raʊnd/"},{w:"loud",ipa:"/laʊd/"},{w:"about",ipa:"/əˈbaʊt/"},{w:"around",ipa:"/əˈraʊnd/"},{w:"sound",ipa:"/saʊnd/"},{w:"cloud",ipa:"/klaʊd/"}],
      tip:"Diptongo a→u. 'How' suena como 'jau'.", contrast:"house /aʊ/ vs hat /æ/"
    },
    {
      id:"v_ɔɪ", ipa:"/ɔɪ/", name:"CHOICE", pair:"v_o",
      es:"El diptongo de 'oy' en 'hoy'. 'Boy', 'oil'.",
      words:[{w:"boy",ipa:"/bɔɪ/"},{w:"oil",ipa:"/ɔɪl/"},{w:"toy",ipa:"/tɔɪ/"},{w:"coin",ipa:"/kɔɪn/"},{w:"voice",ipa:"/vɔɪs/"},{w:"join",ipa:"/dʒɔɪn/"},{w:"noise",ipa:"/nɔɪz/"},{w:"point",ipa:"/pɔɪnt/"},{w:"choice",ipa:"/tʃɔɪs/"},{w:"enjoy",ipa:"/ɪnˈdʒɔɪ/"},{w:"deploy",ipa:"/dɪˈplɔɪ/"},{w:"employee",ipa:"/ˌemplɔɪˈiː/"}],
      tip:"Diptongo o→i. 'Boy' suena como 'boi'.", contrast:"go /oʊ/ vs boy /ɔɪ/"
    },
    {
      id:"v_eɪ", ipa:"/eɪ/", name:"FACE", pair:"v_e",
      es:"El diptongo de 'ei' en 'rey'. Como 'day', 'make'.",
      words:[{w:"day",ipa:"/deɪ/"},{w:"make",ipa:"/meɪk/"},{w:"face",ipa:"/feɪs/"},{w:"rain",ipa:"/reɪn/"},{w:"say",ipa:"/seɪ/"},{w:"eight",ipa:"/eɪt/"},{w:"great",ipa:"/ɡreɪt/"},{w:"take",ipa:"/teɪk/"},{w:"wait",ipa:"/weɪt/"},{w:"cake",ipa:"/keɪk/"},{w:"data",ipa:"/ˈdeɪtə/"},{w:"days",ipa:"/deɪz/"},{w:"change",ipa:"/tʃeɪndʒ/"}],
      tip:"Diptongo e→i. 'Make' suena como 'meik'.", contrast:"bed /ɛ/ vs made /eɪ/"
    },
    {
      id:"v_ju", ipa:"/juː/", name:"cute (y + long U)", pair:"v_u_long",
      es:"La 'u' larga precedida de un 'y' suave. Como 'yu' en 'yuca' pegado a la u.",
      words:[{w:"use",ipa:"/juːs/"},{w:"music",ipa:"/ˈmjuːzɪk/"},{w:"few",ipa:"/fjuː/"},{w:"beauty",ipa:"/ˈbjuːti/"},{w:"unit",ipa:"/ˈjuːnɪt/"},{w:"cute",ipa:"/kjuːt/"},{w:"huge",ipa:"/hjuːdʒ/"},{w:"mute",ipa:"/mjuːt/"},{w:"continue",ipa:"/kənˈtɪnjuː/"},{w:"universe",ipa:"/ˈjuːnɪvɜːrs/"}],
      tip:"Es /j/ + /uː/. Cuidado: 'new' en americano es /nuː/ sin la y.", contrast:"blue /uː/ vs use /juː/"
    },
    {
      id:"v_near", ipa:"/ɪr/", name:"NEAR (i + r)", pair:"v_square",
      es:"Una 'i' corta con 'r'. Como 'aquí', 'cerca'.",
      words:[{w:"here",ipa:"/hɪr/"},{w:"beer",ipa:"/bɪr/"},{w:"near",ipa:"/nɪr/"},{w:"dear",ipa:"/dɪr/"},{w:"hear",ipa:"/hɪr/"},{w:"fear",ipa:"/fɪr/"},{w:"year",ipa:"/jɪr/"},{w:"weird",ipa:"/wɪrd/"},{w:"clear",ipa:"/klɪr/"},{w:"cheer",ipa:"/tʃɪr/"},{w:"appear",ipa:"/əˈpɪr/"}],
      tip:"Diptongo con r (americaNO: la r suena). 'Here' suena como 'hir'.", contrast:"here /ɪr/ vs hair /ɛr/"
    },
    {
      id:"v_square", ipa:"/ɛr/", name:"SQUARE (e + r)", pair:"v_near",
      es:"Una 'e' con 'r'. Como 'ahí', 'aire'.",
      words:[{w:"there",ipa:"/ðɛr/"},{w:"care",ipa:"/kɛr/"},{w:"bear",ipa:"/bɛr/"},{w:"where",ipa:"/wɛr/"},{w:"hair",ipa:"/hɛr/"},{w:"share",ipa:"/ʃɛr/"},{w:"fair",ipa:"/fɛr/"},{w:"wear",ipa:"/wɛr/"},{w:"air",ipa:"/ɛr/"},{w:"square",ipa:"/skwɛr/"}],
      tip:"Diptongo con r (americano). 'There' suena como 'ðer'.", contrast:"there /ɛr/ vs three /θriː/"
    },
    {
      id:"v_schwa", ipa:"/ə/", name:"SCHWA (the lazy sound)", pair:"v_ah",
      es:"La vocal más común del inglés. Es una 'a' neutra, relajada, sin esfuerzo.",
      words:[{w:"about",ipa:"/əˈbaʊt/"},{w:"banana",ipa:"/bəˈnænə/"},{w:"sofa",ipa:"/ˈsoʊfə/"},{w:"computer",ipa:"/kəmˈpjuːtər/"},{w:"away",ipa:"/əˈweɪ/"},{w:"support",ipa:"/səˈpɔːrt/"},{w:"the",ipa:"/ðə/"},{w:"a",ipa:"/ə/"},{w:"problem",ipa:"/ˈprɑːbləm/"},{w:"condition",ipa:"/kənˈdɪʃn̩/"}],
      tip:"Aparece en sílabas sin acento. La boca casi no se mueve. 'Banana' = bə-NAA-nə.", contrast:"pan /æ/ vs banana /ə/ (primera sílaba)"
    },
    {
      id:"v_happy", ipa:"/i/", name:"HAPPY (final e)", pair:"v_i_long",
      es:"La 'i' corta y clara de la ÚLTIMA sílaba sin acento: 'happy', 'city'. Es la misma 'i' larga pero sin alargar.",
      words:[{w:"happy",ipa:"/ˈhæpi/"},{w:"busy",ipa:"/ˈbɪzi/"},{w:"city",ipa:"/ˈsɪti/"},{w:"party",ipa:"/ˈpɑːrti/"},{w:"easy",ipa:"/ˈiːzi/"},{w:"family",ipa:"/ˈfæməli/"},{w:"company",ipa:"/ˈkʌmpəni/"},{w:"quality",ipa:"/ˈkwɑːləti/"},{w:"hurry",ipa:"/ˈhɜːrmi/"},{w:"worry",ipa:"/ˈwɜːrmi/"}],
      tip:"Siempre al final y sin acento. No es 'e' española: suena a 'i' clara. 'Happy' = 'japi'.", contrast:"help /ɛ/ final vs happy /i/ final"
    },
    {
      id:"v_letter_r", ipa:"/ər/", name:"LETTER (unstressed + r)", pair:"v_schwa",
      es:"La 'er' sin acento con la r americana: 'better', 'water'. Es la SCHWA con r pegada.",
      words:[{w:"better",ipa:"/ˈbɛtər/"},{w:"water",ipa:"/ˈwɔːtər/"},{w:"teacher",ipa:"/ˈtiːtʃər/"},{w:"number",ipa:"/ˈnʌmbər/"},{w:"summer",ipa:"/ˈsʌmər/"},{w:"error",ipa:"/ˈɛrər/"},{w:"server",ipa:"/ˈsɛrvər/"},{w:"after",ipa:"/ˈæftər/"},{w:"answer",ipa:"/ˈænsər/"},{w:"dinner",ipa:"/ˈdɪnər/"}],
      tip:"Sílaba sin acento + r americana (no vibra). 'Better' = BET-er, con la r suave al final.", contrast:"sister /ər/ vs sir /ɜːr/ (acento)"
    },
    {
      id:"v_cure", ipa:"/ʊr/", name:"CURE (u + r)", pair:"v_u_short",
      es:"Una 'u' corta con 'r'. Como en 'pobre' y 'durante'.",
      words:[{w:"poor",ipa:"/pʊr/"},{w:"sure",ipa:"/ʃʊr/"},{w:"tour",ipa:"/tʊr/"},{w:"cure",ipa:"/kjʊr/"},{w:"pure",ipa:"/pjʊr/"},{w:"during",ipa:"/ˈdʊrɪŋ/"},{w:"ensure",ipa:"/ɪnˈʃʊr/"},{w:"obscure",ipa:"/əbˈskjʊr/"},{w:"lure",ipa:"/lʊr/"},{w:"endure",ipa:"/ɪnˈdjʊr/"}],
      tip:"Suena a 'u' + r, como 'pobre' con la r inglesa. Ojo: muchos americanos la funden con NORTH (poor = /pɔːr/); las dos son válidas.", contrast:"poor /ʊr/ vs pour /ɔːr/"
    }
  ],
  consonants: [
    {
      id:"c_th_voiceless", ipa:"/θ/", name:"th (voiceless)", pair:"c_th_voiced",
      es:"La 'th' de 'think'. La lengua SALE entre los dientes, sin vibrar las cuerdas. NO existe en español.",
      words:[{w:"think",ipa:"/θɪŋk/"},{w:"three",ipa:"/θriː/"},{w:"thank",ipa:"/θæŋk/"},{w:"thin",ipa:"/θɪn/"},{w:"math",ipa:"/mæθ/"},{w:"path",ipa:"/pæθ/"},{w:"month",ipa:"/mʌnθ/"},{w:"bath",ipa:"/bæθ/"},{w:"tooth",ipa:"/tuːθ/"},{w:"north",ipa:"/nɔːrθ/"}],
      tip:"Sopla entre los dientes. Si la haces como /t/ (tink) o /s/ (sink), es error de hispanohablante.", contrast:"think /θ/ vs sink /s/ vs tink /t/"
    },
    {
      id:"c_th_voiced", ipa:"/ð/", name:"th (voiced)", pair:"c_th_voiceless",
      es:"La 'th' de 'this'. Igual que la anterior pero VIBRANDO las cuerdas. Tampoco existe en español.",
      words:[{w:"this",ipa:"/ðɪs/"},{w:"that",ipa:"/ðæt/"},{w:"the",ipa:"/ðə/"},{w:"they",ipa:"/ðeɪ/"},{w:"there",ipa:"/ðɛr/"},{w:"other",ipa:"/ˈʌðər/"},{w:"mother",ipa:"/ˈmʌðər/"},{w:"brother",ipa:"/ˈbrʌðər/"},{w:"with",ipa:"/wɪð/"},{w:"them",ipa:"/ðem/"}],
      tip:"Pon los dientes en posición y haz vibrar la garganta. 'The' = ðə. Es de las más difíciles.", contrast:"think /θ/ (sin voz) vs this /ð/ (con voz)"
    },
    {
      id:"c_p", ipa:"/p/", name:"p", pair:"c_b",
      es:"La 'p' de 'perro'. En inglés se ASPIRA al inicio de palabra (una ráfaga de aire).",
      words:[{w:"pen",ipa:"/pen/"},{w:"cup",ipa:"/kʌp/"},{w:"happy",ipa:"/ˈhæpi/"},{w:"stop",ipa:"/stɑːp/"},{w:"put",ipa:"/pʊt/"},{w:"open",ipa:"/ˈoʊpən/"},{w:"help",ipa:"/help/"},{w:"people",ipa:"/ˈpiːpl̩/"},{w:"apple",ipa:"/ˈæpl̩/"},{w:"spin",ipa:"/spɪn/"}],
      tip:"Al inicio de palabra se aspira (como una explosión de aire). Después de 's' no se aspira: spin vs pin.", contrast:"pin /pɪn/ aspirada vs spin /spɪn/ sin aspirar"
    },
    {
      id:"c_b", ipa:"/b/", name:"b", pair:"c_p",
      es:"La 'b' de 'barco'. Casi igual que en español, con los labios cerrados y voz.",
      words:[{w:"big",ipa:"/bɪɡ/"},{w:"cab",ipa:"/kæb/"},{w:"job",ipa:"/dʒɑːb/"},{w:"baby",ipa:"/ˈbeɪbi/"},{w:"table",ipa:"/ˈteɪbl̩/"},{w:"number",ipa:"/ˈnʌmbər/"},{w:"club",ipa:"/klʌb/"},{w:"web",ipa:"/web/"},{w:"blog",ipa:"/blɑːɡ/"},{w:"about",ipa:"/əˈbaʊt/"}],
      tip:"Casi igual que en español. Cuidado con /v/ que NO es lo mismo (ver abajo).", contrast:"bay /b/ vs very /v/"
    },
    {
      id:"c_t", ipa:"/t/", name:"t", pair:"c_d",
      es:"La 't' de 'tomate'. En inglés americano a veces se vuelve una 'd' suave (flapping) entre vocales.",
      words:[{w:"top",ipa:"/tɑːp/"},{w:"cat",ipa:"/kæt/"},{w:"stop",ipa:"/stɑːp/"},{w:"time",ipa:"/taɪm/"},{w:"water",ipa:"/ˈwɔːtər/"},{w:"little",ipa:"/ˈlɪtl̩/"},{w:"better",ipa:"/ˈbetər/"},{w:"sit",ipa:"/sɪt/"},{w:"wait",ipa:"/weɪt/"},{w:"city",ipa:"/ˈsɪti/"}],
      tip:"Entre vocales los americanos la hacen sonar como 'd' suave: 'water' ≈ 'waw-der', 'city' ≈ 'sidi'.", contrast:"top /t/ inicial vs water /t/ flapped (suena a d)"
    },
    {
      id:"c_d", ipa:"/d/", name:"d", pair:"c_t",
      es:"La 'd' de 'dedo'. Casi igual que en español.",
      words:[{w:"dog",ipa:"/dɔːɡ/"},{w:"mad",ipa:"/mæd/"},{w:"made",ipa:"/meɪd/"},{w:"add",ipa:"/æd/"},{w:"need",ipa:"/niːd/"},{w:"read",ipa:"/riːd/"},{w:"food",ipa:"/fuːd/"},{w:"friend",ipa:"/frend/"},{w:"dark",ipa:"/dɑːrk/"},{w:"ladder",ipa:"/ˈlædər/"}],
      tip:"Igual que en español. Cuidado con la 't' flapped que suena igual pero es otra letra.", contrast:"date /d/ vs wait /t/ (en medio suenan igual en americano)"
    },
    {
      id:"c_k", ipa:"/k/", name:"k / hard c", pair:"c_s",
      es:"La 'k' de 'kilo' o la 'c' de 'casa'.",
      words:[{w:"cat",ipa:"/kæt/"},{w:"cup",ipa:"/kʌp/"},{w:"come",ipa:"/kʌm/"},{w:"key",ipa:"/kiː/"},{w:"back",ipa:"/bæk/"},{w:"school",ipa:"/skuːl/"},{w:"quick",ipa:"/kwɪk/"},{w:"black",ipa:"/blæk/"},{w:"pick",ipa:"/pɪk/"},{w:"lock",ipa:"/lɑːk/"}],
      tip:"La 'c' antes de a, o, u suena /k/ como en español.", contrast:"cat /k/ vs city /s/"
    },
    {
      id:"c_g", ipa:"/ɡ/", name:"hard g", pair:"c_j",
      es:"La 'g' fuerte de 'gato' o 'go'. Sin palatalizar.",
      words:[{w:"go",ipa:"/ɡoʊ/"},{w:"get",ipa:"/ɡet/"},{w:"give",ipa:"/ɡɪv/"},{w:"good",ipa:"/ɡʊd/"},{w:"game",ipa:"/ɡeɪm/"},{w:"big",ipa:"/bɪɡ/"},{w:"dog",ipa:"/dɔːɡ/"},{w:"again",ipa:"/əˈɡen/"},{w:"begin",ipa:"/bɪˈɡɪn/"},{w:"gate",ipa:"/ɡeɪt/"}],
      tip:"La 'g' dura. NO suena a 'y' (eso es antes de e, i).", contrast:"go /ɡ/ vs gentle /dʒ/"
    },
    {
      id:"c_j", ipa:"/dʒ/", name:"j / soft g", pair:"c_ch",
      es:"La 'y' de 'yo' o 'jay'. Como la 'j' de 'juego' pero más fuerte, o la 'g' de 'gente'.",
      words:[{w:"jump",ipa:"/dʒʌmp/"},{w:"joke",ipa:"/dʒoʊk/"},{w:"gentle",ipa:"/ˈdʒentl̩/"},{w:"giant",ipa:"/ˈdʒaɪənt/"},{w:"page",ipa:"/peɪdʒ/"},{w:"stage",ipa:"/steɪdʒ/"},{w:"bridge",ipa:"/brɪdʒ/"},{w:"job",ipa:"/dʒɑːb/"},{w:"just",ipa:"/dʒʌst/"},{w:"change",ipa:"/tʃeɪndʒ/"}],
      tip:"Es la 'y' del español pero más fuerte (con una 'd' al principio). 'Joke' suena como 'yok'.", contrast:"gas /ɡ/ vs gentle /dʒ/ (suena a 'y')"
    },
    {
      id:"c_ch", ipa:"/tʃ/", name:"ch", pair:"c_sh",
      es:"La 'ch' de 'chico' o 'percha'. Una 't' + 'sh' rápida.",
      words:[{w:"chair",ipa:"/tʃer/"},{w:"check",ipa:"/tʃek/"},{w:"much",ipa:"/mʌtʃ/"},{w:"teacher",ipa:"/ˈtiːtʃər/"},{w:"child",ipa:"/tʃaɪld/"},{w:"search",ipa:"/sɜːrtʃ/"},{w:"watch",ipa:"/wɑːtʃ/"},{w:"lunch",ipa:"/lʌntʃ/"},{w:"church",ipa:"/tʃɜːrtʃ/"},{w:"kitchen",ipa:"/ˈkɪtʃən/"}],
      tip:"Igual que la 'ch' española. 'Check' suena igual que 'chec'.", contrast:"ship /ʃ/ vs chip /tʃ/ (ch de chico)"
    },
    {
      id:"c_sh", ipa:"/ʃ/", name:"sh", pair:"c_ch",
      es:"Como la 'y' de 'yo' pero con los labios redondeados. O como la 'ch' de 'Chile' relajada.",
      words:[{w:"she",ipa:"/ʃiː/"},{w:"ship",ipa:"/ʃɪp/"},{w:"shop",ipa:"/ʃɑːp/"},{w:"fish",ipa:"/fɪʃ/"},{w:"finish",ipa:"/ˈfɪnɪʃ/"},{w:"English",ipa:"/ˈɪŋɡlɪʃ/"},{w:"sure",ipa:"/ʃʊr/"},{w:"special",ipa:"/ˈspeʃl̩/"},{w:"cash",ipa:"/kæʃ/"},{w:"wish",ipa:"/wɪʃ/"}],
      tip:"Labios en 'u', lengua al paladar. 'Ship' suena con la 'y' fuerte del español.", contrast:"ship /ʃ/ vs chip /tʃ/"
    },
    {
      id:"c_f", ipa:"/f/", name:"f", pair:"c_v",
      es:"La 'f' de 'foca'. Los dientes superiores tocan el labio inferior y sale aire.",
      words:[{w:"fish",ipa:"/fɪʃ/"},{w:"coffee",ipa:"/ˈkɔːfi/"},{w:"phone",ipa:"/foʊn/"},{w:"if",ipa:"/ɪf/"},{w:"off",ipa:"/ɔːf/"},{w:"photo",ipa:"/ˈfoʊtoʊ/"},{w:"chef",ipa:"/ʃef/"},{w:"enough",ipa:"/ɪˈnʌf/"},{w:"laugh",ipa:"/læf/"},{w:"half",ipa:"/hæf/"}],
      tip:"Igual que en español. Cuidado: 'of' suena /ʌv/, no /ɔf/.", contrast:"fan /f/ vs van /v/"
    },
    {
      id:"c_v", ipa:"/v/", name:"v", pair:"c_f",
      es:"La 'v' de 'vaca'. Como la 'f' pero VIBRANDO los labios. Los hispanohablantes la confunden con 'b'.",
      words:[{w:"very",ipa:"/ˈveri/"},{w:"have",ipa:"/hæv/"},{w:"of",ipa:"/ʌv/"},{w:"love",ipa:"/lʌv/"},{w:"voice",ipa:"/vɔɪs/"},{w:"five",ipa:"/faɪv/"},{w:"leave",ipa:"/liːv/"},{w:"believe",ipa:"/bɪˈliːv/"},{w:"move",ipa:"/muːv/"},{w:"every",ipa:"/ˈevri/"}],
      tip:"ES UNA TRAMPA CLÁSICA. 'Very' NO es 'beri', es con los labios viblando. Practica: very, voter, vine, vet.", contrast:"berry /b/ vs very /v/ — ¡practícalas juntas!"
    },
    {
      id:"c_s", ipa:"/s/", name:"s", pair:"c_z",
      es:"La 's' normal, igual que en español. Sin vibración.",
      words:[{w:"see",ipa:"/siː/"},{w:"sun",ipa:"/sʌn/"},{w:"bus",ipa:"/bʌs/"},{w:"miss",ipa:"/mɪs/"},{w:"stop",ipa:"/stɑːp/"},{w:"city",ipa:"/ˈsɪti/"},{w:"nice",ipa:"/naɪs/"},{w:"ice",ipa:"/aɪs/"},{w:"place",ipa:"/pleɪs/"},{w:"face",ipa:"/feɪs/"}],
      tip:"Igual que en español. 'Bus' termina en /s/ fuerte.", contrast:"bus /s/ vs busy /z/"
    },
    {
      id:"c_z", ipa:"/z/", name:"z (voiced s)", pair:"c_s",
      es:"La 's' vibrada, como la 'z' de 'zapato'. En inglés es la 's' de 'busy', 'is'.",
      words:[{w:"busy",ipa:"/ˈbɪzi/"},{w:"is",ipa:"/ɪz/"},{w:"was",ipa:"/wʌz/"},{w:"these",ipa:"/ðiːz/"},{w:"music",ipa:"/ˈmjuːzɪk/"},{w:"easy",ipa:"/ˈiːzi/"},{w:"lose",ipa:"/luːz/"},{w:"nose",ipa:"/noʊz/"},{w:"zero",ipa:"/ˈzɪroʊ/"},{w:"close",ipa:"/kloʊz/"}],
      tip:"La 's' entre vocales suele sonar /z/. 'Is' suena como 'iz'.", contrast:"bus /s/ vs busy /z/"
    },
    {
      id:"c_ng", ipa:"/ŋ/", name:"ng", pair:"c_n",
      es:"La 'n' de 'pan' pero con la parte trasera de la lengua. Como en 'sing'. NO es 'n'+'g'.",
      words:[{w:"sing",ipa:"/sɪŋ/"},{w:"ring",ipa:"/rɪŋ/"},{w:"song",ipa:"/sɔːŋ/"},{w:"long",ipa:"/lɔːŋ/"},{w:"thing",ipa:"/θɪŋ/"},{w:"strong",ipa:"/strɔːŋ/"},{w:"king",ipa:"/kɪŋ/"},{w:"morning",ipa:"/ˈmɔːrnɪŋ/"},{w:"working",ipa:"/ˈwɜːrkɪŋ/"},{w:"bank",ipa:"/bæŋk/"}],
      tip:"NO digas 'sing-g'. Es un solo sonido nasal: la lengua atrás toca el paladar suave.", contrast:"sing /ŋ/ (un sonido) vs sin /n/ vs sing-g (error)"
    },
    {
      id:"c_n", ipa:"/n/", name:"n", pair:"c_ng",
      es:"La 'n' de 'nariz'. Casi igual que en español.",
      words:[{w:"no",ipa:"/noʊ/"},{w:"sun",ipa:"/sʌn/"},{w:"know",ipa:"/noʊ/"},{w:"number",ipa:"/ˈnʌmbər/"},{w:"never",ipa:"/ˈnevər/"},{w:"phone",ipa:"/foʊn/"},{w:"snow",ipa:"/snoʊ/"},{w:"online",ipa:"/ˌɑːnˈlaɪn/"},{w:"banana",ipa:"/bəˈnænə/"},{w:"nice",ipa:"/naɪs/"}],
      tip:"Igual que en español. Cuidado: 'know' la 'k' es muda.", contrast:"no /n/ vs know /n/ (k muda)"
    },
    {
      id:"c_m", ipa:"/m/", name:"m", pair:"c_n",
      es:"La 'm' de 'mesa'. Los labios cerrados, igual que en español.",
      words:[{w:"man",ipa:"/mæn/"},{w:"swim",ipa:"/swɪm/"},{w:"time",ipa:"/taɪm/"},{w:"home",ipa:"/hoʊm/"},{w:"music",ipa:"/ˈmjuːzɪk/"},{w:"remember",ipa:"/rɪˈmembər/"},{w:"some",ipa:"/sʌm/"},{w:"climb",ipa:"/klaɪm/"},{w:"team",ipa:"/tiːm/"},{w:"number",ipa:"/ˈnʌmbər/"}],
      tip:"Igual que en español. 'Climb' tiene la 'b' muda.", contrast:"some /m/ vs sum /m/ (mismo sonido)"
    },
    {
      id:"c_h", ipa:"/h/", name:"h", pair:"c_th_voiced",
      es:"La 'h' de 'hola', aspirada. Como la 'j' española pero más suave.",
      words:[{w:"hat",ipa:"/hæt/"},{w:"happy",ipa:"/ˈhæpi/"},{w:"house",ipa:"/haʊs/"},{w:"who",ipa:"/huː/"},{w:"hold",ipa:"/hoʊld/"},{w:"behind",ipa:"/bɪˈhaɪnd/"},{w:"perhaps",ipa:"/pərˈhæps/"},{w:"ahead",ipa:"/əˈhed/"},{w:"hard",ipa:"/hɑːrd/"},{w:"heart",ipa:"/hɑːrt/"}],
      tip:"Más suave que la 'j' española. Cuidado: 'hour' y 'honest' tienen la 'h' MUDA.", contrast:"hat /h/ aspirada vs hour /h/ muda"
    },
    {
      id:"c_w", ipa:"/w/", name:"w", pair:"c_r",
      es:"La 'w' de 'weso'. Los labios redondeados, como para decir 'u'.",
      words:[{w:"we",ipa:"/wiː/"},{w:"went",ipa:"/went/"},{w:"west",ipa:"/west/"},{w:"wind",ipa:"/wɪnd/"},{w:"weak",ipa:"/wiːk/"},{w:"water",ipa:"/ˈwɔːtər/"},{w:"window",ipa:"/ˈwɪndoʊ/"},{w:"question",ipa:"/ˈkwestʃən/"},{w:"one",ipa:"/wʌn/"},{w:"world",ipa:"/wɜːrld/"}],
      tip:"Labios en 'u' pequeña. Cuidado: en 'write', 'know' la 'w' es MUDA.", contrast:"west /w/ vs vest /v/"
    },
    {
      id:"c_r", ipa:"/r/", name:"English R", pair:"c_l_light",
      es:"La 'r' americana NO vibra. La lengua se curva hacia arriba SIN tocar el paladar.",
      words:[{w:"red",ipa:"/red/"},{w:"right",ipa:"/raɪt/"},{w:"run",ipa:"/rʌn/"},{w:"around",ipa:"/əˈraʊnd/"},{w:"very",ipa:"/ˈveri/"},{w:"car",ipa:"/kɑːr/"},{w:"water",ipa:"/ˈwɔːtər/"},{w:"wrong",ipa:"/rɔːŋ/"},{w:"write",ipa:"/raɪt/"},{w:"ready",ipa:"/ˈredi/"}],
      tip:"Los hispanohablantes tienden a vibrar. La lengua NO toca nada. Es más bien un sonido de 'w' suave.", contrast:"right /r/ vs light /l/ vs Spanish r (vibrada)"
    },
    {
      id:"c_l_light", ipa:"/l/", name:"light L", pair:"c_l_dark",
      es:"La 'l' clara, al principio de sílaba. La lengua toca el paladar detrás de los dientes.",
      words:[{w:"light",ipa:"/laɪt/"},{w:"love",ipa:"/lʌv/"},{w:"like",ipa:"/laɪk/"},{w:"let",ipa:"/let/"},{w:"list",ipa:"/lɪst/"},{w:"long",ipa:"/lɔːŋ/"},{w:"life",ipa:"/laɪf/"},{w:"local",ipa:"/ˈloʊkl̩/"},{w:"little",ipa:"/ˈlɪtl̩/"},{w:"learn",ipa:"/lɜːrn/"}],
      tip:"La punta de la lengua toca justo detrás de los dientes superiores. Clara y limpia.", contrast:"light /l/ clara vs milk /ɫ/ oscura"
    },
    {
      id:"c_l_dark", ipa:"/ɫ/", name:"dark L", pair:"c_l_light",
      es:"La 'l' oscura, al final de sílaba. La parte trasera de la lengua se eleva, sonando a 'u' o 'o'.",
      words:[{w:"milk",ipa:"/mɪɫk/"},{w:"ball",ipa:"/bɔːl/"},{w:"people",ipa:"/ˈpiːpl̩/"},{w:"little",ipa:"/ˈlɪtl̩/"},{w:"apple",ipa:"/ˈæpl̩/"},{w:"full",ipa:"/fʊl/"},{w:"call",ipa:"/kɔːl/"},{w:"feel",ipa:"/fiːl/"},{w:"girl",ipa:"/ɡɜːrl/"},{w:"world",ipa:"/wɜːrld/"}],
      tip:"Al final, la 'l' suena casi como 'ol' o 'ul'. 'Milk' suena como 'miuk'.", contrast:"light /l/ clara vs milk /ɫ/ oscura (suena a 'u')"
    },
    {
      id:"c_y", ipa:"/j/", name:"y (consonant)", pair:"v_ju",
      es:"La 'y' al principio de palabra suena como la 'y' de 'yo'.",
      words:[{w:"yes",ipa:"/jes/"},{w:"you",ipa:"/juː/"},{w:"year",ipa:"/jɪr/"},{w:"young",ipa:"/jʌŋ/"},{w:"yellow",ipa:"/ˈjeloʊ/"},{w:"yesterday",ipa:"/ˈjestərdeɪ/"},{w:"beyond",ipa:"/bɪˈjɑːnd/"},{w:"use",ipa:"/juːs/"},{w:"university",ipa:"/ˌjuːnɪˈvɜːrsəti/"},{w:"value",ipa:"/ˈvæljuː/"}],
      tip:"'You' suena como 'yu'. Es la misma 'y' del español. Cuidado: 'new' es /nuː/ sin y en americano.", contrast:"yes /j/ (consonante) vs my /aɪ/ (diptongo, vocal)"
    },
    {
      id:"c_x", ipa:"/ks/", name:"x", pair:"c_k",
      es:"La 'x' suena /ks/, como en 'texto'. Pero en posición inicial a veces /ɡz/ (exam).",
      words:[{w:"box",ipa:"/bɑːks/"},{w:"six",ipa:"/sɪks/"},{w:"next",ipa:"/nekst/"},{w:"text",ipa:"/tekst/"},{w:"exam",ipa:"/ɪɡˈzæm/"},{w:"exact",ipa:"/ɪɡˈzækt/"},{w:"extra",ipa:"/ˈekstrə/"},{w:"mix",ipa:"/mɪks/"},{w:"fix",ipa:"/fɪks/"},{w:"tax",ipa:"/tæks/"}],
      tip:"'Box' = boks. 'Exam' = ɪɡ-zam (la x suena /ɡz/ entre vocales).", contrast:"box /ks/ vs exam /ɡz/"
    },
    {
      id:"c_glottal", ipa:"/ʔ/", name:"glottal stop (American)", pair:"c_t",
      es:"Cierre repentino de la garganta. Muy común en americano antes de 'n' o al final: 'button', 'kitten'.",
      words:[{w:"button",ipa:"/ˈbʌʔn̩/"},{w:"kitten",ipa:"/ˈkɪʔn̩/"},{w:"mountain",ipa:"/ˈmaʊnʔn̩/"},{w:"cotton",ipa:"/ˈkɑːʔn̩/"},{w:"written",ipa:"/ˈrɪʔn̩/"},{w:"certain",ipa:"/ˈsɜːrʔn̩/"},{w:"city",ipa:"/ˈsɪʔi/"},{w:"curtain",ipa:"/ˈkɜːrʔn̩/"}],
      tip:"Los americanos frecuentemente glotalizan la 't' antes de 'n': 'button' = BUH-un. Es natural, no un error.", contrast:"button /bʌtn̩/ con glotal vs /bʌtən/ con t fuerte"
    }
  ],
  minimalPairs: [
    { id:"mp1", a:"ship", b:"sheep", focus:"/ɪ/ vs /iː/", es:"ship=barco, sheep=cordero. 'i' corta vs larga.", tip:"'ship' corta y relajada, 'sheep' larga y tensa (sonrisa)." },
    { id:"mp2", a:"full", b:"fool", focus:"/ʊ/ vs /uː/", es:"full=lleno, fool=tonto. 'u' corta vs 'u' larga.", tip:"'full' relajada, 'fool' tensa con labios en 'u' firme." },
    { id:"mp3", a:"look", b:"lock", focus:"/ʊ/ vs /ɑː/", es:"look=mirar, lock=cerradura.", tip:"'look' boca media, 'lock' boca abierta como en 'father'." },
    { id:"mp4", a:"bad", b:"bed", focus:"/æ/ vs /ɛ/", es:"bad=malo, bed=cama.", tip:"'bad' boca MUY abierta, 'bed' más cerrada (e de 'pero')." },
    { id:"mp5", a:"pan", b:"pen", focus:"/æ/ vs /ɛ/", es:"pan=pan, pen=bolígrafo.", tip:"Misma diferencia: 'a' abierta americana vs 'e'." },
    { id:"mp6", a:"think", b:"sink", focus:"/θ/ vs /s/", es:"think=pensar, sink=hundir.", tip:"'think' lengua FUERA entre dientes. 'sink' lengua dentro." },
    { id:"mp7", a:"think", b:"tink", focus:"/θ/ vs /t/", es:"think vs (error común) tink.", tip:"Muchos dicen 'tink' o 'sink'. El correcto es con lengua entre dientes." },
    { id:"mp8", a:"three", b:"tree", focus:"/θ/ vs /t/", es:"three=tres, tree=árbol.", tip:"'three' con th entre dientes. 'tree' con t normal." },
    { id:"mp9", a:"right", b:"light", focus:"/r/ vs /l/", es:"right=bien/derecho, light=ligero/luz.", tip:"'right' lengua curvada sin tocar. 'light' lengua toca el paladar." },
    { id:"mp10", a:"berry", b:"very", focus:"/b/ vs /v/", es:"berry=fresa, very=muy. LA trampa del hispanohablante.", tip:"'berry' labios sin vibrar. 'very' labios VIBRANDO. Practícalas juntas." },
    { id:"mp11", a:"food", b:"foot", focus:"/uː/ vs /ʊ/", es:"food=comida, foot=pie.", tip:"'food' tensa, 'foot' relajada." },
    { id:"mp12", a:"cat", b:"cut", focus:"/æ/ vs /ʌ/", es:"cat=gato, cut=cortar.", tip:"'cat' boca abierta, 'cut' como 'a' de 'casa' relajada." },
    { id:"mp13", a:"bat", b:"but", focus:"/æ/ vs /ʌ/", es:"bat=murciélago, but=pero.", tip:"'a' abierta americana vs la vocal 'a/o' relajada." },
    { id:"mp14", a:"live", b:"leave", focus:"/ɪ/ vs /iː/", es:"live=vivir, leave=dejar/irse.", tip:"Otro par i corta vs i larga." },
    { id:"mp15", a:"sing", b:"sink", focus:"/ŋ/ vs /k/", es:"sing=cantar, sink=hundir.", tip:"'sing' nasal con lengua atrás, NO 'sing-g'. 'sink' con k fuerte." },
    { id:"mp16", a:"thin", b:"tin", focus:"/θ/ vs /t/", es:"thin=delgado, tin=lata.", tip:"Otro th vs t. Lengua entre dientes vs no." },
    { id:"mp17", a:"price", b:"prize", focus:"/s/ vs /z/", es:"price=precio, prize=premio.", tip:"'price' final s sin voz. 'prize' final z con la garganta vibrando." },
    { id:"mp18", a:"bear", b:"beer", focus:"/ɛr/ vs /ɪr/", es:"bear=oso/soportar, beer=cerveza.", tip:"'bear' vocal más abierta, 'beer' más cerrada." },
    { id:"mp19", a:"pool", b:"pull", focus:"/uː/ vs /ʊ/", es:"pool=piscina, pull=tirar.", tip:"Otro par u larga vs corta." },
    { id:"mp20", a:"mat", b:"met", focus:"/æ/ vs /ɛ/", es:"mat=alfombra, met=encontró.", tip:"A vs E, boca abierta vs media." },
    { id:"mp21", a:"time", b:"team", focus:"/aɪ/ vs /iː/", es:"time=tiempo/tiempo, team=equipo.", tip:"'time' diptongo ai, 'team' i larga." },
    { id:"mp22", a:"how", b:"who", focus:"/aʊ/ vs /uː/", es:"how=cómo, who=quién.", tip:"'how' diptongo au, 'who' u larga." },
    { id:"mp23", a:"vet", b:"wet", focus:"/v/ vs /w/", es:"vet=veterinario, wet=mojado.", tip:"'vet' labios vibran, 'w' labios redondeados sin vibrar." },
    { id:"mp24", a:"fan", b:"van", focus:"/f/ vs /v/", es:"fan=ventilador/aficionado, van=furgoneta.", tip:"'fan' solo aire, 'van' aire + vibración de labios." },
    { id:"mp25", a:"bat", b:"bad", focus:"/t/ vs /d/", es:"bat=murciélago, bad=malo.", tip:"'t' sin voz, 'd' con voz (garganta vibra)." },
    { id:"mp26", a:"choke", b:"joke", focus:"/tʃ/ vs /dʒ/", es:"choke=ahogar, joke=broma.", tip:"La 'ch' suena /tʃ/; la 'j' americana es /dʒ/ sonora." },
    { id:"mp27", a:"think", b:"fin", focus:"/θ/ vs /f/", es:"think=pensar, fin=final.", tip:"La 'th' pone la lengua entre los dientes; la 'f' muerde el labio inferior." },
    { id:"mp28", a:"then", b:"den", focus:"/ð/ vs /d/", es:"then=luego, den=madriguera.", tip:"Then lleva la 'th' vibrada (con voz); den es una 'd' normal." },
    { id:"mp29", a:"sip", b:"ship", focus:"/s/ vs /ʃ/", es:"sip=sorbo, ship=barco.", tip:"Ship lleva la 'sh' de 'show'; sip solo la 's' apretada." },
    { id:"mp30", a:"sin", b:"sing", focus:"/n/ vs /ŋ/", es:"sin=pecado, sing=cantar.", tip:"Sing termina en /ŋ/, la 'ng' que suena en la garganta y sale por la nariz." },
    { id:"mp31", a:"met", b:"net", focus:"/m/ vs /n/", es:"met=se encontró (meet), net=red.", tip:"Met cierra los labios (mmm); net suena por la nariz con la lengua arriba." }
  ],
  oddGroups: [
    { id:"og1", focus:"/ʌ/ (short U)", words:["but","cup","sun","book"], odd:3, explain:"book tiene /ʊ/, los otros tienen /ʌ/ (suena a 'a' de casa)." },
    { id:"og2", focus:"/ɪ/ vs /iː/", words:["ship","sit","sheep","big"], odd:2, explain:"sheep tiene /iː/ larga, los otros /ɪ/ corta." },
    { id:"og3", focus:"/æ/ vs /ɛ/", words:["cat","bed","bad","hand"], odd:1, explain:"bed tiene /ɛ/ (e de pero), los otros /æ/ (a abierta)." },
    { id:"og4", focus:"/ʊ/ vs /uː/", words:["food","book","moon","school"], odd:1, explain:"book tiene /ʊ/ corta, los otros /uː/ larga." },
    { id:"og5", focus:"/θ/ vs /t/ or /s/", words:["think","three","tree","thank"], odd:2, explain:"tree tiene /tr/, los otros tienen /θ/ (th entre dientes)." },
    { id:"og6", focus:"/ə/ schwa vs full vowel", words:["about","banana","sofa","cake"], odd:3, explain:"cake tiene diptongo /eɪ/, los otros usan schwa /ə/." },
    { id:"og7", focus:"/r/ vs /l/", words:["right","red","light","run"], odd:2, explain:"light tiene /l/, los otros /r/." },
    { id:"og8", focus:"/oʊ/ vs /uː/", words:["go","home","blue","snow"], odd:2, explain:"blue tiene /uː/, los otros /oʊ/ (diptongo)." },
    { id:"og9", focus:"/æ/ vs /ɑːr/", words:["cat","car","bad","hand"], odd:1, explain:"car tiene /ɑːr/ (a larga con r), los otros /æ/." },
    { id:"og10", focus:"/aɪ/ vs /iː/", words:["sheep","time","tree","meet"], odd:1, explain:"time tiene /aɪ/ (diptongo), los otros /iː/." },
    { id:"og11", focus:"/b/ vs /v/", words:["berry","bat","big","van"], odd:3, explain:"van tiene /v/ (labios vibran sin sonar); los otros tienen /b/." },
    { id:"og12", focus:"/ɔɪ/ vs /oʊ/", words:["boy","go","oil","home"], odd:0, explain:"boy tiene /ɔɪ/, los otros /oʊ/." },
    { id:"og13", focus:"/tʃ/ vs /dʒ/", words:["joke","chat","check","chip"], odd:0, explain:"joke tiene /dʒ/ sonora; los otros tres tienen /tʃ/ (ch)." },
    { id:"og14", focus:"/θ/ vs /f/", words:["think","thank","thought","fin"], odd:3, explain:"fin tiene /f/ (muerde el labio); los otros tienen th entre dientes." },
    { id:"og15", focus:"/n/ vs /ŋ/", words:["sin","sun","run","sing"], odd:3, explain:"sing termina en /ŋ/ (nariz y garganta); los otros tres terminan en /n/." },
    { id:"og16", focus:"/s/ vs /ʃ/", words:["sip","soap","sink","ship"], odd:3, explain:"ship tiene /ʃ/ (como la 'sh' de 'show'); los otros llevan /s/." }
  ],
  vowelMap: [],
  letterRules: [
    { id:"lr_c_hard", letter:"c", sound:"/k/", when:"before a, o, u or consonant", examples:["cat","cup","cold","school"], es:"La 'c' suena 'k' (igual que en español 'casa')", trap:"city, center, cycle NO — eso es otra regla ↓" },
    { id:"lr_c_soft", letter:"c", sound:"/s/", when:"before e, i, y", examples:["city","center","circle","cycle","nice","cell"], es:"La 'c' suena 's' (como en español 'cielo')", trap:"Los hispanohablantes a veces la dicen 'k': 'city' NO es 'kiti', es 'siti'." },
    { id:"lr_g_hard", letter:"g", sound:"/ɡ/", when:"before a, o, u or consonant", examples:["go","game","good","big","get"], es:"La 'g' suena 'g' fuerte (como 'gato')", trap:"gentle NO — eso es suave ↓" },
    { id:"lr_g_soft", letter:"g", sound:"/dʒ/", when:"before e, i, y (sometimes)", examples:["gentle","giant","gem","gym","page","stage"], es:"La 'g' suena 'y' (como la 'y' de 'yo')", trap:"Page no es 'pag', es 'peydj'. Stage no es 'estag', es 'esteydj'." },
    { id:"lr_e_mute", letter:"e", sound:"silent + lengthens vowel", when:"at end of word after consonant", examples:["make","time","hope","cute","note","five"], es:"La 'e' final muda hace larga la vocal anterior", trap:"'make' no es 'mak', es 'meik'. La 'e' no se pronuncia pero cambia todo." },
    { id:"lr_ee", letter:"ee/ea", sound:"/iː/", when:"in middle of word", examples:["see","tea","meat","read","beat","sea"], es:"'ee' y 'ea' casi siempre suenan 'i' larga", trap:"'read' (presente) = /riːd/, 'read' (pasado) = /red/. Contexto decide." },
    { id:"lr_oo_two", letter:"oo", sound:"two sounds", when:"context-dependent", examples_long:["food","moon","school","too"], examples_short:["book","look","good","foot"], es:"'oo' puede ser /uː/ larga o /ʊ/ corta — no hay regla fija.", trap:"No hay regla fija. 'Food' = /uː/, 'book' = /ʊ/. Hay que memorizar." },
    { id:"lr_igh", letter:"igh", sound:"/aɪ/", when:"in middle of word", examples:["night","light","right","high","fight","flight"], es:"'igh' suena 'ai' (como 'fly')", trap:"La 'gh' es muda. 'Night' = nait, no 'nig-guet'." },
    { id:"lr_tion", letter:"tion", sound:"/ʃən/", when:"at end of word", examples:["nation","action","question","station","motion"], es:"'tion' suena 'shun'", trap:"'Action' = 'æk-shun'. La 't' desaparece." },
    { id:"lr_sure", letter:"sure", sound:"/ʒər/", when:"at end (after vowel)", examples:["measure","pleasure","treasure","pressure"], es:"'sure' suena 'zhur' (con z suave)", trap:"'Measure' no es 'mes-yur', es 'me-zhur'." },
    { id:"lr_wr", letter:"wr", sound:"/r/", when:"at start of word", examples:["write","wrong","wrap","wrist","wrote"], es:"La 'w' es muda antes de 'r'", trap:"'Write' suena igual que 'right'. La w no se pronuncia." },
    { id:"lr_kn", letter:"kn", sound:"/n/", when:"at start of word", examples:["know","knife","knee","knock","knot"], es:"La 'k' es muda antes de 'n'", trap:"'Know' suena igual que 'no'. La k no se pronuncia." },
    { id:"lr_mb", letter:"mb", sound:"/m/ (b silent)", when:"at end of word", examples:["lamb","climb","comb","thumb","bomb","tomb"], es:"La 'b' final es muda después de 'm'", trap:"'Lamb' suena 'lam'. 'Climb' suena 'klaim'. La b no se pronuncia." },
    { id:"lr_a_e", letter:"a_e", sound:"/eɪ/", when:"split digraph (silent e)", examples:["make","take","name","game","late","case"], es:"'a' + consonante + 'e' muda = 'ei'", trap:"'Make' no es 'mak', es 'meik'. Igual que 'cake' = 'keik'." },
    { id:"lr_i_e", letter:"i_e", sound:"/aɪ/", when:"split digraph (silent e)", examples:["time","like","five","nice","line","white"], es:"'i' + consonante + 'e' muda = 'ai'", trap:"'Time' no es 'tim', es 'taim'. Igual que 'bike' = 'baik'." },
    { id:"lr_o_e", letter:"o_e", sound:"/oʊ/", when:"split digraph (silent e)", examples:["home","note","hope","close","rose","bone"], es:"'o' + consonante + 'e' muda = 'ou'", trap:"'Home' no es 'hom', es 'houm'. Igual que 'note' = 'nout'." },
    { id:"lr_u_e", letter:"u_e", sound:"/juː/ or /uː/", when:"split digraph (silent e)", examples_cute:["cute","use","huge","mule","mute"], examples_blue:["rude","flute","rule","june"], es:"'u' + consonante + 'e' muda: /juː/ o /uː/ según la palabra.", trap:"Depende de la palabra: 'cute' = 'kiut', 'flute' = 'flut'." },
    { id:"lr_ed", letter:"-ed", sound:"three sounds", when:"past tense ending", examples_t:["worked","stopped","helped"], examples_d:["played","called","saved"], examples_id:["started","wanted","needed"], es:"'-ed' suena /t/, /d/ o /ɪd/ según el sonido que va justo antes.", trap:"Solo se pronuncia /ɪd/ después de t o d. 'Walked' = walkt, no 'walked'." },
    { id:"lr_ai_ay", letter:"ai/ay", sound:"/eɪ/", when:"in middle or end", examples:["rain","day","say","play","paint","stay"], es:"'ai' y 'ay' suenan 'ei'", trap:"Igual que 'face'. 'Day' = 'dei'." },
    { id:"lr_ou_ow", letter:"ou/ow", sound:"two sounds", when:"context-dependent", examples_au:["house","about","out","how","now"], examples_ow:["snow","know","show","flow","own"], es:"'ou'/'ow' tiene dos sonidos: /aʊ/ o /oʊ/ — hay que memorizar cuándo va cada uno.", trap:"'House' lleva 'ou' y suena jaus; 'snow' lleva 'ow' y suena snou." },
    { id:"lr_ough", letter:"ough", sound:"four sounds", when:"context-dependent", examples:["thought","through","tough","though"], es:"'ough' tiene 4 sonidos distintos: /ɔː/, /uː/, /ʌf/ y /oʊ/ — hay que memorizarlos.", trap:"'Thought' es monosílaba: la 'ough' ES la vocal de la palabra (/θɔːt/), suena a 'aw' — nunca a 'ou'. La 'th' es /θ/, la de soplo (como en think), no 's' ni 't'." }
  ]
};

// Build vowelMap from vowels array (same data, different shape for game compatibility)
window.PRON.vowelMap = window.PRON.vowels.map(v => ({
  eng: v.ipa,
  spanish: v.es.split(".")[0],
  example: v.words.slice(0, 5).map(x => x.w).join(", "),
  warning: v.tip
}));
