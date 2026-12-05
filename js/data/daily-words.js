// Daily words deck: the ~1000 most common words of American English mixed
// with the vocabulary most used at work (business / office / tech).
// Format: "word|spanish|pos" — pos: art det pron prep conj n v adj adv num interj
// The Spanish gloss may hold alternatives separated by "/" (the typing test
// accepts any of them).
window.DAILY_WORDS_COMMON = [
  // ——— 1–50 ———
  "the|el/la|art","be|ser/estar|v","of|de|prep","and|y|conj","a|un/una|art","in|en|prep","that|que/ese|conj","have|tener|v","I|yo|pron","it|ello/esto|pron",
  "for|para|prep","not|no|adv","on|sobre/en|prep","with|con|prep","he|él|pron","as|como|conj","you|tú/usted|pron","do|hacer|v","at|en|prep","this|este/esto|pron",
  "but|pero|conj","his|su/suyo|det","by|por|prep","from|desde/de|prep","they|ellos|pron","we|nosotros|pron","say|decir|v","her|ella/le/su/suya|pron","she|ella|pron","or|o|conj",
  "an|un/una|art","will|futuro|v","my|mi/mío|det","one|uno|num","all|todo|det","would|condicional|v","there|ahí/allí|adv","their|su/les/sus|det","what|qué|pron","so|así/tan/entonces|adv",
  "up|arriba|adv","out|fuera|adv","if|si|conj","about|sobre/acerca de|prep","who|quién|pron","get|obtener/conseguir|v","which|cuál|pron","go|ir|v","me|me/yo/mí|pron","when|cuándo|adv",
  // ——— 51–100 ———
  "make|hacer/crear|v","can|poder|v","like|gustar/como|v","time|tiempo|n","no|no|adv","just|solo/justo|adv","him|él/le/lo|pron","know|saber/conocer|v","take|tomar/coger|v","people|gente|n",
  "into|dentro de|prep","year|año|n","your|tu/tuyo/vuestro|det","good|bueno/bien|adj","some|alguno/alguna/algún|det","could|podría|v","them|ellos/los|pron","see|ver|v","other|otro|adj","than|que|conj",
  "then|entonces|adv","now|ahora|adv","look|mirar/ver|v","only|solo/únicamente|adv","come|venir|v","its|su|det","over|sobre/encima de|prep","think|pensar|v","also|también|adv","back|atrás/evitar/espalda|adv",
  "after|después de|prep","use|usar|v","two|dos|num","how|cómo|adv","our|nuestro|det","work|trabajar|v","first|primero|adj","well|bien/pozo|adv","way|manera/vez|n","even|incluso|adv",
  "new|nuevo|adj","want|querer|v","because|porque|conj","any|cualquier/algún|det","these|estos|det","give|dar|v","day|día|n","most|la mayoría/más|det","us|nos|pron","why|por qué|adv",
  // ——— 101–150 ———
  "call|llamar|v","need|necesitar|v","man|hombre|n","too|también/demasiado|adv","little|pequeño/poco|adj","state|estado|n","world|mundo|n","very|muy|adv","still|todavía|adv","nation|nación|n",
  "where|dónde|adv","life|vida|n","kind|tipo/amable|adj","hand|mano|n","high|alto/alta|adj","picture|imagen/foto|n","again|otra vez|adv","change|cambiar/cambio|v","off|apagado/lejos|adv","house|casa|n",
  "old|viejo|adj","follow|seguir|v","while|mientras|conj","last|último/terminar|adj","never|nunca|adv","same|igual/mismo|adj","another|otro|det","big|grande|adj","such|tal/ese|det","here|aquí|adv",
  "between|entre|prep","both|ambos|det","group|grupo|n","without|sin|prep","help|ayudar/ayuda|v","put|poner|v","start|empezar/comenzar|v","place|lugar|n","late|tarde/tardío|adj","end|fin/terminar|n",
  "show|mostrar|v","part|parte|n","every|cada|det","week|semana|n","country|país|n","city|ciudad|n","pull|tirar/estirar|v","case|caso|n","probably|probablemente|adv","against|contra|prep",
  // ——— 151–200 ———
  "right|derecho/correcto/derecha|adj","early|temprano/pronto|adj","open|abrir/abierto|v","few|pocos|det","hold|sostener/celebrar/mantener|v","own|propio|adj","large|grande|adj","add|añadir|v","move|mover|v","run|correr/ejecutar|v",
  "long|largo|adj","name|nombre|n","important|importante|adj","second|segundo|num","water|agua|n","body|cuerpo|n","music|música|n","book|libro/reservar|n","hear|oír/escuchar|v","game|juego|n",
  "night|noche|n","play|jugar/tocar|v","home|hogar/casa|n","small|pequeño|adj","since|desde|prep","during|durante|prep","before|antes de|prep","paper|papel|n","area|zona/área|n","person|persona|n",
  "friend|amigo|n","often|a menudo|adv","system|sistema|n","each|cada|det","until|hasta|prep","power|poder/fuerza/energía|n","hour|hora|n","money|dinero|n","story|historia|n","young|joven|adj",
  "month|mes|n","different|diferente|adj","eye|ojo|n","job|trabajo/empleo|n","word|palabra|n","though|aunque|conj","business|negocio|n","issue|asunto/problema/incidencia|n","side|lado|n","head|cabeza/jefe|n",
  // ——— 201–250 ———
  "type|tipo/tipificar|n","three|tres|num","near|cerca de/cerca/próximo|prep","food|comida|n","fact|hecho|n","women|mujer|n","war|guerra|n","left|izquierdo/izquierda|adj","plan|plan/planificar|n","car|coche|n",
  "club|club|n","problem|problema|n","win|ganar|v","offer|ofrecer/oferta|v","seem|parecer|v","next|próximo/siguiente|adj","human|humano|adj","feel|sentir|v","talk|hablar/charla|v","ask|preguntar|v",
  "try|intentar/probar|v","leave|dejar/salir|v","company|empresa/compañía|n","number|número|n","point|punto/señalar|n","form|formulario/formar|n","face|cara|n","oil|aceite/petróleo|n","thing|cosa|n","nothing|nada|n",
  "line|línea|n","set|conjunto/poner|n","order|orden/pedir|n","under|debajo de|prep","school|escuela|n","learn|aprender|v","tree|árbol|n","family|familia|n","through|a través de|prep","real|real|adj",
  "white|blanco|adj","ever|alguna vez|adv","light|luz/ligero|n","general|general|adj","around|alrededor de|prep","write|escribir|v","truth|verdad|n","better|mejor|adj","grow|crecer/cultivar|v","already|ya|adv",
  // ——— 251–300 ———
  "always|siempre|adv","together|juntos|adv","however|sin embargo|adv","whole|entero|adj","enough|suficiente|det","watch|mirar/reloj|v","public|público|adj","common|común|adj","bad|malo/mal|adj","lead|liderar|v",
  "stand|estar de pie/soportar|v","river|río|n","perhaps|quizás|adv","student|estudiante|n","break|romper/descanso|v","actually|realmente|adv","later|más tarde|adv","quickly|rápidamente|adv","easy|fácil|adj","able|capaz|adj",
  "buy|comprar|v","ago|hace|adv","lose|perder|v","yet|todavía|adv","policy|política|n","everything|todo|pron","program|programa/programar|n","question|pregunta|n","keep|mantener|v","become|convertirse|v",
  "least|menos/mínimo|adj","party|fiesta/partido|n","allow|permitir|v","within|dentro de|prep","sit|sentarse/sentar|v","away|lejos|adv","office|oficina|n","education|educación|n","language|idioma|n","moment|momento|n",
  "matter|asunto/importar|n","idea|idea|n","once|una vez|adv","happen|ocurrir|v","anyone|cualquiera|pron","door|puerta|n","health|salud|n","information|información|n","possible|posible|adj","include|incluir|v",
  // ——— 301–350 ———
  "today|hoy|adv","strong|fuerte|adj","act|actuar|v","field|campo|n","road|carretera|n","else|si no|adv","above|arriba de|prep","cost|costar/costo|v","close|cerrar/cerca|v","someone|alguien|pron",
  "experience|experiencia|n","believe|creer|v","century|siglo|n","although|aunque|conj","low|bajo|adj","rate|tasa/valorar|n","full|lleno|adj","special|especial|adj","clear|claro/limpiar/vaciar|adj","receive|recibir|v",
  "center|centro|n","couple|pareja|n","site|sitio/lugar|n","building|edificio|n","ground|suelo/tierra|n","fall|caer|v","note|nota|n","law|ley/norma|n","air|aire|n","teacher|maestro/profesor|n",
  "product|producto|n","decide|decidir|v","explain|explicar|v","list|lista|n","spend|gastar/pasar|v","cut|cortar|v","mind|mente|v","draw|dibujar|v","alone|solo|adv","child|niño/hijo|n",
  "hope|esperar/esperanza|v","continue|continuar|v","appear|aparecer|v","themselves|ellos mismos|pron","girl|chica|n","boy|chico|n","parent|padre/madre|n","doctor|médico/doctor|n","answer|respuesta|n","cover|cubrir/cubierta|v",
  // ——— 351–400 ———
  "letter|carta/letra|n","meet|conocer/reunirse|v","window|ventana|n","chance|oportunidad|n","result|resultado|n","hit|golpear/golpe|v","society|sociedad|n","fine|bien/multa|adj","model|modelo|n","natural|natural|adj",
  "sense|sentido|v","build|construir|v","stay|quedarse|v","drop|dejar caer/lanzamiento|v","plant|planta/plantar|n","far|lejos|adj","sea|mar|n","sleep|dormir|v","earth|tierra|n","national|nacional|adj",
  "ride|montar|v","care|cuidado/cuidar|n","machine|máquina|n","age|edad|n","box|caja|n","interest|interés|n","die|morir|v","wrong|equivocado|adj","direct|directo|adj","increase|aumentar/incrementar|v",
  "blood|sangre|n","touch|tocar|v","event|evento|n","outside|fuera|adv","various|varios|adj","those|esos|det","remember|recordar|v","speak|hablar|v","less|menos|det","hundred|cien|num",
  "along|a lo largo|prep","might|quizás|adv","inside|dentro|adv","live|vivir|v","stuff|cosas|n","quite|bastante|adv","anything|cualquier cosa|pron","period|período|n","choose|elegir/escoger|v","single|solo/único|adj",
  // ——— 401–450 ———
  "four|cuatro|num","five|cinco|num","six|seis|num","seven|siete|num","eight|ocho|num","nine|nueve|num","ten|diez|num","kill|matar|v","section|sección|n","cold|frío|adj",
  "season|temporada|n","star|estrella|n","fast|rápido|adj","bank|banco/orilla|n","skin|piel/apariencia|n","garden|jardín|n","page|página|n","develop|desarrollar/desarrollo|v","yourself|tú mismo|pron","south|sur|n",
  "north|norte|n","east|este|n","west|oeste|n","nobody|nadie|pron","glass|vidrio/vaso|n","red|rojo|adj","happy|feliz|adj","specific|específico|adj","sing|cantar|v","fire|fuego|n",
  "dangerous|peligroso|adj","laugh|reír|v","gold|oro|n","million|millón|num","past|pasado|adj","blue|azul|adj","table|mesa/tabla|n","quiet|tranquilo|adj","size|tamaño|n","local|local|adj",
  "sorry|lo siento/perdón|adj","wall|muro/pared|n","mark|marca/marcar|n","fail|fallar|v","interesting|interesante|adj","trip|viaje|n","object|objeto|n","smile|sonreír|v","hill|colina|n","voice|voz|n",
  // ——— 451–500 ———
  "sport|deporte|n","entire|entero|adj","dark|oscuro|adj","dog|perro|n","clothes|ropa/prendas|n","front|frente|n","fight|pelear/luchar|v","deliver|entregar|v","bottom|fondo|n","double|doble|adj",
  "prepare|preparar|v","ourselves|nosotros mismos|pron","ahead|adelante|adv","green|verde|adj","memory|memoria|n","onto|sobre/encima|prep","level|nivel|n","usually|normalmente|adv","surface|superficie|n","free|libre/gratis|adj",
  "avoid|evitar|v","accept|aceptar|v","bird|pájaro|n","wide|ancho|adj","simple|simple|adj","weight|peso|n","wonder|maravilla/preguntarse|v","middle|medio|n","fill|llenar|v","ready|listo/preparado|adj",
  "sudden|repentino|adj","block|bloque/bloquear|n","rock|roca|n","pain|dolor|n","inch|pulgada|n","song|canción|n","beautiful|hermoso|adj","trouble|problema|n","boat|barco|n","knowledge|conocimiento|n",
  "stop|parar|v","apply|aplicar|v","exist|existir|v","hospital|hospital|n","difference|diferencia|n","dream|sueño/soñar|n","cup|taza/copa|n","wood|madera|n","worry|preocupar|v","rule|regla|n",
  // ——— 501–550 ———
  "safe|seguro/caja fuerte|adj","view|vista|n","farm|granja|n","rather|preferir/más bien|adv","suddenly|repentinamente|adv","sentence|frase/oración|n","leg|pierna|n","soon|pronto|adv","poor|pobre|adj","dance|bailar/danza|v",
  "heavy|pesado/fuerte|adj","material|material|n","science|ciencia|n","measure|medir/medida|v","half|mitad|n","noise|ruido|n","beyond|más allá|prep","top|parte superior|n","clearly|claramente|adv","bring|traer|v",
  "father|padre|n","image|imagen|n","edge|borde|n","test|prueba|n","opinion|opinión|n","evidence|evidencia|n","enjoy|disfrutar|v","character|carácter|n","fly|volar|v","fish|pescado/pez|n",
  "print|imprimir|v","decision|decisión|n","metal|metal|n","surprise|sorpresa|n","bone|hueso|n","control|control/controlar|n","bit|pedacito/poco|n","hang|colgar|v","ship|barco|n","disease|enfermedad|n",
  "excellent|excelente|adj","read|leer|v","secret|secreto|n","seat|asiento|n","purpose|propósito|n","strange|extraño|adj","jump|saltar|v","baby|bebé|n","egg|huevo|n","determine|determinar|v",
  // ——— 551–600 ———
  "love|amar/querer|v","fresh|fresco|adj","black|negro|adj","limit|límite|n","raise|levantar/aumentar|v","short|corto/bajo|adj","key|llave/clave/tecla|n","heat|calor|n","summer|verano|n","notice|aviso/notar|n",
  "promise|promesa/prometer|n","recently|recientemente|adv","myself|yo mismo|pron","pretty|bonito/bastante|adj","film|película|n","corner|esquina|n","citizen|ciudadano|n","slow|lento|adj","army|ejército|n","visitor|visitante|n",
  "slowly|lentamente|adv","court|tribunal/cancha|n","eat|comer|v","price|precio|n","deep|profundo|adj","mile|milla|n","hurt|doler|v","shake|sacudir|v","stick|palo|n","victory|victoria|n",
  "writer|escritor|n","tall|alto|adj","island|isla|n","settle|resolver|v","wet|mojado|adj","loud|ruidoso|adj","born|nacido|adj","agree|estar de acuerdo|v","forward|hacia delante/reenviar|adv","clean|limpiar|v",
  "everybody|todos|pron","ocean|océano|n","save|guardar/ahorrar/salvar|v","terrible|terrible|adj","safety|seguridad|n","respect|respeto|n","directly|directamente|adv","let|dejar/permitir|v","pair|par|n","shape|forma|n",
  // ——— 601–650 ———
  "describe|describir|v","thin|delgado|adj","sweet|dulce|adj","strength|fuerza|n","yellow|amarillo|adj","orange|naranja|n","thousand|mil|num","twenty|veinte|num","mother|madre|n","brother|hermano|n",
  "sister|hermana|n","son|hijo|n","daughter|hija|n","husband|esposo|n","wife|esposa/mujer|n","park|parque/estacionar|n","street|calle|n","room|habitación|n","floor|piso/suelo/planta|n","store|tienda/almacenar|n",
  "market|mercado|n","restaurant|restaurante|n","church|iglesia|n","minute|minuto|n","morning|mañana|n","afternoon|tarde|n","evening|tarde/noche|n","tomorrow|mañana|adv","yesterday|ayer|adv","weekend|fin de semana|n",
  "arm|brazo|n","foot|pie|n","finger|dedo|n","hair|pelo|n","mouth|boca|n","nose|nariz|n","heart|corazón|n","kid|niño|n","cousin|primo|n","lunch|almuerzo|n",
  "breakfast|desayuno|n","dinner|cena|n","coffee|café|n","tea|té|n","sugar|azúcar|n","salt|sal|n","meat|carne|n","bread|pan|n","cheese|queso|n","juice|jugo/zumo|n",
  // ——— 651–700 ———
  "rain|lluvia|n","snow|nieve|n","wind|viento|n","cloud|nube|n","sky|cielo|n","sun|sol|n","moon|luna|n","leaf|hoja|n","flower|flor|n","animal|animal|n",
  "horse|caballo|n","cat|gato|n","cow|vaca|n","pig|cerdo|n","chicken|pollo|n","mouse|ratón|n","snake|serpiente|n","bear|oso/soportar|n","seed|semilla|n","fruit|fruta|n",
  "apple|manzana|n","banana|plátano|n","vegetable|verdura|n","potato|patata|n","tomato|tomate|n","onion|cebolla|n","carrot|zanahoria|n","rice|arroz|n","cake|pastel/tarta|n","pizza|pizza|n",
  "ice|hielo|n","milk|leche|n","butter|mantequilla|n","plate|plato|n","knife|cuchillo|n","fork|tenedor|n","spoon|cuchara|n","bottle|botella|n","bag|bolsa|n","clock|reloj|n",
  "phone|teléfono|n","computer|computadora/ordenador|n","television|televisión|n","radio|radio|n","camera|cámara|n","photo|foto|n","movie|película|n","concert|concierto|n","ticket|boleto|n","train|tren/entrenar|n",
  // ——— 701–750 ———
  "bus|autobús|n","taxi|taxi|n","bicycle|bicicleta|n","plane|avión|n","subway|metro|n","traffic|tráfico|n","bridge|puente|n","tower|torre|n","museum|museo|n","library|biblioteca|n",
  "theater|teatro|n","studio|estudio|n","factory|fábrica|n","guest|invitado|n","crowd|multitud|n","police|policía|n","soldier|soldado|n","president|presidente|n","king|rey|n","queen|reina|n",
  "god|dios|n","soul|alma|n","cross|cruz/cruzar|n","battle|batalla|n","weapon|arma|n","gun|pistola|n","bomb|bomba|n","enemy|enemigo|n","peace|paz|n","freedom|libertad|n",
  "justice|justicia|n","news|noticias|n","newspaper|periódico|n","magazine|revista|n","article|artículo|n","message|mensaje|n","text|texto/mensaje|n","address|dirección|n","bill|cuenta/ley|n","coin|moneda|n",
  "duty|deber|n","wish|deseo|n","luck|suerte|n","accident|accidente|n","mistake|error|n","excuse|excusa|n","reason|razón|n","cause|causa|n","effect|efecto|n","proud|orgulloso|adj",
  // ——— 751–800 ———
  "honest|honesto|adj","brave|valiente|adj","calm|calma/tranquilo|adj","angry|enojado/enfadado|adj","afraid|asustado|adj","nervous|nervioso|adj","excited|emocionado|adj","bored|aburrido|adj","shy|tímido|adj","polite|educado|adj",
  "rude|grosero|adj","lazy|perezoso|adj","smart|inteligente|adj","stupid|estúpido|adj","wise|sabio|adj","fair|justo/feria|adj","cruel|cruel|adj","gentle|suave|adj","noisy|ruidoso|adj","spicy|picante|adj",
  "hot|caliente|adj","warm|cálido|adj","cool|fresco/genial|adj","dry|seco|adj","dirty|sucio|adj","empty|vacío|adj","soft|blando|adj","narrow|estrecho|adj","thick|grueso|adj","flat|plano/piso|adj",
  "round|redondo|adj","square|cuadrado|adj","straight|recto|adj","sharp|afilado|adj","smooth|liso|adj","rough|áspero|adj","bright|brillante|adj","silver|plata|n","brown|marrón|adj","pink|rosa|adj",
  "gray|gris|adj","color|color|n","paint|pintar|v","brush|cepillo|n","tear|rasgar|v","fix|arreglar|v","repair|reparar|v","broken|roto|adj","piece|pedazo|n","row|fila|n",
  // ——— 801–850 ———
  "column|columna|n","space|espacio|n","spot|lugar|n","zone|zona|n","land|tierra/suelo|n","soil|suelo|n","stone|piedra|n","sand|arena|n","mud|barro|n","pool|piscina|n",
  "lake|lago|n","beach|playa|n","mountain|montaña|n","valley|valle|n","desert|desierto|n","forest|bosque|n","cave|cueva|n","coast|costa|n","wave|ola|n","flood|inundación|n",
  "storm|tormenta|n","thunder|trueno|n","lightning|relámpago|n","fog|niebla|n","temperature|temperatura|n","degree|grado|n","weather|clima|n","forecast|pronóstico|n","autumn|otoño|n","spring|primavera/muelle|n",
  "winter|invierno|n","holiday|fiesta/vacaciones|n","birthday|cumpleaños|n","gift|regalo|n","present|presente|n","wedding|boda|n","funeral|funeral|n","silence|silencio|n","sound|sonido|n","rhythm|ritmo|n",
  "drum|tambor|n","guitar|guitarra|n","piano|piano|n","violin|violín|n","singer|cantante|n","actor|actor|n","artist|artista|n","poet|poeta|n","author|autor|n","reader|lector|n",
  // ——— 851–900 ———
  "class|clase|n","lesson|lección|n","exam|examen|n","grade|nota|n","score|puntuación|n","campus|campus|n","university|universidad|n","professor|profesor|n","subject|asignatura|n","history|historia|n",
  "geography|geografía|n","math|matemáticas|n","physics|física|n","chemistry|química|n","biology|biología|n","art|arte|n","hobby|afición|n","toy|juguete|n","doll|muñeca|n","ball|pelota|n",
  "race|carrera|n","match|partido|n","player|jugador|n","coach|entrenador|n","winner|ganador|n","loser|perdedor|n","referee|árbitro|n","track|pista|n","medal|medalla|n","prize|premio|n",
  "champion|campeón|n","hero|héroe|n","legend|leyenda|n","myth|mito|n","ghost|fantasma|n","monster|monstruo|n","magic|magia|n","nightmare|pesadilla|n","wake|despertar|v","rest|descanso|n",
  "relax|relajarse|v","fun|diversión|n","joke|chiste|n","cry|llorar|v","scream|grito|n","whisper|susurrar|v","shout|gritar|v","kiss|beso|n","hug|abrazo|n","grab|agarrar|v",
  // ——— 901–950 ———
  "throw|lanzar|v","catch|atrapar|v","kick|patear|v","push|empujar|v","lift|levantar|v","carry|llevar|v","send|enviar|v","reply|responder|v","pronounce|pronunciar|v","mean|significar|v",
  "refer|referirse|v","suggest|sugerir|v","propose|proponer|v","refuse|rechazar|v","reject|denegar|v","disagree|discrepar|v","argue|discutir|v","complain|quejarse|v","blame|culpar|v","forgive|perdonar|v",
  "apologize|disculparse|v","thank|agradecer|v","support|apoyar|v","protect|proteger|v","defend|defender|v","attack|atacar|v","destroy|destruir|v","damage|daño|n","burn|quemar|v","melt|derretir|v",
  "freeze|congelar|v","boil|hervir|v","cook|cocinar|v","bake|hornear|v","drink|beber|v","bite|morder|v","chew|masticar|v","swallow|tragar|v","taste|probar|v","smell|oler|v",
  "listen|escuchar|v","stare|mirar fijamente|v","observe|observar|v","examine|examinar|v","search|buscar|v","find|encontrar|v","seek|procurar|v","discover|descubrir|v","invent|inventar|v","create|crear|v",
  // ——— 951–1000 ———
  "imagine|imaginar|v","suppose|suponer|v","guess|adivinar|v","understand|entender|v","define|definir|v","translate|traducir|v","repeat|repetir|v","practice|practicar|v","teach|enseñar|v","study|estudiar|v",
  "prefer|preferir|v","doubt|dudar|v","fear|miedo|n","courage|coraje|n","pride|orgullo|n","honor|honor|n","glory|gloria|n","wealth|riqueza|n","poverty|pobreza|n","value|valor|n",
  "worth|valía|n","loss|pérdida|n","income|ingreso|n","rich|rico|adj","cheap|barato|adj","expensive|caro|adj","busy|ocupado|adj","lonely|solitario|adj","risk|riesgo|n","danger|peligro|n",
  "secure|seguro|adj","careful|cuidadoso|adj","careless|descuidado|adj","responsible|responsable|adj","weak|débil|adj","healthy|saludable|adj","sick|enfermo|adj","headache|dolor de cabeza|n","medicine|medicina|n","pill|pastilla|n",
  "nurse|enfermero|n","patient|paciente|n","clinic|clínica|n","cure|curar|v","heal|sanar|v","exercise|ejercicio|n","diet|dieta|n","hungry|hambriento|adj","thirsty|sediento|adj","curious|curioso|adj"
];

