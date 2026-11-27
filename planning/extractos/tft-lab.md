# TFT Lab: extractos del bloque `ai` (pendientes de aprobar)

Repo: `C:\Projects\tft-lab` (no hay CLAUDE.md ni archivo de prompts). Las comillas son literales.

| # | Cita | Fuente exacta | Comentario que la acompaña |
|---|---|---|---|
| 1 | "Oracle never asserts game state it did not read from a tool result." | `docs/PLAN.md:5` | Regla del agente de análisis planificado: toda afirmación apunta a evidencia. Oracle solo está planificado (M1 hecho). |
| 2 | "No downloading or storing third-party video." | `docs/POLICY.md:7` | Límite duro que descarta caminos de implementación antes de escribir código. |
| 3 | "Post-game analysis only. Nothing reads the game live, tells the player what to do while playing, or injects input." | `docs/POLICY.md:21` | La línea que no cruzo con un juego de Riot: nada en vivo. |
| 4 | "the DATA must still ship when Riot renames an augment mid-set." | `scripts/validate.ts:9-10` (la frase cruza dos líneas del comentario) | Explica por qué las discrepancias de contenido curado son avisos; escrito tras la versión estricta que paró el sitio. |
| 5 | "A failed run also opens an issue, so a silent break cannot last for days." | `.github/workflows/sync-set.yml:14` | Un job programado que nadie vigila debe avisar de su propio fallo. |
| 6 | "The schema is what prevents drift; the Python models are generated from it when the API exists." | `docs/PLAN.md:34` | Por eso no se afirma que haya modelos Python: el plan dice que aún no se generan. |

Cita adicional dentro de `iterations`: "the site stayed on 18.2" (mensaje del commit `f032eef`, cuerpo, línea 2).

Hechos de commits usados sin cita: `8c7b260`, `eba8731`, `c601fbc`, `f032eef`, `6a72db7` (`docs/PLAN.md:9`), `d1fcbd3`, `7b0c01e`.
