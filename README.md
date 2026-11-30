# PTE Llenadora

- [Llenadora L6](Llenadora%20L6/README.md) reúne la academia actual con su código, evaluaciones, recursos y [PDF originales](Llenadora%20L6/documentos/). La biblioteca conserva el alcance impreso de cada fuente. La aplicación de esos procedimientos a L6 está pendiente de validación con Seguridad.
- [Llenadora L7](Llenadora%20L7/COBERTURA-DOCUMENTAL.md) reúne seis procedimientos, sus [PDF originales](Llenadora%20L7/documentos/) y un historial de aprendizaje propio.

Desde la raíz ejecuta `npm.cmd start` en PowerShell. Abre `http://localhost:3000` y elige **L6** o **L7** en el menú **Llenadora**. También puedes entrar directamente a L7 en `http://localhost:3000/l7/`. Ejecuta `npm.cmd test` para verificar ambas líneas. Para consultar L6 sin servidor, abre `index.html` directamente en el navegador.

Los archivos de resultados de L6 se conservan en `DATA_DIR`, y L7 guarda su historial en `DATA_DIR/l7`. Con la configuración local predeterminada, `DATA_DIR` es `Llenadora L6/data`.

Para actualizar los recursos visuales de L7 tras cambiar las fuentes, ejecuta desde esta raíz `python "Llenadora L6/tools/extract_documents.py" "Llenadora L7"`. Si agregas un código nuevo, registra sus temas y preguntas con el procedimiento descrito en el README de L6.
