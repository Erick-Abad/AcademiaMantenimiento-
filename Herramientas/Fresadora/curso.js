const operation = 'CMT-501267';
const checks = 'CMT-501266';

const chapters = [
  {
    code: operation, page: 3, figurePage: 2, figure: 'Detente, piensa y actúa antes de iniciar la tarea',
    title: 'Autorización y chequeo preoperacional',
    points: [
      'Opera la fresadora solo si tienes capacitación y autorización para la tarea. Revisa el entorno y completa la lista preoperacional.',
      'Asegúrate de contar con los EPP aplicables. Retira joyas y prendas sueltas antes de acercarte al equipo.',
      'El procedimiento reserva los guantes para mover materiales con la máquina detenida. Durante el fresado, mantén las manos alejadas de las partes giratorias.'
    ],
    practice: ['Durante el chequeo encuentras una condición que no estaba prevista. ¿Qué haces?',
      'Detienes la preparación y revisas la condición antes de iniciar', 'Arrancas para determinar si afecta el acabado', 'Continúas porque ya realizaste una tarea parecida'],
    feedback: 'La revisión previa confirma que el método, los riesgos y los controles de la tarea están claros.',
    exam: ['¿Qué debes confirmar antes de operar la fresadora?',
      'Capacitación y autorización vigentes, y chequeo preoperacional completo',
      'Que un compañero usó la máquina el turno anterior', 'Que la pieza ya tiene el acabado solicitado', 'Que la limpieza se podrá hacer al final']
  },
  {
    code: operation, page: 5, figurePage: 3, figure: 'Fresadora y sus conjuntos principales',
    title: 'Partes del equipo y selección de la herramienta',
    points: [
      'Distingue la mesa, el carro transversal y el eje portaherramienta. La mesa sostiene la pieza y el eje sostiene la herramienta de corte.',
      'Selecciona el cabezal y la herramienta conforme a la tarea prevista. Revisa el estado del accesorio antes de instalarlo.',
      'Retira de uso los accesorios gastados o agrietados. Completa cualquier cambio con el equipo parado y conforme al aislamiento aplicable.'
    ],
    practice: ['Encuentras una grieta en el accesorio seleccionado. ¿Qué corresponde?',
      'Apartarlo y seleccionar un accesorio compatible y en buen estado', 'Usarlo a menor velocidad', 'Probarlo primero en una pieza de descarte'],
    feedback: 'Inspecciona el accesorio antes del montaje y sustituye los que estén gastados o agrietados.',
    exam: ['¿Qué componente sostiene la herramienta de corte?',
      'El eje portaherramienta', 'La mesa de trabajo', 'La base del equipo', 'La guarda contra proyecciones']
  },
  {
    code: operation, page: 6, figure: 'Mesa de trabajo y protector contra proyecciones',
    title: 'Preparación del mecanizado y protección contra proyecciones',
    points: [
      'La velocidad de trabajo se selecciona considerando el material, la tarea y el acabado requerido.',
      'Con la máquina parada, revisa la posición de la mesa y la sujeción de la pieza antes de iniciar.',
      'Verifica que el protector contra proyecciones esté en su posición de trabajo.'
    ],
    practice: ['Cambió el material de la pieza. ¿Qué debes revisar antes de reutilizar la preparación anterior?',
      'La herramienta y la velocidad adecuadas para el nuevo material, la tarea y el acabado', 'Solo que la pieza tenga el mismo color', 'Únicamente que el panel de control encienda'],
    feedback: 'La preparación depende del material, la operación y el acabado previsto.',
    exam: ['¿Qué control protege frente a la proyección de partículas?',
      'El protector colocado en su posición de trabajo', 'La mesa por sí sola', 'El mando de avance', 'La etiqueta del material']
  },
  {
    code: operation, page: 7, figure: 'Ubicación del mando de paro en la fresadora ilustrada',
    title: 'Atrapamiento, paro y retiro de la pieza',
    points: [
      'Durante el fresado, opera sin guantes y mantén las manos alejadas de los elementos en movimiento para reducir el riesgo de atrapamiento.',
      'Identifica el mando de paro antes de comenzar. Si aparece una condición insegura, detén el equipo y reporta el hallazgo.',
      'Antes de retirar la pieza mecanizada, espera la detención y aplica el bloqueo previsto para esta tarea.'
    ],
    practice: ['El corte terminó, pero la herramienta sigue girando. ¿Cómo procedes?',
      'Esperas la detención y verificas el bloqueo antes de retirar la pieza', 'Retiras la pieza si el giro es lento', 'Sujetas la pieza para evitar que se mueva mientras gira'],
    feedback: 'Espera la detención completa del equipo y aplica el bloqueo previsto antes de retirar la pieza.',
    exam: ['¿Qué control exige el procedimiento antes de retirar la pieza mecanizada?',
      'El bloqueo del equipo', 'Cambiar a la velocidad más baja', 'Abrir la guarda durante el giro', 'Tomar la pieza con guantes junto al accesorio giratorio']
  },
  {
    code: checks, page: 2, figure: 'Pieza fijada en la prensa de la mesa',
    title: 'Comprobación de la sujeción y de piezas sueltas',
    points: [
      'Verifica con la máquina apagada que la pieza esté firmemente sujeta.',
      'Usa el medio de sujeción compatible con la forma de la pieza y comprueba que no haya componentes sueltos.',
      'Si la pieza tiene juego o no puedes verificar su fijación, corrige y vuelve a comprobar antes del arranque.'
    ],
    practice: ['Al revisar la prensa notas que la pieza tiene juego. ¿Qué corresponde?',
      'Corregir la fijación y volver a verificar con la máquina apagada', 'Ajustar la prensa con el cortador girando', 'Mantener la pieza firme con una mano'],
    feedback: 'La guía exige comprobar que la pieza esté firmemente sujeta antes de operar.',
    exam: ['¿En qué estado debe estar la máquina al comprobar la fijación?',
      'Apagada', 'En marcha con avance lento', 'En giro sin avanzar', 'En movimiento con la guarda abierta']
  },
  {
    code: checks, page: 2, figure: 'Guarda de seguridad colocada en el área de mecanizado',
    title: 'Guardas y verificación antes del arranque',
    points: [
      'Coloca las guardas de seguridad correctamente antes del arranque.',
      'Haz las comprobaciones con la máquina apagada. Corrige cualquier guarda suelta, ausente o mal colocada antes de continuar.',
      'La retirada de un bloqueo se gestiona únicamente conforme al procedimiento aplicable y por quien esté autorizado.'
    ],
    practice: ['Terminaste de verificar la pieza, pero una guarda quedó fuera de su posición. ¿Qué haces?',
      'Mantienes la máquina apagada y corriges la guarda antes de arrancar', 'Comienzas a baja velocidad', 'Arrancas para detectar desde dónde se proyecta material'],
    feedback: 'La guarda forma parte de las verificaciones previas al arranque.',
    exam: ['¿Cuándo se verifica que las guardas estén colocadas correctamente?',
      'Antes del arranque, con la máquina apagada', 'Después de la primera pasada', 'Solo al limpiar la mesa', 'Al quitar la pieza con el eje en movimiento']
  },
  {
    code: checks, page: 3, figurePage: 2, figure: 'Zona de la mesa que se deja limpia al finalizar',
    title: 'Limpieza del equipo y restitución del bloqueo',
    points: [
      'Para limpiar, verifica que la herramienta esté detenida y sigue la secuencia de aislamiento del equipo. El documento detallado incluye orden y limpieza de máquina y área.',
      'Deja limpia la mesa y despejada la zona. Reporta las anomalías pendientes antes de cerrar la actividad.',
      'Al terminar, deja reinstalado el bloqueo de seguridad según el procedimiento aplicable a la fresadora.'
    ],
    practice: ['La mesa ya está limpia, pero el bloqueo final está pendiente. ¿Qué corresponde?',
      'Completar el bloqueo conforme al procedimiento antes de cerrar la tarea', 'Dejar la máquina disponible para que el turno siguiente la bloquee', 'Marcar la tarea como finalizada sin verificar el estado del equipo'],
    feedback: 'Como parte del cierre, reinstala el bloqueo de seguridad en su ubicación.',
    exam: ['¿Qué comprobación completa el cierre además de dejar el equipo limpio?',
      'Que el bloqueo de seguridad quedó reinstalado según el procedimiento', 'Que la última pieza quedó en la prensa',
      'Que la guarda quedó abierta', 'Que el panel sigue habilitado para el siguiente turno']
  }
];

