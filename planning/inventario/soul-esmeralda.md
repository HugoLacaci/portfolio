# Pokémon Soul Esmeralda — inventario factual

## Qué es · Problema · Para quién
- Qué es: ROM hack de Pokémon Esmeralda sobre pokeemerald-expansion 1.17.2 con Randomlocke + Soul Link online para dos jugadores (`CLAUDE.md:1-3`, `docs/README_ES.md:1-4`).
- Problema: jugar un Nuzlocke aleatorizado en pareja con vínculos entre capturas, sin herramientas externas de randomización (`docs/SPEC.md` §4, §8).
- Para quién: el propio autor y su compañera (jugadora 2) (`docs/PROGRESS.md`, "PRIMERA PARTIDA REAL entre dos PCs").

## Stack
C (decomp, build con `make` en WSL2 Ubuntu, arm-none-eabi-gcc 14.2.1), Python (generadores `tools/soul/`), Lua 5.4 para mGBA 0.10+, Node.js (relay TCP, JSON por líneas, `soullink/server/server.js`), `.bps` previsto (`CLAUDE.md`, `docs/README_ES.md`).

## Qué es del autor y qué es upstream
- Upstream: pokeemerald-expansion `expansion/1.17.2` (commit `79dd4369`, "1.17.2 Release", autor grintoul1, 2026-10-31; historial aplastado, clon `--depth 1`, `docs/DECISIONS.md` F0). El resto del repo (30275 archivos versionados) es upstream/decomp.
- Propio, medido con `wc -l` sobre archivos versionados:
  - ROM: `src/soul_*.c`, `include/soul_*.h`, `include/config/soul.h`, `data/scripts/soul*.inc` = 25 archivos, 6629 líneas (mayores: `src/soul_link.c` 1789, `soul_random.c` 915, `soul_new_game_menu.c` 617, `soul_gacha.c` 610).
  - Tests: `test/soul_*.c` = 6 archivos, 2763 líneas.
  - Generadores: `tools/soul/*.py` = 4 archivos, 706 líneas.
  - Lua: `soullink/lua/` 7 archivos, 1315 líneas (incluye `json.lua` 179 y `addresses.lua` generado; si `json.lua` es de terceros: TODO(verificar)).
  - Servidor + test: 2 archivos, 1470 líneas. Protocolo + layout: 672 líneas.
  - Cambios en archivos upstream marcados `// SOUL:`: 37 archivos (`rg -l "SOUL:"`); p. ej. fix en `src/battle_util.c` (v10, `docs/PROGRESS.md`).
- Commits: 18 = 17 del autor (hugol, `38298ecc`..`7326b743`, 2026-11-10..16) + 1 upstream (`79dd4369`). `git diff --stat 79dd4369 HEAD`: 148 archivos, +15925/-48 (incluye docs).

