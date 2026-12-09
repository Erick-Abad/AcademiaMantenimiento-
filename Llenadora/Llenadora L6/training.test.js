const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { test } = require('node:test');
const { courses, questionsForCourse } = require('./training');
const appliedBanks = require('./preguntas-aplicadas');
const [course] = require('../../Lavadora/L6/curso');
const [washerL1] = require('../../Lavadora/L1/curso');
const [pasteurizer] = require('../../Pasteurizadora/L1/curso');

test('Cada curso tiene 30 preguntas distintas vinculadas a material de estudio', () => {
  for (const course of courses) {
    const bank = questionsForCourse(course);
    assert.equal(bank.length, 30, course.id);
    assert(bank.filter(item => item.safety).length >= 10, course.id);
    assert(bank.filter(item => !item.safety).length >= 8, course.id);
    assert.equal(new Set(bank.map(item => item.prompt.toLocaleLowerCase('es').trim())).size, 30, course.id);
    assert(appliedBanks[course.id]?.length >= 2, course.id);
    for (const [lessonId, safety, prompt] of appliedBanks[course.id]) {
      assert(bank.some(question => question.lessonId === lessonId && question.safety === safety && question.prompt === prompt), prompt);
    }
    for (const question of bank) {
      assert(course.documents.some(document => document.code === question.code &&
        (question.reference || (question.page > 0 && question.page <= document.pages))), question.prompt);
      assert(question.options.length >= 3 && new Set(question.options).size === question.options.length, question.prompt);
    }
  }
});

test('Llenadora L6 y L7 enseñan contenido específico en cada capítulo', () => {
  const lines = courses.filter(course => course.id.startsWith('llenadora-'));
  assert.deepEqual(lines.map(course => course.lessons.length), [125, 29]);
  for (const course of lines) {
    const points = course.lessons.map(lesson => lesson.activity.points.join(' '));
    assert.equal(new Set(points).size, course.lessons.length, course.id);
    assert(course.lessons.every(lesson => lesson.activity.points.some(point => point.length >= 60) &&
      !lesson.activity.prompt?.includes('¿Qué tema se estudia en este capítulo?')), course.id);
  }
});

test('Lavadora L6 references all 18 guide rows and all 10 unchanged PDFs', async () => {
  const original = course.lessons.filter(lesson => !lesson.reference);
  const workbookLessons = course.lessons.filter(lesson => lesson.reference);
  assert.deepEqual(original.map(lesson => lesson.id), Array.from({ length: 18 }, (_, i) => i + 6));
  assert.deepEqual(workbookLessons.map(lesson => lesson.id), [24, 25, 26, 27, 28]);
  for (const lesson of workbookLessons) {
    assert.equal(lesson.activity.scenarios.length, 2, lesson.title);
    for (const scenario of lesson.activity.scenarios) {
      assert(scenario.choices[scenario.correct]?.[1], scenario.title);
      assert.equal(new Set(scenario.choices.map(choice => choice[1])).size, scenario.choices.length);
    }
    assert(questionsForCourse(course).some(question => question.reference === lesson.reference && question.safety));
  }
  const illustratedLessons = workbookLessons.filter(lesson => lesson.picture);
  assert.deepEqual(illustratedLessons.map(lesson => lesson.id), [25, 26]);
  assert.equal(new Set(illustratedLessons.map(lesson => lesson.picture.file)).size, illustratedLessons.length);
  for (const lesson of illustratedLessons) {
    assert((await fs.stat(path.join(__dirname, '../..', lesson.picture.file))).size > 0);
  }
  assert.equal(course.documents.length, 10);
  assert.deepEqual(new Set(course.lessons.map(lesson => lesson.code)), new Set(course.documents.map(document => document.code)));
  for (const lesson of original) {
    const source = course.documents.find(document => document.code === lesson.code);
    assert(lesson.page > 0 && lesson.page <= source.pages, lesson.title);
    assert.equal(new Set(lesson.options).size, 4);
    assert(lesson.activity.points.length >= 2);
    assert.equal(new Set(lesson.activity.options).size, 3);
    const picture = course.documents.find(document => document.code === lesson.picture.code);
    assert(lesson.picture.page <= picture.pages);
    assert((await fs.stat(path.join(__dirname, '../../Lavadora/L6/recursos', lesson.id + '.jpg'))).size > 0);
  }
  for (const document of course.documents) {
    assert.match(document.sha256, /^[a-f0-9]{64}$/);
  }
  const directory = path.join(__dirname, '../../Lavadora/L6/documentos');
  const localFiles = await fs.readdir(directory).catch(error => {
    if (error.code !== 'ENOENT') throw error;
    return [];
  });
  if (localFiles.some(name => name.endsWith('.pdf'))) {
    for (const document of course.documents) {
      const bytes = await fs.readFile(path.join(directory, document.filename));
      assert.equal(createHash('sha256').update(bytes).digest('hex'), document.sha256);
    }
  }
});

