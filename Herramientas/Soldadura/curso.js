const workshop = 'CYM-MAN-321';
const packaging = 'BAQ-502762';

const chapters = [
  {
    code: workshop, page: 3, figure: 'Mampara ignífuga y ventilación del área de soldadura',
    title: 'Preparación del área de soldadura',
    points: [
      'Antes de iniciar, comprueba el estado de los EPP, el chequeo del equipo, el permiso de trabajo y el análisis de riesgos.',
      'Las mamparas ayudan a proteger a las personas próximas de la radiación del arco. Confirma que la ventilación prevista controle la exposición a humos y gases.',
      'Mantén accesible el equipo de extinción. Comprueba que la ropa esté libre de grasa y otras sustancias inflamables.'
    ],
    practice: ['El equipo está listo, pero el paso vecino queda expuesto al arco. ¿Qué corresponde?',
      'Colocar la protección del área y verificarla antes de iniciar', 'Iniciar si el soldador lleva careta', 'Advertir al personal cuando aparezcan las primeras chispas'],
    feedback: 'La careta protege al soldador. La mampara y el control del área protegen también a las personas cercanas.',
    exam: ['¿Qué medida protege a quienes pueden quedar expuestos visualmente al arco desde un área próxima?',
      'Una mampara ignífuga instalada para aislar la zona', 'Un extintor detrás de la máquina', 'Una extensión más larga', 'Una pinza de retorno nueva']
  },
  {
    code: workshop, page: 4, figure: 'Antorcha TIG y conjunto para soldadura con electrodo revestido',
    title: 'Diferencias entre TIG y electrodo revestido',
    points: [
      'Identifica el conjunto TIG por su antorcha, tungsteno y suministro de argón. Para electrodo revestido, reconoce el portaelectrodo y el consumible correspondiente.',
      'Confirma el proceso y el consumible con el procedimiento aplicable. Los accesorios y sus conexiones deben corresponder al modelo.',
      'En TIG, asegura el cilindro de gas y verifica que estén disponibles la hoja de seguridad y los controles para su manejo.'
    ],
    practice: ['Un cilindro de argón está listo para conectarse, pero quedó sin asegurar. ¿Qué haces?',
      'Detienes la preparación hasta que el cilindro esté asegurado', 'Lo conectas y lo aseguras después', 'Lo apoyas contra el equipo durante la tarea'],
    feedback: 'Asegura los cilindros de gas comprimido antes de preparar el puesto.',
    exam: ['¿Qué componente distingue al conjunto TIG descrito?',
      'La antorcha con electrodo de tungsteno', 'El cepillo para retirar escoria', 'El extintor del área', 'El portaelectrodo de la soldadura con electrodo revestido']
  },
  {
    code: workshop, page: 5, figurePage: 2, figure: 'Componentes y puntos de conexión de la máquina de soldar',
    title: 'Revisión de cables, conexiones y retorno',
    points: [
      'Prepara las conexiones con la máquina desenergizada. Comprueba cables, pinzas y conectores antes de autorizar la energización.',
      'La pinza de masa forma parte del circuito de soldadura. Confirma su conexión según el equipo y el procedimiento vigente.',
      'Los ajustes, como corriente y polaridad, dependen del proceso, del equipo y del consumible. El personal competente los verifica con la especificación aplicable.'
    ],
    practice: ['Necesitas corregir una conexión y la máquina está energizada. ¿Qué haces primero?',
      'Detienes la preparación y desenergizas conforme al procedimiento', 'Cambias la conexión con el mando al mínimo', 'Usas otra pinza sin verificar el circuito'],
    feedback: 'Prepara las conexiones con la soldadora desenergizada.',
    exam: ['¿En qué estado debe estar la máquina al preparar las conexiones?',
      'Desenergizada', 'Encendida a corriente mínima', 'Con el arco activo', 'En cualquier estado si la pinza está seca']
  },
  {
    code: workshop, page: 7, figurePage: 8, figure: 'Contenedor para residuos metálicos del taller',
    title: 'Apagado, aislamiento y cierre del taller',
    points: [
      'Al terminar, sigue la secuencia autorizada de apagado, desenergización y bloqueo. El proceso TIG incluye el cierre del suministro de argón.',
      'Retira las conexiones una vez que se haya verificado la condición segura prevista para el equipo.',
      'Ordena y limpia el puesto. Separa los residuos metálicos y otros desechos en los recipientes establecidos.'
    ],
    practice: ['Terminó un trabajo TIG. El equipo está apagado, pero el suministro de argón sigue abierto. ¿Qué corresponde?',
      'Completar el cierre del suministro y verificar el aislamiento según el procedimiento', 'Retirar la antorcha e irse porque la máquina está apagada', 'Dejar el cilindro abierto para el turno siguiente'],
    feedback: 'El cierre de TIG incluye el suministro de gas y la energía eléctrica.',
    exam: ['¿Qué suministro adicional se verifica al finalizar una soldadura TIG?',
      'El argón', 'El aire comprimido de limpieza', 'El agua de enfriamiento de otra máquina', 'El gas de un equipo vecino']
  },
  {
    code: packaging, page: 1, figurePage: 2, figure: 'Recordatorio de verificación de condiciones antes de operar',
    title: 'Autorización y permisos para trabajo en caliente',
    points: [
      'Comprueba la competencia técnica del personal y las autorizaciones aplicables antes de intervenir.',
      'El SWI de Barranquilla contempla permiso de trabajo, identificación de peligros, DPA y certificado de apoyo para trabajo en caliente.',
      'Confirma que los documentos estén completos y firmados y que la inspección de equipos y herramientas esté registrada.'
    ],
    practice: ['El permiso se preparó, pero falta firmar el certificado de trabajo en caliente. ¿Qué haces?',
      'Esperas a que se completen las aprobaciones antes de iniciar', 'Inicias si el operador tiene experiencia', 'Pides que lo firmen al concluir'],
    feedback: 'Completa y firma los permisos y certificados requeridos antes de iniciar el trabajo en caliente.',
    exam: ['¿Qué documento de apoyo se verifica para la tarea de soldadura?',
      'El certificado de trabajo en caliente', 'La lista de repuestos del taller', 'El registro de limpieza de la máquina', 'La hoja de inventario de consumibles']
  },
  {
    code: packaging, page: 3, figure: 'Protección personal específica para soldadura',
    title: 'EPP y control de exposición durante la tarea',
    points: [
      'Usa la protección ocular y facial específica para soldadura y los EPP definidos para la actividad.',
      'Comprueba la condición de careta, guantes y ropa de protección. Reporta el deterioro y solicita reposición antes de operar.',
      'Distingue el EPP para manipular bordes cortantes del que corresponde al arco, las chispas y las superficies calientes.'
    ],
    practice: ['La careta presenta daño en el visor. ¿Qué corresponde?',
      'Reportarla y sustituirla antes de soldar', 'Completar un cordón corto antes de cambiarla', 'Usarla si se mira el arco de lado'],
    feedback: 'El EPP debe estar en buen estado y corresponder a la exposición real.',
    exam: ['¿Qué protección atiende la exposición directa de ojos y rostro a la radiación del arco?',
      'La careta adecuada para soldadura', 'Los guantes anticorte', 'Las botas de seguridad', 'El delantal por sí solo']
  },
  {
    code: packaging, page: 7, figurePage: 2, figure: 'Elementos de aislamiento y control del área',
    title: 'LOTOTO y revisión del acceso',
    points: [
      'Cuando se interviene una máquina, revisa y comunica su ficha LOTOTO antes de iniciar. El personal autorizado coordina la aplicación y verificación.',
      'Confirma que el aislamiento del equipo a intervenir cubra los riesgos identificados. El preoperacional de la soldadora no sustituye esta comprobación.',
      'Si el punto de trabajo no está a nivel de piso, verifica el sistema de acceso y los controles adicionales que correspondan.'
    ],
    practice: ['El soldador completó su revisión, pero falta verificar el aislamiento del transportador. ¿Qué corresponde?',
      'Suspender el inicio y coordinar la verificación con personal autorizado', 'Soldar si el transportador parece detenido', 'Continuar si otro operario observa el tablero'],
    feedback: 'El equipo de soldadura y la máquina intervenida requieren verificaciones distintas.',
    exam: ['¿Dónde se verifican los requisitos de bloqueo, etiquetado y prueba de la máquina intervenida?',
      'En su ficha LOTOTO', 'En el empaque del electrodo', 'En la tabla de consumibles del taller', 'En la etiqueta de la careta']
  },
  {
    code: packaging, page: 10, figurePage: 2, figure: 'Extintor ilustrado en el procedimiento',
    title: 'Preparación de la pieza y prevención de incendios',
    points: [
      'Antes de cortar, pulir o soldar, comprueba la sujeción de la pieza y revisa el entorno por combustibles y materiales sensibles a las chispas.',
      'Protege las zonas cercanas de la proyección y verifica el extintor y los demás controles del permiso.',
      'Si la preparación requiere amoladora, confirma el accesorio compatible, la guarda y el mango. Reevalúa los riesgos si cambian las condiciones.'
    ],
    practice: ['Aparecen bandejas plásticas junto al área donde caerán chispas. ¿Qué haces?',
      'Detienes la preparación y verificas los controles para evitar su exposición', 'Las dejas si el trabajo dura poco', 'Empiezas y vigilas si se calientan'],
    feedback: 'El control de las chispas se verifica antes de comenzar y se ajusta cuando cambia el área.',
    exam: ['¿Qué condición requiere control antes de cortar o soldar?',
      'Material combustible expuesto a la proyección de chispas', 'La marca de las herramientas de mano', 'La forma de la mesa fuera del área', 'El color de los recipientes vacíos']
  },
  {
    code: packaging, page: 13, figure: 'Ilustración de limpieza de escoria sobre el cordón',
    title: 'Escoria, proyecciones y limpieza final',
    points: [
      'La escoria y el metal pueden conservar calor después del trabajo. Controla la exposición a quemaduras y partículas al limpiar la unión.',
      'Aplica el método aprobado de limpieza y usa la protección correspondiente. Mantén a otras personas fuera de la zona de proyección.',
      'Clasifica los residuos y comprueba que el puesto quede limpio antes de cerrar el trabajo.'
    ],
    practice: ['Una persona se acerca al punto donde se va a retirar escoria. ¿Qué haces?',
      'Suspendes la limpieza hasta controlar la zona de proyección', 'Continúas porque la soldadora ya está apagada', 'Aceleras la limpieza para terminar antes'],
    feedback: 'La proyección y el calor pueden seguir presentes tras finalizar el arco.',
    exam: ['¿Qué riesgo sigue presente al retirar escoria?',
      'Proyección de partículas y contacto con material caliente', 'Giro inverso de una broca', 'Atrapamiento en una prensa sin accionar', 'Selección de velocidad de una llave de impacto']
  }
];

