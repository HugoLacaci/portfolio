# Extractos del bloque `ai` — soul-esmeralda

Repo: `C:\Projects\Pokemon Soul Esmeralda SoulLink`. Las citas van en español (original, sin tocar); el comentario va en inglés en la página. Pendiente de aprobación del dueño: 6 extractos.

1. Cita: "Autonomía total (2026-11-10): decidir y avanzar sin pedir permiso; preguntar solo lo irreversible."
   - Fuente: `CLAUDE.md:11`
   - Comentario: The one permission rule I gave the model. Everything reversible it decided and logged; only irreversible choices came back to me.

2. Cita: "Preferir generadores (Python en `tools/soul/`) a editar a mano decenas de mapas o tablas."
   - Fuente: `CLAUDE.md:46`
   - Comentario: A hack touches dozens of maps. A generator can be re-run and checked; a hand edit cannot.

3. Cita: "Ruby/Essentials: portar la lógica y las tablas, no el código"
   - Fuente: `CLAUDE.md:13` (fragmento literal de la línea 12-13; se omite la ruta local)
   - Comentario: The rules were already tested in my earlier Pokémon Essentials project. The model could port the logic and the tables, not the code.

4. Cita: "Modo Normal = comportamiento idéntico al juego original (sin regresiones)."
   - Fuente: `CLAUDE.md:60`
   - Comentario: A guard-rail for a hack: with the mod switched off, the game must behave like the original.

5. Cita: "Subir o distribuir la ROM. `.gba` y `.sav` están en `.gitignore`. Se entrega solo `.bps` + README."
   - Fuente: `CLAUDE.md:66` (bajo el encabezado "Prohibido", línea 65)
   - Comentario: The legal line is a permanent rule the model reads every session, not something I remember at release time.

6. Cita: "Riesgos conocidos sin verificar en emulador: el menú de partida nueva (gráficos), el mensaje de zona en el combate, el script `Soul_EventScript_ShowMessage` lanzado desde `SoulLink_Update`, y `soullink.lua` (API de sockets de mGBA)."
   - Fuente: `docs/PROGRESS.md:85-86`
   - Comentario: Progress notes separate "built and tested" from "not yet seen in an emulator". Unproven work is listed, not hidden.

## Datos de la página que no son citas (para revisión)
- Fallos de la IA: `docs/DECISIONS.md` (v3, v4, v9/2026-11-15, v10/2026-11-16) y `docs/PROGRESS.md:108-110,173-174`; hashes `b3f20fd5`, `1a0715fa`, `0e9ac42f`, `7326b743` (`git log`).
- "We played a full run": afirmación del dueño (no consta en el repo; PROGRESS solo registra la primera sesión real, 2026-11-10).
