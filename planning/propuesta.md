# Propuesta: sección de proyectos

Fase 1, 2026-11-27. La base es la rama `dev` (la que está publicada en hugolacaci.github.io/portfolio).

## 1. El portfolio hoy

- **Stack:** HTML, CSS y JS estático en `docs/` (GitHub Pages, rama `dev`, carpeta `/docs`). No hay framework ni build de JS. Las páginas de `docs/work/*.html` las genera `tools/build_work_pages.py` a partir de una lista `PROJECTS`, y el HTML generado se commitea. Las portadas y tarjetas para compartir salen de `tools/make_cover.py` y `make_share_card.py`.
- **Identidad («Key Art»):** riso a dos tintas sobre fondo violeta-negro. `--void #0B0710`, `--flare #FF3D57` (coral), `--volt #7C4DFF` (eléctrico), `--ivory #F7F1EA`. Tipografías Bricolage Grotesque (display) y Karla (texto). Escala de espaciado de 4 a 160 px, con grano y desregistro.
- **Alternativa ya hecha:** «Blueprint» en `/v3/`. Superficie técnica oscura, papel cálido «clavado» encima, notas al margen en monoespaciada y un grafo de nodos por proyecto. Acentos `--signal #C8F231`, `--marker #FF5A1F`, `--datum #6E8BFF`. Tipografías Space Grotesk, Inter y Space Mono.
- **Cómo se ven los proyectos ahora:** «The Work» es una cuadrícula de 8 tarjetas con portada. Cada una lleva a su página en `/work/`: texto, rol, documento embebido de Drive y «siguiente/anterior». Hay un riel lateral de secciones (`nav.rail`) y animaciones `data-reveal`.
- **Idioma:** solo inglés (`lang="en"`).
- **Lighthouse móvil:** ver el apartado 6.

## 2. Arquitectura propuesta

