# cert-sim

**Multi-track, bilingual (`ES / EN`), official-docs-backed certification exam simulator** running on **Cloudflare Workers** (Static Assets + Hono) with **100% in-memory execution** and strict **Zero-PII** architecture.

Launching with **HashiCorp Certified: Terraform Associate (004)** aligned to **Terraform 1.12**.

---

## Pure Exam Simulator Philosophy

`cert-sim` is strictly an **exam simulator**—not a blog, course portal, or study wiki:

- **Exam-style questions only:** `single-choice`, `multiple-select`, and `true-false` items with valid HCL snippets where applicable.
- **Official Docs Only (Anti-Hallucination):** Zero exam dumps, zero invented facts, and zero invented URLs. Every question and domain objective is validated against a track-level HTTPS allowlist (`allowedDocPrefixes`) and links directly to the primary official documentation page.
- **English-First Editorial Discipline:** Because the official Terraform Associate (004) exam is delivered in English (`officialExamLanguage: "en"`), every question, option, verified fact, and explanation is authored first in natural technical English and translated into Spanish without over-translating canonical technical terms (`state`, `backend`, `provider`, `workspace`, `drift`, `lifecycle`, `ephemeral`, `write-only`, HCL blocks, CLI commands).
- **Contextual Per-Question Official Language Toggle:** When browsing in Spanish on an English-language exam, each question card provides a compact **“Ver en inglés” ↔ “Ver en español”** toggle that switches only that question without changing the global UI locale or losing current selections.

---

## Architecture

```text
cert-sim/
├── src/
│   ├── shared/
│   │   ├── trackSchema.ts        # Multi-track Zod contract + examSet (1|2|3) + anti-hallucination gates
│   │   ├── editorialLinter.ts    # Automated Spanish editorial linter (anti-calque & length checks)
│   │   ├── duplicateDetector.ts  # Deterministic anti-duplicate detector (exact, Jaccard >= 0.60, domain fact >= 0.70)
│   │   └── udemyCsv.ts           # Zero-dependency Udemy Practice Test CSV exporter (CWE-1236 safe, --exam support)
│   ├── tracks/
│   │   ├── registry.ts           # Modular track registry (auto-selector UI at >= 2 tracks)
│   │   └── terraform-004/
│   │       ├── blueprint.ts      # 8 official Terraform Associate (004) domains & URLs
│   │       ├── questions/        # 8 domain modules (domain1.ts..domain8.ts) — 60 verified free questions (Exam 1)
│   │       └── index.ts
│   ├── engine/
│   │   ├── grading.ts            # Pure deterministic grading & live score summary
│   │   └── examEngine.ts         # Multi-exam-set sessions, Fisher-Yates randomization & domain diagnostics
│   ├── i18n/
│   │   ├── messages.ts           # Strictly typed ES/EN dictionary (compile-time parity)
│   │   ├── index.ts              # Defensive localStorage ("cert-sim-lang") + navigator detection
│   │   └── I18nContext.tsx
│   ├── components/               # SuiteHeader, ExamBanner, SimulatorView, ExamModeView, ExamResultsView, CoverageView, SuiteFooter
│   ├── worker/
│   │   ├── index.ts              # 100% in-memory Hono Worker (/api/health, zero outbound fetch)
│   │   └── middleware/
│   │       └── securityHeaders.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css                 # Suite Contract dark-first CSS tokens + light @media print
├── scripts/
│   ├── verify-bank.mjs           # Schema, prefix allowlist, objectiveId, editorial linter, duplicate detector & EN/ES parity
│   ├── verify-doc-links.mjs      # Native Node fetch HTTP 200 OK verifier for all officialDocUrl entries
│   └── export-udemy-csv.mjs      # CLI exporter to Udemy bulk-upload Practice Test CSV (--exam=1|2|3|all)
├── public/
│   ├── _headers                  # Strict CSP, HSTS, nosniff, DENY, no-referrer, Permissions-Policy
│   └── favicon.svg
└── tests/                        # Vitest contract, duplicate detector, i18n, grading, CSV/CWE-1236, and Worker tests
```

---

## Local Development & Verification

Requires **Node.js 22+**.

```bash
npm install
npm run dev
```

### Automated Quality & Integrity Gates

```bash
npm run typecheck         # Strict TypeScript across app, worker, and node tsconfigs
npm run verify:bank       # Zod schema + allowedDocPrefixes + objectiveId + editorial linter + duplicate detector + EN/ES parity
npm run verify:links      # HTTP 200 OK audit across every officialDocUrl
npm test                  # Vitest unit & contract test suite
npm run build             # Vite production bundle + Cloudflare Worker build
npm audit --audit-level=high
npx wrangler deploy --dry-run
```

