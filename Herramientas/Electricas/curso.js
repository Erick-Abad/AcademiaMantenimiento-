const code = 'BUC-501037';
const origin = 'Bucaramanga';

const chapters = [
  {
    page: 1, figurePage: 3, figure: 'Matriz de protección personal por herramienta',
    title: 'Permisos, habilitación y revisión del área',
    points: [
      'Verifica que la herramienta esté aprobada, tenga su identificación vigente y haya pasado el chequeo preoperacional.',
      'Confirma la competencia del personal, los EPP, el permiso de trabajo y los certificados de apoyo aplicables.',
      'Revisa las condiciones del área y las tareas cercanas. Considera la proyección de partículas, el ruido, el riesgo eléctrico y los residuos.'
    ],
    practice: ['La herramienta está habilitada, pero cambió la tarea junto al área de trabajo. ¿Qué haces?',
      'Revisas las condiciones y los controles antes de iniciar', 'Inicias porque la tarjeta de la herramienta sigue vigente', 'Revisas la tarea cercana al terminar'],
    feedback: 'La identificación de la herramienta, la revisión del área y los permisos son controles independientes.',
    exam: ['¿Qué se comprueba además de la identificación de habilitación?',
      'El permiso aplicable y el chequeo preoperacional', 'El tiempo de uso del último turno', 'La antigüedad del enchufe únicamente', 'El número de repuestos en bodega']
  },
  {
    page: 4, figure: 'Puntos de inspección de la amoladora',
    title: 'Pulidora: selección e inspección del disco',
    points: [
      'Identifica el disco y el protector adecuados para la operación prevista. Revisa la información de identificación y vigencia del disco según el procedimiento.',
      'Comprueba que el disco esté libre de fisuras, daño o manchas inusuales y que su velocidad nominal admita la de la amoladora.',
      'Desenchufa la herramienta antes de montar o ajustar el disco. Utiliza los elementos de fijación indicados para el modelo.'
    ],
    practice: ['El disco encaja, pero su velocidad nominal es menor que la de la pulidora. ¿Lo instalas?',
      'Lo apartas y eliges un disco compatible', 'Lo instalas para un corte corto', 'Lo instalas si la pieza es delgada'],
    feedback: 'Que el disco encaje físicamente no asegura que soporte la velocidad de la herramienta.',
    exam: ['¿Qué hallazgo requiere retirar un disco antes de instalarlo?',
      'Una fisura visible', 'Una identificación de lote legible', 'Una velocidad nominal compatible', 'El protector específico para ese disco']
  },
  {
    page: 8, figurePage: 6, figure: 'Ilustración de la operación de corte con amoladora',
    title: 'Pulidora: corte, desbaste y cepillado',
    points: [
      'Distingue el accesorio de corte, el de desbaste y el cepillo. Selecciona el accesorio y protector correspondientes a la tarea.',
      'Asegura la pieza, mantén el control con las dos manos y evita colocarte en la línea del disco en movimiento.',
      'Evita forzar o atascar el disco. Al cerrar el trabajo, aplica el control del enchufe establecido para el equipo.'
    ],
    practice: ['Vas a cambiar de corte a preparación de superficie. ¿Qué debes comprobar?',
      'Que el accesorio y el protector correspondan a la nueva operación', 'Que el accesorio anterior todavía gire', 'Que pueda hacerse con el mismo accesorio sin revisarlo'],
    feedback: 'El SWI diferencia corte, desbaste y cepillado. La tarea determina qué accesorio está permitido.',
    exam: ['¿Qué ubicación del cuerpo se evita durante el uso de un disco de corte?',
      'En la línea de acción del disco giratorio', 'Fuera de la trayectoria de proyección', 'En una posición estable', 'A distancia de otras personas']
  },
  {
    page: 10, figure: 'Mandril y elementos de sujeción del mototool',
    title: 'Mototool: puntas y arranque seguro',
    points: [
      'Selecciona una punta compatible con la tarea, el portaherramientas y la velocidad del equipo.',
      'Apaga y desconecta la herramienta antes de ajustar la punta. Revisa su sujeción y retira las llaves de ajuste antes del arranque.',
      'Comprueba que el interruptor regrese a apagado al soltarlo. Si el accesorio vibra anormalmente, detén la tarea y revisa la compatibilidad y el montaje.'
    ],
    practice: ['La punta encaja, pero su velocidad admisible está por debajo de la del mototool. ¿Qué corresponde?',
      'Elegir una punta compatible con la velocidad de la herramienta', 'Usarla con menos presión', 'Probarla primero sobre un sobrante'],
    feedback: 'El diámetro y la sujeción son insuficientes si la punta no admite la velocidad de la herramienta.',
    exam: ['¿Cuándo retiras las llaves de ajuste del mototool?',
      'Antes de conectar o encender la herramienta', 'Al acabar el primer pulido', 'Con la herramienta funcionando en vacío', 'Después de aplicar la punta a la pieza']
  },
  {
    page: 12, figurePage: 13, figure: 'Tipos de broca según el material',
    title: 'Taladro de mano con cable',
    points: [
      'Realiza el preoperacional y selecciona la broca según el material. Verifica el portabrocas y el mango auxiliar antes de conectar.',
      'Comprueba la dirección de giro y el retorno del interruptor a apagado. Sujeta la pieza y evita ejercer presión lateral sobre la broca.',
      'Desenchufa antes de ajustar o mantener el equipo. Considera el cableado que pueda estar oculto en la zona de perforación.'
    ],
    practice: ['Hay indicios de cableado oculto en el punto de perforación. ¿Cómo procedes?',
      'Detienes la preparación hasta verificar el riesgo y los controles', 'Perforas a poca profundidad para comprobar', 'Perforas si la broca está bien ajustada'],
    feedback: 'La presencia de cableado requiere verificar los controles aplicables antes de perforar.',
    exam: ['¿Qué comprobación se aplica al interruptor del taladro con cable?',
      'Que regrese a apagado cuando se suelta', 'Que permanezca accionado al retirarle el dedo', 'Que marque el torque del tornillo', 'Que bloquee la tuerca del disco']
  },
  {
    page: 20, figurePage: 17, figure: 'Gatillo del taladro inalámbrico',
    title: 'Taladro portátil: batería y mandos',
    points: [
      'Verifica el retorno del gatillo a apagado antes de instalar la batería. Comprueba que la batería encaje y quede asegurada.',
      'Retira la batería antes de ajustar la herramienta, cambiar accesorios o revisar sus componentes.',
      'Deja que el movimiento se detenga antes de cambiar la dirección de giro o la velocidad. Aplica el control de la batería indicado para el almacenamiento.'
    ],
    practice: ['Quieres cambiar a retroceso mientras el portabrocas aún gira. ¿Qué haces?',
      'Sueltas el gatillo y esperas a que se detenga por completo', 'Cambias a retroceso mientras mantienes el gatillo', 'Sujetas el portabrocas para frenarlo'],
    feedback: 'Detén por completo la herramienta antes de accionar el conmutador de inversión.',
    exam: ['¿Qué condición se verifica antes de ajustar el taladro portátil?',
      'Que esté apagado y con la batería retirada', 'Que la batería esté completamente cargada', 'Que el selector esté en velocidad alta', 'Que el gatillo esté activo']
  },
  {
    page: 21, figure: 'Componentes del circuito de soldadura SMAW',
    title: 'Soldadura: preparación y controles eléctricos',
    points: [
      'Confirma la autorización para soldar, el chequeo del equipo y el permiso y certificado de trabajo en caliente que correspondan.',
      'Personal competente verifica la compatibilidad de la alimentación, el estado de cables y conexiones y la sujeción de la pinza de trabajo.',
      'Revisa si el calor puede afectar superficies, materiales o equipos cercanos. Aplica los controles acordados antes de iniciar.'
    ],
    practice: ['Hay plástico y electrónica próximos a la zona prevista de soldadura. ¿Qué corresponde?',
      'Evaluar la afectación y acordar los controles antes de soldar', 'Soldar primero para observar si hay daño', 'Continuar porque la pieza base es metálica'],
    feedback: 'Ubica equipos y personas cerca del arco y controla su exposición al calor y las proyecciones antes de soldar.',
    exam: ['¿Qué autorización de apoyo se asocia a la soldadura?',
      'El certificado de trabajo en caliente según la tarea', 'El registro de cambio de formato', 'El control de inventario de brocas', 'La etiqueta de limpieza de la pieza']
  },
  {
    page: 27, figure: 'Ejemplo de riesgo de incendio por combustible cercano',
    title: 'Soldadura: radiación, incendio y humedad',
    points: [
      'La radiación del arco requiere protección ocular y facial específica. Incluye en la evaluación los humos y a las personas que puedan quedar expuestas.',
      'Revisa la presencia de materiales combustibles o vapores inflamables y verifica los controles de incendio, incluido el extintor.',
      'La humedad incrementa el riesgo eléctrico. Ante un área húmeda o controles incompletos, suspende el inicio y reporta la condición.'
    ],
    practice: ['La zona está húmeda y hay combustible cerca del punto de soldadura. ¿Qué haces?',
      'Suspendes el inicio y comunicas ambas condiciones', 'Empiezas si otra persona sostiene el extintor', 'Inicias con una soldadura breve'],
    feedback: 'La protección personal no sustituye el control del área, la humedad y los combustibles.',
    exam: ['¿Qué exposición exige protección ocular y facial específica desde el encendido del arco?',
      'La radiación del arco', 'El peso de la pinza de trabajo', 'El ruido de una transmisión cercana', 'La longitud del cable de alimentación']
  },
  {
    page: 32, figurePage: 29, figure: 'Partes funcionales de la llave de impacto',
    title: 'Llave de impacto inalámbrica',
    points: [
      'Comprueba la habilitación, el estado del equipo, el ajuste de la batería y el dado adecuado para el vástago y el sujetador.',
      'Retira la batería antes de cambiar accesorios. Espera a que el motor se detenga para cambiar el sentido de giro.',
      'Evita el impacto excesivo y verifica el apriete con un torquímetro cuando la unión tenga un par especificado.'
    ],
    practice: ['La llave de impacto se detuvo y la unión requiere un par especificado. ¿Cómo verificas el apriete?',
      'Con el torquímetro según la especificación de la unión', 'Con otro impacto hasta escuchar un golpe más fuerte', 'Con el indicador de nivel de batería'],
    feedback: 'El modo de la llave no sustituye la comprobación del par con el instrumento indicado.',
    exam: ['¿Qué debes hacer antes de cambiar un dado?',
      'Apagar la herramienta y retirar la batería', 'Cambiar la dirección con el motor en marcha', 'Presionar el gatillo para liberar el dado', 'Activar el modo de impacto máximo']
  },
  {
    page: 33, figurePage: 9, figure: 'Equipo y accesorios identificados en el esquema de inspección',
    title: 'Anomalías, bloqueo y cierre',
    points: [
      'Si detectas daño en un cable, enchufe, fijación o llave de ajuste, detén el uso y registra el hallazgo por el canal establecido.',
      'Si falta el bloqueo requerido, suspende la intervención y avisa al personal autorizado para aplicarlo.',
      'Al terminar, aísla la alimentación según la herramienta y deja el área ordenada. Clasifica la viruta, los residuos de electrodos y las piezas retiradas.'
    ],
    practice: ['El equipo a intervenir no tiene el bloqueo exigido. ¿Qué corresponde?',
      'Detener la intervención y avisar al personal autorizado para que aplique el bloqueo', 'Empezar si la herramienta pasó el chequeo', 'Dejar el aviso para el final del turno'],
    feedback: 'El preoperacional de una herramienta no sustituye el bloqueo de la máquina que se va a intervenir.',
    exam: ['¿Qué se hace cuando se detecta un enchufe dañado durante la actividad?',
      'Detener el uso y reportar la anomalía', 'Continuar si queda poco trabajo', 'Cubrir el daño y reiniciar sin reportar', 'Cambiar de toma para comprobar si funciona']
  }
];

