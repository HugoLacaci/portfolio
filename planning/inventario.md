# Inventario de proyectos

Generado el 2026-11-27 en la Fase 1. Cada dato cita su fuente (ruta o commit). Lo que no se pudo comprobar está marcado como TODO(verificar). Los repos de los proyectos se han tratado como solo lectura.

| Proyecto | Qué es | Fechas · commits | Estado | Pública |
|---|---|---|---|---|
| TFT Lab | Web de estudio de TFT que se regenera sola desde datos oficiales | 2026-09-20 → 11-27 · 187 (22 humanos, 165 del bot de sync) | En producción | hugolacaci.github.io/tft-lab |
| Xuébàn | Web local-first para aprender chino (HSK 1–3), también japonés y coreano | 2026-10-28 → 11-16 · 28 | En producción | hugolacaci.github.io/xueban |
| Umbral | Preparación gratuita de TOEFL iBT / IELTS | 2026-10-30 · 1 (squash) | En producción, mostrar con cambios legales | hugolacaci.github.io/umbral |
| Lexa | Traductor EN↔ES de escritorio (Tauri 2 + Svelte 5 + Rust) | Sin commits, TODO(verificar) fechas | Instalador 0.1.0 compilado | No |
| Soul Esmeralda | ROM hack de Emerald: Randomlocke + Soul Link para dos jugadores | 2026-11-10 → 11-16 · 17 propios sobre 1 upstream | Jugable; prueba con dos jugadores reales pendiente | No (solo parche) |
| Pokémon X Duo | Mod de Pokémon X para Azahar con plugin 3GX y servidor | 2026-11-17 → 11-26 · 59 | Prototipo avanzado | No |
| Reminiscence / Brumaria | Juego en Essentials v21.1 con casos detectivescos | 2026-10-12 → 10-30 · 100 | Build de prueba | No (repo privado) |
| La Torre sin Cima | Roguelike en preproducción: GDD, auditorías, prompts | 2026-09-04 · 1 + cambios sin commitear | Solo diseño | No |

---

# TFT Lab — inventario

Repo local `C:\Projects\tft-lab` (remoto `HugoLacaci/tft-lab`, `git remote -v`). Inventario de solo lectura; consulta del 2026-11-27.

## Qué es / problema / para quién
- **Qué es:** sitio estático que se autoactualiza para estudiar Teamfight Tactics (guías, Trainer, Path, Lab). Evidencia: `README.md:3`.
- **Problema:** jugadores que quieren subir de Emerald/Diamond a Master+ sin un entrenamiento estructurado ni datos al día cada parche (`README.md:3`; sync cada 6 h en `.github/workflows/sync-set.yml:18`).
- **Para quién:** jugadores de TFT, desde "nunca he jugado" hasta competitivo (`README.md:7`, ruta Welcome -> Mastery).
- No es sitio de meta/estadísticas: usa la API oficial de Riot y enlaza a MetaTFT/tactics.tools (`README.md:11`).

## Stack (package.json)
Next.js 15.5 (App Router, `output: 'export'`), React 19.1, TypeScript, Tailwind v4, MDX (`@mdx-js/mdx`), Zustand, `@dnd-kit`, Radix UI, Zod 4, `@anthropic-ai/sdk` (drills IA desde el navegador), Vitest, Playwright. Sin backend ni BD (`README.md:74`).

## Funciones con evidencia (claims verificados)
- **Sitio autorregenerable: CONFIRMADO.** `scripts/sync-set.ts`, `sync-meta.ts`, `sync-patch-notes.ts`, `sync-wisps.ts`, `sync-comps.ts`; `.github/workflows/sync-set.yml` (cron `17 */6 * * *`; commit directo + redeploy si valida, issue si hay contenido obsoleto, PR si set nuevo o error duro); `.github/workflows/deploy.yml` (push a main -> GitHub Pages). 165 de 187 commits son del bot `github-actions[bot]` (`git shortlog -sn`), p. ej. `49c1eb0 chore: sync set data (Enchanted Wilds)`; automatización en `7b0c01e`, `f032eef`.
- **Trainer: CONFIRMADO.** Rutas `app/trainer/{path,puzzles,ai,daily,missed,welcome,[category]}`; `lib/curriculum.ts` (5 módulos); repetición espaciada "SM-2-lite" (commit `510a505`); pistas, solución dibujada, replays y drills IA (`6ba01b8`); escalera de puzzles (`71c8999`); drills IA en `lib/ai-drills.ts` + `app/trainer/ai/page.tsx` (cada drill pasa por `ScenarioSchema` antes de guardarse, `README.md:24`).
- **Escenarios:** 162 archivos JSON en `content/scenarios/**` (`find`), repartidos en 10 carpetas de categoría. Primeros 50 en `14d481a`.
- **Planner drag&drop + simulador Monte-Carlo: CONFIRMADO.** `app/lab/board`, `lib/sim/{engine,run,rng,geometry,stats}.ts`; `README.md:13-16` ("Simulate fight runs lib/sim N times"); commit `d1fcbd3`. El README aclara que es estimación, no el cliente del juego.
- **docs/POLICY.md: CONFIRMADO** (33 líneas): qué se construye y qué no (sin descargar vídeo de terceros, solo análisis post-partida, disclaimer de Riot).
- **packages/ontology: PARCIAL.** `packages/ontology/schema/game-state.schema.json` (fuente) -> `ts/types.ts` generado (`npm run ontology`) + validador Ajv + `deriveDecisions`; `tests/ontology.test.ts` falla si schema y tipos divergen (`README.md:28`). El modelo **Pydantic NO está generado en el repo** (no existe `packages/ontology/py/`; solo el script `ontology:py`). Commit `7c87a4e`.
- **Study Hall: CONFIRMADO.** `app/lab/study-hall`, 8 estudios de VOD en `content/studies/*.json`, 2 timelines anotadas en `content/timelines/`, editor `/lab/study-hall/annotate/<study>` (commits `aabc9db`, `a6b40cb`, `6a72db7`).
- **Oracle (agente de análisis): solo plan + M1.** `docs/PLAN.md` define M1–M10; solo M1 (ontología + fixtures) está hecho. No presentarlo como funcional.

## Tests y datos
- Vitest: 21 archivos en `tests/*.test.ts`, ~142 llamadas `it(`/`test(` (por grep, sin ejecutar; puede diferir del recuento de vitest). Playwright: 4 specs en `e2e/` (~11 casos por grep). TODO(verificar) con `npx vitest run` fuera del repo.
- CI: `.github/workflows/ci.yml`.

## Fechas y volumen
- Primer commit 2026-09-20 (`9b5ef2e`), último 2026-11-27 (`c601fbc`); 58 días activos en 11 semanas ISO; 187 commits.
- Autores: `github-actions[bot]` 165, `HEGORULES` 22 (alias del dueño, correo noreply de GitHub). Commits "de trabajo" reales: 22.

## Documentos de proceso
- `docs/PLAN.md` — plan de Oracle: hitos M1–M10 con estimaciones y preguntas abiertas.
- `docs/POLICY.md` — política de lo que se construye y lo que no.
- `docs/cdragon-schema.md` — esquema de CommunityDragon "tal como se observó" (2026-09-20).
- `README.md` — largo; documenta decisiones por función.
- **No existe CLAUDE.md, AGENTS.md ni carpeta de prompts** en este repo. La dirección a la IA solo se ve en PLAN/POLICY y en los trailers `Co-Authored-By: Claude ...` (p. ej. `c601fbc`). TODO(verificar) si hay prompts fuera del repo.
- Extractos candidatos:
  1. `docs/PLAN.md:5` — "Oracle never asserts game state it did not read from a tool result. Every factual claim carries a `{ stage, field }` evidence reference"
  2. `docs/POLICY.md:7` — "No downloading or storing third-party video. No `yt-dlp`, no stream ripping..."
  3. `docs/POLICY.md:21` — "Post-game analysis only. Nothing reads the game live, tells the player what to do while playing, or injects input."
  4. `docs/PLAN.md` (tras la tabla de hitos) — "M4 before M5 (reasoning quality is unmeasurable without the harness)" (localizar con `grep -n 'M4 before M5'`).

