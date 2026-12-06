// Tech stack vocabulary — matched to YOUR actual stack (Next.js, NestJS, Prisma, Redis, BullMQ, Stripe, Expo)
window.TECH_STACK = [
  // ===== Next.js =====
  { id:"ts01", term:"Server Component", cat:"Next.js", es:"Componente de servidor (RSC)", example:"Server Components run on the server and ship zero JS to the client.", why:"Core concept of Next.js 13+ App Router. You'll say this daily.", ce:"B1" },
  { id:"ts02", term:"Client Component", cat:"Next.js", es:"Componente de cliente", example:"Mark it 'use client' when you need useState or onClick.", why:"The counterpart to Server Components.", ce:"B1" },
  { id:"ts03", term:"hydration", cat:"Next.js", es:"hidratación", example:"Hydration is when React attaches event handlers to server-rendered HTML.", why:"Common Next.js interview topic.", ce:"B1" },
  { id:"ts04", term:"SSR", cat:"Next.js", es:"renderizado en el servidor", example:"We use SSR for the dashboard so data is fresh on every request.", why:"Server-Side Rendering.", ce:"B1" },
  { id:"ts05", term:"SSG", cat:"Next.js", es:"generación estática", example:"The marketing pages are SSG — built at deploy time.", why:"Static Site Generation.", ce:"B1" },
  { id:"ts06", term:"ISR", cat:"Next.js", es:"regeneración estática incremental", example:"ISR revalidates the product page every 60 seconds.", why:"Incremental Static Regeneration — Next.js specific.", ce:"B2" },
  { id:"ts07", term:"App Router", cat:"Next.js", es:"enrutador de app", example:"We migrated from Pages Router to the App Router last quarter.", why:"The new Next.js routing system with folders.", ce:"B1" },
  { id:"ts08", term:"Route Handler", cat:"Next.js", es:"manejador de ruta", example:"I added a route handler for the Stripe webhook in app/api.", why:"API routes in App Router (app/api/*/route.ts).", ce:"B1" },
  { id:"ts09", term:"Server Action", cat:"Next.js", es:"acción de servidor", example:"Server Actions let you call server functions directly from components.", why:"New Next.js feature for mutations without API routes.", ce:"B2" },
  { id:"ts10", term:"middleware", cat:"Next.js", es:"middleware", example:"The middleware checks the JWT before rendering the admin routes.", why:"Runs before requests complete — auth, redirects, rewrites.", ce:"B1" },
  { id:"ts11", term:"Suspense boundary", cat:"Next.js", es:"límite de Suspense", example:"Wrap the slow list in a Suspense boundary so the page streams.", why:"For streaming SSR and loading states.", ce:"B2" },
  { id:"ts12", term:"streaming", cat:"Next.js", es:"streaming", example:"Streaming sends HTML chunks as they're ready instead of waiting.", why:"Performance feature of Next.js.", ce:"B2" },
  { id:"ts13", term:"edge runtime", cat:"Next.js", es:"runtime de borde", example:"The geolocation middleware runs on the edge runtime.", why:"Runs code at CDN nodes, close to the user.", ce:"B2" },
  { id:"ts14", term:"revalidate", cat:"Next.js", es:"revalidar", example:"We call revalidatePath after the mutation so the UI updates.", why:"Cache invalidation in Next.js.", ce:"B2" },

  // ===== React =====
  { id:"ts15", term:"useEffect cleanup", cat:"React", es:"limpieza de useEffect", example:"Return a cleanup function to clear the interval on unmount.", why:"Classic React bug source and interview question.", ce:"B1" },
  { id:"ts16", term:"memoization", cat:"React", es:"memoización", example:"We memoize the expensive list so it doesn't re-render on every keystroke.", why:"React.memo, useMemo, useCallback.", ce:"B1" },
  { id:"ts17", term:"controlled component", cat:"React", es:"componente controlado", example:"The input is a controlled component — its value comes from state.", why:"Forms in React.", ce:"B1" },
  { id:"ts18", term:"context", cat:"React", es:"contexto", example:"We put the theme in context so any component can read it.", why:"Avoids prop drilling.", ce:"B1" },
  { id:"ts19", term:"prop drilling", cat:"React", es:"perforación de props", example:"Prop drilling is passing props through five layers — use context instead.", why:"Common React anti-pattern discussion.", ce:"B1" },
  { id:"ts20", term:"key prop", cat:"React", es:"prop key", example:"Don't use the array index as the key — it breaks reordering.", why:"Frequent React bug.", ce:"B1" },
  { id:"ts21", term:"re-render", cat:"React", es:"re-renderizado", example:"The whole list re-renders because the parent state changed.", why:"Performance discussions.", ce:"B1" },
  { id:"ts22", term:"conditional rendering", cat:"React", es:"renderizado condicional", example:"Use conditional rendering to show the loading spinner.", why:"Basic React pattern.", ce:"A2" },

  // ===== NestJS =====
  { id:"ts23", term:"module", cat:"NestJS", es:"módulo", example:"The payments module is isolated from the users module.", why:"NestJS organizational unit.", ce:"B1" },
  { id:"ts24", term:"controller", cat:"NestJS", es:"controlador", example:"The controller handles HTTP requests and delegates to the service.", why:"NestJS request layer.", ce:"B1" },
  { id:"ts25", term:"service", cat:"NestJS", es:"servicio", example:"Put the business logic in the service, not the controller.", why:"NestJS business-logic layer.", ce:"B1" },
  { id:"ts26", term:"decorator", cat:"NestJS", es:"decorador", example:"@Injectable marks a class as a provider Nest can inject.", why:"TypeScript decorators power NestJS.", ce:"B1" },
  { id:"ts27", term:"dependency injection", cat:"NestJS", es:"inyección de dependencias", example:"NestJS uses dependency injection to wire services together.", why:"Core NestJS concept.", ce:"B1" },
  { id:"ts28", term:"guard", cat:"NestJS", es:"guardia", example:"The AuthGuard checks the JWT before the route runs.", why:"NestJS auth/authorization layer.", ce:"B1" },
  { id:"ts29", term:"interceptor", cat:"NestJS", es:"interceptor", example:"The logging interceptor records every request and response.", why:"Cross-cutting concerns in NestJS.", ce:"B2" },
  { id:"ts30", term:"pipe", cat:"NestJS", es:"pipe", example:"A ValidationPipe with zod validates the body before the handler.", why:"NestJS input validation/transformation.", ce:"B2" },
  { id:"ts31", term:"DTO", cat:"NestJS", es:"DTO (objeto de transferencia)", example:"Define a DTO for every endpoint so the contract is explicit.", why:"Data Transfer Object — API contracts.", ce:"B1" },

  // ===== Prisma =====
  { id:"ts32", term:"schema.prisma", cat:"Prisma", es:"esquema de Prisma", example:"Add the new model to schema.prisma, then run migrate dev.", why:"Where you define your database models.", ce:"B1" },
  { id:"ts33", term:"migration", cat:"Prisma", es:"migración", example:"We generate a migration and review the SQL before applying it.", why:"How Prisma changes your database schema.", ce:"B1" },
  { id:"ts34", term:"Prisma Client", cat:"Prisma", es:"cliente de Prisma", example:"The Prisma Client is type-safe and generated from the schema.", why:"The query API you use in code.", ce:"B1" },
  { id:"ts35", term:"relation", cat:"Prisma", es:"relación", example:"A user has many orders — that's a one-to-many relation.", why:"Database relationships in Prisma.", ce:"B1" },
  { id:"ts36", term:"transaction", cat:"Prisma", es:"transacción", example:"Wrap the two writes in a $transaction so both succeed or both fail.", why:"Atomicity in Prisma.", ce:"B1" },
  { id:"ts37", term:"findUnique", cat:"Prisma", es:"buscar único", example:"Find the user by their unique email with findUnique.", why:"Common Prisma query.", ce:"B1" },
  { id:"ts38", term:"seed", cat:"Prisma", es:"datos de prueba (seed)", example:"Run the seed script to populate dev with sample data.", why:"Local development setup.", ce:"B1" },
  { id:"ts39", term:"N+1 problem", cat:"Prisma", es:"problema N+1", example:"The N+1 problem hit us — use include or select to fetch relations in one query.", why:"Classic performance issue with ORMs.", ce:"B2" },

  // ===== Redis / BullMQ =====
  { id:"ts40", term:"queue", cat:"Redis/BullMQ", es:"cola", example:"Email jobs go through a BullMQ queue so they don't block the request.", why:"Async job processing.", ce:"B1" },
  { id:"ts41", term:"worker", cat:"Redis/BullMQ", es:"worker", example:"The worker processes jobs from the queue independently.", why:"The process that consumes jobs.", ce:"B1" },
  { id:"ts42", term:"job", cat:"Redis/BullMQ", es:"trabajo (job)", example:"Each invoice PDF generation is a separate job.", why:"Unit of work in a queue.", ce:"B1" },
  { id:"ts43", term:"retry / backoff", cat:"Redis/BullMQ", es:"reintento / retroceso", example:"Set exponential backoff so retries don't hammer the API.", why:"Reliability patterns.", ce:"B2" },
  { id:"ts44", term:"dead letter", cat:"Redis/BullMQ", es:"cola de muertos", example:"Failed jobs after 5 retries go to the dead letter queue for inspection.", why:"Where permanently failed jobs land.", ce:"B2" },
  { id:"ts45", term:"TTL", cat:"Redis/BullMQ", es:"tiempo de vida (TTL)", example:"Set a TTL of 24 hours on the session cache.", why:"Time To Live in Redis.", ce:"B1" },
  { id:"ts46", term:"cache invalidation", cat:"Redis/BullMQ", es:"invalidación de caché", example:"Cache invalidation is one of the hard problems — delete the key on write.", why:"Famous CS quote, very interview-relevant.", ce:"B2" },
  { id:"ts47", term:"rate limiting", cat:"Redis/BullMQ", es:"limitación de tasa", example:"We use Upstash Redis for rate limiting on the public API.", why:"You literally use Upstash for this.", ce:"B1" },
  { id:"ts48", term:"pub/sub", cat:"Redis/BullMQ", es:"publica/suscribe", example:"We use Redis pub/sub to broadcast cache invalidations across instances.", why:"Real-time messaging.", ce:"B2" },

  // ===== Stripe =====
  { id:"ts49", term:"webhook", cat:"Stripe", es:"webhook", example:"Stripe sends a webhook when the payment succeeds.", why:"How Stripe notifies your server.", ce:"B1" },
  { id:"ts50", term:"idempotency key", cat:"Stripe", es:"clave de idempotencia", example:"Always send an idempotency key so retries don't double-charge.", why:"Critical Stripe concept — prevents duplicate charges.", ce:"B2" },
  { id:"ts51", term:"Payment Intent", cat:"Stripe", es:"intención de pago", example:"Create a Payment Intent on the server, confirm it on the client.", why:"Stripe's core payment object.", ce:"B1" },
  { id:"ts52", term:"Checkout Session", cat:"Stripe", es:"sesión de checkout", example:"Redirect to the Stripe-hosted Checkout Session for subscriptions.", why:"Hosted payment page.", ce:"B1" },
  { id:"ts53", term:"Customer Portal", cat:"Stripe", es:"portal de cliente", example:"Let users update their card through the Stripe Customer Portal.", why:"Self-service billing.", ce:"B1" },
  { id:"ts54", term:"signature verification", cat:"Stripe", es:"verificación de firma", example:"Verify the webhook signature so we only accept real Stripe events.", why:"Security — you must verify webhooks.", ce:"B2" },
  { id:"ts55", term:"subscription", cat:"Stripe", es:"suscripción", example:"The subscription renews on the 15th of each month.", why:"Recurring billing.", ce:"A2" },
  { id:"ts56", term:"proration", cat:"Stripe", es:"prorrateo", example:"When they upgrade mid-cycle, Stripe handles the proration.", why:"Partial billing on plan changes.", ce:"B2" },

  // ===== TypeScript =====
  { id:"ts57", term:"type guard", cat:"TypeScript", es:"guardia de tipo", example:"Use a type guard to narrow the union before accessing .id.", why:"Runtime + compile-time safety.", ce:"B1" },
  { id:"ts58", term:"generic", cat:"TypeScript", es:"genérico", example:"Write a generic API client so it works for any response type.", why:"Reusable type-safe code.", ce:"B1" },
  { id:"ts59", term:"utility type", cat:"TypeScript", es:"tipo utilitario", example:"Pick, Omit, and Partial are built-in utility types.", why:"Type transformations.", ce:"B1" },
  { id:"ts60", term:"discriminated union", cat:"TypeScript", es:"unión discriminada", example:"A discriminated union makes the request state type-safe.", why:"Great for state machines — very TS-idiomatic.", ce:"B2" },
  { id:"ts61", term:"type inference", cat:"TypeScript", es:"inferencia de tipos", example:"TypeScript infers the return type, so we rarely annotate it.", why:"Working with, not against, the compiler.", ce:"B1" },
  { id:"ts62", term:"zod validation", cat:"TypeScript", es:"validación con zod", example:"Validate the request body with zod at the boundary.", why:"You use zod — runtime validation + types.", ce:"B1" },
  { id:"ts63", term:"strict mode", cat:"TypeScript", es:"modo estricto", example:"We enabled strict mode — no more implicit any.", why:"TypeScript compiler rigor.", ce:"B1" },
  { id:"ts64", term:"type assertion", cat:"TypeScript", es:"aseveración de tipo", example:"Avoid 'as' assertions — they lie to the compiler.", why:"Common code-review comment.", ce:"B1" },

  // ===== Testing =====
  { id:"ts65", term:"unit test", cat:"Testing", es:"test unitario", example:"Write a unit test for the pure calculation function.", why:"You use Vitest.", ce:"B1" },
  { id:"ts66", term:"integration test", cat:"Testing", es:"test de integración", example:"The integration test hits the real database with a test container.", why:"Tests multiple pieces together.", ce:"B1" },
  { id:"ts67", term:"mock", cat:"Testing", es:"mock", example:"Mock the Stripe SDK so tests don't hit the real API.", why:"Test doubles.", ce:"B1" },
  { id:"ts68", term:"fixture", cat:"Testing", es:"fixture", example:"Load the fixture users before each test.", why:"Prepared test data.", ce:"B1" },
  { id:"ts69", term:"coverage", cat:"Testing", es:"cobertura", example:"Our coverage gate fails the build below 80%.", why:"Percentage of code exercised by tests.", ce:"B1" },
  { id:"ts70", term:"e2e test", cat:"Testing", es:"test end-to-end", example:"The e2e test drives the browser through the whole checkout.", why:"Full user-journey tests.", ce:"B1" },
  { id:"ts71", term:"regression", cat:"Testing", es:"regresión", example:"Add a regression test so this bug never comes back.", why:"Preventing old bugs from returning.", ce:"B1" },

  // ===== Monorepo / DevOps =====
  { id:"ts72", term:"monorepo", cat:"DevOps", es:"monorepositorio", example:"We keep the API and web in a single monorepo with turbo.", why:"You use turbo + pnpm workspaces.", ce:"B1" },
  { id:"ts73", term:"workspace", cat:"DevOps", es:"espacio de trabajo", example:"Each package is a pnpm workspace sharing the lockfile.", why:"pnpm workspaces.", ce:"B1" },
  { id:"ts74", term:"task pipeline", cat:"DevOps", es:"pipeline de tareas", example:"Turbo runs the task pipeline so build order is correct.", why:"turbo.json orchestration.", ce:"B2" },
  { id:"ts75", term:"environment variable", cat:"DevOps", es:"variable de entorno", example:"Never commit environment variables — use .env.local.", why:"Configuration management.", ce:"A2" },
  { id:"ts76", term:"secret", cat:"DevOps", es:"secreto", example:"Rotate the Stripe secret key quarterly.", why:"Sensitive configuration.", ce:"B1" },
  { id:"ts77", term:"feature flag", cat:"DevOps", es:"bandera de funcionalidad", example:"Ship the new checkout behind a feature flag.", why:"Safe releases.", ce:"B1" },
  { id:"ts78", term:"canary release", cat:"DevOps", es:"lanzamiento canario", example:"Roll out to 5% of users first with a canary release.", why:"Gradual rollout.", ce:"B2" },
  { id:"ts79", term:"rollback", cat:"DevOps", es:"revertir", example:"If error rates spike, we roll back to the previous version.", why:"Emergency response.", ce:"B1" },
  { id:"ts80", term:"observability", cat:"DevOps", es:"observabilidad", example:"Observability means logs, metrics, and traces — we use Sentry for errors.", why:"You use Sentry + Pino.", ce:"B2" },
  { id:"ts81", term:"structured logging", cat:"DevOps", es:"logging estructurado", example:"Pino gives us structured JSON logs we can filter in production.", why:"You use Pino.", ce:"B2" },
  { id:"ts82", term:"tracing", cat:"DevOps", es:"trazado", example:"Distributed tracing shows where the request spent its time.", why:"Performance debugging across services.", ce:"B2" },

  // ===== React Native / Expo =====
  { id:"ts83", term:"OTA update", cat:"Expo", es:"actualización OTA", example:"We pushed an OTA update to fix the typo without an app store release.", why:"Expo Updates — huge advantage of Expo.", ce:"B2" },
  { id:"ts84", term:"build profile", cat:"Expo", es:"perfil de build", example:"Create a preview build profile for internal testing.", why:"EAS Build configuration.", ce:"B2" },
  { id:"ts85", term:"deep link", cat:"Expo", es:"enlace profundo", example:"The push notification uses a deep link to open the right screen.", why:"Navigation from outside the app.", ce:"B1" },
  { id:"ts86", term:"push notification", cat:"Expo", es:"notificación push", example:"We send push notifications through Expo's service.", why:"You use expo-notifications.", ce:"B1" },
  { id:"ts87", term:"app store review", cat:"Expo", es:"revisión de la tienda", example:"The app store review took two days this time.", why:"Apple/Google review process.", ce:"B1" },
  { id:"ts88", term:"native module", cat:"Expo", es:"módulo nativo", example:"We needed a native module for the QR scanner.", why:"When JS isn't enough.", ce:"B2" },

  // ===== Supabase =====
  { id:"ts89", term:"Row Level Security", cat:"Supabase", es:"seguridad a nivel de fila (RLS)", example:"RLS policies make sure users only read their own rows.", why:"You use Supabase — RLS is its core security feature.", ce:"B2" },
  { id:"ts90", term:"RLS policy", cat:"Supabase", es:"política RLS", example:"The RLS policy checks auth.uid() = user_id.", why:"Row-level access rules.", ce:"B2" },
  { id:"ts91", term:"realtime", cat:"Supabase", es:"tiempo real", example:"Supabase Realtime broadcasts row changes over websockets.", why:"Live updates without polling.", ce:"B2" },
  { id:"ts92", term:"storage bucket", cat:"Supabase", es:"bucket de almacenamiento", example:"Upload avatars to the public storage bucket.", why:"File storage in Supabase.", ce:"B1" },
  { id:"ts93", term:"redirect", cat:"Next.js", es:"redirección", example:"Call redirect('/login') when the session expires.", why:"Server-side navigation in Next.js.", ce:"B1" },
  { id:"ts94", term:"lifting state", cat:"React", es:"elevar el estado", example:"Lifting state up lets the two forms share the same value.", why:"Move shared state to the closest common parent.", ce:"B1" },
  { id:"ts95", term:"provider", cat:"NestJS", es:"proveedor", example:"A provider is any class NestJS can inject into a constructor.", why:"NestJS injectable building block.", ce:"B1" },
  { id:"ts96", term:"unique constraint", cat:"Prisma", es:"restricción única", example:"A unique constraint on the email column stops duplicate signups.", why:"Database-level uniqueness rule.", ce:"B1" },
  { id:"ts97", term:"concurrency", cat:"Redis/BullMQ", es:"concurrencia", example:"We set concurrency to five so the worker doesn't overwhelm the API.", why:"How many jobs a worker runs at once.", ce:"B1" },
  { id:"ts98", term:"satisfies operator", cat:"TypeScript", es:"operador satisfies", example:"The satisfies operator checks the type without widening it.", why:"TypeScript 4.9+ feature: validate without widening.", ce:"B2" },
  { id:"ts99", term:"flaky test", cat:"Testing", es:"test inestable (flaky)", example:"The flaky test fails once every ten runs, so we quarantined it.", why:"Intermittent test — fix it or quarantine it.", ce:"B1" },
  { id:"ts100", term:"blue-green deployment", cat:"DevOps", es:"despliegue azul-verde", example:"A blue-green deployment moves traffic all at once.", why:"Zero-downtime release strategy.", ce:"B2" },
  { id:"ts101", term:"development build", cat:"Expo", es:"build de desarrollo", example:"Run a development build so you can test native modules locally.", why:"Replaces Expo Go when you need native code.", ce:"B1" },
  { id:"ts102", term:"auth token", cat:"Supabase", es:"token de autenticación", example:"The auth token expires in an hour, so refresh it in the background.", why:"Supabase Auth session credential.", ce:"B1" }
];