// The words most used at work: meetings, HR, business and tech.
window.DAILY_WORDS_WORK = [
  // ——— meetings & projects ———
  "meeting|reunión|n","agenda|agenda|n","deadline|fecha límite|n","report|informe/reporte|n","budget|presupuesto|n","invoice|factura|n","client|cliente|n","customer|cliente|n","project|proyecto|n","team|equipo|n",
  "manager|gerente|n","employee|empleado|n","interview|entrevista|n","hire|contratar|v","salary|salario/sueldo|n","resume|currículum/curriculum/reanudar/continuar|n","contract|contrato|n","proposal|propuesta|n","stakeholder|parte interesada|n","priority|prioridad|n",
  "milestone|hito/meta|n","feedback|retroalimentación|n","schedule|horario/calendario|n","appointment|cita|n","presentation|presentación|n","workshop|taller|n","training|capacitación/entrenamiento|n","seminar|seminario|n","remote|remoto|adj","hybrid|híbrido|adj",
  "overtime|horas extras|n","vacation|vacaciones|n","colleague|colega/compañero|n","supervisor|supervisor|n","department|departamento|n","branch|sucursal/rama|n","headquarters|sede central|n","shift|turno|n","payroll|nómina|n","task|tarea|n",
  "goal|meta/gol|n","target|objetivo|n","scope|alcance|n","status|situación/estado|n","blocker|obstáculo|n","update|actualización/actualizar|n","upgrade|mejora|n","release|lanzamiento|n","launch|lanzar|v","deploy|desplegar|v",
  // ——— tech ———
  "deployment|despliegue|n","server|servidor|n","database|base de datos|n","software|software|n","hardware|hardware|n","network|red|n","password|contraseña|n","backup|copia de seguridad|n","bug|error/fallo|n","feature|función/característica|n",
  "code|código/codificar|n","algorithm|algoritmo|n","cache|caché|n","bandwidth|ancho de banda|n","latency|latencia|n","firewall|cortafuegos|n","encryption|cifrado/encriptación|n","dashboard|panel|n","log|registro/registrar|n","metric|métrica|n",
  "spreadsheet|hoja de cálculo|n","laptop|portátil|n","charger|cargador|n","headset|auriculares/cascos|n","inbox|bandeja de entrada|n","spam|correo basura|n","attachment|adjunto|n","signature|firma|n","thread|hilo|n","repository|repositorio|n",
  "merge|fusionar|v","debug|depurar|v","sprint|sprint|n","backlog|cola de tareas|n","standup|reunión diaria|n","retro|retrospectiva/antiguo|n","demo|demostración|n","deliverable|entregable|n","audit|auditoría|n","receipt|recibo|n",
  // ——— business & finance ———
  "refund|reembolso/devolución|n","purchase|compra|n","shipping|envío|n","stock|existencias|n","supply|suministro|n","warehouse|almacén|n","delivery|entrega|n","supplier|proveedor|n","quality|calidad|n","inspection|inspección|n",
  "process|proceso/procesar|n","workflow|flujo de trabajo|n","template|plantilla|n","document|documento|n","file|archivo/archivar|n","folder|carpeta|n","keyboard|teclado|n","screen|pantalla|n","monitor|monitor/supervisar|n","printer|impresora|n",
  "scanner|escáner|n","whiteboard|pizarra|n","desk|escritorio|n","chair|silla|n","badge|credencial|n","elevator|ascensor|n","cafeteria|cafetería|n","corridor|pasillo|n","industry|industria|n","startup|empresa emergente|n",
  "corporation|corporación|n","executive|ejecutivo|n","director|director|n","leader|líder|n","intern|becario|n","recruit|reclutar|v","promotion|ascenso/promoción|n","bonus|bono/premio|n","pension|pensión|n","insurance|seguro|n",
  "loan|préstamo|n","mortgage|hipoteca|n","tax|impuesto|n","debt|deuda|n","savings|ahorros|n","cash|efectivo|n","transaction|transacción|n","payment|pago|n","revenue|ingresos|n","expense|gasto|n",
  "profit|beneficio/ganancia|n","quarter|trimestre/cuarto|n","annual|anual|adj","monthly|mensual|adj","weekly|semanal|adj","daily|diario|adj","summary|resumen|n","outline|esquema|n","draft|borrador|n","revision|revisión|n",
  // ——— office & HR ———
  "review|repaso/reseña|n","approval|aprobación|n","authorize|autorizar|v","regulation|regulación|n","license|licencia|n","patent|patente|n","privacy|privacidad|n","security|seguridad|n","threat|amenaza|n","incident|incidente|n",
  "outage|interrupción|n","alert|alerta|n","notification|notificación|n","channel|canal|n","contact|contacto/contactar|n","conference|conferencia|n","webinar|webinar|n","owner|responsable/dueño|n","attendee|asistente|n","participant|participante|n",
  "invitation|invitación|n","calendar|calendario|n","postpone|posponer|v","cancel|cancelar|v","confirm|confirmar|v","attend|asistir|v","organize|organizar|v","coordinate|coordinar|v","collaborate|colaborar|v","cooperate|cooperar|v",
  "contribute|contribuir|v","accomplish|lograr|v","achieve|alcanzar|v","succeed|triunfar/tener éxito|v","improve|mejorar|v","optimize|optimizar|v","analyze|analizar|v","evaluate|evaluar|v","assess|valorar|v","negotiate|negociar|v",
  "convince|convencer|v","deal|trato|n","partnership|asociación|n","merger|fusión|n","investment|inversión|n","invest|invertir|v","shareholder|accionista|n","entrepreneur|emprendedor|n","design|diseñar/diseño|v","strategy|estrategia|n"
];