## La IA se equivocó y lo detecté / correcciones
- `8c7b260` Fix workflow sync-set: los secrets no se pueden usar en la condición de un step.
- `eba8731` Fix fuentes autoalojadas: el script emparejaba el comentario de subset con el @font-face anterior y los títulos caían a sans-serif.
- `c601fbc` (2026-11-27) Fix contenido curado para parche 18.7: Riot renombró DA_18_BigGrabBag etc. y el sync programado fallaba.
- `b9cc5c7` Afinado de explicaciones en 13 drills.
- `6a72db7`: tabla de XP "por nivel en el que estás", constantes corregidas (`docs/PLAN.md`, "Found on the way").
- `ebb210c` Mantener visible la unidad colocada tras corregir; validar MDX en build.
- No hay commits `revert` ni informes de auditoría separados.

## Medios grabables
URL pública: https://hugolacaci.github.io/tft-lab/ (base `/<repo>` calculada en `deploy.yml`; `curl -sI` -> 200, sin `X-Frame-Options` ni `frame-ancestors`, con `Access-Control-Allow-Origin: *`: **embebible por iframe**).
Local: `npm install` y `npm run dev` (http://localhost:3000; ejecuta antes `build-search`). Build estático: `npm run build` y `node scripts/serve-out.mjs` (TODO(verificar) puerto).
- `/trainer/path` — ruta de aprendizaje con módulos y bloqueos.
- `/trainer/puzzles` y una sesión de drill con hex-board, pista y solución dibujada.
- `/trainer/ai` — drills IA (pide clave propia; no grabar con clave visible).
- `/lab/board` — planner drag&drop + "Simulate fight" (modo Versus).
- `/lab/study-hall` y `/lab/study-hall/timeline/<matchId>` — VOD con timeline y chips de evidencia.
- Home (comps primero) y búsqueda global. Capturas ya hechas: `e2e/screenshots/board-{360,768,1440}.png` (`e2e/screenshots.spec.ts`).

## Riesgos
- Marca Riot/TFT: footer con disclaimer ("isn't endorsed by Riot Games", `components/layout/Footer.tsx`; `docs/POLICY.md`). Usa iconos de CommunityDragon espejados en `public/`: TODO(verificar) política de Riot para portfolio.
- Study Hall embebe vídeos de YouTube de streamers reales (`content/studies/*.json`); contenido de terceros, embed solo tras clic (youtube-nocookie).
- Secretos: la clave de Riot/Claude la pega el usuario y vive en `localStorage` (`README.md:24,68`); no se escaneó el repo en busca de claves: TODO(verificar).
- Sin rutas personales ni correos detectados en lo leído.


---

# Xuébàn (学伴) — inventario

Repo local `C:\CHINA\IDIOMA\xueban` (remoto `HugoLacaci/xueban`). Es **Next.js 16** (no Vite): `next.config.ts` usa `output: "export"` y `basePath` desde `NEXT_PUBLIC_BASE_PATH`. Consulta del 2026-11-27.

## Qué es / problema / para quién
- **Qué es:** app web local-first, gratuita, para aprender chino mandarín (HSK 1 -> 3), ampliada a japonés (JLPT N5) y coreano (TOPIK I). `README.md:1-3`.
- **Problema:** estudiar para el HSK con curso, ejercicios con corrección explicada, SRS (FSRS) sincronizado con Anki, diccionario, lecturas, vídeos y apuntes de clase en un solo sitio, sin cuentas ni APIs de pago (`README.md:3-5`).
- **Para quién:** hispanohablantes que estudian en una escuela de idiomas y preparan el HSK (`README.md:3`). Es en origen una herramienta personal del dueño (README cita "relatos de Hugo en Shanghái", `README.md:102`).

## Stack (package.json)
Next.js 16.4, React 19.3, TypeScript, Dexie (IndexedDB), `ts-fsrs`, Zustand, Radix UI, Tiptap (editor de apuntes), `hanzi-writer`, `pinyin-pro`, `@mlc-ai/web-llm` y `@huggingface/transformers` (tutor en el navegador), `tesseract.js`, `motion`, Zod 4, Vitest, Playwright. PWA instalable.

## Funciones con evidencia
- **Curso + gramática:** 232 lecciones en 44 unidades (`docs/COBERTURA.md:3`, generado por `npm run curriculum:coverage`, 2026-11-04); temario v2 en `c96c58c`. (El README aún habla de 71 lecciones: desfase documental.)
- **Motor de ejercicios, 20 tipos, corrección explicada:** `README.md` mapa; spec `docs/EXERCISE_BANK_SPEC.md`; banco de 45 ficheros / 3 486 ítems (`README.md:215`, marcados `reviewed: false`).
- **FSRS + Anki bidireccional (AnkiConnect), export .apkg:** `README.md` sección 2; tests `tests/unit/{fsrs,anki}.test.ts`.
- **Diccionario offline** (CC-CEDICT + HSK + escritura a mano) y **caracteres con origen y evolución** (`docs/HANZI_ORIGIN_SPEC.md`, commit `7a33762`).
- **Apuntes vivos 笔记** y **Tutor 老师** (42 role-plays escritos a mano + IA opcional local/WebGPU): `docs/NOTES_CONTENT_SPEC.md`, `docs/ROLEPLAY_SPEC.md`, commits `7a33762`, `a211b6e`, `3e24aff`.
- **Study Hall / vídeos con subtítulos interactivos:** `ca24b87`.
- **Clases grabadas de Teams -> paquetes de clase** (local, no publicadas): `6bfd2d2`, `scripts/clases/`, `tests/unit/clases-privacidad.test.ts`.
- **Multiidioma zh/ja/ko con paridad comprobada por test:** `3e12985`; `docs/MULTILANG_PLAN.md`; `docs/PARITY.md` (generado por `tests/unit/parity.test.ts`: "todas las capacidades obligatorias en los tres idiomas").
- **Rediseño visual «宣纸与墨»** con antes/después: `design/DIRECTION.md`, `design/REPORT.md` (28-oct-2026), `design/screenshots/{before,after,audit}`.

## Tests
35 ficheros `tests/unit/*.test.ts` + 6 e2e Playwright (`tests/e2e/*.spec.ts`); ~257 llamadas `it(`/`test(` por grep (sin ejecutar). TODO(verificar) recuento real.

## Fechas y volumen
- Primer commit 2026-10-28 (`7828335` scaffold), último 2026-11-16 (`c0d7c45`); 8 días activos en 4 semanas ISO; 28 commits; autor único `HEGORULES` (28). 1 188 ficheros versionados.

## Documentos de proceso
- 8 prompts del dueño en `C:\CHINA\IDIOMA\PROMPT_CLAUDE_CODE_*.md` (todos relacionados con xueban salvo que se indique): `web_chino` (234 líneas, la web completa por fases), `diseno_chino` (rediseño), `multiidioma` (zh/ja/ko), `selector_idioma` (portada), `temario_chino` (temario v2 + origen), `apuntes_tutor_chino` (484 líneas: apuntes, ejercicios, tutor), `clases_teams`, `clases_teams_auto` (clases de Teams, borrado de vídeos tras procesar).
- `AGENTS.md` en el repo: solo el bloque autogenerado de Next.js ("This is NOT the Next.js you know"); **no hay CLAUDE.md**.
- `docs/` — 12 specs: `CURRICULUM_SPEC`, `EXERCISE_BANK_SPEC`, `CONTENT_SCHEMA`, `NOTES_CONTENT_SPEC`, `ROLEPLAY_SPEC`, `HANZI_ORIGIN_SPEC`, `IA_REESTRUCTURA`, `MULTILANG_PLAN`, `PARITY` (generado), `COBERTURA` (generado), `SOURCES` (fuentes y licencias verificadas 29-oct-2026), `TEMARIO`.
- `design/DIRECTION.md` y `design/REPORT.md` — dirección de arte e informe final.
- Extractos candidatos:
  1. `C:\CHINA\IDIOMA\PROMPT_CLAUDE_CODE_web_chino.md:217-219` — "## 8. Plan de trabajo por fases (verifica al final de cada una)" / "Fase 1 – Base ... → Comprueba en el navegador."
  2. `C:\CHINA\IDIOMA\PROMPT_CLAUDE_CODE_web_chino.md:173` — "verifica que cada enlace existe con el endpoint oEmbed de YouTube antes de incluirlo; nada de enlaces inventados"
  3. `C:\CHINA\IDIOMA\PROMPT_CLAUDE_CODE_clases_teams.md:64` — "Privacidad: las grabaciones salen a mis compañeros y al profesor. Son solo para mi uso personal y no se publican nunca."
  4. `C:\CHINA\IDIOMA\PROMPT_CLAUDE_CODE_clases_teams.md:94` — "Pinyin: calcúlalo con `pinyin-pro` en la fase de la app; nunca lo inventes."
  5. `C:\CHINA\IDIOMA\xueban\tests\unit\clases-privacidad.test.ts:2` — "nunca pueden acabar en public/ (se publicaría en GitHub Pages) ni en el repositorio" (regla convertida en test).

## La IA se equivocó y lo detecté
- Solo un commit titulado corrección: `aafadfa` "Corrector: soluciones en pinyin, tonos en vivo y veredictos más justos".
- `41c4cd5` Test de privacidad: más margen de tiempo (flaky test).
- Contenido marcado `reviewed: false` y sección "Qué revisar con tu profesor" (`README.md:202-219`): la IA no se da por validada; `docs/COBERTURA.md:5` avisa "no cotejada con el PDF oficial (fuente de terceros)".
- `design/screenshots/audit` + `design/REPORT.md` (auditoría visual). `PROMPT_CLAUDE_CODE_selector_idioma.md:16` anota que la ruta "nunca se ha revisado visualmente".

## Medios grabables
URL pública: https://hugolacaci.github.io/xueban/ (basePath `/xueban` en `.github/workflows/pages.yml:40`; `curl -sI` -> 200, sin `X-Frame-Options` ni `frame-ancestors`: **embebible**).
Local: `npm install` -> `npm run data:build` (descarga datos, minutos, requiere internet) -> `npm run dev` -> http://localhost:3000 (`README.md` sección 1). Capturas automáticas: `npm run screenshots`.
- `/` portada «Tres puertas» y selector de idioma; `/?elegir=1`.
- `/zh/...` Hoy, mapa del curso, lección, Practicar (ejercicio con corrección), Flashcards, Diccionario (escritura a mano), Caracteres/origen, Vídeos con subtítulos, Apuntes, Tutor. Las rutas exactas bajo `app/[lang]/` (TODO(verificar) nombres).
- `/design?lang=zh|ja|ko` — guía viva de diseño (`README.md`).

## Riesgos
- **Privacidad (verificado 2026-11-27):** el repo solo versiona 9 archivos `content/zh/notes/*.json` con 144 notas de gramática del curso (clasificadores, contrastes, errores). Las clases grabadas y el cuaderno personal viven en local (`/clases/` en .gitignore) y en IndexedDB del navegador. El README menciona rutas personales: no enseñarlo en cámara. El dueño quiere mostrar la función de apuntes como algo práctico.
- **Rutas personales** en README (`C:\CHINA\IDIOMA\xueban`, `Chino_HSK1_Hugo.apkg`): no mostrar el README tal cual.
- **Legal:** datos de terceros (CC-CEDICT, Tatoeba, Make Me a Hanzi, HSK de terceros): licencias en `docs/SOURCES.md` y página Créditos; `README.md` usa `yt-dlp` para vídeos (política de YouTube): TODO(verificar) antes de destacarlo.
- Secretos: `.env.example` versionado (sin `.env`); claves opcionales (KRDICT, Gemini/Groq) en `.env.local`/navegador. No se encontraron correos en ficheros versionados (`git grep`).
- Claim a ajustar: título "HSK1" pero el alcance real es HSK 1–3 + ja/ko.


---

# Umbral — inventario (con revisión de riesgo legal)

Repo local `C:\CHINA\PRACTICA INGLES\web` (remoto `HugoLacaci/umbral`). Vite + React. Consulta del 2026-11-27.

## Qué es / problema / para quién
- **Qué es:** web gratuita para preparar TOEFL iBT (formato 2026) e IELTS Academic, "lo más fiel posible" al examen real (`README.md:3`).
- **Problema:** practicar con simulacros, informe tipo score report y feedback sin pagar plataformas; requisitos de universidad precargados (SJTU, KAIST) (`docs/DECISIONES.md`).
- **Para quién:** el dueño y "tu amiga" (`README.md`, pasos de publicación); dos personas, sin backend (`docs/DECISIONES.md`, exportar/importar progreso).

## Stack (package.json)
Vite 8, React 19.3, TypeScript, Tailwind 4, Radix UI, `motion`, Recharts, React Router (HashRouter, `base: './'`), Zustand, Zod 4, `marked`, PWA (`vite-plugin-pwa`). Progreso en IndexedDB. Opcional: Gemini y LanguageTool.

## Funciones con evidencia
- 4 simulacros TOEFL + 4 IELTS, banco de ~520 ejercicios (346 TOEFL / 175 IELTS), adaptatividad de 2 módulos en TOEFL: `README.md` "Contenido" (cifras del README; TODO(verificar) con conteo de `src/content`).
- Score report con TOEFL 1–6 + 0–120 + MCER e IELTS bandas: `README.md`, `src/features/exam/ExamReport.tsx`.
- Writing (analizador propio + LanguageTool + Gemini opcional) y Speaking (grabación, WPM, muletillas, Listen and Repeat F1/LCS): `README.md`, `docs/DECISIONES.md`.
- Study Room: 55 guías, AWL 570 familias, 33 mazos SM-2, 58 vídeos de YouTube (`src/content/study/videos.json`: 58 ids).
- Contenido validado con Zod + tests de coherencia (la evidencia debe aparecer literalmente en el texto): `docs/CONTENIDO.md:7-9`, `src/content/content.test.ts`.
- Tests: 4 ficheros (`content.test.ts`, `engines.test.ts`, `grading.test.ts` + 1) y ~39 llamadas `it(` por grep (sin ejecutar).

## Fechas y volumen
- **1 solo commit**: `84ecbe4` 2026-10-30 "Umbral: preparación TOEFL iBT 2026 e IELTS Academic"; 1 día activo; autor `HEGORULES`. No hay historial de iteraciones: la evidencia de proceso está en los documentos, no en git.

## Documentos de proceso
- `C:\CHINA\PRACTICA INGLES\PROMPT_CLAUDE_CODE.md` (134 líneas) — el encargo original a Claude Code.
- `docs/DECISIONES.md` (46 líneas) — registro de decisiones sin consulta con su motivo, con orden de prioridad.
- `docs/FORMATOS.md` (109) — formatos oficiales verificados el 30-10-2026 con URLs de ETS; indica dónde manda la fuente oficial sobre el encargo.
- `docs/CONTENIDO.md` (117) — esquema y reglas de calidad/legalidad.
- No hay CLAUDE.md ni AGENTS.md.
- Extractos candidatos:
  1. `docs/DECISIONES.md:3` — "Orden de prioridad aplicado cuando chocaban: gratis → fiel al examen → bonito."
  2. `C:\CHINA\PRACTICA INGLES\PROMPT_CLAUDE_CODE.md:102` — "Todo el material de examen debe ser ORIGINAL ... No copies textos, audios ni preguntas con copyright de ETS, Cambridge, British Council ni IDP."
  3. `C:\CHINA\PRACTICA INGLES\PROMPT_CLAUDE_CODE.md:120` — "Construye por fases. Después de cada fase, compila, ejecuta los tests y revisa visualmente con Playwright ... antes de pasar a la siguiente"
  4. `docs/DECISIONES.md:45` — "Contenido generado por subagentes en paralelo + 4 revisores independientes ... Los revisores corrigieron ~80 problemas (claves dudosas, huecos ambiguos, datos falsos...)"

## La IA se equivocó y lo detecté
- `docs/DECISIONES.md:45`: revisores independientes corrigieron ~80 problemas del contenido generado (claves dudosas, huecos ambiguos, datos falsos, discrepancias en modelos de Task 1). Sin hash por existir un único commit.
- `docs/FORMATOS.md:3`: "Donde la fuente oficial no coincidía con el punto de partida del encargo, manda la fuente oficial" (columna "Corrección").
- `docs/DECISIONES.md` (última fila): requisitos SJTU/KAIST "no se han verificado en las webs de las universidades: compruébalos" (límite declarado).
- No hay commits fix/revert (1 commit).

## Medios grabables
URL pública: https://hugolacaci.github.io/umbral/ (`curl -sI` -> 200, sin `X-Frame-Options` ni `frame-ancestors`: **embebible**; HashRouter, rutas `#/...`).
Local: `npm install` y `npm run dev` (http://localhost:5173); `npm run build` + `npm run preview` (http://localhost:4173); capturas: `npm run shots`. Ya hay capturas en `docs/screenshots/` (dashboard, exam IELTS reading, task1 map, score report, toefl build, passage dark, onboarding...).
- Onboarding y selección de examen; Inicio (radar, plan diario).
- Simulacro con interfaz de examen (Reading texto|preguntas con resaltador) y **score report**.
- IELTS Writing Task 1 con gráficos generados; TOEFL Build a Sentence; Speaking con grabación.
- Modo claro/oscuro, ES/EN.

## Riesgos
- Rutas personales en README (`cd "C:\CHINA\PRACTICA INGLES\web"`) y requisitos SJTU/KAIST precargados (datos personales de objetivos del dueño).
- Gemini/LanguageTool: claves solo en navegador, `.env*` en `.gitignore`. Sin secretos detectados en lo leído.

## Revisión de riesgo legal (ETS / IELTS)
**Contenido: original.** Regla explícita y repetida: `docs/CONTENIDO.md:85` ("Nada copiado de ETS, Cambridge, British Council ni IDP"), `docs/DECISIONES.md:26` (instrucciones de examen reescritas para no copiar las de ETS) y el prompt (`PROMPT_CLAUDE_CODE.md:102`). Muestras revisadas: `src/content/toefl/reading/academic-passage-1.json` (Torpor in Hummingbirds, texto propio ~180-300 palabras), `src/content/ielts/reading/pa-01.json` ("From Sand to Screen", historia del vidrio): textos de divulgación genéricos, sin señales de copia (no se comparó contra fuentes: TODO(verificar) con búsqueda de frases). El audio es TTS del navegador; no hay mp3/wav/pdf/logos versionados (`git ls-files`). `Logo.tsx` es el logo propio de Umbral.
**Material oficial:** solo enlaces a páginas de ETS/TakeIELTS (`src/content/study/resources.json`, 58 vídeos de YouTube enlazados, no copiados; 6 de ellos del canal "TakeIELTS Official"). Enlazar es aceptable.
**Marcas:** "TOEFL iBT" e "IELTS" aparecen en nombre descriptivo (`<title>Umbral — TOEFL iBT & IELTS</title>`, `index.html:17`, README, UI). Uso nominativo, pero el slogan "fiel al formato real" y "score report tipo oficial" puede sugerir equivalencia; el nombre de producto propio (Umbral) evita confusión ("sin marcas registradas", `docs/DECISIONES.md`).
**Disclaimer:** existe en `README.md:5` y en `src/features/settings/Settings.tsx:214` ("Umbral no está afiliado a ETS, British Council, IDP ni Cambridge. TOEFL e IELTS son marcas de sus respectivos propietarios. Todo el material es original"). **Solo está en Ajustes**, no en la portada/onboarding/informe.

**Veredicto: MOSTRAR CON CAMBIOS.**
1. Añadir el disclaimer visible en pantalla de inicio/onboarding y en el informe de resultados (hoy solo en Ajustes), y en el pie de la web publicada.
2. Evitar la frase "lo más fiel posible a los exámenes reales" sin matizar; usar "basado en el formato público de" y "estimación orientativa, no oficial" junto a las notas.
3. En el portfolio, no presentar las notas como equivalentes a una nota oficial; no usar logos de ETS/IELTS.
4. No mostrar capturas con el README/rutas personales ni el objetivo SJTU/KAIST si se quiere privacidad.
5. Opcional: comprobar originalidad de los textos con búsqueda de frases (TODO(verificar)).


---

# Lexa — inventario factual

## Qué es · Problema · Para quién
- Qué es: traductor EN↔ES de escritorio para Windows con ventana flotante tipo PureRef (`README.md:3-4`).
- Problema: traducir al instante en entorno de empresa (proyectos, management, consultoría) sin salir de la app en uso (`README.md:3`).
- Para quién: profesional hispanohablante que trabaja en inglés; el usuario tiene Ollama qwen3.5:9b, RTX 5070 8GB (`CLAUDE.md`, notas fase 3).

## Stack
Tauri 2 + SvelteKit SPA (adapter-static) + Svelte 5 + TS + Rust; SQLite `rusqlite` bundled; `keyring`; reqwest rustls; window-vibrancy (Mica); windows-sys (opacidad) (`CLAUDE.md` "Stack / decisiones", `src-tauri/Cargo.toml`). Licencia MIT (`package.json:15`).

## Funciones con evidencia
- Ventana flotante sin decoraciones, transparente: `src-tauri/tauri.conf.json:21-22`; Mica/opacidad/pin/bandeja: `src-tauri/src/window.rs`.
- Modos Mini/Compacto/Completo por tamaño real (520x88, 440x560, 1040x660): `CLAUDE.md` sección Layout; botones y Ctrl+1/2/3: `src/lib/components/TitleBar.svelte:24-26`.
- Atajo global traducir selección en cualquier app (copia con Ctrl+C simulado y suelta modificadores): `src-tauri/src/window.rs:160-208`.
- Hotkeys por defecto: Ctrl+Alt+Space (mostrar/minimizar) y Ctrl+Alt+T (traducir selección), configurables: `src-tauri/src/window.rs:11-12`, `src/lib/settings.svelte.ts:34-35`. Ctrl+Shift+C copiar: `src/routes/+page.svelte:88`. Tabla completa: `README.md` "Atajos".
- Nunca se oculta por blur/Esc: comentario "Esc solo cierra paneles internos. NUNCA oculta ni minimiza" `src/routes/+page.svelte:95`; regla en `CLAUDE.md` ("Ventana NUNCA se oculta por blur/Esc"). `dimOnBlur` solo atenúa (def false): `src/lib/settings.svelte.ts:33`, `src/lib/win.ts:55`.
- Modo Business: formalidad `business`, prompt "professional business register": `src-tauri/src/providers/llm.rs:192-193`; alternativas neutral/formal/colloquial/business: `llm.rs:31-32`.
- UK vs US: `variants {uk,us,ipaUk,ipaUs,note}`; DeepL EN-GB vs EN-US (`CLAUDE.md` interfaces; `llm.rs` log de eval imprime "UK: | US:" en `providers/eval_live.rs`).
- Ficha de palabra en contexto: `analyze_word` con `bestInContext` (`CLAUDE.md`), prompt `SYS_WORD` `llm.rs:26`; UI `src/lib/components/WordCard.svelte`; abrir con doble clic/Ctrl+clic `SourcePane.svelte:24-26`.
- Historial y glosario: `db.rs` (caché+historial), `HistoryPanel`, setting `glossary` inyectado en prompts solo si aparece el término (`CLAUDE.md` fase 6).
- Motores y routing: `providers/auto.rs` (enum Deepl/Llm/MyMemory, detección idioma por palabras). Regla Auto: frases→DeepL (si hay clave) si no LLM; palabras/alternativas/ficha→LLM; MyMemory respaldo (`README.md` "Motores"). Alternativas perezosas para ahorrar cuota DeepL (`CLAUDE.md`).
- Caché SQLite con caducidad: `src-tauri/src/db.rs:49,57`; claves `*.v2` (`CLAUDE.md`).
- Rendimiento LLM: `reasoning_effort:none` (40 s a <1 s) `llm.rs:149` + `CLAUDE.md` notas; precarga `llm_warmup`.
- Asistente de primer inicio: detecta GPU/VRAM y recomienda modelo, instala Ollama verificando firma Authenticode: `src-tauri/src/setup.rs` (642 líneas), `Onboarding.svelte`.
- Privacidad: `externalFallback` def false, `historyDays`, clave LLM solo por https o local (`CLAUDE.md` Privacidad).
- Evals: `src-tauri/src/providers/eval_live.rs` (71 líneas, 15 frases EN/ES de empresa + 4 palabras, `#[ignore]`); comando `cargo test eval_live -- --ignored --nocapture` (`README.md`). Sin aserciones: es banco de revisión humana (inspección de código). Tests unitarios: 27 `assert` en `providers/*.rs`; "11 tests ok" en fase 2 (`CLAUDE.md`).
- Tipografía serif: Source Serif 4 (`@fontsource-variable/source-serif-4`, `CLAUDE.md`; `.serif` en `src/lib/styles/app.css:132`). Color de acento del sistema: `get_accent_color` (`CLAUDE.md`).
- Instalador: SÍ existe `src-tauri/target/release/bundle/nsis/Lexa_0.1.0_x64-setup.exe`, 3,5 MB (3475285 B), NSIS currentUser sin admin.

## Fechas y volumen
- Git: repo inicializado, SIN COMMITS (`git log` falla: "does not have any commits yet"). No hay fechas ni autoría por commit. Archivos sin trackear (`git status`).
- Fechas de archivo (no fiables, posible copia): `.git` 2026-11-27 17:30, instalador 2026-11-27 19:04. TODO(verificar) fechas reales de desarrollo.
- Volumen: Rust 3182 líneas (`src-tauri/src/**`), TS/Svelte 4920 líneas (`src/**`, wc). Fases 1-7 marcadas hechas en `CLAUDE.md`.

## Documentos de proceso
- `CLAUDE.md` (42 líneas): stack, interfaces Rust⇄TS, fases con [x]/⏸, notas de pruebas del usuario.
- `README.md`: instalación, motores, atajos, desarrollo. No hay carpeta `docs/`.
Extractos:
- "Spec completa: la dio el usuario en la 1ª sesión (reglas: fases, ⏸, respuestas mínimas, ediciones puntuales)." `CLAUDE.md:3`
- "Ventana NUNCA se oculta por blur/Esc. CloseRequested → misma lógica que botón cerrar." `CLAUDE.md` (sección Stack)
- "[x] conectar 2+3 (probado por el usuario: mover, fijar, minimizar, atajo OK)" `CLAUDE.md` (Fases)
- "prompts reescritos (campo notes, falsos amigos, español de España, alternativas sin pomposidad) validados con providers/eval_live.rs" `CLAUDE.md` fase 6

## "La IA se equivocó y lo detecté"
Sin historial git: TODO(verificar) commits. Evidencia indirecta en `CLAUDE.md`:
- "Ctrl+Alt+Space lo tenía otra app en el PC del usuario" (conflicto de atajo detectado probando; por eso configurable).
- "HTTP real sin probar" tras fase 2; "⏸ esperando prueba" en fases 4-5: el usuario valida cada fase.
- Latencia LLM 40 s→<1 s descubierta al probar con modelo real (`reasoning_effort:none`).
- Prompts de alternativas reescritos para evitar tono arcaico/pomposo (lista negra "shall, utilize, sírvase", `llm.rs:32`).

## Medios grabables
- Arranque: `cd C:\Projects\lexa; npm run tauri dev` (o instalar el .exe). En PowerShell añadir `$env:Path += ";$env:USERPROFILE\.cargo\bin"` (`CLAUDE.md`).
- Escenas: cambio Ctrl+1/2/3 entre Mini/Compacto/Completo; Ctrl+Alt+T sobre texto en otra app (navegador/Outlook); doble clic en palabra → ficha con acepción "mejor en contexto"; alternativas formal/colloquial/business; panel UK/US; opacidad y Mica; Esc que no oculta.
- Difícil: modo Auto con DeepL necesita clave real (no grabar Ajustes); modo Ollama exige modelo cargado (1ª traducción hasta ~95 s en frío, precarga al iniciar). Sin Ollama ni clave funciona MyMemory (limitado). En navegador sin Tauri hay `mock.ts` (`#offline` fuerza errores) útil para estados de error.

## Créditos de terceros
Tauri, Svelte/SvelteKit, Source Serif 4 (OFL), window-vibrancy, rusqlite, reqwest, keyring; DeepL API, Ollama + modelo Qwen3.5, MyMemory (servicios). Licencias exactas: TODO(verificar) en `package-lock.json` / `Cargo.lock`.

## Riesgos
- Claves: DeepL/LLM en Administrador de credenciales (`keys.rs`), campo `type=password` (`Settings.svelte:333`); el placeholder `xxxxxxxx-…:fx` es genérico. Evitar grabar Ajustes con clave guardada.
- Ya no se envía texto a la nube por defecto (`externalFallback` false); si se usa DeepL/MyMemory el texto sale del equipo. Indicado como "Local/Nube" en UI.
- Sin commits: no hay historial citable; el relato de proceso depende de `CLAUDE.md`.
- `target/`, `build/`, `node_modules` presentes en carpeta; el repo no los versiona (`.gitignore`, sin verificar contenido).


---

# Pokémon Soul Esmeralda — inventario factual

## Qué es · Problema · Para quién
- Qué es: ROM hack de Pokémon Esmeralda sobre pokeemerald-expansion 1.17.2 con Randomlocke + Soul Link online para dos jugadores (`CLAUDE.md:1-3`, `docs/README_ES.md:1-4`).
- Problema: jugar un Nuzlocke aleatorizado en pareja con vínculos entre capturas, sin herramientas externas de randomización (`docs/SPEC.md` §4, §8).
- Para quién: el propio autor y su compañera (jugadora 2) (`docs/PROGRESS.md`, "PRIMERA PARTIDA REAL entre dos PCs").

## Stack
C (decomp, build con `make` en WSL2 Ubuntu, arm-none-eabi-gcc 14.2.1), Python (generadores `tools/soul/`), Lua 5.4 para mGBA 0.10+, Node.js (relay TCP, JSON por líneas, `soullink/server/server.js`), `.bps` previsto (`CLAUDE.md`, `docs/README_ES.md`).

## Qué es del autor y qué es upstream
- Upstream: pokeemerald-expansion `expansion/1.17.2` (commit `79dd4369`, "1.17.2 Release", autor grintoul1, 2026-10-31; historial aplastado, clon `--depth 1`, `docs/DECISIONS.md` F0). El resto del repo (30275 archivos versionados) es upstream/decomp.
- Propio, medido con `wc -l` sobre archivos versionados:
  - ROM: `src/soul_*.c`, `include/soul_*.h`, `include/config/soul.h`, `data/scripts/soul*.inc` = 25 archivos, 6629 líneas (mayores: `src/soul_link.c` 1789, `soul_random.c` 915, `soul_new_game_menu.c` 617, `soul_gacha.c` 610).
  - Tests: `test/soul_*.c` = 6 archivos, 2763 líneas.
  - Generadores: `tools/soul/*.py` = 4 archivos, 706 líneas.
  - Lua: `soullink/lua/` 7 archivos, 1315 líneas (incluye `json.lua` 179 y `addresses.lua` generado; si `json.lua` es de terceros: TODO(verificar)).
  - Servidor + test: 2 archivos, 1470 líneas. Protocolo + layout: 672 líneas.
  - Cambios en archivos upstream marcados `// SOUL:`: 37 archivos (`rg -l "SOUL:"`); p. ej. fix en `src/battle_util.c` (v10, `docs/PROGRESS.md`).
- Commits: 18 = 17 del autor (hugol, `38298ecc`..`7326b743`, 2026-11-10..16) + 1 upstream (`79dd4369`). `git diff --stat 79dd4369 HEAD`: 148 archivos, +15925/-48 (incluye docs).

## Funciones con evidencia
- Menú de partida nueva (14 opciones + semilla hex, antes del profesor Abedul): `src/soul_new_game_menu.c`, commit `c6255f76`; probado en mGBA (`docs/PROGRESS.md`, prueba 2026-11-10).
- Randomizador determinista en tiempo de ejecución (`species = Pick(hash(seed, ...))`, sin tablas en el save): `src/soul_rng.c`, `src/soul_random.c`, commit `4d3c4df5`; tiers de 1101 especies con `tools/soul/gen_tiers.py`; reglas portadas del proyecto Ruby (`CLAUDE.md` punto 5).
- Level cap dinámico + Caramelo Infinito: `src/soul_levelcap.c`, commit `bafbd74d`; cap visto en mGBA (PROGRESS Fase 4).
- Nuzlocke (una captura por zona, cláusulas, muerte permanente): `src/soul_nuzlocke.c`, commit `4ed97b36`. Opción "Derrota total = Game Over" sin efecto (PROGRESS, pendientes).
- Gacha en 35 Centros Pokémon, pity, hitos, vinculado: `src/soul_gacha.c`, commit `bafbd74d`; tabla portada de `004_Gacha.rb` (PROGRESS Fase 6).
- Soul Link: buzón EWRAM <-> bridge Lua <-> TCP <-> relay: `src/soul_link.c`, `soullink/lua/soullink.lua`, `soullink/server/server.js`, `soullink/protocol.md` (commits `4d3c4df5`, `981ef124`).
- Dos jugadores en el mismo mundo, se ven: `src/soul_partner.c` (partnerPos en el buzón, SPEC §8), commit `bafbd74d`. Probado en mGBA con datos simulados; primera partida real entre dos PC el 2026-11-10: conexión, semilla, iniciales y gacha vinculados funcionaron (PROGRESS). Verlo caminar en real: TODO(verificar).
- Vínculo entre capturas (misma zona = pareja), muerte en cadena, revivir, equipo espejo: `src/soul_link.c`, `src/soul_link_screen.c` (`docs/README_ES.md` "Reglas del vínculo").
- Intercambio de parejas, prodigioso por medalla, vendedor de objetos evolutivos/formas/megapiedras, mochila sin límite: commits `0792550a`, `e97d6eba`, `53f7cafd`, `4dbb5cb0`.
- Recuperación RESYNC/RESTORE de partida retrocedida: `1a0715fa`.
- Tests: 6 archivos `test/soul_*.c` en el runner de la expansion; `make check` = 5511 PASSED, 0 FAILED (v7, `docs/PROGRESS.md:3`; incluye ~5429 del upstream). Servidor `node --test` 17/17; códec Lua 136 comprobaciones (PROGRESS v4).

## Fechas y volumen
- Primer commit propio 2026-11-10 (`38298ecc`), último 2026-11-16 (`7326b743`). Días con commit: 10, 11, 12, 15 y 16 nov = 5 (`git log --format=%ad`). Versiones v2..v10 en `release/vN/`.
- Fases 0-8 hechas; Fase 9 (.bps) pendiente; Fase 10 opcional (`docs/PROGRESS.md`).

## Documentos de proceso
- `CLAUDE.md`: reglas de sesión, build WSL, ahorro de tokens, convenciones, prohibiciones.
- `docs/SPEC.md` (187 líneas, secciones 0-10): fuente de verdad; §0 reglas, §8 Soul Link, §9 fases, §10 calidad.
- `docs/PROGRESS.md` (174 l.): estado por fase, trampas, riesgos sin verificar.
- `docs/DECISIONS.md` (92 l.): una línea por decisión (F0, F1...).
- `docs/README_ES.md`: guía de juego y arranque.
Extractos:
- "Autonomía total (2026-11-10): decidir y avanzar sin pedir permiso; preguntar solo lo irreversible." `CLAUDE.md` (Inicio de sesión, punto 4)
- "Preferir generadores (Python en `tools/soul/`) a editar a mano decenas de mapas o tablas." `CLAUDE.md` (Reglas de trabajo)
- "Referencia de reglas ya probadas ... `C:\Projects\Pokemon Reminiscence\Plugins\Randomizer\` ... (portar la lógica y las tablas, no el código)." `CLAUDE.md` (Inicio de sesión, punto 5)
- "Modo Normal = comportamiento idéntico al juego original (sin regresiones)." `CLAUDE.md` (Convenciones)

## "La IA se equivocó y lo detecté"
- v3 `b3f20fd5`: en la primera partida real fallaron capturas sin datos y la desobediencia de Pokémon de gacha; arreglado con reparación de saves (PROGRESS 2026-11-10 noche).
- v4 `1a0715fa`: pérdida de partida de la jugadora 2 -> RESYNC/RESTORE.
- 2026-11-11: gacha desincronizado; causa documentada (regalo de +3 tiradas solo al jugador 1) y parche `sincronizar_gacha.lua` (PROGRESS).
- v9 `0e9ac42f`: combate multi no terminaba porque `Soul_GetTrainerTargetPartySize` rellenaba a Magno hasta `SOUL_RIVAL_MIN_PARTY`=4.
- v10 `7326b743`: Pokémon duplicado tras combate multi; causa en upstream (`AreMultiPartiesFullTeams` con flags del combate previo), arreglo en `src/battle_util.c`, diagnosticado con `rooms.json`.
- Sin arreglar: MT sin movimiento en el pool del suelo (PROGRESS v5b). Fases marcadas "sin probar en mGBA" y "Riesgos conocidos sin verificar" listados explícitamente.
- Incidente: ROM v5 copiada por error sobre la v4 con mGBA abierto, restaurada (PROGRESS v5).
- Qué detectó el usuario y qué el agente: TODO(verificar).

## Medios grabables
- Servidor: `cd soullink/server; node server.js` (puerto 7777; "Soul Link relay escuchando en 0.0.0.0:7777"). Bridge: editar `soullink/lua/config.lua` (host, port, room, password, name distinto) y en mGBA Tools > Scripting > Load `soullink/lua/soullink.lua`; abrir ROM, NEW GAME, MODO SOUL LINK (`docs/README_ES.md` "Jugar en Soul Link").
- Build: `wsl -d Ubuntu -u root -e bash -lc "cd '/mnt/c/Projects/Pokemon Soul Esmeralda SoulLink' && make -j$(nproc) > build.log 2>&1; tail -n 40 build.log"` (`CLAUDE.md`).
- ROM compilada presente: `pokeemerald.gba` (33554432 B) en la raíz; paquetes en `release/paquete_jugador1`, `release/v10/Actualizacion_v10.zip`, mGBA portable en `release/mgba-dev`. No se leyeron. `.bps`: NO existe ninguno (Fase 9 pendiente).
- Escenas: menú de partida nueva con semilla; aviso de primer encuentro de zona en combate; gacha en Centro Pokémon; pantalla VÍNCULOS; compañero caminando en el mapa (2 mGBA en un PC); muerte en cadena; intercambio en Centro; vendedor EVOLUCIÓN/FORMAS.
- Difícil de alcanzar: no hay menú debug (solo mención "tests, depuración" en DECISIONS F1). Atajo: scripts de prueba con `emu:setKeys` (START x5, A, menú, START, A cada 45 frames; ~6000 frames hasta el camión) en `build/smoke/*.lua` (PROGRESS, prueba mGBA); saves reales en `release/` (.sav; no leer ni publicar). Dos mGBA locales: `release/prueba_local_jugador2`.

## Créditos de terceros obligatorios
pokeemerald-expansion (rh-hideout) y pret/pokeemerald con sus colaboradores: `docs/CREDITS.md` y `CREDITS.md` (existen). Pokémon/Nintendo/Game Freak: IP ajena. mGBA (`release/mgba-dev/LICENSE.txt`). playit.gg usado como túnel en pruebas. "Pokemon Reminiscence" es proyecto propio del autor (Essentials, Ruby), no de terceros.

## Riesgos
- LEGAL: `release/` contiene ROM completas (`paquete_jugador1/*.gba`, zips de actualización) "por petición expresa suya" (PROGRESS 2026-11-10 tarde); ignoradas por git (`release/*`, `*.gba`, `*.sav`) pero NO publicar ni enlazar. El portfolio debe mostrar solo vídeo/capturas y un `.bps` (aún inexistente; requiere ROM Esmeralda limpia). `CLAUDE.md` "Prohibido: subir o distribuir la ROM".
- Privacidad: `rooms.json`, `server.log`, dirección del túnel y contraseñas de sala (`config.lua`); saves reales de la compañera; no mostrar en medios.
- Estado: varias funciones "sin verificar en emulador" (v5-v10); no afirmarlas como probadas.


---

# Inventario: Pokémon X — Randomlocke Duo

## Qué es / intención / estado
- Mod de Pokémon X (3DS) para el emulador Azahar: randomizador por semilla + plugin 3GX + servidor relay para dos jugadores (README.md:1-4).
- Intención: Randomlocke para dos jugadores (duelos con ruleta y robo). Proyecto "hermano" del hack Soul Link de Esmeralda: docs/SPEC.md:23 lo cita como referencia de diseño (gacha, tiers, servidor).
- Estado: **prototipo avanzado, jugable** (docs/PROGRESS.md:3): fases 0-7 hechas salvo verificaciones en juego, fase 8 aplazada, fase 9 (release) a medias. Hay paquete de jugador y parches en `release/`. Base real: X USA 1.0 (PROGRESS.md:3); CLAUDE.md y SPEC dicen 1.5. TODO(verificar) cuál manda.

## Stack
Fork de UPR-FVX 1.6.3 (Java/Gradle) · plugin 3GX en C++ con CTRPluginFramework (devkitARM) · `core/` C++ portable con tests (CMake/ctest) · servidor Node.js + SQLite (`node:sqlite`) · scripts PowerShell y Python (`tools/probe.py`, RPC UDP de Azahar). Fuente: CLAUDE.md:11-30.

## Funciones con evidencia
- Randomizador con preset `rlduo`, tiers T1-T5, salvajes progresivos, sin Revivir: 520668f, c2745ad.
- Gacha y tienda en Centros Pokémon; Caramelos Raros infinitos: c7f7c66, 4b08489.
- Level cap por líder y reglas Nuzlocke: e0902f1, aa5a9aa.
- Servidor relay (salas, duelos con ticket, ruleta HMAC, robo transaccional): 14edcd7; decisión de ruleta en docs/DECISIONS.md:51.
- Modo Duo en el plugin (duelos, premios, robo con custodia): b00b3ce. Intercambio prodigioso: e5bc02b, 0a8ae60.
- Paquete instalable de jugador (Azahar + Java + plugin, sin ROM): 0dcaf81, ac1c4d7; `release/RandomlockeDuo_jugador.zip`.
- Direcciones de RAM verificadas, con método: docs/MEMORY.md (42 líneas).

## Fechas y volumen
- 2026-11-17 a 2026-11-26 (último commit 2026-11-26 21:39). 3 días con commits (17, 25, 26); pausa intermedia (5092dcc "en pausa", 114be53 "retomar").
- 59 commits; un solo autor (aparece con 2 identidades git: 57 + 2). 1 cambio sin commitear.
- Docs propios: SPEC 257 l., PROGRESS 82, DECISIONS 87, PRUEBAS 83, CONEXION 54, SOUL_DATA 77, MEMORY 42.

## Documentos de proceso + extractos
SPEC.md (fuente de verdad), CLAUDE.md (65 l.), PROGRESS.md (checklist por fases), DECISIONS.md (una línea por decisión), PRUEBAS.md (pasos de prueba numerados).
- `docs/SPEC.md:24`: "Nunca leas archivos enormes enteros (GARC, código desensamblado, el código fuente completo del randomizador). Usa rg -n acotado y rangos de líneas."
- `docs/SPEC.md:28`: "No puedes ver la pantalla del emulador. Para verificar en Azahar dame pasos de prueba cortos y numerados y pídeme el resultado o el log"
- `CLAUDE.md:7-8`: "Una fase por sesión (dos si son pequeñas). Al cerrar: build OK, tests en verde, PROGRESS.md, commit, pedir `/clear`."
(Muestran dirección de IA: control de tokens, fases, verificación con humano en el bucle.)

## Medios posibles y cómo obtenerlos
- No hay capturas ni vídeos propios en el repo (solo PNG de la documentación de UPR-FVX, ajenos). TODO(verificar) si existen en otro sitio.
- Capturar: `powershell -ExecutionPolicy Bypass -File tools\start_test.ps1`, abrir `emu\azahar-run1\azahar.exe` y cargar la ROM propia (README.md:11-13). Pantallas útiles: menú Select, gacha, ruleta, `out\run_s26112601\rlduo_resumen.txt`.
- Diagramas posibles: arquitectura core/plugin/servidor (mapa de carpetas de CLAUDE.md) y `server/protocol.md`.
- Jugarlo exige ROM propia: no hay demo pública posible.

## Créditos / legal
IP de Nintendo/Game Freak. No se distribuye ROM (.gitignore excluye .3ds/.cia/.sav). Usa UPR-FVX (fork; licencia TODO(verificar)), Azahar (GPLv2, incluido en el paquete, 9e78af3), CTRPluginFramework/libctru. Mostrar solo capturas y código propio; nada de ROM ni assets extraídos. El README contiene una IP de Tailscale: no publicarlo tal cual.

## Recomendación
**Incluir como tarjeta secundaria** (o case study corto): sistema técnico complejo (mod de memoria + servidor + protocolo) y proceso bien documentado, pero sin medios propios, sin demo pública y atado a IP de Nintendo; mejor emparejarlo con el proyecto Soul Link de Esmeralda.


---

# Inventario: Pokémon Reminiscence (evolucionó a "Pokémon Brumaria")

## Qué es / intención / estado
- Fangame con Pokémon Essentials v21.1 (RPG Maker XP + mkxp-z, Ruby), con Hotfixes y Generation 9 Pack (README.md:1-5). Repo privado `HugoLacaci/pokemon-reminiscence` (git remote).
- Empezó como experimento Randomizer (7b7ac5a1) y derivó en un juego de casos detectivescos "Pokémon Brumaria": prólogo y Caso 1 «Redes vacías» (fa45873a), Caso 2 «Cosechas de niebla» (76a4ad47), expediente/interrogatorio/deducción en `Plugins/Brumaria/` (c53a80f0).
- Estado: **jugable como build de prueba** (`dist/Pokemon_Brumaria_prueba_2026-10-27_9ac4826d.zip`, 324 MB). El README sigue diciendo "todavía no se ha ejecutado dentro del juego" (README.md:7-10): está desactualizado, hubo playtests (6254bc69). No hay CLAUDE.md.

## Stack
Essentials v21.1, Ruby (mkxp-z). Plugins propios: Randomizer, Historia y Pruebas, Brumaria. Herramientas Node en `tools/` y `_herramientas/` (render de mapas a PNG, validar, empaquetar, indexar assets). Muchos plugins de terceros (DBK, MUI, Following Pokemon EX, Gen 9 Move Animation Project).

## Funciones con evidencia
- Randomizer por semilla en tiempo de ejecución (7b7ac5a1); salvajes por progresión (f8e7f343).
- Acto 1 «La Distorsión», eventos de 6 mapas (201660ee); Zona Safari por biomas y puzle de gimnasio (90d54a4d, 9a692f0d).
- Sistemas Brumaria: modo, intro, expediente, interrogatorio, deducción, mapa interactivo (c53a80f0).
- Renderizador de mapas a PNG (715ee07e): `docs/renders/` 68 PNG, `_vistas/` 7 PNG.
- Fusión de .rxdata para trabajo de dos personas (0e15f681; COLABORAR.md, REPARTO.md).

## Fechas y volumen
- 2026-10-12 a 2026-10-30; 8 días con commits (12, 13, 16, 17, 18, 19, 23, 30); pico de 43 commits el 13-oct.
- 100 commits, un solo autor. .git de 372 MB (assets pesados). Árbol limpio.

## Documentos de proceso + extractos
Prompts largos por fase: `docs/prompt_claude_code_parte1.md`, `prompt_claude_code_caso2.md`; informes `INFORME_FASE1.md`, `INFORME_CASO2_FASE0.md`; también `ASSET_INDEX.md`, `ASSETS_PENDIENTES.md`, `ENCARGOS.md`, `FUSION.md`, `DOMINANTE_Y_GANZUA.md`.
- `docs/prompt_claude_code_parte1.md:18`: "No puedes jugar el juego, así que **verifica visualmente**: construye una herramienta que renderice cada mapa a PNG"
- `docs/prompt_claude_code_parte1.md:16`: "**no lo inventes ni metas un placeholder feo**: añádelo a `docs/ASSETS_PENDIENTES.md`"
- Mismo archivo, regla 7: "Al terminar cada fase, para y dame un resumen ... No avances de fase sin mi visto bueno."

## Medios posibles y cómo obtenerlos
- Ya existen PNG: `docs/renders/` (mapas renderizados) y `_vistas/` (Safari, gimnasio de Cedolán, campo de pruebas). Usan tilesets de terceros: revisar licencias antes de publicar.
- Gameplay: descomprimir el zip de `dist/`, ejecutar `Game.exe` (o "Modo pruebas (depuracion).bat" para atajos) y grabar vídeo del Caso 1/2.
- Atajos de prueba: inicio rápido con F y Campo de Pruebas, mapa 80 (README.md:147+, 44cc9cc2).

## Créditos / legal
Pokémon: IP de Nintendo/Game Freak/Creatures. Essentials y colaboradores (`Credits.txt`), RPG Maker XP (licencia por colaborador, COLABORAR.md), plugins de terceros instalados "sin modificar" (DBK, MUI, Following Pokémon EX...), tilesets BW de Wilson Scarlox, Scarloxy y Carrasco (9e8ec015; créditos en `Assets_Fuente/descargas/CREDITOS.md`, TODO(verificar)). COLABORAR.md: repo privado por contener gráficos con copyright; no publicar repo ni zip. El traspaso de sus reglas al proyecto Emerald lo indica el dueño; no verificado aquí.

## Recomendación
**Incluir como tarjeta secundaria**: narrativa de casos y herramientas propias (renderizador, fusión de rxdata) con mucho volumen en 3 semanas, pero casi todo lo gráfico es ajeno/Nintendo y no distribuible; mostrar con capturas de mapas y vídeo corto, no con la build.


---

# Inventario: La Torre sin Cima (Roguelike)

## Qué es / intención / estado
- Roguelike de mazmorras con combate táctico por turnos y clase mutable: tres Sellos colocados en orden cambian stats, mazo, pasivas y apariencia (CLAUDE.md:7-9). Diseño completo: 6 clases, 56 composiciones, 41 Vocaciones, 216 secuencias; slice: 3 clases, 10 composiciones, 7 Vocaciones, 27 secuencias.
- Intención declarada: pieza de portfolio de diseño de sistemas, no producto comercial (CLAUDE.md:11; docs/decisiones-auditoria.md:9).
- Estado: **solo preproducción/diseño, sin código ni juego**. Fase A (auditoría) cerrada el 2026-09-11; Fase 0 (fundaciones en Unity) pendiente (CLAUDE.md, "Estado de las fases"). `tools/` solo contiene `export_csv.py`.

## Stack (planificado, no construido)
Unity URP 2D, arquitectura hexagonal con simulador headless y CSV de balance (docs/arquitectura-hexagonal.md v4); datos en `docs/data/*.csv` exportados desde `Documentacion_Roguelike.xlsx`; arte con render 3D a 2D y generación de imagen (docs/tuberia-arte.md).

## Entregables con evidencia
- GDD v0.5: 1588 líneas (docs/GDD_La_Torre_sin_Cima.md).
- Dos auditorías de diseño: 475 y 565 líneas (H1-H20, N1-N19); registro de decisiones 134 l.
- Arquitectura 499 l., tubería de arte 375 l., banco de prompts de arte 227 l.
- Datos CSV: clases (6 filas), combinaciones (216), vocaciones (41), fragmentos de tooltip (22), matriz de clases (44) en docs/data/.
- Prompts por fase en docs/prompts/: fase-A-auditoria, fase-A-cierre, fase-0-fundaciones, fase-1-dominio-combate.

## Fechas y volumen
- Git: 1 commit, fdee525, 2026-09-04 ("Fase A: auditoría, GDD v0.4..."). Documentos fechados hasta 2026-09-11; hay 25 cambios sin commitear (git status). Commitear antes de citar fechas.
- `docs/horas.csv`: cabecera + 1 fila (2026-09-11, fase A) con la columna horas vacía: **sin horas registradas** (total no calculable). Plan: ~1.975 h en 8 trimestres, 78 h/mes (CLAUDE.md:25-31).
- Arte generado: **no existe ninguna imagen** (0 png/jpg/webp en el repo; tampoco svg/pdf). Solo prompts de texto.

## Documentos de proceso + extractos
- `CLAUDE.md:11`: "**Objetivo: pieza de portfolio para conseguir empleo en la industria** ... **No es un producto comercial**"
- `docs/prompts/fase-A-auditoria.md:7`: "Actúa como el comité de revisión de diseño de un estudio AAA ... ponte tres sombreros a la vez y hazlos discutir entre ellos"
- `docs/prompts/fase-0-fundaciones.md:20`: "Presupuesto: ~50 horas. Si vas camino de doblarlo, para y dime ... señal de sobre-ingeniería"
- Además: `docs/prompts-generacion-arte.md:11` regla "un asset se puede generar cuando no tiene que ser consistente con otro asset". CLAUDE.md fija precedencia entre documentos y marca `docs/archive/` como histórico.

## Medios posibles y cómo obtenerlos
No hay medios; se maquetan documentos:
1. Tabla de precedencia de documentos (CLAUDE.md) + línea de fases A / 0 / 1.
2. Extractos de `docs/decisiones-auditoria.md` (hallazgo, decisión, acción).
3. Muestra de `docs/data/combinaciones.csv` y `vocaciones.csv` (216 secuencias, 41 Vocaciones).
4. Tabla "se genera / no se genera" de `docs/prompts-generacion-arte.md` §1 y el contrato de estilo (§2).
5. Captura de la matriz en `Documentacion_Roguelike.xlsx`.
No fabricar maquetas de arte: no existen.

## Créditos / legal
Obra original; sin IP de terceros detectada. Si se genera arte con IA, declararlo (decisiones-auditoria.md, N5: la transparencia suma).

## Recomendación
**Incluir como case study completo de diseño (sin jugable)**: es lo más fuerte en diseño de sistemas y en dirección de IA (auditorías, decisiones, prompts por fase); declarar que es preproducción y commitear el trabajo pendiente.


---

