# Documentación de Implementación de Karaoke en Página Web

## Objetivo Principal

**LiraLoud como motor de audio en segundo plano** — la extensión navegador captura el contenido de la página web y utiliza los motores TTS/filtros/karaoke de la aplicación de escritorio, pero el resaltado sincronizado (karaoke) se renderiza **directamente sobre la página web** en el visor del navegador, sin necesidad de importar el documento al visor de LiraLoud desktop.

Esto permite:
- El usuario permanece en su página web (Gmail, blogs, noticias, artículos, etc.)
- El karaoke se muestra sobre el texto original de la página
- LiraLoud desktop actúa como "motor de audio" (TTS, voces naturales, filtros)
- No se requiere abrir la aplicación de escritorio
- Compatible con modo privacidad (restricciones aplicadas)

## Arquitectura con Manejo de Privacidad y Tipos de Contenido

```
Extensión Navegador (Content Script + Popup)
       ↓ (análisis de tipo de contenido)
Clasificador de Contenido (web vs PDF vs privado)
       ↓
       ├── Página Web Normal → Karaoke en página
       ├── PDF → Importar a app desktop o mensaje
       └── Modo Privacidad → Restricciones activas
```

## Flujo de Trabajo Mejorado

1. **Usuario hace clic** en el icono de LiraLoud en la extensión
2. **Content script inyectado** en la página web actual
3. **Clasificador de contenido** determina el tipo:
   - **Página web normal** (Gmail, blogs, noticias, etc.) → Aplicar karaoke en página
   - **PDF detectado** → Opción: importar a app desktop o ver mensaje
   - **Modo privacidad activo** → Aplicar restricciones inmediatamente
4. **Según tipo**, se ejecuta la ruta correspondiente:
   - Ruta normal: content script extrae texto → app desktop genera timestamps → resaltado en página
   - Ruta PDF: background.js usa flujo existente `/abrir` para importar a app desktop
   - Ruta privacidad: content script se desactiva o limita a modo básico

## Modo Privacidad - Restricciones

Cuando `modo_privacidad_estricta` esté activo en la app desktop o en la extensión:

### Funciones que SE BLOQUEAN:
- [x] Inyección de estilos CSS modificatorios que alteren el diseño de la página
- [x] Lectura y almacenamiento de selecciones de texto sensibles
- [x] Envio de contenido de páginas web sensibles a la app desktop sin censura
- [x] Inyección de content script en páginas de banca, login, salud, etc.

### Funciones que PERMANECEN (modo básico):
- [ ] Botón play/pause karaoke básico (solo resaltado, sin voces TTS)
- [ ] Indicador visual de que modo privacidad está activo
- [ ] Acceso directo a abrir la app desktop si el usuario lo desea
- [ ] Modo "solo lectura" con subrayado simple (sin resaltado coloreado)

### Implementación de Modo Privacidad

En `content-script-karaoke.js`, agregar verificación al inicio:

```javascript
// Verificar modo privacidad
async function verificarModoPrivacidad() {
  try {
    const response = await fetch('http://127.0.0.1:54321/privacy/status', {
      method: 'GET',
      credentials: 'include'
    });
    const data = await response.json();
    
    if (data.modo_privacidad) {
      // Desactivar karaoke completo, modo básico solo
      window.LIRALOUD_PRIVACY_MODE = true;
      aplicarModoBasico();
      return true;
    }
  } catch (e) {
    console.error("No se pudo verificar modo privacidad:", e);
  }
  return false;
}

// Modo básico: solo subrayado, sin colores llamativos
function aplicarModoBasico() {
  // Remover clases karaoke-current y karaoke-highlight
  const actuales = document.querySelectorAll('.karaoke-current, .karaoke-highlight');
  actuales.forEach(el => el.classList.remove('karaoke-current', 'karaoke-highlight'));
  
  // Aplicar subrayado simple con CSS
  const estiloBasico = `
    .karaoke-basico span { 
      text-decoration: underline !important; 
      text-underline-position: under !important; 
      text-decoration-color: #666 !important; 
    }
  `;
  // Aplicar o remover según sea necesario
}
```

