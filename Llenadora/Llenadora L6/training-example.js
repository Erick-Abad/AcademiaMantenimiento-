// Este conjunto se genera en memoria y nunca usa el almacén de asignaciones.
function trainingExample(courses, { summary, courseView, questionsFor }) {
  const now = Date.now();
  const at = (daysAgo, minutesAgo = 0) => new Date(now - daysAgo * 86400000 - minutesAgo * 60000).toISOString();

  function attempt(id, questions, correctCount, passingScore, daysAgo) {
    const answers = questions.map((question, index) => ({
      id: question.id, title: question.title, prompt: question.prompt, code: question.code, page: question.page,
      correct: index < correctCount, selected: question.options[index < correctCount ? 0 : 1], expected: question.options[0]
    }));
    const score = Math.round(correctCount * 100 / answers.length);
    return {
      id, startedAt: at(daysAgo, 12), finishedAt: at(daysAgo, 4),
      correct: correctCount, score, passed: score >= passingScore, answers
    };
  }

  const profiles = ['operario', 'colaborador', 'contratista'];
  const otherStates = ['en-curso', 'sin-aprobar', 'pendiente', 'sin-ingresar'];
  const records = courses.flatMap((course, courseIndex) => {
    const states = ['aprobado', otherStates[courseIndex % 4], otherStates[(courseIndex + 2) % 4]];
    return states.map((state, index) => {
      const sequence = courseIndex * states.length + index + 1;
      const identifier = String(sequence).padStart(2, '0');
      const type = profiles[sequence % profiles.length];
      const allLessons = course.lessons.map(lesson => lesson.id);
      const completed = state === 'sin-ingresar' ? [] : state === 'en-curso' ? allLessons.slice(0, Math.ceil(allLessons.length / 2)) : allLessons;
      const day = courseIndex % 7;
      const id = 'ejemplo-' + identifier;
      const passedCount = Math.max(Math.ceil(course.lessons.length * course.passingScore / 100), course.lessons.length - (courseIndex % 3 + 1));
      const attempts = state === 'aprobado' || state === 'sin-aprobar' ? [
        attempt(id + '-final', course.lessons, state === 'aprobado' ? passedCount : Math.floor(course.lessons.length / 2), course.passingScore, day)
      ] : [];
      const moduleExams = Object.fromEntries(course.documents.flatMap(({ code }) => {
        const lessons = course.lessons.filter(lesson => lesson.code === code);
        if (!lessons.length || !lessons.every(lesson => completed.includes(lesson.id))) return [];
        const questions = questionsFor(course, code, lessons);
        const correct = questions.length - (sequence % 2 && questions.length > 4 ? 1 : 0);
        return [[code, { attempts: [attempt(id + '-' + code, questions, correct, course.passingScore, day + 1)] }]];
      }));
      return {
        id, type, shart: type === 'operario' ? 'CN-EJ-' + identifier : '', identityTail: '92' + identifier,
        name: 'Participante de ejemplo ' + identifier, course: course.id,
        createdAt: at(9 + index), openedAt: state === 'sin-ingresar' ? null : at(8),
        completed, attempts, moduleExams
      };
    });
  });
  const student = records.find(item => item.course === 'herramientas-amoladora' && item.attempts.some(result => result.passed));
  return {
    assignments: records.map(summary),
    history: [
      { scope: 'Llenadora L6', name: 'Participante de ejemplo L6', identifier: 'CN-EJ-L6', title: 'Operación de la llenadora', score: 90, date: at(1), seconds: 490, answers: [] },
      { scope: 'Llenadora L7', name: 'Participante de ejemplo L7', identifier: 'CN-EJ-L7', title: 'Seguridad y operación', score: 80, date: at(3), seconds: 540, answers: [] }
    ],
    accounts: [
      { name: 'Coordinación de capacitación · Ejemplo', active: true },
      { name: 'Administración de turno · Ejemplo', active: false }
    ],
    student: { courseId: student.course, course: courseView(student), result: student.attempts[0] }
  };
}

module.exports = { trainingExample };