1. **Home:** añadir la credencial «TOEFL iBT 110/120 · C1 (Nov 2026)» al hero, junto al 9.1 del TFG. Solo las cifras; el PDF no se publica porque lleva datos personales. «The Work» pasa a tener filtros: **Web · Desktop · Game / ROM hack · Game design**. El trabajo académico actual se queda dentro de «Game design». Las tarjetas de proyectos con producto llevan vídeo al pasar el ratón (con `preload="none"`; en táctil se muestra el póster).
2. **Case studies nuevos** en `docs/work/<slug>.html`. Se generan igual que hoy, pero cada proyecto pasa a tener su propio archivo de datos (`content/work/<slug>.json`) en lugar de vivir en la lista de Python. Así, añadir un proyecto es crear un JSON y ejecutar `python tools/build_work_pages.py`. Sin framework: rinde mejor en Lighthouse y es coherente con lo que ya hay.
3. **Componentes** en `docs/components.js` + `docs/components.css`, JS vanilla sin dependencias. Cada componente se activa por atributos `data-*`, así que una página sin vídeo no carga nada de vídeo.
4. **Página transversal** `docs/ai.html`, «How I direct AI». Resume el método común (spec → reglas permanentes → fases con criterio de cierre → revisión y auditoría) y enlaza a los ejemplos de cada case study.
5. **Medios** en `docs/files/work/<slug>/{img,video,poster}`. Los originales sin comprimir van a `C:\Projects\portfolio-raw\`, fuera del repo.

## 3. Dirección visual, dos opciones

**A. Key Art ampliado (recomendada).** Se mantiene la identidad publicada: fondo violeta-negro, flare y volt, Bricolage y Karla. Los case studies lo amplían con dos reglas:
- El producto se enseña siempre dentro de un marco neutro (navegador, ventana de Windows 11 o GBA). Así sus propios colores (dorado de TFT, papel y tinta de Xuébàn, azul de Win11, verde de Esmeralda) no se pelean con los del portfolio.
- Las partes de proceso y de IA (specs, fases, extractos) usan un «papel» marfil con texto en monoespaciada, como documentos impresos en riso.

Por qué: es la identidad que ya está en la URL que se comparte, tiene carácter de diseñador de juegos y no obliga a rehacer las 8 páginas existentes.

**B. Blueprint.** Se adopta `/v3/` como identidad general. Su lenguaje de plano técnico, notas al margen y grafo de nodos encaja muy bien con «cómo dirigí a la IA»: los diagramas de pipeline y las fases son naturales ahí. Por qué no la recomiendo como primera opción: obliga a migrar todo el sitio, y el tono «documento técnico» le resta impacto al trabajo de game design más artístico (bosses, enemigos).

Si se elige A, se puede usar un toque de Blueprint solo en los diagramas de arquitectura (líneas finas y etiquetas en mono), sin cambiar la identidad.

## 4. Orden y peso de los proyectos

| # | Proyecto | Formato | Por qué en este orden |
|---|---|---|---|
| 1 | TFT Lab | Case study completo | El más completo y verificable: en producción, se actualiza solo, tiene tests y política de datos. Une diseño de sistemas de juego con producto web. |
| 2 | Soul Esmeralda | Case study completo | El más llamativo visualmente (dos jugadores a la vez), con mucho diseño de reglas. Depende de poder grabar dos jugadores reales (ver pendientes). |
| 3 | Xuébàn | Case study completo | El más pulido como producto y UX, con 12 specs y 8 prompts propios. Es el mejor ejemplo de «spec → producto». |
| 4 | Lexa | Case study completo | Herramienta de escritorio, UX de «no estorbar», enrutado entre motores y evaluación. No tiene historial git. |
| 5 | La Torre sin Cima | Case study de diseño | GDD de 1588 líneas, auditorías y prompts por fase. Se presenta como preproducción. |
| 6 | Umbral | Tarjeta secundaria | Solo si se hacen los cambios legales (ver pendientes). |
| 7 | Pokémon X Duo | Tarjeta secundaria | Hermano de Soul Esmeralda, sin medios propios todavía. |
| 8 | Reminiscence / Brumaria | Tarjeta secundaria | Hay 68 renders de mapas; casi todo el arte es de terceros y el repo es privado. |

## 5. Medios por proyecto

| Proyecto | Medio | Qué enseña | Duración | Cómo se graba |
|---|---|---|---|---|
| TFT Lab | Bucle de hero | Montar un tablero en /lab/board y simular | 8–12 s | Playwright, recordVideo 1440×900 (en curso) |
| TFT Lab | Demo con capítulos | Planner + simulador; drill con pista y solución; puzzle; búsqueda | 30–90 s cada una | Playwright, con capítulos medidos en un JSON aparte |
| TFT Lab | Medias anotadas | Home, comps, trainer, board (escritorio y móvil) | — | Capturas de Playwright a ×2/×3 |
| TFT Lab | Diagrama | Pipeline CDragon → sync → validate → commit/PR → deploy | — | SVG propio |
| TFT Lab | Captura | Un run del Action y un commit del bot | — | Captura de GitHub (sin datos personales) |
| Xuébàn | Hero + demo | Lección, ejercicio, flashcards FSRS, diccionario | 10 s + 60 s | Playwright, contra la URL pública o el build |
| Xuébàn | Antes/después | Iteraciones de diseño (si hay capturas en docs/) | — | Slider |
| Lexa | Hero + demo | Seleccionar texto → Ctrl+Alt+T; Ctrl+1/2/3; ficha; británico/americano; Business; historial | 10 s + 60 s | `ffmpeg -f gdigrab` de la ventana, con el instalador 0.1.0. MyMemory u Ollama si no hay clave |
| Lexa | Marco | Ventana de Windows 11 | — | Componente |
| Soul Esmeralda | Split-screen | J1 \| J2 en el mismo mapa, captura vinculada, caída Soul Link | 30–60 s | Dos mGBA + Lua + relay, gdigrab + hstack, escalado por vecino ×3 |
| Soul Esmeralda | Comparativa | Dos semillas con iniciales y salvajes distintos | 10 s | Smoke scripts `build/smoke/*.lua` |
| Soul Esmeralda | Diagrama | mGBA ↔ Lua ↔ relay ↔ Lua ↔ mGBA | — | SVG propio |
| Torre sin Cima | Documentos maquetados | GDD, auditorías, CSV, prompts | — | Render de los .md y .csv a HTML |
| Umbral | Capturas | Las que ya hay en docs/screenshots + recorrido | — | Playwright |

## 6. Lighthouse móvil del sitio actual

Medido sobre la web publicada el 2026-11-27, Lighthouse 12, perfil móvil:

| Página | Rendimiento | Accesibilidad | Buenas prácticas | SEO | LCP |
|---|---|---|---|---|---|
| Home | 82 | 86 | 100 | 100 | 3,8 s |
| work/tft-set | 80 | 92 | 100 | 100 | 3,6 s |

Causas principales:
- Las fuentes de Google bloquean el render (unos 2,3 s de ahorro estimado). Se arregla autoalojando las .woff2 con `font-display: swap`.
- Imágenes sin `srcset` (353 KiB en la home).
- Contraste de color insuficiente en algunos textos.
- Enlaces sin nombre accesible.
- En tft-set, el JS de las hojas bloquea el hilo principal 220 ms.

Todo esto se corrige en la Fase 5, y también beneficia a las páginas que ya existen.

## 7. Pendientes y preguntas para la ⏸

1. **Dirección visual:** A (Key Art ampliado) o B (Blueprint).
2. **Idioma:** el sitio está solo en inglés. ¿Escribo los case studies solo en inglés, o lo hago bilingüe ES/EN?
3. **Candidatos:** Torre sin Cima como case study de diseño y Umbral, Pokémon X Duo y Reminiscence como tarjetas secundarias. ¿De acuerdo?
4. **Xuébàn, privacidad:** el repo público incluye 144 apuntes del profesor y relatos personales, y el README tiene rutas personales. No lo toco (solo lectura), pero te recomiendo revisarlo. En el portfolio no enlazaré el código.
5. **Umbral, legal:** para mostrarlo hace falta poner el aviso de no afiliación con ETS/IELTS visible en la portada, el informe y el pie, y matizar «fiel a los exámenes reales» como estimación no oficial. Eso es un cambio en el repo de Umbral: ¿lo hago yo o lo haces tú?
6. **Soul Esmeralda:** no existe ningún `.bps`, solo ROMs completas en `release/` (no se publicarán). Para ofrecer descarga hace falta generar el parche contra tu ROM original. ¿Lo genero fuera del repo del proyecto? Además, el juego entre dos jugadores reales no está probado: lo intento al grabar y, si no funciona, lo digo en la página.
7. **Lexa:** el repo no tiene commits. ¿Fechas aproximadas de desarrollo para la línea temporal?
8. **TFT Lab:** no tiene CLAUDE.md; la dirección de la IA está en docs/PLAN.md y POLICY.md. La ontología genera TS, pero el modelo Pydantic no está generado, y Oracle es solo el hito M1. No lo venderé como terminado.
9. **Pokémon X Duo:** el README lleva una IP de Tailscale. No se publicará.
