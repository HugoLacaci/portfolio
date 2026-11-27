# Componentes de los case studies

Fase 2, 2026-11-27. Dirección elegida: **A, «Key Art ampliado»**.

- El producto siempre va dentro de un **marco neutro** (navegador, ventana de Windows 11, pantalla de GBA) en grises sin tinte violeta, para que sus colores no choquen con flare/volt.
- El material de proceso y de IA va sobre **papel marfil** (`--paper #F7F1EA`) con tinta oscura y **JetBrains Mono**, con una segunda «plancha» desplazada en volt y flare, como un impreso riso.
- Las animaciones son pocas y con sentido (aparición `data-reveal`, pulso de los hotspots, flujo por las flechas del diagrama). Con `prefers-reduced-motion` se desactivan todas y el vídeo del hero se queda en el póster.
- El diagrama toma de Blueprint solo las líneas finas, la rejilla tenue y las etiquetas mono; los colores siguen siendo los tokens de Key Art.

## Archivos

| Archivo | Qué es |
|---|---|
| `docs/components.css` | Estilos de todos los componentes. Se carga después de `style.css`. |
| `docs/components.js` | Núcleo: hotspots, antes/después, demo embebida, barra de secciones. Carga `components-video.js` solo si la página tiene vídeo. |
| `docs/components-video.js` | Vídeo del hero, vídeo con capítulos y comparación sincronizada. |
| `tools/build_case_studies.py` | Genera `docs/work/<slug>.html` desde `content/work/<slug>.json`. Reutiliza la cabecera, el nav y el pie de `build_work_pages.py` sin modificarlo. |
| `content/schema/case-study.schema.json` | Esquema JSON (draft 2020-12) con todos los campos. |
| `content/work/_components.json` → `docs/work/_components.html` | Galería con todos los componentes y datos de muestra. `noindex`, sin enlace desde el nav. |
| `docs/files/work/<slug>/{img,video,poster}` | Medios comprimidos de cada proyecto. |

Las rutas de medios en el JSON son **relativas a `docs/`** (`files/work/tft-lab/img/x.webp`); el generador añade el `../`. Las URL completas se dejan tal cual. Los textos admiten `**negrita**`, `` `código` `` y `[texto](url)`; todo lo demás se escapa.

## Componentes

### 1. Hero del proyecto (`hero`)
Título con desregistro, frase de una línea, rol, fechas, chips de stack y botones Live / Download / Code. Debajo, el medio en su marco.

- JSON: `title?`, `eyebrow`, `one_liner` (obligatorio), `role`, `dates` (texto o `{start, start_iso, end, end_iso}`), `facts?` (pares `[etiqueta, valor]`), `stack[]`, `links[]` (`kind`: `live|download|code`, `href`, `label?`, `size?`; `href: null` pinta un botón desactivado con `note`, y se ordena al final), `media` (imagen o vídeo + `frame`, `url`, `caption`).
- Si `media.video` existe: `<video data-hero-video muted loop playsinline preload="none" poster>` con la fuente en `data-src`. Se adjunta y reproduce solo al entrar en pantalla, se pausa al salir o al ocultar la pestaña, y tiene botón Pausa/Reproducir. Con movimiento reducido no se descarga nada: solo póster.
- El fondo reutiliza la placa generativa de `site.js` (`canvas.page-head-scope`).

### 2. Cifras (`stats`)
Solo cifras verificadas: cada `items[]` exige `value`, `label` y **`source`**, o el build falla. `suffix?` (p. ej. «h»). Los valores numéricos usan el contador `data-count` de `site.js` (`count: false` para desactivarlo).

### 3. Medio anotado (`annotated`) — `[data-annotated]`
Imagen (o vídeo) con hotspots numerados en `%`.
- JSON: `media`, `frame`, `url`, `hotspots[]` con `x`, `y` (0–100), `title`, `text`.
- Teclado: los pines son `button` con `aria-expanded`/`aria-controls` y tabindex itinerante (un solo Tab entra en el grupo). Flechas y Home/End mueven entre pines (si hay una nota abierta, se abre la del vecino), Enter/Espacio abre o cierra, Esc cierra y devuelve el foco. Desde la nota abierta, Tab llega a su botón de cerrar.
- Por debajo de 720 px las notas se muestran como lista numerada bajo la imagen y los pines pasan a ser marcas decorativas (`aria-hidden`). Sin JS también se ve la lista.