---

## Exporting to Udemy Practice Tests CSV

Export any registered track (full bank or a specific 60-question `--exam=1|2|3`) in `en` or `es` using Udemy's 17-column bulk-upload format (`Question`, `Question Type`, `Answer Option 1..6`, `Explanation 1..6`, `Correct Response`, `Overall Explanation`, `Domain`) with built-in **CWE-1236** formula-injection neutralization:

```bash
# Print English Exam 1 CSV to stdout
npm run export:udemy -- --track=terraform-004 --locale=en --exam=1

# Write Spanish Exam 1 CSV to a file
npm run export:udemy -- --track=terraform-004 --locale=es --exam=1 --out=exports/terraform-004-es-exam-01.csv
```

---

## Adding a New Certification Track

1. Create `src/tracks/<track-slug>/blueprint.ts`, `questions/`, and `index.ts` implementing `CertificationTrack` (`src/shared/trackSchema.ts`).
2. Declare a strict HTTPS `allowedDocPrefixes` allowlist for that vendor's official documentation.
3. Set `officialExamLanguage` (`"en"` or `"es"`), tag each question with `examSet` (`1 | 2 | 3`, up to 60 questions per exam set) and `accessTier` (`"free"` or `"pro"`).
4. Register the track in `src/tracks/registry.ts`. Once 2 or more tracks are registered, the UI automatically renders the track selector in the exam banner.
5. Run `npm run verify:bank`, `npm run verify:links`, and `npm test` to verify 100% schema, domain coverage, zero duplicates, and live HTTP `200 OK` link compliance.

---

## Threat Model & Security Posture

| Control | Implementation |
| --- | --- |
| **Zero Outbound HTTP in Runtime** | The Cloudflare Worker (`src/worker/`) performs zero `fetch()` calls. `connect-src 'self'` is enforced in `public/_headers`. |
| **Zero-PII** | No user accounts, cookies, IP logging, `User-Agent` logging, or analytics. Browser storage is strictly limited to `cert-sim-lang` (`'es' \| 'en'`) and optional local in-progress exam recovery (`cert-sim-exam-v1:<trackId>`). |
| **Zero Speculative Bindings** | `wrangler.jsonc` declares no D1/KV/R2/Turnstile bindings and keeps `"previews": {}` empty. |
| **Strict Security Headers** | `public/_headers` and `securityHeadersMiddleware` enforce strict CSP (`default-src 'self'`, `script-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`), HSTS, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, and restrictive `Permissions-Policy`. |
| **XSS & Formula Injection Defense** | Zero `dangerouslySetInnerHTML`, zero `any`/`@ts-ignore`/`@ts-expect-error`, and strict CWE-1236 CSV neutralization for cells starting with `=`, `+`, `-`, `@`, `\t`, or `\r` (even after leading spaces/control chars). |

---

## Audio Drill MP3 Packs (`ES` / `EN`)

`cert-sim` includes a pure-language (`es` and `en`) active-recall **Audio Drill MP3** pipeline scoped by exam set (max 60 questions per exam pack) and by domain:

- **UI downloads:** Practice mode and Exam Coverage expose direct `<a target="_blank" rel="noopener noreferrer">` links to GitHub Release `audio-latest` (`<trackId>-<locale>-exam-0<E>.mp3` and `<trackId>-<locale>-domain-0<N>.mp3`) with zero runtime `fetch` calls.
- **Active-recall structure, pronunciation & mastering:** Each question reads the prompt and options, inserts a real silence pause (default `5 s`), plays a soft synthetic double-tone chime (`523.25 Hz -> 659.25 Hz`, ~`-18 dB`, disable with `--no-chime`) with `0.25 s` of air, and then announces the correct answer (`"La respuesta correcta es: opción B."` / `"Las respuestas correctas son: opción A, y opción C."`), full explanation, and verified fact. An audio-only preprocessor (`src/shared/ttsPronunciation.ts`) cleans `snake_case`, CLI flags, Terraform file extensions, and applies an editable Spanish phonetic glossary (`prováiders`, `pláguins`, `estéit`, `I, A, C`, `H, C, L`, etc.) without altering visible UI text. Domain packs are assembled losslessly in `44.1 kHz` mono WAV and exported in a single pass with podcast mastering (`highpass=f=80,loudnorm=I=-16:TP=-1.5:LRA=11`, **`96k` CBR mono `44.1 kHz`**); exam packs are concatenated with `-c copy` to prevent double compression. Questions with long HCL `codeSnippet` blocks are excluded by default (`--include-code=false`).
- **Incremental `--exam` & dual-engine synthesis (`--engine piper|edge`):**
  - **GitHub Actions (offline CPU):** Trigger `.github/workflows/generate-audio.yml` (`workflow_dispatch`, with `exam: all|1|2|3`) to synthesize mastered MP3 packs **100% offline** via `scripts/build-audio-mp3.py --engine piper` (**Piper TTS** + `ffmpeg`, defaults `en_US-lessac-medium` and `es_MX-ald-medium` with cached `.piper-voices` models) and publish to the `audio-latest` release (`--latest=false`).
  - **Local / Termux (high-quality neural voices):** Run `./scripts/publish-audio-edge.sh --exam 1` from Linux, WSL2, or Termux (Android ARM64) to generate incrementally with **`edge-tts`** (`en-US-AndrewNeural` / **`es-US-AlonsoNeural`**, optional `--rate`, `--bitrate`, `--edge-delay`, `--no-chime`) and publish directly to `audio-latest` (`--latest=false`). **Resume (`--resume`) is enabled by default** alongside pacing jitter and 7-attempt exponential backoff to survive transient `close code 1006` drops; pass **`--force`** to rebuild from scratch. Automatically sets `ESBUILD_BINARY_PATH` when a system `esbuild` binary is present.

