const source = {
  code: 'GYE-ENV-LOT-009',
  title: 'SAM y LOTOTO de la lavadora de botellas · Línea 1',
  filename: 'GYE-ENV-LOT-009.pdf',
  machine: 'Lavadora de botellas',
  category: 'Seguridad',
  embeddedSafety: true,
  origin: 'Guayaquil',
  revision: '005',
  objective: 'Preparar la intervención y elegir los controles de seguridad aplicables al equipo y a la tarea.',
  lines: [1],
  pages: 4
};

const topics = [
  {
    id: 9, page: 1, title: 'Preparar la intervención con DPA',
    objective: 'Identifica los riesgos antes de intervenir la lavadora.',
    points: [
      'Aplica DPA: detente, piensa y actúa. Detente antes de iniciar y revisa qué puede causar daño durante la tarea.',
      'Consulta la ficha vigente de la lavadora de Línea 1. Comparte los riesgos y los controles con cada empleado o contratista que vaya a intervenir.'
    ],
    scenarios: [
      ['Cambio de tarea', 'Te asignaron una inspección visual, pero ahora necesitas intervenir un componente. ¿Qué haces?', 1, [
        ['Comenzar porque sigo en la misma lavadora', 'Cambió el alcance de la tarea. Revisa los riesgos y controles que corresponden a la intervención.'],
        ['Detenerme, revisar los riesgos y confirmar los controles de la nueva tarea', 'Aplicar DPA ayuda a identificar qué cambió antes de intervenir.'],
        ['Revisar los riesgos cuando termine', 'La revisión permite elegir los controles antes de quedar expuesto.']
      ]],
      ['Equipo identificado', 'Encuentras una ficha LOTOTO para una lavadora similar en otra línea. ¿Qué ficha utilizas?', 0, [
        ['La ficha vigente de la lavadora de Línea 1 que se va a intervenir', 'La ficha del equipo confirma las especificaciones que corresponden a esa máquina.'],
        ['La de la otra línea, porque las dos son lavadoras', 'Dos equipos similares pueden tener controles y puntos de aislamiento distintos.'],
        ['La que se revisó en el turno anterior, sin comprobar su vigencia', 'Comprueba la vigencia y que la ficha identifica el equipo correcto.']
      ]]
    ],
    exam: ['¿Para qué aplicas DPA antes de intervenir?', 'Para identificar y evaluar los riesgos de la tarea', 'Para archivar la orden de trabajo', 'Para elegir una ficha de otro equipo']
  },
  {
    id: 10, page: 2, title: 'Elegir los EPP según el riesgo',
    objective: 'Comprueba que la protección corresponde a la exposición prevista.',
    points: [
      'Identifica la exposición antes de elegir el equipo de protección. La protección para sustancias peligrosas requiere revisar el EPP químico aplicable a la tarea.',
      'Si el trabajo implica riesgo eléctrico, confirma la protección contra arco eléctrico con el personal autorizado y el procedimiento vigente.'
    ],
    scenarios: [
      ['Cambio de exposición', 'Preparaste guantes anticorte para una tarea mecánica y descubres que también habrá exposición a una sustancia peligrosa. ¿Qué haces?', 1, [
        ['Usar los guantes que ya preparé para toda la tarea', 'El guante anticorte cumple una función distinta de la protección química.'],
        ['Revisar la exposición y confirmar el EPP químico exigido', 'Selecciona la protección que corresponde a la sustancia y a las condiciones de la tarea.'],
        ['Elegir los guantes por el grosor', 'El grosor por sí solo no confirma la protección frente a la sustancia.']
      ]],
      ['Riesgo de arco eléctrico', 'Surge una intervención con riesgo de arco eléctrico. ¿Cómo confirmas la protección requerida?', 2, [
        ['Elijo la misma protección que para una tarea mecánica', 'El arco eléctrico requiere revisar controles y protección específicos.'],
        ['Elijo una prenda por su aspecto', 'La apariencia no confirma que la protección sea adecuada para el riesgo.'],
        ['Compruebo el requisito vigente con el personal autorizado', 'La protección responde al riesgo identificado y al procedimiento aplicable.']
      ]]
    ],
    exam: ['¿Qué guía la selección del EPP en una intervención?', 'La exposición prevista y los requisitos vigentes de la tarea', 'El color del guante', 'El material disponible más cerca']
  },
  {
    id: 11, page: 3, title: 'Consultar SAM o LOTOTO y actuar ante fallas',
    objective: 'Elige la referencia aplicable y responde a una falla del dispositivo de bloqueo.',
    points: [
      'Consulta el árbol de decisión SAM y LOTOTO y la referencia de la lavadora. Valida el procedimiento que corresponde a la tarea con el responsable autorizado.',
      'Si el dispositivo de bloqueo está en mal estado, detén la preparación, reporta de inmediato al área responsable y solicita el cambio antes de continuar.'
    ],
    scenarios: [
      ['Elección del control', 'Tu equipo duda si usar SAM o LOTOTO para una intervención. ¿Cómo lo resuelves?', 0, [
        ['Consultar el árbol de decisión y confirmar el control aplicable a la lavadora y la tarea', 'El árbol y las referencias del equipo orientan la elección. Valida el alcance antes de intervenir.'],
        ['Elegir según cuánto dura la tarea', 'La duración por sí sola no determina qué control corresponde.'],
        ['Usar lo que se aplicó a otra máquina', 'Primero verifica el procedimiento específico del equipo y de la actividad.']
      ]],
      ['Dispositivo dañado', 'Al preparar el trabajo encuentras un dispositivo de bloqueo que no funciona. ¿Qué haces?', 1, [
        ['Usarlo durante una sola intervención', 'El dispositivo debe estar en buen estado para aplicar el control.'],
        ['Reportarlo de inmediato, solicitar el cambio y detener la preparación', 'Reanuda la preparación cuando el personal responsable confirme un dispositivo adecuado.'],
        ['Registrar la falla y seguir sin esperar el cambio', 'Registrar la falla no restablece el dispositivo ni permite continuar con el bloqueo.']
      ]]
    ],
    exam: ['¿Qué haces si el dispositivo de bloqueo está dañado?', 'Reportas de inmediato y solicitas el cambio', 'Lo utilizas solo si la tarea es corta', 'Esperas para informar al siguiente turno']
  }
];

const lessons = topics.map(({ id, page, title, objective, points, scenarios, exam }) => ({
  id, code: source.code, page, title, study: objective,
  activity: { objective, points, scenarios: scenarios.map(([title, prompt, correct, choices]) => ({ title, prompt, correct, choices })) },
  prompt: exam[0], options: exam.slice(1)
}));

module.exports = { source, lessons };
