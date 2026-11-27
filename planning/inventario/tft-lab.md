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
