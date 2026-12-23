const path = require('node:path');

const source = {
  code: 'GYE-ENV-SWI-1013',
  title: 'Inspección integral interna y externa del pasteurizador túnel',
  filename: 'GYE-ENV-SWI-1013.pdf',
  machine: 'Barry Wehmiller',
  category: 'Inspección',
  origin: 'Guayaquil',
  revision: '005',
  objective: 'Reconocer las condiciones de seguridad y los puntos de inspección del pasteurizador túnel de Línea 1.',
  lines: [1],
  pages: 13
};

const overhaul = {
  code: 'GYE-ENV-SWI-920',
  title: 'Mantenimiento preventivo - Overhaul fulcros pasteurizador Línea 1',
  filename: 'MANTENIMIENTO PREVENTIVO - OVERHAUL FULCROS PASTEURIZADOR LÍNEA 1 _ Acadia.pdf',
  machine: 'Pasteurizador Línea 1',
  category: 'Mantenimiento',
  origin: 'Guayaquil',
  revision: '002',
  objective: 'Realizar el overhaul de los fulcros del pasteurizador con los controles de seguridad, repuestos y verificaciones requeridos.',
  lines: [1],
  pages: 8
};

const overhaulChapters = [
  {
    id: 11, page: 3, title: 'Preparación y tareas de pre-inicio',
    objective: 'Confirma los repuestos, personas y condiciones necesarias antes de intervenir.',
    points: [
      'Verifica que estén disponibles los repuestos relacionados con placas de desgaste, cojinetes, balineras, pasadores y clavijas.',
      'Coordina con líderes y operadores la entrega del equipo y confirma el alcance de la intervención.',
      'Si una acción requiere reparación inmediata, informa y acuerda la ejecución con el supervisor antes de continuar.'
    ],
    scenarios: [
      ['Repuestos incompletos', 'Antes de iniciar ves que faltan balineras para completar el cambio. ¿Qué haces?', 2, [
        ['Continuar con la extracción y solicitar las piezas durante el trabajo', 'No iniciarías el desmontaje si el repuesto necesario no está confirmado.'],
        ['Usar una balinera de otro equipo aunque tenga otro código', 'El repuesto debe corresponder al suministro y al componente definido.'],
        ['Confirmar el faltante, detener la preparación y coordinar su disponibilidad', 'La intervención debe contar con los repuestos necesarios antes de desmontar el fulcro.']
      ]],
      ['Reparación urgente', 'Durante la revisión aparece una reparación que el SWI califica como inmediata. ¿Cómo la gestionas?', 0, [
        ['Comunicar y acordar la ejecución con el supervisor aplicando Seguridad', 'Una acción urgente se comunica y se planifica con los controles vigentes.'],
        ['La ejecuto de inmediato sin cambiar el alcance acordado', 'La urgencia no elimina el permiso, el análisis de riesgo ni el bloqueo aplicable.'],
        ['La dejo registrada para el siguiente mantenimiento', 'Si la reparación requiere acción inmediata, coordínala antes de continuar.']
      ]]
    ],
    prompt: '¿Qué debes confirmar antes de iniciar el overhaul de los fulcros?',
    options: ['La disponibilidad de repuestos y la entrega coordinada del equipo', 'Únicamente el horario del turno', 'Solo el inventario general de herramientas', 'Que el equipo siga funcionando durante la intervención']
  },
  {
    id: 12, page: 3, title: 'Bloqueo LOTOTO',
    objective: 'Aplica el aislamiento y los controles de seguridad del equipo.',
    points: [
      'Identifica y bloquea las fuentes de energía según los controles de aislamiento vigentes para el equipo.',
      'Revisa los riesgos relevantes antes de iniciar y elimina acciones o condiciones inseguras.',
      'Mantén el bloqueo y verifica el cumplimiento de la cartilla correspondiente.'
    ],
    scenarios: [
      ['Inicio sin verificación', 'El equipo está detenido y los candados están colocados, pero todavía falta verificar energía cero. ¿Qué haces?', 1, [
        ['Iniciar el desmontaje porque no hay movimiento visible', 'La ausencia de movimiento no sustituye la comprobación de ausencia de energía.'],
        ['Mantener el trabajo detenido hasta que el personal autorizado confirme la verificación', 'El bloqueo se verifica según la cartilla antes de intervenir.'],
        ['Retirar solo el candado del tablero y comenzar', 'Retirar controles no restablece una condición segura.']
      ]],
      ['Fuente no identificada', 'Al preparar el trabajo encuentras una fuente de energía que no está reflejada en la ficha. ¿Qué corresponde?', 0, [
        ['Detener la preparación y validar el punto con el responsable autorizado', 'Toda fuente que pueda afectar la tarea debe identificarse y controlarse.'],
        ['Bloquear únicamente los puntos visibles en la máquina', 'Los puntos visibles pueden no representar todas las fuentes aplicables.'],
        ['Continuar si la viga está suspendida', 'Suspender una carga no elimina las demás energías del equipo.']
      ]]
    ],
    prompt: 'El equipo está detenido y aún falta comprobar energía cero. ¿Qué haces antes de intervenir?',
    options: ['Mantener la intervención detenida hasta que el personal autorizado confirme energía cero', 'Empezar si el motor principal está apagado', 'Usar el registro de repuestos para validar el aislamiento', 'Continuar si el acceso está despejado']
  },
  {
    id: 13, page: 4, title: 'Desmontaje del fulcro',
    objective: 'Suspende y desmonta el fulcro sin perder el control de la carga.',
    points: [
      'Eleva la viga con el cilindro hidráulico hasta separar la placa del rodillo entre 3 y 5 mm.',
      'Instala el suple apropiado, retira la presión y mantiene suspendido el brazo con una eslinga.',
      'Extrae el pin, baja el brazo, afloja la base y desmonta el fulcro para retirar suciedad y grasa.'
    ],
    picture: { code: overhaul.code, page: 4, description: 'Posiciones de elevación, suple y pin durante el desmontaje del fulcro' },
    scenarios: [
      ['Carga sin soporte', 'Elevaste la viga, pero la separación todavía no tiene el suple adecuado instalado. ¿Qué haces?', 2, [
        ['Retirar la presión del cilindro de inmediato', 'La carga debe quedar sostenida antes de retirar la presión.'],
        ['Colocar cualquier pieza disponible bajo la viga', 'El suple debe tener la medida apropiada para el soporte indicado.'],
        ['Mantener la elevación y colocar el suple con la medida adecuada antes de retirar presión', 'Sostén la carga y confirma el soporte antes de cambiar el estado del cilindro.']
      ]],
      ['Pin y eslinga', 'Al extraer el pin aparece que el brazo todavía no está suspendido. ¿Cuál es la acción segura?', 1, [
        ['Extraigo el pin y dejo que el brazo descanse sobre la base', 'El brazo debe quedar controlado mientras se desmonta el pin.'],
        ['Detengo el trabajo, aseguro el brazo con la eslinga y luego continúo', 'Suspende la carga antes de extraer el pin señalado.'],
        ['Aflojo los tornillos de la base antes de suspenderlo', 'Primero controla la carga y después desmonta el conjunto.']
      ]]
    ],
    prompt: '¿Qué separación aproximada debe dejarse entre la placa del rodillo y el fulcro al elevar la viga?',
    options: ['De 3 a 5 mm', 'De 3 a 5 cm', 'De 20 a 30 mm', 'De 20 a 30 cm']
  },
  {
    id: 14, page: 6, title: 'Cambio de rodamientos y montaje',
    objective: 'Repara, lubrica y monta el fulcro en su ubicación.',
    points: [
      'Traslada el fulcro al taller y desmonta los componentes para cambiar las chumaceras.',
      'Lubrica los soportes y el rodillo hasta comprobar que salga grasa por las obturaciones.',
      'Instala el fulcro y el brazo de accionamiento con tornillería y pin, y retira el gato y el suple.'
    ],
    picture: { code: overhaul.code, page: 6, description: 'Lubricación y montaje del soporte del rodillo ahusado' },
    scenarios: [
      ['Lubricación incompleta', 'La grasa entra al soporte, pero no sale a través de la obturación. ¿Qué decide el técnico?', 0, [
        ['Detenerse y revisar distribución y obturación antes de dar por terminado', 'La salida de grasa confirma que la lubricación alcanzó el punto previsto.'],
        ['Dar por completa la lubricación porque se inyectó grasa', 'Inyectar grasa no garantiza que haya recorrido y distribuido el lubricante.'],
        ['Continuar el montaje y comprobar únicamente al primer arranque', 'La comprobación prevista se realiza durante el mantenimiento antes del montaje final.']
      ]],
      ['Tornillería incompleta', 'El fulcro ya está en su alojamiento, pero falta apretar una parte de la tornillería. ¿Qué haces?', 2, [
        ['Instalo el brazo y dejo el tornillo para después', 'La tornillería completa forma parte del montaje seguro.'],
        ['Retiro el fulcro y lo devuelvo sin completar', 'Primero consulta si la pérdida impide continuar; no retires un montaje incompleto sin coordinar.'],
        ['Detengo el montaje y completo o gestiono la tornillería correspondiente antes de continuar', 'El fulcro debe quedar instalado con su tornillería completa y controlada.']
      ]]
    ],
    prompt: '¿Qué se verifica después de lubricar los soportes y el rodillo del fulcro?',
    options: ['Que salga grasa a través de las obturaciones', 'Que desaparezcan todas las holguras', 'Que el fulcro quede sin tornillos', 'Que la eslinga permanezca colocada']
  },
  {
    id: 15, page: 7, title: 'Nivelación de la cama de arrastre',
    objective: 'Nivelar todos los fulcros y asegurar su posición final.',
    points: [
      'Instala el alineador láser y usa el fulcro 1 como referencia inicial.',
      'Translada la medida al resto de los fulcros y ajusta los tornillos de nivelación.',
      'Reajusta y asegura todos los tornillos de sujeción sin dejar holguras.'
    ],
    picture: { code: overhaul.code, page: 7, description: 'Alineador láser utilizado para nivelar la cama de arrastre' },
    scenarios: [
      ['Referencia cambiante', 'Ya ajustaste el fulcro 1, pero otro técnico cambia su medida sin medir primero el resto. ¿Qué haces?', 0, [
        ['Mantener el fulcro 1 como referencia y comprobar todas las medidas antes de ajustar los demás', 'La referencia inicial se conserva hasta completar la traslación de la medida.'],
        ['Usar el último fulcro ajustado como nueva referencia', 'Cambiar la referencia puede acumular el error en toda la cama.'],
        ['Ajustar los tornillos según la sensación visual', 'Usa el alineador y la medida definida por el procedimiento.']
      ]],
      ['Holgura final', 'Después de nivelar encuentras un tornillo que todavía deja holgura en su base. ¿Qué corresponde?', 2, [
        ['Ignorar la holgura si la posición se ve nivelada', 'La posición y la sujeción son verificaciones separadas.'],
        ['Liberar todos los tornillos para repetir visualmente', 'No pierdas el ajuste ya logrado; resuelve el punto que presenta holgura.'],
        ['Reajustar y asegurar el tornillo hasta eliminar la holgura', 'Todos los tornillos deben quedar correctamente fijados y sin holguras.']
      ]]
    ],
    prompt: '¿Qué elemento se usa como referencia inicial para nivelar la cama de arrastre?',
    options: ['El fulcro 1', 'El rodillo ahusado', 'El pin de enlace', 'La chumacera desmontada']
  },
  {
    id: 16, page: 7, title: 'Verificación final y restitución',
    objective: 'Completa la verificación antes del desbloqueo LOTOTO.',
    points: [
      'Verifica el estado del emparrillado antes de coordinar la restitución del equipo.',
      'Confirma que todas las partes y protecciones quedaron restituidas.',
      'Solo después de la verificación coordinada autoriza el desbloqueo LOTOTO.'
    ],
    picture: { code: overhaul.code, page: 7, description: 'Verificación final del emparrillado antes de restituir el equipo' },
    scenarios: [
      ['Protección pendiente', 'El trabajo terminó, pero una protección todavía no está reinstalada. ¿Puede iniciarse el desbloqueo?', 1, [
        ['Sí, porque todos los tornillos están ajustados', 'La protección pendiente es una condición necesaria antes de restituir el equipo.'],
        ['No; mantener el bloqueo hasta reinstalar y verificar la protección', 'El cierre incluye el equipo, el área y las protecciones.'],
        ['Sí, si el equipo se arranca a baja velocidad', 'La velocidad baja no sustituye la reinstalación de protecciones.']
      ]],
      ['Verificación del emparrillado', 'Antes del desbloqueo falta confirmar el estado del emparrillado. ¿Qué procedimiento se usa?', 0, [
        ['Verificar las condiciones del emparrillado', 'La comprobación final confirma el estado del emparrillado antes de restituir el equipo.'],
        ['Registrar únicamente el montaje', 'El registro no confirma el estado final del conjunto.'],
        ['Dar por concluida la revisión con el bloqueo aplicado', 'El aislamiento protege durante el trabajo y la verificación final comprueba el estado del montaje.'],
        ['El registro de repuestos', 'Los repuestos no verifican el estado del emparrillado.']
      ]]
    ],
    prompt: 'Antes de coordinar la restitución, ¿qué comprobación indica que el montaje está listo para cerrar?',
    options: ['Confirmar el estado del emparrillado mediante la verificación final', 'Anotar únicamente la hora de montaje', 'Revisar solo el inventario de cubiertas', 'Dejar el chequeo para el siguiente turno']
  }
];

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
      'Usa un detector en buen estado, calibrado y verificado. La revisión fija mediciones como mínimo cada 10 minutos, antes de cada nuevo ingreso o relevo y cuando cambien las condiciones.',
      'El procedimiento propone monitoreo continuo durante la ocupación. Registra la hora y las concentraciones de oxígeno, explosividad y contaminantes pertinentes en el certificado de apoyo.',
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
      'Si eres vigía, permanece fuera junto al acceso, registra las entradas y salidas, controla el tiempo autorizado y mantén comunicación permanente con el personal.',
      'Antes de que ingrese un relevo, el trabajador saliente debe haber salido. Si hay alarma, falla de ventilación o pérdida de comunicación, evacúa y suspende; solo se reingresa con autorización y una nueva evaluación.',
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
    page: 11, figurePage: 11, figure: 'Mecanismos de transporte, rodillos y fulcros',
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
    page: 7, figurePage: 7, figure: 'Banda, malla y guías de extracción de sólidos',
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

