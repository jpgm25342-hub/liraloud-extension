# Checkpoint Migración Karaoke - LiraLoud v3

- **Ítem en progreso**: Implementación de karaoke en página web con LiraLoud como motor de audio en segundo plano
- **Fase actual**: KARAOKE_WEB (nueva subtarea dentro de Fase 3.6 o continuación adecuada)
- **Rama activa**: `dev`
- **Objetivo**: Karaoke renderizado en página web del navegador, motor TTS/karaoke en app desktop

## Plan de descomposición actualizado

- [x] **Subcomponente K1**: Content script y extracción de texto de páginas web ✅ (documentacion-karaoke.md Checkpoint 1)
- [ ] **Subcomponente K2**: Endpoint `/karaoke/analyze` en app desktop + lógica TTS→timestamps (documentacion-karaoke.md Checkpoint 2)
- [ ] **Subcomponente K3**: Inyección de resaltado karaoke sobre DOM de página web (documentacion-karaoke.md Checkpoint 3)
- [ ] **Subcomponente K4**: Integración popup/barra superior controles (documentacion-karaoke.md Checkpoint 4)
- [ ] **Subcomponente K5**: Pruebas completas y `npm run verify` (documentacion-karaoke.md Checkpoint 5)

## Verificación pending

- `npm run verify` aún no ejecutado para esta funcionalidad completa
- `check:cc:strict` por validar en content script y nuevos componentes
- Tests e2e por extender karaoke modo web (necesitarán selección de páginas)
- K1 completado: content script creado y funcionalidad básica de extracción de texto

## Siguiente acción exacta

1. ✅ K1 completado: Content script creado (content-script-karaoke.js)
2. Probar inyección de content script en pestañas activas
3. Implementar K2: Endpoint `/karaoke/analyze` en servidor_extension.py

## Siguiente acción exacta

1. Iniciar Subcomponente K1: Crear content script que inyecta en páginas web y extrae texto limpio
2. Posterior: Implementar endpoint karaoke en servidor_extension.py