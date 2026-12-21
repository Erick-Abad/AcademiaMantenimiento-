// Los identificadores pertenecen a capítulos existentes y conservan su fuente.
const safetyPlans = {
  'lavadora-l6': { first: [6, 24, 25, 26, 27, 28], checks: [], topics: [] },
  'lavadora-l1': { first: [9, 10, 11, 1], checks: [], topics: [] },
  'pasteurizadora-l1': { first: [8, 9, 10, 1, 2, 3], checks: [12, 17], topics: [] },
  'herramientas-taladro': { first: [1, 2], checks: [], topics: [7] },
  'herramientas-electricas': { first: [1], checks: [], topics: [4, 7, 8, 10] },
  'herramientas-amoladora': { first: [1], checks: [6], topics: [3, 4] },
  'herramientas-fresadora': { first: [1], checks: [6], topics: [4, 7] },
  'herramientas-soldadura': { first: [1], checks: [5, 6, 7], topics: [8] },
  'llenadora-l6': {
    first: [2, 3, 4, 5, 6, 7],
    checks: [10, 15, 17, 22, 23, 28, 34, 35, 39, 40, 67, 82, 83, 84, 89, 92, 104, 112, 113],
    topics: [11, 13, 30, 41, 51, 57]
  },
  'llenadora-l7': { first: [13, 14, 15], checks: [1, 2, 7, 10, 25, 26, 27, 28], topics: [] }
};

// La primera opción es la correcta. Cada pregunta apunta al capítulo que la respalda.
const safetyQuestions = {
  'lavadora-l6': [
    [6, 'El equipo está detenido y se debe intervenir. ¿Qué fuente determina cómo se verifica el aislamiento?', 'La cartilla SAM y LOTOTO específica de la máquina', 'El listado de formatos de envase', 'La ficha de calidad de la botella'],
    [6, '¿Qué diferencia hay entre una fotocelda y un dispositivo utilizado para bloquear energías?', 'La fotocelda detecta presencia o posición y el bloqueo controla las energías durante la intervención', 'Ambos cumplen la misma función si el equipo está detenido', 'La fotocelda verifica por sí sola el aislamiento de todas las energías'],
    [6, 'Ante una falla del dispositivo de bloqueo, ¿a quién debe comunicarse la novedad?', 'Al área responsable para gestionar el reemplazo', 'Solo al siguiente turno de producción', 'Al personal de despacho para actualizar el formato'],
    [6, '¿Qué debe consultarse para identificar quién está habilitado para intervenir?', 'La guía de seguridad y sus referencias de personal autorizado', 'La lista de botellas descargadas', 'La programación de mantenimiento sin verificar autorizaciones'],
    [6, '¿En qué zonas del recorrido se estudia la detección de presencia y posición de envases?', 'Alimentación, introducción y descarga', 'Solo en la descarga', 'Solo en el almacenamiento final'],
    [6, 'Las botellas siguen saliendo aunque falló un sensor. ¿Qué falta confirmar?', 'La condición segura aplicando el procedimiento correspondiente', 'Únicamente el conteo de botellas', 'Solo la fecha del próximo mantenimiento'],
    [6, 'Al revisar los EPP del procedimiento, ¿cómo se agrupan en la figura de referencia?', 'Según el riesgo al que responde cada protección', 'Por el orden de fabricación del envase', 'Según la velocidad de producción']
  ],
  'lavadora-l1': [
    [1, '¿Qué se comprueba además del aislamiento antes de la inspección?', 'La disponibilidad de los EPP requeridos', 'La cantidad estimada de botellas del turno', 'El inventario de etiquetas'],
    [1, '¿Qué documento debe usarse si se necesita comprobar el bloqueo de esta máquina?', 'La cartilla específica de la lavadora', 'La cartilla de otra máquina similar', 'El registro de limpieza de la planta'],
    [1, '¿Cuál de estos elementos corresponde a la preparación del bloqueo?', 'El candado de bloqueo indicado', 'La escotilla de inspección de etiquetas', 'La guía de deslizamiento'],
    [1, '¿Qué acción corresponde cuando se identifica una condición insegura?', 'Comunicarla antes de continuar', 'Registrarla únicamente al final del turno', 'Realizar la inspección y avisar después'],
    [1, 'El supervisor confirma un hallazgo urgente. ¿Qué controles siguen aplicando durante la intervención?', 'El análisis de riesgos y el bloqueo previsto', 'Solo la disponibilidad de herramientas', 'Solo el control de calidad del producto'],
    [1, '¿Cómo se gestionan los residuos detectados durante la inspección?', 'Se clasifican según el procedimiento aplicable', 'Se mezclan con cualquier residuo de producción', 'Se dejan en el sector para que los retire el siguiente turno'],
    [1, 'La inspección está programada y falta un EPP requerido. ¿Qué corresponde?', 'Completar la preparación antes de intervenir', 'Iniciar por zonas de fácil acceso', 'Usar en su lugar una herramienta de inspección']
  ]
};

module.exports = { safetyPlans, safetyQuestions };
