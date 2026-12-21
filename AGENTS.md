# AGENTS.md — `cert-sim` Engineering & Editorial Contract

Este documento define la arquitectura, reglas de seguridad, disciplina anti-alucinaciones y contrato visual de **`cert-sim`**. Todo cambio propuesto por agentes o colaboradores humanos debe respetar estas reglas sin excepción.

---

## 1. Visión y Alcance Estricto de Producto

`cert-sim` es un motor reutilizable, bilingüe (**`ES / EN`**) y verificable de **simulación de exámenes de certificación técnica**, desplegado en **Cloudflare Workers** (Static Assets + Hono) con ejecución **100% en memoria** y política estricta **Zero-PII**.

- **Estrictamente simulador de examen:** sin artículos, guías largas ni material didáctico extra. Únicamente preguntas tipo examen, retroalimentación verificada (hecho verificado + por qué la correcta es correcta y cada distractor es falso) y enlace directo a la documentación oficial del proveedor.
- **Arquitectura multi-track (`src/tracks/`):** arranca con **HashiCorp Certified: Terraform Associate (004)** sobre **Terraform 1.12** (`terraform-004`), dejando el contrato listo para agregar nuevos exámenes y niveles de acceso (`accessTier: 'free' | 'pro'`).
- **Stack ligero:** Vite + React + TypeScript estricto + Tailwind CSS v4 + Hono + Zod + Vitest + Lucide icons. Cero librerías externas de i18n y cero frameworks pesados de UI.

---

## 2. Reglas Anti-Alucinaciones y Política Editorial English-First

### 2.1 Official Docs Only (Cero Exam Dumps, Cero URLs Inventadas)
- **Cero *exam dumps*:** todas las preguntas deben ser 100% originales, redactadas a partir del *blueprint* oficial y la documentación oficial vigente del proveedor.
- **Cero preguntas sin respaldo oficial:** cada `ExamQuestion` debe citar una `officialDocUrl` real que pertenezca a `track.allowedDocPrefixes` (lista blanca HTTPS obligatoria) y un `objectiveId` existente en el blueprint del track.
- **Cero URLs inventadas:** cada URL oficial declarada en `blueprint.ts` y `seedQuestions.ts` debe pasar la verificación de esquema (`npm run verify:bank`) y auditoría HTTP `200 OK` (`npm run verify:links`).

### 2.2 Regla Editorial English-First y Redacción Natural en Español
- **Redacta siempre primero en inglés técnico natural** (`en`), alineado fielmente a la terminología real de HashiCorp (o del proveedor del track correspondiente): enunciado (`prompt`), opciones (`options`), hecho verificado (`verifiedFact`) y explicación (`explanation`).
- **Traduce al español (`es`) con precisión técnica**, sin sobre-traducir términos oficiales del ecosistema ni comandos CLI. Mantener en su forma técnica estándar términos como: `state`, `backend`, `provider`, `workspace`, `drift`, `lifecycle`, `ephemeral`, `write-only`, `plan`, `apply`, bloques HCL (`moved`, `removed`, `import`, `check`, `cloud`, `required_providers`, `variable`, `output`, `data`, `resource`, `module`) y comandos CLI (`terraform init`, `terraform plan`, `terraform apply`, `terraform state`, `TF_LOG`, etc.).
- **Redacción natural en español (sin calcos literales del inglés):**
  - En preguntas `true-false`, **jamás** usar calcos literales como `"Falso es correcto"`, `"Verdadero es correcto"`, `"Falso es incorrecto"` o `"Verdadero es incorrecto"`. Usar redacción natural como `"La respuesta correcta es Falso:"` o `"La respuesta correcta es Verdadero:"` y explicar claramente por qué la afirmación es falsa o verdadera.
  - Respetar concordancia de género (`"La opción A es correcta"`, nunca `"Opción A es correcto"` ni `"Opción B es incorrecto"`).
  - Estas reglas se aplican de forma automática en `npm run verify:bank` mediante el linter editorial (`src/shared/editorialLinter.ts`).
- Cada explicación (`explanation`) debe justificar explícitamente **por qué la opción o conjunto de opciones correctas es válido** y **por qué cada distractor es incorrecto**.

### 2.3 Diseño de Bancos Multi-Examen (`examSet`) y Cero Duplicados
- Cada track puede escalar hasta **3 exámenes completos independientes** (`examSet: 1 | 2 | 3`) de **60 preguntas verificadas por set** (hasta 180 preguntas por track).
- **Cero repetición de conceptos entre sets:** no se permite duplicar enunciados ni reciclar el mismo concepto o `verifiedFact` entre preguntas del mismo track (incluyendo entre `examSet: 1`, `2` y `3`).
- Esta disciplina se verifica automáticamente en `npm run verify:bank` mediante `src/shared/duplicateDetector.ts` (duplicados exactos, casi-duplicados con similitud Jaccard `>= 0.60` en `en`/`es` y conceptos repetidos dentro del mismo dominio con similitud `>= 0.70` en `verifiedFact.en`).

