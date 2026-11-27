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