module.exports = [{
  id: 'herramientas-soldadura',
  directory: 'Herramientas/Soldadura',
  libraryPath: '/herramientas/soldadura/',
  libraryTitle: 'Aplicación segura de soldadura',
  scope: 'Herramientas',
  title: 'Aplicación segura de soldadura',
  sourceLine: 'Sin línea específica',
  sourceContext: 'Las fuentes pertenecen a Cebadas y Maltas y Barranquilla. Usa los permisos y procedimientos aplicables a tu planta.',
  description: 'Preparación, controles de riesgo y cierre de trabajos con TIG y electrodo revestido.',
  notice: 'Confirma el permiso de trabajo en caliente, los controles eléctricos y las condiciones de tu planta con el personal responsable antes de soldar.',
  passingScore: 70,
  documents: [
    {
      code: workshop, title: 'Aplicación de soldadura en taller', filename: workshop + '.pdf', pages: 8,
      machine: 'Equipo de soldadura', category: 'Seguridad', lines: [], lineLabel: 'Sin línea específica',
      origin: 'Cebadas y Maltas', objective: 'Distinguir la preparación de equipos TIG y de electrodo, su aislamiento y el cierre del taller.'
    },
    {
      code: packaging, title: 'Uso seguro de equipos para soldar en Envase', filename: packaging + '.pdf', pages: 13,
      machine: 'Equipo de soldadura', category: 'Seguridad', lines: [], lineLabel: 'Sin línea específica',
      origin: 'Barranquilla', objective: 'Reconocer los permisos, la protección personal, el bloqueo y los controles de incendio para el trabajo en caliente.'
    }
  ],
  lessons: chapters.map(({ code, page, figurePage = page, figure, title, points, practice, feedback, exam }, index) => ({
    id: index + 1, code, page, title, study: points.join(' '),
    activity: { objective: 'Puntos de revisión', points, prompt: practice[0], options: practice.slice(1), feedback },
    picture: { code, page: figurePage, description: figure },
    prompt: exam[0], options: exam.slice(1)
  }))
}];