---

## 3. Reglas de Seguridad No Negociables

### 3.1 Cero llamadas HTTP salientes en el Worker
- El Worker (`src/worker/`) opera 100% en memoria. **Prohibido** invocar `fetch()` hacia dominios externos, APIs de terceros, telemetría externa o servicios de IA desde `src/worker/` o `src/`.
- La única llamada de red saliente permitida en el repositorio existe exclusivamente en el script CLI de auditoría `scripts/verify-doc-links.mjs` (ejecutado en CI o localmente por mantenedores, nunca en runtime).

### 3.2 Política estricta Zero-PII
- **Cero PII:** nunca recolectar, registrar ni devolver direcciones IP, `User-Agent`, correos, identificadores de usuario, cookies ni tokens.
- La única clave permitida en `localStorage` en Fase 1 es `cert-sim-lang`, almacenando exclusivamente el enum cerrado `'es' | 'en'`.
- Las respuestas de error del Worker deben ser genéricas y estructuradas, sin exponer *stack traces* ni detalles internos.

### 3.3 Cabeceras defensivas y protección XSS / CWE-1236
- `public/_headers` y `src/worker/middleware/securityHeaders.ts` deben mantener CSP estricta (`default-src 'self'`, `script-src 'self'`, `style-src 'self' 'unsafe-inline'`, `connect-src 'self'`, `frame-ancestors 'none'`, `object-src 'none'`), HSTS, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer` y `Permissions-Policy`.
- **Cero `dangerouslySetInnerHTML`** en toda la base de código.
- El exportador CSV de Udemy (`src/shared/udemyCsv.ts` / `scripts/export-udemy-csv.mjs`) debe neutralizar inyección de fórmulas CSV (**CWE-1236**: prefijos `=`, `+`, `-`, `@`, `\t`, `\r`, incluso tras espacios o caracteres de control iniciales).

### 3.4 Gobernanza de Bindings de Cloudflare
- En Fase 1 (`v0.1.0`), `wrangler.jsonc` **no debe declarar bindings falsos ni especulativos** (D1, KV, R2, Turnstile, Queues, etc.) y debe conservar `"previews": {}` vacío.
- Nunca introducir nuevos bindings sin documentarlos primero en `README.md` (Threat Model) y en este `AGENTS.md`.

---

## 4. Estándares de Código (TypeScript Estricto)

- Mantener activos `strict: true`, `noUncheckedIndexedAccess: true`, `noImplicitOverride: true`, `exactOptionalPropertyTypes: true`, `noUnusedLocals: true` y `noUnusedParameters: true`.
- **Prohibiciones absolutas** en todo `src/` y `tests/`:
  - Cero `any`
  - Cero `@ts-ignore`
  - Cero `@ts-expect-error`
  - Cero `dangerouslySetInnerHTML`
- Mantener separados los entornos de tipos (`tsconfig.app.json`, `tsconfig.worker.json`, `tsconfig.node.json`).

---

## Brand & UI Tokens (Suite Contract)

`cert-sim` comparte identidad visual formalizada con toda la suite (`header-lens`, `ci-lens`):

- **Modo visual:** *Dark-first* exclusivo en pantalla (sin selector de tema claro/oscuro), manteniendo `@media print` en paleta clara de alto contraste en `src/index.css`.
- **Variables CSS obligatorias en `:root` (`src/index.css`):**
  - Superficies: `--bg-canvas: #090d0f`, `--bg-surface: #0f1519`, `--bg-elevated: #0b1013`
  - Bordes: `--border-subtle: #1e2930`, `--border-hover: #2d3d47`
  - Texto: `--text-primary: #f1f5f9`, `--text-secondary: #94a3b8`, `--text-muted: #64748b`
  - Acentos semánticos: `--accent-primary: #10b981`, `--accent-hover: #059669`, `--accent-warn: #f59e0b`, `--accent-danger: #f43f5e`, `--accent-info: #38bdf8`
- **Header estándar de la suite:** a la izquierda, ícono enmarcado + `cert-sim v0.1.0`; a la derecha, selector compacto **`ES | EN`** y badge `API ok` (sin desbordar en móviles desde `360 px`).
- **Footer estándar de la suite:** incluye `cert-sim v0.1.0`, aviso claro de simulador independiente no afiliado oficialmente a HashiCorp ni a los proveedores listados, y enlaces discretos (`rel="noopener noreferrer"`) al repositorio (`https://github.com/caceresmynor/cert-sim`) y a las herramientas hermanas (`https://header-lens.caceresmynor.workers.dev` y `https://ci-lens.caceresmynor.workers.dev`).
