# 🚀 LiraLoud Connector — Extensión de Navegador

Extensión oficial para **Google Chrome**, **Microsoft Edge**, **Brave** y navegadores Chromium. Permite enviar cualquier documento PDF o artículo web que estés viendo en el navegador directamente a tu aplicación **LiraLoud** para escucharlo con voces neuronales de alta calidad y lectura inteligente en un solo clic.

---

## ✨ Características

- ⚡ **1-Clic para escuchar:** Abre el documento en LiraLoud y enfoca la ventana automáticamente.
- 📄 **Detección inteligente de PDFs:** Descarga y carga PDFs en línea (`https://.../documento.pdf`) o archivos locales abiertos en el navegador (`file:///...`).
- 🌐 **Soporte para Artículos Web:** Si estás en un blog, noticia o tutorial, LiraLoud lo convierte limpiamente a PDF y lo abre para su lectura.
- 🖱️ **Menú Contextual:** Haz clic derecho sobre cualquier enlace a un PDF o sobre la página y selecciona *"📖 Enviar a LiraLoud"*.
- ⌨️ **Atajo de Teclado Global:** Presiona `Alt + L` en cualquier pestaña para enviarla a LiraLoud al instante sin abrir menús.
- 🔒 **100% Privado y Seguro:** La comunicación se realiza exclusivamente entre tu navegador y tu propia máquina (`127.0.0.1`), sin servidores intermedios ni telemetría externa.

---

## 🛠️ Cómo Instalarla en tu Navegador (Modo Desarrollador)

Puedes probar e instalar la extensión en 15 segundos siguiendo estos pasos:

### En Microsoft Edge:
1. Abre Microsoft Edge y ve a: `edge://extensions/`
2. En la barra lateral izquierda, activa el interruptor **"Modo de desarrollador"**.
3. Haz clic en el botón superior **"Cargar descomprimida"** (o *Cargar extensión sin empaquetar*).
4. Selecciona esta carpeta: `PROYECTOS\LIRALOUD2\liraloud-extension`.
5. ¡Listo! Verás el icono de LiraLoud en tu barra de extensiones.

### En Google Chrome o Brave:
1. Abre Chrome o Brave y ve a: `chrome://extensions/`
2. En la esquina superior derecha, activa el interruptor **"Modo de desarrollador"**.
3. Haz clic en el botón **"Cargar extensión sin empaquetar"**.
4. Selecciona esta carpeta: `PROYECTOS\LIRALOUD2\liraloud-extension`.
5. ¡Listo! Te recomendamos fijar el icono en la barra de herramientas para tenerlo siempre a mano.

---

## 📦 Cómo Publicarla por Aparte en GitHub

Esta carpeta está diseñada como un proyecto completamente autónomo. Si deseas crear un repositorio en GitHub para la extensión:

1. Crea un repositorio nuevo en GitHub (por ejemplo `liraloud-extension` o `liraloud-browser-connector`).
2. Abre una terminal dentro de esta carpeta:
   ```bash
   cd liraloud-extension
   git init
   git add .
   git commit -m "feat: versión inicial de la extensión LiraLoud"
   git branch -M main
   git remote add origin https://github.com/TU_USUARIO/liraloud-extension.git
   git push -u origin main
   ```

---

## 🏪 Cómo Publicarla en las Tiendas Oficiales

### 1. Preparar el archivo `.zip`
Comprime todo el contenido de esta carpeta (asegúrate de que `manifest.json` esté en la raíz del archivo ZIP, no dentro de una subcarpeta):
- En Windows: Selecciona todos los archivos (`manifest.json`, `background.js`, carpetas `icons` y `popup`) -> Clic derecho -> *Comprimir en archivo ZIP*. Nómbralo `liraloud-extension-v1.0.0.zip`.

### 2. Chrome Web Store
1. Accede al [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole/).
2. Haz clic en **"Nuevo elemento"** y sube el archivo `.zip`.
3. Completa la descripción, sube capturas de pantalla de la extensión y selecciona la categoría *Productividad* / *Accesibilidad*.
4. Envía a revisión.

### 3. Microsoft Edge Add-ons
1. Accede al [Microsoft Partner Center](https://partner.microsoft.com/dashboard/microsoftedge).
2. Crea una cuenta de desarrollador de Edge (el registro es gratuito).
3. Haz clic en **"Crear nueva extensión"** y sube el mismo archivo `.zip`.
4. Envía a revisión.

---

## 🔧 Requisitos Técnicos

Para que la extensión envíe documentos con éxito, la aplicación de escritorio **LiraLoud** debe estar ejecutándose en tu equipo. LiraLoud levanta automáticamente un receptor local en el puerto `54321` cuando se inicia.
