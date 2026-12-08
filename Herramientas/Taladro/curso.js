const source = {
  code: 'MEX-506191',
  title: 'Uso seguro del taladro de mano e inalámbrico',
  filename: 'MEX-506191.pdf',
  machine: 'Taladro de mano e inalámbrico',
  category: 'Seguridad',
  revision: '001',
  objective: 'Reconocer los controles de seguridad antes, durante y después de usar un taladro con cable o batería.',
  lines: [],
  lineLabel: 'Sin línea específica',
  origin: 'Mexico Plant',
  pages: 12
};

const chapters = [
  {
    page: 1, figure: 'Pictogramas de protección personal del procedimiento',
    title: 'Autorización, protección y área de trabajo',
    points: [
      'Antes de usar el equipo, confirma que tienes el entrenamiento vigente y la autorización para la tarea.',
      'Usa protección ocular y los demás EPP definidos para la actividad. Recoge el cabello y retira joyas y prendas sueltas que puedan engancharse.',
      'Mantén el área ordenada y evita que cables o herramientas obstruyan las zonas de paso.'
    ],
    practice: ['Tu compañero conoce el taladro, pero no tiene el entrenamiento vigente. ¿Qué corresponde?',
      'Confirmar su capacitación y autorización antes de que lo use', 'Dejarlo taladrar con tal de que use gafas', 'Permitirle usarlo si la tarea es breve'],
    feedback: 'El procedimiento pide comprobar el entrenamiento y la autorización antes de manipular el equipo.',
    exam: ['¿Qué condición debes verificar además de llevar el EPP requerido?',
      'Que tu capacitación y autorización están vigentes', 'Que otra persona usó el mismo taladro ese día',
      'Que el trabajo se hará con batería', 'Que ya tienes seleccionada la velocidad alta']
  },
  {
    page: 3, figure: 'Partes del taladro con cable',
    title: 'Inspección preoperacional y reporte de daños',
    points: [
      'Antes de comenzar, completa la lista de chequeo aplicable y comprueba la identificación de habilitación del equipo.',
      'Revisa el estado del cable, el enchufe y los accesorios. Una identificación vigente no sustituye la inspección.',
      'Si encuentras anomalías, deja el equipo fuera de uso y repórtalo. Un cable o enchufe dañado requiere personal calificado.'
    ],
    practice: ['El taladro tiene su identificación vigente, pero el cable está dañado. ¿Qué haces?',
      'Lo dejas fuera de uso y reportas el cable dañado', 'Lo usas porque la identificación sigue vigente', 'Lo pruebas brevemente antes de informar'],
    feedback: 'La identificación y la lista de chequeo son controles distintos. El daño se reporta antes de usar el equipo.',
    exam: ['¿Cuándo se completa la revisión preoperacional?',
      'Antes de iniciar el trabajo con el taladro', 'Después de perforar la primera pieza',
      'Al guardar el taladro al final del turno', 'Únicamente cuando falla el gatillo']
  },
  {
    page: 4, figure: 'Portabrocas y llave de ajuste',
    title: 'Preparación del taladro con cable',
    points: [
      'Con el equipo apagado y desconectado, elige una broca compatible con el material y comprueba su estado.',
      'Identifica el tipo de portabrocas y confirma que la broca queda centrada y firme. Revisa que el mango auxiliar esté firme cuando el modelo lo requiera.',
      'Retira la llave de ajuste antes de conectar el taladro. Consulta el manual del modelo para el montaje.'
    ],
    practice: ['La broca está firme, pero la llave sigue puesta en el portabrocas. ¿Qué haces?',
      'Retiras la llave antes de conectar el equipo', 'Conectas el taladro y retiras la llave tras una prueba', 'Dejas la llave puesta para comprobar el sentido de giro'],
    feedback: 'Una llave olvidada en una parte giratoria puede salir despedida al arrancar.',
    exam: ['¿Qué revisas en la broca antes de conectar?',
      'Que es adecuada para el material y está bien sujeta', 'Que gira aunque el portabrocas esté flojo',
      'Que tiene el mismo largo para cualquier material', 'Que la llave queda instalada para poder reajustarla']
  },
  {
    page: 5, figurePage: 6, figure: 'Zona de sujeción con tornillo de banco',
    title: 'Sujeción de la pieza y control de la perforación',
    points: [
      'Asegura la pieza con un medio de sujeción apropiado antes de perforar.',
      'Mantén una postura estable y alinea la broca con la perforación. Evita empujar de lado o aplicar una fuerza excesiva.',
      'Si la perforación requiere más esfuerzo del normal, detén el equipo y revisa el estado de la broca y la configuración.'
    ],
    practice: ['Una pieza corta se mueve al apoyar la broca. ¿Cuál es la acción correcta?',
      'Detener la preparación y sujetar la pieza antes de perforar', 'Mantener la pieza en su sitio con la otra mano', 'Aumentar la presión para que la broca se afirme'],
    feedback: 'La pieza debe quedar asegurada antes de accionar el taladro.',
    exam: ['¿Qué condición evita que la pieza gire o se desplace durante la perforación?',
      'Que esté asegurada con una sujeción adecuada', 'Que el taladro se use a máxima velocidad',
      'Que la broca reciba presión lateral', 'Que se retire el mango auxiliar']
  },
  {
    page: 9, figurePage: 8, figure: 'Batería, portabrocas y mandos del taladro inalámbrico',
    title: 'Batería y accesorios del taladro inalámbrico',
    points: [
      'Antes de montar o retirar un accesorio, apaga el equipo y retira la batería para evitar un arranque accidental.',
      'Utiliza accesorios compatibles y el cargador indicado para la batería.',
      'Comprueba que el gatillo no quede accionado al instalar la batería y que la batería quede asegurada.'
    ],
    practice: ['Vas a cambiar una punta y la batería sigue instalada. ¿Qué haces primero?',
      'Apagas el equipo y retiras la batería', 'Sujetas el portabrocas y pulsas brevemente el gatillo', 'Aumentas la velocidad para aflojar la punta'],
    feedback: 'El procedimiento indica retirar la batería para prevenir un arranque accidental durante el cambio de accesorios.',
    exam: ['¿Qué cargador debes usar con una batería recargable?',
      'El cargador especificado para esa batería', 'Cualquiera que acepte el conector',
      'El de mayor velocidad de carga disponible', 'El de otra herramienta aunque no sea compatible']
  },
  {
    page: 10, figurePage: 11, figure: 'Selector de velocidad del modelo ilustrado',
    title: 'Selección de modo, velocidad y giro',
    points: [
      'Identifica los modos de perforación, percusión y atornillado si el modelo los ofrece. Selecciona el modo y la broca según la tarea y el material.',
      'El selector de velocidad y el mando de avance o reversa cumplen funciones distintas.',
      'Suelta el gatillo y espera a que el motor se detenga por completo antes de cambiar la velocidad o el sentido de giro.'
    ],
    practice: ['La broca aún gira y necesitas cambiar a reversa. ¿Cuándo mueves el selector?',
      'Cuando hayas soltado el gatillo y el motor esté detenido', 'Mientras el gatillo esté presionado', 'Cuando la herramienta gire lo más rápido posible'],
    feedback: 'Para cambiar la velocidad o el sentido de giro, espera a que el motor se detenga.',
    exam: ['¿Qué ajustas cuando cambias entre perforación y atornillado?',
      'El selector de modo según el trabajo y el modelo', 'El botón de liberación de la batería',
      'El gancho para cinturón', 'La posición del cable de alimentación']
  },
  {
    page: 12, figurePage: 11, figure: 'Mando de avance, retroceso y seguro del gatillo',
    title: 'Atascos, limpieza y cierre',
    points: [
      'Si se atasca el accesorio, apaga el equipo y aísla su alimentación antes de liberar el material.',
      'Desconecta el cable o retira la batería antes de la limpieza o el mantenimiento.',
      'Mantén las ventilas libres de polvo y los mangos limpios y secos. Reporta daños y deja las reparaciones a personal calificado.'
    ],
    practice: ['La broca está atascada en la pieza. ¿Qué haces antes de intentar liberarla?',
      'Apagas el taladro y desconectas el cable o retiras la batería', 'Mantienes pulsado el gatillo al mover la pieza', 'Tomas la broca con el motor encendido'],
    feedback: 'La secuencia del procedimiento es apagar, desconectar y luego liberar el accesorio.',
    exam: ['¿Qué condición es común a la limpieza y a la liberación de un accesorio atascado?',
      'El equipo debe estar apagado y sin alimentación', 'El selector debe quedar en velocidad alta',
      'La pieza debe retirarse con el motor en marcha', 'El portabrocas debe girar en reversa durante la tarea']
  }
];

module.exports = [{
  id: 'herramientas-taladro',
  directory: 'Herramientas/Taladro',
  libraryPath: '/herramientas/taladro/',
  libraryTitle: 'Uso seguro del taladro',
  scope: 'Herramientas',
  title: 'Uso seguro del taladro de mano e inalámbrico',
  sourceLine: 'Sin línea específica',
  sourceContext: 'El procedimiento de referencia pertenece a Mexico Plant.',
  description: 'Capacitación sobre el uso seguro de herramientas de mantenimiento.',
  notice: 'El procedimiento de referencia pertenece a Mexico Plant. Antes de usar el equipo, verifica el procedimiento aplicable en tu planta y el manual del modelo.',
  passingScore: 70,
  documents: [source],
  lessons: chapters.map(({ page, figurePage = page, figure, title, points, practice, feedback, exam }, index) => ({
    id: index + 1, code: source.code, page, title, study: points.join(' '),
    activity: { objective: 'Puntos de revisión', points, prompt: practice[0], options: practice.slice(1), feedback },
    picture: { code: source.code, page: figurePage, description: figure },
    prompt: exam[0], options: exam.slice(1)
  }))
}];