test('admin assigns a complete course, learner enters, completes it and submits every attempt', async t => {
  const temporary = await fs.mkdtemp(path.join(os.tmpdir(), 'pte-training-'));
  process.env.DATA_DIR = temporary;
  process.env.PRIVATE_DOCUMENTS_DIR = path.join(temporary, 'originales');
  const documentDirectory = path.join(process.env.PRIVATE_DOCUMENTS_DIR, 'Lavadora', 'L6', 'documentos');
  await fs.mkdir(documentDirectory, { recursive: true });
  const sample = course.documents.find(document => document.code === 'GYE-ENV-LOT-209');
  await fs.writeFile(path.join(documentDirectory, sample.filename), 'Archivo ficticio');
  process.env.ADMIN_ERICK_PASSWORD = 'contraseña-ficticia-para-pruebas';
  delete process.env.ADMIN_NELSON_PASSWORD;
  const { createServer } = require('./server');
  const server = createServer();
  t.after(async () => {
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
    await fs.rm(temporary, { recursive: true, force: true });
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = 'http://127.0.0.1:' + server.address().port;
  const endpoint = base + '/api/capacitacion/';
  const pdf = base + '/capacitacion/documentos/GYE-ENV-LOT-209.pdf';
  const signIn = (account, password) => fetch(base + '/api/administracion/entrar', {
    method: 'POST', body: JSON.stringify({ account, password }), headers: { 'Content-Type': 'application/json' }
  });
  const post = (route, data, headers = {}) => fetch(endpoint + route, {
    method: 'POST', body: JSON.stringify(data), headers: { 'Content-Type': 'application/json', ...headers }
  });
  const subject = { name: 'Persona ficticia L6', cedula: '9999999101', type: 'contratista', course: course.id };

  assert.equal((await fetch(endpoint + 'admin')).status, 401);
  assert.equal((await fetch(endpoint + 'admin/ejemplo')).status, 401);
  assert.equal((await fetch(endpoint + 'biblioteca')).status, 401);
  assert.equal((await fetch(base + '/bibliotecas/', { redirect: 'manual' })).status, 303);
  assert.equal((await fetch(base + '/capacitacion/recursos/6.jpg', { method: 'HEAD' })).status, 403);
  assert.equal((await fetch(base + '/api/administracion/sesion')).status, 401);
  assert.equal((await fetch(base + '/api/v3/admin')).status, 401);
  assert.equal((await post('admin/assign', subject)).status, 401);
  assert.equal((await fetch(pdf, { method: 'HEAD' })).status, 401);
  assert.equal((await signIn('erick', 'clave-equivocada')).status, 401);
  assert.equal((await signIn('nelson', process.env.ADMIN_ERICK_PASSWORD)).status, 401);
  const adminLogin = await signIn('erick', process.env.ADMIN_ERICK_PASSWORD);
  assert.equal(adminLogin.status, 200);
  const admin = { Cookie: adminLogin.headers.get('set-cookie').split(';')[0] };
  const adminApi = (route, data, headers = admin) => fetch(base + '/api/administracion/' + route, {
    method: 'POST', body: JSON.stringify(data), headers: { 'Content-Type': 'application/json', ...headers }
  });
  assert.equal((await adminApi('cuentas/crear', {
    name: 'Administradora ficticia', username: 'admin.prueba', password: 'clave-ficticia-de-prueba'
  }, {}).then(res => res.status)), 401);
  assert.equal((await adminApi('cuentas/crear', {
    name: 'Administradora ficticia', username: 'admin.debil', password: 'corta'
  })).status, 400);
  assert.equal((await adminApi('cuentas/crear', {
    name: 'Administradora ficticia', username: 'admin/invalido', password: 'clave-ficticia-de-prueba'
  })).status, 400);
  const createdAdmin = await adminApi('cuentas/crear', {
    name: 'Administradora ficticia', username: 'admin.prueba', password: 'clave-ficticia-de-prueba'
  });
  assert.equal(createdAdmin.status, 201);
  const managed = await createdAdmin.json();
  assert.equal(managed.active, true);
  assert.equal((await adminApi('cuentas/crear', {
    name: 'Duplicada', username: 'ADMIN.PRUEBA', password: 'clave-ficticia-de-prueba'
  })).status, 409);
  const managedLogin = await signIn(managed.id, 'clave-ficticia-de-prueba');
  assert.equal(managedLogin.status, 200);
  const managedSession = { Cookie: managedLogin.headers.get('set-cookie').split(';')[0] };
  assert.equal((await fetch(endpoint + 'admin', { headers: managedSession })).status, 200);
  assert.equal((await adminApi('cuentas/estado', { id: managed.id, active: false })).status, 200);
  assert.equal((await fetch(base + '/api/administracion/sesion', { headers: managedSession })).status, 401);
  assert.equal((await adminApi('cuentas/estado', { id: managed.id, active: true })).status, 200);
  const reactivatedLogin = await signIn(managed.id, 'clave-ficticia-de-prueba');
  const reactivatedSession = { Cookie: reactivatedLogin.headers.get('set-cookie').split(';')[0] };
  assert.equal((await adminApi('cuentas/estado', { id: managed.id, active: false }, reactivatedSession)).status, 400);
  assert.equal((await adminApi('cuentas/estado', { id: managed.id, active: false })).status, 200);
  const readLibrary = (query = '') => fetch(endpoint + 'biblioteca' + query, { headers: admin }).then(res => res.json());
  const assertExamMix = exam => {
    assert.equal(exam.questions.length, 8);
    assert.equal(new Set(exam.questions.map(question => question.prompt)).size, 8);
    assert.equal(exam.questions.filter(question => question.safety === true).length, 4);
    assert.equal(exam.questions.filter(question => question.safety === false).length, 4);
  };
  async function completeWithSafety(library, headers, courseId) {
    const courseUrl = endpoint + 'course?' + new URLSearchParams({ curso: courseId });
    const read = () => fetch(courseUrl, { headers }).then(res => res.json());
    const study = id => post('study', { id, course: courseId }, headers);
    const { first, modules, withoutSpecificSafety } = library.safety;
    const confirmModule = code => post('review-security', { code, course: courseId }, headers);
    const initial = await read();
    assert(initial.assessment.ready);
    const procedures = library.lessons.filter(lesson => !first.includes(lesson.id) && !modules[lesson.code].includes(lesson.id));
    assert(procedures.length);
    if (!first.every(id => initial.completed.includes(id))) {
      const protectedLesson = procedures[0];
      const preview = initial.lessons.find(lesson => lesson.id === protectedLesson.id);
      assert(preview.pending.some(id => first.includes(id)), courseId);
      assert(!preview.activity && !preview.picture, courseId);
      assert.equal((await study(protectedLesson.id)).status, 409, courseId);
      if (withoutSpecificSafety.length) assert.equal((await confirmModule(withoutSpecificSafety[0])).status, 409, courseId);
      if (protectedLesson.picture) assert.equal((await fetch(base + protectedLesson.picture.href, { headers })).status, 403, courseId);
    }
    for (const id of first) assert.equal((await study(id)).status, 200, courseId);
    for (const [code, checks] of Object.entries(modules)) {
      const procedure = procedures.find(lesson => lesson.code === code);
      if (procedure && checks.length) {
        assert.equal((await study(procedure.id)).status, 409, code);
        assert.deepEqual((await read()).lessons.find(lesson => lesson.id === procedure.id).pending, checks);
      }
      for (const id of checks) assert.equal((await study(id)).status, 200, code);
    }
    for (const code of withoutSpecificSafety) {
      const procedure = procedures.find(lesson => lesson.code === code);
      assert.equal((await study(procedure.id)).status, 409, code);
      const locked = (await read()).lessons.find(lesson => lesson.id === procedure.id);
      assert.deepEqual(locked.pending, []);
      assert(locked.moduleReview && !locked.activity);
      const result = await confirmModule(code);
      assert.equal(result.status, 200, code);
      assert((await result.json()).reviewedModules.includes(code));
    }
    assert.deepEqual((await read()).lessons, library.lessons);
    for (const lesson of library.lessons) {
      if (lesson.picture) assert.equal((await fetch(base + lesson.picture.href, { method: 'HEAD', headers })).status, 200, courseId);
      assert.equal((await study(lesson.id)).status, 200, courseId);
    }
    assertExamMix(await post('exam', { course: courseId }, headers).then(res => res.json()));
  }
  const library = await readLibrary();
  assert.equal(library.lessons.length, 23);
  assert(library.lessons.every(lesson => (lesson.activity.prompt || lesson.activity.scenarios?.length) &&
    (lesson.picture || lesson.reference) && !lesson.prompt && !lesson.options));
  assert.deepEqual(await readLibrary('?ruta=%2Flavadora%2F'), library);
  assert.equal((await fetch(base + '/capacitacion/recursos/6.jpg', { method: 'HEAD', headers: admin })).headers.get('content-type'), 'image/jpeg');
  const session = await fetch(base + '/api/administracion/sesion', { headers: admin }).then(res => res.json());
  assert.equal(session.person.name, 'ERICK ABAD MONSERRATE');
  assert.deepEqual(session.accounts.map(account => account.active), [true, false, false]);
  assert.equal((await fetch(base + '/api/v3/admin', { headers: admin })).status, 200);
  const preview = await fetch(endpoint + 'admin', { headers: admin }).then(res => res.json());
  assert.equal(preview.assignments.length, 0);
  const example = await fetch(endpoint + 'admin/ejemplo', { headers: admin }).then(res => res.json());
  assert(example.assignments.length >= 18);
  assert(example.student.result.passed);
  assert.equal(example.student.course.completed.length, example.student.course.lessons.length);
  assert(example.assignments.every(item => item.id.startsWith('ejemplo-')));
  assert.equal((await post('admin/ejemplo', { name: 'Ejemplo' }, admin)).status, 405);
  assert.equal((await fetch(endpoint + 'admin', { headers: admin }).then(res => res.json())).assignments.length, 0);
  assert.equal(preview.teaching[0].lessons.length, 23);
  assert.equal(preview.teaching[0].documents.length, 10);
  assert(preview.teaching[0].lessons.every(lesson => lesson.answer));
  assert.equal(preview.teaching[0].questionBank.length, 30);
  assert.deepEqual(new Set(preview.teaching[0].questionBank.map(question => question.code)),
    new Set(course.documents.map(document => document.code)));
  assert.deepEqual(preview.libraries.map(library => library.modules.length), [16, 6]);
  assert(preview.libraries[0].modules.some(module => module.href === '/l6/#manual/GYE-ENV-LOT-014'));
  assert.equal((await fetch(pdf, { method: 'HEAD', headers: admin })).headers.get('content-type'), 'application/pdf');
  assert.equal((await post('admin/assign', { ...subject, type: 'operario' }, admin)).status, 400);
  const registration = await post('admin/assign', subject, admin);
  assert.equal(registration.status, 201);
  const assignment = await registration.json();
  assert.match(assignment.code, /^(?:[A-F0-9]{4}-){3}[A-F0-9]{4}$/);
  const multiRegistration = await post('admin/assign', {
    ...subject, courses: ['lavadora-l1', 'llenadora-l7']
  }, admin);
  assert.equal(multiRegistration.status, 201);
  const multiAssignment = await multiRegistration.json();
  const multiLogin = await post('enter', { code: multiAssignment.code, cedula: subject.cedula });
  assert.equal(multiLogin.status, 200);
  const multiSession = { Cookie: multiLogin.headers.get('set-cookie').split(';')[0] };
  assert.equal((await fetch(endpoint + 'course?curso=llenadora-l7', { headers: multiSession })
    .then(res => res.json())).assigned, true);
  const duplicate = await post('admin/assign', { ...subject, type: 'operario', shart: 'FAKE-123' }, admin).then(res => res.json());
  assert.notEqual(assignment.code, duplicate.code);
  const collaborator = await post('admin/assign', { ...subject, type: 'colaborador', shart: 'NO-APLICA' }, admin);
  assert.equal(collaborator.status, 201);
  const collaboratorId = (await collaborator.json()).id;
  assert.equal((await post('enter', { code: assignment.code, cedula: '9999999102' })).status, 401);
  assert.equal((await post('enter', { code: 'DEAD-BEEF-DEAD-BEEF', cedula: subject.cedula })).status, 401);
  const login = await post('enter', { code: assignment.code, cedula: subject.cedula });
  assert.equal(login.status, 200);
  const setCookie = login.headers.get('set-cookie');
  assert.match(setCookie, /HttpOnly; SameSite=Strict/);
  const authorized = { Cookie: setCookie.split(';')[0] };
  for (const route of ['/bibliotecas/', '/herramientas/', '/l6/', '/l7/']) {
    const accessible = await fetch(base + route, { redirect: 'manual', headers: authorized });
    if (route === '/bibliotecas/' || route === '/herramientas/') {
      assert.equal(accessible.status, 303, route);
      assert.equal(accessible.headers.get('location'), '/capacitacion/#biblioteca');
    } else assert.equal(accessible.status, 303, route);
  }
  const participantLibrary = await fetch(endpoint + 'biblioteca', { headers: authorized }).then(res => res.json());
  assert.equal(participantLibrary.courseId, course.id);
  assert.equal(participantLibrary.documents.length, 10);
  const participantCatalog = await fetch(endpoint + 'catalog', { headers: authorized }).then(res => res.json());
  assert.deepEqual(participantCatalog.map(item => item.id), [course.id]);
  assert.equal((await fetch(endpoint + 'biblioteca?ruta=%2Fllenadora%2Fl7%2F', { headers: authorized })).status, 403);
  assert.equal((await fetch(endpoint + 'course?curso=llenadora-l7', { headers: authorized })).status, 403);
  assert.equal((await post('study', { id: 1, course: 'llenadora-l7' }, authorized)).status, 403);
  assert.equal((await fetch(base + '/content/catalog.js', { headers: authorized })).status, 401);
  assert.equal((await fetch(base + '/capacitacion/recursos/herramientas-amoladora/1.jpg', { headers: authorized })).status, 403);
  assert.equal((await fetch(base + '/capacitacion/recursos/lavadora-l6/6.jpg', { headers: authorized })).status, 200);
  const enrolled = await login.json();
  assert.equal(enrolled.lessons.length, 23);
  assert.deepEqual(enrolled.lessons[0], library.lessons[0]);
  assert(enrolled.lessons.filter(lesson => lesson.code !== 'GYE-ENV-LOT-209').every(lesson =>
    enrolled.safety.first.every(id => lesson.pending.includes(id)) && !lesson.activity));
  assert.equal(enrolled.documents.length, 10);
  assert.deepEqual(enrolled.assessment, { questionCount: 30, bankComplete: true, safetyCount: 10, examSafetyCount: 4, ready: true, assigned: true });
  assert(!JSON.stringify(enrolled).includes(subject.cedula));
  const operator = await post('enter', { code: duplicate.code, cedula: subject.cedula }).then(res => res.json());
  assert.deepEqual(operator.lessons, enrolled.lessons);
  assert.equal((await fetch(pdf, { method: 'HEAD', headers: authorized })).status, 401);
  assert(enrolled.documents.every(document => !Object.hasOwn(document, 'filename') && !Object.hasOwn(document, 'pdfHref')));
  assert.equal((await post('exam', {}, authorized)).status, 409);
  assert.equal((await post('study', { id: 99 }, authorized)).status, 400);
  const moduleCode = 'GYE-ENV-LOT-209';
  assert.equal((await post('exam', { module: moduleCode }, authorized)).status, 400);
  assert.equal((await post('exam', { module: 'BUC-501037' }, authorized)).status, 400);
  assert.equal((await post('study', { id: 7 }, authorized)).status, 409);
  assert.equal((await post('study', { id: 6 }, authorized)).status, 200);
  assert.equal((await post('study', { id: 7 }, authorized)).status, 409);
  assert.equal((await post('review-security', { code: 'GYE-ENV-SOP-217' }, authorized)).status, 409);
  for (const id of [24, 25, 26, 27]) assert.equal((await post('study', { id }, authorized)).status, 200);
  assert.equal((await post('review-security', { code: 'GYE-ENV-SOP-217' }, authorized)).status, 409);
  assert.equal((await post('study', { id: 28 }, authorized)).status, 200);
  assert.equal((await post('review-security', { code: 'GYE-ENV-SOP-217' }, authorized)).status, 200);
  assert.equal((await post('exam', {}, authorized)).status, 409);
  assert.equal((await post('exam', { course: 'llenadora-l6' }, authorized)).status, 403);
  const addedCourses = await post('admin/add-courses', { id: assignment.id, courses: ['llenadora-l6'] }, admin);
  assert.equal(addedCourses.status, 200);
  assert.equal((await addedCourses.json()).courses.filter(item => item.id === 'llenadora-l6').length, 1);
  const extraCourse = await fetch(endpoint + 'course?curso=llenadora-l6', { headers: authorized }).then(res => res.json());
  assert.equal(extraCourse.courseId, 'llenadora-l6');
  assert.equal(extraCourse.assigned, true);
  assert(extraCourse.assessment.ready);
  assert(extraCourse.documents.length > 1);
  assert(extraCourse.documents.every(document => Array.isArray(document.lines)));
  assert.deepEqual(new Set(preview.teaching.find(item => item.id === extraCourse.courseId).questionBank.map(question => question.code)),
    new Set(extraCourse.documents.map(document => document.code)));
  await completeWithSafety(await readLibrary('?ruta=%2Fllenadora%2Fl6%2F'), authorized, extraCourse.courseId);
  await completeWithSafety(await readLibrary('?ruta=%2Fllenadora%2Fl7%2F'), multiSession, 'llenadora-l7');
  const courseExam = await post('exam', { course: extraCourse.courseId }, authorized).then(res => res.json());
  assert.equal(courseExam.questions.length, 8);
  assert.equal(new Set(courseExam.questions.map(question => question.prompt)).size, 8);
  assert.deepEqual(
    (await post('exam', { course: extraCourse.courseId }, authorized).then(res => res.json())).questions,
    courseExam.questions
  );
  const courseQuestions = preview.teaching.find(item => item.id === extraCourse.courseId).questionBank;
  const courseAnswers = courseExam.questions.map(question =>
    question.options.indexOf(courseQuestions.find(item => item.prompt === question.prompt && item.code === question.code).answer));
  const courseSubmission = {
    course: extraCourse.courseId, examId: courseExam.id, answers: courseAnswers
  };
  const courseResult = await post('finish', courseSubmission, authorized).then(res => res.json());
  assert.deepEqual([courseResult.score, courseResult.passed, courseResult.answers.length], [100, true, 8]);
  assert.equal((await post('finish', courseSubmission, authorized).then(res => res.json())).id, courseExam.id);
  const nextCourseExam = await post('exam', { course: extraCourse.courseId }, authorized).then(res => res.json());
  assert.equal(nextCourseExam.questions.length, 8);
  assert.notEqual(nextCourseExam.id, courseExam.id);
  const afterCourseExam = await fetch(endpoint + 'course?curso=llenadora-l6', { headers: authorized }).then(res => res.json());
  assert.equal(afterCourseExam.attempts.length, 1);
  for (const code of library.safety.withoutSpecificSafety) {
    assert.equal((await post('review-security', { code }, authorized)).status, 200);
  }
  await Promise.all(course.lessons.map(async lesson => {
    assert.equal((await post('study', { id: lesson.id }, authorized)).status, 200);
  }));
  assert.equal((await post('study', { id: 6 }, authorized).then(res => res.json())).completed.length, 23);
  const exam = await post('exam', {}, authorized).then(res => res.json());
  assert.equal(exam.questions.length, 8);
  assert.equal((await post('exam', {}, authorized).then(res => res.json())).id, exam.id);
  assert(exam.questions.every(question => !Object.hasOwn(question, 'expected')));
  const washerBank = preview.teaching.find(item => item.id === course.id).questionBank;
  const correct = item => item.questions.map(question =>
    question.options.indexOf(washerBank.find(answer => answer.prompt === question.prompt && answer.code === question.code).answer));
  assertExamMix(exam);
  const wrong = correct(exam).map((option, index) => (option + 1) % exam.questions[index].options.length);
  const fail = await post('finish', { examId: exam.id, answers: wrong }, authorized).then(res => res.json());
  assert.deepEqual([fail.score, fail.passed], [0, false]);
  const retry = await post('exam', {}, authorized).then(res => res.json());
  const submitted = { examId: retry.id, answers: correct(retry) };
  const pass = await post('finish', submitted, authorized).then(res => res.json());
  assert.deepEqual([pass.score, pass.passed], [100, true]);
  assert.equal((await post('finish', submitted, authorized).then(res => res.json())).id, retry.id);
  const dashboard = await fetch(endpoint + 'admin', { headers: admin }).then(res => res.json());
  assert.deepEqual(dashboard.assignments.filter(item => [collaboratorId, duplicate.id].includes(item.id)).map(item => [item.type, item.shart]),
    [['colaborador', 'FAKE-123'], ['colaborador', 'NO-APLICA']]);
  assert.deepEqual(dashboard.assignments.find(item => item.id === assignment.id).attempts.map(item => item.score), [0, 100, 100]);
  assert.deepEqual(dashboard.assignments.find(item => item.id === assignment.id).attempts.map(item => item.courseId),
    ['lavadora-l6', 'lavadora-l6', 'llenadora-l6']);
  assert.equal(dashboard.assignments.find(item => item.id === assignment.id).moduleAttempts.length, 0);
  for (const prefix of ['', '/l7']) {
    const sample = await fetch(base + prefix + '/api/v3/attempts', {
      method: 'POST', headers: { 'Content-Type': 'application/json', ...admin },
      body: JSON.stringify({
        cn: 'PRUEBA-CN', name: 'Historial ficticio', code: 'GYE-ENV-LOT-014', key: 'aaaaaaaaaaaaaaaa',
        seconds: 14, answers: Array.from({ length: 10 }, (_, id) => ({ id, option: 0 }))
      })
    });
    assert.equal(sample.status, 200);
  }
  const global = await fetch(endpoint + 'admin', { headers: admin }).then(res => res.json());
  assert.deepEqual(global.history.map(item => item.scope), ['Llenadora L6', 'Llenadora L7']);
  assert.deepEqual(global.history.map(item => item.courseId), ['llenadora-l6', 'llenadora-l7']);
  assert(global.history.every(item => item.answers.length === 10));
  const disk = await fs.readFile(path.join(temporary, 'capacitaciones.json'), 'utf8');
  assert(!disk.includes(subject.cedula) && !disk.includes(assignment.code) && !disk.includes(authorized.Cookie.split('=')[1]));
  const replacement = await post('admin/code', { id: assignment.id }, admin).then(res => res.json());
  assert.notEqual(replacement.code, assignment.code);
  assert.equal((await fetch(endpoint + 'course', { headers: authorized })).status, 401);
  assert.equal((await post('enter', { code: assignment.code, cedula: subject.cedula })).status, 401);
  const resumedLogin = await post('enter', { code: replacement.code, cedula: subject.cedula });
  const resumed = await resumedLogin.json();
  const resumedSession = { Cookie: resumedLogin.headers.get('set-cookie').split(';')[0] };
  assert.equal(resumed.completed.length, 23);
  assert.equal(resumed.attempts.length, 2);

  const pasteurizerLibrary = await readLibrary('?' + new URLSearchParams({ ruta: pasteurizer.libraryPath }));
  assert.equal(pasteurizerLibrary.libraryTitle, 'PTE Pasteurizadora L1');
  assert.equal(pasteurizerLibrary.lessons.length, 10);
  assert.deepEqual(pasteurizerLibrary.safety.first, [8, 9, 10, 1, 2, 3]);
  for (const id of pasteurizerLibrary.safety.first) {
    const { activity } = pasteurizerLibrary.lessons.find(item => item.id === id);
    assert.equal(activity.scenarios.length, 2);
    for (const scenario of activity.scenarios) {
      assert(scenario.choices[scenario.correct]?.[1], scenario.title);
      assert.equal(new Set(scenario.choices.map(([, feedback]) => feedback)).size, scenario.choices.length);
    }
  }
  assert.equal(pasteurizerLibrary.documents.find(item => item.code === 'BOY-500581').origin, 'Cervecería de Boyacá');
  assert(preview.teaching.find(item => item.id === pasteurizer.id).questionBank.filter(item => item.code === 'BOY-500581' && item.safety).length >= 3);
  assert(!Object.hasOwn(pasteurizerLibrary.documents[0], 'filename'));
  assert.equal((await fetch(base + pasteurizer.libraryPath, { headers: admin })).status, 200);
  for (const lesson of pasteurizerLibrary.lessons.filter(item => item.picture)) {
    assert.equal((await fetch(base + lesson.picture.href, { method: 'HEAD', headers: admin })).headers.get('content-type'), 'image/jpeg');
  }
  const pasteurizerSource = pasteurizer.documents[0];
  const pasteurizerPdf = base + '/capacitacion/documentos/' + pasteurizerSource.code + '.pdf';
  const pasteurizerDocuments = path.join(process.env.PRIVATE_DOCUMENTS_DIR, pasteurizer.directory, 'documentos');
  await fs.mkdir(pasteurizerDocuments, { recursive: true });
  await fs.writeFile(path.join(pasteurizerDocuments, pasteurizerSource.filename), 'Original ficticio de Pasteurizadora');
  await fs.writeFile(path.join(pasteurizerDocuments, 'BOY-500581.pdf'), 'Original ficticio de LOTOTO');
  const newAssignment = await post('admin/assign', { ...subject, course: pasteurizer.id }, admin).then(res => res.json());
  const pasteurizerLogin = await post('enter', { code: newAssignment.code, cedula: subject.cedula });
  assert.equal(pasteurizerLogin.status, 200);
  const pasteurizerSession = { Cookie: pasteurizerLogin.headers.get('set-cookie').split(';')[0] };
  const pasteurizerCourse = await pasteurizerLogin.json();
  assert(pasteurizerCourse.assessment.ready);
  assert.equal((await fetch(pasteurizerPdf, { headers: pasteurizerSession })).status, 401);
  const lototoPdf = base + '/capacitacion/documentos/BOY-500581.pdf';
  assert.equal((await fetch(lototoPdf, { headers: pasteurizerSession })).status, 401);
  assert.equal((await fetch(lototoPdf, { headers: admin }).then(res => res.text())), 'Original ficticio de LOTOTO');
  assert.equal((await fetch(pasteurizerPdf, { headers: admin }).then(res => res.text())), 'Original ficticio de Pasteurizadora');
  assert.equal((await post('exam', {}, pasteurizerSession)).status, 409);
  await completeWithSafety(pasteurizerLibrary, pasteurizerSession, pasteurizer.id);
  const pasteurizerExam = await post('exam', {}, pasteurizerSession).then(res => res.json());
  assert.equal(pasteurizerExam.questions.length, 8);
  assert.equal(new Set(pasteurizerExam.questions.map(item => item.prompt)).size, 8);
  const updated = await fetch(endpoint + 'admin', { headers: admin }).then(res => res.json());
  assert.equal(updated.assignments.find(item => item.id === newAssignment.id).scope, 'Pasteurizadora L1');
  assert(updated.catalog.some(item => item.id === washerL1.id && item.lessons === 11));
  const washerL1Library = await readLibrary('?ruta=%2Flavadora%2Fl1%2F');
  assert.equal(washerL1Library.sourceLine, 'Línea 1');
  assert.equal(washerL1Library.documents[0].code, 'GYE-ENV-SWI-1014');
  assert.equal(washerL1Library.lessons.length, 11);
  assert.deepEqual(washerL1Library.safety.first, [9, 10, 11, 1]);
  assert(washerL1Library.documents.find(item => item.code === 'GYE-ENV-LOT-009').embeddedSafety);
  assert.deepEqual(washerL1Library.lessons.filter(item => item.code === 'GYE-ENV-LOT-009')
    .map(item => [item.page, item.activity.scenarios.length]), [[1, 2], [2, 2], [3, 2]]);
  const lineOneAssignment = await post('admin/assign', { ...subject, course: washerL1.id }, admin).then(res => res.json());
  const lineOneLogin = await post('enter', { code: lineOneAssignment.code, cedula: subject.cedula });
  assert.equal(lineOneLogin.status, 200);
  const lineOneSession = { Cookie: lineOneLogin.headers.get('set-cookie').split(';')[0] };
  assert.equal((await post('exam', {}, lineOneSession)).status, 409);
  await completeWithSafety(washerL1Library, lineOneSession, washerL1.id);
  const lineOneExam = await post('exam', {}, lineOneSession).then(res => res.json());
  assert.equal(lineOneExam.questions.length, 8);
  const lineOneBank = questionsForCourse(washerL1);
  const lineOneAnswers = lineOneExam.questions.map(question => question.options.indexOf(
    lineOneBank.find(answer => answer.code === question.code && answer.prompt === question.prompt).options[0]));
  const lineOneResult = await post('finish', { examId: lineOneExam.id, answers: lineOneAnswers }, lineOneSession).then(res => res.json());
  assert.equal(lineOneResult.passed, true);
  assert(lineOneBank.filter(item => item.code === 'GYE-ENV-LOT-009' && item.safety).length >= 3);
  const lottoL1 = base + '/capacitacion/documentos/GYE-ENV-LOT-009.pdf?curso=lavadora-l1';
  const originalL1Dir = path.join(process.env.PRIVATE_DOCUMENTS_DIR, 'Lavadora', 'L1', 'documentos');
  await fs.mkdir(originalL1Dir, { recursive: true });
  await fs.writeFile(path.join(originalL1Dir, 'GYE-ENV-LOT-009.pdf'), 'Original ficticio de SAM y LOTOTO L1');
  assert.equal((await fetch(lottoL1, { headers: lineOneSession })).status, 401);
  assert.equal(await fetch(lottoL1, { headers: admin }).then(res => res.text()), 'Original ficticio de SAM y LOTOTO L1');
  assert.equal((await fetch(base + '/capacitacion/documentos/GYE-ENV-SWI-1014.pdf', { headers: lineOneSession })).status, 401);

  const toolsGroup = await readLibrary('?ruta=%2Fherramientas%2F');
  assert.deepEqual(toolsGroup.documents.map(document => document.code), [
    'MEX-506191', 'BUC-501037', 'TUX-MTO-1998', 'BDR-500730', 'CMT-501267', 'CMT-501266', 'CYM-MAN-321', 'BAQ-502762'
  ]);
  assert.equal(toolsGroup.lessons.length, 41);
  const toolsLibrary = await readLibrary('?ruta=%2Fherramientas%2Ftaladro%2F');
  assert.equal(toolsLibrary.documents[0].code, 'MEX-506191');
  assert.deepEqual(toolsLibrary.documents[0].lines, []);
  assert.equal(toolsLibrary.lessons.length, 7);
  assert(!Object.hasOwn(toolsLibrary.documents[0], 'filename'));
  const toolsDirectory = path.join(process.env.PRIVATE_DOCUMENTS_DIR, 'Herramientas', 'Taladro', 'documentos');
  await fs.mkdir(toolsDirectory, { recursive: true });
  await fs.writeFile(path.join(toolsDirectory, 'MEX-506191.pdf'), 'Original ficticio de Herramientas');
  const toolsPdf = base + '/capacitacion/documentos/MEX-506191.pdf';
  assert.equal((await fetch(toolsPdf)).status, 401);
  assert.equal(await fetch(toolsPdf, { headers: admin }).then(res => res.text()), 'Original ficticio de Herramientas');
  const toolsAssignment = await post('admin/assign', { ...subject, course: 'herramientas-taladro' }, admin).then(res => res.json());
  const toolsLogin = await post('enter', { code: toolsAssignment.code, cedula: subject.cedula });
  assert.equal(toolsLogin.status, 200);
  const toolsSession = { Cookie: toolsLogin.headers.get('set-cookie').split(';')[0] };
  assert.equal((await fetch(toolsPdf, { headers: toolsSession })).status, 401);
  assert.equal((await post('exam', {}, toolsSession)).status, 409);
  await completeWithSafety(toolsLibrary, toolsSession, 'herramientas-taladro');

  const electricalLibrary = await readLibrary('?ruta=%2Fherramientas%2Felectricas%2F');
  assert.equal(electricalLibrary.documents[0].origin, 'Bucaramanga');
  assert.equal(electricalLibrary.lessons.length, 10);
  const electricalDirectory = path.join(process.env.PRIVATE_DOCUMENTS_DIR, 'Herramientas', 'Electricas', 'documentos');
  await fs.mkdir(electricalDirectory, { recursive: true });
  await fs.writeFile(path.join(electricalDirectory, 'BUC-501037.pdf'), 'Original ficticio de Bucaramanga');
  const electricalPdf = base + '/capacitacion/documentos/BUC-501037.pdf';
  assert.equal((await fetch(electricalPdf)).status, 401);
  assert.equal(await fetch(electricalPdf, { headers: admin }).then(res => res.text()), 'Original ficticio de Bucaramanga');
  const electricalAssignment = await post('admin/assign', { ...subject, course: 'herramientas-electricas' }, admin).then(res => res.json());
  const electricalLogin = await post('enter', { code: electricalAssignment.code, cedula: subject.cedula });
  assert.equal(electricalLogin.status, 200);
  const electricalSession = { Cookie: electricalLogin.headers.get('set-cookie').split(';')[0] };
  assert.equal((await fetch(electricalPdf, { headers: electricalSession })).status, 401);
  assert.equal((await post('exam', {}, electricalSession)).status, 409);
  await completeWithSafety(electricalLibrary, electricalSession, 'herramientas-electricas');

  const grinderLibrary = await readLibrary('?ruta=%2Fherramientas%2Famoladora%2F');
  assert.deepEqual(grinderLibrary.documents.map(document => document.origin), ['Tuxtepec', 'Dante Robino']);
  assert.equal(grinderLibrary.lessons.length, 8);
  assert.equal(grinderLibrary.lessons.filter(lesson => lesson.code === 'BDR-500730').length, 3);
  const grinderDirectory = path.join(process.env.PRIVATE_DOCUMENTS_DIR, 'Herramientas', 'Amoladora', 'documentos');
  await fs.mkdir(grinderDirectory, { recursive: true });
  for (const { code } of grinderLibrary.documents) {
    await fs.writeFile(path.join(grinderDirectory, code + '.pdf'), code);
    assert.equal((await fetch(base + '/capacitacion/documentos/' + code + '.pdf')).status, 401);
    assert.equal(await fetch(base + '/capacitacion/documentos/' + code + '.pdf', { headers: admin }).then(res => res.text()), code);
  }
  const grinderAssignment = await post('admin/assign', { ...subject, course: 'herramientas-amoladora' }, admin).then(res => res.json());
  const grinderLogin = await post('enter', { code: grinderAssignment.code, cedula: subject.cedula });
  assert.equal(grinderLogin.status, 200);
  const grinderSession = { Cookie: grinderLogin.headers.get('set-cookie').split(';')[0] };
  assert.equal((await post('exam', {}, grinderSession)).status, 409);
  await completeWithSafety(grinderLibrary, grinderSession, 'herramientas-amoladora');

  const millLibrary = await readLibrary('?ruta=%2Fherramientas%2Ffresadora%2F');
  assert.deepEqual(millLibrary.documents.map(document => document.code), ['CMT-501267', 'CMT-501266']);
  assert.equal(millLibrary.lessons.length, 7);
  const millAssignment = await post('admin/assign', { ...subject, course: 'herramientas-fresadora' }, admin).then(res => res.json());
  const millLogin = await post('enter', { code: millAssignment.code, cedula: subject.cedula });
  assert.equal(millLogin.status, 200);
  const millSession = { Cookie: millLogin.headers.get('set-cookie').split(';')[0] };
  assert.equal((await post('exam', {}, millSession)).status, 409);
  await completeWithSafety(millLibrary, millSession, 'herramientas-fresadora');

  const weldingLibrary = await readLibrary('?ruta=%2Fherramientas%2Fsoldadura%2F');
  assert.deepEqual(weldingLibrary.documents.map(document => document.origin), ['Cebadas y Maltas', 'Barranquilla']);
  assert.equal(weldingLibrary.lessons.length, 9);
  const weldingAssignment = await post('admin/assign', { ...subject, course: 'herramientas-soldadura' }, admin).then(res => res.json());
  const weldingLogin = await post('enter', { code: weldingAssignment.code, cedula: subject.cedula });
  assert.equal(weldingLogin.status, 200);
  const weldingSession = { Cookie: weldingLogin.headers.get('set-cookie').split(';')[0] };
  assert.equal((await post('exam', {}, weldingSession)).status, 409);
  await completeWithSafety(weldingLibrary, weldingSession, 'herramientas-soldadura');
  const weldingDirectory = path.join(process.env.PRIVATE_DOCUMENTS_DIR, 'Herramientas', 'Soldadura', 'documentos');
  await fs.mkdir(weldingDirectory, { recursive: true });
  for (const { code } of weldingLibrary.documents) {
    await fs.writeFile(path.join(weldingDirectory, code + '.pdf'), code);
    const url = base + '/capacitacion/documentos/' + code + '.pdf';
    assert.equal((await fetch(url, { headers: weldingSession })).status, 401);
    assert.equal(await fetch(url, { headers: admin }).then(res => res.text()), code);
  }
  const { createAdminAuth } = require('./admin-auth');
  const otherPassword = 'contraseña-ficticia-de-segunda-cuenta';
  await createAdminAuth(temporary).provision('nelson', otherPassword);
  const deletion = { id: assignment.id, password: process.env.ADMIN_ERICK_PASSWORD };
  assert.equal((await post('admin/delete', deletion, resumedSession)).status, 401);
  assert.equal((await post('admin/delete', { ...deletion, password: otherPassword }, admin)).status, 403);
  assert.equal((await fetch(endpoint + 'course', { headers: resumedSession })).status, 200);
  assert.equal((await post('admin/delete', deletion, admin)).status, 200);
  assert.equal((await fetch(endpoint + 'course', { headers: resumedSession })).status, 401);
  assert.equal((await fetch(base + '/capacitacion/recursos/lavadora-l6/6.jpg', { headers: resumedSession })).status, 403);
  assert.equal((await post('enter', { code: replacement.code, cedula: subject.cedula })).status, 401);
  const remaining = await fetch(endpoint + 'admin', { headers: admin }).then(res => res.json());
  assert(!remaining.assignments.some(item => item.id === assignment.id));
  assert(remaining.assignments.some(item => item.id === duplicate.id));
  assert.equal((await fetch(base + '/api/administracion/salir', {
    method: 'POST', headers: { 'Content-Type': 'application/json', ...admin }, body: '{}'
  })).status, 200);
  assert.equal((await fetch(endpoint + 'admin', { headers: admin })).status, 401);
});
