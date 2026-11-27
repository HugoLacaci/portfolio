# Inventario: Pokémon Reminiscence (evolucionó a "Pokémon Brumaria")

## Qué es / intención / estado
- Fangame con Pokémon Essentials v21.1 (RPG Maker XP + mkxp-z, Ruby), con Hotfixes y Generation 9 Pack (README.md:1-5). Repo privado `HugoLacaci/pokemon-reminiscence` (git remote).
- Empezó como experimento Randomizer (7b7ac5a1) y derivó en un juego de casos detectivescos "Pokémon Brumaria": prólogo y Caso 1 «Redes vacías» (fa45873a), Caso 2 «Cosechas de niebla» (76a4ad47), expediente/interrogatorio/deducción en `Plugins/Brumaria/` (c53a80f0).
- Estado: **jugable como build de prueba** (`dist/Pokemon_Brumaria_prueba_2026-10-27_9ac4826d.zip`, 324 MB). El README sigue diciendo "todavía no se ha ejecutado dentro del juego" (README.md:7-10): está desactualizado, hubo playtests (6254bc69). No hay CLAUDE.md.

## Stack
Essentials v21.1, Ruby (mkxp-z). Plugins propios: Randomizer, Historia y Pruebas, Brumaria. Herramientas Node en `tools/` y `_herramientas/` (render de mapas a PNG, validar, empaquetar, indexar assets). Muchos plugins de terceros (DBK, MUI, Following Pokemon EX, Gen 9 Move Animation Project).

## Funciones con evidencia
- Randomizer por semilla en tiempo de ejecución (7b7ac5a1); salvajes por progresión (f8e7f343).
- Acto 1 «La Distorsión», eventos de 6 mapas (201660ee); Zona Safari por biomas y puzle de gimnasio (90d54a4d, 9a692f0d).
- Sistemas Brumaria: modo, intro, expediente, interrogatorio, deducción, mapa interactivo (c53a80f0).
- Renderizador de mapas a PNG (715ee07e): `docs/renders/` 68 PNG, `_vistas/` 7 PNG.
- Fusión de .rxdata para trabajo de dos personas (0e15f681; COLABORAR.md, REPARTO.md).

## Fechas y volumen
- 2026-10-12 a 2026-10-30; 8 días con commits (12, 13, 16, 17, 18, 19, 23, 30); pico de 43 commits el 13-oct.
- 100 commits, un solo autor. .git de 372 MB (assets pesados). Árbol limpio.

## Documentos de proceso + extractos
Prompts largos por fase: `docs/prompt_claude_code_parte1.md`, `prompt_claude_code_caso2.md`; informes `INFORME_FASE1.md`, `INFORME_CASO2_FASE0.md`; también `ASSET_INDEX.md`, `ASSETS_PENDIENTES.md`, `ENCARGOS.md`, `FUSION.md`, `DOMINANTE_Y_GANZUA.md`.
- `docs/prompt_claude_code_parte1.md:18`: "No puedes jugar el juego, así que **verifica visualmente**: construye una herramienta que renderice cada mapa a PNG"
- `docs/prompt_claude_code_parte1.md:16`: "**no lo inventes ni metas un placeholder feo**: añádelo a `docs/ASSETS_PENDIENTES.md`"
- Mismo archivo, regla 7: "Al terminar cada fase, para y dame un resumen ... No avances de fase sin mi visto bueno."

## Medios posibles y cómo obtenerlos
- Ya existen PNG: `docs/renders/` (mapas renderizados) y `_vistas/` (Safari, gimnasio de Cedolán, campo de pruebas). Usan tilesets de terceros: revisar licencias antes de publicar.
- Gameplay: descomprimir el zip de `dist/`, ejecutar `Game.exe` (o "Modo pruebas (depuracion).bat" para atajos) y grabar vídeo del Caso 1/2.
- Atajos de prueba: inicio rápido con F y Campo de Pruebas, mapa 80 (README.md:147+, 44cc9cc2).

## Créditos / legal
Pokémon: IP de Nintendo/Game Freak/Creatures. Essentials y colaboradores (`Credits.txt`), RPG Maker XP (licencia por colaborador, COLABORAR.md), plugins de terceros instalados "sin modificar" (DBK, MUI, Following Pokémon EX...), tilesets BW de Wilson Scarlox, Scarloxy y Carrasco (9e8ec015; créditos en `Assets_Fuente/descargas/CREDITOS.md`, TODO(verificar)). COLABORAR.md: repo privado por contener gráficos con copyright; no publicar repo ni zip. El traspaso de sus reglas al proyecto Emerald lo indica el dueño; no verificado aquí.

## Recomendación
**Incluir como tarjeta secundaria**: narrativa de casos y herramientas propias (renderizador, fusión de rxdata) con mucho volumen en 3 semanas, pero casi todo lo gráfico es ajeno/Nintendo y no distribuible; mostrar con capturas de mapas y vídeo corto, no con la build.