## Manejo de Tipos de Contenido

### 1. Páginas Web Normales (Gmail, Blogs, Noticias, etc.)

**Ruta completa:**

1. Content script extrae texto limpio del DOM
2. Enviar a `POST /karaoke/analyze` en app desktop
3. Recibir timestamps palabra por palabra
4. Content script aplica resaltado karaoke con CSS sobre el texto
5. Audio reproduce (la app desktop puede reproducir audio o el navegador puede usar su propio TTS)

**Ventaja:** Usuario permanece en Gmail/readando la página, ve karaoke sincronizado.

### 2. PDFs (Documentos PDF en el navegador)

**Ruta PDF:**

1. Detectar que el contenido es un PDF (content-type o extensión URL)
2. **Opción A - Importar a app desktop:**
   - Usar flujo existente `enviarALiraLoud()` con el URL del blob:/http PDF
   - Abrir en visor de LiraLoud desktop con karaoke completo
   - El usuario cambia de pestaña/ventana a la app desktop

2. **Opción B - Mensaje informativo:**
   - Mostrar en popup: "PDF detectado. Para mejor experiencia, abra en LiraLoud desktop."
   - Botón "Abrir en LiraLoud" que envía el PDF a la app desktop
   - No intentar karaoke en página (complejidad mayor, mejor usar visor dedicado)

**Decisión con el usuario:** ¿Usar opción A (importar automatico) o B (preguntar)?

### 3. Modo Privacidad

**Ruta privacidad:**

1. Al detectar modo privacidad activo:
   - Content script se desactiva funciones completas
   - Solo modo básico: subrayado simple, sin resaltado de colores
   - No enviar contenido de página a app desktop
   - Mostrar icono/indicador en popup de que modo privacidad está activo
   - Opción "solo lectura" en popup

2. **Comportamiento en sitios sensibles:**
   - Gmail, Outlook, Office 365, bancos, login pages
   - Automáticamente activar modo privacidad restrictivo
   - Popup muestra: "Modo privacidad activado - karaoke limitado"

## Endpoints API (Actualizados)

### POST /karaoke/analyze (Mantenido)

Recibe texto y devuelve sincronización. **No usar cuando modo privacidad activo.**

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

## Voices Available (Todas)

Todas las voces del motor TTS de LiraLoud están disponibles:

| Voz | Motor | Características |
|------|--------|-----------------|
| EdgePiedra | Edge TTS | Voz neural, alta calidad, solo Windows/Edge |
| EdgeNeural | Edge TTS | Varias acentos y géneros |
| PiperFemale | Piper | De código abierto, buena calidad |
| PiperMale | Piper | De código abierto, buena calidad |
| KokoroFemale | Kokoro | StyleTTS 2, neural |
| KokoroMale | Kokoro | StyleTTS 2, neural |
| Personalizada | API externa | Si usuario configura propia voz |

En el popup/selector, mostrar todas estas opciones. En modo privacidad, **ocultar selector de voces** o dejar solo "voz femenina/masculina básica" del motor seleccionado.

## Checklist de Implementación Mejorado

### Fase 1: Content Script y Clasificador de Contenido
- [ ] Crear `content-script-karaoke.js`
- [ ] Lógica extraer texto limpio del DOM
- [ ] **Agregar:** Clasificador de contenido (web vs PDF vs privacy)
- [ ] **Agregar:** Verificación modo privacidad al inyectar
- [ ] Inyección de estilos CSS condicionales (karaoke vs modo básico)

### Fase 2: Endpoint Karaoke en App Desktop
- [ ] Implementar `POST /karaoke/analyze` en `servidor_extension.py`
- [ ] Usar motor TTS existente para generar timestamps
- [ ] **Agregar:** Endpoint `GET /privacy/status`
- [ ] **Agregar:** Endpoint `GET /contenido/tipo`
- [ ] Probar con `curl` ejemplos variados

