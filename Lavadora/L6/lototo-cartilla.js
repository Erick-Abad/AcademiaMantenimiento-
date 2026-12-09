const code = 'GYE-ENV-LOT-209';

const processes = [
  {
    id: 24,
    rows: '9–12',
    title: 'Preparar y coordinar el trabajo',
    objective: 'Alinea al equipo antes de intervenir la lavadora.',
    points: [
      'Confirma la tarea con el equipo y avisa a las personas involucradas. Revisa la orden, el permiso de trabajo, la declaración de método y los EPP requeridos.',
      'Identifica qué equipo vas a intervenir y quién coordina el trabajo. Si la tarea cambia, vuelve a revisar el alcance y los controles antes de continuar.'
    ],
    scenarios: [
      ['Preparación incompleta', 'Te asignan limpiar los cedazos. La lavadora está detenida, pero el equipo aún no ha acordado cómo intervenir. ¿Qué haces?', 1, [
        ['Comenzar porque la lavadora ya no se mueve', 'Una máquina detenida puede conservar energía. Revisa los controles antes de intervenir.'],
        ['Coordinar la tarea y revisar con el equipo el permiso, el método y los EPP', 'Confirma que todos conozcan el trabajo y que el bloqueo aplicable esté previsto antes de iniciar.'],
        ['Dejar los avisos para cuando termine la limpieza', 'Las personas involucradas necesitan conocer la intervención antes de que comience.']
      ]],
      ['Cambio de alcance', 'La orden es para una limpieza externa y durante la revisión descubres que también hace falta abrir un tanque. ¿Qué corresponde?', 2, [
        ['Abrir el tanque porque pertenece a la misma lavadora', 'Abrir un tanque cambia el alcance. La preparación anterior cubría la limpieza externa.'],
        ['Agregar la tarea a la orden verbalmente y empezar', 'Comunicar el cambio es útil. Falta revisar los riesgos, el permiso y los controles que corresponden.'],
        ['Detener la preparación y coordinar de nuevo el alcance y los controles', 'Revisa con el equipo qué exige la nueva tarea antes de intervenir.']
      ]]
    ],
    exam: ['Además de la orden, ¿qué verificas al preparar la intervención?', 'El permiso, la declaración de método y los EPP requeridos', 'La cantidad de botellas procesadas', 'La hora de la siguiente limpieza']
  },
  {
    id: 25,
    rows: '6–7 y 24–36',
    title: 'Identificar energías y responsables',
    objective: 'Relaciona cada fuente con el equipo, la verificación y la persona autorizada.',
    picture: {
      code,
      file: 'Lavadora/L6/recursos/lototo-cartilla-valvula.png',
      description: 'Válvula en la fotografía de la cartilla LOTOTO-COD13. Valida en campo si corresponde a tu equipo.'
    },
    points: [
      'En la lavadora puedes encontrar electricidad, aire comprimido, vapor, agua y soda cáustica. Identifica las fuentes que corresponden a tu tarea.',
      'Consulta en la cartilla vigente quién está autorizado para controlar y verificar cada fuente. Aclara cualquier diferencia de equipo, línea o ubicación antes de aplicar un control.'
    ],
    scenarios: [
      ['Referencia que no coincide', 'La cartilla identifica Envase Línea 2, pero dos ubicaciones eléctricas figuran como Línea 3. ¿Qué haces?', 0, [
        ['Detener la preparación y validar la cartilla y el equipo con Seguridad', 'Confirma la identificación y la referencia vigente con el responsable autorizado antes de intervenir.'],
        ['Usar las ubicaciones de Línea 3 porque aparecen en la tabla', 'La diferencia de línea deja sin confirmar que esos puntos correspondan a tu equipo.'],
        ['Suponer que el encabezado corrige todas las ubicaciones', 'El encabezado identifica el alcance general. Aún debes aclarar la diferencia con Seguridad.']
      ]],
      ['Quién verifica la energía', 'Estás coordinando un trabajo y necesitas verificar el aislamiento eléctrico. ¿A quién recurres?', 1, [
        ['A cualquier integrante disponible', 'La presencia en el equipo de trabajo no acredita autorización para verificar energía eléctrica.'],
        ['Al electricista autorizado que corresponda a la intervención', 'La cartilla asigna responsabilidades según la fuente. Confirma a quién corresponde la comprobación.'],
        ['Al primer operador que llegue al área', 'Un operador puede aportar información del equipo. La verificación eléctrica corresponde al personal autorizado.']
      ]]
    ],
    exam: ['¿Qué haces si la ubicación de un punto y la línea del equipo no coinciden?', 'Detienes la preparación y validas la cartilla con Seguridad', 'Usas el punto más cercano', 'Continúas si la máquina está detenida']
  },
  {
    id: 26,
    rows: '11–36',
    title: 'Aislar y comprobar energía cero',
    objective: 'Distingue la parada, el aislamiento y la comprobación antes de intervenir.',
    picture: {
      code,
      file: 'Lavadora/L6/recursos/lototo-cartilla-dispositivo.png',
      description: 'Ejemplo de dispositivo de bloqueo y etiqueta de la cartilla LOTOTO-COD13.'
    },
    points: [
      'Sigue la secuencia acordada con el personal autorizado. Detener la lavadora, aislar las fuentes, aplicar el bloqueo y verificar la ausencia de energía cumplen funciones distintas.',
      'Revisa si puede quedar energía almacenada y quién debe controlarla. Confirma que se hizo la comprobación aplicable a cada fuente antes de dar inicio al trabajo.'
    ],
    scenarios: [
      ['Verificación pendiente', 'La máquina está parada y el equipo informa que el bloqueo está colocado, pero aún no se verificó la ausencia de energía. ¿Qué decides?', 2, [
        ['Comenzar por las partes que están quietas', 'Que una parte esté quieta no confirma la ausencia de energía.'],
        ['Usar la presencia del candado como evidencia suficiente', 'El candado protege el aislamiento. La ausencia de energía se comprueba por separado.'],
        ['Esperar a que el personal autorizado confirme la verificación', 'Inicia la intervención solo después de confirmar la condición de energía cero aplicable.']
      ]],
      ['Energía residual', 'Después de aislar las fuentes, alguien advierte que podría quedar presión. ¿Cuál es el paso seguro?', 0, [
        ['Mantener la intervención detenida y pedir que el responsable verifique y controle la energía residual', 'El aislamiento limita el nuevo suministro. La energía almacenada puede requerir un control adicional y su comprobación.'],
        ['Dar por hecho que la presión desapareció con la parada', 'La parada no demuestra que la presión haya desaparecido.'],
        ['Iniciar con el equipo de protección puesto', 'Los EPP forman parte de la preparación. La comprobación de energía cero sigue pendiente.']
      ]]
    ],
    exam: ['¿Qué condición debe confirmar el personal autorizado antes de iniciar?', 'Que se verificó la ausencia de energía aplicable a la tarea', 'Que la máquina se ve detenida', 'Que la orden fue impresa']
  },
  {
    id: 27,
    rows: '46–82',
    title: 'Elegir entre SAM y LOTOTO según la tarea',
    objective: 'Usa la matriz para identificar el procedimiento que corresponde.',
    points: [
      'Busca la tarea exacta en la matriz. Para limpiar cedazos o abrir tanques, valida el LOTOTO aplicable.',
      'Para un desatoro en el introductor o en la descarga, consulta la OPL de SAM correspondiente. Si la tarea cambia, revisa otra vez el control aplicable.'
    ],
    scenarios: [
      ['Limpieza de cedazos', 'Necesitas limpiar los cedazos. ¿Qué referencia te permite preparar el control de energías?', 1, [
        ['La OPL de SAM para desatorar una botella', 'La OPL de desatoro corresponde a otra intervención.'],
        ['El LOTOTO aplicable a la limpieza de cedazos', 'La matriz marca esta actividad como LOTOTO. Valida el alcance y la cartilla con el responsable.'],
        ['El formato de registro de producción', 'El registro de producción no define el control de energías de esta tarea.']
      ]],
      ['Desatoro de botella', 'Se atascó una botella en el introductor. ¿Qué documento consultas para esa tarea?', 2, [
        ['La orden de limpieza de tanques', 'Esa orden corresponde a otra actividad y otro alcance.'],
        ['El registro de paros del turno', 'Ese registro describe el paro. Las instrucciones están en la OPL de la tarea.'],
        ['La OPL de SAM aplicable al desatoro', 'Confirma que corresponde a ese equipo y a esa actividad antes de intervenir.']
      ]]
    ],
    exam: ['Te asignan un desatoro de botella en el introductor. ¿Qué documento consultas?', 'La OPL de SAM aplicable', 'El registro de producción', 'La tabla de temperaturas']
  },
  {
    id: 28,
    rows: '37–45 y 83–84',
    title: 'Coordinar el bloqueo grupal y el cierre',
    objective: 'Confirma quién protege a cada participante y cuándo corresponde cerrar el bloqueo.',
    points: [
      'El líder coordina el bloqueo grupal y cada participante utiliza su candado personal conforme al procedimiento.',
      'Antes de retirar el bloqueo, confirma con el líder que todos terminaron. Revisa que el área esté despejada y que las protecciones del equipo estén listas para la restitución autorizada.'
    ],
    scenarios: [
      ['Ingreso al trabajo grupal', 'Tu compañero ya colocó su candado personal en la caja de bloqueo. Ahora vas a intervenir tú. ¿Qué haces?', 0, [
        ['Coordinar con el líder y colocar mi propio candado personal según el procedimiento', 'Cada participante usa su candado personal. El líder coordina el bloqueo del grupo.'],
        ['Comenzar porque mi compañero ya colocó el suyo', 'El candado de tu compañero corresponde a él. Coordina tu ingreso y tu protección personal.'],
        ['Pedir que otro integrante firme por mí', 'Una firma no sustituye la participación y el candado personal previstos para el bloqueo grupal.']
      ]],
      ['Cierre con personal en el área', 'Terminaste tu parte, pero otra persona sigue trabajando dentro del área. ¿Qué corresponde?', 1, [
        ['Dar por cerrado el bloqueo porque terminé mi trabajo', 'Tu trabajo terminado no confirma el cierre de la intervención grupal.'],
        ['Avisar al líder y mantener el bloqueo grupal hasta confirmar el cierre', 'Antes del retiro se confirma que todos terminaron y se inspeccionan el equipo y el área.'],
        ['Pedir que alguien retire los candados mientras el equipo sigue trabajando', 'Cada participante responde por su candado personal. La coordinación del cierre corresponde al líder.']
      ]]
    ],
    exam: ['¿Qué se confirma antes de autorizar el retiro del bloqueo?', 'Que todos terminaron y se revisaron el equipo y el área', 'Que terminó la tarea de una sola persona', 'Que se programó el siguiente turno']
  }
];

module.exports = processes.map(({ id, rows, title, objective, points, picture, scenarios, exam }) => ({
  id, code, title, picture, study: objective,
  reference: 'Excel · LOTOTO-COD13 · filas ' + rows,
  activity: {
    objective, points,
    scenarios: scenarios.map(([title, prompt, correct, choices]) => ({ title, prompt, correct, choices }))
  },
  prompt: exam[0],
  options: exam.slice(1)
}));
