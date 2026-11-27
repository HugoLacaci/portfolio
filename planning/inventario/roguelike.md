# Inventario: La Torre sin Cima (Roguelike)

## Qué es / intención / estado
- Roguelike de mazmorras con combate táctico por turnos y clase mutable: tres Sellos colocados en orden cambian stats, mazo, pasivas y apariencia (CLAUDE.md:7-9). Diseño completo: 6 clases, 56 composiciones, 41 Vocaciones, 216 secuencias; slice: 3 clases, 10 composiciones, 7 Vocaciones, 27 secuencias.
- Intención declarada: pieza de portfolio de diseño de sistemas, no producto comercial (CLAUDE.md:11; docs/decisiones-auditoria.md:9).
- Estado: **solo preproducción/diseño, sin código ni juego**. Fase A (auditoría) cerrada el 2026-09-11; Fase 0 (fundaciones en Unity) pendiente (CLAUDE.md, "Estado de las fases"). `tools/` solo contiene `export_csv.py`.

## Stack (planificado, no construido)
Unity URP 2D, arquitectura hexagonal con simulador headless y CSV de balance (docs/arquitectura-hexagonal.md v4); datos en `docs/data/*.csv` exportados desde `Documentacion_Roguelike.xlsx`; arte con render 3D a 2D y generación de imagen (docs/tuberia-arte.md).

## Entregables con evidencia
- GDD v0.5: 1588 líneas (docs/GDD_La_Torre_sin_Cima.md).
- Dos auditorías de diseño: 475 y 565 líneas (H1-H20, N1-N19); registro de decisiones 134 l.
- Arquitectura 499 l., tubería de arte 375 l., banco de prompts de arte 227 l.
- Datos CSV: clases (6 filas), combinaciones (216), vocaciones (41), fragmentos de tooltip (22), matriz de clases (44) en docs/data/.
- Prompts por fase en docs/prompts/: fase-A-auditoria, fase-A-cierre, fase-0-fundaciones, fase-1-dominio-combate.

## Fechas y volumen
- Git: 1 commit, fdee525, 2026-09-04 ("Fase A: auditoría, GDD v0.4..."). Documentos fechados hasta 2026-09-11; hay 25 cambios sin commitear (git status). Commitear antes de citar fechas.
- `docs/horas.csv`: cabecera + 1 fila (2026-09-11, fase A) con la columna horas vacía: **sin horas registradas** (total no calculable). Plan: ~1.975 h en 8 trimestres, 78 h/mes (CLAUDE.md:25-31).
- Arte generado: **no existe ninguna imagen** (0 png/jpg/webp en el repo; tampoco svg/pdf). Solo prompts de texto.

## Documentos de proceso + extractos
- `CLAUDE.md:11`: "**Objetivo: pieza de portfolio para conseguir empleo en la industria** ... **No es un producto comercial**"
- `docs/prompts/fase-A-auditoria.md:7`: "Actúa como el comité de revisión de diseño de un estudio AAA ... ponte tres sombreros a la vez y hazlos discutir entre ellos"
- `docs/prompts/fase-0-fundaciones.md:20`: "Presupuesto: ~50 horas. Si vas camino de doblarlo, para y dime ... señal de sobre-ingeniería"
- Además: `docs/prompts-generacion-arte.md:11` regla "un asset se puede generar cuando no tiene que ser consistente con otro asset". CLAUDE.md fija precedencia entre documentos y marca `docs/archive/` como histórico.

## Medios posibles y cómo obtenerlos
No hay medios; se maquetan documentos:
1. Tabla de precedencia de documentos (CLAUDE.md) + línea de fases A / 0 / 1.
2. Extractos de `docs/decisiones-auditoria.md` (hallazgo, decisión, acción).
3. Muestra de `docs/data/combinaciones.csv` y `vocaciones.csv` (216 secuencias, 41 Vocaciones).
4. Tabla "se genera / no se genera" de `docs/prompts-generacion-arte.md` §1 y el contrato de estilo (§2).
5. Captura de la matriz en `Documentacion_Roguelike.xlsx`.
No fabricar maquetas de arte: no existen.

## Créditos / legal
Obra original; sin IP de terceros detectada. Si se genera arte con IA, declararlo (decisiones-auditoria.md, N5: la transparencia suma).

## Recomendación
**Incluir como case study completo de diseño (sin jugable)**: es lo más fuerte en diseño de sistemas y en dirección de IA (auditorías, decisiones, prompts por fase); declarar que es preproducción y commitear el trabajo pendiente.