// The study deck: 1000 common words with a work word every 5 slots, so the
// sector vocabulary shows up from day one instead of piling up at the end.
window.DAILY_WORDS = (function () {
  const POS_ES = {
    art: "artículo", det: "determinante", pron: "pronombre", prep: "preposición",
    conj: "conjunción", n: "sustantivo", v: "verbo", adj: "adjetivo",
    adv: "adverbio", num: "número", interj: "interjección"
  };
  const parse = (s, id, work) => {
    const p = String(s).split("|");
    const pos = (p[2] || "n").trim();
    return {
      id,
      en: (p[0] || "").trim(),
      es: (p[1] || "").trim(),
      pos,
      posEs: POS_ES[pos] || POS_ES.n,
      work: !!work
    };
  };
  const common = (window.DAILY_WORDS_COMMON || []).map((s, i) =>
    parse(s, "dw" + String(i + 1).padStart(4, "0"), false));
  const work = (window.DAILY_WORDS_WORK || []).map((s, i) =>
    parse(s, "dw" + String(common.length + i + 1).padStart(4, "0"), true));
  const deck = [];
  let w = 0;
  common.forEach((item, i) => {
    deck.push(item);
    if (w < work.length && (i + 1) % 5 === 0) deck.push(work[w++]);
  });
  while (w < work.length) deck.push(work[w++]);
  return deck;
})();