```bash
# Dry-run Exam 1 manifest generation locally (no TTS or network required)
npm run export:audio-manifest -- --track=terraform-004 --lang=both --exam=1 --pause=5 --include-code=false --out=dist-audio/manifest.json

# Generate & publish Exam 1 high-quality edge-tts packs (resumes automatically if interrupted)
./scripts/publish-audio-edge.sh --track terraform-004 --lang both --exam 1 --pause 5 --rate +0% --bitrate 96k

# Force a clean rebuild from scratch
./scripts/publish-audio-edge.sh --track terraform-004 --lang es --exam 1 --force
```

---

## Roadmap (Phases 1–4)

- **Phase 1 (`v0.1.0` — Shipped):** Multi-track anti-hallucination schema, Terraform Associate (004) on Terraform 1.12 (8 domains, 16 verified free questions), bilingual `ES / EN` + per-question official language toggle, Exam Coverage view, Udemy CSV exporter, and Cloudflare Workers deployment baseline.
- **Phase 2A (`v0.2.0` — Shipped):** Timed Exam Mode (`60 min` countdown, pause curtain, auto-submit), mark-for-review flags, interactive 4-state question navigator with quick filters, `PASS / FAIL` verdict & 8-domain diagnostic breakdown, filtered post-exam review, and one-click *"Practice missed questions"* flow.
- **Phase 2B (`v0.3.0` — Shipped):** Automated Spanish editorial linter in `verify:bank`, modular per-domain question architecture (`questions/domain1..8.ts`), polished seed explanations, and expanded verified bank of **40 Terraform Associate (004) questions (5 per domain)** with 100% HTTP `200 OK` official docs verification.
- **Phase 3 (`v0.4.0` — Shipped):** Explicit domain question-count labels, safe `<InlineCodeText>` rendering without raw backticks, defensive Zero-PII `localStorage` persistence for active exam sessions, and dual-engine pure `ES` / `EN` **Audio Drill MP3** generation & UI download links via GitHub Releases (`audio-latest`).
- **Phase 4 (`v0.5.0` — Shipped):** Multi-exam-set architecture (`examSet: 1 | 2 | 3`), deterministic anti-duplicate detector in `verify:bank`, **Exam 1 complete with 60 verified questions** across all 8 domains (53/53 HTTP `200 OK` official doc URLs), default Fisher-Yates randomization + Shuffle/Sequential toggle in Practice mode, Exam Set selector in Exam mode, and incremental `--exam` support for Audio Drill MP3s (`exam-01.mp3`) and Udemy CSV exports.
- **Stable Release (`v1.0.0` — Current):** Complete Exam 1 (60 verified questions), Exam Mode with combined **status + domain review filter** (plus clickable domain diagnostic rows with smooth scroll and quick filter reset), centralized suite navigation (`src/config/suiteLinks.ts`), and bilingual Audio Drill MP3 packs published to `audio-latest`.

---

## Suite

`cert-sim` is part of the Cloudflare Workers engineering tools suite:

- **[Mynor Cáceres · Hub](https://caceresmynor-hub.caceresmynor.workers.dev/)** — Portfolio and suite index
- **[header-lens](https://header-lens.caceresmynor.workers.dev/)** — HTTP security headers analyzer
- **[ci-lens](https://ci-lens.caceresmynor.workers.dev/)** — CI/CD workflow diagnostics
- **[cert-sim](https://github.com/caceresmynor/cert-sim)** — Source repository

---

## Disclaimer

`cert-sim` is an independent practice simulator and is not affiliated with, endorsed by, or sponsored by HashiCorp or any other certification vendor.
