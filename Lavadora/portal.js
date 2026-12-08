'use strict';

const app = document.getElementById('app');
const libraryView = globalThis.AcademiaBiblioteca;
const safe = value => String(value ?? '').replace(/[&<>"']/g, symbol => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[symbol]));
const readableDate = value => value ? new Date(value).toLocaleString('es-EC', { timeZone: 'America/Guayaquil' }) : '—';
const typeLabel = value => value === 'operario' ? 'Operario CN' : 'Contratista';
const sourceLink = (code, page) => '/capacitacion/documentos/' + encodeURIComponent(code) + '.pdf' + (page ? '#page=' + page : '');
let adminData;
let adminSession;
let examId;
let studyCourse;
const adminPage = location.pathname === '/administracion/';
const libraryPage = !adminPage && location.pathname !== '/capacitacion/';
const chapterLink = (code, index) => '#capitulo/' + encodeURIComponent(code) + '/' + index;
const sections = [
  ['resumen', 'Resumen'],
  ['ensenanzas', 'Enseñanzas'],
  ['preparar', 'Preparar enseñanza'],
  ['asignaciones', 'Asignaciones'],
  ['evaluaciones', 'Evaluaciones'],
  ['cuentas', 'Administradores']
];

async function readApi(path, body) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const response = await fetch(path, {
    method: body === undefined ? 'GET' : 'POST', headers,
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const value = await response.json();
  if (!response.ok) throw Object.assign(new Error(value.error || 'No se pudo completar la operación.'), { status: response.status });
  return value;
}
const request = (route, body) => readApi('/api/capacitacion/' + route, body);
const authRequest = (route, body) => readApi('/api/administracion/' + route, body);

function show(content) {
  app.innerHTML = content;
  app.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function feedback(form, message) {
  const target = form.querySelector('[role="status"]') || app.querySelector('[role="status"]');
  if (target) target.textContent = message;
}

function table(headers, rows) {
  return '<div class="scroll"><table><thead><tr>' + headers.map(heading => '<th scope="col">' + safe(heading) + '</th>').join('') +
    '</tr></thead><tbody>' + (rows.length ? rows.join('') : '<tr><td colspan="' + headers.length + '">Sin registros.</td></tr>') + '</tbody></table></div>';
}

function row(values) {
  return '<tr>' + values.map(value => '<td>' + safe(value) + '</td>').join('') + '</tr>';
}

function enterPage() {
  show('<section class="panel narrow"><h1>Acceso del participante</h1>' +
    '<p class="training-intro">Ingresa tu código y cédula para abrir las clases y la evaluación de tu curso asignado.</p>' +
    '<form id="enter"><label>Código de acceso<input name="code" maxlength="19" autocomplete="off" required></label>' +
    '<label>Cédula<input name="cedula" inputmode="numeric" pattern="[0-9]{6,20}" maxlength="20" type="password" required></label>' +
    '<p class="feedback training-error" role="status"></p><button class="primary">Validar e ingresar</button></form>' +
    '<p><a href="/#bibliotecas">Ver bibliotecas de estudio</a></p></section>');
}

function lessonBody(lesson) {
  const { activity, picture } = lesson;
  const image = safe(picture.href);
  const answers = activity.options.map((option, index) => ({ option, correct: index === 0 }));
  const first = lesson.id % answers.length;
  const ordered = answers.slice(first).concat(answers.slice(0, first));
  return '<div class="training-lesson"><div><h4>' + safe(activity.objective) + '</h4><ul>' +
    activity.points.map(point => '<li>' + safe(point) + '</li>').join('') + '</ul></div>' +
    '<figure><button type="button" class="training-figure" data-figure="' + image + '" data-description="' + safe(picture.description) +
    '"><img loading="lazy" src="' + image + '" alt="' + safe(picture.description) + '"><span>Ampliar figura</span></button>' +
    '<figcaption>' + safe(picture.description) + ' · ' + safe(picture.code) + ', p. ' + picture.page + '</figcaption></figure></div>' +
    '<fieldset class="training-practice" data-practice data-explanation="' + safe(activity.feedback) +
    '"><legend>Reto de práctica</legend><p>' + safe(activity.prompt) + '</p><div class="practice-options">' +
    ordered.map(({ option, correct }) => '<button type="button" data-practice-choice="' + (correct ? 'correct' : 'incorrect') +
      '" aria-pressed="false">' + safe(option) + '</button>').join('') +
    '</div><p class="feedback practice-feedback" role="status"></p></fieldset>';
}

function evaluationPanel(course) {
  const complete = course.completed.length === course.lessons.length;
  return '<section class="panel" id="course-evaluation"><div class="row"><h2>Evaluación del curso completo</h2>' +
    '<button type="button" id="leave">Cerrar sesión</button></div><p>' + safe(course.name) + ' · ' + typeLabel(course.type) + '</p>' +
    '<p>' + course.completed.length + ' de ' + course.lessons.length + ' capítulos estudiados. Una pregunta por competencia. Puntaje mínimo de ' +
    course.passingScore + '/100.</p>' +
    (complete ? '<button id="start-exam" class="primary">Realizar evaluación</button>' : '<p>Se habilita al completar las ' + course.lessons.length + ' competencias.</p>') +
    '<p class="feedback training-error" role="status" id="course-status"></p>' +
    (course.attempts.length ? '<h3>Mis intentos</h3>' + table(['Fecha', 'Nota', 'Resultado'], course.attempts.map(item =>
      row([readableDate(item.finishedAt), item.score + '/100', item.passed ? 'Aprobado' : 'No aprobado']))) : '') + '</section>';
}

function modulePage(manual, completed) {
  const next = manual.chapters.findIndex(chapter => !completed?.includes(chapter.id));
  show(libraryView.moduleHeader(manual, chapterLink(manual.code, next < 0 ? 1 : next + 1),
    next > 0 ? 'Continuar estudio' : 'Abrir capítulos') +
    '<section class="panel"><div class="row"><div><h2>Capítulos</h2><p>' + manual.chapters.length + ' de estudio</p></div>' +
    (completed ? libraryView.btn('Evaluación del curso', '#evaluacion') : '') + '</div>' +
    (completed ? libraryView.bar(manual.chapters.filter(chapter => completed.includes(chapter.id)).length, manual.chapters.length, 'Progreso del procedimiento') : '') +
    '<ol class="chapter-list">' + manual.chapters.map((chapter, index) => '<li><a href="' + chapterLink(manual.code, index + 1) + '"><span>' +
      safe(chapter.title) + '</span><small>' + (completed?.includes(chapter.id) ? 'Estudiado · ' : '') + 'p. ' + chapter.page + '</small></a></li>').join('') +
    '</ol></section><section class="panel"><h2>Control documental</h2><dl class="metadata"><div><dt>Código</dt><dd>' + safe(manual.code) +
    '</dd></div><div><dt>Revisión</dt><dd>' + safe(manual.revision || 'Por confirmar') + '</dd></div><div><dt>Máquina</dt><dd>' +
    safe(manual.machine) + '</dd></div><div><dt>Línea en la fuente</dt><dd>' + safe(libraryView.lineText(manual)) + '</dd></div>' +
    (manual.origin ? '<div><dt>Origen del procedimiento</dt><dd>' + safe(manual.origin) + '</dd></div>' : '') + '</dl></section>');
}

function chapterPage(manual, index, completed) {
  const chapter = manual.chapters[index - 1];
  const read = completed?.includes(chapter.id);
  show(libraryView.chapterHeader(manual, chapter, index, read) + lessonBody(chapter) +
    '</section>' +
    '<section class="panel row chapter-nav">' +
    libraryView.btn(index > 1 ? '← Capítulo anterior' : '← Procedimiento', index > 1 ? chapterLink(manual.code, index - 1) : libraryView.manualLink(manual.code)) +
    (completed && !read ? '<form data-study="' + chapter.id + '"><button class="primary">Marcar como estudiado</button><p class="feedback training-error" role="status"></p></form>' : '') +
    libraryView.btn(index < manual.chapters.length ? 'Siguiente capítulo →' : 'Volver al procedimiento',
      index < manual.chapters.length ? chapterLink(manual.code, index + 1) : libraryView.manualLink(manual.code)) + '</section>');
}

function renderStudy() {
  const course = studyCourse;
  const completed = course.completed || null;
  const modules = course.documents.map(document => {
    const chapters = course.lessons.filter(chapter => chapter.code === document.code);
    return { ...document, chapters, itemCount: chapters.length };
  });
  const [section, code, chapter] = location.hash.slice(1).split('/');
  const manual = modules.find(candidate => candidate.code === code);
  const index = Number(chapter);
  if (section === 'manual' && manual) return modulePage(manual, completed);
  if (section === 'capitulo' && manual && Number.isInteger(index) && index > 0 && index <= manual.chapters.length) {
    return chapterPage(manual, index, completed);
  }
  if (section === 'evaluacion' && completed) {
    return show('<div class="breadcrumb"><a href="#biblioteca">Biblioteca</a> / Evaluación</div>' + evaluationPanel(course));
  }
  if (section === 'trazabilidad') {
    const list = manual ? [manual] : modules;
    return show('<section class="panel"><h1>Matriz de trazabilidad</h1><p><a href="#biblioteca">Volver a la biblioteca</a></p>' +
      table(['Código', 'Página de la fuente', 'Capítulo', 'Figura'], list.flatMap(entry => entry.chapters.map((item, position) =>
        '<tr><td>' + safe(entry.code) + '</td><td>' + item.page + '</td><td><a href="' + chapterLink(entry.code, position + 1) + '">' +
        safe(item.title) + '</a></td><td>' + safe(item.picture.code) + ', p. ' + item.picture.page + '</td></tr>'))) + '</section>');
  }
  const extra = completed ? evaluationPanel(course) :
    '<section class="panel"><h2>Evaluación con código</h2><p>Ingresa con tu código para registrar el avance y rendir la evaluación del curso asignado.</p>' +
    libraryView.btn('Acceso con código', '/capacitacion/') + '</section>';
  show(libraryView.page({
    manuals: modules, title: course.libraryTitle, example: course.documents[0].code,
    description: course.description, extra: '<p class="notice">' + safe(course.notice) + '</p>' + extra
  }));
  libraryView.populate(app, modules, manual => completed ? manual.chapters.filter(item => completed.includes(item.id)).length : null, 'retos');
}

function renderCourse(course) {
  studyCourse = course;
  document.title = course.libraryTitle + ' | Academia Técnica de Envasado';
  const brand = document.getElementById('washer-brand');
  brand.textContent = course.libraryTitle;
  const equipmentMenu = document.getElementById('washer-menu');
  equipmentMenu.hidden = false;
  for (const link of equipmentMenu.querySelectorAll('a')) {
    if (course.libraryPath.startsWith(link.pathname)) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  for (const link of document.querySelectorAll('[data-washer-nav]')) link.href = '#' + link.dataset.washerNav;
  renderStudy();
}

function renderExam(exam) {
  examId = exam.id;
  show('<section class="panel"><h1>Evaluación · ' + safe(studyCourse.libraryTitle) + '</h1><form id="exam" class="training-exam">' +
    exam.questions.map((question, index) => '<fieldset><legend>' + (index + 1) + '. ' + safe(question.prompt) + '</legend>' +
      question.options.map((option, position) => '<label class="radio-choice"><input type="radio" name="q' + index + '" value="' + position +
        '" required><span>' + safe(option) + '</span></label>').join('') + '</fieldset>').join('') +
    '<p class="feedback training-error" role="status"></p><button class="primary">Enviar evaluación</button></form></section>');
}

function renderResult(attempt) {
  const wrong = attempt.answers.filter(answer => !answer.correct);
  show('<section class="panel"><h1>' + (attempt.passed ? 'Aprobado' : 'No aprobado') + '</h1><p class="score">' + attempt.score + '<small>/100</small></p>' +
    '<p>' + attempt.correct + ' de ' + attempt.answers.length + ' respuestas correctas.</p>' +
    (wrong.length ? '<h2>Temas para reforzar</h2><ul class="training-docs">' + wrong.map(answer => '<li><strong>' + safe(answer.title) +
      '</strong> · ' + safe(answer.expected) + ' · ' + safe(answer.code) + ', p. ' + answer.page +
      '</li>').join('') + '</ul>' : '') +
    '<button id="return-course" class="primary">Volver al curso</button><p class="feedback training-error" role="status"></p></section>');
}

async function adminLogin(message = '') {
  const accounts = await authRequest('cuentas');
  show('<section class="panel narrow"><h1>Iniciar sesión</h1><p>Selecciona tu cuenta administrativa para abrir el panel.</p>' +
    '<form id="admin-login"><label>Administrador<select name="account" autocomplete="username" required><option value="">Selecciona tu cuenta</option>' +
    accounts.map(account => '<option value="' + safe(account.id) + '">' + safe(account.name) + '</option>').join('') +
    '</select></label><label>Contraseña<input name="password" type="password" maxlength="256" autocomplete="current-password" required></label>' +
    '<p role="status" class="feedback training-error">' + safe(message) +
    '</p><button class="primary">Iniciar sesión</button></form></section>');
}

function renderAdmin(data) {
  adminData = data;
  show('<section class="panel admin-top"><div class="row"><div><h1>Administración</h1><p>' + safe(adminSession.person.name) +
    '</p></div><button type="button" id="admin-logout">Cerrar sesión</button></div>' +
    '<nav class="admin-navigation" aria-label="Secciones de Administración">' + sections.map(([id, label]) =>
      '<a href="#' + id + '">' + label + '</a>').join('') + '</nav></section>' +
    '<section class="panel admin-view" id="view-resumen"><h2>Resumen</h2><div id="admin-summary"></div>' +
    '<div class="actions"><a class="btn primary" href="#ensenanzas">Revisar enseñanzas</a><a class="btn" href="#preparar">Preparar enseñanza</a><a class="btn" href="#evaluaciones">Ver evaluaciones</a></div></section>' +
    '<section class="panel admin-view" id="view-ensenanzas"><h2>Enseñanzas disponibles</h2>' + teachingCatalog(data) + '</section>' +
    '<section class="panel admin-view" id="view-preparar"><h2>Preparar enseñanza</h2><form id="assign">' +
    '<label>Curso completo<select name="course" required>' + data.catalog.map(course => '<option value="' + safe(course.id) + '">' +
      safe(course.title) + ' · ' + course.lessons + ' competencias</option>').join('') + '</select></label>' +
    '<details class="training-reference"><summary>Revisar lo que vas a asignar</summary><div id="assignment-preview"></div></details>' +
    '<div class="training-data">' +
    '<label>Nombre completo<input name="name" maxlength="100" required></label>' +
    '<label>Cédula<input name="cedula" inputmode="numeric" pattern="[0-9]{6,20}" maxlength="20" required></label>' +
    '<label>Perfil<select name="type" required><option value="operario">Operario CN</option><option value="contratista">Contratista</option></select></label>' +
    '<label>Código SHART<input name="shart" maxlength="40" required></label></div>' +
    '<p>La asignación incluye el curso completo y su evaluación.</p><button class="primary">Asignar y generar código</button>' +
    '<p class="feedback training-error" role="status"></p></form><div id="code-output"></div></section>' +
    '<section class="panel admin-view" id="view-asignaciones"><h2>Asignaciones</h2><label>Filtrar por perfil<select id="profile-filter"><option value="">Todos</option>' +
    '<option value="operario">Operarios CN</option><option value="contratista">Contratistas</option></select></label><p class="feedback" role="status"></p><div id="assignments"></div><div id="replacement-code"></div></section>' +
    '<section class="panel admin-view" id="view-evaluaciones"><h2>Evaluaciones registradas</h2>' +
    '<p><a href="/l6/#admin">Detalle Llenadora L6</a> · <a href="/l7/#admin">Detalle Llenadora L7</a></p>' +
    '<div class="training-data"><label>Filtrar por sección<select id="history-filter"><option value="">Todas</option>' +
    [...new Set([...data.catalog.map(course => course.scope), ...data.libraries.map(library => library.title)])].map(scope =>
      '<option value="' + safe(scope) + '">' + safe(scope) + '</option>').join('') + '</select></label>' +
    '<label>Buscar persona, identificador o evaluación<input id="history-search" type="search"></label></div><div id="history"></div></section>' +
    '<section class="panel admin-view" id="view-cuentas"><h2>Administradores</h2>' +
    table(['Nombre', 'Estado'], adminSession.accounts.map(account => row([account.name, account.active ? 'Activa' : 'Contraseña pendiente']))) + '</section>');
  showTables();
  refreshAssignmentPreview();
  selectAdminView();
}

function coursePreview(course) {
  return '<p>' + course.lessons.length + ' competencias · ' + course.documents.length + ' PDF · Aprobación ' + course.passingScore + '/100.</p>' +
    '<p>' + safe(course.sourceContext || 'Los PDF identifican equipos de ' + course.sourceLine + '.') + '</p>' +
    '<details class="training-item"><summary>Competencias y contenido de estudio</summary><ol>' +
    course.lessons.map(lesson => '<li><strong>' + safe(lesson.title) + '</strong><p>' + safe(lesson.study) + '</p>' +
      '<a href="' + sourceLink(lesson.code, lesson.page) + '" target="_blank" rel="noopener">' + safe(lesson.code) + ' · página ' + lesson.page + '</a></li>').join('') +
    '</ol></details><details class="training-item"><summary>Documentos de referencia</summary><ul>' +
    course.documents.map(document => '<li><a href="' + sourceLink(document.code) + '" target="_blank" rel="noopener">' +
      safe(document.filename) + '</a> · ' + document.pages + ' páginas</li>').join('') +
    '</ul></details><details class="training-item"><summary>Preguntas de la evaluación</summary><ol>' +
    course.lessons.map(lesson => '<li>' + safe(lesson.prompt) + '<br><small>Respuesta correcta · ' + safe(lesson.answer) + '</small></li>').join('') +
    '</ol></details>';
}

function teachingCatalog(data) {
  const assigned = data.teaching.map(course => '<article class="training-preview"><h3>' + safe(course.title) + '</h3>' +
    '<p><a href="' + safe(course.libraryPath) + '">Ver las clases en la biblioteca</a></p>' + coursePreview(course) +
    '<p><a href="#preparar" data-prepare-course="' + safe(course.id) + '">Asignar este curso</a></p></article>');
  const libraries = data.libraries.map(library => '<details class="training-item"><summary>' + safe(library.title) +
    ' · ' + library.modules.length + ' módulos de biblioteca</summary><p><a href="' + safe(library.trace) +
    '">Matriz de trazabilidad</a></p><ul class="training-docs">' +
    library.modules.map(module => '<li><a href="' + safe(module.href) + '">' + safe(module.title) + '</a> · ' + module.chapters +
      ' capítulos · ' + module.questions + ' preguntas' + (module.documents.length ? '<ul>' +
        module.documents.map(reference => '<li><a href="' + safe(reference.href) + '" target="_blank" rel="noopener">' +
          safe(reference.title) + '</a></li>').join('') + '</ul>' : '') + '</li>').join('') + '</ul></details>');
  return assigned.concat(libraries).join('');
}

function refreshAssignmentPreview() {
  const selected = document.getElementById('assign').elements.course.value;
  const course = adminData.teaching.find(candidate => candidate.id === selected);
  document.getElementById('assignment-preview').innerHTML = course ? coursePreview(course) : '';
}

function selectAdminView() {
  const section = sections.some(([id]) => location.hash === '#' + id) ? location.hash.slice(1) : 'resumen';
  for (const view of app.querySelectorAll('.admin-view')) view.hidden = view.id !== 'view-' + section;
  for (const link of app.querySelectorAll('.admin-navigation a')) {
    if (link.hash === '#' + section) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
}

function showTables() {
  const selectedProfile = document.getElementById('profile-filter').value;
  const scope = document.getElementById('history-filter').value;
  const search = document.getElementById('history-search').value.trim().toLowerCase();
  document.getElementById('admin-summary').innerHTML = '<dl class="training-data admin-metrics">' + [
    ['Asignaciones', adminData.assignments.length], ['Pendientes de ingreso', adminData.assignments.filter(item => !item.openedAt).length],
    ['Intentos registrados', adminData.history.length + adminData.assignments.reduce((total, item) => total + item.attempts.length, 0)]
  ].map(([label, value]) => '<div><dt>' + label + '</dt><dd>' + value + '</dd></div>').join('') + '</dl>';
  const assignments = adminData.assignments.filter(item => !selectedProfile || item.type === selectedProfile);
  document.getElementById('assignments').innerHTML = table(['Participante', 'Perfil', 'Cédula', 'SHART', 'Curso', 'Avance', 'Estado', 'Acceso'],
    assignments.map(item => row([
      item.name, typeLabel(item.type), '••••' + item.identityTail, item.shart, item.course, item.completed + '/' + item.total,
      item.attempts.some(attempt => attempt.passed) ? 'Aprobado' : item.attempts.length ? 'No aprobado' : item.openedAt ? 'En curso' : 'Sin ingresar'
    ]).replace('</tr>', '<td><button type="button" data-code="' + safe(item.id) + '">Generar nuevo código</button></td></tr>')));
  const courseHistory = adminData.assignments.flatMap(item => item.attempts.map(attempt => ({
    ...attempt, scope: item.scope, name: item.name, identifier: item.shart || '••••' + item.identityTail,
    title: item.course, date: attempt.finishedAt, seconds: Math.max(0, Math.round((new Date(attempt.finishedAt) - new Date(attempt.startedAt)) / 1000))
  })));
  const history = [...courseHistory, ...adminData.history].filter(item => (!scope || item.scope === scope) &&
    [item.name, item.identifier, item.title].some(value => String(value ?? '').toLowerCase().includes(search)))
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
  document.getElementById('history').innerHTML = table(['Sección', 'Participante', 'Identificador', 'Evaluación', 'Fecha', 'Duración', 'Nota', 'Resultado', 'Respuestas'],
    history.map(item => row([item.scope, item.name, item.identifier, item.title, readableDate(item.date),
      Number.isFinite(item.seconds) ? item.seconds + ' s' : '—', item.score + '/100', item.score >= 70 ? 'Aprobado' : 'No aprobado'])
      .replace('</tr>', '<td>' + attemptDetails(item.answers) + '</td></tr>')));
}

function attemptDetails(answers) {
  if (!answers.length) return 'Detalle no disponible';
  return '<details class="training-history"><summary>Ver respuestas</summary><ol>' + answers.map(answer =>
    '<li><strong>' + safe(answer.prompt) + '</strong> · ' + (answer.correct ? 'Correcta' : 'Incorrecta') +
    (answer.selected === undefined ? '' : '<br>Marcó: ' + safe(answer.selected) + '<br>Esperada: ' + safe(answer.expected)) + '</li>').join('') +
    '</ol></details>';
}

function showCode(result, target = 'code-output') {
  const output = document.getElementById(target);
  output.innerHTML = '<div class="code-output"><label>Código de acceso<input readonly value="' +
    safe(result.code) + '"></label><button type="button" data-copy-code>Copiar código</button><p class="feedback" role="status"></p></div>';
  output.querySelector('input').focus();
}

async function route() {
  if (!adminPage && location.hash === '#administracion') return location.replace('/administracion/');
  try {
    if (adminPage) {
      if (adminData && app.querySelector('.admin-navigation')) return selectAdminView();
      adminSession = await authRequest('sesion');
      renderAdmin(await request('admin'));
    } else if (studyCourse) {
      renderStudy();
    } else {
      renderCourse(await request(libraryPage ? 'biblioteca?ruta=' + encodeURIComponent(location.pathname) : 'course'));
    }
  } catch (error) {
    if (adminPage && error.status === 401) {
      try {
        await adminLogin();
        return;
      } catch (unavailable) {
        error = unavailable;
      }
    }
    if (!adminPage && !libraryPage && error.status === 401) enterPage();
    else show('<section class="panel"><h1>Acceso a capacitación</h1><p role="status">' + safe(error.message) + '</p><button id="return-course">Reintentar</button></section>');
  }
}

app.addEventListener('change', event => {
  if (event.target.id === 'profile-filter' || event.target.id === 'history-filter') showTables();
  if (event.target.matches('#assign [name="type"]')) event.target.form.elements.shart.required = event.target.value === 'operario';
  if (event.target.matches('#assign [name="course"]')) refreshAssignmentPreview();
});
app.addEventListener('input', event => {
  if (event.target.id === 'history-search') showTables();
});

app.addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.target;
  const data = Object.fromEntries(new FormData(form));
  const button = form.querySelector('button');
  if (button.disabled) return;
  button.disabled = true;
  try {
    if (form.id === 'enter') renderCourse(await request('enter', data));
    if (form.id === 'admin-login') {
      await authRequest('entrar', data);
      await route();
    }
    if (form.id === 'assign') {
      const result = await request('admin/assign', data);
      showCode(result);
      form.reset();
      form.elements.shart.required = true;
      adminData = await request('admin');
      refreshAssignmentPreview();
      showTables();
    }
    if (form.dataset.study) {
      const id = Number(form.dataset.study);
      renderCourse(await request('study', { id }));
    }
    if (form.id === 'exam') {
      const answers = Array.from(form.querySelectorAll('fieldset'), (_, index) => Number(data['q' + index]));
      renderResult(await request('finish', { examId, answers }));
    }
  } catch (error) {
    if (adminPage && error.status === 401 && form.id !== 'admin-login') {
      adminData = null;
      await route();
    } else feedback(form, error.message);
  } finally {
    button.disabled = false;
  }
});

app.addEventListener('click', async event => {
  const practice = event.target.closest('[data-practice-choice]');
  if (practice) {
    const group = practice.closest('[data-practice]');
    for (const option of group.querySelectorAll('[data-practice-choice]')) {
      option.setAttribute('aria-pressed', String(option === practice));
    }
    const correct = practice.dataset.practiceChoice === 'correct';
    group.querySelector('[role="status"]').textContent = (correct ? 'Correcto. ' : 'Vuelve a intentarlo. ') +
      (correct ? group.dataset.explanation : 'Revisa la explicación de la clase.');
    return;
  }
  const figure = event.target.closest('[data-figure]');
  if (figure) {
    const dialog = document.getElementById('training-image');
    const image = dialog.querySelector('img');
    image.src = figure.dataset.figure;
    image.alt = figure.dataset.description;
    dialog.showModal();
    return;
  }
  const prepare = event.target.closest('[data-prepare-course]');
  if (prepare) {
    document.getElementById('assign').elements.course.value = prepare.dataset.prepareCourse;
    refreshAssignmentPreview();
    return;
  }
  const button = event.target.closest('button');
  if (!button || !['leave', 'return-course', 'start-exam', 'admin-logout'].includes(button.id) && !button.matches('[data-copy-code], [data-code]')) return;
  button.disabled = true;
  try {
    if (button.id === 'leave') {
      await request('leave', {});
      studyCourse = null;
      document.getElementById('washer-brand').textContent = 'Academia Técnica de Envasado';
      document.getElementById('washer-menu').hidden = true;
      for (const link of document.querySelectorAll('[data-washer-nav]')) link.href = '/#bibliotecas';
      history.replaceState(null, '', '/capacitacion/');
      enterPage();
    }
    if (button.id === 'admin-logout') {
      await authRequest('salir', {});
      adminData = null;
      adminSession = null;
      history.replaceState(null, '', '/administracion/');
      await adminLogin();
    }
    if (button.id === 'return-course') {
      if (studyCourse && location.hash !== '#biblioteca') location.hash = '#biblioteca';
      else await route();
    }
    if (button.id === 'start-exam') renderExam(await request('exam', {}));
    if (button.hasAttribute('data-copy-code')) {
      const field = button.closest('.code-output').querySelector('input');
      field.select();
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(field.value);
      else if (!document.execCommand('copy')) throw Error('Selecciona el código y cópialo con Ctrl+C.');
      feedback(button.parentElement, 'Código copiado.');
    }
    if (button.dataset.code) showCode(await request('admin/code', { id: button.dataset.code }), 'replacement-code');
  } catch (error) {
    if (adminPage && error.status === 401) {
      adminData = null;
      return route();
    }
    const message = button.closest('.panel')?.querySelector('[role="status"]') ||
      app.querySelector('#course-status, [role="status"]');
    if (message) message.textContent = error.message;
  } finally {
    button.disabled = false;
  }
});

window.addEventListener('hashchange', route);
route();
