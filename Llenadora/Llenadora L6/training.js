const path = require('node:path');
const { createHash, randomBytes, randomInt, randomUUID, scrypt, timingSafeEqual } = require('node:crypto');
const { promisify } = require('node:util');
const { createJsonStore } = require('./learning');
const { trainingExample } = require('./training-example');
const supplementalBanks = require('./preguntas-cursos');
const appliedBanks = require('./preguntas-aplicadas');
const { shared: llenadoraContent, compactSafety } = require('./contenido-ensenanza');
const { safetyPlans, safetyQuestions } = require('./seguridad-cursos');
const l6Manuals = require('./content/catalog');
const l7Manuals = l6Manuals.forSources(require('../Llenadora L7/content/sources'));
const toolCourses = [
  ...require('../../Herramientas/Taladro/curso'),
  ...require('../../Herramientas/Electricas/curso'),
  ...require('../../Herramientas/Amoladora/curso'),
  ...require('../../Herramientas/Fresadora/curso'),
  ...require('../../Herramientas/Soldadura/curso')
].map(course => {
  const units = new Map(course.documents.map((document, index) => [document.code, course.id + '-unidad-' + (index + 1)]));
  return {
    ...course,
    documents: course.documents.map(({ code, title, machine, category, objective }) => ({
      code: units.get(code), title, machine, category, objective, lines: [], pages: 0
    })),
    lessons: course.lessons.map(({ code, ...lesson }) => ({ ...lesson, code: units.get(code), picture: null }))
  };
});
const courses = [
  ...require('../../Lavadora/L6/curso'),
  ...require('../../Lavadora/L1/curso'),
  ...require('../../Pasteurizadora/L1/curso'),
  ...toolCourses,
  createLlenadoraCourse('llenadora-l6', 'Llenadora L6', 'Llenadora/Llenadora L6', '/llenadora/l6/', l6Manuals),
  createLlenadoraCourse('llenadora-l7', 'Llenadora L7', 'Llenadora/Llenadora L7', '/llenadora/l7/', l7Manuals)
];
const libraryRoutes = new Map([
  ...courses.flatMap(course => [course.libraryPath, ...(course.aliases ?? [])].map(route => [route, [course]])),
  ['/herramientas/', toolCourses]
]);

const derive = promisify(scrypt);
const digest = input => createHash('sha256').update(input).digest('hex');
const cookieName = 'pte_training';
const sessionSeconds = 12 * 60 * 60;
const courseBankSize = 30;
const courseExamSize = 8;
const examSafetyCount = 4;
const minimumSafetyCorrect = 3;
const minimumSafetyBank = 10;
const minimumProcedureBank = 8;
const courseBankVersion = 6;
const profiles = new Set(['colaborador', 'contratista']);
const courseById = new Map(courses.map(course => [course.id, course]));
const fresh = () => ({ assignments: [] });
const dummyIdentitySalt = randomBytes(16).toString('hex');
const sourceCode = /\b(?:[A-Z]{2,5}(?:\s*-\s*[A-Z]{2,5}){0,4}\s*-\s*\d+[A-Z0-9]*|(?:LOT|SWI|SOP|ATO)\s*[-–]\s*\d+)\b/gi;
const foreignSource = /\b(?:Boyac[aá]|M[eé]xico|Bucaramanga|Barranquilla|Tuxtepec|Torre[oó]n|Dante Robino|Cebadas y Maltas|Colombia|Argentina)\b/i;
const documentRecall = /\b(?:c[oó]digo (?:del|de la) (?:documento|ficha|cartilla|procedimiento)|qu[eé] documento se cita|qu[eé] revisi[oó]n (?:figura|aparece)|qu[eé] p[aá]gina)\b/i;
const cleanText = value => typeof value === 'string'
  ? value.replace(sourceCode, '').replace(/\s{2,}/g, ' ').trim() : value;

function historicalText(value) {
  if (typeof value !== 'string') return value;
  if (foreignSource.test(value)) return 'Contenido retirado de la academia';
  return cleanText(value) || 'Referencia reservada';
}

function cleanAttempt(attempt) {
  return { ...attempt, answers: (attempt.answers || []).map(({ code, page, reference, id, ...answer }) => ({
    ...answer, title: historicalText(answer.title), prompt: historicalText(answer.prompt),
    selected: historicalText(answer.selected), expected: historicalText(answer.expected)
  })) };
}

