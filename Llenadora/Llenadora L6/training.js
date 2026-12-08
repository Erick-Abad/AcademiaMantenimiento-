const path = require('node:path');
const { createHash, randomBytes, randomInt, randomUUID, scrypt, timingSafeEqual } = require('node:crypto');
const { promisify } = require('node:util');
const { createJsonStore } = require('./learning');
const toolCourses = [
  ...require('../../Herramientas/Taladro/curso'),
  ...require('../../Herramientas/Electricas/curso'),
  ...require('../../Herramientas/Amoladora/curso'),
  ...require('../../Herramientas/Fresadora/curso'),
  ...require('../../Herramientas/Soldadura/curso')
];
const courses = [
  ...require('../../Lavadora/L6/curso'),
  ...require('../../Lavadora/L1/curso'),
  ...require('../../Pasteurizadora/L1/curso'),
  ...toolCourses
];
const libraryRoutes = new Map([
  ...courses.flatMap(course => [course.libraryPath, ...(course.aliases ?? [])].map(route => [route, [course]])),
  ['/herramientas/', toolCourses]
]);

const derive = promisify(scrypt);
const digest = input => createHash('sha256').update(input).digest('hex');
const cookieName = 'pte_training';
const sessionSeconds = 12 * 60 * 60;
const profiles = new Set(['operario', 'contratista']);
const courseById = new Map(courses.map(course => [course.id, course]));
const fresh = () => ({ assignments: [] });
const catalog = courses.map(({ id, title, scope, lessons, documents }) => ({
  id, title, scope, lessons: lessons.length, documents: documents.length
}));
const teaching = courses.map(({ id, title, sourceLine, sourceContext, libraryPath, passingScore, lessons, documents }) => ({
  id, title, sourceLine, sourceContext, libraryPath, passingScore, documents: documents.map(({ code, filename, pages }) => ({ code, filename, pages })),
  lessons: lessons.map(({ id, code, page, title, study, prompt, options }) => ({
    id, code, page, title, study, prompt, answer: options[0]
  }))
}));
const date = () => new Date().toISOString();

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

function summary(assignment) {
  const course = courseById.get(assignment.course);
  return {
    id: assignment.id, name: assignment.name, type: assignment.type, shart: assignment.shart, identityTail: assignment.identityTail,
    course: course.title, scope: course.scope, completed: assignment.completed.length, total: course.lessons.length,
    createdAt: assignment.createdAt, openedAt: assignment.openedAt, attempts: assignment.attempts
  };
}

function studyView(course) {
  return {
    title: course.title, libraryTitle: course.libraryTitle, libraryPath: course.libraryPath, sourceLine: course.sourceLine,
    description: course.description, notice: course.notice, passingScore: course.passingScore,
    lessons: course.lessons.map(({ id, title, study, code, page, activity, picture }) => ({
      id, title, study, code, page, activity, picture: {
        ...picture, href: '/capacitacion/recursos/' + course.id + '/' + id + '.jpg'
      }
    })),
    documents: course.documents.map(({ sha256, filename, ...document }) => document)
  };
}

function courseView(assignment) {
  return {
    ...studyView(courseById.get(assignment.course)),
    name: assignment.name, type: assignment.type, completed: assignment.completed,
    attempts: assignment.attempts.map(({ score, passed, finishedAt }) => ({ score, passed, finishedAt }))
  };
}

