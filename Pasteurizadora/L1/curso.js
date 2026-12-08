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
      'La tarea se prepara con el permiso de trabajo, el certificado de apoyo para espacio confinado y el visto bueno del dispensario.',
      'El equipo de trabajo verifica el bloqueo LOTOTO con la cartilla del equipo y conoce el procedimiento de rescate.',
      'Un hallazgo urgente se comunica y acuerda con el supervisor. El análisis de riesgo, el bloqueo y los EPP siguen siendo requisitos.'
    ],
    practice: ['El permiso está listo, pero el equipo no ha revisado el procedimiento de rescate. ¿Qué corresponde?',
      'Detener la preparación y confirmar el procedimiento con todo el personal', 'Autorizar el trabajo según el horario', 'Dejar la revisión para después del ingreso'],
    feedback: 'El SWI incluye el conocimiento del procedimiento de rescate en el análisis previo de la tarea.',
    exam: ['¿Qué conjunto corresponde al análisis previo que exige el SWI?',
      'Permiso, certificado de apoyo y verificación del bloqueo', 'Registro de producción, inventario y orden de compra',
      'Lectura de temperatura, foto del equipo y ficha de calidad', 'Cronograma de mantenimiento, lista de repuestos y reporte de turno']
  },
  {
    page: 3, figurePage: 3, figure: 'Detector de gases y punto de medición',
    title: 'Medición de la atmósfera',
    objective: 'Interpreta los registros del certificado de espacio confinado.',
    points: [
      'El análisis fija el periodo y la frecuencia de las mediciones con un detector en buen estado y calibrado.',
      'Se registran la hora y las concentraciones de oxígeno, explosividad y toxicidad.',
      'El SWI identifica 19,5 % a 23,5 % como intervalo de oxígeno. La evaluación de continuidad considera también la explosividad y la toxicidad.'
    ],
    practice: ['Un registro trae la medición de oxígeno y la hora. ¿Qué falta para completar los parámetros que pide el SWI?',
      'El registro de explosividad y toxicidad', 'La temperatura del producto', 'La tensión de la banda'],
    feedback: 'El certificado registra los tres parámetros de atmósfera y la hora de medición.',
    exam: ['¿Qué documento recibe los resultados y la hora de las mediciones?',
      'El certificado de apoyo de espacio confinado', 'El informe de consumo de agua',
      'El registro de limpieza de la malla', 'El plano del circuito hidráulico']
  },
  {
    page: 4, figurePage: 4, figure: 'Arnés de cuerpo completo',
    title: 'Ingreso y función del vigía',
    objective: 'Distingue la supervisión que exige el ingreso a un espacio confinado.',
    points: [
      'El permiso requiere evaluación previa de riesgos y acompañamiento permanente de un vigía.',
      'El vigía permanece fuera, junto al acceso. Controla entradas y salidas y conserva comunicación con el personal.',
      'Si surge un riesgo grave o una condición que compromete la salida, el vigía suspende el trabajo y ordena evacuar.'
    ],
    practice: ['Mientras hay personal dentro, piden al vigía que se aleje del acceso para traer una herramienta. ¿Qué hace?',
      'Permanece en el punto de entrada y mantiene la comunicación', 'Se aleja y deja la puerta abierta', 'Entra al equipo y continúa la vigilancia desde adentro'],
    feedback: 'El puesto del vigía está fuera del espacio confinado, junto al acceso, durante la actividad.',
    exam: ['¿Qué acción corresponde al vigía si una condición pone en riesgo la salida segura?',
      'Suspender las tareas y ordenar la evacuación', 'Esperar a que finalice el turno para registrarla',
      'Continuar y revisar la condición tras el trabajo', 'Trasladar el control del acceso al personal del interior']
  },
  {
    page: 5, figurePage: 6, figure: 'Conjuntos del emparrillado',
    title: 'Inspección interna del emparrillado',
    objective: 'Ubica las platinas, los elementos de nivelación y las vigas ambulantes.',
    points: [
      'La inspección abarca las platinas fijas y móviles de carga, descarga y zonas intermedias en ambos pisos.',
      'Los espárragos de entrada y salida forman parte de la nivelación de las platinas fijas.',
      'Registra holguras, deformaciones o fisuras en platinas, brazos soporte y vigas. Coordina los hallazgos urgentes con el supervisor.'
    ],
    practice: ['Se detecta una platina torcida en el tramo intermedio del piso inferior. ¿A qué revisión pertenece?',
      'Al emparrillado interno', 'Al filtro del intercambiador', 'A las compuertas de los tanques'],
    feedback: 'La revisión incluye los tramos intermedios de los pisos superior e inferior.',
    exam: ['¿Qué elemento se verifica en la nivelación de las platinas fijas de entrada y salida?',
      'Los espárragos de nivelación', 'Los pasadores de la malla', 'Los cauchos de compuertas', 'Los vástagos hidráulicos']
  },
  {
    page: 7, figurePage: 8, figure: 'Mecanismos de transporte, rodillos y fulcros',
    title: 'Mecanismos externos y sistema hidráulico',
    objective: 'Relaciona las anomalías externas con los puntos de revisión.',
    points: [
      'Busca fisuras en placas de deslizamiento y superficies de rodadura de los rodillos de ambos pisos.',
      'La revisión incluye fijaciones de pines, bases de cilindros y bloques de horquilla con su contratuerca de seguridad.',
      'En la prueba del equipo se comprueba si hay fugas en vástagos, culatas y mangueras. Comunica novedades al líder de mantenimiento mecánico.'
    ],
    practice: ['Durante la prueba se observa aceite en una manguera. ¿Cómo se gestiona el hallazgo?',
      'Se comunica como novedad al líder de mantenimiento mecánico', 'Se registra como un daño en la malla', 'Se cierra como funcionamiento normal'],
    feedback: 'Las mangueras son uno de los puntos de revisión de fugas en la prueba.',
    exam: ['¿Qué se verifica en los bloques de horquilla de los cilindros de traslación?',
      'La fijación de los tornillos y la presencia de la contratuerca de seguridad', 'La tensión del tejido metálico',
      'El estado de los cauchos de compuertas', 'El ajuste de la tapa del filtro de calentamiento']
  },
  {
    page: 9, figurePage: 9, figure: 'Banda, malla y guías de extracción de sólidos',
    title: 'Extracción de sólidos y compuertas',
    objective: 'Distingue qué revisar en la banda, la malla, las guías y los sellos.',
    points: [
      'En los 12 tanques se revisan el estado y la tensión de la banda, además del tejido metálico, los pasadores y las uniones de cadena.',
      'Las guías plásticas de ambos lados merecen atención en las curvas, donde puede quedar vidrio incrustado.',
      'El estado de los cauchos de compuerta se contrasta con la comprobación de fugas al cerrar los tanques.'
    ],
    practice: ['Aparece vidrio incrustado en la curva de una guía. ¿En qué conjunto se registra?',
      'Guías plásticas de la malla de extracción', 'Rodillos de soporte de los fulcros', 'Bases de los cilindros de elevación'],
    feedback: 'La revisión de la malla incluye sus guías laterales y las zonas curvas.',
    exam: ['Si aparece una fuga al cerrar un tanque, ¿qué componente corresponde revisar dentro de este conjunto?',
      'El caucho o empaquetadura de la compuerta', 'El espárrago de una platina fija',
      'La contratuerca de la horquilla', 'El detector de gases']
  },
  {
    page: 10, figurePage: 10, figure: 'Filtro en la entrada de agua del intercambiador',
    title: 'Filtro del sistema de calentamiento',
    objective: 'Ubica el filtro y reconoce qué hallazgo busca la inspección.',
    points: [
      'El punto inspeccionado es el filtro de ingreso de agua al intercambiador de calor.',
      'El SWI indica revisar la malla y la presencia de vidrio acumulado en los codos.',
      'El cierre de la intervención incluye verificar la reinstalación de la tapa y el ajuste de sus tornillos.'
    ],
    practice: ['Se informa vidrio acumulado en los codos del ingreso de agua. ¿Qué sistema corresponde revisar?',
      'El filtro del sistema de calentamiento', 'La banda de extracción de sólidos', 'Los cilindros de traslación'],
    feedback: 'La sección de calentamiento sitúa ese hallazgo en la entrada de agua del intercambiador.',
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
  bankVersion: 4,
  documents: [source, lototo.source],
  lessons: [...chapters.map(({ page, figurePage, figure, title, objective, points, practice, feedback, exam }, index) => ({
    id: index + 1, code: source.code, page, title, study: objective,
    activity: { objective, points, prompt: practice[0], options: practice.slice(1), feedback },
    picture: { code: source.code, page: figurePage, description: figure },
    prompt: exam[0], options: exam.slice(1)
  })), ...lototo.lessons]
}];
