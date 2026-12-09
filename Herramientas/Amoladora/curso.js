const operation = 'TUX-MTO-1998';
const visualGuide = 'BDR-500730';

const chapters = [
  {
    code: operation, page: 3, figure: 'Señal de retiro de anillos, cadenas y relojes',
    title: 'Preparación del operador y lista de chequeo',
    points: [
      'Confirma que tienes entrenamiento para la tarea, prepara el área y selecciona los EPP según el procedimiento vigente de tu planta.',
      'Retira joyas y prendas sueltas. Completa el chequeo preoperacional antes de conectar la herramienta.',
      'Reconoce los controles de seguridad del modelo aprobado. Si el interruptor no retorna a apagado o un dispositivo de seguridad está anulado, retira el equipo de uso y reporta.'
    ],
    practice: ['El interruptor queda accionado al soltar el mando de un equipo que debe detenerse. ¿Qué haces?',
      'Retiras el equipo de uso y reportas la anomalía', 'Lo usas solo para una tarea corta', 'Lo pruebas directamente sobre la pieza'],
    feedback: 'Un control de seguridad que no funciona impide aprobar el equipo en el preoperacional.',
    exam: ['¿Cuándo se realiza el chequeo de la amoladora?',
      'Antes de usarla', 'Al acabar el primer corte', 'Cuando se termina el turno únicamente', 'Después de guardar el equipo']
  },
  {
    code: operation, page: 4, figure: 'Ejemplo de identificación de un disco de desbaste',
    title: 'Selección del disco según la tarea',
    points: [
      'Distingue si la tarea es corte, desbaste o acabado. Selecciona el accesorio aprobado para el material y la operación.',
      'Lee el marcado del disco y confirma que dimensiones, montaje y velocidad nominal sean compatibles con el equipo.',
      'Verifica la combinación de disco y guarda en el manual del fabricante y el procedimiento local.'
    ],
    practice: ['El disco coincide con el material y cabe en el eje, pero no admite la velocidad de la amoladora. ¿Qué haces?',
      'Lo apartas y eliges un disco compatible', 'Lo usas con menos presión', 'Lo instalas para hacer una prueba breve'],
    feedback: 'La compatibilidad también depende de la velocidad nominal y del equipo aprobado.',
    exam: ['¿Qué característica del disco debe ser compatible con la amoladora además del montaje?',
      'La velocidad máxima indicada', 'El color del embalaje', 'El número de discos en la caja', 'El orden en que se guardó']
  },
  {
    code: operation, page: 8, figure: 'Dónde leer los datos de identificación y vigencia del disco',
    title: 'Etiquetado, vigencia y estado del abrasivo',
    points: [
      'Revisa la etiqueta para identificar el uso, dimensiones, velocidad máxima y los datos de fabricación o vigencia que correspondan.',
      'Retira del servicio discos vencidos, agrietados o dañados. Si no puedes confirmar la identificación o vigencia requerida, detén la selección y consulta.',
      'Deja en revisión los accesorios que vibren o giren de forma irregular. Reporta la causa antes de continuar.'
    ],
    practice: ['El disco parece nuevo, pero su fecha de caducidad ya pasó. ¿Qué haces?',
      'Lo retiras de uso', 'Lo pruebas en vacío y lo usas si no vibra', 'Lo reservas para tareas de menor esfuerzo'],
    feedback: 'La inspección visual y la vigencia son controles independientes.',
    exam: ['¿Qué se debe hacer con un disco que presenta una grieta visible?',
      'Retirarlo de uso', 'Usarlo con una guarda mayor', 'Reservarlo para desbaste ligero', 'Probarlo a menor velocidad']
  },
  {
    code: operation, page: 11, figure: 'Esquema del disco, las bridas y la llave de ajuste',
    title: 'Cambio de disco con la energía aislada',
    points: [
      'Espera la detención completa, apaga y aísla la alimentación antes de desmontar o cambiar el accesorio.',
      'Identifica el disco, las bridas y la llave previstos para el modelo. Verifica el montaje conforme a las instrucciones del fabricante.',
      'Antes de volver a energizar, verifica que la guarda esté colocada y que hayas retirado la llave de ajuste.'
    ],
    practice: ['Se soltó el gatillo, pero el disco sigue girando y hay que cambiarlo. ¿Cómo empiezas?',
      'Esperas la detención completa y aíslas la alimentación antes de intervenir', 'Retiras el disco tan pronto como sueltas el gatillo', 'Aflojas la fijación con la amoladora conectada'],
    feedback: 'Para cambiar el accesorio se requiere que esté detenido y que la alimentación esté aislada.',
    exam: ['¿Qué se comprueba antes de volver a conectar la herramienta después del cambio?',
      'Que se retiró la llave de ajuste y la guarda está instalada', 'Que el disco todavía gira por inercia', 'Que el interruptor quedó accionado', 'Que la pieza se sostiene con una sola mano']
  },
  {
    code: operation, page: 9, figurePage: 10, figure: 'Mango de soporte y guarda de la amoladora',
    title: 'Control del área y cierre de la tarea',
    points: [
      'Mantén el área ordenada. Controla los riesgos de proyección, el recorrido del cable y los materiales combustibles cerca de la tarea.',
      'Suspende el trabajo si aparece una condición insegura, como vibración anormal o una protección dañada.',
      'Al finalizar, espera la detención del disco, aísla la alimentación y guarda la herramienta tras revisar el equipo y el área.'
    ],
    practice: ['El disco todavía gira al terminar el corte. ¿Qué haces antes de apoyar la herramienta?',
      'Mantienes el control hasta que el disco se detenga', 'Apoyas la herramienta sobre el disco', 'Frenas el disco contra la pieza'],
    feedback: 'La detención completa permite apoyar la amoladora sin que el disco en movimiento pierda el control.',
    exam: ['¿Qué condición del entorno exige revisión antes de generar chispas?',
      'La presencia de materiales combustibles en la zona', 'El color de la pieza de trabajo', 'La cantidad de discos guardados', 'La ubicación de la etiqueta del modelo']
  },
  {
    code: visualGuide, page: 2, figure: 'Ubicación de la guarda en la amoladora',
    title: 'Inspección visual de la guarda y el interruptor',
    points: [
      'Antes de enchufar la amoladora, inspecciona el cable, el disco, su sujeción, la guarda y el interruptor.',
      'Comprueba que la guarda corresponda al accesorio y esté bien instalada y orientada para proteger al operador.',
      'Si el cable, la guarda o el interruptor muestran daño, retira y reporta la herramienta antes de usarla.'
    ],
    practice: ['La guarda está floja. ¿Qué decisión corresponde antes de operar?',
      'Dejar el equipo fuera de uso hasta corregir y verificar la fijación', 'Trabajar con el accesorio alejado del cuerpo', 'Retirar la guarda para que no se mueva'],
    feedback: 'La guarda debe estar instalada y asegurada antes de usar la amoladora.',
    exam: ['¿Qué conjunto identifica la guía para la revisión inicial?',
      'Cable, disco, sujeción, guarda e interruptor', 'Batería, cargador y torquímetro', 'Broca, mandril y selector de percusión', 'Pinza, electrodo y cable de soldadura']
  },
  {
    code: visualGuide, page: 3, figure: 'Ejemplo de agarre con ambas manos',
    title: 'Agarre y sujeción de la pieza',
    points: [
      'Asegura la pieza para que no se desplace durante el trabajo.',
      'Usa el mango auxiliar y mantén un agarre firme con ambas manos y una postura estable.',
      'Ubícate fuera de la línea de acción del disco y revisa hacia dónde se proyectarán las partículas.'
    ],
    practice: ['La pieza se desplaza cuando presentas la herramienta. ¿Qué corriges?',
      'Detienes la tarea y aseguras la pieza', 'Sostienes la pieza con una mano mientras cortas', 'Presionas con más fuerza para inmovilizarla'],
    feedback: 'Sujetar la pieza deja las dos manos libres para controlar la amoladora.',
    exam: ['¿Para qué se utiliza el mango auxiliar durante el trabajo?',
      'Para controlar la herramienta con las dos manos', 'Para reemplazar la guarda', 'Para detener el disco por fricción', 'Para fijar la pieza a la mesa']
  },
  {
    code: visualGuide, page: 4, figure: 'Comparación visual entre una posición de corte incorrecta y una adecuada',
    title: 'Diferencias entre corte y desbaste',
    points: [
      'Para cambiar entre corte y desbaste, identifica la superficie de trabajo del disco, la guarda compatible y la posición de uso indicada en el accesorio.',
      'Evita cargar lateralmente un disco de corte. Sigue la posición, los límites y las superficies de contacto indicadas para el accesorio aprobado.',
      'Si cambias de tarea, revisa la compatibilidad del conjunto antes de volver a operar.'
    ],
    practice: ['Tras el corte, necesitas desbastar un borde. ¿Qué haces antes de continuar?',
      'Compruebas si necesitas cambiar el disco y la guarda para el desbaste', 'Inclinas el disco de corte y lo usas por el lateral', 'Aumentas la presión sobre el mismo disco'],
    feedback: 'Cada operación exige comprobar el accesorio, la guarda y la posición de trabajo admisible.',
    exam: ['¿Dónde se confirma la posición y el contacto permitidos para el accesorio elegido?',
      'En las instrucciones del fabricante y el procedimiento aplicable', 'En el color del disco instalado', 'En el ángulo que se usó para la tarea anterior', 'En la apariencia final de la pieza']
  }
];

