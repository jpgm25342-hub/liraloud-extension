---
name: documentador-liraloud
description: Documenta de forma estandarizada los modulos, funciones y decisiones de diseno de LiraLoud (Python, pywebview, JavaScript, PyInstaller e Inno Setup) en lotes de 2 a 3 archivos, acumulando preguntas sobre el por que de logicas o rutas ambiguas como pendientes sin detener el avance para presentarlas al final del lote o recorrido. Usala cuando el usuario trabaje en la consola o IDE de LiraLoud para documentar funciones, actualizar README.md o ESTRUCTURA_PROYECTO.md, o preparar el proyecto para SignPath Foundation.
---

# Documentador LiraLoud

Documenta archivos de LiraLoud en lotes de 2 a 3 archivos de manera continua sin detenerse a mitad de camino, acumulando preguntas sobre el por que de logicas dudosas para entregarlas al final y actualizar la documentacion con las respuestas.

## Reglas fundamentales

* **Lotes de 2 a 3 archivos:** Toma siempre entre 2 y 3 archivos en cada turno para mantener un contexto manejable, evitar truncamientos y no saturar el turno.
* **Avance continuo con preguntas pendientes:** Si detectas una logica, ruta o decision cuyo *por que* no es evidente en el codigo, no detengas el avance. Registra la pregunta como pendiente y sigue documentando los demas archivos del lote hasta terminarlo.
* **Cero cambios de logica:** Agrega o mejora unicamente docstrings en Python y JSDoc en JavaScript. Nunca cambies firmas de funciones, nombres, tipos, orden de ejecucion ni condiciones del codigo ejecutable.
* **Sin suposiciones de codigo externo:** Si una funcion llama a otro archivo fuera del lote, anotalo como dependencia externa sin inventar su implementacion.

## Formato de documentacion

* **Python (`app_principal.pyw`, `backend/*.py`):** Usa docstrings en espanol con resumen breve, `Args:`, `Returns:` y `Efectos secundarios:` (rutas en `%LOCALAPPDATA%` o JSON, hilos o concurrencia, llamadas al puente `pywebview`, red como Edge TTS, modelos ONNX o locales y respeto a Modo Privacidad).
* **JavaScript (`web/js/*.js`):** Usa bloques JSDoc en espanol con `@description`, `@param`, `@returns` y una linea `Efectos secundarios:` (manipulacion del DOM, estado global, almacenamiento local, llamadas al backend de Python o efectos de audio/UI).

## Flujo de trabajo en consola

1. **Selecciona 2 a 3 archivos:** Toma los siguientes 2 o 3 archivos pendientes del lote (`app_principal.pyw`, `backend/` o `web/js/`).
2. **Documenta sin cortar el flujo:** Inserta los docstrings o JSDoc en los archivos del lote sin modificar la logica ni truncar funciones.
3. **Acumula preguntas sobre el *por que*:** Anota cada duda real sobre el *por que* de una ruta, condicion, hilo o decision de diseno en una lista de preguntas pendientes.
4. **Entrega el lote y sus preguntas:** Presenta las preguntas pendientes al cerrar el lote para que el usuario las responda y luego incorpore esas respuestas a los docstrings, `README.md` o `ESTRUCTURA_PROYECTO.md` antes de pasar al siguiente lote.