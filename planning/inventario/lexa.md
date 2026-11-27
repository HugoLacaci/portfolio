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