module.exports = [{
  id: 'herramientas-electricas',
  directory: 'Herramientas/Electricas',
  libraryPath: '/herramientas/electricas/',
  libraryTitle: 'Herramientas eléctricas',
  scope: 'Herramientas',
  title: 'Uso seguro de herramientas eléctricas',
  sourceLine: 'Sin línea específica',
  sourceContext: 'El procedimiento de referencia pertenece a Bucaramanga.',
  description: 'Seguridad para pulidora, mototool, taladros, llave de impacto y equipo de soldadura.',
  notice: 'Verifica el procedimiento vigente en tu planta, la autorización de trabajo y los requisitos del modelo antes de intervenir.',
  passingScore: 70,
  documents: [{
    code, title: 'Uso seguro de herramientas eléctricas', filename: code + '.pdf', pages: 33,
    machine: 'Herramientas eléctricas', category: 'Seguridad', lines: [],
    lineLabel: 'Sin línea específica', origin,
    objective: 'Reconocer los controles comunes y las verificaciones específicas de seis tipos de herramientas.'
  }],
  lessons: chapters.map(({ page, figurePage = page, figure, title, points, practice, feedback, exam }, index) => ({
    id: index + 1, code, page, title, study: points.join(' '),
    activity: { objective: 'Puntos de revisión', points, prompt: practice[0], options: practice.slice(1), feedback },
    picture: { code, page: figurePage, description: figure },
    prompt: exam[0], options: exam.slice(1)
  }))
}];