const updatedChapters = [
  {
    id: 17, page: 8, title: 'Ingreso seguro al espacio confinado tipo B',
    objective: 'Prepara el acceso y asegura las energías antes de inspeccionar el equipo.',
    picture: { page: 8, description: 'Preparación del acceso y coordinación de la inspección' },
    points: [
      'La revisión clasifica el interior como espacio confinado tipo B. Antes de ingresar, confirma permiso, certificado de apoyo, aptitud del personal, análisis de riesgos, LOTOTO y plan de rescate con los responsables.',
      'Prioriza la inspección desde las compuertas laterales para evitar ingresos innecesarios. Delimita el área y verifica las herramientas, accesos, ventilación, iluminación y temperatura.',
      'Aísla las energías eléctricas, hidráulicas, mecánicas y térmicas, además de las líneas de agua, vapor y condensado. Purga, verifica energía cero y asegura los componentes que puedan desplazarse.'
    ],
    scenarios: [
      ['Inspección desde el exterior', 'Un punto de pernos puede revisarse desde una compuerta lateral. ¿Qué enfoque indica la revisión?', 1, [
        ['Ingresar para inspeccionar todos los puntos por igual', 'La revisión prioriza la inspección desde compuertas laterales para evitar ingresos innecesarios.'],
        ['Inspeccionar desde la compuerta y limitar el ingreso a lo necesario', 'Priorizar el acceso lateral reduce los ingresos innecesarios al espacio confinado.'],
        ['Omitir el punto porque no se requiere ingreso', 'El punto aún debe inspeccionarse; coordina el acceso seguro previsto.']
      ]],
      ['Aislamiento incompleto', 'El LOTOTO eléctrico está aplicado, pero falta aislar una línea de vapor que puede afectar el trabajo. ¿Qué haces?', 0, [
        ['Mantengo el ingreso pendiente hasta completar y verificar los aislamientos aplicables', 'La revisión incluye energías térmicas y líneas de agua, vapor y condensado.'],
        ['Ingreso si el equipo está detenido', 'La detención no controla todas las fuentes de energía ni el desplazamiento de componentes.'],
        ['Pido al vigía que observe la línea mientras trabajo', 'La vigilancia no reemplaza el aislamiento, la purga ni la verificación de energía cero.']
      ]]
    ],
    prompt: '¿Qué medida reduce ingresos innecesarios al pasteurizador?',
    options: ['Priorizar la inspección desde las compuertas laterales', 'Ingresar primero y revisar el acceso después', 'Omitir los puntos que se vean desde el exterior', 'Dejar las energías hidráulicas para el final']
  },
  {
    id: 18, page: 9, title: 'Inspección y cambio de pernos',
    objective: 'Reconoce defectos de fijación y confirma el método aprobado antes de ajustar o reemplazar.',
    picture: { page: 9, description: 'Inspección y reemplazo de pernos según especificación aprobada' },
    points: [
      'En ambos pisos y lados, inspecciona pernos, tuercas, arandelas y roscas de brazos y soportes. Registra elementos flojos, rotos, faltantes, corroídos o deformados y comunica anomalías al Líder de Mantenimiento.',
      'Antes de ajustar o reemplazar, verifica la estabilidad de brazos y vigas y utiliza el soporte mecánico aprobado. Limpia e inspecciona los alojamientos y roscas.',
      'Instala fijaciones de especificación aprobada y usa un torquímetro calibrado según el torque indicado por el fabricante. La revisión no define un valor numérico: no tomes valores de una ilustración como especificación.'
    ],
    scenarios: [
      ['Perno roto en un soporte', 'Encuentras un perno roto en un soporte de viga. ¿Qué debes confirmar antes de reemplazarlo?', 2, [
        ['Instalar uno de tamaño parecido y ajustar a criterio', 'El repuesto debe corresponder a una especificación aprobada y el montaje requiere el torque indicado.'],
        ['Retirar el perno sin verificar la estabilidad de la viga', 'Primero verifica la estabilidad y el soporte mecánico aprobado.'],
        ['Asegurar la estabilidad, inspeccionar alojamiento y rosca, y usar una fijación aprobada', 'La revisión exige controlar la estabilidad y revisar la rosca antes de instalar el repuesto.']
      ]],
      ['Torque no especificado', 'Una ilustración muestra una lectura de torque, pero la revisión no define el valor para el equipo. ¿Cuál aplicas?', 0, [
        ['El valor indicado por el fabricante con un torquímetro calibrado', 'La revisión remite a la especificación del fabricante; no establece un número propio.'],
        ['El valor que aparece en la ilustración', 'Una ilustración no sustituye la especificación del fabricante para este equipo.'],
        ['El valor usado en otra máquina similar', 'No asumas que otra máquina tiene la misma especificación.']
      ]]
    ],
    prompt: '¿Qué referencia define el torque final de los pernos?',
    options: ['La especificación del fabricante y un torquímetro calibrado', 'La lectura dibujada en una ilustración', 'El ajuste de una máquina similar', 'La fuerza aplicada con una palanca']
  },
  {
    id: 19, page: 9, title: 'Fisuras, refuerzos y verificación técnica',
    objective: 'Gestiona daños estructurales y confirma la aprobación antes de reparar.',
    picture: { page: 10, description: 'Placa de refuerzo con diseño aprobado e inspección de uniones' },
    points: [
      'Registra la ubicación y extensión de cada fisura. Solicita evaluación estructural y metodología aprobada; coordina con Mantenimiento y Seguridad Industrial antes de cambiar el alcance.',
      'Para trabajos en caliente, aplica el permiso y procedimiento de soldadura aprobados, con estabilidad de la estructura, ventilación, extracción localizada, vigilancia contra incendios y monitoreo atmosférico. Inspecciona la reparación cuando se haya enfriado.',
      'Instala placas de refuerzo solo si Ingeniería o Mantenimiento determina que son necesarias y valida diseño, material y dimensiones. Antes de cerrar, verifica torque, uniones, alineación, interferencias y elementos sueltos; registra resultados y solicita conformidad técnica.'
    ],
    scenarios: [
      ['Fisura en una viga', 'Detectas una fisura y el equipo propone soldarla de inmediato sin evaluación ni permiso en caliente. ¿Qué haces?', 1, [
        ['Iniciar la soldadura y registrar el hallazgo después', 'La revisión exige evaluación estructural, metodología aprobada y controles de trabajo en caliente.'],
        ['Detener la modificación y coordinar evaluación, método y permisos aprobados', 'No se debe reparar una fisura sin evaluación y metodología autorizada.'],
        ['Cubrir la fisura con una placa disponible', 'Un refuerzo requiere diseño, material y dimensiones validados.']
      ]],
      ['Refuerzo sin diseño', 'Se propone instalar una placa, pero no hay diseño aprobado. ¿Cómo continúas?', 0, [
        ['Mantener la intervención pendiente hasta validar el diseño y los materiales', 'La revisión no autoriza cortes ni soldaduras estructurales sin diseño y secuencia aprobados.'],
        ['Usar una placa sobrante y revisar la alineación al final', 'El material y las dimensiones deben estar validados antes de instalar el refuerzo.'],
        ['Instalarla y solicitar la aprobación después', 'La aprobación debe preceder a la intervención.']
      ]]
    ],
    prompt: '¿Qué debe estar aprobado antes de instalar una placa de refuerzo?',
    options: ['El diseño, el material y las dimensiones', 'Solo la disponibilidad de la placa', 'Únicamente el permiso de entrada', 'La lectura de torque de una ilustración']
  },
  {
    id: 20, page: 12, title: 'Mantenimiento correctivo de mecanismos y fulcros',
    objective: 'Conecta los hallazgos de inspección con una intervención controlada y verificable.',
    picture: { page: 12, description: 'Ubicación de mecanismos y fulcros para mantenimiento correctivo' },
    points: [
      'Si la inspección externa encuentra una anomalía, intervén solo con autorización, LOTOTO y aseguramiento mecánico del sistema de elevación. Revisa fulcros, soportes, ejes, pernos, pasadores, placas de deslizamiento y superficies de rodadura.',
      'Antes del desmontaje, confirma la estabilidad y los soportes aprobados. Usa medios de manipulación adecuados al peso real; la cantidad y el peso indicados en una imagen deben confirmarse en campo.',
      'Cambia chumaceras, rodamientos y placas según metodología y especificaciones aprobadas. En el montaje verifica alineación y torque del fabricante, registra la intervención y conserva el bloqueo hasta completar las verificaciones previas a la prueba.'
    ],
    scenarios: [
      ['Anomalía en un fulcro', 'La inspección detecta daño en un fulcro. ¿Qué debe estar controlado antes de desmontarlo?', 1, [
        ['Solo la parada del equipo y el área despejada', 'La parada por sí sola no asegura las energías ni el sistema de elevación.'],
        ['Autorización, LOTOTO, aseguramiento mecánico y soportes estables aprobados', 'La revisión requiere controlar energías y el movimiento del sistema de elevación antes del desmontaje.'],
        ['Únicamente el repuesto nuevo', 'Los repuestos no sustituyen los controles de energía y estabilidad.']
      ]],
      ['Peso indicado en una imagen', 'El esquema indica una cantidad y un peso aproximados, pero el equipo real no se ha verificado. ¿Cómo preparas la maniobra?', 0, [
        ['Confirmo cantidad y peso en campo y selecciono medios adecuados antes de manipular', 'La revisión indica expresamente confirmar esos datos en campo.'],
        ['Planifico usando los valores aproximados sin revisar el equipo', 'Los valores aproximados no sustituyen la comprobación del equipo real.'],
        ['Desmonto primero y calculo el peso después', 'La estabilidad y los medios de manipulación deben definirse antes del desmontaje.']
      ]]
    ],
    prompt: '¿Qué debe confirmarse antes de planificar la manipulación de los fulcros?',
    options: ['La cantidad y el peso reales en campo', 'Solo el peso aproximado de la imagen', 'La velocidad nominal de producción', 'El número del turno que hará la prueba']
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
  description: 'Inspección integral actualizada del pasteurizador túnel Barry Wehmiller de Línea 1.',
  notice: 'Para intervenir el equipo, verifica el procedimiento vigente, el permiso de trabajo y la cartilla LOTOTO con el personal autorizado.',
  passingScore: 70,
  bankVersion: 5,
  documents: [source, overhaul],
  lessons: [...chapters.map(({ page, figurePage, figure, title, objective, points, scenarios, practice, feedback, exam }, index) => ({
    id: index + 1, code: source.code, page, title, study: objective,
    activity: { objective, points, ...(scenarios ?
      { scenarios: scenarios.map(([title, prompt, correct, choices]) => ({ title, prompt, correct, choices })) } :
      { prompt: practice[0], options: practice.slice(1), feedback }) },
    picture: { code: source.code, page: figurePage, description: figure },
    prompt: exam[0], options: exam.slice(1)
  })), ...updatedChapters.map(({ id, page, title, objective, points, scenarios, picture, prompt, options }) => ({
    id, code: source.code, page, title, study: objective,
    activity: { objective, points, scenarios: scenarios.map(([title, prompt, correct, choices]) => ({ title, prompt, correct, choices })) },
    picture: {
      code: source.code, page: picture.page, description: picture.description,
      file: path.join('Pasteurizadora/L1/recursos', id + '.jpg')
    },
    prompt, options
  })), ...overhaulChapters.map(({ id, code, page, title, objective, points, scenarios, picture, prompt, options }) => ({
    id, code: overhaul.code, page, title, study: objective,
    activity: { objective, points,
      ...(scenarios ? { scenarios: scenarios.map(([title, prompt, correct, choices]) => ({ title, prompt, correct, choices })) } : {}),
      ...(!scenarios && { prompt, options, feedback: options[0] })
    },
    ...(picture ? { picture: {
      ...picture,
      href: '/capacitacion/recursos/' + 'pasteurizadora-l1' + '/' + id + '.jpg',
      file: path.join('Pasteurizadora/L1/recursos', 'swi920-' + picture.page + '.jpg')
    } } : {}),
    prompt, options
  }))]
}];