function unitCode(course, code) {
  return course.id + '-unidad-' + (course.documents.findIndex(item => item.code === code) + 1);
}
const catalog = courses.map(({ id, title, scope, lessons, documents }) => ({
  id, title, scope, lessons: lessons.length, documents: documents.length
}));
const teaching = courses.map(course => ({
  id: course.id, title: course.title, scope: course.scope, sourceLine: course.sourceLine,
  sourceContext: course.sourceContext, libraryPath: course.libraryPath, passingScore: course.passingScore,
  documents: course.documents.map(({ code, title, filename, pages, url }) => ({
    code, title, filename, pages,
    pdfHref: filename
      ? '/capacitacion/documentos/' + encodeURIComponent(code) + '.pdf?curso=' + encodeURIComponent(course.id)
      : url
  })),
  lessons: course.lessons.map(({ id, code, page, reference, title, study, prompt, options }) => ({
    id, code, page, reference, title, study, prompt, answer: options?.[0]
  })),
  safety: courseSafety(course),
  questionBank: questionsForCourse(course).map(({ prompt, options, code, page, reference, safety, lessonId }) => ({
    prompt, answer: options[0], code, page, reference, safety,
    title: cleanText(course.lessons.find(lesson => lesson.id === lessonId)?.title)
  }))
}));
const date = () => new Date().toISOString();

function createLlenadoraCourse(id, scope, directory, libraryPath, manuals) {
  let nextLessonId = 1;
  const moduleQuestionBanks = {};
  const documents = manuals.map(manual => {
    const filename = manual.pdf ? decodeURIComponent(path.basename(manual.pdf)) : '';
    moduleQuestionBanks[manual.code] = manual.questions;
    const { code, title, url, lines, machine, category, revision, objective } = manual;
    return { code, title, filename, pages: manual.pages.length, url, lines, machine, category, revision, objective };
  });
  const lessons = manuals.flatMap(manual => manual.chapters.map((chapter, chapterIndex) => {
    const pageNumber = chapter.pages[0] || chapterIndex + 1;
    const page = manual.pages.find(item => item.number === pageNumber) || manual.pages[0];
    const imagePage = [page, ...manual.pages].find(item => item.thumbnails?.length || item.figures?.length);
    const image = imagePage?.thumbnails?.[0] || imagePage?.figures?.[0];
    const content = (id === 'llenadora-l7' ? compactSafety[manual.code] : null) ?? llenadoraContent[manual.code];
    const point = content?.[chapterIndex];
    if (!point) throw new Error('Falta material de estudio para ' + manual.code + ', capítulo ' + (chapterIndex + 1));
    const practice = manual.questions.find(question => question.chapter === chapterIndex + 1 &&
      point.toLocaleLowerCase('es').includes(question.options[0].toLocaleLowerCase('es')) &&
      !/revisi[oó]n|hist[oó]rico|p[aá]gina|c[oó]digo/i.test(question.prompt));
    const activity = {
      objective: chapter.title,
      points: [point],
      ...(practice && { prompt: practice.prompt, options: practice.options, feedback: point })
    };
    return {
      id: nextLessonId++, code: manual.code, page: pageNumber, title: chapter.title,
      study: point, prompt: activity.prompt, options: activity.options,
      activity, picture: image ? {
        href: '/capacitacion/recursos/' + id + '/' + (nextLessonId - 1) + '.jpg',
        file: path.join(directory, image), code: manual.code, page: imagePage.number,
        description: imagePage.topic || chapter.title
      } : null
    };
  }));
  return {
    id, directory, libraryPath, scope, libraryTitle: scope, title: scope,
    sourceLine: '', description: 'Biblioteca de procedimientos y capacitaciones de ' + scope + '.',
    notice: 'Confirma el equipo, la línea y los controles vigentes con Seguridad antes de aplicar lo aprendido.',
    passingScore: 70, moduleQuestionBanks, documents, lessons
  };
}

function fail(statusCode, message) {
  throw Object.assign(new Error(message), { statusCode });
}

function newCode(state) {
  let code;
  do {
    code = randomBytes(8).toString('hex').toUpperCase().match(/.{4}/g).join('-');
  } while (state.assignments.some(assignment => assignment.codeHash === codeHash(code)));
  return code;
}

function codeHash(code) {
  return digest(code.replaceAll('-', '').toUpperCase());
}

function validIdentity(value) {
  return typeof value === 'string' && /^\d{6,20}$/.test(value.trim());
}

function sessionCookie(response, token = '', duration = 0) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  response.setHeader('Set-Cookie', cookieName + '=' + token + '; Path=/; HttpOnly; SameSite=Strict; Max-Age=' + duration + secure);
}

function sessionAssignment(request, state) {
  const token = (request.headers.cookie || '').match(/(?:^|;\s*)pte_training=([a-f0-9]{64})(?:;|$)/)?.[1];
  if (!token) return null;
  const hash = digest(token);
  return state.assignments.find(item => item.session?.hash === hash && item.session.expires > Date.now()) || null;
}

function mustHaveAssignment(request, state) {
  const assignment = sessionAssignment(request, state);
  if (!assignment) fail(401, 'Ingresa tu código y cédula para acceder a la capacitación.');
  return assignment;
}

