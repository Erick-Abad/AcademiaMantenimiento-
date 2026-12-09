const source = {
  code: 'BOY-500581',
  title: 'LOTOTO de pasteurizadora · Línea 1',
  filename: 'BOY-500581.pdf',
  machine: 'Barry Wehmiller',
  category: 'Seguridad',
  embeddedSafety: true,
  origin: 'Cervecería de Boyacá',
  revision: 'AV4',
  objective: 'Comprender los controles de aislamiento y verificación de energías peligrosas antes de intervenir.',
  lines: [1],
  pages: 20
};

const chapters = [
  {
    id: 8, page: 2, title: 'Identificar energías y preparar el aislamiento',
    objective: 'Distingue las fuentes de energía y a quién se debe informar.',
    points: [
      'Identifica las fuentes que pueden afectar tu tarea. En el caso de Boyacá, distingue electricidad, vapor, aire, agua y el agua recuperada del enjuagador.',
      'Confirma el equipo y la planta. Si trabajas en Guayaquil, valida la cartilla vigente de esa instalación con el responsable autorizado.',
      'Informa al responsable del equipo, al personal involucrado y a quienes puedan transitar por la zona.'
    ],
    scenarios: [
      ['Selección de la cartilla', 'La pasteurizadora de Guayaquil es del mismo fabricante que la de Boyacá. ¿Qué referencia utilizas para preparar tu intervención?', 2, [
        ['La de Boyacá porque es del mismo fabricante', 'El fabricante por sí solo no identifica los puntos ni los controles de tu instalación.'],
        ['La que usó el turno anterior, sin verificar la máquina', 'Comprueba que la ficha está vigente y corresponde al equipo de tu tarea.'],
        ['La cartilla vigente de la pasteurizadora de Guayaquil', 'Confirma con el responsable autorizado la identificación del equipo y la ficha aplicable.']
      ]],
      ['Personas que debes informar', 'El responsable ya conoce el trabajo, pero hay operadores y contratistas que pueden pasar por la zona. ¿Cómo sigues?', 0, [
        ['Informo a los involucrados y coordino el tránsito por la zona', 'Incluye a quienes trabajan en el equipo y a quienes podrían quedar expuestos en el área.'],
        ['Comienzo porque ya le avisé al responsable', 'El aviso debe llegar a las otras personas que puedan verse afectadas.'],
        ['Aviso al final del trabajo', 'Coordina el acceso y los avisos antes de intervenir.']
      ]]
    ],
    exam: ['En el caso de Boyacá, ¿qué suministro de agua identificas por separado del agua principal?', 'El agua recuperada del enjuagador', 'El vapor', 'El aire']
  },
  {
    id: 9, page: 8, title: 'Aislar, bloquear y controlar energía residual',
    objective: 'Reconoce las diferencias entre detener, aislar y asegurar el bloqueo.',
    points: [
      'Distingue la parada del aislamiento. Detener la máquina interrumpe el movimiento. Aislar significa separar las fuentes de energía identificadas para la tarea.',
      'Confirma el aislamiento antes de asegurar el bloqueo. Si el trabajo es grupal, coordina tu participación y utiliza tu candado personal según la cartilla.',
      'Si puede quedar energía almacenada, mantén la intervención detenida hasta que el responsable autorizado confirme cómo controlarla y verificarla.'
    ],
    scenarios: [
      ['Equipo detenido', 'La pasteurizadora está parada y los candados están listos. ¿Qué confirmas antes de asegurar el bloqueo?', 1, [
        ['Que el paro de emergencia esté presionado', 'El paro detiene el equipo. Falta verificar el aislamiento de las fuentes de la intervención.'],
        ['Que el personal autorizado aisló las fuentes identificadas para la tarea', 'El dispositivo de bloqueo asegura el aislamiento ya aplicado.'],
        ['Que los candados estén disponibles', 'La disponibilidad de candados forma parte de la preparación. Verifica también las fuentes aisladas.']
      ]],
      ['Energía almacenada', 'Después de aislar las fuentes, el equipo todavía podría conservar energía. ¿Qué haces?', 0, [
        ['Mantengo el trabajo detenido y solicito la verificación al responsable autorizado', 'Confirma el control de la energía residual y su comprobación antes de intervenir.'],
        ['Empiezo porque las fuentes ya están aisladas', 'El equipo todavía podría retener energía después del aislamiento.'],
        ['Me guío por el ruido de la máquina', 'La ausencia de ruido no verifica la condición de energía cero.']
      ]]
    ],
    exam: ['¿Qué asegura cada persona que interviene en un bloqueo grupal?', 'Su candado personal en la caja de bloqueo correspondiente', 'Una nota en el registro de producción', 'El candado de otra persona en la caja']
  },
  {
    id: 10, page: 15, title: 'Verificar energía cero y cerrar la intervención',
    objective: 'Identifica el requisito de inicio seguro y las comprobaciones previas a la restitución.',
    points: [
      'Antes de intervenir, confirma con el personal autorizado que el LOTOTO es efectivo. Verifica que los controles queden en apagado después de la comprobación.',
      'Si el bloqueo se interrumpió, coordina su reaplicación y verifica de nuevo la condición segura antes de retomar la tarea.',
      'Antes de la restitución autorizada, confirma que todos terminaron. Revisa el equipo y el área, comprueba que las protecciones estén en su lugar e informa al personal afectado.'
    ],
    scenarios: [
      ['Reinicio del trabajo', 'Se interrumpió el LOTOTO y todavía queda trabajo pendiente. ¿Qué haces antes de retomar?', 2, [
        ['Continuar con la verificación original', 'Al interrumpir el aislamiento cambió la condición que se había verificado.'],
        ['Pedirle a otra persona que entre primero', 'Antes de cualquier ingreso, confirma que se reaplicó y verificó el bloqueo.'],
        ['Coordinar la reaplicación y verificar el LOTOTO de nuevo', 'Confirma con el personal autorizado que la condición segura se restableció.']
      ]],
      ['Cierre con una protección pendiente', 'Todo el personal terminó, pero falta reinstalar una protección del equipo. ¿Qué haces?', 1, [
        ['Autorizar el reinicio porque ya no hay personal dentro', 'La revisión del cierre incluye el estado de las protecciones.'],
        ['Mantener el cierre pendiente y coordinar la reinstalación', 'Revisa el equipo y el área e informa al personal antes de la restitución autorizada.'],
        ['Dejar la protección para el siguiente turno', 'La protección debe estar en su lugar antes de dar por listo el equipo.']
      ]]
    ],
    exam: ['¿Qué debe confirmar el personal autorizado antes de iniciar la intervención?', 'Que el LOTOTO sea efectivo y se haya verificado energía cero', 'Que los candados estén a la vista, aunque falte la verificación', 'Que la máquina no produzca ruido']
  }
];

const lessons = chapters.map(({ id, page, title, objective, points, scenarios, exam }) => ({
  id, code: source.code, page, title, study: objective,
  activity: { objective, points, scenarios: scenarios.map(([title, prompt, correct, choices]) => ({ title, prompt, correct, choices })) },
  prompt: exam[0], options: exam.slice(1)
}));

module.exports = { source, lessons };
