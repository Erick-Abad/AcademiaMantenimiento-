const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { test } = require('node:test');
const [course] = require('../../Lavadora/L6/curso');

test('Lavadora L6 references all 18 guide rows and all 10 unchanged PDFs', async () => {
  assert.deepEqual(course.lessons.map(lesson => lesson.id), Array.from({ length: 18 }, (_, i) => i + 6));
  assert.equal(course.documents.length, 10);
  assert.deepEqual(new Set(course.lessons.map(lesson => lesson.code)), new Set(course.documents.map(document => document.code)));
  for (const lesson of course.lessons) {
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
  const library = await fetch(endpoint + 'biblioteca').then(res => res.json());
  assert.equal(library.lessons.length, 18);
  assert(library.lessons.every(lesson => lesson.activity.prompt && lesson.picture && !lesson.prompt && !lesson.options));
  assert.equal((await fetch(base + '/capacitacion/recursos/6.jpg', { method: 'HEAD' })).headers.get('content-type'), 'image/jpeg');
  assert.equal((await fetch(base + '/api/administracion/sesion')).status, 401);
  assert.equal((await fetch(base + '/api/v3/admin')).status, 401);
  assert.equal((await post('admin/assign', subject)).status, 401);
  assert.equal((await fetch(pdf, { method: 'HEAD' })).status, 401);
  assert.equal((await signIn('erick', 'clave-equivocada')).status, 401);
  assert.equal((await signIn('nelson', process.env.ADMIN_ERICK_PASSWORD)).status, 401);
  const adminLogin = await signIn('erick', process.env.ADMIN_ERICK_PASSWORD);
  assert.equal(adminLogin.status, 200);
  const admin = { Cookie: adminLogin.headers.get('set-cookie').split(';')[0] };
  const session = await fetch(base + '/api/administracion/sesion', { headers: admin }).then(res => res.json());
  assert.equal(session.person.name, 'ERICK ABAD MONSERRATE');
  assert.deepEqual(session.accounts.map(account => account.active), [true, false]);
  assert.equal((await fetch(base + '/api/v3/admin', { headers: admin })).status, 200);
  const preview = await fetch(endpoint + 'admin', { headers: admin }).then(res => res.json());
  assert.equal(preview.assignments.length, 0);
  assert.equal(preview.teaching[0].lessons.length, 18);
  assert.equal(preview.teaching[0].documents.length, 10);
  assert(preview.teaching[0].lessons.every(lesson => lesson.answer));
  assert.deepEqual(preview.libraries.map(library => library.modules.length), [16, 6]);
  assert(preview.libraries[0].modules.some(module => module.href === '/l6/#manual/GYE-ENV-LOT-014'));
  assert.equal((await fetch(pdf, { method: 'HEAD', headers: admin })).headers.get('content-type'), 'application/pdf');
  assert.equal((await post('admin/assign', { ...subject, type: 'operario' }, admin)).status, 400);
  const registration = await post('admin/assign', subject, admin);
  assert.equal(registration.status, 201);
  const assignment = await registration.json();
  assert.match(assignment.code, /^(?:[A-F0-9]{4}-){3}[A-F0-9]{4}$/);
  const duplicate = await post('admin/assign', { ...subject, type: 'operario', shart: 'FAKE-123' }, admin).then(res => res.json());
  assert.notEqual(assignment.code, duplicate.code);
  assert.equal((await post('enter', { code: assignment.code, cedula: '9999999102' })).status, 401);
  const login = await post('enter', { code: assignment.code, cedula: subject.cedula });
  assert.equal(login.status, 200);
  const setCookie = login.headers.get('set-cookie');
  assert.match(setCookie, /HttpOnly; SameSite=Strict/);
  const authorized = { Cookie: setCookie.split(';')[0] };
  const enrolled = await login.json();
  assert.equal(enrolled.lessons.length, 18);
  assert.deepEqual(enrolled.lessons, library.lessons);
  assert.equal(enrolled.documents.length, 10);
  assert(!JSON.stringify(enrolled).includes(subject.cedula));
  const operator = await post('enter', { code: duplicate.code, cedula: subject.cedula }).then(res => res.json());
  assert.deepEqual(operator.lessons, library.lessons);
  assert.equal((await fetch(pdf, { method: 'HEAD', headers: authorized })).status, 401);
  assert(enrolled.documents.every(document => !Object.hasOwn(document, 'filename')));
  assert.equal((await post('exam', {}, authorized)).status, 409);
  assert.equal((await post('study', { id: 99 }, authorized)).status, 400);
  await Promise.all(course.lessons.map(async lesson => {
    assert.equal((await post('study', { id: lesson.id }, authorized)).status, 200);
  }));
  assert.equal((await post('study', { id: 6 }, authorized).then(res => res.json())).completed.length, 18);
  const exam = await post('exam', {}, authorized).then(res => res.json());
  assert.equal(exam.questions.length, 18);
  assert.equal((await post('exam', {}, authorized).then(res => res.json())).id, exam.id);
  assert(exam.questions.every(question => !Object.hasOwn(question, 'expected')));
  const correct = item => item.questions.map((question, i) => question.options.indexOf(course.lessons[i].options[0]));
  const wrong = correct(exam).map(option => (option + 1) % 4);
  const fail = await post('finish', { examId: exam.id, answers: wrong }, authorized).then(res => res.json());
  assert.deepEqual([fail.score, fail.passed], [0, false]);
  const retry = await post('exam', {}, authorized).then(res => res.json());
  const submitted = { examId: retry.id, answers: correct(retry) };
  const pass = await post('finish', submitted, authorized).then(res => res.json());
  assert.deepEqual([pass.score, pass.passed], [100, true]);
  assert.equal((await post('finish', submitted, authorized).then(res => res.json())).id, retry.id);
  const dashboard = await fetch(endpoint + 'admin', { headers: admin }).then(res => res.json());
  assert.deepEqual(dashboard.assignments.find(item => item.id === assignment.id).attempts.map(item => item.score), [0, 100]);
  for (const prefix of ['', '/l7']) {
    const sample = await fetch(base + prefix + '/api/v3/attempts', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        cn: 'PRUEBA-CN', name: 'Historial ficticio', code: 'GYE-ENV-LOT-014', key: 'aaaaaaaaaaaaaaaa',
        seconds: 14, answers: Array.from({ length: 10 }, (_, id) => ({ id, option: 0 }))
      })
    });
    assert.equal(sample.status, 200);
  }
  const global = await fetch(endpoint + 'admin', { headers: admin }).then(res => res.json());
  assert.deepEqual(global.history.map(item => item.scope), ['Llenadora L6', 'Llenadora L7']);
  assert(global.history.every(item => item.answers.length === 10));
  const disk = await fs.readFile(path.join(temporary, 'capacitaciones.json'), 'utf8');
  assert(!disk.includes(subject.cedula) && !disk.includes(assignment.code) && !disk.includes(authorized.Cookie.split('=')[1]));
  const replacement = await post('admin/code', { id: assignment.id }, admin).then(res => res.json());
  assert.notEqual(replacement.code, assignment.code);
  assert.equal((await fetch(endpoint + 'course', { headers: authorized })).status, 401);
  assert.equal((await post('enter', { code: assignment.code, cedula: subject.cedula })).status, 401);
  const resumed = await post('enter', { code: replacement.code, cedula: subject.cedula }).then(res => res.json());
  assert.equal(resumed.completed.length, 18);
  assert.equal(resumed.attempts.length, 2);
  assert.equal((await fetch(base + '/api/administracion/salir', {
    method: 'POST', headers: { 'Content-Type': 'application/json', ...admin }, body: '{}'
  })).status, 200);
  assert.equal((await fetch(endpoint + 'admin', { headers: admin })).status, 401);
});
