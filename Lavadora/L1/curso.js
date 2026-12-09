const safety = require('./sam-lototo');

const source = {
  code: 'GYE-ENV-SWI-1014',
  title: 'Inspección integral de la lavadora de botellas',
  filename: 'GYE-ENV-SWI-1014.pdf',
  machine: 'Lavadora de botellas',
  category: 'Inspección',
  revision: '002',
  objective: 'Identificar los componentes que se inspeccionan en Línea 1 y reconocer los hallazgos que requieren seguimiento.',
  lines: [1],
  pages: 14
};

const chapters = [
  {
    page: 1, figurePage: 2, figure: 'Señalización, EPP y riesgos de la inspección',
    title: 'Seguridad y preparación de la inspección',
    objective: 'Reconoce lo que debe verificarse antes de intervenir la lavadora.',
    points: [
      'Comprueba la disponibilidad de los EPP requeridos y verifica el bloqueo LOTOTO con la cartilla de la lavadora.',
      'Prepara el candado para el bloqueo, la linterna para la inspección visual y el flexómetro para las mediciones.',
      'Comunica las condiciones inseguras. Acuerda los hallazgos urgentes con el supervisor y clasifica los residuos según el procedimiento.'
    ],
    practice: ['Se detecta un daño marcado como urgente. ¿Cómo se gestiona?',
      'Se comunica al supervisor y se mantiene el análisis de riesgos y el bloqueo', 'Se deja para el turno siguiente sin registrarlo', 'Se inicia la reparación y se coordina al terminar'],
    feedback: 'La indicación de reparar de inmediato exige coordinar con el supervisor y mantener las medidas de seguridad.',
    exam: ['¿Qué se consulta para verificar el bloqueo antes de intervenir?',
      'La cartilla LOTOTO de la lavadora', 'La tabla de paso de los extractores', 'El registro de holgura de los tanques', 'El plano de la descarga rotativa']
  },
  {
    page: 3, figure: 'Cadenas, guías y accionamiento de la mesa de carga',
    title: 'Mesa de carga: cadenas y transmisión',
    objective: 'Distingue los signos de desgaste en el trayecto de las cadenas de carga.',
    points: [
      'El registro de la distancia entre diez eslabones ayuda a detectar el estiramiento de las cadenas Table Top.',
      'Las guías de deslizamiento se revisan por desgaste y los piñones por holgura o dientes afilados.',
      'La revisión general incluye cardanes, ejes, chumaceras y el estado del embrague neumático.'
    ],
    practice: ['En la mesa de carga se observan dientes afilados en un piñón. ¿Qué corresponde?',
      'Registrar el hallazgo y comunicarlo al líder de la zona', 'Registrar la anomalía como una fisura de tanque', 'Dar por conforme el piñón si la guía se ve bien'],
    feedback: 'Registra los dientes afilados del piñón de la cadena Table Top y comunícalos al líder de la zona.',
    exam: ['¿Qué medición corresponde al control de estiramiento de las cadenas Table Top?',
      'La distancia entre diez eslabones', 'El diámetro del amortiguador', 'La holgura de un tanque de inmersión', 'El espesor del caucho de una ducha']
  },
  {
    page: 5, figure: 'Guías, empujadores y levantadores de la carga',
    title: 'Mesa de carga: guías y empujadores',
    objective: 'Ubica los componentes que dirigen, empujan y levantan las botellas.',
    points: [
      'Verifica las fijaciones de las guías de subida y de los empujadores. Observa el estado de los cordones de soldadura donde existan.',
      'Los rodillos seguidores de leva se revisan para detectar dureza o trabas.',
      'La inspección incluye fijaciones de los gavilanes, alineación de las placas portaempujadores y contratuercas del embrague.'
    ],
    practice: ['Un rodillo seguidor de leva no se mueve con normalidad. ¿Dónde registras el hallazgo?',
      'En la inspección específica de la mesa de carga', 'En las compuertas de inmersión', 'En la carcasa de la bomba de enjuague'],
    feedback: 'La libertad de movimiento de los seguidores de leva es un punto de inspección de la mesa de carga.',
    exam: ['¿Qué se revisa en los cordones de soldadura de los empujadores?',
      'La presencia de fisuras', 'La tensión de la cadena viajera', 'La medida entre los rodillos del extractor', 'El nivel de aceite del reductor principal']
  },
  {
    page: 7, figure: 'Levas, deslizaderos y rodillo de descarga',
    title: 'Descarga rotativa',
    objective: 'Relaciona las holguras y el desgaste con sus puntos de inspección en la descarga.',
    points: [
      'Los segmentos de leva, deslizaderos y franjas de deslizamiento se revisan por desgaste y fijación.',
      'El rodillo acelerador se revisa en su superficie y en los soportes intermedios.',
      'La revisión del eje principal considera fisuras o roturas en las chumaceras. También se observan las rótulas y los apoyos de las levas.'
    ],
    practice: ['Detectas una marca pronunciada en el rodillo acelerador. ¿A qué conjunto corresponde?',
      'A la descarga rotativa', 'Al extractor de etiquetas', 'A los tanques de inmersión'],
    feedback: 'La superficie del rodillo acelerador es un punto de revisión de la descarga.',
    exam: ['¿Qué componentes se revisan por fisuras o roturas en el soporte del eje principal de descarga?',
      'Las chumaceras de soporte', 'Los cauchos de las duchas', 'Los eslabones de la cadena del extractor', 'Las guías de subida de la mesa de carga']
  },
  {
    page: 9, figure: 'Tanques de inmersión y recorrido de la cadena viajera',
    title: 'Tanques de inmersión',
    objective: 'Reconoce los puntos de inspección del tanque, las compuertas y la cadena viajera.',
    points: [
      'En paredes y soldaduras se busca desgaste pronunciado, fisuras y señales de comunicación entre tanques.',
      'La cadena viajera se revisa en ruedas, guías, retorno y holgura por tanque. Se observa si los pines rozan la estructura.',
      'En las compuertas se revisan cauchos, platinas, espárragos de sujeción y bisagras.'
    ],
    practice: ['La medición de holgura resulta anormal. ¿Qué corresponde?',
      'Registrar la medida por tanque y reportar la anormalidad', 'Usar la medida de otro tanque', 'Registrar el evento en la tabla de extractores'],
    feedback: 'Valida la medida en cada tanque y ubica en tu reporte cualquier valor anormal.',
    exam: ['¿Qué hallazgo se busca al revisar las paredes de los tanques?',
      'Desgaste marcado o comunicación entre tanques', 'Desgaste de un rodillo seguidor de leva', 'Dientes afilados de un piñón de carga', 'Rotura de una varilla de la malla de etiquetas']
  },
  {
    page: 11, figure: 'Acople, cardanes y reductores de la transmisión',
    title: 'Transmisiones',
    objective: 'Identifica los puntos de inspección que transmiten el movimiento.',
    points: [
      'En el acople Falk se revisan la rejilla de enlace y los alojamientos de las mazas.',
      'Los cardanes se inspeccionan por daños en crucetas o estriados.',
      'Los reductores auxiliares se revisan en carga y descarga. En el reductor principal se evalúa el estado de los engranajes internos.'
    ],
    practice: ['La rejilla del acople presenta deformación y picaduras. ¿Cómo se clasifica?',
      'Como un hallazgo en la transmisión', 'Como una obstrucción de la ducha de enjuague', 'Como una holgura de cadena viajera del tanque'],
    feedback: 'La rejilla de enlace del acople Falk forma parte de la revisión de transmisiones.',
    exam: ['¿En qué conjunto debes buscar daños en crucetas y estriados?',
      'En los cardanes', 'En las levas de descarga', 'En las escotillas del extractor', 'En las paredes de los tanques']
  },
  {
    page: 12, figure: 'Accionamiento y conjunto de duchas de enjuague',
    title: 'Sección de enjuague',
    objective: 'Verifica qué revisar en el accionamiento, las duchas y la bomba.',
    points: [
      'En la cama de enjuague se revisan los rodamientos de rótula y el eje del amortiguador en su zona de sujeción.',
      'Al cierre se verifica que las duchas estén instaladas y cuenten con los cauchos correspondientes.',
      'En la carcasa de la bomba se inspeccionan grietas, corrosión y desgaste. Una fisura o rotura del eje debe comunicarse de inmediato.'
    ],
    practice: ['Falta un caucho en una ducha al finalizar el mantenimiento. ¿Qué verificación quedó pendiente?',
      'La integridad del conjunto de enjuague', 'La medición del paso de una cadena', 'La revisión del acople del reductor'],
    feedback: 'La comprobación final incluye las duchas completas con los cauchos que evitan la salida de agua.',
    exam: ['¿Qué componente se revisa por grietas y corrosión en la sección de enjuague?',
      'La carcasa de la bomba', 'El piñón de la mesa de carga', 'La chaveta de la cadena viajera', 'Los apoyos de acero de las levas de descarga']
  },
  {
    page: 13, figure: 'Recorrido de la malla del extractor de etiquetas',
    title: 'Extractores de etiquetas',
    objective: 'Reconoce cómo se inspeccionan la cadena, las guías y la superficie de las mallas.',
    points: [
      'El paso de la cadena se mide en al menos dos puntos y se registra por extractor.',
      'La inspección de guías y escotillas busca vidrio y acumulaciones de etiquetas que puedan trabar la malla.',
      'Con el líder mecánico se coordina la revisión de toda la superficie para detectar varillas rotas o agujeros.'
    ],
    practice: ['Al mirar por una escotilla se encuentra una acumulación de etiquetas. ¿Qué riesgo debe registrarse?',
      'Que la acumulación trabe la malla', 'Que el amortiguador pierda diámetro', 'Que se desajuste una contratuerca de la mesa'],
    feedback: 'Revisa el interior del extractor y registra las acumulaciones que puedan trabar la malla.',
    exam: ['¿Cómo se documenta la revisión del paso de la cadena?',
      'Con al menos dos mediciones registradas por extractor', 'Con una temperatura registrada por tanque',
      'Con una medición del amortiguador por turno', 'Con un recuento de duchas por formato']
  }
];

module.exports = [{
  id: 'lavadora-l1',
  directory: 'Lavadora/L1',
  libraryPath: '/lavadora/l1/',
  libraryTitle: 'PTE Lavadora L1',
  scope: 'Lavadora L1',
  title: 'Lavadora de botellas · Inspección integral de Línea 1',
  sourceLine: 'Línea 1',
  description: 'Seguridad e inspección de los conjuntos de la lavadora de botellas de Línea 1.',
  notice: 'Consulta el procedimiento vigente y la cartilla LOTOTO con el personal autorizado antes de intervenir.',
  passingScore: 70,
  bankVersion: 4,
  documents: [source, safety.source],
  lessons: [...chapters.map(({ page, figurePage = page, figure, title, objective, points, practice, feedback, exam }, index) => ({
    id: index + 1, code: source.code, page, title, study: objective,
    activity: { objective, points, prompt: practice[0], options: practice.slice(1), feedback },
    picture: { code: source.code, page: figurePage, description: figure },
    prompt: exam[0], options: exam.slice(1)
  })), ...safety.lessons]
}];