### 4. Vídeo con capítulos (`chaptered`) — `[data-chaptered]`
- JSON: `video`, `poster`, `alt`, `captions?` (`{src, lang, label}` → pista `.vtt`), `chapters[]` con `t` (segundos), `title`, `text?`.
- Cada capítulo es un botón; al pulsarlo salta y reproduce (si el vídeo aún no ha cargado, carga metadatos y salta). El capítulo activo sigue a la reproducción (`aria-current`).

### 5. Comparación
- **Vídeos sincronizados (`compare-sync`)** — `[data-sync-compare]`: `left`/`right` con `label` («Player 1», «Player 2»), `video`, `poster`; `frame?` (por defecto `none`). Un solo botón Play/Pause para los dos, Reiniciar, tiempo y barra de progreso. El primero manda y el segundo se corrige si se separa más de 0,12 s.
- **Antes/después (`before-after`)** — `[data-before-after]`: `before`/`after` con `image`, `alt`, `label`; `w`, `h`, `start` (0–100), `label` accesible. Es un `input type="range"` nativo encima de la imagen: flechas, Re Pág/Av Pág, Inicio/Fin, con `aria-valuetext`.

### 6. Demo en vivo (`demo`) — `[data-demo]`
Marco de navegador con póster; el `iframe` solo se crea al pulsar «Load live demo». Si no carga en `timeout_ms` (12 000 por defecto) o da error, se quita y aparece un aviso con «Open in new tab». El enlace «Open in new tab» está siempre en la barra del marco.
- JSON: `src`, `title`, `poster`, `url_label?`, `note?`, `timeout_ms?`, `aspect?` (`"16 / 10"`).

### 7. Marcos (`frame`, `frames`)
- `frame`: `browser` (barra con puntos y URL), `win11` (barra Mica, título, minimizar/maximizar/cerrar), `gba` (carcasa y pantalla 240×160), `none`.
- GBA: escalado **solo entero** con `image-rendering: pixelated`. Con `scale: "auto"` elige ×1, ×2 o ×3 según el ancho disponible (container queries); ×4 solo con `scale: 4`.
- `frames` coloca varios en una rejilla de dos columnas.

### 8. «How I directed the AI» (`ai`)
Superficie de papel. Campos opcionales, en este orden:
- `steps[]` (`name`, `text`): el sistema spec → reglas permanentes → fases con criterio de cierre → revisión/auditoría.
- `excerpts[]`: `quote` (literal), `source` (`ruta:línea`), `note` (por qué está escrito así).
- `iterations[]`: `prompt` → `result` → `correction` → `final`; cada paso es texto o `{text?, code?, image?, alt?}`.
- `mistakes[]`: `what`, `caught`, `fix`, `source?` («qué hizo mal la IA y cómo lo detecté»).

### 9. Línea temporal (`timeline`)
`items[]` con `date` (si es `AAAA`, `AAAA-MM` o `AAAA-MM-DD` se usa como `datetime`), `title`, `text?`, `source?`.

### 10. Diagrama de arquitectura (`diagram`)
SVG en línea generado desde JSON: `width`, `height`, `nodes[]` (`id`, `x`, `y`, `w`, `h`, `label`, `sub?`, `kind`: `source|ok|review|issue`), `edges[]` (`from`, `to`, `kind`, `label?` con `\n`, `label_at?`, `from_side`/`to_side`, `elbow_x`/`elbow_y`, `via[]`), `groups[]`, `legend[]`.
- `narrow` (opcional): otra disposición para < 720 px (`nodes: {id: [x,y,w,h]}`, sobrescrituras de aristas por `from`/`to`, `groups`). Sin ella, el diagrama se desplaza en horizontal.
- Siempre incluye `<title>`/`<desc>` y un «Read the diagram as a list» generado de las aristas (o `text_alternative[]`).
- Ejemplo real en la galería: el pipeline de TFT Lab (CommunityDragon + notas de parche → Action cada 6 h → scripts de sync → validación y tests → commit y deploy / PR para revisión / issue).

