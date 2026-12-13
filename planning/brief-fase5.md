# Brief compartido: Fase 5 (pasada de diseño)

Repo: `C:\Projects\portfolio` (rama `dev`). **No hagas commit.** Cada agente trabaja SOLO con el JSON de su proyecto (`content/work/<slug>.json`) y con sus medios (`docs/files/work/<slug>/`). No toques `tools/`, `docs/*.css` ni `docs/*.js`, ni los JSON de otros proyectos. Los repos de los proyectos son de solo lectura.

## Para quién es
Recruiters y otros diseñadores, que ven muchos portfolios al día. El dueño es **diseñador de juegos y de producto**, no programador. La página tiene que llamar la atención y transmitir lo bueno que es lo que ha hecho.

## Estructura de la página (ya implementada en el generador)
- `hero` → `pitch` (titular, 2-3 párrafos, `media`, 4 `strengths`) → botón «See the full case study» → anterior/siguiente.
- `sections` es el caso completo que se despliega. Lee `planning/componentes.md` (los bloques) y la página actual en `docs/work/<slug>.html`.
- Cambios nuevos:
  - `annotated` ahora muestra siempre la lista de explicaciones junto a la imagen (`kicker` opcional para el título de la lista).
  - En la `timeline`, cada item admite `"phase": "Phase 1"` (o «Prototype», «First playtest»…) en lugar de `date`. **Usa fases o hitos, nunca días ni fechas**: el dueño no quiere que se vea cuántos días trabajó. Quita también las fechas de `hero.dates` si dejan ver la duración (vale «2026»).
  - Una sección admite `"grid": true` para poner sus bloques `prose` en tarjetas de dos columnas.
  - `pitch.media.wide: true` pone el medio a todo el ancho.
  - Si un `video` es `"pending"` con póster, se ve solo el póster. Aun así, mejor ten vídeos reales.
- Genera tu página con `python tools/build_case_studies.py <slug>` (con `PYTHONIOENCODING=utf-8`). Captura cerrada y abierta con `node C:\Projects\portfolio-raw\shot-cs.cjs <slug> [open]`, pero cópialo a uno tuyo con **otro puerto** (8795 ya está usado; usa 8800 + n) porque los demás agentes lo usan en paralelo. Mira las capturas (recórtalas con ffmpeg) y corrige lo que veas mal.

## Tono (lo más importante)
- **Humano, natural y centrado en el diseño**: qué vive el jugador o el usuario, qué problema había, qué decidí y por qué, qué cambió al probarlo.
- **Nada de tecnicismos ni detalles del proceso de programación.** Ni nombres de archivo, rutas, funciones, comandos, hashes de commit, número de tests o de líneas, librerías, «phase 2 closed with 11 passing», `cargo test`, `#[ignore]`… Ejemplo de lo que NO quiere el dueño: «The tests are marked #[ignore] and have no assertions. They call the real model and print each result… I run them with cargo test eval_live -- --ignored --nocapture. Separately, llm.rs has ordinary unit tests, and phase 2 closed with 11 passing.» Eso es un portfolio de programación.
- Si hace falta explicar algo técnico, una o dos frases en lenguaje llano y con una analogía.
- La sección de IA se queda, pero corta y en clave de dirección: cómo planteé el encargo, cómo revisé, un par de cosas que la IA hizo mal y cómo las detecté. Sin código ni nombres de archivo. Puedes dejar 1-2 citas literales si se entienden sin contexto técnico.
- Las cifras (`stats`) tienen que importar a un diseñador (cuántos modos, ejercicios, pantallas…), no líneas de código ni commits. `source` es obligatorio, pero escríbelo en llano («Course map», «Game design notes»).
- Inglés, primera persona, frases cortas, sin palabras de marketing vacías.
- **Nunca inventes**: todo sale del repo del proyecto, de `planning/inventario/<slug>.md` o de lo que veas en la app. Si dudas de algo, déjalo fuera.
- **Enseña todo lo que tiene el producto**, no solo una parte. Cada función importante, con su imagen o vídeo y una explicación breve de diseño.

## Medios
- Imágenes: WebP de 1600 px de ancho como máximo, ≤ 200 KB (`-c:v libwebp -quality 80`). Vídeo: MP4 sin audio, ≤ 1280 px de ancho, ≤ 3 MB (`-an -c:v libx264 -crf 26 -preset slow -pix_fmt yuv420p -movflags +faststart`), y póster en WebP. Lo bruto va a `C:\Projects\portfolio-raw\<slug>\`.
- Recorta solo el producto: sin barra de tareas, notificaciones, rutas, emails, claves, ventanas ajenas ni nombres de otras personas (ni compañeros de clase ni profesores). Revisa cada imagen y varios fotogramas de cada vídeo.
- Ritmo de los vídeos: lento y claro, con pausas de unos 1-1,5 s en los resultados. Si tienes que preparar el estado del juego o de la app para grabar, dilo en el pie del vídeo.
- Si una imagen o un vídeo deja de usarse, bórralo de `docs/files/work/<slug>/`.

## Respuesta final (≤ 12 líneas, en español)
Qué cambiaste en la estructura y en el texto, los medios nuevos (qué enseña cada uno), qué no pudiste hacer y cualquier dato dudoso.

## Añadido (feedback nuevo del dueño): más visual, menos muro de texto
- Quien lo lee va con poco tiempo y no lo va a leer todo. **Ningún tramo largo de texto sin apoyo visual** (imagen, vídeo, diagrama o tarjetas).
- **Negritas** en las palabras clave de casi todos los párrafos (`**así**`), para poder leer en diagonal.
- **Puntos clave**: usa listas cortas en vez de párrafos siempre que puedas:
  - `prose` admite ahora `"points": ["**Título corto.** una línea", …]`, que se pinta como lista con viñetas (puede ir sin `paragraphs`).
  - Bloque nuevo `{"type": "points", "title"?: "...", "items": [{"big"?: "3", "title": "...", "text"?: "..."}]}`: rejilla de tarjetas para escanear (con `big` sale una cifra grande).
- Párrafos de 2-3 frases como mucho, y un párrafo por idea.
