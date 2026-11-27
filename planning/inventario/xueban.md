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
