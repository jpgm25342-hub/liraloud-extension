# Plan de Implementación - Karaoke en Página Web con LiraLoud como Motor

## Arquitectura General

```
Extensión Navegador (Content Script + Popup)
       ↔ (HTTP / JSON) ↔ App Escritorio (Python - TTS, voces, filtros)
       ↓ (inyección DOM)                                             
      Página Web (karaoke renderizado en el visor del navegador)
```

### Flujo de Trabajo Completo

1. **Usuario hace clic** en el icono de LiraLoud en la extensión Chrome/Edge
2. **Popup abre** con controles de karaoke (play/pause, velocidad, voz)
3. **Content script inyectado** en la página web actual
4. **Content extrae texto** del DOM de la página (preservando estructura HTML)
5. **Extensión envía texto** a app desktop (`POST /karaoke/analyze` en `127.0.0.1:54321`)
6. **App desktop procesa** con motor TTS (Edge TTS, Piper, Kokoro generando timestamps)
7. **App devuelve sincronización**: `{palabra, startTime, endTime}` para cada palabra
8. **Content script recibe** datos y aplica resaltado CSS sobre el texto de la página
9. **Karaoke visual**: Cada palabra se resalta sincronizado con la reproducción de audio
10. **Usuario oye** voz natural y **ve** resaltado en su página web

## Endpoints API (App Escritorio - Mínimas Modificaciones)

### POST /karaoke/analyze (NUEVO)
**Este es el endpoint clave** - recibe texto y parámetros, devuelve sincronización palabra por palabra.

Cuerpo petición:
```json
{
  "texto": "El rápido zorro marrón salta sobre el perro perezoso",
  "voz": "EdgePiedra",        // voz seleccionada
  "velocidad": 1.0            // velocidad normal 1.0, 0.5 lento, 2.0 rápido
}
```

Respuesta exitosa:
```json
{
  "ok": true,
  "sincronizacion": [
    { "palabra": "El", "start": 0.0, "end": 0.45 },
    { "palabra": "rápido", "start": 0.45, "end": 0.92 },
    { "palabra": "zorro", "start": 0.92, "end": 1.38 },
    { "palabra": "marrón", "start": 1.38, "end": 1.85 },
    { "palabra": "salta", "start": 1.85, "end": 2.32 },
    { "palabra": "sobre", "start": 2.32, "end": 2.78 },
    { "palabra": "el", "start": 2.78, "end": 3.25 },
    { "palabra": "perro", "start": 3.25, "end": 3.72 },
    { "palabra": "perezoso", "start": 3.72, "end": 4.18 }
  ]
}
```

Respuesta error:
```json
{ "ok": false, "error": "No se pudo procesar el texto" }
```

### NUEVO: GET /privacy/status

```http
GET http://127.0.0.1:54321/privacy/status
```

Respuesta:
```json
{
  "ok": true,
  "modo_privacidad": true/false,
  "nivel_restricciones": "basico" | "restringido" | "maximodo",
  "mensaje": "Modo privacidad activado - ciertas funciones limitadas"
}
```

### NUEVO: GET /contenido/tipo

```http
GET http://127.0.0.1:54321/contenido/tipo?url=http://ejemplo.com
```

Respuesta:
```json
{
  "ok": true,
  "tipo": "web_pdf" | "web_normal" | "privacy" | "desconocido",
  "es_pdf": boolean,
  "recomendacion": "karaoke_pagina" | "importar_app" | "modo_privacidad"
}
```

### Endpoints Existentes (No modificar o mínima cambios)

#### POST /abrir (Ya existe en background.js)
Ya envía URL, título, texto, html. Puede reutilizarse o el nuevo endpoint `/karaoke/analyze` puede ser un subconjunto optimizado solo para generar timestamps.

#### POST /voces/seleccionar (Ya existe o se agrega)
Conectar con el selector de voces en el popup.

## Implementación Content Script

### Estructura del archivo
Crear `content-script-karaoke.js` que se inyecta en páginas web.

### Código principal

```javascript
// content-script-karaoke.js

// 1. Estilos CSS para karaoke (inyectar una sola vez)
const style = document.createElement('style');
style.textContent = `
  .karaoke-container span {
    position: relative;
    display: inline-block;
  }
  .karaoke-container span.karaoke-current {
    background-color: #fff3a1;
    transition: background-color 0.1s ease;
  }
  .karaoke-container span.karaoke-current::after {
    content: '';
    position: absolute;
    bottom: -2px;
    left: 0;
    right: 0;
    border-bottom: 2px solid #ffa500;
    clip-path: inset(50%);
    transition: clip-path 0.1s ease;
  }
