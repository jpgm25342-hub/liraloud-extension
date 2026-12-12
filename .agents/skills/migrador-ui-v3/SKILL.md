---
name: migrador-ui-v3
description: Migra paneles, modales interactivos y el shell principal de LiraLoud desde HTML/JS legado hacia componentes Preact + TypeScript en web/src/components/<modulo>/, retirando scripts zombis, handlers inline y fragmentos HTML huérfanos, conservando selectores, persistencia vía store hacia eel.guardar_ajustes_lectura() y pruebas E2E en Playwright.
---

# Migrador de UI — LiraLoud v3 (`migrador-ui-v3`)

Migra **un único panel, modal, vista del shell principal o subcomponente interactivo** por sesión desde `web/componentes/` y `web/js/` hacia Preact + TypeScript, manteniendo paridad funcional 1:1 y cero regresiones.

## Reglas comunes obligatorias

- **Backend congelado:** Prohibido tocar `backend/`, `app_principal.pyw` o cambiar firmas en `web/src/types/bridge.d.ts`.
- **Modo Privacidad Estricto:** Prohibido introducir llamadas de red (`fetch`, WebSockets, CDNs, APIs externas) cuando `modo_privacidad` esté activo.
- **Git manual:** Prohibido ejecutar `git commit` o `git push` automáticamente.
- **Graphify:** Consulta `graphify-out/` antes de escanear múltiples archivos manualmente y sugiere `graphify update .` al cerrar cambios grandes.

## Alcance y pasos de migración

1. **Inspección del módulo asignado:**
   - Lee el fragmento HTML correspondiente en `web/componentes/` y el archivo JS legado en `web/js/` (incluyendo modales/paneles restantes de `3.3`/`3.4` como `descarga-mp3`, `ocr-*`, `buscador`, `captura-*`, `creditos`, paneles minimalistas, y el shell principal en `3.5`: `pantalla-bienvenida`, `barra-superior`, `cuerpo-principal`, `lanzador`).
   - Verifica en `graphify-out/` o `web/js/tutorial/` qué `id`, `data-testid` o funciones globales dependen de ese módulo.
2. **Implementación en Preact + TypeScript:**
   - Crea los componentes tipados dentro de `web/src/components/<modulo>/` (`<= 500` líneas por archivo).
   - Conecta el estado compartido al store central tipado (`web/src/store/`) y consume el puente `window.eel` tipado mediante `web/src/types/bridge.d.ts`.
   - Elimina handlers `onclick`/`onchange` inline en HTML conectándolos directamente a props de Preact y acciones del store.
   - Respeta la regla de `.agents/rules/v3-migration.md`: archivos monolíticos (>500 líneas) se migran únicamente por subcomponente según plan aprobado.
3. **Preservación estricta de selectores y estilos:**
   - Conserva intactos todos los atributos `data-testid` y todos los `id` referenciados por el tutorial y por las hojas de estilo existentes en `web/css/`.
   - Mantén las clases CSS existentes en `web/css/` para lograr una migración visual 1:1.
4. **Retiro efectivo del legado (Fase 3):**
   - Retira las etiquetas `<script src="js/...">` zombis o ya reemplazadas en `web/index.html` dentro del mismo lote.
   - Elimina el fragmento `.html` migrado de `web/componentes/` si no es leído por tests activos, y limpia en `web/src/compat/` cualquier puente global que quede sin consumidor.
   - En `3.5`, reduce `web/index.html` a `<div id="app"></div>` + script de Vite y retira `web/componentes/`.
5. **Persistencia de configuración desde el store:**
   - Reemplaza la lectura manual del DOM por sincronización reactiva y tipada desde el store central hacia `eel.guardar_ajustes_lectura(...)` (garantizando hidratación previa `$ajustesHidratados` para no sobrescribir `modo_privacidad` u otras preferencias).
6. **Cobertura E2E en Playwright:**
   - Agrega o actualiza el test E2E correspondiente en `tests/e2e/` reutilizando `tests/e2e/mocks/eelMock.ts`.
   - El test debe ejercitar el flujo interactivo principal del módulo y verificar **cero errores de consola**, **cero `404`** y **cero excepciones no capturadas**.

## Uso de `modern-web-guidance`

- Consulta `modern-web-guidance` antes de implementar interacciones complejas de UI (`ime-safe-enter-submit`, `viewport-aware-dropdowns`, `context-menu`, `dialog`, gestión de foco y accesibilidad de teclado).
- **Regla de precedencia:** `.agents/rules/v3-migration.md` manda siempre. Prohibido rediseñar `web/css/` o alterar `id` / `data-testid` críticos.
- **Estabilidad en WebView2/Chromium:** Prohibido usar APIs experimentales (Origin Trials) sin aprobación explícita.

## Estándares de calidad, complejidad (CC < 10) y tiempos

- **Código limpio y sin duplicados relevantes:** funciones pequeñas y cohesivas; extraer helpers puros o subcomponentes reutilizables.
- **Complejidad ciclomática (`CC < 10` en nuevo/modificado; `15` en legado):** toda función, handler o componente nuevo o modificado en `web/src/` debe cumplir **CC < 10 (máximo 9)**, verificado con `npm run check:cc:strict`.
- **Tiempos de apertura y respuesta (`< 1000 ms` / `< 1 s`):** apertura inmediata sin bloquear el hilo principal ni esperar de forma síncrona llamadas lentas de `eel.*`.
- **Triaje de errores:** bloqueadores duros se corrigen de inmediato; hallazgos de calidad/CC/tests se corrigen consolidados en lote por ronda.

## Limitaciones estrictas

- **Prohibido** usar `any` (implícito o explícito).
- **Prohibido** crear variables nuevas en `window.*` o hacer crecer `web/src/compat/`.
- **Prohibido** tocar motores de tiempo real en `web/src/engines/` (salvo consumir sus APIs/stores expuestos).
- **Prohibido** rediseñar CSS, UX o lógica de negocio: la migración debe ser 1:1.
- **Prohibido** aprobar tu propio código: entrega el cambio al `orquestador-v3` para ejecutar `npm run verify` y pasar a `auditor-v3`.
- **Prohibido** modificar `backend/`, `app_principal.pyw` o `web/src/types/bridge.d.ts`.


---