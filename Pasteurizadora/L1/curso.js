const lototo = require('./lototo');

const source = {
  code: 'GYE-ENV-SWI-1013',
  title: 'Inspección integral interna y externa del pasteurizador túnel',
  filename: 'GYE-ENV-SWI-1013.pdf',
  machine: 'Barry Wehmiller',
  category: 'Inspección',
  origin: 'Guayaquil',
  revision: '004',
  objective: 'Reconocer las condiciones de seguridad y los puntos de inspección del pasteurizador túnel de Línea 1.',
  lines: [1],
  pages: 11
};

const chapters = [
  {
    page: 2, figurePage: 2, figure: 'Señalización y EPP del área',
    title: 'Preparación segura del trabajo',
    objective: 'Reconoce los controles previos a la intervención.',
    points: [
      'Antes de ingresar, confirma el permiso de trabajo, el certificado de apoyo para espacio confinado y el visto bueno del dispensario.',
      'Verifica el LOTOTO con el responsable autorizado y revisa el plan de rescate con todo el equipo.',
      'Si encuentras una condición urgente, detén la preparación y coordina el hallazgo con el supervisor. Mantén el análisis de riesgos, el bloqueo y los EPP aplicables.'
    ],
    scenarios: [
      ['Plan de rescate pendiente', 'El permiso está listo, pero el equipo todavía no revisó el plan de rescate. ¿Qué haces?', 0, [
        ['Detengo la preparación y reviso el plan con todo el equipo', 'Cada persona debe conocer su papel antes de ingresar.'],
        ['Autorizo el ingreso porque el permiso está firmado', 'El permiso firmado es un requisito. Aún falta revisar el plan de rescate.'],
        ['Dejo la revisión para cuando todos estén dentro', 'Prepara la respuesta y coordina al equipo antes del ingreso.']
      ]],
      ['Condición urgente', 'Encuentras un daño que requiere atención inmediata. ¿Cómo respondes?', 1, [
        ['Empiezo la reparación para ganar tiempo', 'Antes de intervenir, confirma los controles requeridos para la tarea.'],
        ['Comunico el hallazgo al supervisor y coordino la intervención segura', 'Mantén el análisis de riesgos, el bloqueo y los EPP al preparar la tarea.'],
        ['Aclaro el hallazgo al final del turno', 'Comunica la condición urgente antes de que continúe el trabajo.']
      ]]
    ],
    exam: ['¿Qué debes verificar antes de ingresar a inspeccionar el pasteurizador?',
      'Permiso, certificado de apoyo y verificación del bloqueo', 'Registro de producción, inventario y orden de compra',
      'Lectura de temperatura, foto del equipo y ficha de calidad', 'Cronograma de mantenimiento, lista de repuestos y reporte de turno']
  },
  {
    page: 3, figurePage: 3, figure: 'Detector de gases y punto de medición',
    title: 'Medición de la atmósfera',
    objective: 'Interpreta los registros del certificado de espacio confinado.',
    points: [
      'Confirma en el análisis de riesgos cuándo y con qué frecuencia medir. Usa un detector en buen estado y calibrado.',
      'Registra la hora y los resultados de oxígeno, explosividad y toxicidad en el certificado de apoyo.',
      'Para decidir si se puede ingresar o continuar, revisa todos los resultados con el responsable autorizado y los criterios del permiso vigente.'
    ],
    scenarios: [
      ['Medición incompleta', 'El certificado registra la hora y el oxígeno. ¿Qué falta antes de valorar el ingreso?', 2, [
        ['Registrar la temperatura del producto', 'Para evaluar la atmósfera necesitas completar los parámetros del espacio confinado.'],
        ['Registrar la tensión de la banda', 'La tensión pertenece a otra parte de la inspección.'],
        ['Registrar la explosividad y toxicidad', 'Evalúa los tres parámetros de atmósfera con el responsable autorizado.']
      ]],
      ['Detector sin confirmar', 'El detector enciende, pero nadie ha confirmado su calibración. ¿Qué haces?', 1, [
        ['Uso la lectura porque la pantalla funciona', 'Que el detector encienda no comprueba que sus lecturas sean confiables.'],
        ['Mantengo el ingreso pendiente y verifico el estado y la calibración', 'Confirma que el detector es apto antes de usar sus resultados para tomar decisiones.'],
        ['Copio la medición del turno anterior', 'Registra las mediciones de esta intervención en los momentos definidos por el análisis de riesgos.']
      ]]
    ],
    exam: ['¿Qué documento recibe los resultados y la hora de las mediciones?',
      'El certificado de apoyo de espacio confinado', 'El informe de consumo de agua',
      'El registro de limpieza de la malla', 'El plano del circuito hidráulico']
  },
  {
    page: 4, figurePage: 4, figure: 'Arnés de cuerpo completo',
    title: 'Ingreso y función del vigía',
    objective: 'Distingue la supervisión que exige el ingreso a un espacio confinado.',
    points: [
      'Antes de ingresar, confirma la evaluación de riesgos y quién será el vigía durante toda la intervención.',
      'Si eres vigía, permanece fuera junto al acceso, controla las entradas y salidas y mantén la comunicación con el personal.',
      'Si aparece un riesgo grave o se compromete la salida, suspende el trabajo y ordena evacuar.'
    ],
    scenarios: [
      ['Vigilancia durante la tarea', 'Eres el vigía y te piden ir por una herramienta mientras hay personas dentro. ¿Qué haces?', 0, [
        ['Permanezco junto al acceso y mantengo la comunicación', 'Coordina el apoyo sin abandonar la vigilancia del ingreso.'],
        ['Salgo un momento y dejo el acceso abierto', 'El acceso abierto no mantiene la vigilancia ni la comunicación.'],
        ['Entro para buscar la herramienta', 'El vigía cumple su función desde fuera junto al acceso.']
      ]],
      ['Salida comprometida', 'Detectas una condición que puede impedir la salida segura del personal. ¿Cómo actúas?', 2, [
        ['Dejo que terminen la revisión', 'Una salida comprometida requiere una respuesta inmediata.'],
        ['Registro la condición para el informe de cierre', 'El registro no elimina el riesgo para las personas que siguen dentro.'],
        ['Suspendo el trabajo y ordeno evacuar', 'Mantén la comunicación y sigue el protocolo de la intervención.']
      ]]
    ],
    exam: ['¿Qué acción corresponde al vigía si una condición pone en riesgo la salida segura?',
      'Suspender las tareas y ordenar la evacuación', 'Esperar a que finalice el turno para registrarla',
      'Continuar y revisar la condición tras el trabajo', 'Trasladar el control del acceso al personal del interior']
  },
  {
    page: 5, figurePage: 6, figure: 'Conjuntos del emparrillado',
    title: 'Inspección interna del emparrillado',
    objective: 'Ubica las platinas, los elementos de nivelación y las vigas ambulantes.',
    points: [
      'Revisa las platinas fijas y móviles de carga, descarga y zonas intermedias. Incluye los dos pisos del pasteurizador.',
      'Al verificar la nivelación de las platinas fijas, incluye los espárragos de entrada y salida.',
      'Registra holguras, deformaciones o fisuras en platinas, brazos soporte y vigas. Coordina los hallazgos urgentes con el supervisor.'
    ],
    practice: ['Se detecta una platina torcida en el tramo intermedio del piso inferior. ¿A qué revisión pertenece?',
      'Al emparrillado interno', 'Al filtro del intercambiador', 'A las compuertas de los tanques'],
    feedback: 'Registra la platina en el emparrillado interno e identifica el piso y el tramo del hallazgo.',
    exam: ['¿Qué elemento se verifica en la nivelación de las platinas fijas de entrada y salida?',
      'Los espárragos de nivelación', 'Los pasadores de la malla', 'Los cauchos de compuertas', 'Los vástagos hidráulicos']
  },
  {
    page: 7, figurePage: 8, figure: 'Mecanismos de transporte, rodillos y fulcros',
    title: 'Mecanismos externos y sistema hidráulico',
    objective: 'Relaciona las anomalías externas con los puntos de revisión.',
    points: [
      'Busca fisuras en placas de deslizamiento y superficies de rodadura de los rodillos de ambos pisos.',
      'Comprueba las fijaciones de los pines, las bases de los cilindros y las contratuercas de seguridad de los bloques de horquilla.',
      'Durante la prueba autorizada, observa si hay fugas en los vástagos, las culatas o las mangueras. Comunica las novedades al líder de mantenimiento mecánico.'
    ],
    practice: ['Durante la prueba se observa aceite en una manguera. ¿Cómo se gestiona el hallazgo?',
      'Se comunica como novedad al líder de mantenimiento mecánico', 'Se registra como un daño en la malla', 'Se cierra como funcionamiento normal'],
    feedback: 'Identifica la manguera afectada y reporta el hallazgo al líder de mantenimiento mecánico.',
    exam: ['¿Qué se verifica en los bloques de horquilla de los cilindros de traslación?',
      'La fijación de los tornillos y la presencia de la contratuerca de seguridad', 'La tensión del tejido metálico',
      'El estado de los cauchos de compuertas', 'El ajuste de la tapa del filtro de calentamiento']
  },
  {
    page: 9, figurePage: 9, figure: 'Banda, malla y guías de extracción de sólidos',
    title: 'Extracción de sólidos y compuertas',
    objective: 'Distingue qué revisar en la banda, la malla, las guías y los sellos.',
    points: [
      'En los 12 tanques, revisa el estado y la tensión de la banda. Inspecciona el tejido metálico, los pasadores y las uniones de cadena.',
      'Revisa las guías plásticas de ambos lados. Presta atención a las curvas, donde puede quedar vidrio incrustado.',
      'Comprueba el estado de los cauchos de las compuertas y verifica si hay fugas al cerrar los tanques.'
    ],
    practice: ['Aparece vidrio incrustado en la curva de una guía. ¿En qué conjunto se registra?',
      'Guías plásticas de la malla de extracción', 'Rodillos de soporte de los fulcros', 'Bases de los cilindros de elevación'],
    feedback: 'Registra el vidrio en las guías plásticas de la malla e indica en qué curva lo encontraste.',
    exam: ['Si aparece una fuga al cerrar un tanque, ¿qué componente corresponde revisar dentro de este conjunto?',
      'El caucho o empaquetadura de la compuerta', 'El espárrago de una platina fija',
      'La contratuerca de la horquilla', 'El detector de gases']
  },
  {
    page: 10, figurePage: 10, figure: 'Filtro en la entrada de agua del intercambiador',
    title: 'Filtro del sistema de calentamiento',
    objective: 'Ubica el filtro y reconoce qué hallazgo busca la inspección.',
    points: [
      'Ubica el filtro en la entrada de agua al intercambiador de calor.',
      'Inspecciona la malla y busca vidrio acumulado en los codos.',
      'Al cerrar la intervención, comprueba que la tapa esté reinstalada y sus tornillos ajustados.'
    ],
    practice: ['Se informa vidrio acumulado en los codos del ingreso de agua. ¿Qué sistema corresponde revisar?',
      'El filtro del sistema de calentamiento', 'La banda de extracción de sólidos', 'Los cilindros de traslación'],
    feedback: 'Registra el vidrio en el circuito de calentamiento e indica el codo de entrada donde se acumuló.',
    exam: ['¿Qué se comprueba al cerrar la inspección del filtro del intercambiador?',
      'Que la tapa quedó reinstalada con sus tornillos ajustados', 'Que la banda de malla cambió de tensión',
      'Que el rodillo de soporte cambió de posición', 'Que se renumeraron las platinas intermedias']
  }
];

