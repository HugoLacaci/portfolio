# Extractos: La Torre sin Cima (pendientes de aprobación del dueño)

Repo: `C:\Projects\Roguelike` (solo lectura). Cada cita lleva el original en español, su traducción al inglés (la que aparece en la página) y el comentario de la página. En las citas en inglés (prompts de arte) el texto es literal; solo se unen los saltos de línea en un párrafo.

Los números de línea son los de `cat -n` a 2026-11-28. Los documentos de proceso no están commiteados (solo `fdee525` existe); no hay otras versiones.

## Bloque «How I directed the AI» (`ai`, sección 7)

### 1. CLAUDE.md:11
- ES: «El encuadre comercial de la v0.4 fue un error amplificado y `docs/decisiones-auditoria.md` lo revirtió.»
- EN: "The commercial framing of v0.4 was an amplified mistake, and `docs/decisiones-auditoria.md` reversed it."
- Comentario: la regla permanente admite el error del proyecto en el propio archivo que lee la IA cada sesión, para que no se reintroduzca.

### 2. docs/prompts/fase-A-auditoria.md:20
- ES: «Un informe que diga que el documento está muy bien y sugiera "hacer playtesting pronto" es un informe fallido y te lo voy a devolver.»
- EN: "A report that says the document is very good and suggests "playtest early" is a failed report and I will send it back to you."
- Comentario: el estándar del encargo está escrito como criterio de rechazo.

### 3. docs/prompts/fase-A-auditoria.md:29
- ES: «Rebate tus propios hallazgos una vez. Para cada bloqueante, escribe el mejor argumento en contra de tu propia crítica antes de sostenerla. Si el contraargumento gana, baja la severidad.»
- EN: "Rebut your own findings once. For each blocker, write the best argument against your own critique before sustaining it. If the counter-argument wins, lower the severity."
- Comentario: obliga a la IA a atacar su propia crítica antes de entregarla.

### 4. docs/prompts/fase-A-cierre.md:9
- ES: «Donde una decisión contradiga tu recomendación, **manda la decisión**. Si crees que alguna es un error, dilo en el resumen final; no la reinterpretes por tu cuenta.»
- EN: "Where a decision contradicts your recommendation, **the decision rules**. If you think one is a mistake, say so in the final summary; do not reinterpret it on your own."
- Comentario: separa quién audita (la IA) de quién decide (yo).

### 5. docs/prompts/fase-A-cierre.md:54
- ES: «en un portfolio de diseño, un problema diagnosticado con su solución escrita vale más que el mismo problema arreglado en silencio.»
- EN: "in a design portfolio, a diagnosed problem with its solution written down is worth more than the same problem fixed in silence."
- Comentario: explica por qué tres hallazgos (N4, N9, N10) se documentan y no se implementan.

### 6. CLAUDE.md:175 (cita parcial, hasta «parche»)
- ES: «Cuando algo del GDD no funcione en la práctica, dilo explícitamente en tu resumen final en lugar de silenciarlo o improvisar un parche.»
- EN: "When something in the GDD does not work in practice, say so explicitly in your final summary instead of silencing it or improvising a patch."
- Comentario: regla permanente para la fase de código, donde el simulador contradirá números del diseño.

### Iteración (prompt → resultado → corrección → final)
- Prompt: `docs/prompts/fase-A-auditoria.md:32`.
  - ES: «Aquí va un ejemplo del nivel que espero, para calibrar. No lo copies: verifícalo y sigue tirando del hilo, porque puede que me esté equivocando.»
  - EN: "Here is an example of the level I expect, to calibrate. Do not copy it: verify it and keep pulling the thread, because I may be wrong."
- El ejemplo del prompt (línea 34) es el de 40–60 salas frente a 180–240; el resultado (`docs/auditoria-diseno.md`, H1 y §3.0) rehace la cuenta y lo deja como bloqueante H1. El resto de hechos (N2, N3) salen de `docs/auditoria-diseno-v2.md` y `docs/GDD_La_Torre_sin_Cima.md` §5.1.

## Briefs de dirección de arte (segundo bloque `ai`, citas literales en inglés)

### 7. docs/prompts-generacion-arte.md:30-37 (contrato de estilo)
"STYLE CONTRACT — apply strictly: flat hard-edged shading with exactly three tonal bands, no gradients, no soft airbrush; single light source from the upper left at 45 degrees, consistent shadow direction; uniform dark outline of even weight around the silhouette; desaturated neutral palette only — greys, muted browns, bone, steel; no saturated hues; centered single subject; fully transparent background; no text, no letters, no numbers, no watermark, no border, no frame, no drop shadow on the background; readable as a silhouette at 48x48 pixels."
- Comentario (página): va palabra por palabra en todos los prompts de iconos; el color de clase vive en el marco de la carta, no en el dibujo (líneas 40 del mismo archivo). No existe ninguna imagen generada.

### 8. docs/prompts-generacion-arte.md:83-90 (concepto del torso del Caballero)
"Concept exploration sheet: 9 variants of a heavy plate breastplate for a knight class in a dark fantasy tower-climbing RPG. Arrange as a 3x3 grid, each variant full body on a neutral grey background, side-three-quarter view, consistent scale and pose across all nine. Design constraint that matters most: each variant must break the character silhouette in a distinctive way — a shape that is recognisable when filled solid black. Vary the silhouette, not the surface detail. Muted painterly rendering, no text, no labels."
- Comentario: ancla el pilar 4 («se ve lo que se es»); el resultado solo orienta el modelado 3D y no se envía.

### 9. docs/prompts-generacion-arte.md:169-179 y :182 (plano de fondo, acto 1)
"Wide painterly background plate for a turn-based battle scene, 16:9, horizontal composition with a clear empty middle band where characters will stand and fight. Biome: a damp stone crypt with wet roots breaking through the masonry, low arches, standing water. Deep atmospheric perspective: distinct far, middle and near depth planes with visible separation, so the image can be cut into three parallax layers. Muted desaturated palette, a few warm emissive accents only. Moody directional light from the upper left. No characters, no creatures, no props in the centre of the frame, no text, no UI."
- Nota: el original tiene `{BIOMA}` en la línea 174; la frase del bioma se toma de la línea 182 (acto 1) y se inserta en su sitio.
- Comentario: pide capas separables para el parallax del montaje B.

## Regla de procedencia (no es cita, pero se parafrasea en el texto)
- `docs/prompts-generacion-arte.md:11`: «un asset se puede generar cuando no tiene que ser consistente con otro asset» (regla de la tubería §1). La página la parafrasea sin comillas.
