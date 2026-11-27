# Inventario: Pokémon X — Randomlocke Duo

## Qué es / intención / estado
- Mod de Pokémon X (3DS) para el emulador Azahar: randomizador por semilla + plugin 3GX + servidor relay para dos jugadores (README.md:1-4).
- Intención: Randomlocke para dos jugadores (duelos con ruleta y robo). Proyecto "hermano" del hack Soul Link de Esmeralda: docs/SPEC.md:23 lo cita como referencia de diseño (gacha, tiers, servidor).
- Estado: **prototipo avanzado, jugable** (docs/PROGRESS.md:3): fases 0-7 hechas salvo verificaciones en juego, fase 8 aplazada, fase 9 (release) a medias. Hay paquete de jugador y parches en `release/`. Base real: X USA 1.0 (PROGRESS.md:3); CLAUDE.md y SPEC dicen 1.5. TODO(verificar) cuál manda.

## Stack
Fork de UPR-FVX 1.6.3 (Java/Gradle) · plugin 3GX en C++ con CTRPluginFramework (devkitARM) · `core/` C++ portable con tests (CMake/ctest) · servidor Node.js + SQLite (`node:sqlite`) · scripts PowerShell y Python (`tools/probe.py`, RPC UDP de Azahar). Fuente: CLAUDE.md:11-30.

## Funciones con evidencia
- Randomizador con preset `rlduo`, tiers T1-T5, salvajes progresivos, sin Revivir: 520668f, c2745ad.
- Gacha y tienda en Centros Pokémon; Caramelos Raros infinitos: c7f7c66, 4b08489.
- Level cap por líder y reglas Nuzlocke: e0902f1, aa5a9aa.
- Servidor relay (salas, duelos con ticket, ruleta HMAC, robo transaccional): 14edcd7; decisión de ruleta en docs/DECISIONS.md:51.
- Modo Duo en el plugin (duelos, premios, robo con custodia): b00b3ce. Intercambio prodigioso: e5bc02b, 0a8ae60.
- Paquete instalable de jugador (Azahar + Java + plugin, sin ROM): 0dcaf81, ac1c4d7; `release/RandomlockeDuo_jugador.zip`.
- Direcciones de RAM verificadas, con método: docs/MEMORY.md (42 líneas).

## Fechas y volumen
- 2026-11-17 a 2026-11-26 (último commit 2026-11-26 21:39). 3 días con commits (17, 25, 26); pausa intermedia (5092dcc "en pausa", 114be53 "retomar").
- 59 commits; un solo autor (aparece con 2 identidades git: 57 + 2). 1 cambio sin commitear.
- Docs propios: SPEC 257 l., PROGRESS 82, DECISIONS 87, PRUEBAS 83, CONEXION 54, SOUL_DATA 77, MEMORY 42.

## Documentos de proceso + extractos
SPEC.md (fuente de verdad), CLAUDE.md (65 l.), PROGRESS.md (checklist por fases), DECISIONS.md (una línea por decisión), PRUEBAS.md (pasos de prueba numerados).
- `docs/SPEC.md:24`: "Nunca leas archivos enormes enteros (GARC, código desensamblado, el código fuente completo del randomizador). Usa rg -n acotado y rangos de líneas."
- `docs/SPEC.md:28`: "No puedes ver la pantalla del emulador. Para verificar en Azahar dame pasos de prueba cortos y numerados y pídeme el resultado o el log"
- `CLAUDE.md:7-8`: "Una fase por sesión (dos si son pequeñas). Al cerrar: build OK, tests en verde, PROGRESS.md, commit, pedir `/clear`."
(Muestran dirección de IA: control de tokens, fases, verificación con humano en el bucle.)

## Medios posibles y cómo obtenerlos
- No hay capturas ni vídeos propios en el repo (solo PNG de la documentación de UPR-FVX, ajenos). TODO(verificar) si existen en otro sitio.
- Capturar: `powershell -ExecutionPolicy Bypass -File tools\start_test.ps1`, abrir `emu\azahar-run1\azahar.exe` y cargar la ROM propia (README.md:11-13). Pantallas útiles: menú Select, gacha, ruleta, `out\run_s26112601\rlduo_resumen.txt`.
- Diagramas posibles: arquitectura core/plugin/servidor (mapa de carpetas de CLAUDE.md) y `server/protocol.md`.
- Jugarlo exige ROM propia: no hay demo pública posible.

## Créditos / legal
IP de Nintendo/Game Freak. No se distribuye ROM (.gitignore excluye .3ds/.cia/.sav). Usa UPR-FVX (fork; licencia TODO(verificar)), Azahar (GPLv2, incluido en el paquete, 9e78af3), CTRPluginFramework/libctru. Mostrar solo capturas y código propio; nada de ROM ni assets extraídos. El README contiene una IP de Tailscale: no publicarlo tal cual.

## Recomendación
**Incluir como tarjeta secundaria** (o case study corto): sistema técnico complejo (mod de memoria + servidor + protocolo) y proceso bien documentado, pero sin medios propios, sin demo pública y atado a IP de Nintendo; mejor emparejarlo con el proyecto Soul Link de Esmeralda.