### Fase 3: Integración Background ↔ Content Script
- [ ] Modificar `background.js` para inyectar content script
- [ ] Manejar mensaje `karaoke-iniciar` con datos de sincronización
- [ ] Manejar mensaje `karaoke-detener`
- [ ] Conectar popup con inyección de content script
- [ ] Manejar rutas diferentes según tipo de contenido

### Fase 4: Popup y Controles de UI
- [ ] Actualizar `popup/popup.js` con botones karaoke
- [ ] **Agregar:** Indicador de modo privacidad en popup
- [ ] **Agregar:** Opción "Abrir en LiraLoud desktop" para PDFs
- [ ] **Agregar:** Ocultar selector de voces en modo privacidad
- [ ] Control de velocidad (solo modo básico en privacidad)

### Fase 5: Integración Barra Superior v3
- [ ] Agregar segmento karaoke en `BarraSuperior.tsx`
- [ ] Compatibilidad con modo Preact/TS
- [ ] **Agregar:** Detectar tipo de contenido desde barra superior

### Fase 6: Pruebas y Verificación
- [ ] `npm run verify` - batería completa
- [ ] `check:cc:strict` - validar CC < 10 en nuevos componentes
- [ ] 147/147 tests unitarios pass
- [ ] 108/108 playwright tests pass
- [ ] **Probar escenarios:**
  - [ ] Karaoke en página web normal (blog, noticia)
  - [ ] PDF detectado → importar a app desktop
  - [ ] Modo privacidad activado → funciones restringidas
  - [ ] Sitios sensibles (Gmail, etc.) → modo privacidad automático
- [ ] Verificar performance: impacto < 50ms por actualización de palabra

## Casos de Uso Ejemplos

### Caso 1: Leyendo un blog
1. Usuario entra a un blog de noticias
2. Clica icono LiraLoud
3. Se inyecta content script, detecta "web_normal"
4. Aplica karaoke con resaltado amarillo sobre el texto
5. Voz natural comienza, palabras se resaltan sincronizado
6. Usuario puede seguir la lectura en la página misma

### Caso 2: Abriendo un PDF en el navegador
1. Usuario tiene abierto un PDF en pestaña (viewer.pdf viewer)
2. Clica icono LiraLoud
3. Content script detecta "es_pdf: true"
4. Mostrar en popup: "PDF detectado. ¿Importar a LiraLoud desktop?"
5. Opciones: [Importar] [Cancelar]
6. Si hace clic "Importar": usa flujo `/abrir` para ir a app desktop
7. Karaoke completo en visor de LiraLoud (no en página web)

### Caso 3: Usando Gmail u Outlook
1. Usuario tiene abierta su cuenta de Gmail
2. Clica icono LiraLoud
3. Content script detecta sitio sensible + modo privacidad puede estar activo
4. Si modo privacidad: aplicar modo básico (solo subrayado)
5. Si no hay modo privacidad: preguntar o limitar karaoke
6. **Objetivo:** Que funcione pero con restricciones para no exponer contenido sensible

### Caso 4: Modo Privacidad Activado
1. Usuario ha activado modo privacidad en configuración de LiraLoud
2. Clica icono en cualquier página
3. Content script verifica `modo_privacidad: true`
4. Aplica `aplicarModoBasico()`
5. Popup muestra: "Modo privacidad activado - karaoke limitado a subrayado simple"
6. Funciones completas desactivadas hasta desactivar modo privacidad

## Consideraciones Finales

1. **Experiencia de usuario consistente:** Sin importar la página, el icono de LiraLoud debe funcionar de manera predecible
2. **Privacidad primero:** El modo privacidad debe ser opt-in y ser claro sobre qué funciones están limitadas
3. **Fallback inteligente:** Si una ruta falla (PDF, privacidad, error), la alternativa debe ser fluida
4. **Performance en foco:** El content script nunca debe ser el cuello de botella - mantenerlo < 2KB gzipped, ejecución < 50ms
5. **Compatibilidad edge cases:** Páginas con diseño complejo, SPAs (Single Page Apps), contenido cargado dinámicamente

---
*Última actualización: 2026-12-10*