module.exports = [{
  id: 'herramientas-fresadora',
  directory: 'Herramientas/Fresadora',
  libraryPath: '/herramientas/fresadora/',
  libraryTitle: 'Operación segura de fresadora',
  scope: 'Herramientas',
  title: 'Operación segura de fresadora',
  sourceLine: 'Sin línea específica',
  sourceContext: 'Los dos procedimientos pertenecen a Torreón. Confirma su aplicación con el responsable de tu planta.',
  description: 'Preparación, operación y cierre seguro de la fresadora de taller.',
  notice: 'Verifica la autorización, los EPP y el procedimiento de bloqueo de tu planta antes de usar el equipo.',
  passingScore: 70,
  documents: [
    {
      code: operation, title: 'Operación de fresadora', filename: operation + '.pdf', pages: 9,
      machine: 'Fresadora', category: 'Seguridad', lines: [], lineLabel: 'Sin línea específica',
      origin: 'Torreón', objective: 'Reconocer las partes del equipo, sus controles y el procedimiento de operación y bloqueo.'
    },
    {
      code: checks, title: 'Verificaciones de operación de fresadora', filename: checks + '.pdf', pages: 3,
      machine: 'Fresadora', category: 'Seguridad', revision: '1', lines: [], lineLabel: 'Sin línea específica',
      origin: 'Torreón', objective: 'Verificar la fijación, las guardas y las condiciones de cierre del trabajo.'
    }
  ],
  lessons: chapters.map(({ code, page, figurePage = page, figure, title, points, practice, feedback, exam }, index) => ({
    id: index + 1, code, page, title, study: points.join(' '),
    activity: { objective: 'Puntos de revisión', points, prompt: practice[0], options: practice.slice(1), feedback },
    picture: { code, page: figurePage, description: figure },
    prompt: exam[0], options: exam.slice(1)
  }))
}];