function shuffledIndices(length) {
  const values = Array.from({ length }, (_, index) => index);
  for (let i = length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}

function visibleExam(draft, course) {
  return {
    id: draft.id, startedAt: draft.startedAt,
    questions: course.lessons.map((lesson, index) => ({
      title: lesson.title, prompt: lesson.prompt,
      options: draft.orders[index].map(option => lesson.options[option])
    }))
  };
}

function createTraining(directory, { readJsonBody, sendJson, readHistory, authorizeAdmin, privateDocuments, libraries }) {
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
    const course = courseById.get(input.course);
    const name = typeof input.name === 'string' ? input.name.trim() : '';
    const shart = typeof input.shart === 'string' ? input.shart.trim() : '';
    if (!course || !profiles.has(input.type) || !name || name.length > 100 || !validIdentity(input.cedula) ||
        shart.length > 40 || (input.type === 'operario' && !shart)) {
      fail(400, 'Completa el nombre, la cédula, el perfil y el curso. Para Operario CN, registra el código SHART.');
    }
    const salt = randomBytes(16).toString('hex');
    const identity = input.cedula.trim();
    const identityHash = (await derive(identity, salt, 32)).toString('hex');
    return store.update(state => {
      const code = newCode(state);
      const id = randomUUID();
      state.assignments.push({
        id, name, type: input.type, shart, course: course.id, codeHash: codeHash(code), salt, identityHash,
        identityTail: identity.slice(-4), createdAt: date(), openedAt: null, session: null,
        completed: [], attempts: [], draft: null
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
    if (!assignment) fail(401, 'El código o la cédula no coinciden.');
    const candidate = await derive(input.cedula.trim(), assignment.salt, 32);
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

  function finish(assignment, course, input) {
    const earlier = assignment.attempts.find(attempt => attempt.id === input.examId);
    if (earlier) return earlier;
    const draft = assignment.draft;
    if (!draft || draft.id !== input.examId) fail(409, 'Vuelve a abrir la evaluación para continuar.');
    if (!Array.isArray(input.answers) || input.answers.length !== course.lessons.length ||
        input.answers.some(answer => !Number.isInteger(answer) || answer < 0 || answer > 3)) {
      fail(400, 'Responde todas las preguntas antes de enviar.');
    }
    const answers = course.lessons.map((lesson, index) => {
      const selected = draft.orders[index][input.answers[index]];
      return {
        id: lesson.id, title: lesson.title, prompt: lesson.prompt, code: lesson.code, page: lesson.page,
        correct: selected === 0, selected: lesson.options[selected], expected: lesson.options[0]
      };
    });
    const correct = answers.filter(answer => answer.correct).length;
    const score = Math.round(correct * 100 / answers.length);
    const result = {
      id: draft.id, startedAt: draft.startedAt, finishedAt: date(), correct, score,
      passed: score >= course.passingScore, answers
    };
    assignment.attempts.push(result);
    assignment.draft = null;
    return result;
  }

  async function api(request, response, route, libraryPath) {
    const method = request.method;
    if (route === 'admin' || route.startsWith('admin/')) {
      if (!await authorizeAdmin(request)) fail(401, 'Inicia sesión en Administración.');
      if (method === 'GET' && route === 'admin') {
        const history = await readHistory();
        return sendJson(response, 200, { catalog, teaching, libraries, assignments: (await store.read()).assignments.map(summary), history });
      }
    }
    if (method === 'GET' && route === 'course') {
      return sendJson(response, 200, courseView(mustHaveAssignment(request, await store.read())));
    }
    if (method === 'GET' && route === 'biblioteca') {
      const library = libraryRoutes.get(libraryPath ?? '/lavadora/l6/');
      if (!library) fail(404, 'Biblioteca no encontrada.');
      const views = library.map(studyView);
      if (views.length === 1) return sendJson(response, 200, views[0]);
      return sendJson(response, 200, {
        title: 'Herramientas', libraryTitle: 'Herramientas', libraryPath,
        description: 'Cursos de uso seguro de herramientas de mantenimiento.',
        notice: 'Consulta el procedimiento vigente y la autorización aplicable en tu planta antes de usar el equipo.',
        documents: views.flatMap(view => view.documents.map(document => ({
          ...document, courseTitle: view.documents.length > 1 ? view.title : undefined
        }))),
        lessons: views.flatMap(view => view.lessons)
      });
    }
    if (method !== 'POST' || !['admin/assign', 'admin/code', 'enter', 'leave', 'study', 'exam', 'finish'].includes(route)) {
      fail(404, 'Ruta de capacitación no encontrada.');
    }
    if (!/^application\/json(?:;|$)/i.test(request.headers['content-type'] || '')) fail(415, 'Se requiere una solicitud JSON.');
    const input = await readJsonBody(request);
    if (!input || typeof input !== 'object' || Array.isArray(input)) fail(400, 'Datos de solicitud inválidos.');
    if (route === 'enter') return sendJson(response, 200, await enter(request, response, input));
    if (route === 'admin/assign') return sendJson(response, 201, await createAssignment(input));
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
    const result = await store.update(state => {
      const assignment = mustHaveAssignment(request, state);
      const course = courseById.get(assignment.course);
      if (route === 'study') {
        if (!course.lessons.some(lesson => lesson.id === input.id)) fail(400, 'Competencia inválida.');
        if (!assignment.completed.includes(input.id)) assignment.completed.push(input.id);
        return courseView(assignment);
      }
      if (assignment.completed.length !== course.lessons.length) {
        fail(409, 'Completa los ' + course.lessons.length + ' capítulos antes de rendir la evaluación.');
      }
      if (route === 'finish') return finish(assignment, course, input);
      assignment.draft ||= {
        id: randomUUID(), startedAt: date(), orders: course.lessons.map(lesson => shuffledIndices(lesson.options.length))
      };
      return visibleExam(assignment.draft, course);
    });
    return sendJson(response, 200, result);
  }

  async function documentPath(request, code) {
    if (!await authorizeAdmin(request)) fail(401, 'Inicia sesión en Administración para consultar el documento.');
    for (const course of courses) {
      const document = course.documents.find(item => item.code === code);
      if (document) return path.join(privateDocuments, course.directory, 'documentos', document.filename);
    }
    fail(404, 'Documento no disponible.');
  }

  return { api, documentPath };
}

function resourcePath(courseId, lessonId) {
  const course = courseById.get(courseId);
  if (course?.lessons.some(lesson => lesson.id === lessonId)) {
    return path.join(course.directory, 'recursos', lessonId + '.jpg');
  }
}

module.exports = { createTraining, courses, libraryRoutes, resourcePath };
