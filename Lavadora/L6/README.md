# Lavadora de botellas · Validación L6

La guía de validación aporta las 18 competencias de las filas 6 a 23. Las columnas de Técnicos Mecánicos y Operador referencian los mismos 10 documentos. La asignación incluye todas las competencias para ambos perfiles del portal. Los PDF originales se conservan en [documentos](documentos/) y sus huellas se registran en [fuentes.json](fuentes.json).

- **Biblioteca común** en `http://localhost:3000/lavadora/l6/`. Los 10 procedimientos se abren desde tarjetas con buscador y filtros. Cada uno reúne los capítulos de la guía que le corresponden, con explicación, figura ampliable y reto de práctica.
- **Avance y evaluación del participante** en `http://localhost:3000/capacitacion/`.
- **Preparar enseñanza e historial general** en `http://localhost:3000/administracion/`.
- **Evaluación inicial** con una pregunta por competencia, 70/100 para aprobar e historial de intentos en el servidor. El avance se registra al marcar cada competencia como estudiada.

**Validación documental.** L6 es el título de la guía. Los PDF identifican máquinas KRONES y KHS de Línea 2. Varias referencias de la guía cubren solo una parte de la competencia. Por ejemplo, el SWI asociado a neumática describe el cambio de servomotor KHS, y la referencia de filtros y cedazos describe la calibración de duchas. Los resúmenes indican ese alcance. Confirma con Seguridad la aplicabilidad de las fuentes, los documentos complementarios y el banco de preguntas antes de usarlo para acreditar una intervención.

El código se muestra al crear la asignación. Si necesitas entregarlo de nuevo, generar otro invalida el anterior y la sesión activa, y conserva el avance y los intentos. El código SHART es obligatorio para Operario CN y opcional para Contratista.