function questionsFor(course, code, lessons = course.lessons.filter(lesson => lesson.code === code)) {
  const bank = course.moduleQuestionBanks?.[code];
  if (bank) return bank.map(({ prompt, options, page, chapter }, index) => {
    const lesson = lessons[chapter - 1] ?? lessons.find(item => item.page === page) ?? lessons[0];
    return { ...lesson, id: code + '-' + (index + 1), lessonId: lesson.id, page, prompt, options };
  });
  const extra = course.moduleQuestions?.[code] || [];
  const pagedLessons = lessons.filter(lesson => !lesson.reference);
  return lessons.concat(extra.map(([prompt, ...options], index) => ({
    ...pagedLessons[index % pagedLessons.length], id: code + '-' + (index + 1), prompt, options
  })));
}

function questionKey(question) {
  return question.prompt.normalize('NFC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('es');
}

function courseSafety(course) {
  const { first, checks } = safetyPlans[course.id];
  const modules = Object.fromEntries(course.documents.map(({ code }) => [
    code, course.lessons.filter(lesson => lesson.code === code && checks.includes(lesson.id)).map(lesson => lesson.id)
  ]));
  const withoutSpecificSafety = course.documents.filter(({ code }) =>
    !modules[code].length && !course.lessons.some(lesson => lesson.code === code && first.includes(lesson.id))
  ).map(({ code }) => code);
  return { first, modules, withoutSpecificSafety };
}

function lessonRequirements(safety, lesson) {
  if (safety.first.includes(lesson.id)) return [];
  const checks = safety.modules[lesson.code] || [];
  return checks.includes(lesson.id) ? safety.first : [...safety.first, ...checks];
}

function lessonAccess(safety, lesson, state) {
  return lessonRequirements(safety, lesson).filter(id => !state.completed.includes(id));
}

function questionsForCourse(course) {
  const supplement = supplementalBanks[course.id];
  const { first, checks, topics } = safetyPlans[course.id];
  const safetyLessons = new Set([...first, ...checks, ...topics]);
  const additional = [...(supplement || []), ...(safetyQuestions[course.id] || [])].map(([lessonId, prompt, ...options], index) => ({
    ...course.lessons.find(lesson => lesson.id === lessonId), id: 'adicional-' + (index + 1), prompt, options, lessonId
  }));
  const applied = (appliedBanks[course.id] || []).map(([lessonId, explicitSafety, prompt, ...options]) => ({
    ...course.lessons.find(lesson => lesson.id === lessonId), id: 'aplicada-' + lessonId, prompt, options, lessonId, explicitSafety
  }));
  const banks = course.documents.map(({ code }) => {
    const questions = questionsFor(course, code).map(question => ({
      ...question, lessonId: question.lessonId ?? (typeof question.id === 'number' ? question.id :
        course.lessons.find(lesson => lesson.code === code && lesson.page === question.page)?.id)
    }));
    const practice = supplement ? course.lessons.filter(lesson => lesson.code === code && lesson.activity.prompt).map(lesson => ({
      ...lesson, id: 'practica-' + lesson.id, lessonId: lesson.id, prompt: lesson.activity.prompt, options: lesson.activity.options
    })) : [];
    return [...applied.filter(question => question.code === code), ...questions, ...practice,
      ...additional.filter(question => question.code === code)];
  })
    .filter(bank => bank.length);
  const questions = [];
  const seenPrompts = new Set();
  const remaining = banks.map(bank => bank.values());
  while (remaining.length) {
    for (const bank of remaining.splice(0)) {
      let question = bank.next().value;
      while (question && seenPrompts.has(questionKey(question))) question = bank.next().value;
      if (!question) continue;
      seenPrompts.add(questionKey(question));
      const safety = question.explicitSafety ?? ((!course.moduleQuestionBanks && safetyLessons.has(question.lessonId)) ||
        (Boolean(course.moduleQuestionBanks) &&
          /\b(?:DPA|EPP|SAM|LOTOTO|bloqueo|aislamiento|guardas?|seguridad|riesgos?|peligros?|inseguras?|habilitadas|autorizar el acceso|cartilla corresponde a la envasadora)\b/i.test(question.prompt)));
      if ([question.prompt, ...question.options].every(text => text.search(sourceCode) < 0 && !foreignSource.test(text)) &&
          !documentRecall.test(question.prompt)) questions.push({ ...question, safety });
      remaining.push(bank);
    }
  }
  if (course.moduleQuestionBanks) {
    // Give precedence to applying a control, identifying a symptom, or making a decision.
    const metadata = /\b(?:código|revisión|histórico|página|título|referencia|jornadas|alcance|propósito|objetivo|estandariza|supervisa|describe el procedimiento|cubre el SOP|según el SWI|verifican? el cumplimiento|figura marcado|contradicción|aplica)\b/i;
    questions.sort((left, right) => Number(metadata.test(left.prompt)) - Number(metadata.test(right.prompt)));
  }
  const selected = new Set(questions.filter(question => question.explicitSafety !== undefined));
  const missingSafety = Math.max(0, minimumSafetyBank - [...selected].filter(question => question.safety).length);
  for (const question of questions.filter(question => question.safety && !selected.has(question)).slice(0, missingSafety)) {
    selected.add(question);
  }
  const represented = new Set([...selected].map(question => question.code));
  for (const question of questions) {
    if (represented.has(question.code)) continue;
    selected.add(question);
    represented.add(question.code);
  }
  let procedures = [...selected].filter(question => !question.safety).length;
  const chapters = new Set([...selected].map(question => question.lessonId));
  const byChapter = [];
  for (const question of questions) {
    if (chapters.has(question.lessonId)) continue;
    chapters.add(question.lessonId);
    byChapter.push(question);
  }
  for (const question of [...byChapter, ...questions]) {
    if (selected.size === courseBankSize) break;
    if (selected.has(question)) continue;
    if (question.safety && courseBankSize - selected.size <= minimumProcedureBank - procedures) continue;
    selected.add(question);
    if (!question.safety) procedures++;
  }
  return [...selected];
}

function uniqueQuestionCount(questions) {
  return new Set(questions.map(questionKey)).size;
}

function assignedCourses(assignment) {
  return Array.isArray(assignment.courses) && assignment.courses.length ? assignment.courses : [assignment.course];
}

function readCourseState(assignment, courseId) {
  const state = assignment.courseData?.[courseId];
  if (state) return state;
  if (courseId === assignment.course) {
    return {
      completed: assignment.completed || [],
      reviewedModules: assignment.reviewedModules || [],
      attempts: assignment.attempts || [],
      moduleExams: assignment.moduleExams || {},
      draft: assignment.draft || null
    };
  }
  return { completed: [], attempts: [], moduleExams: {}, draft: null };
}

function writableCourseState(assignment, courseId) {
  assignment.courses = assignedCourses(assignment);
  assignment.courseData ||= {};
  if (!assignment.courseData[courseId]) {
    assignment.courseData[courseId] = courseId === assignment.course
      ? readCourseState(assignment, courseId)
      : { completed: [], attempts: [], moduleExams: {}, draft: null };
  }
  return assignment.courseData[courseId];
}

function summary(assignment) {
  const ids = assignedCourses(assignment);
  const assigned = ids.map(id => courseById.get(id)).filter(Boolean);
  const states = assigned.map(course => readCourseState(assignment, course.id));
  return {
    id: assignment.id, name: assignment.name, type: assignment.type === 'operario' ? 'colaborador' : assignment.type,
    shart: assignment.shart || '', identityTail: assignment.identityTail,
    courses: assigned.map((course, index) => ({
      id: course.id, title: course.title, scope: course.scope, total: course.lessons.length,
      completed: states[index].completed.length,
      attempts: states[index].attempts.map(({ passed }) => ({ passed }))
    })),
    course: assigned.map(course => course.title).join(', '),
    scopes: [...new Set(assigned.map(course => course.scope))],
    scope: [...new Set(assigned.map(course => course.scope))].join(', '),
    completed: states.reduce((sum, state) => sum + state.completed.length, 0),
    total: assigned.reduce((sum, course) => sum + course.lessons.length, 0),
    createdAt: assignment.createdAt, openedAt: assignment.openedAt,
    attempts: assigned.flatMap((course, index) => states[index].attempts.map(attempt => ({
      ...cleanAttempt(attempt), courseId: course.id, courseTitle: course.title, courseScope: course.scope
    }))),
    moduleAttempts: assigned.flatMap((course, index) => course.documents.flatMap(({ code, title }) =>
      (states[index].moduleExams?.[code]?.attempts || []).map(attempt => ({
        ...cleanAttempt(attempt), courseId: course.id, courseTitle: course.title, courseScope: course.scope, moduleTitle: cleanText(title)
      }))
    ))
  };
}

function studyView(course, includeOriginals = false, state = null) {
  const safety = courseSafety(course);
  const identify = code => includeOriginals ? code : unitCode(course, code);
  const visibleSafety = {
    first: safety.first,
    modules: Object.fromEntries(Object.entries(safety.modules).map(([code, ids]) => [identify(code), ids])),
    withoutSpecificSafety: safety.withoutSpecificSafety.map(identify)
  };
  return {
    title: course.title, libraryTitle: course.libraryTitle, libraryPath: course.libraryPath, sourceLine: course.sourceLine,
    description: cleanText(course.description), notice: cleanText(course.notice), passingScore: course.passingScore,
    safety: visibleSafety,
    lessons: course.lessons.map(lesson => {
      const { id, title, study, code, page, reference, activity, picture } = lesson;
      const pending = state && !state.completed.includes(id) ? lessonAccess(safety, lesson, state) : [];
      if (pending.length) return { id, title: cleanText(title), code: identify(code), pending };
      return { id, title: cleanText(title), study: cleanText(study), code: identify(code),
        ...(includeOriginals && { page, reference }),
        activity: activity && JSON.parse(JSON.stringify(activity), (_, value) => cleanText(value)), picture: picture ? {
        description: cleanText(picture.description), ...(includeOriginals && { code: picture.code, page: picture.page }),
        href: picture.href || '/capacitacion/recursos/' + course.id + '/' + id + '.jpg'
      } : null };
    }),
    documents: course.documents.map(({ code, title, objective, machine, category, lines, embeddedSafety, pages, revision, origin, filename, url }) => ({
      code: identify(code), title: cleanText(title), objective: cleanText(objective), machine, category, lines, embeddedSafety,
      ...(includeOriginals && {
        pages, revision, origin, pdfHref: filename
          ? '/capacitacion/documentos/' + encodeURIComponent(code) + '.pdf?curso=' + encodeURIComponent(course.id)
          : url
      })
    }))
  };
}

function courseView(assignment, courseId = assignment.course) {
  const course = courseById.get(courseId);
  const state = readCourseState(assignment, courseId);
  const assigned = assignedCourses(assignment);
  const questions = questionsForCourse(course);
  const visibleResult = ({ score, passed, finishedAt }) => ({ score, passed, finishedAt });
  return {
    ...studyView(course, false, state),
    courseId,
    name: assignment.name, type: assignment.type, completed: state.completed,
    reviewedModules: (state.reviewedModules || []).filter(code => course.documents.some(document => document.code === code)).map(code => unitCode(course, code)),
    assigned: assigned.includes(courseId),
    assignedCourses: assigned.map(id => {
      const item = courseById.get(id);
      return item && { id: item.id, title: item.title, scope: item.scope };
    }).filter(Boolean),
    attempts: state.attempts.map(visibleResult),
    assessment: {
      ...assessmentStatus(questions),
      assigned: assigned.includes(courseId)
    }
  };
}

function assessmentStatus(questions) {
  const questionCount = questions.length;
  const bankComplete = questionCount === courseBankSize && uniqueQuestionCount(questions) === courseBankSize;
  const safetyCount = questions.filter(question => question.safety).length;
  return { questionCount, bankComplete, safetyCount, examSafetyCount, minimumSafetyCorrect,
    ready: bankComplete && safetyCount >= minimumSafetyBank && questionCount - safetyCount >= minimumProcedureBank };
}

function shuffledIndices(length) {
  const values = Array.from({ length }, (_, index) => index);
  for (let i = length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}

function sampleSection(questions, order, safety, count) {
  const eligible = order.filter(index => questions[index].safety === safety);
  const selected = new Set();
  const chapters = new Set();
  const documents = new Set();
  for (const index of eligible) {
    const question = questions[index];
    if (documents.has(question.code) || chapters.has(question.lessonId)) continue;
    selected.add(index);
    chapters.add(question.lessonId);
    documents.add(question.code);
    if (selected.size === count) return [...selected];
  }
  for (const index of eligible) {
    const chapter = questions[index].lessonId;
    if (chapters.has(chapter)) continue;
    selected.add(index);
    chapters.add(chapter);
    if (selected.size === count) return [...selected];
  }
  for (const index of eligible) {
    selected.add(index);
    if (selected.size === count) break;
  }
  return [...selected];
}

function visibleExam(draft, questions) {
  const selectedQuestions = draft.questionIndexes
    ? draft.questionIndexes.map(index => questions[index])
    : questions;
  return {
    id: draft.id, startedAt: draft.startedAt,
    questions: selectedQuestions.map((lesson, index) => ({
      title: cleanText(lesson.title), prompt: lesson.prompt, safety: lesson.safety,
      options: draft.orders[index].map(option => lesson.options[option])
    }))
  };
}

function createTraining(directory, { readJsonBody, sendJson, readHistory, authorizeAdmin, confirmPassword, privateDocuments, libraries }) {
  const store = createJsonStore(directory, 'capacitaciones.json', fresh);
  const failures = new Map();

  function checkLoginLimit(request, hash) {
    const now = Date.now();
    if (failures.size >= 2048) {
      for (const [key, value] of failures) {
        if (value.until <= now) failures.delete(key);
      }
      if (failures.size >= 2048) failures.delete(failures.keys().next().value);
    }
    const key = request.socket.remoteAddress + '/' + hash;
    let entry = failures.get(key);
    if (!entry || entry.until <= now) {
      entry = { attempts: 0, until: now + 10 * 60 * 1000 };
      failures.set(key, entry);
    }
    if (entry.attempts >= 8) fail(429, 'Se alcanzó el límite de intentos. Vuelve a intentarlo en unos minutos.');
    entry.attempts++;
    return key;
  }

  async function createAssignment(input) {
    const courseIds = Array.isArray(input.courses) ? [...new Set(input.courses)] : [input.course];
    const course = courseById.get(courseIds[0]);
    const name = typeof input.name === 'string' ? input.name.trim() : '';
    const type = input.type === 'operario' ? 'colaborador' : input.type;
    const shart = type === 'colaborador' && typeof input.shart === 'string' ? input.shart.trim() : '';
    if (!courseIds.length || courseIds.some(id => !courseById.has(id)) || !profiles.has(type) ||
        !name || name.length > 100 || !validIdentity(input.cedula) ||
        shart.length > 40 || (type === 'colaborador' && !shart)) {
      fail(400, 'Completa el nombre, la cédula, el perfil, el código CN y al menos un curso.');
    }
    const salt = randomBytes(16).toString('hex');
    const identity = input.cedula.trim();
    const identityHash = (await derive(identity, salt, 32)).toString('hex');
    return store.update(state => {
      const code = newCode(state);
      const id = randomUUID();
      state.assignments.push({
        id, name, type, shart, course: course.id, courses: courseIds,
        courseData: Object.fromEntries(courseIds.map(courseId => [courseId,
          { completed: [], attempts: [], moduleExams: {}, draft: null }])),
        codeHash: codeHash(code), salt, identityHash,
        identityTail: identity.slice(-4), createdAt: date(), openedAt: null, session: null,
        completed: [], attempts: [], moduleExams: {}, draft: null
      });
      return { id, code };
    });
  }

  async function enter(request, response, input) {
    const code = typeof input.code === 'string' ? input.code.trim() : '';
    if (!/^[a-f0-9]{16}$|^(?:[a-f0-9]{4}-){3}[a-f0-9]{4}$/i.test(code) || !validIdentity(input.cedula)) {
      fail(400, 'Ingresa el código de acceso completo y tu número de cédula.');
    }
    const hash = codeHash(code);
    const limitKey = checkLoginLimit(request, hash);
    const assignment = (await store.read()).assignments.find(row => row.codeHash === hash);
    const candidate = await derive(input.cedula.trim(), assignment?.salt || dummyIdentitySalt, 32);
    if (!assignment) fail(401, 'El código o la cédula no coinciden.');
    if (!timingSafeEqual(candidate, Buffer.from(assignment.identityHash, 'hex'))) fail(401, 'El código o la cédula no coinciden.');
    const token = randomBytes(32).toString('hex');
    const result = await store.update(state => {
      const current = state.assignments.find(row => row.id === assignment.id && row.codeHash === hash);
      if (!current) fail(401, 'El código o la cédula no coinciden.');
      current.openedAt ||= date();
      current.session = { hash: digest(token), expires: Date.now() + sessionSeconds * 1000 };
      return courseView(current);
    });
    failures.delete(limitKey);
    sessionCookie(response, token, sessionSeconds);
    return result;
  }

  function finish(exam, questions, passingScore, input) {
    const earlier = exam.attempts.find(attempt => attempt.id === input.examId);
    if (earlier) return earlier;
    const draft = exam.draft;
    if (!draft || draft.id !== input.examId) fail(409, 'Vuelve a abrir la evaluación para continuar.');
    const selectedQuestions = draft.questionIndexes
      ? draft.questionIndexes.map(index => questions[index])
      : questions;
    if (!Array.isArray(input.answers) || input.answers.length !== selectedQuestions.length ||
        input.answers.some((answer, index) => !Number.isInteger(answer) || answer < 0 || answer >= selectedQuestions[index].options.length)) {
      fail(400, 'Responde todas las preguntas antes de enviar.');
    }
    const answers = selectedQuestions.map((lesson, index) => {
      const selected = draft.orders[index][input.answers[index]];
      return {
        id: lesson.id, title: lesson.title, prompt: lesson.prompt, code: lesson.code, page: lesson.page, reference: lesson.reference,
        correct: selected === 0, safety: lesson.safety, selected: lesson.options[selected], expected: lesson.options[0]
      };
    });
    const correct = answers.filter(answer => answer.correct).length;
    const safetyCorrect = answers.filter(answer => answer.safety && answer.correct).length;
    const score = Math.round(correct * 100 / answers.length);
    const result = {
      id: draft.id, startedAt: draft.startedAt, finishedAt: date(), correct, score,
      safetyCorrect, safetyRequired: minimumSafetyCorrect, safetyTotal: examSafetyCount,
      passed: score >= passingScore && safetyCorrect >= minimumSafetyCorrect, answers
    };
    exam.attempts.push(result);
    exam.draft = null;
    return result;
  }

  async function api(request, response, route, libraryPath) {
    const method = request.method;
    if (route === 'admin' || route.startsWith('admin/')) {
      if (!await authorizeAdmin(request)) fail(401, 'Inicia sesión en Administración.');
      if (route === 'admin/ejemplo') {
        if (method !== 'GET') fail(405, 'El ejemplo es de solo lectura.');
        return sendJson(response, 200, { catalog, teaching, libraries, ...trainingExample(courses,
          { summary, courseView, courseSafety, questionsForCourse, examSafetyCount, courseExamSize }) });
      }
      if (method === 'GET' && route === 'admin') {
        const history = await readHistory();
        return sendJson(response, 200, { catalog, teaching, libraries, assignments: (await store.read()).assignments.map(summary), history });
      }
    }
    if (method === 'GET' && route === 'course') {
      const state = await store.read();
      const assignment = mustHaveAssignment(request, state);
      const requestedCourse = libraryPath || assignment.course;
      if (!courseById.has(requestedCourse)) fail(404, 'Curso no encontrado.');
      if (!assignedCourses(assignment).includes(requestedCourse)) fail(403, 'Este curso no está asignado a tu código de acceso.');
      return sendJson(response, 200, courseView(assignment, requestedCourse));
    }
    if (method === 'GET' && route === 'catalog') {
      const assignment = mustHaveAssignment(request, await store.read());
      return sendJson(response, 200, assignedCourses(assignment).map(id => courseById.get(id)).filter(Boolean).map(course => ({
        id: course.id, title: course.title, scope: course.scope, lessons: course.lessons.length
      })));
    }
    if (method === 'GET' && route === 'biblioteca') {
      const isAdmin = await authorizeAdmin(request);
      const assignment = isAdmin ? null : mustHaveAssignment(request, await store.read());
      const library = libraryPath ? libraryRoutes.get(libraryPath) :
        isAdmin ? libraryRoutes.get('/lavadora/l6/') : courses;
      if (!library) fail(404, 'Biblioteca no encontrada.');
      const allowed = isAdmin ? library : library.filter(course => assignedCourses(assignment).includes(course.id));
      if (!allowed.length) fail(403, 'Esta biblioteca no contiene cursos asignados a tu código de acceso.');
      if (assignment && allowed.length === 1) return sendJson(response, 200, courseView(assignment, allowed[0].id));
      const views = allowed.map(course => ({
        ...studyView(course, isAdmin, assignment ? readCourseState(assignment, course.id) : null),
        assigned: isAdmin,
        assessment: assessmentStatus(questionsForCourse(course))
      }));
      if (views.length === 1) return sendJson(response, 200, views[0]);
      return sendJson(response, 200, {
        title: 'Todos los cursos', libraryTitle: 'Todos los cursos', libraryPath,
        description: 'Consulta los materiales de enseñanza y los procedimientos disponibles.',
        notice: 'Consulta el procedimiento vigente y la autorización aplicable en tu planta antes de usar el equipo.',
        documents: views.flatMap(view => view.documents.map(document => ({
          ...document, courseTitle: view.documents.length > 1 ? view.title : undefined
        }))),
        lessons: views.flatMap(view => view.lessons)
      });
    }
    if (method !== 'POST' || !['admin/assign', 'admin/add-courses', 'admin/code', 'admin/delete', 'enter', 'leave', 'review-security', 'study', 'exam', 'finish'].includes(route)) {
      fail(404, 'Ruta de capacitación no encontrada.');
    }
    if (!/^application\/json(?:;|$)/i.test(request.headers['content-type'] || '')) fail(415, 'Se requiere una solicitud JSON.');
    const input = await readJsonBody(request);
    if (!input || typeof input !== 'object' || Array.isArray(input)) fail(400, 'Datos de solicitud inválidos.');
    if (route === 'enter') return sendJson(response, 200, await enter(request, response, input));
    if (route === 'admin/assign') return sendJson(response, 201, await createAssignment(input));
    if (route === 'admin/add-courses') {
      const courseIds = Array.isArray(input.courses) ? [...new Set(input.courses)] : [];
      if (!courseIds.length || courseIds.some(id => !courseById.has(id))) {
        fail(400, 'Selecciona al menos un curso válido.');
      }
      const updated = await store.update(state => {
        const assignment = state.assignments.find(item => item.id === input.id);
        if (!assignment) fail(404, 'Asignación no encontrada.');
        assignment.courses = assignedCourses(assignment);
        assignment.courseData ||= {};
        for (const id of assignment.courses) writableCourseState(assignment, id);
        for (const id of courseIds) {
          if (assignment.courses.includes(id)) continue;
          assignment.courses.push(id);
          assignment.courseData[id] = { completed: [], attempts: [], moduleExams: {}, draft: null };
        }
        return summary(assignment);
      });
      return sendJson(response, 200, updated);
    }
    if (route === 'admin/delete') {
      await confirmPassword(request, input.password);
      await store.update(state => {
        const index = state.assignments.findIndex(item => item.id === input.id);
        if (index < 0) fail(404, 'Asignación no encontrada.');
        state.assignments.splice(index, 1);
      });
      return sendJson(response, 200, { ok: true });
    }
    if (route === 'admin/code') {
      const result = await store.update(state => {
        const current = state.assignments.find(row => row.id === input.id);
        if (!current) fail(404, 'Asignación no encontrada.');
        const code = newCode(state);
        current.codeHash = codeHash(code);
        current.session = null;
        return { code, id: input.id };
      });
      return sendJson(response, 200, result);
    }
    if (route === 'leave') {
      await store.update(state => {
        const current = sessionAssignment(request, state);
        if (current) current.session = null;
      });
      sessionCookie(response);
      return sendJson(response, 200, { ok: true });
    }
    if ((route === 'exam' || route === 'finish') && input.module !== undefined) {
      fail(400, 'La evaluación se realiza una sola vez por curso completo.');
    }
    const result = await store.update(state => {
      const assignment = mustHaveAssignment(request, state);
      const courseId = typeof input.course === 'string' ? input.course : assignment.course;
      const course = courseById.get(courseId);
      if (!course) fail(404, 'Curso no encontrado.');
      if (!assignedCourses(assignment).includes(courseId)) {
        fail(403, 'Este curso no está asignado a tu código de acceso.');
      }
      const courseState = writableCourseState(assignment, courseId);
      const safety = courseSafety(course);
      if (route === 'review-security') {
        const code = safety.withoutSpecificSafety.find(value => value === input.code || unitCode(course, value) === input.code);
        if (!code) fail(400, 'El procedimiento requiere revisar sus capítulos de Seguridad.');
        if (!safety.first.every(id => courseState.completed.includes(id))) {
          fail(409, 'Completa primero los capítulos iniciales de Seguridad.');
        }
        courseState.reviewedModules ||= [];
        if (!courseState.reviewedModules.includes(code)) courseState.reviewedModules.push(code);
        return courseView(assignment, courseId);
      }
      if (route === 'study') {
        const lesson = course.lessons.find(item => item.id === input.id);
        if (!lesson) fail(400, 'Competencia inválida.');
        if (!courseState.completed.includes(input.id)) {
          if (lessonAccess(safety, lesson, courseState).length) fail(409, 'Completa primero los capítulos de Seguridad pendientes.');
          courseState.completed.push(input.id);
        }
        return courseView(assignment, courseId);
      }
      const questions = questionsForCourse(course);
      if (!assessmentStatus(questions).ready) {
        fail(409, 'La evaluación requiere 30 preguntas distintas y un banco de Seguridad completo.');
      }
      if (!course.lessons.every(lesson => courseState.completed.includes(lesson.id))) {
        fail(409, 'Completa todos los capítulos del curso antes de rendir la evaluación.');
      }
      const bankVersion = courseBankVersion + ':' + (course.bankVersion ?? 0);
      if (courseState.draft &&
          (courseState.draft.bankVersion !== bankVersion ||
           !Array.isArray(courseState.draft.questionIndexes) || courseState.draft.questionIndexes.length !== courseExamSize ||
           new Set(courseState.draft.questionIndexes).size !== courseExamSize ||
           courseState.draft.questionIndexes.some(index => !Number.isInteger(index) || index < 0 || index >= questions.length) ||
           uniqueQuestionCount(courseState.draft.questionIndexes.map(index => questions[index])) !== courseExamSize ||
           courseState.draft.orders?.length !== courseExamSize)) {
        courseState.draft = null;
      }
      if (route === 'finish') return cleanAttempt(finish(courseState, questions, course.passingScore, input));
      if (!courseState.draft) {
        const shuffled = shuffledIndices(questions.length);
        const safety = sampleSection(questions, shuffled, true, examSafetyCount);
        const procedure = sampleSection(questions, shuffled, false, courseExamSize - examSafetyCount);
        const questionIndexes = [...safety, ...procedure];
        courseState.draft = {
          id: randomUUID(), startedAt: date(),
          questionIndexes, bankVersion,
          orders: questionIndexes.map(index => shuffledIndices(questions[index].options.length))
        };
      }
      return visibleExam(courseState.draft, questions);
    });
    return sendJson(response, 200, result);
  }

  async function documentPath(request, code, courseId) {
    if (!await authorizeAdmin(request)) {
      fail(401, 'Inicia sesión en Administración para consultar el documento original.');
    }
    const candidates = courseId && courseById.has(courseId) ? [courseById.get(courseId)] : courses;
    for (const course of candidates) {
      const document = course.documents.find(item => item.code === code);
      if (document?.filename) return path.join(privateDocuments, course.directory, 'documentos', document.filename);
    }
    fail(404, 'Documento no disponible.');
  }

  async function mayStudy(request, courseId, lessonId) {
    if (await authorizeAdmin(request)) return true;
    const assignment = sessionAssignment(request, await store.read());
    if (!assignment || !assignedCourses(assignment).includes(courseId)) return false;
    const course = courseById.get(courseId);
    const lesson = course?.lessons.find(item => item.id === lessonId);
    if (!lesson) return false;
    const state = readCourseState(assignment, courseId);
    return state.completed.includes(lessonId) || !lessonAccess(courseSafety(course), lesson, state).length;
  }

  async function hasSession(request) {
    return Boolean(sessionAssignment(request, await store.read()));
  }

  return { api, documentPath, hasSession, mayStudy };
}

function resourcePath(courseId, lessonId) {
  const course = courseById.get(courseId);
  const lesson = course?.lessons.find(item => item.id === lessonId);
  if (lesson?.picture?.file) {
    return lesson.picture.file;
  }
  if (lesson?.picture) {
    return path.join(course.directory, 'recursos', lessonId + '.jpg');
  }
}

module.exports = { createTraining, courses, libraryRoutes, resourcePath, questionsForCourse };
