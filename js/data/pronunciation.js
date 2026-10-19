// Pronunciation data — English sounds vs Spanish, with word examples.
// Every sound: id, type (vowel/consonant/digraph), ipa, name, es (Spanish approximation),
// words (examples), tip (the trap for Spanish speakers), pair (contrast sound id)
window.PRON = {
  vowels: [
    {
      id:"v_uh", ipa:"/ʌ/", name:"short U (STRUT)", pair:"v_uu",
      es:"Suena como la 'o' de 'pero' o la 'a' de 'casa' (corta y relajada). NO es la 'u' española.",
      words:["but","cup","sun","love","money","jump","enough"],
      tip:"Los hispanohablantes la confunden con /uː/ (blue). Recuerda: 'but' NO suena 'but' con u española, suena más cerca de 'bot' corta.",
      contrast:"blue /uː/ vs but /ʌ/"
    },
    {
      id:"v_uu", ipa:"/uː/", name:"long U (GOOSE)", pair:"v_uh",
      es:"La 'u' larga de 'luna', pero más tensa y con los labios muy redondeados.",
      words:["blue","food","moon","true","group","school","move"],
      tip:"Más tensa que la 'u' española. Los labios forman un círculo pequeño y firme.",
      contrast:"but /ʌ/ vs blue /uː/"
    },
    {
      id:"v_oo", ipa:"/ʊ/", name:"FOOT vowel", pair:"v_uu",
      es:"Una 'u' corta y relajada, entre la 'u' y la 'o' del español. Como 'book'.",
      words:["book","put","good","full","look","woman","could"],
      tip:"Más corta y relajada que /uː/. 'Book' NO es 'buk' fuerte, es suave.",
      contrast:"food /uː/ vs book /ʊ/"
    },
    {
      id:"v_ee", ipa:"/iː/", name:"long E (FLEECE)", pair:"v_i",
      es:"La 'i' larga de 'mí', tensa, con la boca sonriente.",
      words:["sheep","see","tree","meet","believe","people","machine"],
      tip:"Tensa y larga. Los hispanohablantes la alargan bien, pero cuidado con no confundirla con /ɪ/.",
      contrast:"ship /ɪ/ vs sheep /iː/"
    },
    {
      id:"v_i", ipa:"/ɪ/", name:"short I (KIT)", pair:"v_ee",
      es:"Una 'i' corta, relajada, casi entre 'i' y 'e'. Como el sonido de 'y' en 'yes' pero más cerrada.",
      words:["ship","sit","big","live","women","busy","gym"],
      tip:"Más relajada y abierta que la 'i' española. NO es tan tensa como /iː/.",
      contrast:"sheep /iː/ vs ship /ɪ/"
    },
    {
      id:"v_ae", ipa:"/æ/", name:"TRAP vowel (ASH)", pair:"v_ah",
      es:"Una 'a' muy abierta, entre la 'a' de 'casa' y la 'e' de 'pero'. La boca muy abierta.",
      words:["cat","bad","man","hand","happy","bank","apple"],
      tip:"Es LA vocal más americana. Más abierta que la 'a' española. Practícala mucho: 'cat' no es 'ket', es con la boca bien abierta.",
      contrast:"cat /æ/ vs car /ɑː/"
    },
    {
      id:"v_ah", ipa:"/ɑː/", name:"PALM vowel (father)", pair:"v_ae",
      es:"La 'a' larga de 'padre', con la boca abierta y relajada. Como la 'a' de 'casa' pero más larga.",
      words:["car","father","start","bath","park","calm","spa"],
      tip:"Más larga que la 'a' española. En inglés americano 'car' tiene esta 'a' larga.",
      contrast:"cat /æ/ vs car /ɑː/"
    },
    {
      id:"v_e", ipa:"/ɛ/", name:"DRESS vowel", pair:"v_ae",
      es:"La 'e' de 'pero' o 'mesa'. Casi igual que en español, pero un poco más abierta.",
      words:["bed","red","best","get","many","said","friend"],
      tip:"Casi igual que en español. 'Bed' suena como 'bed' con e de 'pero'.",
      contrast:"bad /æ/ vs bed /ɛ/"
    },
    {
      id:"v_er", ipa:"/ɜːr/", name:"NURSE vowel", pair:"v_ah",
      es:"Una 'e' o 'i' central, con la 'r' inglesa. Como 'perro' sin vibrar la r, alargando la 'e'.",
      words:["bird","girl","work","nurse","her","word","first"],
      tip:"La 'r' al final o en medio cambia la vocal: 'bird' no es 'berd', es un sonido único central.",
      contrast:"bed /ɛ/ vs bird /ɜːr/"
    },
    {
      id:"v_ar", ipa:"/ɑːr/", name:"START vowel + r", pair:"v_er",
      es:"La 'a' larga con 'r' americana. Como 'car' pero con la r suave al final.",
      words:["car","start","hard","arm","far","party","answer"],
      tip:"La 'r' americana no vibra: se hace con la lengua sin tocar el paladar.",
      contrast:"cat /æ/ vs car /ɑːr/"
    },
    {
      id:"v_or", ipa:"/ɔːr/", name:"NORTH vowel + r", pair:"v_ar",
      es:"Una 'o' larga con 'r'. Como 'por' pero con la vocal más cerrada y la r suave.",
      words:["for","more","door","four","north","horse","warm"],
      tip:"'Four' suena como 'for' pero con la 'o' de 'todo'. La r es la inglesa (no vibra).",
      contrast:"for /ɔːr/ vs far /ɑːr/"
    },
    {
      id:"v_ow", ipa:"/oʊ/", name:"GOAT vowel (American)", pair:"v_oo",
      es:"El diptongo de 'no' en español, pero más largo. Empieza en 'o' y termina en 'u' suave.",
      words:["go","home","no","know","boat","snow","slow"],
      tip:"En inglés americano es un diptongo: o→u. 'No' suena como 'nou'.",
      contrast:"go /oʊ/ vs glue /uː/"
    },
    {
      id:"v_aw", ipa:"/ɔɪ/", name:"CHOICE vowel", pair:"v_ow",
      es:"El diptongo de 'oy' en 'hoy'. 'Boy', 'oil'.",
      words:["boy","oil","toy","coin","voice","join","noise"],
      tip:"Diptongo o→i. 'Boy' suena como 'boi'.",
      contrast:"go /oʊ/ vs boy /ɔɪ/"
    },
    {
      id:"v_au", ipa:"/aʊ/", name:"MOUTH vowel", pair:"v_ah",
      es:"El diptongo de 'au' en 'causa' o 'ah'+'u'. Como 'house', 'now'.",
      words:["house","now","how","out","about","down","mouth"],
      tip:"Diptongo a→u. 'How' suena como 'jau'.",
      contrast:"house /aʊ/ vs hat /æ/"
    },
    {
      id:"v_ey", ipa:"/eɪ/", name:"FACE vowel", pair:"v_e",
      es:"El diptongo de 'ei' en 'rey' o 'aye'. Como 'day', 'make'.",
      words:["day","make","face","rain","say","eight","great"],
      tip:"Diptongo e→i. 'Make' suena como 'meik'.",
      contrast:"bed /ɛ/ vs made /eɪ/"
    },
    {
      id:"v_yoo", ipa:"/juː/", name:"cute / new U", pair:"v_uu",
      es:"La 'u' larga precedida de un 'y' suave. Como 'yu' en 'yuca' pegado a la u.",
      words:["new","use","few","music","student","beauty","continue"],
      tip:"'New' suena como 'niu' (n + yu). Es /j/ + /uː/.",
      contrast:"blue /uː/ vs new /juː/"
    },
    {
      id:"v_schwa", ipa:"/ə/", name:"SCHWA (the lazy sound)", pair:"v_ah",
      es:"La vocal más común del inglés. Es una 'a' neutra, relajada, sin esfuerzo. Como la 'a' de 'pero' casi sin mover la boca.",
      words:["about","banana","sofa","computer","away","support","the"],
      tip:"Aparece en sílabas sin acento. NO es una vocal 'fuerte'. La boca casi no se mueve. Ej: 'banana' = bə-NAA-nə (la primera y última son schwa).",
      contrast:"pan /æ/ vs banana /ə/ (primera sílaba)"
    }
  ],
  consonants: [
    {
      id:"c_th_voiceless", ipa:"/θ/", name:"th (voiceless)", pair:"c_th_voiced",
      es:"La 'th' de 'think'. La lengua SALE entre los dientes, sin vibrar las cuerdas. NO existe en español.",
      words:["think","three","thank","math","path","with","month"],
      tip:"Sopla entre los dientes. Si la haces como /t/ (think→tink) o /s/ (think→sink), es error de hispanohablante.",
      contrast:"think /θ/ vs sink /s/ vs tink /t/"
    },
    {
      id:"c_th_voiced", ipa:"/ð/", name:"th (voiced)", pair:"c_th_voiceless",
      es:"La 'th' de 'this'. Igual que la anterior pero VIBRANDO las cuerdas. Tampoco existe en español.",
      words:["this","that","the","they","there","other","mother"],
      tip:"Pon los dientes en posición y haz vibrar la garganta. 'The' = ðə. Es de las más difíciles.",
      contrast:"think /θ/ (sin voz) vs this /ð/ (con voz)"
    },
    {
      id:"c_r", ipa:"/r/", name:"English R", pair:"c_l",
      es:"La 'r' americana NO vibra. La lengua se curva hacia arriba SIN tocar el paladar. Como un 'rr' suave pero sin contacto.",
      words:["red","right","run","around","very","car","water"],
      tip:"Los hispanohablantes tienden a vibrar. Practica: la lengua NO toca nada. Es más bien un sonido de 'w' suave con los labios.",
      contrast:"right /r/ vs light /l/ vs Spanish r (vibrada)"
    },
    {
      id:"c_l_light", ipa:"/l/", name:"light L", pair:"c_l_dark",
      es:"La 'l' clara, al principio de sílaba. La lengua toca el paladar detrás de los dientes de arriba.",
      words:["light","love","like","let","list","long","life"],
      tip:"La punta de la lengua toca justo detrás de los dientes superiores. Clara y limpia.",
      contrast:"light /l/ clara vs milk /ɫ/ oscura"
    },
    {
      id:"c_l_dark", ipa:"/ɫ/", name:"dark L", pair:"c_l_light",
      es:"La 'l' oscura, al final de sílaba. La parte trasera de la lengua se eleva, sonando a 'u' o 'o'.",
      words:["milk","ball","people","little","apple","full","call"],
      tip:"Al final, la 'l' suena casi como 'ol' o 'ul'. 'Milk' suena como 'miuk'. Es muy distinta a la 'l' española.",
      contrast:"light /l/ clara vs milk /ɫ/ oscura (suena a 'u')"
    },
    {
      id:"c_s_voiced", ipa:"/z/", name:"z sound (s voiced)", pair:"c_s",
      es:"La 's' vibrada, como la 'z' de 'zapato'. En inglés es la 's' de 'busy', 'is', 'was'.",
      words:["busy","is","was","these","music","easy","lose"],
      tip:"La 's' entre vocales suele sonar /z/. 'Is' suena como 'iz'.",
      contrast:"bus /s/ vs busy /z/"
    },
    {
      id:"c_s", ipa:"/s/", name:"s sound", pair:"c_s_voiced",
      es:"La 's' normal, igual que en español. Sin vibración.",
      words:["see","sun","bus","miss","stop","city","nice"],
      tip:"Igual que en español. 'Bus' termina en /s/ fuerte.",
      contrast:"bus /s/ vs busy /z/"
    },
    {
      id:"c_sh", ipa:"/ʃ/", name:"sh sound", pair:"c_ch",
      es:"Como la 'y' de 'yo' pero con los labios redondeados. O como la 'ch' de 'Chile' relajada.",
      words:["she","ship","shop","finish","English","sure","special"],
      tip:"Labios en 'u', lengua al paladar. 'Ship' suena como 'ship' pero con la 'y' fuerte del español.",
      contrast:"ship /ʃ/ vs chip /tʃ/"
    },
    {
      id:"c_ch", ipa:"/tʃ/", name:"ch sound", pair:"c_sh",
      es:"La 'ch' de 'chico' o 'percha'. Una 't' + 'sh' rápida.",
      words:["chair","check","much","teacher","child","search","watch"],
      tip:"Igual que la 'ch' española. 'Check' suena igual que 'chec'.",
      contrast:"ship /ʃ/ vs chip /tʃ/ (ch de chico)"
    },
    {
      id:"c_j", ipa:"/dʒ/", name:"j / soft g", pair:"c_ch",
      es:"La 'y' de 'yo' o 'jay'. Como la 'j' de 'juego' pero más fuerte, o la 'g' de 'gente'.",
      words:["jump","joke","gentle","giant","page","stage","bridge"],
      tip:"Es la 'y' del español pero más fuerte (con una 'd' al principio). 'Joke' suena como 'yok'.",
      contrast:"gas /ɡ/ vs gentle /dʒ/ (suena a 'y')"
    },
    {
      id:"c_g", ipa:"/ɡ/", name:"hard g", pair:"c_j",
      es:"La 'g' fuerte de 'gato' o 'go'. Sin palatalizar.",
      words:["go","get","give","good","game","big","dog"],
      tip:"La 'g' dura. NO suena a 'y' (eso es antes de e, i).",
      contrast:"go /ɡ/ vs gentle /dʒ/"
    },
    {
      id:"c_k", ipa:"/k/", name:"k / hard c", pair:"c_s",
      es:"La 'k' de 'kilo' o la 'c' de 'casa'. Sin aspirar demasiado.",
      words:["cat","cup","come","key","back","school","quick"],
      tip:"La 'c' antes de a, o, u suena /k/ como en español.",
      contrast:"cat /k/ vs city /s/"
    },
    {
      id:"c_ng", ipa:"/ŋ/", name:"ng sound", pair:"c_n",
      es:"La 'n' de 'pan' pero con la parte trasera de la lengua. Como en 'sing', 'ring'. NO es 'n'+'g'.",
      words:["sing","ring","song","long","thing","strong","king"],
      tip:"NO digas 'sing-g'. Es un solo sonido nasal: la lengua atrás toca el paladar suave. Como la 'ñ' pero más atrás.",
      contrast:"sing /ŋ/ (un sonido) vs sin /n/ vs sing-g (dos sonidos, error)"
    },
    {
      id:"c_x", ipa:"/ks/", name:"x sound", pair:"c_z",
      es:"La 'x' suena /ks/, como en español 'texto'. Pero en posición inicial a veces /ɡz/ (exam).",
      words:["box","six","next","text","exam","exact","extra"],
      tip:"'Box' = boks. 'Exam' = ɪɡ-zam (la x suena /ɡz/ entre vocales).",
      contrast:"box /ks/ vs exam /ɡz/"
    },
    {
      id:"c_wh", ipa:"/w/", name:"wh (historically /hw/)", pair:"c_w",
      es:"En inglés moderno la 'wh' suena igual que 'w'. Históricamente era 'hw' (como 'jw').",
      words:["what","where","when","why","which","white","while"],
      tip:"En inglés estándar actual suena /w/. 'What' = wot. Algunos dialectos aún hacen /hw/ (soplar un poco).",
      contrast:"what /w/ (igual que w)"
    },
    {
      id:"c_j_y", ipa:"/j/", name:"y as consonant", pair:"c_i",
      es:"La 'y' al principio de palabra suena como la 'y' de 'yo'. Es un sonido consonántico.",
      words:["yes","you","year","young","yellow","yesterday","beyond"],
      tip:"'You' suena como 'yu'. Es la misma 'y' del español.",
      contrast:"yes /j/ (consonante) vs my /aɪ/ (diptongo, vocal)"
    }
  ],
  // Letter-position rules (the "same letter, different sound" traps)
  letterRules: [
    { id:"lr_c_hard", letter:"c", sound:"/k/", when:"before a, o, u or consonant", examples:["cat","cup","cold","school"], es:"La 'c' suena 'k' (igual que en español 'casa')", trap:"city, center, cycle NO — eso es otra regla ↓" },
    { id:"lr_c_soft", letter:"c", sound:"/s/", when:"before e, i, y", examples:["city","center","circle","cycle","nice","cell"], es:"La 'c' suena 's' (como en español 'cielo')", trap:"Los hispanohablantes a veces la dicen 'k': 'city' NO es 'kiti', es 'siti'." },
    { id:"lr_g_hard", letter:"g", sound:"/ɡ/", when:"before a, o, u or consonant", examples:["go","game","good","big","get"], es:"La 'g' suena 'g' fuerte (como 'gato')", trap:"gentle NO — eso es suave ↓" },
    { id:"lr_g_soft", letter:"g", sound:"/dʒ/", when:"before e, i, y (sometimes)", examples:["gentle","giant","gem","gym","page","stage"], es:"La 'g' suena 'y' (como la 'y' de 'yo')", trap:"Page no es 'pag', es 'peydj'. Stage no es 'estag', es 'esteydj'." },
    { id:"lr_e_mute", letter:"e", sound:"silent + lengthens vowel", when:"at end of word after consonant", examples:["make","time","hope","cute","note","five"], es:"La 'e' final muda hace larga la vocal anterior", trap:"'make' no es 'mak', es 'meik'. La 'e' no se pronuncia pero cambia todo." },
    { id:"lr_ee", letter:"ee/ea", sound:"/iː/", when:"in middle of word", examples:["see","tea","meat","read","beat","sea"], es:"'ee' y 'ea' casi siempre suenan 'i' larga", trap:"'read' (presente) = /riːd/, 'read' (pasado) = /red/. Contexto decide." },
    { id:"lr_oo_two", letter:"oo", sound:"two sounds", when:"context-dependent", examples_long:["food","moon","school","too"], examples_short:["book","look","good","foot"], es:"'oo' puede ser /uː/ larga (food) o /ʊ/ corta (book)", trap:"No hay regla fija. 'Food' = /uː/, 'book' = /ʊ/. Hay que memorizar." },
    { id:"lr_igh", letter:"igh", sound:"/aɪ/", when:"in middle of word", examples:["night","light","right","high","fight","eight"], es:"'igh' suena 'ai' (como 'fly')", trap:"La 'gh' es muda. 'Night' = nait, no 'nig-guet'." },
    { id:"lr_tion", letter:"tion", sound:"/ʃən/", when:"at end of word", examples:["nation","action","question","station","motion"], es:"'tion' suena 'shun'", trap:"'Action' = 'æk-shun'. La 't' desaparece." },
    { id:"lr_sure", letter:"sure", sound:"/ʒər/", when:"at end (after vowel)", examples:["measure","pleasure","treasure","vision"], es:"'sure' suena 'zhur' (con z suave)", trap:"'Measure' no es 'mes-yur', es 'me-zhur'." },
    { id:"lr_wr", letter:"wr", sound:"/r/", when:"at start of word", examples:["write","wrong","wrap","wrist","answer"], es:"La 'w' es muda antes de 'r'", trap:"'Write' suena igual que 'right'. La w no se pronuncia." },
    { id:"lr_kn", letter:"kn", sound:"/n/", when:"at start of word", examples:["know","knife","knee","knock","knot"], es:"La 'k' es muda antes de 'n'", trap:"'Know' suena igual que 'no'. La k no se pronuncia." },
    { id:"lr_mb", letter:"mb", sound:"/m/ (b silent)", when:"at end of word", examples:["lamb","climb","comb","thumb","bomb","tomb"], es:"La 'b' final es muda después de 'm'", trap:"'Lamb' suena 'lam'. 'Climb' suena 'klaim'. La b no se pronuncia." },
    { id:"lr_a_e", letter:"a_e", sound:"/eɪ/", when:"split digraph (silent e)", examples:["make","take","name","game","late","case"], es:"'a' + consonante + 'e' muda = 'ei'", trap:"'Make' no es 'mak', es 'meik'. Igual que 'cake' = 'keik'." },
    { id:"lr_i_e", letter:"i_e", sound:"/aɪ/", when:"split digraph (silent e)", examples:["time","like","five","nice","line","white"], es:"'i' + consonante + 'e' muda = 'ai'", trap:"'Time' no es 'tim', es 'taim'. Igual que 'bike' = 'baik'." },
    { id:"lr_o_e", letter:"o_e", sound:"/oʊ/", when:"split digraph (silent e)", examples:["home","note","hope","close","rose","bone"], es:"'o' + consonante + 'e' muda = 'ou'", trap:"'Home' no es 'hom', es 'houm'. Igual que 'note' = 'nout'." },
    { id:"lr_u_e", letter:"u_e", sound:"/juː/ or /uː/", when:"split digraph (silent e)", examples_cute:["cute","use","huge","mule","mute"], examples_blue:["blue","flute","rule","june"], es:"'u' + cons + 'e' muda puede ser /juː/ (cute) o /uː/ (blue)", trap:"Depende de la palabra: 'cute' = 'kiut', 'flute' = 'flut'." },
    { id:"lr_ed", letter:"-ed", sound:"three sounds", when:"past tense ending", examples_t:["worked","stopped","helped"], examples_d:["played","wanted","needed"], examples_id:["walked","wanted","needed"], es:"'-ed' suena /t/ (worked), /d/ (played) o /ɪd/ (wanted)", trap:"Solo se pronuncia /ɪd/ después de t o d. 'Walked' = walkt, no 'walked'." },
    { id:"lr_ai_ay", letter:"ai/ay", sound:"/eɪ/", when:"in middle or end", examples:["rain","day","say","play","paint","stay"], es:"'ai' y 'ay' suenan 'ei'", trap:"Igual que 'face'. 'Day' = 'dei'." },
    { id:"lr_ou_ow", letter:"ou/ow", sound:"two sounds", when:"context-dependent", examples_au:["house","about","out","how","now"], examples_ow:["go","no","home","snow","know"], es:"'ou'/'ow' puede ser /aʊ/ (house) o /oʊ/ (go)", trap:"'House' = jaus, pero 'go' con 'ow' = gou. Hay que memorizar." }
  ],
  // Minimal pairs (same except one sound) — great for training the ear
  minimalPairs: [
    { id:"mp1", a:"ship", b:"sheep", focus:"/ɪ/ vs /iː/", es:"ship=barco, sheep=cordero. La diferencia es la 'i' corta vs larga.", tip:"'ship' corta y relajada, 'sheep' larga y tensa (sonrisa)." },
    { id:"mp2", a:"full", b:"fool", focus:"/ʊ/ vs /uː/", es:"full=lleno, fool=tonto. 'u' corta vs 'u' larga.", tip:"'full' relajada, 'fool' tensa con labios en 'u' firme." },
    { id:"mp3", a:"look", b:"lock", focus:"/ʊ/ vs /oʊ/", es:"look=mirar, lock=cerradura. 'u' corta vs 'o' larga.", tip:"'look' boca media, 'lock' diptongo o→u." },
    { id:"mp4", a:"bad", b:"bed", focus:"/æ/ vs /ɛ/", es:"bad=malo, bed=cama. 'a' abierta vs 'e'.", tip:"'bad' boca MUY abierta, 'bed' más cerrada (e de 'pero')." },
    { id:"mp5", a:"pan", b:"pen", focus:"/æ/ vs /ɛ/", es:"pan=pan, pen=bolígrafo.", tip:"Misma diferencia: 'a' abierta americana vs 'e'." },
    { id:"mp6", a:"think", b:"sink", focus:"/θ/ vs /s/", es:"think=pensar, sink=hundir. 'th' entre dientes vs 's'.", tip:"'think' lengua FUERA entre dientes. 'sink' lengua dentro." },
    { id:"mp7", a:"think", b:"tink", focus:"/θ/ vs /t/", es:"think vs (error común) tink.", tip:"Muchos hispanohablantes dicen 'tink' o 'sink'. El correcto es con lengua entre dientes." },
    { id:"mp8", a:"three", b:"tree", focus:"/θr/ vs /tr/", es:"three=tres, tree=árbol.", tip:"'three' con th entre dientes. 'tree' con r normal." },
    { id:"mp9", a:"right", b:"light", focus:"/r/ vs /l/", es:"right=bien/derecho, light=ligero/luz.", tip:"'right' lengua curvada sin tocar. 'light' lengua toca el paladar." },
    { id:"mp10", a:"work", b:"walk", focus:"/ɜːr/ vs /ɔː/", es:"work=trabajo, walk=caminar.", tip:"'work' con vocal central + r. 'walk' con 'o' larga (boca abierta)." },
    { id:"mp11", a:"food", b:"foot", focus:"/uː/ vs /ʊ/", es:"food=comida, foot=pie.", tip:"Mismo par que full/fool. 'food' tensa, 'foot' relajada." },
    { id:"mp12", a:"cat", b:"cut", focus:"/æ/ vs /ʌ/", es:"cat=gato, cut=cortar.", tip:"'cat' boca abierta, 'cut' como 'a' de 'casa' pero relajada." },
    { id:"mp13", a:"bat", b:"but", focus:"/æ/ vs /ʌ/", es:"bat=murciélago, but=pero.", tip:"Diferencia clave: 'a' abierta americana vs la vocal 'a/o' relajada." },
    { id:"mp14", a:"live", b:"leave", focus:"/ɪ/ vs /iː/", es:"live=vivir, leave=dejar/irse.", tip:"Otro par i corta vs i larga." },
    { id:"mp15", a:"sing", b:"sink", focus:"/ŋ/ vs /k/", es:"sing=cantar, sink=hundir.", tip:"'sing' nasal con lengua atrás, NO 'sing-g'. 'sink' con k fuerte." },
    { id:"mp16", a:"thin", b:"tin", focus:"/θ/ vs /t/", es:"thin=delgado, tin=lata.", tip:"Otro th vs t. Lengua entre dientes vs no." },
    { id:"mp17", a:"this", b:"these", focus:"/ɪs/ vs /iːz/", es:"this=esto, these=estos.", tip:"'this' corta + s, 'these' larga + z vibrada." },
    { id:"mp18", a:"bear", b:"beer", focus:"/eər/ vs /ɪər/", es:"bear=oso/soportar, beer=cerveza.", tip:"'bear' vocal más abierta, 'beer' más cerrada." },
    { id:"mp19", a:"pool", b:"pull", focus:"/uː/ vs /ʊ/", es:"pool=piscina, pull=tirar.", tip:"Otro par u larga vs corta." },
    { id:"mp20", a:"mat", b:"met", focus:"/æ/ vs /ɛ/", es:"mat=alfombra, met=encontró (past de meet).", tip:"A vs E, boca abierta vs media." }
  ],
  // Odd-one-out groups (find the word with a different sound)
  oddGroups: [
    { id:"og1", focus:"/ʌ/ (short U)", words:["but","cup","sun","book"], odd:3, explain:"book tiene /ʊ/, los otros tienen /ʌ/ (suena a 'a' de casa)." },
    { id:"og2", focus:"/ɪ/ vs /iː/", words:["ship","sit","sheep","big"], odd:2, explain:"sheep tiene /iː/ larga, los otros /ɪ/ corta." },
    { id:"og3", focus:"/æ/ vs /ɛ/", words:["cat","bed","bad","hand"], odd:1, explain:"bed tiene /ɛ/ (e de pero), los otros /æ/ (a abierta)." },
    { id:"og4", focus:"/ʊ/ vs /uː/", words:["food","book","moon","school"], odd:1, explain:"book tiene /ʊ/ corta, los otros /uː/ larga." },
    { id:"og5", focus:"/θ/ vs /t/ or /s/", words:["think","three","tree","thank"], odd:2, explain:"tree tiene /tr/, los otros tienen /θ/ (th entre dientes)." },
    { id:"og6", focus:"/ə/ schwa vs full vowel", words:["about","banana","sofa","cake"], odd:3, explain:"cake tiene diptongo /eɪ/, los otros usan schwa /ə/ en sílabas átonas." },
    { id:"og7", focus:"/r/ vs /l/", words:["right","red","light","run"], odd:2, explain:"light tiene /l/, los otros /r/." },
    { id:"og8", focus:"/oʊ/ vs /uː/", words:["go","home","blue","snow"], odd:2, explain:"blue tiene /uː/, los otros /oʊ/ (diptongo)." },
    { id:"og9", focus:"/æ/ vs /ɑː/", words:["cat","car","bad","hand"], odd:1, explain:"car tiene /ɑːr/ (a larga con r), los otros /æ/." },
    { id:"og10", focus:"/iː/ vs /aɪ/", words:["sheep","time","tree","meet"], odd:1, explain:"time tiene /aɪ/ (diptongo), los otros /iː/." }
  ],
  // The vowel "map" — which Spanish vowel each English vowel is closest to
  vowelMap: [
    { eng:"/ʌ/", spanish:"a de 'casa' (corta)", example:"but, cup, sun, love", warning:"NO es 'u' española" },
    { eng:"/uː/", spanish:"u de 'luna' (tensa)", example:"blue, food, moon, true", warning:"Más tensa que la española" },
    { eng:"/ʊ/", spanish:"u relajada (entre u y o)", example:"book, put, good, full", warning:"Corta, no alargar" },
    { eng:"/iː/", spanish:"i de 'mí' (tensa)", example:"sheep, see, tree, meet", warning:"Larga y sonriente" },
    { eng:"/ɪ/", spanish:"i relajada (casi 'e' corta)", example:"ship, sit, big, live", warning:"NO es la i española tensa" },
    { eng:"/æ/", spanish:"NO equivalencia — boca abierta", example:"cat, bad, man, hand", warning:"La más americana. Practícala." },
    { eng:"/ɑː/", spanish:"a de 'padre' (larga)", example:"car, father, start, bath", warning:"Más larga que la española" },
    { eng:"/ɛ/", spanish:"e de 'pero'/'mesa'", example:"bed, red, best, get", warning:"Casi igual, un poco más abierta" },
    { eng:"/ɜːr/", spanish:"e/i central con r suave", example:"bird, girl, work, nurse", warning:"La r no vibra" },
    { eng:"/oʊ/", spanish:"o de 'no' (diptongo)", example:"go, home, no, know", warning:"Diptongo o→u en americano" },
    { eng:"/ɔɪ/", spanish:"oy de 'hoy'", example:"boy, oil, toy, coin", warning:"Diptongo o→i" },
    { eng:"/aʊ/", spanish:"au de 'causa'", example:"house, now, how, out", warning:"Diptongo a→u" },
    { eng:"/eɪ/", spanish:"ei de 'rey'", example:"day, make, face, rain", warning:"Diptongo e→i" },
    { eng:"/juː/", spanish:"yu de 'yuca' + u larga", example:"new, use, few, music", warning:"nueva 'u' con y suave" },
    { eng:"/ə/", spanish:"a neutra (schwa)", example:"about, banana, sofa, computer", warning:"La más común. Boca casi quieta." }
  ]
};