`;
// Evitar inyectar estilos duplicados
if (!document.getElementById('karaoke-style')) {
  style.id = 'karaoke-style';
  document.head.appendChild(style);
}

// 2. Función para extraer texto estructurado del DOM
function extraerTextoEstructurado() {
  const container = document.createElement('div');
  container.innerHTML = document.body.innerHTML;
  
  // Quitar elementos no deseados
  const elementsToRemove = [
    'script', 'style', 'nav', 'header', 'footer', 'iframe',
    '.sidebar', '.menu', '.advertisement', '.nav'
  ];
  
  elementsToRemove.forEach(selector => {
    container.querySelectorAll(selector).forEach(el => el.remove());
  });
  
  // Extraer todos los elementos de texto significativo
  const spans = [];
  function traverse(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent.trim();
      if (text && text.length > 1) {
        const span = document.createElement('span');
        span.textContent = text;
        span.dataset.originalIndex = spans.length;
        spans.push(span);
        // Reemplazar nodo de texto por span
        node.parentNode.replaceChild(span, node);
      }
    } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName !== 'BR') {
      node.childNodes.forEach(traverse);
    }
  }
  
  document.body.normalize();
  traverse(document.body);
  
  return { spans, htmlOriginal: document.body.innerHTML };
}

// 3. Recibir datos de sincronización desde background
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'karaoke-iniciar') {
    const { sincronizacion } = request;
    aplicarKaraoke(sincronizacion, document.body);
  }
  if (request.action === 'karaoke-detener') {
    detenerKaraoke();
  }
  if (request.action === 'karaoke-velocidad') {
    // Actualizar velocidad de los timestamps
  }
});

// 4. Aplicar resaltado karaoke
function aplicarKaraoke(sincronizacion, cuerpoPagina) {
  let indicePalabra = 0;
  const totalPalabras = sincronizacion.length;
  
  // Función para resaltar la palabra actual
  function resaltarActual() {
    if (indicePalabra >= totalPalabras) return;
    
    const palabraActual = sincronizacion[indicePalabra];
    
    // Remover clase anterior
    const palabrasAnteriores = document.querySelectorAll('.karaoke-current');
    palabrasAnteriores.forEach(el => el.classList.remove('karaoke-current'));
    
    // Aplicar clase a palabra actual
    const elementosSpan = cuerpoPagina.querySelectorAll('span[karaoke-container]');
    if (elementosSpan[indicePalabra]) {
      elementosSpan[indicePalabra].classList.add('karaoke-current');
    }
    
    indicePalabra++;
  }
  
  // Intervalo para avanzar palabras
  const intervalo = setInterval(() => {
    resaltarActual();
    
    if (indicePalabra >= totalPalabras) {
      clearInterval(intervalo);
    }
  }, 100); // 100ms por palabra - ajustable
}

// 5. Función para detener karaoke
function detenerKaraoke() {
  // Remover clases de resaltado
  const actuales = document.querySelectorAll('.karaoke-current');
  actuales.forEach(el => el.classList.remove('karaoke-current'));
}
```

### Inyección del content script

En `background.js`, inyectar el content script en pestañas activas:

```javascript
// Inyectar content script cuando se hace clic en karaoke
async function inyectarContentScript(tabId) {
  try {
    const result = await chrome.scripting.executeScript({
      target: { tabId },
      files: ['content-script-karaoke.js']
    });
    return result;
  } catch (e) {
    console.error("Error injecting content script:", e);
    return null;
  }
}
```

## Modificación a popup/popup.js

### Controles agregados

```javascript
// Estado karaoke
let karaokeActivo = false;
let intervaloKaraoke = null;

// Iniciar karaoke en página actual
async function iniciarKaraoke() {
  const tab = await chrome.tabs.query({ active: true, currentWindow: true });
  const textoPagina = extraerTextoDePestana(tab[0].id);
  
  // Enviar a app desktop para análisis karaoke
  const response = await fetch('http://127.0.0.1:54321/karaoke/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      texto: textoPagina,
      voz: document.getElementById('selector-voz').value,
      velocidad: document.getElementById('control-velocidad').valueAsNumber
    })
  });
  
  const data = await response.json();
  
  if (data.ok && data.sincronizacion) {
    // Enviar a content script inyectado
    await chrome.tabs.sendMessage(tab[0].id, {
      action: 'karaoke-iniciar',
      sincronizacion: data.sincronizacion
    });
    
    karaokeActivo = true;
    actualizarInterfazPopup();
  }
}

// Detener karaoke
function detenerKaraoke() {
  karaokeActivo = false;
  actualizarInterfazPopup();
  
  // Enviar a content script para detener
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    chrome.tabs.sendMessage(tabs[0].id, { action: 'karaoke-detener' });
  });
}

// Actualizar interfaz del popup
function actualizarInterfazPopup() {
  const btn = document.getElementById('btn-karaoke');
  if (karaokeActivo) {
    btn.innerHTML = '▮▮ Pausar karaoke';
    btn.className = 'btn-secondary';
  } else {
    btn.innerHTML='▶ Iniciar karaoke';
    btn.className = 'btn-primary';
  }
}
```