### 11. Navegación de secciones y «Next project»
- Cada sección lleva `data-chapter`, así que el **rail** existente de `site.js` funciona igual (≥ 1460 px). Por debajo, `components.js` activa una barra fija `.cs-secnav` con el enlace de la sección actual resaltado.
- `next`: slug de otro case study o de una página existente (`tft-set`, `play.html`…), o `{slug, previous}`. Usa la portada de `docs/files/covers/<slug>.webp` si existe; si no, una placa generativa.

### 12. `prose` y `html`
`prose`: `title?`, `paragraphs[]`. `html`: HTML crudo como salida de emergencia.

## Cómo añadir un proyecto nuevo

1. **Medios.** Originales en `C:\Projects\portfolio-raw\<slug>\`. Comprimidos en `docs/files/work/<slug>/`:
   - imágenes: `ffmpeg -i in.png -vf scale=1440:-2 -c:v libwebp -quality 78 img/x.webp` (≤ 200 KB);
   - vídeo: `ffmpeg -i in.mp4 -an -vf scale=1280:-2 -c:v libx264 -crf 28 -preset slow -pix_fmt yuv420p -movflags +faststart video/x.mp4` (≤ 1080p, ≤ 3 MB);
   - póster: `ffmpeg -ss 1 -i in.mp4 -frames:v 1 -vf scale=1280:-2 -c:v libwebp -quality 78 poster/x.webp`;
   - subtítulos opcionales: `video/x.en.vtt`.
2. **Datos.** Copia `content/work/_components.json` a `content/work/<slug>.json`, cambia `slug` (igual que el nombre del archivo) y `title`, quita `noindex` y los campos `usage`, y deja solo las secciones que necesites.
3. **Verifica cada cifra** antes de ponerla en `stats` y anota su `source`. Nada inventado: si un dato no se puede comprobar, no va.
4. **Genera:** `python tools/build_case_studies.py <slug>` (o sin argumento para todos). Si falta un campo obligatorio, el script dice cuál y dónde.
5. **Comprueba** la página con un servidor local (`python -m http.server` en `docs/`) a 390, 768, 1280 y 1920 px, con teclado y con movimiento reducido.
6. **Enlaza** el proyecto: tarjeta en la home y, si procede, `next` desde el case study anterior. (La rueda Anterior/Siguiente de las 8 páginas antiguas vive en `build_work_pages.py` y no se toca aquí.)
7. Si se tocó `build_work_pages.py`, regenera y confirma con `git diff --stat docs/work docs/play.html` que las páginas existentes no cambian.

## Pendiente / en bruto

- Los medios de la galería son capturas reales de TFT Lab, pero la grabación tiene fallos: en parte del bucle del hero aparece la paleta de búsqueda abierta, y por eso el bucle usa solo los segundos 26–38.
- La comparación sincronizada usa dos clips sin relación (puzzle y búsqueda) en lugar de un split-screen real; la ventana de Windows 11 lleva una captura web; la GBA, un patrón de prueba generado. Se sustituyen cuando existan las grabaciones de Lexa y Soul Esmeralda.
- Los textos del bloque de IA, el rol del hero y los hitos intermedios de la línea temporal son de muestra.
- Las fuentes siguen viniendo de Google Fonts (se autoalojan en la Fase 5).

## Vídeos pendientes de grabar (placeholder)

Cualquier campo `video` puede valer `"pending"`: en el hero, en `media` dentro de marcos, en `chaptered` y en los dos lados de `compare-sync`. En lugar del reproductor se pinta un recuadro con la banda «Video coming soon» y el texto `alt`/`label`. Si el bloque tiene `poster`, ese fotograma aparece atenuado detrás. En `chaptered`, los capítulos se ven como lista estática y no se pueden pulsar. Ese bloque no lleva `<video>`, así que si la página no tiene más vídeos tampoco descarga `components-video.js`.

Para activar el vídeo real cuando exista, cambia `"pending"` por la ruta del MP4 y vuelve a ejecutar `python tools/build_case_studies.py`.