## Funciones con evidencia
- Menú de partida nueva (14 opciones + semilla hex, antes del profesor Abedul): `src/soul_new_game_menu.c`, commit `c6255f76`; probado en mGBA (`docs/PROGRESS.md`, prueba 2026-11-10).
- Randomizador determinista en tiempo de ejecución (`species = Pick(hash(seed, ...))`, sin tablas en el save): `src/soul_rng.c`, `src/soul_random.c`, commit `4d3c4df5`; tiers de 1101 especies con `tools/soul/gen_tiers.py`; reglas portadas del proyecto Ruby (`CLAUDE.md` punto 5).
- Level cap dinámico + Caramelo Infinito: `src/soul_levelcap.c`, commit `bafbd74d`; cap visto en mGBA (PROGRESS Fase 4).
- Nuzlocke (una captura por zona, cláusulas, muerte permanente): `src/soul_nuzlocke.c`, commit `4ed97b36`. Opción "Derrota total = Game Over" sin efecto (PROGRESS, pendientes).
- Gacha en 35 Centros Pokémon, pity, hitos, vinculado: `src/soul_gacha.c`, commit `bafbd74d`; tabla portada de `004_Gacha.rb` (PROGRESS Fase 6).
- Soul Link: buzón EWRAM <-> bridge Lua <-> TCP <-> relay: `src/soul_link.c`, `soullink/lua/soullink.lua`, `soullink/server/server.js`, `soullink/protocol.md` (commits `4d3c4df5`, `981ef124`).
- Dos jugadores en el mismo mundo, se ven: `src/soul_partner.c` (partnerPos en el buzón, SPEC §8), commit `bafbd74d`. Probado en mGBA con datos simulados; primera partida real entre dos PC el 2026-11-10: conexión, semilla, iniciales y gacha vinculados funcionaron (PROGRESS). Verlo caminar en real: TODO(verificar).
- Vínculo entre capturas (misma zona = pareja), muerte en cadena, revivir, equipo espejo: `src/soul_link.c`, `src/soul_link_screen.c` (`docs/README_ES.md` "Reglas del vínculo").
- Intercambio de parejas, prodigioso por medalla, vendedor de objetos evolutivos/formas/megapiedras, mochila sin límite: commits `0792550a`, `e97d6eba`, `53f7cafd`, `4dbb5cb0`.
- Recuperación RESYNC/RESTORE de partida retrocedida: `1a0715fa`.
- Tests: 6 archivos `test/soul_*.c` en el runner de la expansion; `make check` = 5511 PASSED, 0 FAILED (v7, `docs/PROGRESS.md:3`; incluye ~5429 del upstream). Servidor `node --test` 17/17; códec Lua 136 comprobaciones (PROGRESS v4).

## Fechas y volumen
- Primer commit propio 2026-11-10 (`38298ecc`), último 2026-11-16 (`7326b743`). Días con commit: 10, 11, 12, 15 y 16 nov = 5 (`git log --format=%ad`). Versiones v2..v10 en `release/vN/`.
- Fases 0-8 hechas; Fase 9 (.bps) pendiente; Fase 10 opcional (`docs/PROGRESS.md`).

## Documentos de proceso
- `CLAUDE.md`: reglas de sesión, build WSL, ahorro de tokens, convenciones, prohibiciones.
- `docs/SPEC.md` (187 líneas, secciones 0-10): fuente de verdad; §0 reglas, §8 Soul Link, §9 fases, §10 calidad.
- `docs/PROGRESS.md` (174 l.): estado por fase, trampas, riesgos sin verificar.
- `docs/DECISIONS.md` (92 l.): una línea por decisión (F0, F1...).
- `docs/README_ES.md`: guía de juego y arranque.
Extractos:
- "Autonomía total (2026-11-10): decidir y avanzar sin pedir permiso; preguntar solo lo irreversible." `CLAUDE.md` (Inicio de sesión, punto 4)
- "Preferir generadores (Python en `tools/soul/`) a editar a mano decenas de mapas o tablas." `CLAUDE.md` (Reglas de trabajo)
- "Referencia de reglas ya probadas ... `C:\Projects\Pokemon Reminiscence\Plugins\Randomizer\` ... (portar la lógica y las tablas, no el código)." `CLAUDE.md` (Inicio de sesión, punto 5)
- "Modo Normal = comportamiento idéntico al juego original (sin regresiones)." `CLAUDE.md` (Convenciones)