## Integración con Barra Superior v3

Los controles también pueden agregarse a `BarraSuperior.tsx` en la migración v3:

```tsx
// En BarraSuperior.tsx, agregar segmento karaoke
<ToolbarSegment id="karaoke" title="Karaoke">
  <KaraokeButton 
    isActive={estado.karaokeActivo} 
    onToggle={toggleKaraoke} 
    velocidad={estado.velocidad} 
    onVelocidadChange={cambiarVelocidad} 
    voz={estado.vozActual} 
    onVozChange={cambiarVoz} 
  />
</ToolbarSegment>
```

## Consideraciones Críticas

### 1. Modo Privacidad
Cuando `modo_privacidad_estricta` esté activo en la app desktop:
- El content script **NO debe inyectar** estilos CSS modificatorios
- Mostrar mensaje en popup: "Karaoke desactivado en modo privacidad"
- Opcional: karaoke básico con subrayado simple (sin estilos complejos)

### 2. Performance
- El content script debe ser **muy ligero**
- Usar `requestAnimationFrame` en lugar de `setInterval` para transiciones más suaves
- Actualizar solo las palabras necesarias, no todo el DOM en cada ciclo
- **Objetivo**: impacto < 50ms por actualización de palabra en páginas promedio

### 3. Compatibilidad con Páginas
- Probar con:
  - Blogs y artículos noticiosos (mucho texto estructurado)
  - Páginas con mucha división en `<div>` y `<span>`
  - Páginas con estructura semántica `<article>`, `<section>`
  - Páginas con contenido dinámico (SPAs, cargado via AJAX)
- Manejo de edge cases: páginas casi vacías, solo imágenes, solo formularios

### 4. Seguridad
- El content script solo se inyecta cuando el usuario explícitamente activa karaoke
- **No inyectar automáticamente** en páginas de banca, login, dominios sensibles
- Permiso necesario en `manifest.json`: `"activeTab"`, `<all_urls>` o dominios específicos
- Verificar que no inyecte código que pueda leer contraseñas o datos sensibles

### 5. Fallback / Modo Básico
Si la app desktop no responde o hay error:
- Mostrar en popup: "Error conectando con LiraLoud desktop"
- Ofrecer "Karaoke básico" con tiempos estimados (palabra cada 0.5s por defecto)
- Permitir al usuario usar la funcionalidad aunque la app no esté abierta (con limitaciones)

## Checklist de Implementación

### Fase 1: Content Script y Extracción de Texto
- [ ] Crear `content-script-karaoke.js`
- [ ] Lógica de extraer texto limpio del DOM
- [ ] Inyección de estilos CSS de resaltado
- [ ] Manejo de remover elementos no deseados (scripts, navs, ads)

### Fase 2: Endpoint Karaoke en App Desktop
- [ ] Implementar `POST /karaoke/analyze` en `servidor_extension.py`
- [ ] Usar motor TTS existente para generar timestamps
- [ ] Probar con `curl` ejemplos de texto variados
- [ ] Manejar voces y velocidades como parámetros

### Fase 3: Integración Background ↔ Content Script
- [ ] Modificar `background.js` para inyectar content script
- [ ] Manejar mensaje `karaoke-iniciar` con datos de sincronización
- [ ] Manejar mensaje `karaoke-detener`
- [ ] Conectar popup con inyección de content script

### Fase 4: Popup y Controles de UI
- [ ] Actualizar `popup/popup.js` con botones karaoke
- [ ] Selector de voz conectado con app desktop
- [ ] Control de velocidad
- [ ] Indicador visual de estado karaoke

### Fase 5: Integración Barra Superior v3
- [ ] Agregar segmento karaoke en `BarraSuperior.tsx`
- [ ] Compatibilidad con modo Preact/TS
- [ ] Probar transición popup ↔ barra superior

### Fase 6: Pruebas y Verificación
- [ ] `npm run verify` - batería completa
- [ ] `check:cc:strict` - validar CC < 10 en nuevos componentes
- [ ] 147/147 tests unitarios pass
- [ ] 108/108 playwright tests pass
- [ ] Probar karaoke en ≥ 3 tipos de páginas web
- [ ] Verificar performance: impacto < 50ms por palabra
- [ ] Test modo privacidad: karaoke desactivado cuando activo

## Comandos de Verificación Post-Implementación

```bash
# Verificar batería completa
npm run verify

# Validar complejidad ciclomática
npm run check:cc:strict

# Ejecutar tests unitarios
npx --package vitest vitest run

# Ejecutar tests e2e (playwright)
npx playwright test

# Probar endpoint karaoke manualmente
curl -X POST http://127.0.0.1:54321/karaoke/analyze \
  -H "Content-Type: application/json" \
  -d '{"texto":"Hola mundo","voz":"EdgePiedra","velocidad":1.0}'
```

---
*Última actualización: 2026-12-10*