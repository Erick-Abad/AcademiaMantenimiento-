'use strict';

const app = document.getElementById('app');
const libraryView = globalThis.AcademiaBiblioteca;
const safe = value => String(value ?? '').replace(/[&<>"']/g, symbol => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[symbol]));
const readableDate = value => value ? new Date(value).toLocaleString('es-EC', { timeZone: 'America/Guayaquil' }) : '—';
function wrapPdfText(text, limit = 92) {
  const words = String(text ?? '').replace(/\s+/g, ' ').trim().split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? line + ' ' + word : word;
    if (candidate.length <= limit) line = candidate;
    else {
      if (line) lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function pdfText(value) {
  return String(value ?? '')
    .replace(/[–—]/g, '-')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, '');
}

function pdfEscape(value) {
  return pdfText(value).replace(/([\\()])/g, '\\$1');
}

function createEvaluationPdf(documentData) {
  const margin = 50;
  const pageWidth = 595;
  const pageHeight = 842;
  const pages = [];
  let lines = [];
  let y = 790;

  function addLine(text, size = 10, bold = false) {
    if (y < 65) {
      pages.push(lines);
      lines = [];
      y = 790;
    }
    lines.push({ text: pdfEscape(text), size, bold, y });
    y -= size + 5;
  }

  function addSeparator() {
    if (y < 65) {
      pages.push(lines);
      lines = [];
      y = 790;
    }
    lines.push({ line: true, y });
    y -= 12;
  }

  addLine('ACADEMIA TECNICA DE ENVASADO', 16, true);
  addLine('Documento formal de evaluación', 12, true);
  addSeparator();
  addLine('Curso: ' + (documentData.course || '—'), 11, true);
  addLine('Participante: ' + (documentData.name || '—'), 11);
  addLine('Identificador/CN: ' + (documentData.identifier || '—'), 11);
  addLine('Fecha: ' + (documentData.date || '—'), 11);
  addLine('Duración: ' + (documentData.seconds == null ? '—' : documentData.seconds + ' segundos'), 11);
  addLine('Nota: ' + documentData.score + '/100', 12, true);
  addLine('Resultado: ' + (documentData.passed ? 'APROBADO' : 'NO APROBADO'), 12, true);
  if (documentData.safetyRequired != null) {
    addLine('Seguridad: ' + documentData.safetyCorrect + ' de ' + documentData.safetyTotal +
      ' correctas. Mínimo: ' + documentData.safetyRequired, 10);
  }
  addSeparator();
  addLine('DETALLE DE RESPUESTAS', 12, true);

  (documentData.answers || []).forEach((answer, index) => {
    for (const line of wrapPdfText((index + 1) + '. ' + (answer.prompt || 'Pregunta'), 88)) addLine(line, 10, true);
    for (const line of wrapPdfText('Respuesta marcada: ' + (answer.selected ?? 'Sin respuesta'), 88)) addLine(line, 10);
    for (const line of wrapPdfText('Respuesta correcta: ' + (answer.expected ?? 'No disponible'), 88)) addLine(line, 10);
    addLine('Estado: ' + (answer.correct ? 'CORRECTA' : 'INCORRECTA'), 10, true);
    addLine('Referencia: ' + (answer.reference || (answer.code ? answer.code + ' - p. ' + (answer.page ?? '—') : '—')), 9);
    addSeparator();
  });

  if (y < 150) {
    pages.push(lines);
    lines = [];
    y = 790;
  }
  addLine('FIRMAS', 12, true);
  y -= 28;
  lines.push({ signature: 'Participante', y });
  y -= 35;
  lines.push({ signature: 'Administrador / Instructor', y });
  y -= 20;
  addLine('Fecha de emisión: ' + readableDate(new Date().toISOString()), 9);
  addLine('Este documento registra las respuestas entregadas en la evaluación.', 8);
  pages.push(lines);

  const objects = [];
  const fontId = 3 + pages.length;
  objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objects[2] = '<< /Type /Pages /Kids [' + pages.map((_, index) => (3 + index) + ' 0 R').join(' ') + '] /Count ' + pages.length + ' >>';
  pages.forEach((pageLines, index) => {
    const pageId = 3 + index;
    const fontRef = 3 + pages.length;
    const streamId = fontRef + 1 + index;
    let stream = 'q\n';
    stream += '0.2 0.2 0.2 RG 0.5 w\n';
    for (const item of pageLines) {
      if (item.line) stream += '50 ' + item.y + ' m 545 ' + item.y + ' l S\n';
      else if (item.signature) {
        stream += '50 ' + item.y + ' m 250 ' + item.y + ' l S\n';
        stream += '340 ' + item.y + ' m 540 ' + item.y + ' l S\n';
        stream += 'BT /F1 9 Tf 50 ' + (item.y - 14) + ' Td (' + pdfEscape(item.signature) + ') Tj ET\n';
        stream += 'BT /F1 9 Tf 340 ' + (item.y - 14) + ' Td (' + pdfEscape(item.signature === 'Participante' ? 'Instructor' : 'Firma') + ') Tj ET\n';
      } else {
        stream += 'BT /F1 ' + item.size + ' Tf ' + margin + ' ' + item.y + ' Td (' + item.text + ') Tj ET\n';
      }
    }
    stream += 'Q';
    objects[pageId] = '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + pageWidth + ' ' + pageHeight +
      '] /Resources << /Font << /F1 ' + fontRef + ' 0 R >> >> /Contents ' + streamId + ' 0 R >>';
    objects[streamId] = '<< /Length ' + stream.length + ' >>\nstream\n' + stream + '\nendstream';
  });
  objects[fontId] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (let id = 1; id < objects.length; id++) {
    if (!objects[id]) continue;
    offsets[id] = pdf.length;
    pdf += id + ' 0 obj\n' + objects[id] + '\nendobj\n';
  }
  const xref = pdf.length;
  const maxId = objects.length - 1;
  pdf += 'xref\n0 ' + (maxId + 1) + '\n';
  pdf += '0000000000 65535 f \n';
  for (let id = 1; id <= maxId; id++) {
    pdf += (offsets[id] || 0).toString().padStart(10, '0') + ' 00000 n \n';
  }
  pdf += 'trailer\n<< /Size ' + (maxId + 1) + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF';
  return new Blob([Uint8Array.from(pdf, char => char.charCodeAt(0) & 0xff)], { type: 'application/pdf' });
}

function downloadEvaluationPdf(data) {
  const blob = createEvaluationPdf(data);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const cleanName = String(data.name || 'participante').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase();
  link.href = url;
  link.download = 'evaluacion-' + (cleanName || 'participante') + '-' + new Date().toISOString().slice(0, 10) + '.pdf';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const profileLabels = { colaborador: 'Colaborador CN', contratista: 'Contratista' };
const typeLabel = value => profileLabels[value] || 'Sin perfil';
const profileOptions = Object.entries(profileLabels).map(([value, label]) => '<option value="' + value + '">' + label + '</option>').join('');
const siteName = 'Soporte de Aprendizaje Técnico de Envasado';
const sourceLink = (code, page, courseId) => '/capacitacion/documentos/' + encodeURIComponent(code) + '.pdf?curso=' +
  encodeURIComponent(courseId) + (page ? '#page=' + page : '');
let adminData;
let adminSession;
let activeExam;
let studyCourse;
const evaluationPdfRecords = new Map();
const adminPage = location.pathname === '/administracion/';
const exampleMode = adminPage && new URLSearchParams(location.search).get('vista') === 'ejemplo';
const libraryPage = !adminPage && location.pathname !== '/capacitacion/';
const chapterLink = (code, index) => '#capitulo/' + encodeURIComponent(code) + '/' + index;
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
  library.textContent = mode === 'participant' ? 'Mis cursos' : 'Biblioteca';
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
  const figure = picture ? '<figure><button type="button" class="training-figure" data-figure="' + safe(picture.href) +
    '" data-description="' + safe(picture.description) + '"><img loading="lazy" src="' + safe(picture.href) +
    '" alt="' + safe(picture.description) + '"><span>Ampliar figura</span></button><figcaption>' +
    safe(picture.description) + (picture.page ? ' · ' + safe(picture.code) + ', p. ' + picture.page : '') + '</figcaption></figure>' : '';
  const overview = '<div' + (figure ? ' class="training-lesson"' : '') + '><div><h4>' + safe(activity.objective) + '</h4><ul>' +
    activity.points.map(point => '<li>' + safe(point) + '</li>').join('') + '</ul></div>' + figure + '</div>';
  if (activity.scenarios?.length) return overview + scenarioPractice(activity.scenarios);
  if (!activity.prompt) return overview;
  const answers = activity.options.map((option, index) => ({ option, correct: index === 0 }));
  const first = lesson.id % answers.length;
  const ordered = answers.slice(first).concat(answers.slice(0, first));
  return overview + '<fieldset class="training-practice" data-practice data-explanation="' + safe(activity.feedback) +
    '"><legend>Reto de práctica</legend><p>' + safe(activity.prompt) + '</p><div class="practice-options">' +
    ordered.map(({ option, correct }) => '<button type="button" data-practice-choice="' + (correct ? 'correct' : 'incorrect') +
      '" aria-pressed="false">' + safe(option) + '</button>').join('') +
    '</div><p class="feedback practice-feedback" role="status"></p></fieldset>';
}

function scenarioPractice(scenarios) {
  return '<section class="scenario-practice" data-scenarios><div class="scenario-heading"><h3>Práctica guiada</h3>' +
    '<span data-scenario-progress aria-live="polite">0 de ' + scenarios.length + ' resueltos</span></div>' +
    scenarios.map(({ title, prompt, correct, choices }, index) =>
      '<section data-scenario-step="' + index + '"' + (index ? ' hidden' : '') + '>' +
      '<h4 tabindex="-1">' + (index + 1) + ' de ' + scenarios.length + ' · ' + safe(title) + '</h4>' +
      '<p>' + safe(prompt) + '</p><div class="practice-options">' +
      choices.map(([option, feedback], position) => '<button type="button" data-scenario-choice="' + (position === correct ? 'correct' : 'incorrect') +
        '" data-scenario-feedback="' + safe(feedback) + '" aria-pressed="false">' + safe(option) + '</button>').join('') +
      '</div><p class="scenario-feedback" role="status"></p><div class="study-actions">' +
      (index ? '<button type="button" data-scenario-nav="' + (index - 1) + '">Caso anterior</button>' : '') +
      '<button class="primary" type="button" data-scenario-next data-scenario-nav="' + (index + 1) + '" disabled>' +
      (index + 1 === scenarios.length ? 'Ver resumen' : 'Siguiente caso') + '</button></div></section>'
    ).join('') + '<section data-scenario-step="' + scenarios.length + '" hidden><h4 tabindex="-1">Práctica completada</h4>' +
    '<p>Puedes repasar las decisiones o confirmar la revisión de esta clase.</p>' +
    '<button type="button" data-scenario-nav="0">Repasar los casos</button></section></section>';
}

function evaluationProgress(course) {
  const completedCount = course.lessons.filter(lesson => course.completed.includes(lesson.id)).length;
  return { completedCount, remaining: course.lessons.length - completedCount, pendingModules: [] };
}

function courseReadyForEvaluation(course) {
  if (!course.assigned || !course.assessment?.ready) return false;
  const { remaining, pendingModules } = evaluationProgress(course);
  return remaining === 0 && pendingModules.length === 0;
}

function firstIncompleteProcedureChapter(course) {
  const procedures = course.documents.filter(document => !document.embeddedSafety);
  for (const document of procedures) {
    const chapters = course.lessons.filter(lesson => lesson.code === document.code);
    const chapter = chapters.find(lesson => !course.completed.includes(lesson.id));
    if (chapter) return { document, chapter, index: chapters.indexOf(chapter) + 1 };
  }
  return null;
}

function nextProcedureAfter(course, code) {
  const procedures = course.documents.filter(document => !document.embeddedSafety);
  const index = procedures.findIndex(document => document.code === code);
  if (index < 0) return null;
  for (const document of procedures.slice(index + 1)) {
    const chapters = course.lessons.filter(lesson => lesson.code === document.code);
    const chapter = chapters.find(lesson => !course.completed.includes(lesson.id)) || chapters[0];
    if (chapter) return { document, chapter, index: chapters.indexOf(chapter) + 1 };
  }
  return firstIncompleteProcedureChapter(course);
}

function evaluationPanel(course, example = false) {
  const { completedCount, remaining, pendingModules } = evaluationProgress(course);
  const assessment = course.assessment;
  const bankStatus = assessment?.bankComplete
    ? 'Banco completo: 30 preguntas.'
    : 'Banco incompleto: ' + (assessment?.questionCount || 0) + ' de 30 preguntas; requiere revisión.';
  return '<section class="panel" id="course-evaluation"><h2>Evaluación del curso completo</h2><p>' +
    safe(course.name) + ' · ' + typeLabel(course.type) + '</p>' +
    '<p>' + completedCount + ' de ' + course.lessons.length + ' capítulos estudiados. Puntaje mínimo de ' +
    course.passingScore + '/100.</p>' +
    '<p class="' + (assessment?.bankComplete ? '' : 'training-warning') + '">' + bankStatus +
    (assessment?.ready ? ' Se presentarán 8 preguntas al azar, con ' + assessment.examSafetyCount +
      ' de Seguridad y ' + (8 - assessment.examSafetyCount) + ' del resto del curso. Para aprobar, acierta al menos ' +
      assessment.minimumSafetyCorrect + ' de Seguridad y alcanza el puntaje mínimo.' : '') + '</p>' +
    (example || !course.assigned ? '<p>La evaluación solo está disponible si este curso está asignado a tu código.</p>' :
      !assessment?.ready ? '<p>El curso requiere un banco de 30 preguntas para habilitar la evaluación.</p>' :
      remaining === 0 && pendingModules.length ? '<p>Confirma Seguridad en los procedimientos pendientes.</p><ul>' +
        pendingModules.map(code => '<li><a href="' + libraryView.manualLink(code) + '">' +
          safe(course.documents.find(document => document.code === code).title) + '</a></li>').join('') + '</ul>' :
      remaining === 0 ? '<button id="start-exam" class="primary">Realizar evaluación del curso</button>' :
      '<p>Completa ' + (remaining === 1 ? 'el capítulo pendiente' : 'los ' + remaining + ' capítulos pendientes') +
      ' para iniciar la evaluación.</p>') +
    '<p class="feedback training-error" role="status" id="course-status"></p>' +
    evaluationAttempts(course.attempts) + '</section>';
}

function evaluationAttempts(attempts) {
  return attempts.length ? '<h3>Mis intentos</h3>' + table(['Fecha', 'Nota', 'Resultado'], attempts.map(item =>
    row([readableDate(item.finishedAt), item.score + '/100', item.passed ? 'Aprobado' : 'No aprobado']))) : '';
}

function lessonHref(lesson, origin) {
  const chapters = studyCourse.lessons.filter(candidate => candidate.code === lesson.code);
  return chapterLink(lesson.code, chapters.indexOf(lesson) + 1) + (origin ? '/' + encodeURIComponent(origin) : '');
}

function requiredSafety(code) {
  const safety = studyCourse.safety;
  return [...(safety?.first || []), ...(safety?.modules[code] || [])];
}

function continueAfterSafety(origin, completed) {
  const isProcedure = lesson => !requiredSafety(lesson.code).includes(lesson.id);
  const eligible = lesson => isProcedure(lesson) && (!completed.includes(lesson.id) || lesson.pending);
  const target = origin.chapters.find(eligible) || studyCourse.lessons.find(eligible) ||
    origin.chapters.find(isProcedure);
  if (!target) return libraryView.btn('Ir a la evaluación', '#evaluacion/' + encodeURIComponent(studyCourse.courseId), 'primary');
  if (target.pending?.length) {
    return libraryView.btn('Continuar con Seguridad del procedimiento →', manualSafetyHref(target.code), 'primary');
  }
  return libraryView.btn('Continuar al procedimiento →', lessonHref(target), 'primary');
}

function chapterCards(lessons, completed, origin, next) {
  return '<ul class="study-grid">' + lessons.map(lesson => {
    const status = completed?.includes(lesson.id) ? (origin ? 'Revisado' : 'Estudiado') : '';
    const source = studyCourse.documents.find(document => document.code === lesson.code);
    const label = status || lesson.reference || (origin ? (source.origin || lesson.code) : 'Página ' + lesson.page);
    const card = '<span>' + safe(lesson.title) + '</span><small>' +
      safe(lesson.pending ? 'Primero revisa la seguridad inicial' : label) + '</small>';
    return '<li>' + (lesson.pending ? '<div class="study-card study-card-locked">' + card + '</div>' :
      '<a class="study-card' + (lesson === next ? ' study-card-next' : '') + '" href="' + lessonHref(lesson, origin) + '">' +
      card + '<span class="study-arrow" aria-hidden="true">→</span></a>') + '</li>';
  }).join('') + '</ul>';
}

function manualSafetyHref(code) {
  return '#seguridad/' + encodeURIComponent(code);
}

function modulePage(manual, completed, showSafety = false) {
  const ids = requiredSafety(manual.code);
  const safety = ids.map(id => studyCourse.lessons.find(lesson => lesson.id === id)).filter(Boolean);
  const procedure = manual.chapters.filter(chapter => !ids.includes(chapter.id));
  const next = completed && safety.find(lesson => !completed.includes(lesson.id));
  const showReview = safety.length > 0;
  const sourceDocuments = showReview ? studyCourse.documents.filter(document => safety.some(lesson => lesson.code === document.code)) : [manual];
  const originals = sourceDocuments.filter(document => document.pdfHref);
  const links = originals.length ? '<div class="study-actions">' + originals.map(document =>
    '<a class="btn" href="' + safe(document.pdfHref) + '" target="_blank" rel="noopener">PDF original · ' + safe(document.code) + '</a>'
  ).join('') + '</div>' : '';
  const steps = safety.length && procedure.length ? '<nav class="study-actions" aria-label="Secciones del procedimiento">' +
    '<a class="btn primary" href="' + manualSafetyHref(manual.code) + '">Seguridad</a>' +
    '<a class="btn" href="' + libraryView.manualLink(manual.code) + '">Procedimiento</a></nav>' : '';
  const review = '<section class="panel safety-panel" id="course-safety"><div class="row"><h2>Seguridad</h2>' +
    (completed ? '<strong>' + safety.filter(lesson => completed.includes(lesson.id)).length + ' de ' + safety.length + ' estudiados</strong>' : '') +
    '</div>' + chapterCards(safety, completed, manual.code, next) + links + '</section>';
  const chapters = '<section class="panel procedure-panel"><h2>Capítulos del procedimiento</h2>' +
    (completed ? libraryView.bar(procedure.filter(chapter => completed.includes(chapter.id)).length, procedure.length, 'Avance del procedimiento') : '') +
    chapterCards(procedure, completed) + links + '</section>';
  show('<div class="study-page-nav">' + libraryView.btn('← Volver al curso', manual.listHref) + '</div>' +
    '<section class="panel study-heading"><p>' + safe(manual.code) + '</p><h1>' + safe(manual.title) + '</h1><p>' +
    safe(manual.objective) + '</p>' + steps + '</section>' +
    (showReview ? review + chapters : chapters));
}

function chapterPage(manual, index, completed, origin) {
  const chapter = manual.chapters[index - 1];
  if (chapter.pending?.length) {
    const prerequisite = studyCourse.lessons.find(lesson => lesson.id === chapter.pending[0]);
    return show('<section class="panel"><h1>Seguridad pendiente</h1><p>Completa los capítulos de Seguridad antes de continuar.</p>' +
      libraryView.btn('Continuar con Seguridad', lessonHref(prerequisite, manual.code), 'primary') + '</section>');
  }
  const read = completed?.includes(chapter.id);
  const required = requiredSafety(origin.code);
  const isSafety = required.includes(chapter.id);
  const backHref = isSafety ? manualSafetyHref(origin.code) : libraryView.manualLink(origin.code);
  const back = libraryView.btn(isSafety ? '← Volver a Seguridad' : '← Volver al procedimiento', backHref);
  const nextSafety = isSafety && required.map(id => studyCourse.lessons.find(item => item.id === id))
    .find(item => item.id !== chapter.id && !item.pending && (completed ? !completed.includes(item.id) : required.indexOf(item.id) > required.indexOf(chapter.id)));
  const next = isSafety ? nextSafety : manual.chapters.slice(index).find(item => !required.includes(item.id) && !item.pending);
  const lastProcedure = Boolean(completed && !isSafety && !manual.chapters.slice(index).some(item => !required.includes(item.id)));
  const source = studyCourse.documents.find(item => item.code === chapter.code);
  const canContinue = isSafety && !origin.chapters.some(item => item.pending) &&
    origin.chapters.some(item => !required.includes(item.id));
  show('<div class="study-page-nav">' + back + '</div><section class="panel study-content"><div class="row"><span class="eyebrow">' +
    (isSafety ? 'SEGURIDAD' : 'PROCEDIMIENTO') + '</span>' + (read ? '<strong>' + (isSafety ? 'Revisado' : 'Estudiado') + '</strong>' : '') +
    '</div><h1>' + safe(chapter.title) + '</h1>' +
    (chapter.reference || source.origin ? '<p class="study-source">Fuente · ' + safe(source.code) + ' · ' +
      safe(chapter.reference || source.origin) + '</p>' : '') +
    lessonBody(chapter) +
    '</section>' +
    '<div class="study-actions chapter-nav">' +
    (completed && !read ? '<form data-study="' + chapter.id + '"' +
      (lastProcedure ? ' data-finish-procedure="' + safe(manual.code) + '"' : '') + '><button class="primary">' +
      (isSafety ? 'Marcar como estudiado' : lastProcedure ? 'Finalizar procedimiento' : 'Marcar como estudiado') +
      '</button><p class="feedback training-error" role="status"></p></form>' :
      lastProcedure ? libraryView.btn('Finalizar procedimiento', '#finalizar/' + encodeURIComponent(manual.code), 'primary') :
      next ? libraryView.btn(isSafety ? 'Siguiente revisión →' : 'Siguiente capítulo →', lessonHref(next, isSafety ? origin.code : undefined), 'primary') :
      isSafety && completed ? continueAfterSafety(origin, completed) : canContinue ?
        libraryView.btn('Continuar al procedimiento →', libraryView.manualLink(origin.code), 'primary') : '') + '</div>');
}

function procedureCompletion(manual, completed) {
  const pending = manual.chapters.filter(chapter => chapter.pending || !completed.includes(chapter.id));
  const { remaining, pendingModules } = evaluationProgress(studyCourse);
  const ready = studyCourse.assigned && studyCourse.assessment.ready && !remaining && !pendingModules.length;
  const back = libraryView.manualLink(manual.code);
  const body = pending.length ?
    '<p>Completa los capítulos pendientes para finalizar este procedimiento.</p>' + libraryView.btn('Completar capítulos', back, 'primary') :
    '<p>Tu avance quedó guardado.</p><div class="study-actions">' +
    (ready ? libraryView.btn('Ir a la evaluación', '#evaluacion/' + encodeURIComponent(studyCourse.courseId), 'primary') +
      libraryView.btn('Omitir por ahora', manual.listHref) :
      libraryView.btn('Volver al curso', manual.listHref, 'primary')) + '</div>' +
    (!ready ? '<p>' + (!remaining && !pendingModules.length ?
      'La evaluación del curso aún no está habilitada.' : 'La evaluación se habilita cuando completas el curso y sus revisiones de Seguridad.') + '</p>' : '');
  show('<div class="study-page-nav">' + libraryView.btn('← Volver al procedimiento', back) + '</div>' +
    '<section class="panel study-heading procedure-completion"><h1>' +
    (pending.length ? 'Procedimiento pendiente' : 'Procedimiento finalizado') + '</h1><p>' + safe(manual.title) + '</p>' + body + '</section>');
}

function renderStudy() {
  const course = studyCourse;
  const completed = course.completed || null;
  const courseLink = completed ? '#curso/' + encodeURIComponent(course.courseId) : '#biblioteca';
  const modules = course.documents.map(document => {
    const chapters = course.lessons.filter(chapter => chapter.code === document.code);
    return { ...document, chapters, listHref: courseLink, action: 'Abrir procedimiento' };
  });
  const [section, code, chapter, originCode] = location.hash.slice(1).split('/');
  const manual = modules.find(candidate => candidate.code === code);
  const index = Number(chapter);
  if (section === 'seguridad' && manual) return modulePage(manual, completed, true);
  if (section === 'manual' && manual) return modulePage(manual, completed);
  if (section === 'finalizar' && manual && completed) return procedureCompletion(manual, completed);
  if (section === 'capitulo' && manual && Number.isInteger(index) && index > 0 && index <= manual.chapters.length) {
    const origin = modules.find(candidate => candidate.code === originCode &&
      requiredSafety(candidate.code).includes(manual.chapters[index - 1].id)) || manual;
    return chapterPage(manual, index, completed, origin);
  }
  if (section === 'evaluacion' && completed) {
    return show('<div class="study-page-nav">' + libraryView.btn('← Volver al curso', courseLink) + '</div>' + evaluationPanel(course));
  }
  if (section === 'trazabilidad') {
    const list = manual ? [manual] : modules;
    return show('<section class="panel"><h1>Matriz de trazabilidad</h1><p><a href="' + courseLink + '">' +
      (completed ? 'Volver a mi curso' : 'Volver a la biblioteca') + '</a></p>' +
      table(['Código', 'Página de la fuente', 'Capítulo', 'Figura'], list.flatMap(entry => entry.chapters.map((item, position) =>
        '<tr><td>' + safe(entry.code) + '</td><td>' + safe(item.reference || item.page) + '</td><td><a href="' + chapterLink(entry.code, position + 1) + '">' +
        safe(item.title) + '</a></td><td>' + (item.picture?.page ? safe(item.picture.code) + ', p. ' + item.picture.page :
          safe(item.picture?.description || '—')) + '</td></tr>'))) + '</section>');
  }
  const procedures = modules.filter(item => !item.embeddedSafety);
  const visibleModules = procedures.length ? procedures : modules;
  const back = completed ? '/capacitacion/#biblioteca' : '/administracion/#ensenanzas';
  show('<div class="study-page-nav">' + libraryView.btn(completed ? '← Mis cursos' : '← Cursos y Biblioteca', back) + '</div>' + libraryView.page({
    manuals: visibleModules, title: course.libraryTitle, example: visibleModules[0].code,
    description: course.description, listTitle: course.safety ? 'Procedimientos' : undefined,
    extra: '<p class="notice">' + safe(course.notice) + '</p>'
  }));
  libraryView.populate(app, visibleModules, manual => completed ? manual.chapters.filter(item => completed.includes(item.id)).length : null, 'retos');
}

function renderCatalog(items) {
  document.title = 'Mis cursos | ' + siteName;
  configurePortalHeader('participant');
  document.getElementById('washer-brand').textContent = siteName;
  document.getElementById('portal-brand').removeAttribute('href');
  document.getElementById('participant-controls').hidden = false;
  document.getElementById('participant-evaluation').hidden = true;
  show('<section class="hero"><div><h1>Mis cursos</h1></div></section>' +
    '<section class="panel"><div class="teaching-grid">' + items.map(course =>
      '<article class="teaching-card"><span class="teaching-area">' + safe(course.scope) + '</span><h2>' + safe(course.title) +
      '</h2><p>' + course.lessons + ' capítulos</p><div class="teaching-actions"><a class="btn primary" href="#curso/' +
      encodeURIComponent(course.id) + '">Abrir curso</a></div></article>'
    ).join('') + '</div></section>');
}

function renderCourse(course) {
  studyCourse = course;
  const assigned = Boolean(course.assigned);
  const participant = typeof course.name === 'string';
  if (participant && !libraryPage) {
    const url = new URL(location.href);
    url.searchParams.set('curso', course.courseId);
    history.replaceState(null, '', url);
  }
  document.title = course.libraryTitle + ' | ' + siteName;
  const brand = document.getElementById('washer-brand');
  brand.textContent = course.libraryTitle;
  configurePortalHeader(participant ? 'participant' : 'visitor');
  document.getElementById('participant-controls').hidden = !participant;
  const evaluationLink = document.getElementById('participant-evaluation');
  evaluationLink.hidden = !participant || !assigned;
  if (participant && assigned) evaluationLink.href = '#evaluacion/' + encodeURIComponent(course.courseId);
  if (participant) document.getElementById('portal-brand').removeAttribute('href');
  else document.getElementById('portal-brand').setAttribute('href', '/');
  const equipmentMenu = document.getElementById('washer-menu');
  equipmentMenu.hidden = true;
  for (const link of equipmentMenu.querySelectorAll('a')) {
    if (course.libraryPath.startsWith(link.pathname)) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  if (!participant) document.getElementById('portal-library').href = '#biblioteca';
  renderStudy();
}

function renderExam(exam) {
  activeExam = exam;
  let saved = [];
  try { saved = JSON.parse(sessionStorage.getItem('academy-exam-' + exam.id) || '[]'); } catch {}
  show('<section class="panel"><span class="eyebrow">EVALUACIÓN DEL CURSO</span><h1>' +
    safe(studyCourse.libraryTitle) + '</h1><button id="return-course" type="button">Volver al curso</button>' +
    '<form id="exam" class="training-exam">' +
    exam.questions.map((question, index) => '<fieldset data-code="' + safe(question.code) + '"><legend>' + (index + 1) + '. ' + safe(question.prompt) + '</legend>' +
      '<p class="training-question-category">' + (question.safety ? 'Seguridad' : 'Procedimiento') + '</p>' +
      question.options.map((option, position) => '<label class="radio-choice"><input type="radio" name="q' + index + '" value="' + position +
        '" required' + (saved[index] === String(position) ? ' checked' : '') + '><span>' + safe(option) + '</span></label>').join('') + '</fieldset>').join('') +
    '<p class="feedback training-error" role="status"></p><button class="primary">Enviar evaluación</button></form></section>');
}

function evaluationOutcome(attempt, heading) {
  const wrong = attempt.answers.filter(answer => !answer.correct);
  return '<' + heading + '>' + (attempt.passed ? 'Aprobado' : 'No aprobado') + '</' + heading + '><p class="score">' + attempt.score + '<small>/100</small></p>' +
    '<p>' + attempt.correct + ' de ' + attempt.answers.length + ' respuestas correctas.</p>' +
    (attempt.safetyRequired ? '<p>Seguridad: ' + attempt.safetyCorrect + ' de ' + attempt.safetyTotal +
      ' correctas. Mínimo para aprobar: ' + attempt.safetyRequired + '.</p>' : '') +
    (wrong.length ? '<p><strong>Temas para reforzar</strong></p><ul class="training-docs">' + wrong.map(answer => '<li><strong>' + safe(answer.title) +
      '</strong> · ' + safe(answer.expected) + ' · ' + safe(answer.code) + ' · ' + safe(answer.reference || ('p. ' + answer.page)) +
      '</li>').join('') + '</ul>' : '');
}

function renderResult(attempt) {
  evaluationPdfRecords.set('student-' + attempt.id, {
    name: studyCourse?.name || '',
    identifier: studyCourse?.identity || studyCourse?.identifier || '',
    course: studyCourse?.title || studyCourse?.libraryTitle || '',
    date: readableDate(attempt.finishedAt),
    seconds: attempt.finishedAt && attempt.startedAt
      ? Math.max(0, Math.round((new Date(attempt.finishedAt) - new Date(attempt.startedAt)) / 1000))
      : undefined,
    score: attempt.score,
    passed: attempt.passed,
    safetyCorrect: attempt.safetyCorrect,
    safetyRequired: attempt.safetyRequired,
    safetyTotal: attempt.safetyTotal,
    answers: attempt.answers
  });
  show('<section class="panel">' + evaluationOutcome(attempt, 'h1') +
    '<div class="actions"><button type="button" class="primary" data-pdf-evaluation="student-' + safe(attempt.id) + '">Descargar PDF</button>' +
    '<button id="return-course" class="primary">Volver al curso</button></div>' +
    '<p class="feedback training-error" role="status"></p></section>');
}

function studentExample({ course, result }) {
  evaluationPdfRecords.set('student-example', {
    name: course.name || 'Persona de ejemplo',
    identifier: '9999999299',
    course: course.title,
    date: readableDate(result.finishedAt),
    seconds: result.seconds,
    score: result.score,
    passed: result.passed,
    safetyCorrect: result.safetyCorrect,
    safetyRequired: result.safetyRequired,
    safetyTotal: result.safetyTotal,
    answers: result.answers
  });
  return '<section class="panel admin-view" id="view-participante"><div class="dashboard-heading"><div>' +
    '<h2>Vista del estudiante</h2><p>' + safe(course.title) + '</p></div></div><div class="example-student-grid">' +
    evaluationPanel(course, true) + '<section class="panel example-score"><h2>Resultado de la evaluación final</h2>' +
    evaluationOutcome(result, 'h3') +
    '<button type="button" class="btn" data-pdf-evaluation="student-example">Descargar PDF</button>' +
    '</section></div></section>';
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
    '<section class="panel admin-view" id="view-evaluaciones"><h2>Evaluaciones por curso</h2>' +
    '<div class="training-data"><label>Filtrar por curso<select id="history-filter"><option value="">Todos los cursos</option>' +
    data.catalog.map(course => '<option value="' + safe(course.id) + '">' + safe(course.title) + '</option>').join('') + '</select></label>' +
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
  const assignments = adminData.assignments.filter(item => !profile || item.type === profile);
  const courseAssignments = assignments.flatMap(item => item.courses.map(course => ({ ...course, openedAt: item.openedAt })))
    .filter(item => !area || item.scope === area);
  const attempts = evaluationHistory().filter(matches);
  const states = assignmentStates.map(state => ({ ...state, count: 0 }));
  const byCourse = new Map();
  for (const item of courseAssignments) {
    const state = assignmentState(item);
    states[assignmentStates.indexOf(state)].count++;
    const course = byCourse.get(item.title) || { total: 0, passed: 0 };
    course.total++;
    if (state === assignmentStates[0]) course.passed++;
    byCourse.set(item.title, course);
  }
  const total = courseAssignments.length;
  const passed = states[0].count;
  const finished = courseAssignments.filter(item => item.completed === item.total).length;
  let boundary = 0;
  const segments = states.filter(state => state.count).map(state => {
    const start = boundary;
    boundary += state.count;
    return state.color + ' ' + (start * 100 / total) + '% ' + (boundary * 100 / total) + '%';
  });
  const metrics = [
    ['Matrículas por curso', total, states.at(-1).count + ' pendientes de ingreso'],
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

function questionBankDetails(course) {
  return '<details class="training-item evaluation-bank"><summary>Ver banco de preguntas (' +
    course.questionBank.length + ')</summary><ol>' + course.questionBank.map(question =>
      '<li><strong>' + (question.safety ? 'Seguridad' : 'Procedimiento') + '</strong> · ' + safe(question.prompt) +
      '<br><small>Respuesta correcta · ' + safe(question.answer) + ' · ' + safe(question.code) + ' · ' +
      safe(question.reference || ('p. ' + question.page)) + '</small></li>'
    ).join('') + '</ol></details>';
}

function coursePreview(course) {
  return '<p class="teaching-meta">' + teachingMeta(course) + ' · Aprobación ' + course.passingScore + '/100</p>' +
    '<p>' + safe(course.sourceContext || 'Los PDF identifican equipos de ' + course.sourceLine + '.') + '</p>' +
    '<details class="training-item"><summary>Competencias y contenido de estudio</summary><ol>' +
    course.lessons.map(lesson => '<li><strong>' + safe(lesson.title) + '</strong><p>' + safe(lesson.study) + '</p>' +
      (lesson.reference ? '<small>' + safe(lesson.reference) + '</small>' :
        '<a href="' + sourceLink(lesson.code, lesson.page, course.id) + '" target="_blank" rel="noopener">' + safe(lesson.code) + ' · página ' + lesson.page + '</a>') + '</li>').join('') +
    '</ol></details><details class="training-item"><summary>Documentos de referencia</summary><ul>' +
    course.documents.map(document => '<li><a href="' + safe(document.pdfHref) + '" target="_blank" rel="noopener">' +
      safe(document.filename) + '</a> · ' + document.pages + ' páginas</li>').join('') +
    '</ul></details>' + questionBankDetails(course);
}

function teachingCatalog(data) {
  const assigned = data.teaching.map(course => {
    const count = course.questionBank.length;
    const safetyCount = course.questionBank.filter(question => question.safety).length;
    return '<article class="teaching-card" data-teaching-area="' + safe(course.scope) + '" data-teaching-text="' +
      safe([course.title, course.scope, ...course.documents.map(document => document.title + ' ' + document.code)].join(' ')) + '">' +
      '<span class="teaching-area">' + safe(course.scope) + '</span><h4>' + safe(course.title) + '</h4>' +
      '<p class="teaching-meta">' + teachingMeta(course) + '</p>' +
      '<p class="' + (count >= 30 ? 'teaching-meta' : 'training-warning') + '">' +
      (count >= 30 ? '' : 'Banco incompleto · ') + count + ' preguntas' +
      (count >= 30 ? ' · ' + safetyCount + ' de Seguridad' : ' · requiere revisión') + '</p>' +
      '<div class="teaching-actions"><a class="btn primary" href="' + safe(course.libraryPath) + '">Abrir curso</a></div></article>';
  });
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
      course.documents.length + ' PDF · ' + course.lessons.length + ' capítulos · banco de ' +
      course.questionBank.length + '/30 preguntas' + (course.questionBank.length < 30 ? ' (requiere revisión)' : '') +
      '</li>').join('') + '</ul>'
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
  showEvaluationHistory();
}

function showEvaluationHistory() {
  const selected = document.getElementById('history-filter').value;
  const search = document.getElementById('history-search').value.trim().toLowerCase();
  const target = document.getElementById('history');
  const expanded = new Set([...target.querySelectorAll('.evaluation-course[open]')].map(item => item.dataset.course));
  const groups = new Map(adminData.catalog.map(course => [course.id, { ...course, attempts: [] }]));
  const other = { id: 'otros', title: 'Otros registros', attempts: [] };
  const attempts = evaluationHistory().sort((a, b) => String(b.date).localeCompare(String(a.date)));
  for (const attempt of attempts) {
    const sameArea = adminData.catalog.filter(course => course.scope === attempt.scope);
    const group = groups.get(attempt.courseId || (sameArea.length === 1 ? sameArea[0].id : '')) || other;
    group.attempts.push(attempt);
  }
  if (other.attempts.length) groups.set(other.id, other);
  target.innerHTML = [...groups.values()].filter(course => !selected || selected === course.id).map(course => {
    const visible = course.attempts.filter(item =>
      [item.name, item.identifier, item.title].some(value => String(value ?? '').toLowerCase().includes(search)));
    const count = course.attempts.length;
    const open = expanded.has(course.id) || selected === course.id || (search && visible.length);
    const teaching = adminData.teaching.find(item => item.id === course.id);
    return '<details class="evaluation-course" data-course="' + safe(course.id) + '"' + (open ? ' open' : '') +
      '><summary><span>' + safe(course.title) + '</span><small>' +
      (search ? visible.length + ' de ' : '') + count + (count === 1 ? ' intento' : ' intentos') + '</small></summary>' +
      (visible.length ? '<ul class="evaluation-records">' + visible.map(item => {
        const passed = item.passed ?? item.score >= 70;
        const pdfKey = 'admin-' + course.id + '-' + String(item.date || item.finishedAt || '') .replace(/[^a-z0-9]/gi, '') + '-' + visible.indexOf(item);
        evaluationPdfRecords.set(pdfKey, {
          name: item.name,
          identifier: item.identifier,
          course: item.title || course.title,
          date: readableDate(item.date || item.finishedAt),
          seconds: item.seconds,
          score: item.score,
          passed,
          safetyCorrect: item.safetyCorrect,
          safetyRequired: item.safetyRequired,
          safetyTotal: item.safetyTotal,
          answers: item.answers || []
        });
        return '<li><div class="evaluation-record"><div><strong>' + safe(item.name) + '</strong><p>' + safe(item.identifier) +
          ' · ' + safe(item.title) + '</p><small>' + safe(readableDate(item.date)) +
          (Number.isFinite(item.seconds) ? ' · ' + item.seconds + ' s' : '') + '</small></div>' +
          '<div class="evaluation-note"><strong>' + safe(item.score) + '/100</strong><span class="' +
          (passed ? 'result-passed' : 'result-failed') + '">' + (passed ? 'Aprobado' : 'No aprobado') + '</span></div></div>' +
          '<button type="button" class="btn" data-pdf-evaluation="' + safe(pdfKey) + '">Descargar PDF</button>' +
          attemptDetails(item.answers) + '</li>';
      }).join('') + '</ul>' : '<p class="evaluation-empty">' +
      (count ? 'Sin coincidencias para esta búsqueda.' : 'Todavía no hay evaluaciones registradas.') + '</p>') +
      (teaching ? questionBankDetails(teaching) : '') + '</details>';
  }).join('');
}

function evaluationHistory() {
  return [...adminData.assignments.flatMap(item => [...item.attempts, ...(item.moduleAttempts || [])].map(attempt => ({
    ...attempt, scope: attempt.courseScope || item.scope, name: item.name, identifier: item.shart || '••••' + item.identityTail,
    type: item.type, scopes: attempt.courseScope ? [attempt.courseScope] : item.scopes || [item.scope],
    title: (attempt.courseTitle || item.course) + (attempt.moduleTitle ? ' · Módulo: ' + attempt.moduleTitle : ''),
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
    } else if (!libraryPage && location.hash === '#biblioteca') {
      renderCatalog(await request('catalog'));
    } else if (libraryPage && studyCourse) {
      renderStudy();
    } else {
      const courseHash = location.hash.match(/^#(?:curso|evaluacion)\/([^/]+)$/);
      const courseId = courseHash ? decodeURIComponent(courseHash[1]) :
        new URLSearchParams(location.search).get('curso') || studyCourse?.courseId;
      const endpoint = libraryPage ? 'biblioteca?ruta=' + encodeURIComponent(location.pathname) :
        courseId ? 'course?curso=' + encodeURIComponent(courseId) : 'course';
      renderCourse(await request(endpoint));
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
    else show('<section class="panel"><h1>Acceso a capacitación</h1><p role="status">' +
      safe(error.status ? error.message : 'No se pudo cargar el contenido. Vuelve a intentarlo.') +
      '</p><button id="retry-course">Reintentar</button></section>');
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
  if (event.target.matches('#exam input[type="radio"]') && activeExam) {
    const data = new FormData(event.target.form);
    const answers = activeExam.questions.map((_, index) => data.get('q' + index));
    try { sessionStorage.setItem('academy-exam-' + activeExam.id, JSON.stringify(answers)); } catch {}
  }
  if (event.target.id === 'profile-filter') showTables();
  if (event.target.id === 'history-filter') showEvaluationHistory();
  if (event.target.id === 'dashboard-scope' || event.target.id === 'dashboard-profile') renderDashboard();
  if (event.target.id === 'teaching-area') filterTeaching();
  if (event.target.matches('#assign [name="type"]')) updateAssignmentProfile(event.target.form);
  if (event.target.matches('#assign [name="courses"]')) refreshAssignmentPreview();
});
app.addEventListener('input', event => {
  if (event.target.id === 'history-search') showEvaluationHistory();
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
      const course = await request('study', { id, course: studyCourse.courseId });
      if (form.dataset.finishProcedure) {
        if (courseReadyForEvaluation(course)) {
          history.replaceState(null, '', '#evaluacion/' + encodeURIComponent(course.courseId));
        } else {
          const next = nextProcedureAfter(course, form.dataset.finishProcedure);
          history.replaceState(null, '',
            next ? '#capitulo/' + encodeURIComponent(next.document.code) + '/' + next.index :
              '#finalizar/' + encodeURIComponent(form.dataset.finishProcedure));
        }
      }
      renderCourse(course);
    }
    if (form.dataset.reviewSecurity) {
      const course = await request('review-security', { code: form.dataset.reviewSecurity, course: studyCourse.courseId });
      const chapters = course.lessons.filter(lesson => lesson.code === form.dataset.reviewSecurity);
      const next = chapters.findIndex(lesson => lesson.id === Number(form.dataset.continueStudy) && !lesson.pending);
      history.replaceState(null, '', next < 0 ? libraryView.manualLink(form.dataset.reviewSecurity) :
        chapterLink(form.dataset.reviewSecurity, next + 1));
      renderCourse(course);
    }
    if (form.id === 'exam') {
      const answers = Array.from(form.querySelectorAll('fieldset'), (_, index) => Number(data['q' + index]));
      const result = await request('finish', {
        examId: activeExam.id, course: studyCourse.courseId, answers
      });
      try { sessionStorage.removeItem('academy-exam-' + activeExam.id); } catch {}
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
  const pdfButton = event.target.closest('[data-pdf-evaluation]');
  if (pdfButton) {
    const record = evaluationPdfRecords.get(pdfButton.dataset.pdfEvaluation);
    if (record) downloadEvaluationPdf(record);
    return;
  }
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
  const scenarioChoice = event.target.closest('[data-scenario-choice]');
  if (scenarioChoice) {
    const step = scenarioChoice.closest('[data-scenario-step]');
    const group = step.closest('[data-scenarios]');
    for (const button of step.querySelectorAll('[data-scenario-choice]')) {
      button.setAttribute('aria-pressed', String(button === scenarioChoice));
    }
    const correct = scenarioChoice.dataset.scenarioChoice === 'correct';
    const status = step.querySelector('[role="status"]');
    status.textContent = (correct ? 'Correcto. ' : 'Vuelve a intentarlo. ') + scenarioChoice.dataset.scenarioFeedback;
    status.classList.toggle('scenario-correct', correct);
    if (correct) {
      step.dataset.scenarioSolved = '';
      step.querySelector('[data-scenario-next]').disabled = false;
      group.querySelector('[data-scenario-progress]').textContent = group.querySelectorAll('[data-scenario-solved]').length +
        ' de ' + group.querySelectorAll('[data-scenario-next]').length + ' resueltos';
    }
    return;
  }
  const scenarioNav = event.target.closest('[data-scenario-nav]');
  if (scenarioNav) {
    const group = scenarioNav.closest('[data-scenarios]');
    for (const step of group.querySelectorAll('[data-scenario-step]')) {
      step.hidden = step.dataset.scenarioStep !== scenarioNav.dataset.scenarioNav;
    }
    group.querySelector('[data-scenario-step]:not([hidden]) h4').focus();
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
    const courses = document.getElementById('assign').elements.courses;
    for (const option of courses.options) option.selected = option.value === prepare.dataset.prepareCourse;
    courses.dispatchEvent(new Event('change', { bubbles: true }));
    refreshAssignmentPreview();
    return;
  }
  const button = event.target.closest('button');
  if (button?.id === 'retry-course') return route();
  if (!button || !['return-course', 'start-exam', 'admin-logout'].includes(button.id) &&
      !button.matches('[data-copy-code], [data-code]')) return;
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
      activeExam = null;
      if (studyCourse?.courseId) location.hash = '#curso/' + encodeURIComponent(studyCourse.courseId);
      else await route();
    }
    if (button.id === 'start-exam') renderExam(await request('exam', { course: studyCourse.courseId }));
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
