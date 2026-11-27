# Brief compartido: Fase 4 (case studies)

Lo leen todos los agentes que escriben un case study. Repo: `C:\Projects\portfolio` (rama `dev`).

## Qué hay que entregar por proyecto
1. `content/work/<slug>.json`, válido según `content/schema/case-study.schema.json`. Antes de escribir, lee `planning/componentes.md` (todos los componentes y campos) y `content/work/_components.json` (ejemplo completo).
2. Medios comprimidos en `docs/files/work/<slug>/{img,poster,video}`:
   - Las capturas en bruto están en `C:\Projects\portfolio-raw\<slug-o-carpeta>\img`.
   - Imágenes a WebP con ffmpeg (`-c:v libwebp -quality 80`), con ancho máximo de 1600 px y como mucho 200 KB cada una. Para pixel art (Game Boy): primero recortar a la pantalla y escalar ×3 o ×4 con `flags=neighbor`, y luego `-lossless 1`. Pon `w` y `h` en el JSON.
   - **Vídeos:** el dueño pidió dejarlos para otro momento. Todo campo `video` lleva `"pending"`, con un `poster` que sea una captura fija real. Única excepción: TFT Lab (ver su encargo).
   - Revisa cada imagen que publiques. No puede verse ninguna clave, email, nombre de persona real, ruta local (`C:\...`, `/c/Users/...`), notificación ni ventana ajena.
3. `planning/extractos/<slug>.md` con **cada** cita textual de CLAUDE.md, specs o prompts que uses en el bloque `ai`. Para cada una pon la fuente exacta (`ruta:línea`) y el comentario que acompaña a la cita. El dueño tiene que aprobarlas antes de publicar, así que no inventes ni reformules dentro de las comillas.
4. Genera **solo tu página** con `python tools/build_case_studies.py <slug>`. Haz capturas a 1280 y 390 de ancho, guárdalas en `planning/screens/phase4/<slug>-1280.png` y `-390.png`, míralas y corrige lo que veas mal. El snippet de Playwright y del servidor está en `C:\Projects\portfolio-raw\shot.cjs`; cópialo a uno tuyo con otro puerto (`<slug>` → un puerto distinto de 8791) y otra ruta de salida.
5. **No hagas commit** ni toques archivos de otros proyectos, componentes, CSS o generadores. Si te falta una función de componente, apúntalo en tu respuesta final.

## Reglas de contenido
- **Inglés**, en primera persona, claro y seguro. Frases cortas y sin palabras de marketing vacías («revolutionary», «seamless», «cutting-edge», «leverage»…).
- **Nunca inventes** datos, cifras, fechas ni funciones. Todo sale del inventario (`planning/inventario/<slug>.md`) o del repo del proyecto: README, CLAUDE.md, docs/, git log, tests o código. Lee el repo con `rg` acotado y nunca archivos enormes enteros. Cada cifra de `stats` lleva su `source`. Si algo no se puede comprobar, déjalo fuera y apúntalo como TODO en tu respuesta final.
- Los repos de los proyectos son **solo lectura**.
- Rol, siempre de esta forma: «Design, technical direction and AI direction. Code written by Claude Code under my specs and review.» Adáptalo solo si el proyecto es puro diseño.
- Estructura (adáptala, pero cubre todo):
  1. hero
  2. «In short» (qué es, para quién, problema, rol, estado, cifras)
  3. The challenge
  4. Creative process (de la idea a la spec, decisiones con su porqué, lo descartado, iteraciones)
  5. Product tour (medias anotadas y capítulos que explican cada parte)
  6. How it was built (stack, diagrama de arquitectura, el reto técnico más interesante explicado primero para no técnicos)
  7. How I directed the AI (sistema, extractos con comentario, un ejemplo prompt → resultado → corrección → final, cómo validé, lo que la IA hizo mal y cómo lo detecté, con hashes de commit)
  8. Outcome & lessons
  9. Links & credits
- El ejemplo «prompt → corrección» y los fallos de la IA salen de pruebas reales: commits de fix o revert, auditorías, DECISIONS, PROGRESS. Si no hay un caso documentado, no lo inventes: usa solo lo que haya.
- El campo `next` encadena las páginas en este orden: tft-lab → soul-esmeralda → xueban → lexa → torre-sin-cima → beyond-the-health-bar (la ya existente).

## Respuesta final (≤10 líneas, en español)
Archivos creados, TODOs y datos no verificados, extractos pendientes de aprobar (cuántos y dónde) y cualquier limitación de componentes.
