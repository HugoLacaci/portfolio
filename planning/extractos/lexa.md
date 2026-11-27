# Lexa: extractos para aprobar

Todos los extractos usados en el bloque `ai` de `content/work/lexa.json`. Repo: `C:\Projects\lexa` (sin commits; las rutas son relativas al repo). En los prompts de Rust, `\n\` al final de línea es continuación de cadena; la cita omite esos escapes y respeta el texto.

## 1. Spec y reglas de trabajo
- Cita: `Spec completa: la dio el usuario en la 1ª sesión (reglas: fases, ⏸, respuestas mínimas, ediciones puntuales).`
- Fuente: `CLAUDE.md:2`
- Comentario en la página: the spec was given in the first session; CLAUDE.md only keeps the working rules (phases, checkpoints, minimal replies, targeted edits).

## 2. Regla de producto: la ventana nunca se oculta
- Cita: `Ventana NUNCA se oculta por blur/Esc. CloseRequested → misma lógica que botón cerrar.`
- Fuente: `CLAUDE.md:9` (fragmento de la línea; la línea empieza por «- HTTP solo en Rust (reqwest rustls).»)
- Comentario: a permanent rule, written in capitals so the model reads it every session.

## 3. La misma regla, en el código
- Cita: `// Esc solo cierra paneles internos. NUNCA oculta ni minimiza la ventana.`
- Fuente: `src/routes/+page.svelte:95`
- Comentario: the rule survives as a comment next to the key handler, where a future edit would break it.

## 4. Prompt del sistema: inglés profesional sin rigidez
- Cita: `5. English output: natural professional American English unless told otherwise; avoid stiff or archaic wording (no 'shall', 'utilize', 'it is imperative').`
- Fuente: `src-tauri/src/providers/llm.rs:22` (dentro de `SYS_TRANSLATE`, líneas 8-24)
- Comentario: rule 5 of the system prompt; the default is American English, and the UK/US panel covers the rest.

## 5. Prompt: registro Business (destino español)
- Cita: `Use a professional business register for "translation": corporate, project-management and management vocabulary, as a Spanish professional would write it (usted in client-facing text).`
- Fuente: `src-tauri/src/providers/llm.rs:192` (en el código las comillas internas van escapadas: `\"translation\"`)
- Comentario: what the Business option adds to the prompt when the target is Spanish. For English targets the same line ends with "as a native professional would write it." (`llm.rs:193`).

## 6. Prompt: reglas de las alternativas
- Cita: `Alternatives MUST keep exactly the same meaning and facts as the translation; only the register changes.`
- Fuente: `src-tauri/src/providers/llm.rs:32` (`ALTS_RULES`)
- Cita: `formal = polished and courteous but modern (never archaic or pompous: no shall, utilize, it is imperative, es imperativo, otorgar, sírvase)`
- Fuente: `src-tauri/src/providers/llm.rs:32`
- Comentario: the blocklist of pompous words sits inside the prompt itself.

## 7. Prompts reescritos y validados con el banco de evaluación
- Cita: `prompts reescritos (campo notes, falsos amigos, español de España, alternativas sin pomposidad) validados con providers/eval_live.rs (#[ignore])`
- Fuente: `CLAUDE.md:40`
- Comentario: the closing criterion of phase 6 names the eval bench, which prints output for a human to read.

## 8. Banco de evaluación
- Cita: `//! Banco de pruebas de calidad contra un LLM real (Ollama local).`
- Fuente: `src-tauri/src/providers/eval_live.rs:1`
- Cita: `//! `cargo test eval_live -- --ignored --nocapture` (LEXA_MODEL para elegir modelo).`
- Fuente: `src-tauri/src/providers/eval_live.rs:2`
- Comentario: the bench is opt-in (`#[ignore]`) and has no assertions.

## 9. Latencia descubierta probando con el modelo real
- Cita: `se envía reasoning_effort:none (40s→<1s) y llm_warmup precarga (carga en frío ~95s)`
- Fuente: `CLAUDE.md:38` (fragmento)
- Cita: `// Modelos con razonamiento (qwen3, deepseek-r1…): sin "pensar" responden en <1 s en vez de ~40 s.`
- Fuente: `src-tauri/src/providers/llm.rs:148`
- Comentario: found when the owner tried the real local model; the fix is one request field.

## 10. Atajo ocupado por otra app
- Cita: `Ctrl+Alt+Space lo tenía otra app en el PC del usuario.`
- Fuente: `CLAUDE.md:38` (fragmento)
- Comentario: found while testing on the owner's PC; both global shortcuts are configurable (`src-tauri/src/window.rs:11-12`).

## 11. Checkpoints probados por el dueño
- Cita: `[x] conectar 2+3 (probado por el usuario: mover, fijar, minimizar, atajo OK)`
- Fuente: `CLAUDE.md:37`
- Cita: `[x] 2 Proveedores + caché + keyring (11 tests ok; HTTP real sin probar)`
- Fuente: `CLAUDE.md:35`
- Cita: `⏸ esperando prueba`
- Fuente: `CLAUDE.md:39`
- Comentario: phases close only after the owner tries them; the checkpoint is marked in the file.
