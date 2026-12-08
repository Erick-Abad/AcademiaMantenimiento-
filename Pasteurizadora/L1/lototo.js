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
      'La cartilla de Boyacá identifica energía eléctrica, vapor, aire y agua. Registra por separado el agua recuperada del enjuagador.',
      'Confirma el equipo, la planta y la cartilla vigente. Los puntos de bloqueo de esta referencia corresponden a Boyacá.',
      'Informa al responsable del equipo, al personal involucrado y a quienes puedan transitar por la zona.'
    ],
    practice: ['Tu equipo tiene el mismo fabricante, pero está en otra planta. ¿Qué cartilla corresponde revisar?', 'La cartilla vigente de la planta y del equipo que se va a intervenir', 'La cartilla de Boyacá, por ser el mismo fabricante', 'La última cartilla que se usó en cualquier línea'],
    feedback: 'La identificación de la máquina y de su planta permite seleccionar la cartilla aplicable.',
    exam: ['¿Qué fuentes distingue la cartilla al identificar las energías de la pasteurizadora de Boyacá?', 'Electricidad, vapor, aire, agua y agua recuperada', 'Solo electricidad y vapor', 'Solo aire y agua']
  },
  {
    id: 9, page: 8, title: 'Aislar, bloquear y controlar energía residual',
    objective: 'Reconoce las diferencias entre detener, aislar y asegurar el bloqueo.',
    points: [
      'La parada normal deja el equipo detenido. El aislamiento separa las fuentes de energía identificadas para el trabajo.',
      'Después del aislamiento se aplican los dispositivos y etiquetas. Cada persona que interviene asegura su propio candado, según el esquema individual o grupal aplicable.',
      'El equipo puede conservar energía residual. El personal autorizado debe controlarla según la cartilla y la tarea.'
    ],
    practice: ['El equipo está parado y los candados están listos. ¿Qué debe comprobarse antes de colocarlos?', 'Que las fuentes correspondientes estén aisladas', 'Que el paro de emergencia esté presionado', 'Que el tablero esté apagado, aunque las demás fuentes sigan conectadas'],
    feedback: 'Los dispositivos de bloqueo aseguran el aislamiento ya aplicado. La parada por sí sola no separa las fuentes.',
    exam: ['¿Qué asegura cada persona que interviene en un bloqueo grupal?', 'Su candado personal en la caja de bloqueo correspondiente', 'Una nota en el registro de producción', 'El candado de otra persona en la caja']
  },
  {
    id: 10, page: 15, title: 'Verificar energía cero y cerrar la intervención',
    objective: 'Identifica el requisito de inicio seguro y las comprobaciones previas a la restitución.',
    points: [
      'Antes de intervenir, el personal autorizado comprueba que el LOTOTO sea efectivo y devuelve los controles a apagado después de verificar.',
      'Si se interrumpe el LOTOTO y la tarea continuará, se debe volver a aplicar y verificar el bloqueo antes de retomar el trabajo.',
      'Al cierre se confirma que terminó la intervención, se revisan el equipo y el área, se restituyen las protecciones y se informa al personal afectado.'
    ],
    practice: ['Se interrumpió el LOTOTO y todavía queda trabajo pendiente. ¿Qué corresponde antes de retomarlo?', 'Volver a aplicar y verificar el LOTOTO según la cartilla vigente', 'Continuar porque ya se había verificado al inicio', 'Esperar a que otra persona entre sin repetir la verificación'],
    feedback: 'Una verificación anterior pierde validez si se modifica el aislamiento durante la intervención.',
    exam: ['¿Qué debe confirmar el personal autorizado antes de iniciar la intervención?', 'Que el LOTOTO sea efectivo y se haya verificado energía cero', 'Que los candados estén a la vista, aunque falte la verificación', 'Que la máquina no produzca ruido']
  }
];

const lessons = chapters.map(({ id, page, title, objective, points, practice, feedback, exam }) => ({
  id, code: source.code, page, title, study: objective,
  activity: { objective, points, prompt: practice[0], options: practice.slice(1), feedback },
  prompt: exam[0], options: exam.slice(1)
}));

module.exports = { source, lessons };
