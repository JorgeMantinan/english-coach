// Fast speech: how written English is really pronounced.
// Contractions, reductions and informal spellings you WILL hear in US audio
// (gonna, wanna, lemme, workin'…) — essential for listening comprehension.
window.REDUCTIONS = [
  // ===== verb reductions =====
  { id:"rd01", formal:"going to", informal:"gonna", example:"I'm gonna call you right back.", es:"En habla rápida 'going to' suena 'gonna'. Escrito sigue siendo 'going to'.", ce:"A2" },
  { id:"rd02", formal:"want to", informal:"wanna", example:"I wanna know who broke the build.", es:"'Want to' suena 'wanna'.", ce:"A2" },
  { id:"rd03", formal:"got to / have got to", informal:"gotta", example:"I gotta push this before the demo.", es:"'Got to'/'have got to' suena 'gotta' (= tengo que).", ce:"A2" },
  { id:"rd04", formal:"have to", informal:"hafta", example:"I hafta leave in five minutes.", es:"'Have to' suena 'hafta' (= tengo que).", ce:"B1" },
  { id:"rd05", formal:"let me", informal:"lemme", example:"Lemme check the logs first.", es:"'Let me' suena 'lemme'.", ce:"A2" },
  { id:"rd06", formal:"give me", informal:"gimme", example:"Gimme a second, I'm on a call.", es:"'Give me' suena 'gimme'.", ce:"A2" },
  { id:"rd07", formal:"out of", informal:"outta", example:"Get outta here — the tests passed!", es:"'Out of' suena 'outta'.", ce:"B1" },
  { id:"rd08", formal:"a lot of", informal:"lotta", example:"We got a lotta feedback on the PR.", es:"'A lot of' suena 'lotta'.", ce:"B1" },

  // ===== fixed phrases =====
  { id:"rd09", formal:"kind of", informal:"kinda", example:"It's kinda slow today.", es:"'Kind of' suena 'kinda' (un poco).", ce:"A2" },
  { id:"rd10", formal:"sort of", informal:"sorta", example:"That's sorta true.", es:"'Sort of' suena 'sorta'.", ce:"B1" },
  { id:"rd11", formal:"because", informal:"'cause", example:"'Cause the deploy failed.", es:"'Because' se reduce a ''cause', sobre todo al empezar la frase.", ce:"A2" },
  { id:"rd12", formal:"probably", informal:"prolly", example:"I'll prolly ship it tomorrow.", es:"'Probably' informal: 'prolly' (también 'prob'ly').", ce:"B1" },
  { id:"rd13", formal:"until", informal:"'til", example:"I'll wait 'til the build finishes.", es:"'Until' se escribe ''til' en habla informal.", ce:"B1" },
  { id:"rd14", formal:"I don't know", informal:"I dunno", example:"I dunno — ask the tech lead.", es:"'I don't know' suena 'dunno', como una sola palabra.", ce:"A2" },

  // ===== questions in chains =====
  { id:"rd15", formal:"What do you", informal:"whaddya", example:"Whaddya think about the new API?", es:"'What do you' encadenado suena 'whaddya'.", ce:"B1" },
  { id:"rd16", formal:"Did you", informal:"didja", example:"Didja see the alert last night?", es:"'Did you' suena 'didja'.", ce:"B1" },
  { id:"rd17", formal:"Do you", informal:"d'ya", example:"D'ya need a hand with that?", es:"'Do you' suena 'd'ya'.", ce:"B1" },

  // ===== -ing sin la g (muy común en EE. UU.) =====
  { id:"rd18", formal:"working", informal:"workin'", example:"I'm workin' on the migration.", es:"La 'g' de -ing casi nunca se pronuncia: workin', goin', runnin'.", ce:"A2" },
  { id:"rd19", formal:"going", informal:"goin'", example:"I'm goin' to the standup.", es:"-ing se reduce a -in' en el habla rápida.", ce:"A2" },
  { id:"rd20", formal:"nothing", informal:"nothin'", example:"There's nothin' to deploy.", es:"'Nothing' suena 'nothin''.", ce:"A2" },
  { id:"rd21", formal:"anything", informal:"anythin'", example:"Did anythin' break overnight?", es:"'Anything' suena 'anythin''.", ce:"A2" },

  // ===== have / would =====
  { id:"rd22", formal:"should have", informal:"should've", example:"I should've run the tests first.", es:"'Should have' → 'should've' (suena 'shuda'). En charla muy informal también 'shoulda'. Ojo: NO se escribe 'should of'.", ce:"B1" },
  { id:"rd23", formal:"could have", informal:"could've", example:"We could've caught it in review.", es:"'Could have' → 'could've' (suena 'kuda'); también 'coulda'.", ce:"B1" },
  { id:"rd24", formal:"would have", informal:"would've", example:"It would've failed in production.", es:"'Would have' → 'would've' (suena 'wuda'); también 'woulda'.", ce:"B1" },
  { id:"rd28", formal:"must have", informal:"must've", example:"You must've seen the alert.", es:"'Must have' → 'must've' (suena 'masta').", ce:"B1" },

  // ===== contracciones que se oyen todo el rato =====
  { id:"rd29", formal:"there is / there are", informal:"there's", example:"There's a blocking issue on main.", es:"'There is/are' → 'there's' (ambos, singular y plural).", ce:"A2" },
  { id:"rd30", formal:"let us", informal:"let's", example:"Let's move this to a thread.", es:"'Let us' → 'let's'.", ce:"A1" },

  // ===== palabras informales =====
  { id:"rd25", formal:"yes", informal:"yeah", example:"Yeah, I'm on it.", es:"'Yeah' es lo normal en conversación ('yep' es más enfático).", ce:"A1" },
  { id:"rd26", formal:"no", informal:"nope", example:"Nope, that branch is frozen.", es:"'Nope' = no informal.", ce:"A1" },
  { id:"rd27", formal:"is not / am not", informal:"ain't", example:"He ain't coming to the retro.", es:"'Ain't' es muy informal y coloquial (no estándar): 'is not' o 'am not'. Úsala para entender, no para escribir.", ce:"B1" },

  // ===== más reducciones del habla diaria =====
  { id:"rd31", formal:"ought to", informal:"oughta", example:"You oughta run the linter before you commit.", es:"'Ought to' suena 'oughta' (= debería).", ce:"B1" },
  { id:"rd32", formal:"got you", informal:"gotcha", example:"Gotcha — I'll rename the branch right now.", es:"'Got you' suena 'gotcha' (= entendido).", ce:"A2" },
  { id:"rd33", formal:"What are you", informal:"whatcha", example:"Whatcha building for the demo?", es:"'What are you' encadenado suena 'whatcha'.", ce:"B1" },
  { id:"rd34", formal:"something", informal:"somethin'", example:"There's somethin' wrong with the queue.", es:"'Something' suena 'somethin''.", ce:"A2" },
  { id:"rd35", formal:"a bunch of", informal:"buncha", example:"We fixed a buncha edge cases in the parser.", es:"'A bunch of' suena 'buncha' (un montón de).", ce:"B1" },
  { id:"rd36", formal:"had to", informal:"hadda", example:"I hadda roll back the deploy twice yesterday.", es:"'Had to' suena 'hadda' (pasado de 'have to').", ce:"B1" },
  { id:"rd37", formal:"you all", informal:"y'all", example:"Y'all can approve the PR once the checks pass.", es:"'You all' suena 'y'all' (plural de 'you').", ce:"A2" },
  { id:"rd38", formal:"would you", informal:"wouldja", example:"Wouldja take a look at this stack trace?", es:"'Would you' suena 'wouldja'.", ce:"B1" },
  { id:"rd39", formal:"could you", informal:"couldja", example:"Couldja rebase this branch before the review?", es:"'Could you' suena 'couldja'.", ce:"B1" },
  { id:"rd40", formal:"need to", informal:"needa", example:"We needa fix the flaky test before Friday.", es:"'Need to' suena 'needa' (= necesito).", ce:"B1" },
  { id:"rd41", formal:"them", informal:"'em", example:"I'll merge 'em after lunch.", es:"'Them' se reduce a ''em' al hablar (give 'em, tell 'em).", ce:"B1" },
  { id:"rd42", formal:"you know", informal:"ya know", example:"Ya know, we should have caught this in code review.", es:"'You know' encadenado suena 'ya know'.", ce:"B1" },
  { id:"rd43", formal:"come on", informal:"c'mon", example:"C'mon, the build takes two minutes.", es:"'Come on' suena 'c'mon'.", ce:"A2" },
  { id:"rd44", formal:"everything", informal:"evrythin'", example:"Evrythin' is green on main after the fix.", es:"'Everything' suena 'evrythin''.", ce:"A2" },
  { id:"rd45", formal:"of course", informal:"'course", example:"'Course I'll approve it once the checks pass.", es:"'Of course' suena ''course'.", ce:"A2" },
  { id:"rd46", formal:"hold on", informal:"hol' on", example:"Hol' on, I'm checking the logs.", es:"'Hold on' suena 'hol' on'.", ce:"B1" }
];
