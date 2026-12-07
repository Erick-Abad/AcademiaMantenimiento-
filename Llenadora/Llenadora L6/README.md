# Academia Técnica de Envasado V3.0

Sistema integral de capacitación y evaluación de procedimientos industriales.

Este espacio reúne el material de estudio de L6. Cada ficha conserva las líneas y los equipos impresos en su fuente. Confirma con Seguridad qué procedimientos aplican a L6.

## Ejecutar

1. Usa Node.js 22 o superior. El proyecto no requiere instalar dependencias para ejecutar la aplicación.
2. Abre la carpeta del proyecto y ejecuta `npm start` (`npm.cmd start` si PowerShell bloquea el intermediario de npm).
3. Abre `http://localhost:3000`. En **Biblioteca** puedes filtrar por código, línea, máquina, categoría y revisión.
4. Registra un CN de prueba en **Mi perfil** para asociar el avance al colaborador. Cada manual tiene el botón **REALIZAR EVALUACIÓN**. La nota de aprobación es 70/100.
5. En **Administración** puedes consultar el historial, las preguntas con más errores, los porcentajes de avance y aprobación, y exportar a Excel mediante CSV UTF-8.

También puedes abrir `index.html` directamente en Chrome o Edge. En ese modo, los datos quedan en el perfil del navegador de ese equipo. El modo servidor sincroniza perfiles, progreso e intentos desde el navegador. Si una escritura local falla o la sincronización queda pendiente, la aplicación lo indica.

## Datos y acceso

- `DATA_DIR` controla la carpeta de almacenamiento. Por defecto es `data/`. Con el servidor detenido puedes respaldar `learning-v3.json` y, si existe, `results.json`.
- V3 registra cada intento de forma independiente y califica nuevamente en el servidor a partir de las selecciones. Las retransmisiones del mismo intento conservan un solo registro. Se almacena la duración, fecha UTC, revisión del manual y aciertos por pregunta.
- Las mejores notas de V2 se leen desde `results.json`; V2 no conservaba todos los intentos del servidor. No hay forma de reconstruir los intentos ni las respuestas que V2 descartó. Los registros históricos se identifican como V2 en el panel. V3 también lee los datos locales de V2 cuando el navegador todavía los conserva en el mismo origen. El progreso sin CN puede asociarse al perfil al registrarse.
- Configura `ADMIN_TOKEN` para proteger el panel y la consulta del historial de V2. Sin esa clave, el panel solo se habilita en una conexión local de desarrollo. El CN sigue siendo una identificación declarada por el usuario. Usa datos ficticios para las pruebas.
- En Render, `render.yaml` prepara el servicio Node.js, `NODE_ENV=production`, la clave administrativa como secreto y el disco persistente en `/var/data`. Para conservar datos anteriores, reutiliza el directorio o copia su respaldo al nuevo disco antes de iniciar el servicio. Usa una instancia mientras se guarde en JSON. Los PDF son accesibles desde la biblioteca, por lo que entregar acceso remoto al servicio implica dar acceso a esas copias documentales.

## Agregar un procedimiento

1. Coloca el PDF original para L6 en `documentos/`. Deja intacta la copia de origen.
2. Instala PyMuPDF en tu entorno de trabajo y ejecuta `python tools/extract_documents.py`. El script genera `content/sources.js`, una vista por página e imágenes incrustadas agrupadas por código en `assets/procedimientos/`.
3. Agrega la ficha en `content/editorial.js` con revisión comprobable, líneas, máquina, categoría, objetivo, un tema por página, referencias y observaciones. Usa `null` o una lista vacía para datos que la fuente no permite confirmar.
4. En `content/questions.js`, registra cada pregunta con el formato `página|pregunta|respuesta correcta|distractor 1|distractor 2|distractor 3`. La primera opción es la clave interna y la interfaz baraja las cuatro. Conserva el orden de las filas publicadas porque su índice identifica la pregunta en los intentos. Si cambia la revisión y cambian preguntas, conserva el banco y el catálogo históricos antes de publicar el reemplazo.
5. Si la fuente lo permite, agrega lectura guiada de diagramas, una secuencia o una identificación visual en `content/activities.js`.
6. Verifica la ficha, el PDF y la matriz en **Trazabilidad**, y ejecuta las pruebas. Toda incorporación se muestra pendiente de validación de Seguridad.

Los módulos V2 se conservan en `content/legacy.js`. Consulta [el informe de cobertura](COBERTURA-DOCUMENTAL.md) para ver referencias pendientes y diferencias entre copias.

## Pruebas

```powershell
npm.cmd test
node tools/smoke-browser.js "C:/Program Files/Google/Chrome/Application/chrome.exe"
```

La prueba de navegador usa una instancia temporal de Chrome, datos ficticios y la API local. La suite Node comprueba los archivos, las referencias página-pregunta, la conservación de histórico, la calificación del servidor y la persistencia de múltiples intentos.

## Migración futura a Express, MySQL y Aiven

`server.js` entrega archivos y adapta HTTP. `learning.js` concentra validación, calificación y persistencia mediante `createLearningStore`. Los contratos del frontend están en `storage.js`. Al migrar, mantén las rutas y cambia el adaptador de persistencia.

- Guarda procedimientos, revisiones, capítulos y preguntas con sus identificadores de origen. Conserva fecha, página y huella del PDF por revisión.
- Modela colaboradores por CN, progreso con clave única por colaborador, revisión y capítulo, intentos con clave de idempotencia, y respuestas con clave por intento y pregunta. Registra los resultados de V2 como históricos con su nota de origen.
- Usa una transacción por intento para escribir la cabecera y las respuestas. Usa UTC al persistir y convierte para presentación. Protege la conexión de Aiven con TLS y variables de entorno del servicio Render.
- Migra desde una copia de los JSON, verifica recuentos y notas y conserva esa copia como respaldo. Antes de usar datos reales o certificar formación, integra autenticación corporativa, roles, control de acceso a la biblioteca y gestión de revisiones validada por Seguridad.
