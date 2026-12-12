# Checkpoint Migración LiraLoud v3

- **Ítem completado:** Fase 3 · **3.5 · Subcomponente 3.5B (`barra-superior`, `<SegmentacionManualBar />`, `#pantalla-carga`, `#lira-dialog-overlay`) — ÍTEM 3.5 CERRADO**
- **Fase actual:** LISTO_PARA_COMMIT
- **Rama activa:** `dev`
- **Veredictos:** `auditor-v3` -> `APROBADO` | `revisor-cierre-v3` -> `APROBADO_CIERRE`

## Plan de descomposición (3.5) — COMPLETO
- [x] Subcomponente 3.5A: `pantalla-bienvenida.html`, `lanzador.html`, `cuerpo-principal.html` (commit `bf6d2b6`)
- [x] Subcomponente 3.5B: `barra-superior.html`, `<SegmentacionManualBar />`, `#pantalla-carga`, `#lira-dialog-overlay` + cierre `[x] 3.5`

## Alcance cerrado en 3.5B
- Preact (`web/src/components/shell/`): `PantallaCarga.tsx (19)`, `DialogoOverlay.tsx (3)`, `index.ts`, y `barraSuperior/` (`BarraSuperior.tsx`, `BarraNavegacion.tsx`, `HerramientasEdicion.tsx`, `ControlesLectura.tsx`, `ZenEdicionBar.tsx`, `FiltrosLectura.tsx`, `BotonesGlobales.tsx`, `barraAcciones.ts`, `coloresSubrayado.ts`, `IconosBarraNav.tsx`, `IconosBarraHerram.tsx`, `IconoKofi.tsx`, `IconoEngranaje.tsx`, `IconoZenEdicionResumen.tsx`, `index.ts`).
- Integración/Tests: `web/index.html (166)`, `web/src/main.tsx (62)`, `tests/e2e/shell-barra-superior.spec.ts (106)`, `tests/e2e/zen-mode-paneles.spec.ts (135)`, `[x] 3.5` en `.agents/v3-roadmap.md`.
- Retiro físico: `D web/componentes/layout/barra-superior.html`, `D web/componentes/MAPA_COMPONENTES.txt`, directorio `web/componentes/layout/` eliminado.

## Verificación final
- `check:rules` OK | `check:cc:strict` max CC=2 (`--changed`) y CC=4 (`shell/`) | `typecheck` OK | `build` OK (`v3-main.js`)
- `node --test`: `147/147` pass | `Playwright`: `108/108` pass (`35.6s`) | `check-logs.mjs --last-session app.log`: OK

## Siguiente acción exacta tras `git commit` manual
1. Hacer `git commit` manual en `dev` (sugerido: `Fase 3.5B: Barra superior, pantalla carga y dialogo overlay en Preact (cierra 3.5)`).
2. Resetear este checkpoint a `IDLE` e iniciar **Ítem 3.6 (`Sistema de tutorial tipado` en `web/src/engines/tutorial/` + `tour-guia.html`)**.
