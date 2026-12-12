# Reglas Operativas de LiraLoud para `ub-mode` y Métricas de Calidad

Estas restricciones son **intocables** al aplicar `ub-mode` o cualquier métrica/herramienta de análisis estático, complejidad, duplicación o mutación en **LiraLoud**:

1. **Arranque en frío `< 1.0 s`:** Prohibido agregar imports pesados al arrancar (`app_principal.pyw`, paquetes RPC o módulos cargados antes de `webview.create_window()`). Verificar siempre con `bateria de pruebas.bat 9`.
2. **Loaders diferidos y retrocompatibilidad:** Preservar todos los `lazy loaders` protegidos con `threading.Lock` y la retrocompatibilidad mediante `sys.modules` / `patch.object` en los `__init__.py` de paquetes (`servicios_rpc/`, `motor_audio/`, `rag_module/`, `edicion_pdf/`).
3. **Modo 100 % Offline estricto:** Nunca abrir, importar ni permitir llamadas de red (`edge_tts`, proveedores cloud, descargas externas) cuando `estado_app.modo_privacidad_estricta=True`.
4. **Disciplina de alcance y métricas:** No realizar refactors cosméticos amplios ni cambiar reglas de negocio o umbrales sin solicitud explícita. Tratar cualquier métrica (CRAP, complejidad ciclomática, similitud AST, mutación) como **señal de diagnóstico**, nunca como verdad absoluta.
5. **Reglas de commits / git:** No hacer `commit` ni `push` automáticamente (aunque `ub-mode` lo mencione en *Practice*) salvo que el usuario lo pida explícitamente.

## Comandos de Auditoría desde `%USERPROFILE%\.qa_venv` (entorno aislado)

Todas las herramientas de auditoría viven fuera de `entorno_lira` en `%USERPROFILE%\.qa_venv` para no engordar el instalador `.exe`:

- **Complejidad ciclomática (`radon`):**
  ```powershell
  & "$env:USERPROFILE\.qa_venv\Scripts\radon.exe" cc backend/ -s -n C
  ```
- **Lint / código muerto / estilo (`ruff`, solo diagnóstico):**
  ```powershell
  & "$env:USERPROFILE\.qa_venv\Scripts\ruff.exe" check backend/
  ```
- **Cobertura real sobre tests de LiraLoud (`coverage` ejecutado con `entorno_lira` + `PYTHONPATH`):**
  ```powershell
  $env:PYTHONPATH = "$PWD;$env:USERPROFILE\.qa_venv\Lib\site-packages"
  & entorno_lira\Scripts\python.exe -m coverage run --source=backend test_rag_hibrido.py
  & entorno_lira\Scripts\python.exe -m coverage report -m --include="backend/ia/rag_module/*"
  ```
- **Mutación AST no destructiva compatible con Windows (`lira_mutator.py`):**
  ```powershell
  & "$env:USERPROFILE\.qa_venv\Scripts\python.exe" "$env:USERPROFILE\.qa_venv\Scripts\lira_mutator.py" backend/audio/motor_audio/sintesis.py --test tests/test_lectura_teatro_logica.py --func cocinar_ahora_pro --max 25
  ```
