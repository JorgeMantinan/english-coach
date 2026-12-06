// Verb tenses: WHEN to use each one, with example sentences taken from
// programming and daily meetings — the two contexts the learner lives in.
// Every example is playable (🔊 / 🐢) and translatable (🌐) from the lesson.
window.VERB_TENSES = [
  {
    id: "present-simple",
    name: "Present simple",
    form: "I / you / we / they + verb · he / she / it + verb-s",
    whenEs: "Hechos, rutinas y verdades generales. En el trabajo: qué hace el sistema, tus horarios, la documentación y lo que haces cada día.",
    trapEs: "Ojo con la -s en he/she/it: «the build fails», nunca «the build fail».",
    examples: [
      { en: "The build fails every Friday afternoon.", es: "El build falla todos los viernes por la tarde." },
      { en: "I stand up at nine and we start the standup.", es: "Me levanto a las nueve y empezamos la reunión diaria." },
      { en: "Our API returns a 404 when the id does not exist.", es: "Nuestra API devuelve un 404 cuando el id no existe." },
      { en: "She reviews the pull requests before lunch.", es: "Ella revisa los pull requests antes de comer." },
      { en: "The pipeline runs on every push.", es: "El pipeline se ejecuta en cada push." },
      { en: "Our team ships a release every two weeks.", es: "Nuestro equipo envía una release cada dos semanas." },
      { en: "The daily standup starts at nine thirty every morning.", es: "La reunión diaria empieza a las nueve y media cada mañana." },
      { en: "She writes the release notes every other Friday.", es: "Escribe las notas de release cada dos viernes." }
    ]
  },
  {
    id: "present-continuous",
    name: "Present continuous",
    form: "am / is / are + verb-ing",
    whenEs: "Lo que pasa ahora, algo temporal o un plan ya cerrado para el futuro. En reuniones: qué está en marcha esta semana y qué queda agendado.",
    trapEs: "Con «now», «right now», «this week» casi siempre va en continuo: «I'm fixing it right now».",
    examples: [
      { en: "The server is restarting right now.", es: "El servidor se está reiniciando ahora mismo." },
      { en: "I'm working on the payment bug this week.", es: "Estoy trabajando en el bug de pagos esta semana." },
      { en: "We're meeting with the client at three.", es: "Nos reunimos con el cliente a las tres." },
      { en: "The team is migrating everything to the new database.", es: "El equipo está migrando todo a la nueva base de datos." },
      { en: "She's interviewing a candidate right after lunch.", es: "Está entrevistando a un candidato justo después de comer." },
      { en: "We're freezing features until the release is out.", es: "Estamos congelando funcionalidades hasta que salga la release." },
      { en: "The client is requesting one more change right now.", es: "El cliente está pidiendo un cambio más ahora mismo." },
      { en: "Someone is modifying the shared config file.", es: "Alguien está modificando el archivo de configuración compartido." }
    ]
  },
  {
    id: "present-perfect",
    name: "Present perfect",
    form: "have / has + past participle",
    whenEs: "Pasado con consecuencia en el presente: experiencia, novedades y periodos que siguen abiertos (today, this week, yet, already, just).",
    trapEs: "Si el tiempo ya terminó (yesterday, last week) va past simple: «we shipped it yesterday», no «we have shipped it yesterday».",
    examples: [
      { en: "I've already deployed the fix.", es: "Ya he desplegado la corrección." },
      { en: "We've never seen this error in production.", es: "Nunca habíamos visto este error en producción." },
      { en: "She has worked here for four years.", es: "Lleva cuatro años trabajando aquí (y sigue aquí)." },
      { en: "Have you reviewed my pull request yet?", es: "¿Ya has revisado mi pull request?" },
      { en: "The client has approved the design this morning.", es: "El cliente ha aprobado el diseño esta mañana." },
      { en: "We've shipped two fixes since Monday.", es: "Hemos enviado dos correcciones desde el lunes." },
      { en: "The team has grown to eight developers this year.", es: "El equipo ha crecido hasta ocho desarrolladores este año." },
      { en: "Has the designer sent the final assets?", es: "¿Ha enviado el diseñador los recursos finales?" }
    ]
  },
  {
    id: "present-perfect-continuous",
    name: "Present perfect continuous",
    form: "have / has been + verb-ing",
    whenEs: "CUÁNTO tiempo lleva algo en marcha. Es la pregunta «how long…?» de las reuniones: duración que conecta el pasado con ahora.",
    trapEs: "«How long have you been working on it?» — nunca «how long are you working».",
    examples: [
      { en: "I've been refactoring this module since Monday.", es: "Llevo desde el lunes refactorizando este módulo." },
      { en: "How long have you been waiting for the feedback?", es: "¿Cuánto tiempo llevas esperando el feedback?" },
      { en: "The pipeline has been running for an hour.", es: "El pipeline lleva una hora corriendo." },
      { en: "We've been talking about this feature for two sprints.", es: "Llevamos dos sprints hablando de esta funcionalidad." },
      { en: "The team has been testing the new API all morning.", es: "El equipo lleva toda la mañana probando la nueva API." },
      { en: "I've been waiting for the code review since Tuesday.", es: "Llevo desde el martes esperando la revisión de código." },
      { en: "The support team has been handling tickets all day.", es: "El equipo de soporte lleva todo el día atendiendo tickets." },
      { en: "We've been discussing this requirement for a week.", es: "Llevamos una semana discutiendo este requisito." }
    ]
  },
  {
    id: "past-simple",
    name: "Past simple",
    form: "verb-ed (irregulars: went, broke, shipped…)",
    whenEs: "Acciones terminadas con un momento pasado claro (yesterday, last week, two days ago). El tiempo más usado en las retrospectivas.",
    trapEs: "Nunca con «since» o «for» + presente: se cuenta lo que pasó y ya se cerró.",
    examples: [
      { en: "We shipped the feature last Thursday.", es: "Enviamos la funcionalidad el jueves pasado." },
      { en: "The client moved the deadline up two days ago.", es: "El cliente adelantó el plazo hace dos días." },
      { en: "I broke the test when I renamed the variable.", es: "Rompí la prueba cuando renombré la variable." },
      { en: "Did you go to the retro yesterday?", es: "¿Fuiste a la retrospectiva ayer?" },
      { en: "We discussed the estimate in yesterday's meeting.", es: "Discutimos la estimación en la reunión de ayer." },
      { en: "The client rejected the first proposal.", es: "El cliente rechazó la primera propuesta." },
      { en: "The database migration finished just before midnight.", es: "La migración de la base de datos terminó justo antes de medianoche." },
      { en: "Who broke the build last night?", es: "¿Quién rompió el build anoche?" }
    ]
  },
  {
    id: "past-continuous",
    name: "Past continuous",
    form: "was / were + verb-ing",
    whenEs: "Acción larga de fondo que otra acción corta interrumpe. Clásico en historias de incidentes: «estaba X cuando pasó Y».",
    trapEs: "La acción corta va en past simple: «I was deploying when the pager went off».",
    examples: [
      { en: "I was writing the report when the pager went off.", es: "Estaba escribiendo el informe cuando sonó la alarma." },
      { en: "The deploy was running while we were discussing the estimate.", es: "El despliegue estaba corriendo mientras discutíamos la estimación." },
      { en: "They were talking about the roadmap when I joined the call.", es: "Hablaban del roadmap cuando me uní a la llamada." },
      { en: "Was anyone testing this while I was on leave?", es: "¿Alguien estaba probando esto mientras yo estaba de vacaciones?" },
      { en: "We were reviewing the pull request when the merge conflict appeared.", es: "Estábamos revisando el pull request cuando apareció el conflicto de merge." },
      { en: "I was explaining the architecture when the internet dropped.", es: "Estaba explicando la arquitectura cuando se cayó internet." },
      { en: "The team was still debating the estimate when the timer rang.", es: "El equipo aún discutía la estimación cuando sonó el temporizador." },
      { en: "Was the client waiting while we were fixing the bug?", es: "¿Estaba el cliente esperando mientras arreglábamos el bug?" }
    ]
  },
  {
    id: "past-perfect",
    name: "Past perfect",
    form: "had + past participle",
    whenEs: "La PRIMERA de dos acciones del pasado: lo que ya había ocurrido antes de la otra. Ordena los cronos de un incidente o de una reunión.",
    trapEs: "Solo hace falta cuando hay dos pasados; con uno solo basta el past simple.",
    examples: [
      { en: "The meeting had already started when I joined the call.", es: "La reunión ya había empezado cuando me uní a la llamada." },
      { en: "She had closed the ticket before the client wrote back.", es: "Ella había cerrado el ticket antes de que el cliente respondiera." },
      { en: "I had pushed the fix before the tests failed.", es: "Ya había subido la corrección antes de que fallaran las pruebas." },
      { en: "Had you seen that alert before the meeting?", es: "¿Habías visto esa alerta antes de la reunión?" },
      { en: "The client had signed the contract before we started coding.", es: "El cliente había firmado el contrato antes de que empezáramos a programar." },
      { en: "We had deployed the fix before anyone noticed the outage.", es: "Habíamos desplegado la corrección antes de que nadie notara el corte." },
      { en: "By the time I joined, they had already chosen the framework.", es: "Para cuando me uní, ya habían elegido el framework." },
      { en: "She had not read the ticket before the meeting.", es: "No había leído el ticket antes de la reunión." }
    ]
  },
  {
    id: "will-vs-going-to",
    name: "Will vs be going to",
    form: "will + verb · am/is/are going to + verb",
    whenEs: "«Will» = decisión en el momento, promesa o oferta («I'll take a look»). «Be going to» = plan ya decidido o predicción con señales ahora.",
    trapEs: "En reuniones, «I'll» suena a compromiso inmediato; «we're going to» suena a roadmap aprobado.",
    examples: [
      { en: "I'll take a look at that bug right after lunch.", es: "Le echo un vistazo a ese bug justo después de comer." },
      { en: "We're going to migrate the database next sprint.", es: "Vamos a migrar la base de datos el próximo sprint." },
      { en: "Don't worry, I'll send you the notes.", es: "No te preocupes, te mando las notas." },
      { en: "We're going to need two more days for the API.", es: "Vamos a necesitar dos días más para la API." },
      { en: "I'll take that ticket, you take the next one.", es: "Yo me quedo con ese ticket, tú con el siguiente." },
      { en: "We're going to deprecate the old endpoint next quarter.", es: "Vamos a retirar el endpoint antiguo el próximo trimestre." },
      { en: "Don't close your laptop; I'll send you the repo link.", es: "No cierres el portátil, te mando el enlace del repo." },
      { en: "The report is red, so it's going to fail the review.", es: "El informe está en rojo, así que va a suspender la revisión." }
    ]
  },
  {
    id: "conditionals",
    name: "Conditionals (0, 1 and 2)",
    form: "0: if + present, present · 1: if + present, will · 2: if + past, would",
    whenEs: "Cero: reglas automatizadas. Uno: consecuencia real y probable del futuro. Dos: hipótesis que no se cumple — el «si tuviera tiempo…» de las estimaciones.",
    trapEs: "Después de «if» no va «will»: «if the tests pass, we deploy» (no «we will deploy»).",
    examples: [
      { en: "If the tests pass, we deploy.", es: "Si las pruebas pasan, desplegamos." },
      { en: "If the build breaks, I'll roll it back.", es: "Si el build se rompe, lo revierto." },
      { en: "If I had more time, I'd write unit tests for it.", es: "Si tuviera más tiempo, le escribiría pruebas unitarias." },
      { en: "If you save that file, everything works again.", es: "Si guardas ese archivo, vuelve a funcionar todo." },
      { en: "If the client approves today, we start tomorrow.", es: "Si el cliente aprueba hoy, empezamos mañana." },
      { en: "If I were the tech lead, I'd split the ticket in two.", es: "Si yo fuera el tech lead, partiría el ticket en dos." },
      { en: "If we had two more testers, we could ship a week earlier.", es: "Si tuviéramos dos testers más, podríamos enviarlo una semana antes." },
      { en: "If you need a hand, just ping me on chat.", es: "Si necesitas ayuda, escríbeme por el chat." }
    ]
  },
  {
    id: "modals",
    name: "Modals: should, could, might, must",
    form: "modal + base verb (never -s, never to)",
    whenEs: "Consejo (should), petición cortés (could), posibilidad (might), obligación (must / have to). Son el vocabulario real de una reunión: nadie dice «I recommend that we…».",
    trapEs: "«Could you…?» es más cortés que «Can you…?» y «should» es consejo, no orden.",
    examples: [
      { en: "We should write a test for that.", es: "Deberíamos escribir una prueba para eso." },
      { en: "Could you walk me through the migration?", es: "¿Podrías explicarme la migración paso a paso?" },
      { en: "It might be a caching issue.", es: "Puede que sea un problema de caché." },
      { en: "I have to leave at five; I have a doctor's appointment.", es: "Me tengo que ir a las cinco: tengo cita con el médico." },
      { en: "You must run the tests before you push.", es: "Tienes que ejecutar las pruebas antes de subir el código." },
      { en: "We might release on Thursday if the bug is fixed.", es: "Podríamos lanzar el jueves si el bug está corregido." },
      { en: "You shouldn't commit secrets to the repository.", es: "No deberías subir secretos al repositorio." },
      { en: "Can I leave a bit early today?", es: "¿Puedo salir un poco antes hoy?" }
    ]
  },
  {
    id: "reported-speech",
    name: "Reported speech",
    form: "said (that) / told sb / asked + backshift",
    whenEs: "Contar lo que otro dijo sin comillas: el tiempo retrocede un paso (present → past, will → would). Uso diario en notas y actualizaciones.",
    trapEs: "Si sigues hablando de la misma situación, puedes dejar el tiempo original: «He says the build is red».",
    examples: [
      { en: "He said the meeting had moved to Thursday.", es: "Dijo que la reunión se había movido al jueves." },
      { en: "The client told me they needed it by Friday.", es: "El cliente me dijo que lo necesitaban para el viernes." },
      { en: "She asked whether we could ship without the second phase.", es: "Preguntó si podíamos enviarlo sin la segunda fase." },
      { en: "They said they would review it this afternoon.", es: "Dijeron que lo revisarían esta tarde." },
      { en: "She said the client had asked for one more week.", es: "Dijo que el cliente había pedido una semana más." },
      { en: "He told me the deadline was not moving.", es: "Me dijo que el plazo no se movía." },
      { en: "The product manager said they would confirm the scope.", es: "El product manager dijo que confirmarían el alcance." },
      { en: "We were told that the access request had been approved.", es: "Nos dijeron que la solicitud de acceso había sido aprobada." }
    ]
  },
  {
    id: "used-to",
    name: "Used to + past habits",
    form: "used to + base verb (negatives: didn't use to)",
    whenEs: "Hábitos del pasado que ya no existen — perfecto para comparar «antes» y «ahora» en una retrospectiva o en una entrevista.",
    trapEs: "«Would» también sirve para acciones repetidas, pero solo con un pasado ya mencionado.",
    examples: [
      { en: "We used to deploy on Fridays.", es: "Antes desplegábamos los viernes." },
      { en: "I used to write every ticket by hand; now I use a template.", es: "Antes escribía cada ticket a mano; ahora uso una plantilla." },
      { en: "We didn't use to have a code review.", es: "Antes no teníamos revisión de código." },
      { en: "In my last job I would start the day with a standup.", es: "En mi último trabajo empezaba el día con una reunión diaria." },
      { en: "We used to estimate in hours; now we use story points.", es: "Antes estimábamos en horas; ahora usamos story points." },
      { en: "I used to manually restart the server every morning.", es: "Antes reiniciaba el servidor a mano cada mañana." },
      { en: "We used to hold the sprint planning on Mondays.", es: "Antes hacíamos la planificación del sprint los lunes." },
      { en: "I didn't use to take notes in meetings.", es: "Antes no tomaba notas en las reuniones." }
    ]
  }
];
