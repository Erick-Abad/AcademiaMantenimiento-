'use strict';

const app = document.getElementById('app');
const libraryView = globalThis.AcademiaBiblioteca;
const safe = value => String(value ?? '').replace(/[&<>"']/g, symbol => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[symbol]));
const readableDate = value => value ? new Date(value).toLocaleString('es-EC', { timeZone: 'America/Guayaquil' }) : '—';
const profileLabels = { colaborador: 'Colaborador CN', contratista: 'Contratista' };
const typeLabel = value => profileLabels[value] || 'Sin perfil';
const profileOptions = Object.entries(profileLabels).map(([value, label]) => '<option value="' + value + '">' + label + '</option>').join('');
const siteName = 'Soporte de Aprendizaje Técnico de Envasado';
const sourceLink = (code, page) => '/capacitacion/documentos/' + encodeURIComponent(code) + '.pdf' + (page ? '#page=' + page : '');
let adminData;
let adminSession;
let activeExam;
let studyCourse;
const adminPage = location.pathname === '/administracion/';
const exampleMode = adminPage && new URLSearchParams(location.search).get('vista') === 'ejemplo';
const libraryPage = !adminPage && location.pathname !== '/capacitacion/';
const chapterLink = (code, index) => '#capitulo/' + encodeURIComponent(code) + '/' + index;
const moduleEvaluationLink = code => '#evaluacion-modulo/' + encodeURIComponent(code);
const sections = [
  ['resumen', 'Resumen'],
  ['ensenanzas', 'Cursos y Biblioteca'],
  ['preparar', 'Preparar enseñanza'],
  ['asignaciones', 'Asignaciones'],
  ['evaluaciones', 'Evaluaciones'],
  ['cuentas', 'Administradores'],
  ...(exampleMode ? [['participante', 'Vista del estudiante']] : [])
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

function accessOptions(current) {
  return '<nav class="access-options" aria-label="Opciones de inicio de sesión">' +
    [['/capacitacion/', 'Acceder por código'], ['/administracion/', 'Administrador']].map(([href, label]) =>
      '<a class="btn" href="' + href + '"' + (href === current ? ' aria-current="page"' : '') + '>' + label + '</a>').join('') +
    '</nav>';
}

function accessHeader(current) {
  return '<a class="access-brand" href="/" aria-label="' + safe(siteName + ', inicio') + '">' +
    '<img src="/assets/soporte.png" width="38" height="38" alt="">' +
    '<span>' + safe(siteName) + '</span></a>' + accessOptions(current);
}

function configurePortalHeader(mode) {
  const nav = document.getElementById('portal-navigation');
  const home = document.getElementById('portal-home');
  const library = document.getElementById('portal-library');
  const access = document.getElementById('portal-access');
  const administration = document.getElementById('portal-admin');
  const equipment = document.getElementById('washer-menu');
  nav.hidden = false;
  equipment.hidden = true;
  for (const link of [home, library, access, administration]) link.hidden = false;
  administration.textContent = 'Administración';
  if (mode === 'admin') {
    home.hidden = false;
    home.href = '/administracion/#resumen';
    library.hidden = true;
    access.hidden = true;
    administration.hidden = false;
    administration.href = '/administracion/#cuentas';
    administration.textContent = 'Administradores';
  } else if (mode === 'participant') {
    home.hidden = true;
    library.hidden = false;
    library.href = '/capacitacion/#biblioteca';
    access.hidden = true;
    administration.hidden = true;
  } else {
    home.hidden = false;
    home.href = '/';
    library.hidden = false;
    library.href = '/bibliotecas/';
    access.hidden = false;
    access.href = '/capacitacion/';
    administration.hidden = false;
    administration.href = '/administracion/';
    administration.textContent = 'Administración';
  }
}

function enterPage() {
  studyCourse = null;
  activeExam = null;
  configurePortalHeader('visitor');
  document.getElementById('washer-brand').textContent = siteName;
  document.getElementById('portal-brand').setAttribute('href', '/');
  document.getElementById('portal-navigation').hidden = false;
  document.getElementById('washer-menu').hidden = true;
  document.getElementById('participant-controls').hidden = true;
  document.title = 'Acceso del participante | ' + siteName;
  show('<section class="entry-card access-form">' + accessHeader('/capacitacion/') + '<h1>Acceso del participante</h1>' +
    '<p class="training-intro">Ingresa el código asignado y tu cédula.</p>' +
    '<form id="enter"><label>Código de acceso<input name="code" maxlength="19" autocomplete="one-time-code" spellcheck="false" required></label>' +
    '<label>Cédula<input name="cedula" inputmode="numeric" pattern="[0-9]{6,20}" maxlength="20" type="password" autocomplete="off" required></label>' +
    '<p class="feedback training-error" role="status"></p><button class="primary">Validar e ingresar</button></form></section>');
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

function evaluationPanel(course, example = false) {
  const complete = course.completed.length === course.lessons.length;
  return '<section class="panel" id="course-evaluation"><h2>Evaluación del curso completo</h2><p>' +
    safe(course.name) + ' · ' + typeLabel(course.type) + '</p>' +
    '<p>' + course.completed.length + ' de ' + course.lessons.length + ' capítulos estudiados. Una pregunta por competencia. Puntaje mínimo de ' +
    course.passingScore + '/100.</p>' +
    (example || !course.assigned ? '<p>La evaluación solo está disponible si este curso está asignado a tu código.</p>' :
      complete ? '<button id="start-exam" class="primary">Realizar evaluación</button>' :
      '<p>Se habilita al completar las ' + course.lessons.length + ' competencias.</p>') +
    '<p class="feedback training-error" role="status" id="course-status"></p>' +
    evaluationAttempts(course.attempts) + '</section>';
}

function evaluationAttempts(attempts) {
  return attempts.length ? '<h3>Mis intentos</h3>' + table(['Fecha', 'Nota', 'Resultado'], attempts.map(item =>
    row([readableDate(item.finishedAt), item.score + '/100', item.passed ? 'Aprobado' : 'No aprobado']))) : '';
}

function moduleEvaluation(manual, completed, passingScore) {
  const studyCount = manual.chapters.filter(chapter => completed.includes(chapter.id)).length;
  const studyReady = studyCount === manual.chapters.length;
  const bankReady = manual.assessment.ready;
  const bankStatus = manual.assessment.bankComplete
    ? 'Banco completo: ' + manual.assessment.questionCount + ' preguntas.'
    : 'Banco incompleto: ' + manual.assessment.questionCount + ' de 30 preguntas; requiere revisión.';
  return '<div class="breadcrumb"><a href="#biblioteca">Mi curso</a> / <a href="' + libraryView.manualLink(manual.code) +
    '">Módulo</a> / Evaluación</div><section class="panel module-assessment"><span class="eyebrow">EVALUACIÓN DEL MÓDULO</span><h1>' +
    safe(manual.title) + '</h1><p>' + manual.assessment.questionCount + ' preguntas · Aprobación ' + passingScore + '/100</p>' +
    '<p class="' + (manual.assessment.bankComplete ? '' : 'training-warning') + '">' + bankStatus +
    (bankReady ? ' Se presentarán 8 preguntas aleatorias.' : '') + '</p>' +
    libraryView.bar(studyCount, manual.chapters.length, 'Capítulos estudiados del módulo') +
    '<p>' + studyCount + ' de ' + manual.chapters.length + ' capítulos estudiados.</p>' +
    (!manual.assessment.assigned ? '<p>Este curso no está asignado a tu código; puedes consultar el procedimiento, pero no rendir la evaluación.</p>' :
      !bankReady ? '<p>La evaluación no está habilitada hasta contar con al menos 8 preguntas. Este banco debe completarse y revisarse.</p>' :
      studyReady ? '<button class="primary" data-module-exam="' + safe(manual.code) + '">Realizar evaluación del módulo</button>' :
      '<p>Completa los capítulos de este módulo para habilitar la evaluación.</p>' +
        libraryView.btn('Continuar el módulo', libraryView.manualLink(manual.code), 'primary')) +
    '<p class="feedback training-error" role="status"></p>' + evaluationAttempts(manual.assessment.attempts) + '</section>';
}

function modulePage(manual, completed) {
  const next = manual.chapters.findIndex(chapter => !completed?.includes(chapter.id));
  show(libraryView.moduleHeader(manual, chapterLink(manual.code, next < 0 ? 1 : next + 1),
    next > 0 ? 'Continuar estudio' : 'Abrir capítulos') +
    '<section class="panel"><div class="row"><div><h2>Capítulos</h2><p>' + manual.chapters.length + ' de estudio</p></div>' +
    (manual.assessment?.assigned ? libraryView.btn('Evaluación del módulo', moduleEvaluationLink(manual.code), 'primary') : '') + '</div>' +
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
    (index < manual.chapters.length ? libraryView.btn('Siguiente capítulo →', chapterLink(manual.code, index + 1)) :
      manual.assessment ? libraryView.btn('Evaluación del módulo →', moduleEvaluationLink(manual.code)) :
        libraryView.btn('Volver al procedimiento', libraryView.manualLink(manual.code))) + '</section>');
}

function renderStudy() {
  const course = studyCourse;
  const completed = course.completed || null;
  const modules = course.documents.map(document => {
    const chapters = course.lessons.filter(chapter => chapter.code === document.code);
    const assessment = course.moduleExams?.[document.code];
    const state = assessment?.attempts.some(attempt => attempt.passed) ? 'Aprobado' :
      completed && chapters.every(chapter => completed.includes(chapter.id)) ? 'Disponible' : 'Pendiente de estudio';
    return { ...document, chapters, itemCount: chapters.length, assessment, listLabel: completed ? 'Mi curso' : 'Biblioteca',
      evaluation: assessment?.assigned ? { href: moduleEvaluationLink(document.code), state } : undefined };
  });
  const [section, code, chapter] = location.hash.slice(1).split('/');
  const manual = modules.find(candidate => candidate.code === code);
  const index = Number(chapter);
  if (section === 'manual' && manual) return modulePage(manual, completed);
  if (section === 'capitulo' && manual && Number.isInteger(index) && index > 0 && index <= manual.chapters.length) {
    return chapterPage(manual, index, completed);
  }
  if (section === 'evaluacion' && completed) {
    return show('<div class="breadcrumb"><a href="#biblioteca">Mi curso</a> / Evaluación</div>' + evaluationPanel(course));
  }
  if (section === 'evaluacion-modulo' && manual?.assessment) return show(moduleEvaluation(manual, completed, course.passingScore));
  if (section === 'trazabilidad') {
    const list = manual ? [manual] : modules;
    return show('<section class="panel"><h1>Matriz de trazabilidad</h1><p><a href="#biblioteca">' +
      (completed ? 'Volver a mi curso' : 'Volver a la biblioteca') + '</a></p>' +
      table(['Código', 'Página de la fuente', 'Capítulo', 'Figura'], list.flatMap(entry => entry.chapters.map((item, position) =>
        '<tr><td>' + safe(entry.code) + '</td><td>' + item.page + '</td><td><a href="' + chapterLink(entry.code, position + 1) + '">' +
        safe(item.title) + '</a></td><td>' + safe(item.picture.code) + ', p. ' + item.picture.page + '</td></tr>'))) + '</section>');
  }
  const extra = completed ? evaluationPanel(course) :
    '<section class="panel"><h2>Evaluación con código</h2><p>Ingresa con tu código para registrar el avance y rendir la evaluación del curso asignado.</p>' +
    libraryView.btn('Acceso con código', '/capacitacion/') + '</section>';
  show(libraryView.page({
    manuals: modules, title: course.libraryTitle, example: course.documents[0].code,
    description: course.description, listTitle: completed ? 'Módulos de mi curso' : undefined,
    extra: '<p class="notice">' + safe(course.notice) + '</p>' + extra
  }));
  libraryView.populate(app, modules, manual => completed ? manual.chapters.filter(item => completed.includes(item.id)).length : null, 'retos');
}

function renderCatalog(items) {
  document.title = 'Biblioteca de cursos | ' + siteName;
  show('<section class="hero"><div><span class="eyebrow">BIBLIOTECA DE ESTUDIO</span><h1>Todos los cursos</h1>' +
    '<p>Puedes consultar el material de todos los cursos. Las evaluaciones solo están disponibles para los cursos asignados a tu código.</p></div></section>' +
    '<section class="panel"><div class="teaching-grid">' + items.map(course =>
      '<article class="teaching-card"><span class="teaching-area">' + safe(course.scope) + '</span><h2>' + safe(course.title) +
      '</h2><p>' + course.documents.length + ' documentos · ' + (course.assigned ? 'Asignado a tu código' : 'Solo consulta') +
      '</p><ul class="training-docs">' + course.documents.map(document => '<li>' +
        '<a href="' + safe(document.pdfHref) + '" target="_blank" rel="noopener">' + safe(document.title) + '</a></li>').join('') +
      '</ul><a class="btn primary" href="#curso/' + encodeURIComponent(course.id) + '">Ver procedimientos</a></article>'
    ).join('') + '</div></section>');
}

function renderCourse(course) {
  studyCourse = course;
  const assigned = Boolean(course.assigned);
  const participant = typeof course.name === 'string';
  document.title = course.libraryTitle + ' | ' + siteName;
  const brand = document.getElementById('washer-brand');
  brand.textContent = course.libraryTitle;
  configurePortalHeader(participant ? 'participant' : 'visitor');
  document.getElementById('participant-controls').hidden = !participant;
  if (participant) document.getElementById('portal-brand').removeAttribute('href');
  else document.getElementById('portal-brand').setAttribute('href', '/');
  const equipmentMenu = document.getElementById('washer-menu');
  equipmentMenu.hidden = true;
  for (const link of equipmentMenu.querySelectorAll('a')) {
    if (course.libraryPath.startsWith(link.pathname)) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  for (const link of document.querySelectorAll('[data-washer-nav]')) link.href = '#' + link.dataset.washerNav;
  renderStudy();
}

function renderExam(exam) {
  activeExam = exam;
  const manual = studyCourse.documents.find(document => document.code === exam.module);
  show('<section class="panel"><span class="eyebrow">' + (manual ? 'EVALUACIÓN DEL MÓDULO' : 'EVALUACIÓN FINAL') + '</span><h1>' +
    safe(manual?.title || studyCourse.libraryTitle) + '</h1><button id="return-course" type="button">Volver a la evaluación</button>' +
    '<form id="exam" class="training-exam">' +
    exam.questions.map((question, index) => '<fieldset><legend>' + (index + 1) + '. ' + safe(question.prompt) + '</legend>' +
      question.options.map((option, position) => '<label class="radio-choice"><input type="radio" name="q' + index + '" value="' + position +
        '" required><span>' + safe(option) + '</span></label>').join('') + '</fieldset>').join('') +
    '<p class="feedback training-error" role="status"></p><button class="primary">Enviar evaluación</button></form></section>');
}

function evaluationOutcome(attempt, heading) {
  const wrong = attempt.answers.filter(answer => !answer.correct);
  return '<' + heading + '>' + (attempt.passed ? 'Aprobado' : 'No aprobado') + '</' + heading + '><p class="score">' + attempt.score + '<small>/100</small></p>' +
    '<p>' + attempt.correct + ' de ' + attempt.answers.length + ' respuestas correctas.</p>' +
    (wrong.length ? '<p><strong>Temas para reforzar</strong></p><ul class="training-docs">' + wrong.map(answer => '<li><strong>' + safe(answer.title) +
      '</strong> · ' + safe(answer.expected) + ' · ' + safe(answer.code) + ', p. ' + answer.page +
      '</li>').join('') + '</ul>' : '');
}

function renderResult(attempt) {
  show('<section class="panel">' + evaluationOutcome(attempt, 'h1') +
    '<button id="return-course" class="primary">' + (activeExam?.module ? 'Volver a la evaluación del módulo' : 'Volver al curso') +
    '</button><p class="feedback training-error" role="status"></p></section>');
}

function studentExample({ course, result }) {
  return '<section class="panel admin-view" id="view-participante"><div class="dashboard-heading"><div>' +
    '<h2>Vista del estudiante</h2><p>' + safe(course.title) + '</p></div></div><div class="example-student-grid">' +
    evaluationPanel(course, true) + '<section class="panel example-score"><h2>Resultado de la evaluación final</h2>' +
    evaluationOutcome(result, 'h3') + '</section></div><h3>Evaluaciones por módulo</h3>' +
    table(['Módulo', 'Preguntas', 'Nota', 'Resultado'], course.documents.map(document => {
      const exam = course.moduleExams[document.code];
      const last = exam.attempts.at(-1);
      return row([document.title, exam.questionCount, last ? last.score + '/100' : '—',
        last ? last.passed ? 'Aprobado' : 'No aprobado' : 'Pendiente']);
    })) + '</section>';
}

async function adminLogin(message = '') {
  const accounts = await authRequest('cuentas');
  configurePortalHeader('admin');
  document.title = 'Administrador | ' + siteName;
  show('<section class="entry-card access-form">' + accessHeader('/administracion/') +
    '<h1>Acceso de administrador</h1>' +
    '<form id="admin-login"><label>Administrador<select name="account" autocomplete="username" required><option value="">Selecciona tu cuenta</option>' +
    accounts.map(account => '<option value="' + safe(account.id) + '">' + safe(account.name) + '</option>').join('') +
    '</select></label><label>Contraseña<input name="password" type="password" minlength="12" maxlength="256" autocomplete="current-password" required></label>' +
    '<p role="status" class="feedback training-error">' + safe(message) +
    '</p><button class="primary">Iniciar sesión</button></form></section>');
}

function renderAdmin(data) {
  adminData = data;
  configurePortalHeader('admin');
  document.title = (exampleMode ? 'Ejemplo de Administración' : 'Administración') + ' | ' + siteName;
  show('<section class="panel admin-top"><div class="row"><div><h1>Administración</h1><p>' + safe(adminSession.person.name) +
    '</p></div><div class="actions">' + (exampleMode ?
      '<a class="btn" href="/administracion/#resumen">Volver a datos reales</a>' :
      '<a class="btn" href="/administracion/?vista=ejemplo#resumen">Ver ejemplo</a>') +
    '<button type="button" id="admin-logout">Cerrar sesión</button></div></div>' +
    '<nav class="admin-navigation" aria-label="Secciones de Administración">' + sections.map(([id, label]) =>
      '<a href="#' + id + '">' + label + '</a>').join('') + '</nav></section>' +
    (exampleMode ? '<section class="example-banner" aria-label="Modo de ejemplo"><div><strong>Modo de ejemplo</strong>' +
      '<p>Las asignaciones, cuentas y resultados de muestra son ficticios.</p></div>' +
      '<a class="btn primary" href="#participante">Ver como estudiante</a></section>' : '') +
    '<section class="panel admin-view" id="view-resumen"><div class="dashboard-heading"><div><h2>Resumen de cumplimiento</h2>' +
    '<p>Seguimiento de asignaciones, avance y evaluaciones.</p></div><a class="btn primary" href="#preparar">Preparar enseñanza</a></div>' +
    '<div class="training-data"><label class="dashboard-filter">Área<select id="dashboard-scope"><option value="">Todas las áreas</option>' +
    areaOptions(data) + '</select></label><label class="dashboard-filter">Perfil<select id="dashboard-profile"><option value="">Todos los perfiles</option>' +
    profileOptions + '</select></label></div><div id="admin-summary"></div></section>' +
    '<section class="panel admin-view" id="view-ensenanzas"><div class="dashboard-heading"><div><h2>Cursos y Biblioteca</h2>' +
    '<p>Consulta el PDF original y el procedimiento interactivo de cada material cargado.</p></div></div>' + teachingCatalog(data) + '</section>' +
    '<section class="panel admin-view" id="view-preparar"><div class="dashboard-heading"><div><h2>Preparar enseñanza</h2>' +
    '<p>Selecciona uno o varios cursos y genera un código individual de acceso.</p></div></div><form id="assign" class="assignment-form">' +
    '<div class="assignment-fields"><fieldset><legend>Cursos asignados</legend>' +
    '<label>Selecciona uno o más cursos<select name="courses" multiple size="8" required>' + data.catalog.map(course => '<option value="' + safe(course.id) + '">' +
      safe(course.title) + ' · ' + course.documents + ' PDF</option>').join('') + '</select></label>' +
    '<details class="training-reference"><summary>Revisar contenido y evaluación</summary><div id="assignment-preview"></div></details></fieldset>' +
    '<fieldset><legend>Datos del participante</legend><div class="training-data">' +
    '<label>Nombre completo<input name="name" autocomplete="off" maxlength="100" required></label>' +
    '<label>Cédula<input name="cedula" autocomplete="off" inputmode="numeric" pattern="[0-9]{6,20}" maxlength="20" required></label>' +
    '<label>Perfil<select name="type" required><option value="">Selecciona el perfil</option>' + profileOptions + '</select></label>' +
    '<label id="assignment-shart">Código SHART<input name="shart" autocomplete="off" maxlength="40" required></label></div></fieldset></div>' +
    '<p class="feedback training-error" role="status"></p><button class="primary">' +
    (exampleMode ? 'Simular asignación' : 'Asignar y generar código') + '</button>' +
    '</form><div id="code-output"></div></section>' +
    '<section class="panel admin-view" id="view-asignaciones"><h2>Asignaciones</h2><label>Filtrar por perfil<select id="profile-filter"><option value="">Todos</option>' +
    profileOptions + '</select></label><p class="feedback" id="assignment-status" role="status"></p><div id="assignments"></div><div id="replacement-code"></div></section>' +
    '<section class="panel admin-view" id="view-evaluaciones"><h2>Evaluaciones registradas</h2>' +
    (exampleMode ? '' : '<p><a href="/l6/#admin">Detalle Llenadora L6</a> · <a href="/l7/#admin">Detalle Llenadora L7</a></p>') +
    '<div class="training-data"><label>Filtrar por sección<select id="history-filter"><option value="">Todas</option>' +
    areaOptions(data) + '</select></label>' +
    '<label>Buscar persona, identificador o evaluación<input id="history-search" type="search"></label></div><div id="history"></div></section>' +
    '<section class="panel admin-view" id="view-cuentas"><h2>Administración de usuarios administradores</h2>' +
    (exampleMode ? '' : '<form id="admin-create-account" class="assignment-form"><fieldset><legend>Agregar administrador</legend>' +
      '<div class="training-data"><label>Nombre completo<input name="name" maxlength="100" required></label>' +
      '<label>Usuario<input name="username" minlength="3" maxlength="30" pattern="[A-Za-z0-9._\\-]+" autocomplete="username" required></label>' +
      '<label>Contraseña inicial<input name="password" type="password" minlength="12" maxlength="256" autocomplete="new-password" required></label></div>' +
      '<p class="feedback training-error" role="status"></p><button class="primary">Agregar administrador</button></fieldset></form>' +
      '<p id="account-status" class="feedback" role="status"></p>') +
    '<div class="scroll"><table><thead><tr><th>Usuario</th><th>Nombre</th><th>Estado</th><th>Acción</th></tr></thead><tbody>' +
    (exampleMode ? data.accounts : adminSession.accounts).map(account =>
      '<tr><td>' + safe(account.username || account.id || '—') + '</td><td>' + safe(account.name) + '</td><td>' +
      (account.active ? 'Activa' : account.managed ? 'Inactiva' : 'Sin contraseña configurada') + '</td><td>' +
      (!exampleMode && account.managed ? '<button type="button" data-admin-active="' + safe(account.id) + '" data-active="' +
        String(!account.active) + '">' + (account.active ? 'Desactivar' : 'Activar') + '</button>' : 'Gestionada por configuración') +
      '</td></tr>').join('') + '</tbody></table></div></section>' +
    (exampleMode ? studentExample(data.student) : '') +
    '<dialog id="teaching-dialog" aria-labelledby="teaching-dialog-title"><div id="teaching-details"></div></dialog>' +
    (exampleMode ? '' : '<dialog id="add-course-dialog" aria-labelledby="add-course-title"><form id="add-courses">' +
      '<h2 id="add-course-title">Agregar otra evaluación</h2><p id="add-course-target"></p>' +
      '<label>Selecciona cursos adicionales<select name="courses" multiple size="8" required>' +
      data.catalog.map(course => '<option value="' + safe(course.id) + '">' + safe(course.title) + '</option>').join('') +
      '</select></label><p class="feedback training-error" role="status"></p><div class="actions">' +
      '<button class="primary" type="submit">Agregar cursos</button><button type="button" data-cancel-add-courses>Cancelar</button></div></form></dialog>') +
    (exampleMode ? '' : '<dialog id="delete-assignment-dialog" aria-labelledby="delete-assignment-title"><form id="delete-assignment">' +
      '<h2 id="delete-assignment-title">Eliminar asignación</h2><p id="delete-assignment-target"></p>' +
      '<p>Se eliminarán el código, el avance y las evaluaciones de esta asignación.</p>' +
      '<label>Contraseña de ' + safe(adminSession.person.name) +
      '<input name="password" type="password" autocomplete="current-password" maxlength="256" required></label>' +
      '<p class="feedback training-error" role="status"></p><div class="actions">' +
      '<button class="danger" type="submit">Eliminar asignación</button><button type="button" data-cancel-delete>Cancelar</button></div></form></dialog>'));
  const deleteDialog = document.getElementById('delete-assignment-dialog');
  deleteDialog?.addEventListener('cancel', event => {
    if (deleteDialog.querySelector('button[type="submit"]').disabled) event.preventDefault();
  });
  deleteDialog?.addEventListener('close', () => deleteDialog.querySelector('form').reset());
  const addCoursesDialog = document.getElementById('add-course-dialog');
  addCoursesDialog?.addEventListener('close', () => addCoursesDialog.querySelector('form').reset());
  renderDashboard();
  showTables();
  const form = document.getElementById('assign');
  if (exampleMode) {
    form.elements.courses.value = data.student.courseId;
    form.elements.name.value = data.student.course.name;
    form.elements.cedula.value = '9999999299';
    form.elements.type.value = 'colaborador';
    form.elements.shart.value = 'EJ-CN-9299';
  }
  updateAssignmentProfile(form);
  refreshAssignmentPreview();
  selectAdminView();
}

function areaOptions(data) {
  return [...new Set([...data.catalog.map(course => course.scope), ...data.libraries.map(library => library.title)])]
    .map(scope => '<option value="' + safe(scope) + '">' + safe(scope) + '</option>').join('');
}

const assignmentStates = [
  { label: 'Aprobadas', singular: 'Aprobado', color: '#147264', test: item => item.attempts.some(attempt => attempt.passed) },
  { label: 'Sin aprobar', singular: 'No aprobado', color: '#af5a37', test: item => item.attempts.length > 0 },
  { label: 'Listas para evaluar', singular: 'Pendiente de evaluación', color: '#315ea1', test: item => item.completed === item.total },
  { label: 'En curso', color: '#8b681e', test: item => Boolean(item.openedAt) },
  { label: 'Sin ingresar', color: '#627584', test: () => true }
];
const assignmentState = item => assignmentStates.find(state => state.test(item));
const percentage = (count, total) => total ? Math.round(count * 100 / total) : 0;

function activityChart(attempts) {
  const timeZone = 'America/Guayaquil';
  const day = new Intl.DateTimeFormat('sv-SE', { timeZone });
  const shortDay = new Intl.DateTimeFormat('es-EC', { day: 'numeric', month: 'short', timeZone });
  const now = Date.now();
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now - (6 - index) * 86400000);
    return { key: day.format(date), label: shortDay.format(date), count: 0 };
  });
  for (const attempt of attempts) {
    const date = new Date(attempt.date);
    if (!Number.isFinite(date.getTime())) continue;
    const bucket = days.find(item => item.key === day.format(date));
    if (bucket) bucket.count++;
  }
  const maximum = Math.max(1, ...days.map(item => item.count));
  return '<section class="dashboard-card"><h3>Actividad de evaluación</h3><p>Intentos registrados en los últimos 7 días</p>' +
    '<ol class="activity-chart">' + days.map(({ label, count }) => '<li><span class="activity-value">' + count +
      '</span><span class="activity-track" aria-hidden="true"><span style="--height:' + percentage(count, maximum) +
      '%"></span></span><span class="activity-day">' + safe(label) + '</span></li>').join('') +
    '</ol><a class="dashboard-link" href="#evaluaciones">Ver evaluaciones</a></section>';
}

function renderDashboard() {
  const area = document.getElementById('dashboard-scope').value;
  const profile = document.getElementById('dashboard-profile').value;
  const matches = item => (!area || (item.scopes || [item.scope]).includes(area)) && (!profile || item.type === profile);
  const assignments = adminData.assignments.filter(matches);
  const attempts = evaluationHistory().filter(matches);
  const states = assignmentStates.map(state => ({ ...state, count: 0 }));
  const byCourse = new Map();
  for (const item of assignments) {
    const state = assignmentState(item);
    states[assignmentStates.indexOf(state)].count++;
    const course = byCourse.get(item.course) || { total: 0, passed: 0 };
    course.total++;
    if (state === assignmentStates[0]) course.passed++;
    byCourse.set(item.course, course);
  }
  const total = assignments.length;
  const passed = states[0].count;
  const finished = assignments.filter(item => item.completed === item.total).length;
  let boundary = 0;
  const segments = states.filter(state => state.count).map(state => {
    const start = boundary;
    boundary += state.count;
    return state.color + ' ' + (start * 100 / total) + '% ' + (boundary * 100 / total) + '%';
  });
  const metrics = [
    ['Asignaciones', total, states.at(-1).count + ' pendientes de ingreso'],
    ['Cumplimiento', total ? percentage(passed, total) + '%' : '—', passed + ' de ' + total + ' con evaluación final aprobada'],
    ['Estudio completo', finished, 'Finalizaron todas las clases'],
    ['Intentos registrados', attempts.length, 'Incluye el historial de evaluaciones']
  ];
  const summary = document.getElementById('admin-summary');
  summary.innerHTML = '<dl class="dashboard-metrics">' + metrics.map(([label, value, hint], index) =>
    '<div class="dashboard-metric' + (index === 1 ? ' dashboard-metric-featured' : '') + '"><dt>' + label +
    '</dt><dd>' + value + '</dd><small>' + hint + '</small></div>').join('') + '</dl>' +
    '<div class="dashboard-charts"><section class="dashboard-card"><h3>Estado de las asignaciones</h3>' +
    '<p>Distribución según el avance y los resultados.</p><div class="status-chart"><div class="status-ring" style="--segments:' +
    (segments.join(', ') || '#dce7e2 0% 100%') + '"><div><strong>' + total + '</strong><span>Total</span></div></div><ul>' +
    states.map(state => '<li><span class="status-dot" style="--status-color:' + state.color + '"></span><span>' +
      state.label + '</span><strong>' + state.count + '</strong></li>').join('') +
    '</ul></div><a class="dashboard-link" href="#asignaciones">Ver asignaciones</a></section>' +
    activityChart(attempts) + '</div>' +
    '<section class="dashboard-card course-compliance"><h3>Cumplimiento por curso</h3><p>Asignaciones con evaluación aprobada.</p>' +
    (byCourse.size ? '<ul>' + [...byCourse].sort((a, b) => b[1].total - a[1].total || a[0].localeCompare(b[0], 'es')).map(([title, course]) =>
      '<li><div><strong>' + safe(title) + '</strong><span>' + course.passed + ' de ' + course.total + ' aprobadas</span></div>' +
      '<div class="course-meter" aria-hidden="true"><span style="--width:' + percentage(course.passed, course.total) + '%"></span></div>' +
      '<strong>' + percentage(course.passed, course.total) + '%</strong></li>').join('') + '</ul>' :
      '<div class="dashboard-empty">Aquí verás el cumplimiento cuando registres asignaciones en esta área.</div>') + '</section>';
}

function teachingMeta(course) {
  const count = (items, noun) => items.length + ' ' + noun + (items.length === 1 ? '' : 's');
  return count(course.lessons, 'clase') + ' · ' + count(course.documents, 'documento');
}

function coursePreview(course) {
  return '<p class="teaching-meta">' + teachingMeta(course) + ' · Aprobación ' + course.passingScore + '/100</p>' +
    '<p>' + safe(course.sourceContext || 'Los PDF identifican equipos de ' + course.sourceLine + '.') + '</p>' +
    '<details class="training-item"><summary>Competencias y contenido de estudio</summary><ol>' +
    course.lessons.map(lesson => '<li><strong>' + safe(lesson.title) + '</strong><p>' + safe(lesson.study) + '</p>' +
      '<a href="' + sourceLink(lesson.code, lesson.page) + '" target="_blank" rel="noopener">' + safe(lesson.code) + ' · página ' + lesson.page + '</a></li>').join('') +
    '</ol></details><details class="training-item"><summary>Documentos de referencia</summary><ul>' +
    course.documents.map(document => '<li><a href="' + sourceLink(document.code) + '" target="_blank" rel="noopener">' +
      safe(document.filename) + '</a> · ' + document.pages + ' páginas</li>').join('') +
    '</ul></details><details class="training-item"><summary>Evaluaciones por módulo</summary>' +
    (course.moduleExams || []).map(exam => '<details class="training-item"><summary>' + safe(exam.title) + ' · ' +
      exam.questions.length + ' preguntas' + (exam.questions.length < 30 ? ' · Banco incompleto, revisar' : '') +
      '</summary><ol>' + exam.questions.map(question => '<li>' + safe(question.prompt) +
        '<br><small>Respuesta correcta · ' + safe(question.answer) + '</small></li>').join('') + '</ol></details>').join('') +
    '</details><details class="training-item"><summary>Preguntas de la evaluación final</summary><ol>' +
    course.lessons.map(lesson => '<li>' + safe(lesson.prompt) + '<br><small>Respuesta correcta · ' + safe(lesson.answer) + '</small></li>').join('') +
    '</ol></details>';
}

function teachingCatalog(data) {
  const assigned = data.teaching.flatMap(course => course.documents.map(document => {
    const exam = course.moduleExams.find(item => item.code === document.code);
    const count = exam?.questions.length || 0;
    return '<article class="teaching-card" data-teaching-area="' + safe(course.scope) + '" data-teaching-text="' +
      safe([course.title, document.title, course.scope, document.code].join(' ')) + '">' +
      '<span class="teaching-area">' + safe(course.scope) + '</span><h4>' + safe(document.title) + '</h4>' +
      '<p class="teaching-meta">' + safe(document.code) + ' · ' + document.pages + ' páginas</p>' +
      '<p class="' + (count >= 30 ? 'teaching-meta' : 'training-warning') + '">' +
      (count >= 30 ? 'Banco completo: ' : 'Banco incompleto: ') + count + ' de 30 preguntas' +
      (count >= 30 ? '' : ' · requiere revisión') + '</p>' +
      '<div class="teaching-actions"><a class="btn" href="' + safe(document.pdfHref) +
      '" target="_blank" rel="noopener">Ver contenido</a><a class="btn primary" href="' + safe(course.libraryPath) +
      '#manual/' + encodeURIComponent(document.code) + '">Ver procedimiento</a></div></article>';
  }));
  return '<div class="teaching-filters"><label>Buscar enseñanza<input type="search" id="teaching-search" placeholder="Nombre o código del procedimiento"></label>' +
    '<label>Área<select id="teaching-area"><option value="">Todas las áreas</option>' + areaOptions(data) + '</select></label></div>' +
    '<p id="teaching-empty" class="dashboard-empty" role="status" hidden>Sin coincidencias. Ajusta la búsqueda o el área.</p>' +
    '<section data-teaching-group><div class="teaching-grid">' + assigned.join('') + '</div></section>';
}

function filterTeaching() {
  const normalize = value => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
  const query = normalize(document.getElementById('teaching-search').value);
  const area = document.getElementById('teaching-area').value;
  for (const card of app.querySelectorAll('.teaching-card')) {
    card.hidden = Boolean(area && card.dataset.teachingArea !== area) || !normalize(card.dataset.teachingText).includes(query);
  }
  for (const group of app.querySelectorAll('[data-teaching-group]')) group.hidden = !group.querySelector('.teaching-card:not([hidden])');
  document.getElementById('teaching-empty').hidden = Boolean(app.querySelector('.teaching-card:not([hidden])'));
}

function openTeaching(button) {
  const isCourse = button.dataset.teachingKind === 'teaching';
  const entry = adminData[button.dataset.teachingKind][Number(button.dataset.teachingIndex)];
  const actions = isCourse ?
    '<a class="btn" href="' + safe(entry.libraryPath) + '">Abrir clases</a><a class="btn primary" href="#preparar" data-prepare-course="' + safe(entry.id) + '">Asignar curso</a>' :
    '<a class="btn primary" href="' + safe(entry.href) + '">Abrir biblioteca</a><a class="btn" href="' + safe(entry.trace) + '">Ver trazabilidad</a>';
  const content = isCourse ? coursePreview(entry) : '<ul class="teaching-procedures">' + entry.modules.map(module =>
    '<li><a href="' + safe(module.href) + '"><strong>' + safe(module.title) + '</strong></a><p class="teaching-meta">' +
    module.chapters + ' capítulos · ' + module.questions + ' preguntas</p>' + module.documents.map(reference =>
      '<a class="teaching-reference-link" href="' + safe(reference.href) + '" target="_blank" rel="noopener">' +
      safe(reference.title) + '</a>').join('') + '</li>').join('') + '</ul>';
  document.getElementById('teaching-details').innerHTML = '<div class="teaching-dialog-header"><h2 id="teaching-dialog-title">' +
    safe(entry.title) + '</h2><button type="button" data-close-teaching>Cerrar</button></div><div class="teaching-actions">' +
    actions + '</div>' + content;
  document.getElementById('teaching-dialog').showModal();
}

function updateAssignmentProfile(form) {
  const shart = form.elements.shart;
  const isCN = form.elements.type.value === 'colaborador';
  document.getElementById('assignment-shart').hidden = !isCN;
  shart.disabled = !isCN;
  shart.required = isCN;
  if (!isCN) shart.value = '';
}

function refreshAssignmentPreview() {
  const selected = [...document.getElementById('assign').elements.courses.selectedOptions].map(option => option.value);
  const courses = adminData.teaching.filter(course => selected.includes(course.id));
  document.getElementById('assignment-preview').innerHTML = courses.length
    ? '<ul>' + courses.map(course => '<li><strong>' + safe(course.title) + '</strong> · ' +
      course.documents.length + ' PDF · ' + course.lessons.length + ' capítulos</li>').join('') + '</ul>'
    : '<p>Selecciona uno o más cursos para revisar la asignación.</p>';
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
  const assignments = adminData.assignments.filter(item => !selectedProfile || item.type === selectedProfile);
  document.getElementById('assignments').innerHTML = table(['Participante', 'Perfil', 'Cédula', 'Código CN', 'Cursos', 'Avance', 'Estado', 'Acciones'],
    assignments.map(item => {
      const state = assignmentState(item);
      return row([
        item.name, typeLabel(item.type), '••••' + item.identityTail, item.shart, item.course, item.completed + '/' + item.total,
        state.singular || state.label
      ]).replace('</tr>', '<td><details class="assignment-actions" name="assignment-actions"><summary class="btn" aria-label="Opciones para ' +
        safe(item.name) + '">Opciones</summary><div><button type="button" data-code="' + safe(item.id) + '">' +
        (exampleMode ? 'Ver código de muestra' : 'Generar nuevo código') + '</button>' +
        (exampleMode ? '' : '<button type="button" data-add-courses="' + safe(item.id) + '">Agregar otra evaluación</button>') +
        (exampleMode ? '' : '<button type="button" data-delete-assignment="' + safe(item.id) + '">Eliminar</button>') +
        '</div></details></td></tr>');
    }));
  const history = evaluationHistory().filter(item => (!scope || item.scope === scope) &&
    [item.name, item.identifier, item.title].some(value => String(value ?? '').toLowerCase().includes(search)))
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
  document.getElementById('history').innerHTML = table(['Sección', 'Participante', 'Identificador', 'Evaluación', 'Fecha', 'Duración', 'Nota', 'Resultado', 'Respuestas'],
    history.map(item => row([item.scope, item.name, item.identifier, item.title, readableDate(item.date),
      Number.isFinite(item.seconds) ? item.seconds + ' s' : '—', item.score + '/100', (item.passed ?? item.score >= 70) ? 'Aprobado' : 'No aprobado'])
      .replace('</tr>', '<td>' + attemptDetails(item.answers) + '</td></tr>')));
}

function evaluationHistory() {
  return [...adminData.assignments.flatMap(item => [...item.attempts, ...(item.moduleAttempts || [])].map(attempt => ({
    ...attempt, scope: item.scope, name: item.name, identifier: item.shart || '••••' + item.identityTail,
    type: item.type, scopes: item.scopes || [item.scope],
    title: attempt.moduleTitle ? item.course + ' · Módulo: ' + attempt.moduleTitle : item.course,
    date: attempt.finishedAt, seconds: Math.max(0, Math.round((new Date(attempt.finishedAt) - new Date(attempt.startedAt)) / 1000))
  }))), ...adminData.history];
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
  if (exampleMode) {
    output.innerHTML = '<div class="code-output" role="status"><strong>Código de muestra</strong>' +
      '<p>DEMO-1234 · Este código es ilustrativo y no permite iniciar sesión.</p></div>';
    return;
  }
  output.innerHTML = '<div class="code-output"><label>Código de acceso<input readonly value="' +
    safe(result.code) + '"></label><button type="button" data-copy-code>Copiar código</button><p class="feedback" role="status"></p></div>';
  output.querySelector('input').focus();
}

function confirmAssignmentDeletion(id) {
  const assignment = adminData.assignments.find(item => item.id === id);
  if (!assignment) return;
  const dialog = document.getElementById('delete-assignment-dialog');
  const form = dialog.querySelector('form');
  form.dataset.assignmentId = assignment.id;
  form.reset();
  feedback(form, '');
  document.getElementById('delete-assignment-target').textContent = assignment.name + ' · ' + assignment.course;
  dialog.showModal();
  form.elements.password.focus();
}

function addAssignmentCourses(id) {
  const assignment = adminData.assignments.find(item => item.id === id);
  if (!assignment) return;
  const dialog = document.getElementById('add-course-dialog');
  const form = dialog.querySelector('form');
  form.dataset.assignmentId = id;
  form.reset();
  feedback(form, '');
  document.getElementById('add-course-target').textContent = assignment.name + ' · ' + assignment.course;
  const assigned = new Set((assignment.courses || []).map(course => course.id));
  for (const option of form.elements.courses.options) {
    option.disabled = assigned.has(option.value);
  }
  dialog.showModal();
}

async function route() {
  if (libraryPage && location.hash === '#administracion') return location.replace('/administracion/');
  try {
    if (adminPage) {
      if (adminData && app.querySelector('.admin-navigation')) return selectAdminView();
      adminSession = await authRequest('sesion');
      renderAdmin(await request(exampleMode ? 'admin/ejemplo' : 'admin'));
    } else if (studyCourse && location.hash === '#biblioteca') {
      renderCatalog(await request('catalog'));
    } else if (studyCourse && location.hash.startsWith('#curso/')) {
      const courseId = decodeURIComponent(location.hash.slice('#curso/'.length));
      renderCourse(await readApi('/api/capacitacion/course?curso=' + encodeURIComponent(courseId)));
    } else if (libraryPage && studyCourse) {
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

document.getElementById('leave').addEventListener('click', async event => {
  const button = event.currentTarget;
  const status = document.getElementById('participant-session-status');
  button.disabled = true;
  status.textContent = '';
  try {
    await request('leave', {});
    history.replaceState(null, '', '/capacitacion/');
    enterPage();
  } catch (error) {
    status.textContent = error.message;
  } finally {
    button.disabled = false;
  }
});

app.addEventListener('change', event => {
  if (event.target.id === 'profile-filter' || event.target.id === 'history-filter') showTables();
  if (event.target.id === 'dashboard-scope' || event.target.id === 'dashboard-profile') renderDashboard();
  if (event.target.id === 'teaching-area') filterTeaching();
  if (event.target.matches('#assign [name="type"]')) updateAssignmentProfile(event.target.form);
  if (event.target.matches('#assign [name="courses"]')) refreshAssignmentPreview();
});
app.addEventListener('input', event => {
  if (event.target.id === 'history-search') showTables();
  if (event.target.id === 'teaching-search') filterTeaching();
});

app.addEventListener('submit', async event => {
  const form = event.target;
  if (form.method === 'dialog') return;
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  if (form.id === 'assign' || form.id === 'add-courses') {
    data.courses = [...form.elements.courses.selectedOptions].map(option => option.value);
  }
  const button = form.querySelector('button');
  if (button.disabled) return;
  button.disabled = true;
  try {
    if (form.id === 'enter') renderCourse(await request('enter', data));
    if (form.id === 'admin-login') {
      await authRequest('entrar', data);
      await route();
    }
    if (form.id === 'admin-create-account' && !exampleMode) {
      await authRequest('cuentas/crear', data);
      adminSession = await authRequest('sesion');
      renderAdmin(adminData);
      document.getElementById('account-status').textContent = 'Administrador agregado. Ya puede iniciar sesión con su usuario y contraseña.';
    }
    if (form.id === 'assign') {
      if (exampleMode) return showCode();
      const result = await request('admin/assign', data);
      showCode(result);
      form.reset();
      updateAssignmentProfile(form);
      adminData = await request('admin');
      refreshAssignmentPreview();
      renderDashboard();
      showTables();
    }
    if (form.id === 'add-courses' && !exampleMode) {
      await request('admin/add-courses', { id: form.dataset.assignmentId, courses: data.courses });
      form.closest('dialog').close();
      adminData = await request('admin');
      renderDashboard();
      showTables();
      document.getElementById('assignment-status').textContent =
        'Cursos agregados. El participante conserva el mismo código de acceso.';
    }
    if (form.id === 'delete-assignment' && !exampleMode) {
      const cancel = form.querySelector('[data-cancel-delete]');
      cancel.disabled = true;
      try {
        await request('admin/delete', { id: form.dataset.assignmentId, password: data.password });
      } finally {
        form.elements.password.value = '';
        cancel.disabled = false;
      }
      form.closest('dialog').close();
      adminData.assignments = adminData.assignments.filter(item => item.id !== form.dataset.assignmentId);
      renderDashboard();
      showTables();
      document.getElementById('replacement-code').replaceChildren();
      document.getElementById('assignment-status').textContent = 'Asignación eliminada.';
    }
    if (form.dataset.study) {
      const id = Number(form.dataset.study);
      renderCourse(await request('study', { id, course: studyCourse.courseId }));
    }
    if (form.id === 'exam') {
      const answers = Array.from(form.querySelectorAll('fieldset'), (_, index) => Number(data['q' + index]));
      const result = await request('finish', {
        examId: activeExam.id, module: activeExam.module, course: studyCourse.courseId, answers
      });
      studyCourse = await request('course?curso=' + encodeURIComponent(studyCourse.courseId));
      renderResult(result);
    }
  } catch (error) {
    if (adminPage && error.status === 401 && form.id !== 'admin-login') {
      adminData = null;
      await route();
    } else if (!adminPage && !libraryPage && form.id !== 'enter' && error.status === 401) enterPage();
    else {
      feedback(form, error.message);
      if (form.id === 'enter') {
        form.elements.cedula.value = '';
        form.elements.cedula.focus();
      }
      if (form.id === 'admin-login') {
        form.elements.password.value = '';
        form.elements.password.focus();
      }
      if (form.id === 'delete-assignment') form.elements.password.focus();
    }
  } finally {
    button.disabled = false;
  }
});

app.addEventListener('click', async event => {
  const accountToggle = event.target.closest('[data-admin-active]');
  if (accountToggle && !exampleMode) {
    accountToggle.disabled = true;
    try {
      await authRequest('cuentas/estado', {
        id: accountToggle.dataset.adminActive,
        active: accountToggle.dataset.active === 'true'
      });
      adminSession = await authRequest('sesion');
      renderAdmin(adminData);
      document.getElementById('account-status').textContent = 'Estado de la cuenta actualizado.';
    } catch (error) {
      const status = document.getElementById('account-status');
      if (error.status === 401) {
        adminData = null;
        await route();
      } else if (status) status.textContent = error.message;
    } finally {
      accountToggle.disabled = false;
    }
    return;
  }
  const addCourses = event.target.closest('[data-add-courses]');
  if (addCourses && !exampleMode) return addAssignmentCourses(addCourses.dataset.addCourses);
  if (event.target.closest('[data-cancel-add-courses]')) return document.getElementById('add-course-dialog').close();
  const deletion = event.target.closest('[data-delete-assignment]');
  if (deletion && !exampleMode) return confirmAssignmentDeletion(deletion.dataset.deleteAssignment);
  if (event.target.closest('[data-cancel-delete]')) return document.getElementById('delete-assignment-dialog').close();
  const teaching = event.target.closest('[data-teaching-kind]');
  if (teaching) return openTeaching(teaching);
  if (event.target.closest('[data-close-teaching]')) {
    document.getElementById('teaching-dialog').close();
    return;
  }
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
    document.getElementById('teaching-dialog').close();
    document.getElementById('assign').elements.course.value = prepare.dataset.prepareCourse;
    refreshAssignmentPreview();
    return;
  }
  const button = event.target.closest('button');
  if (!button || !['return-course', 'start-exam', 'admin-logout'].includes(button.id) &&
      !button.matches('[data-copy-code], [data-code], [data-module-exam]')) return;
  button.disabled = true;
  try {
    if (button.id === 'admin-logout') {
      await authRequest('salir', {});
      adminData = null;
      adminSession = null;
      history.replaceState(null, '', '/administracion/');
      await adminLogin();
    }
    if (button.id === 'return-course') {
      const target = activeExam?.module ? moduleEvaluationLink(activeExam.module) : '#biblioteca';
      activeExam = null;
      if (studyCourse && location.hash !== target) location.hash = target;
      else await route();
    }
    if (button.id === 'start-exam') renderExam(await request('exam', { course: studyCourse.courseId }));
    if (button.dataset.moduleExam) renderExam(await request('exam', {
      module: button.dataset.moduleExam, course: studyCourse.courseId
    }));
    if (button.hasAttribute('data-copy-code')) {
      const field = button.closest('.code-output').querySelector('input');
      field.select();
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(field.value);
      else if (!document.execCommand('copy')) throw Error('Selecciona el código y cópialo con Ctrl+C.');
      feedback(button.parentElement, 'Código copiado.');
    }
    if (button.dataset.code) {
      const result = exampleMode ? undefined : await request('admin/code', { id: button.dataset.code });
      button.closest('details')?.removeAttribute('open');
      showCode(result, 'replacement-code');
    }
  } catch (error) {
    if (adminPage && error.status === 401) {
      adminData = null;
      return route();
    }
    if (!adminPage && !libraryPage && error.status === 401) return enterPage();
    const message = button.closest('.panel')?.querySelector('[role="status"]') ||
      app.querySelector('#course-status, [role="status"]');
    if (message) message.textContent = error.message;
  } finally {
    button.disabled = false;
  }
});

window.addEventListener('hashchange', route);
route();