module.exports = [{
  id: 'herramientas-amoladora',
  directory: 'Herramientas/Amoladora',
  libraryPath: '/herramientas/amoladora/',
  libraryTitle: 'Uso seguro de la amoladora',
  scope: 'Herramientas',
  title: 'Uso seguro de la amoladora',
  sourceLine: 'Sin línea específica',
  sourceContext: 'Las fuentes pertenecen a Tuxtepec y Dante Robino. Confirma el procedimiento vigente en tu planta.',
  description: 'Operación y verificación visual de la amoladora a partir de dos documentos de referencia.',
  notice: 'Las fuentes son de dos plantas. Confirma los EPP, el equipo y los accesorios aprobados en tu planta antes de operar.',
  passingScore: 70,
  documents: [
    {
      code: operation, title: 'Operación de amoladora', filename: operation + '.pdf', pages: 13,
      machine: 'Amoladora', category: 'Seguridad', revision: '02', lines: [], lineLabel: 'Sin línea específica',
      origin: 'Tuxtepec', objective: 'Preparar el equipo y reconocer los controles para elegir, inspeccionar y cambiar el abrasivo.'
    },
    {
      code: visualGuide, title: 'Guía visual de uso de la amoladora', filename: visualGuide + '.pdf', pages: 4,
      machine: 'Amoladora', category: 'Seguridad', lines: [], lineLabel: 'Sin línea específica',
      origin: 'Dante Robino', objective: 'Reconocer la guarda, el agarre y las diferencias entre las posturas de corte y desbaste.'
    }
  ],
  lessons: chapters.map(({ code, page, figurePage = page, figure, title, points, practice, feedback, exam }, index) => ({
    id: index + 1, code, page, title, study: points.join(' '),
    activity: { objective: 'Puntos de revisión', points, prompt: practice[0], options: practice.slice(1), feedback },
    picture: { code, page: figurePage, description: figure },
    prompt: exam[0], options: exam.slice(1)
  }))
}];
