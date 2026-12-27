# English Coach 🎓

> 🇬🇧 [English](README.md) · 🇪🇸 Español

[![tests](https://github.com/JorgeMantinan/english-coach/actions/workflows/ci.yml/badge.svg)](https://github.com/JorgeMantinan/english-coach/actions/workflows/ci.yml)
[![uptime](https://github.com/JorgeMantinan/english-coach/actions/workflows/uptime.yml/badge.svg)](https://github.com/JorgeMantinan/english-coach/actions/workflows/uptime.yml)

Aplicación interactiva de aprendizaje de inglés para hispanohablantes que quieren
hablar inglés real y fluido — para el trabajo, los viajes y los escenarios.

**En producción:** https://mantienglish.amplify.app · **Privacidad:** [privacy.html](privacy.html)

## Características

- **🗣️ Conversaciones habladas** — la app te hace una pregunta **en voz alta** y
  tú respondes **en voz alta**: escucha, compara lo que has dicho con la respuesta
  modelo y puntúa los puntos clave que realmente has pronunciado, para que obtengas
  una medida de tu fluidez antes de que nadie más te escuche
- **🎤 Examen oral evaluado por IA** — tu respuesta hablada va a la IA, que
  evalúa gramática, vocabulario, fluidez y adecuación, responde en español y te
  entrega una respuesta modelo para estudiar (protegido con frase de paso: solo
  quienes les des la frase pueden hacerlo)
- **4 perfiles de aprendizaje** — Desarrollador 💻, Viajes ✈️, General 🌐 y
  Música y baile 🎭 (vocabulario de audiciones, conciertos, estudio y escenario):
  cada uno oculta las lecciones que no encajan y da forma a su propia lección diaria
- **Más de 1.000 ejercicios** en más de 20 tarjetas de lección: gramática, verbos
  compuestos (*phrasal verbs*), vocabulario tecnológico, falsos amigos, modismos,
  colocaciones, correo empresarial, comprensión auditiva, diálogos de reuniones,
  preparación de entrevistas, pronunciación y más
- **Lecciones diarias gamificadas** con XP, rachas y planificación adaptativa
  (repetición espaciada)
- **Cada respuesta se explica a sí misma** — respuesta correcta, por qué es
  correcta (EN) y la versión en español, tanto para respuestas correctas como
  incorrectas
- **Traduce todo con 🌐** — indicaciones, frases, opciones, explicaciones, pasajes
  de lectura y la frase del día, EN ⇄ ES, bajo demanda (con caché local)
- **Escucha cada opción** — cada alternativa de respuesta tiene su propio botón 🔊
  (el texto en español se lee con una voz en español)
- **Botón de retroceso (←)** — vuelve a cualquier pregunta ya respondida con su
  retroalimentación todavía en pantalla
- **📖 Diccionario** — consulta/búsqueda de todos los verbos compuestos,
  conectores, modismos, colocaciones y listas de vocabulario como en un diccionario
  real, con traducciones, ejemplos, audio y un botón de práctica
- **Exámenes cronometrados** con retroalimentación diferida, desglose por
  categorías y certificados
- **Test de nivel** que estima tu nivel MCER (A2–C1)
- **Módulo de Sonidos y Pronunciación** — vocales inglesas vs. españolas, trampas
  de consonantes, pares mínimos con audio, reglas de letras (incl. los cuatro
  sonidos de *ough*)
- **Repaso inteligente** — puntos débiles frente a elementos dominados, con
  re-práctica
- **⚙️ Ajustes** — un volumen maestro para voces y sonidos, conmutador de idioma
  EN/ES, modo oscuro
- **Sincronización en la nube** — el progreso, las notas y los informes siguen a
  tu cuenta en todos los dispositivos (AWS Amplify + Postgres, seguridad a nivel
  de fila)
- **Feed de informes para el desarrollador** — el "Informar de un problema" de
  cada usuario llega a una sola vista de administración; las notas se mantienen
  privadas por cuenta
- **Exportación/importación de progreso** como JSON
- **Atajos de teclado**: Enter (comprobar/continuar), 1–4 (elegir opción),
  Espacio (reproducir audio)
- **Voz en inglés de EE. UU.** mediante la Web Speech API — sin ficheros de
  audio externos

## Tecnología

Frontend en HTML/CSS/JavaScript puro — sin frameworks. Backend en
**AWS Amplify Gen 3**: Postgres con seguridad a nivel de fila (cuentas, progreso,
feed de informes), autenticación con Google + correo, y un endpoint
`/api/oral-grade` en el servidor donde vive la clave de la IA — nunca en el
navegador.

## Ejecutar localmente

Haz doble clic en `index.html` para el modo solo local (sin inicio de sesión),
o ejecuta la pila completa (pasarela + Postgres + servidor de desarrollo en
`localhost:3000`):

```bash
aws amplifygen3 local run
```

## Licencia

PolyForm Noncommercial1.0.0 — uso personal, educativo y no comercial gratis;
**cualquier uso comercial requiere una licencia aparte** (abre un issue para
solicitarla). Ver [LICENSE](LICENSE).

## Tests

```bash
node smoke-test.js     # data integrity + question builders (no dependencies)
npm i --no-save jsdom  # one-off, only for the UI test
node ui-test.js        # boots the real UI: sessions, feedback, back button,
                       # dictionary, translation and audio buttons
```

GitHub Actions ejecuta ambos en cada *push* y *pull request* (`ci.yml`).

## Despliegue

Producción en **AWS Amplify** — `https://mantienglish.amplify.app`
(Gen 3: sitio estático + backend en una sola app).

```bash
git push origin master                      # code to GitHub (CI runs the tests)
aws amplifygen3 deploy -e production --profile manti   # deploy to production
```

## Módulos de contenido

| Módulo | Elementos |
|---|---|
| Gramática | 151 |
| Vocabulario tecnológico | 180 |
| Verbos compuestos | 170 |
| Frases de comprensión auditiva | 96 |
| Conectores | 90 |
| Falsos amigos | 76 |
| Modismos | 70 |
| Colocaciones | 70 |
| Correo empresarial | 56 |
| Preguntas de entrevista | 76 |
| Diálogos de reuniones | 50 |
| Vocabulario de viajes | 40 |
| Vocabulario de artes escénicas | 53 |
| Pares mínimos | 20 |
| Reglas de letras | 20 |
| Sonidos de consonantes | 16 |