## "La IA se equivocó y lo detecté"
- v3 `b3f20fd5`: en la primera partida real fallaron capturas sin datos y la desobediencia de Pokémon de gacha; arreglado con reparación de saves (PROGRESS 2026-11-10 noche).
- v4 `1a0715fa`: pérdida de partida de la jugadora 2 -> RESYNC/RESTORE.
- 2026-11-11: gacha desincronizado; causa documentada (regalo de +3 tiradas solo al jugador 1) y parche `sincronizar_gacha.lua` (PROGRESS).
- v9 `0e9ac42f`: combate multi no terminaba porque `Soul_GetTrainerTargetPartySize` rellenaba a Magno hasta `SOUL_RIVAL_MIN_PARTY`=4.
- v10 `7326b743`: Pokémon duplicado tras combate multi; causa en upstream (`AreMultiPartiesFullTeams` con flags del combate previo), arreglo en `src/battle_util.c`, diagnosticado con `rooms.json`.
- Sin arreglar: MT sin movimiento en el pool del suelo (PROGRESS v5b). Fases marcadas "sin probar en mGBA" y "Riesgos conocidos sin verificar" listados explícitamente.
- Incidente: ROM v5 copiada por error sobre la v4 con mGBA abierto, restaurada (PROGRESS v5).
- Qué detectó el usuario y qué el agente: TODO(verificar).

## Medios grabables
- Servidor: `cd soullink/server; node server.js` (puerto 7777; "Soul Link relay escuchando en 0.0.0.0:7777"). Bridge: editar `soullink/lua/config.lua` (host, port, room, password, name distinto) y en mGBA Tools > Scripting > Load `soullink/lua/soullink.lua`; abrir ROM, NEW GAME, MODO SOUL LINK (`docs/README_ES.md` "Jugar en Soul Link").
- Build: `wsl -d Ubuntu -u root -e bash -lc "cd '/mnt/c/Projects/Pokemon Soul Esmeralda SoulLink' && make -j$(nproc) > build.log 2>&1; tail -n 40 build.log"` (`CLAUDE.md`).
- ROM compilada presente: `pokeemerald.gba` (33554432 B) en la raíz; paquetes en `release/paquete_jugador1`, `release/v10/Actualizacion_v10.zip`, mGBA portable en `release/mgba-dev`. No se leyeron. `.bps`: NO existe ninguno (Fase 9 pendiente).
- Escenas: menú de partida nueva con semilla; aviso de primer encuentro de zona en combate; gacha en Centro Pokémon; pantalla VÍNCULOS; compañero caminando en el mapa (2 mGBA en un PC); muerte en cadena; intercambio en Centro; vendedor EVOLUCIÓN/FORMAS.
- Difícil de alcanzar: no hay menú debug (solo mención "tests, depuración" en DECISIONS F1). Atajo: scripts de prueba con `emu:setKeys` (START x5, A, menú, START, A cada 45 frames; ~6000 frames hasta el camión) en `build/smoke/*.lua` (PROGRESS, prueba mGBA); saves reales en `release/` (.sav; no leer ni publicar). Dos mGBA locales: `release/prueba_local_jugador2`.

## Créditos de terceros obligatorios
pokeemerald-expansion (rh-hideout) y pret/pokeemerald con sus colaboradores: `docs/CREDITS.md` y `CREDITS.md` (existen). Pokémon/Nintendo/Game Freak: IP ajena. mGBA (`release/mgba-dev/LICENSE.txt`). playit.gg usado como túnel en pruebas. "Pokemon Reminiscence" es proyecto propio del autor (Essentials, Ruby), no de terceros.

## Riesgos
- LEGAL: `release/` contiene ROM completas (`paquete_jugador1/*.gba`, zips de actualización) "por petición expresa suya" (PROGRESS 2026-11-10 tarde); ignoradas por git (`release/*`, `*.gba`, `*.sav`) pero NO publicar ni enlazar. El portfolio debe mostrar solo vídeo/capturas y un `.bps` (aún inexistente; requiere ROM Esmeralda limpia). `CLAUDE.md` "Prohibido: subir o distribuir la ROM".
- Privacidad: `rooms.json`, `server.log`, dirección del túnel y contraseñas de sala (`config.lua`); saves reales de la compañera; no mostrar en medios.
- Estado: varias funciones "sin verificar en emulador" (v5-v10); no afirmarlas como probadas.