module.exports = [{
  id: 'pasteurizadora-l1',
  directory: 'Pasteurizadora/L1',
  libraryPath: '/pasteurizadora/l1/',
  aliases: ['/pasteurizadora/'],
  libraryTitle: 'PTE Pasteurizadora L1',
  scope: 'Pasteurizadora L1',
  title: 'Pasteurizadora túnel Barry Wehmiller · Línea 1',
  sourceLine: 'Línea 1',
  description: 'Inspección integral del pasteurizador túnel Barry Wehmiller de Línea 1.',
  notice: 'Para intervenir el equipo, verifica el procedimiento vigente, el permiso de trabajo y la cartilla LOTOTO con el personal autorizado.',
  passingScore: 70,
  bankVersion: 5,
  documents: [source, lototo.source],
  lessons: [...chapters.map(({ page, figurePage, figure, title, objective, points, scenarios, practice, feedback, exam }, index) => ({
    id: index + 1, code: source.code, page, title, study: objective,
    activity: { objective, points, ...(scenarios ?
      { scenarios: scenarios.map(([title, prompt, correct, choices]) => ({ title, prompt, correct, choices })) } :
      { prompt: practice[0], options: practice.slice(1), feedback }) },
    picture: { code: source.code, page: figurePage, description: figure },
    prompt: exam[0], options: exam.slice(1)
  })), ...lototo.lessons]
}];
