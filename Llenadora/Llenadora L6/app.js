'use strict';

const catalog = globalThis.AcademiaCatalog;
const libraryView = globalThis.AcademiaBiblioteca;
const app = document.getElementById('app');
const siteLine = document.documentElement.dataset.line === 'L7' ? 'L7' : 'L6';
document.title = 'PTE Llenadora ' + siteLine + ' | Academia Técnica de Envasado V3.0';
document.querySelectorAll('[data-site-line]').forEach(element => { element.textContent = siteLine; });
if (location.protocol === 'file:') {
  for (const link of document.querySelectorAll('[data-online-link]')) {
    link.href = link.dataset.fileHref || 'http://localhost:3000' + link.getAttribute('href');
  }
}
const equipmentMenus = document.querySelectorAll('.equipment-menu');
for (const link of document.querySelectorAll('[data-study-line]')) {
  if (link.dataset.studyLine === siteLine) link.setAttribute('aria-current', 'true');
  if (location.protocol === 'file:') {
    link.href = link.dataset.studyLine === 'L6' ? 'index.html' : 'http://localhost:3000/l7/';
  }
}
document.addEventListener('click', event => {
  for (const menu of equipmentMenus) {
    if (!menu.contains(event.target) || event.target.closest('[data-study-line]')) menu.open = false;
  }
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  for (const menu of equipmentMenus) {
    if (menu.open && menu.contains(document.activeElement)) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  }
});
const byCode = new Map(catalog.map(manual => [manual.code, manual]));
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));
function pdfSafe(value) {
  return String(value ?? '').replace(/[–—]/g, '-').replace(/[“”]/g, '"').replace(/[‘’]/g, "'")
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, '').replace(/([\\()])/g, '\\$1');
}

function pdfLines(text, limit = 88) {
  const words = String(text ?? '').replace(/\s+/g, ' ').trim().split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? line + ' ' + word : word;
    if (candidate.length <= limit) line = candidate;
    else { if (line) lines.push(line); line = word; }
  }
  if (line) lines.push(line);
  return lines;
}

function downloadEvaluationPdf(data) {
  const pages = [];
  let streamLines = [];
  let y = 790;
  const add = (text, size = 10) => {
    if (y < 65) { pages.push(streamLines); streamLines = []; y = 790; }
    streamLines.push('BT /F1 ' + size + ' Tf 50 ' + y + ' Td (' + pdfSafe(text) + ') Tj ET');
    y -= size + 5;
  };
  add('ACADEMIA TECNICA DE ENVASADO', 16);
  add('Documento formal de evaluacion', 12);
  add('Curso: ' + data.course, 11);
  add('Participante: ' + data.name, 11);
  add('CN: ' + data.cn, 11);
  add('Fecha: ' + timeLabel(data.date), 11);
  add('Duracion: ' + data.seconds + ' segundos', 11);
  add('Nota: ' + data.score + '/100', 12);
  add('Resultado: ' + (data.score >= passingScore ? 'APROBADO' : 'NO APROBADO'), 12);
  add('DETALLE DE RESPUESTAS', 12);
  data.answers.forEach((answer, index) => {
    pdfLines((index + 1) + '. ' + answer.prompt, 88).forEach(line => add(line));
    pdfLines('Respuesta marcada: ' + (answer.selected ?? 'Sin respuesta'), 88).forEach(line => add(line));
    pdfLines('Respuesta correcta: ' + (answer.expected ?? 'No disponible'), 88).forEach(line => add(line));
    add('Estado: ' + (answer.correct ? 'CORRECTA' : 'INCORRECTA'));
    add('Referencia: ' + (answer.code || '') + (answer.page ? ' - p. ' + answer.page : ''), 9);
  });
  if (y < 170) { pages.push(streamLines); streamLines = []; y = 790; }
  add('FIRMAS', 12);
  y -= 25;
  streamLines.push('50 ' + y + ' m 250 ' + y + ' l S');
  streamLines.push('340 ' + y + ' m 540 ' + y + ' l S');
  streamLines.push('BT /F1 9 Tf 50 ' + (y - 14) + ' Td (Participante) Tj ET');
  streamLines.push('BT /F1 9 Tf 340 ' + (y - 14) + ' Td (Administrador / Instructor) Tj ET');
  pages.push(streamLines);

  const objects = [];
  objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objects[2] = '<< /Type /Pages /Kids [' + pages.map((_, index) => (3 + index) + ' 0 R').join(' ') + '] /Count ' + pages.length + ' >>';
  const fontId = 3 + pages.length;
  pages.forEach((lines, index) => {
    const pageId = 3 + index;
    const streamId = fontId + 1 + index;
    const stream = 'q\n0.2 0.2 0.2 RG 0.5 w\n' + lines.join('\n') + '\nQ';
    objects[pageId] = '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 ' +
      fontId + ' 0 R >> >> /Contents ' + streamId + ' 0 R >>';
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
  pdf += 'xref\n0 ' + objects.length + '\n0000000000 65535 f \n';
  for (let id = 1; id < objects.length; id++) pdf += (offsets[id] || 0).toString().padStart(10, '0') + ' 00000 n \n';
  pdf += 'trailer\n<< /Size ' + objects.length + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF';
  const url = URL.createObjectURL(new Blob([Uint8Array.from(pdf, char => char.charCodeAt(0) & 0xff)], { type: 'application/pdf' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'evaluacion-' + String(data.cn).toLowerCase() + '-' + new Date().toISOString().slice(0, 10) + '.pdf';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const normalized = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const { filterSelect } = libraryView;
const timeLabel = value => value ? new Date(value).toLocaleString('es-EC', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Guayaquil' }) : '—';
const manualLink = code => '#manual/' + code;
const chapterLink = (code, chapter) => '#capitulo/' + code + '/' + chapter;
const maxQuestions = 10;
const passingScore = 70;
let activeExam;
let evaluationPdfData;
const legacyPdfRecords = new Map();

function shuffled(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const pick = Math.floor(Math.random() * (i + 1));
    [result[i], result[pick]] = [result[pick], result[i]];
  }
  return result;
}

function selectQuestions(bank, previous) {
  const ids = new Set(previous);
  const available = shuffled(bank.filter(question => !ids.has(question.id)));
  const repeated = available.length < maxQuestions ? shuffled(bank.filter(question => ids.has(question.id))) : [];
  return shuffled([...available, ...repeated].slice(0, maxQuestions));
}

function show(html, focus = true) {
  app.innerHTML = html;
  for (const image of app.querySelectorAll('img.photo[onclick]')) {
    image.removeAttribute('onclick');
    image.outerHTML = photo(image.getAttribute('src'), image.alt);
  }
  document.getElementById('profile-link').textContent = learning.person?.cn || 'Mi perfil';
  if (focus) {
    app.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

function btn(label, href, style = '') {
  return '<a class="btn ' + style + '" href="' + href + '">' + esc(label) + '</a>';
}

function bar(value, max, label) {
  return '<progress value="' + value + '" max="' + max + '" aria-label="' + esc(label) + '"></progress>';
}

function caution(manual) {
  return '<aside class="notice"><strong>Pendiente de validación de Seguridad</strong><p>Material de estudio de PTE Llenadora ' + siteLine +
    '. Las fichas muestran el alcance impreso en las fuentes. Confirma en Acadia la vigencia y la aplicación a ' + siteLine +
    '. La aprobación académica no autoriza intervenir maquinaria.</p>' +
    (manual?.issues.length ? '<ul>' + manual.issues.map(issue => '<li>' + esc(issue) + '</li>').join('') + '</ul>' : '') + '</aside>';
}

function photo(path, alt, thumbnail = path) {
  return '<button class="image-button" type="button" data-zoom="' + esc(path) + '" data-alt="' + esc(alt) +
    '"><img loading="lazy" src="' + esc(thumbnail) + '" alt="' + esc(alt) + '"><span>Ampliar</span></button>';
}

function library() {
  show(libraryView.page({
    manuals: catalog,
    title: 'PTE Llenadora ' + siteLine,
    description: 'Sistema integral de capacitación y evaluación de procedimientos industriales',
    example: 'GYE-ENV-SOP-054', extra: caution()
  }));
  libraryView.populate(app, catalog, manual => learning.completed(manual.code).length);
}

function modulePage(manual) {
  const done = learning.completed(manual.code);
  const next = manual.chapters.findIndex((_, index) => !done.includes(index + 1)) + 1;
  show(libraryView.moduleHeader(manual, chapterLink(manual.code, next || 1), next > 1 ? 'Continuar estudio' : 'Abrir capítulos') +
    caution(manual) +
    '<section class="panel"><div class="row"><div><h2>Capítulos</h2><p>' + done.length + ' de ' + manual.chapters.length +
    ' estudiados</p></div>' + btn('REALIZAR EVALUACIÓN', '#registro/' + manual.code, 'primary') + '</div>' + bar(done.length, manual.chapters.length, 'Progreso del manual') +
    '<ol class="chapter-list">' + manual.chapters.map((chapter, index) => '<li><a href="' + chapterLink(manual.code, index + 1) + '"><span>' +
      esc(chapter.title) + '</span><small>' + (done.includes(index + 1) ? 'Estudiado · ' : '') + 'p. ' + chapter.pages.join(', ') + '</small></a></li>').join('') + '</ol>' +
    '<div class="row"><p>10 preguntas · 70/100 para aprobar · banco de ' + manual.questions.length + '</p>' + btn('REALIZAR EVALUACIÓN', '#registro/' + manual.code, 'primary') + '</div></section>' +
    '<section class="panel"><h2>Control documental</h2><dl class="metadata"><div><dt>Código</dt><dd>' + manual.code + '</dd></div><div><dt>Revisión</dt><dd>' +
    esc(manual.revision || 'Por confirmar') + '</dd></div><div><dt>Máquina</dt><dd>' + esc(manual.machine) + '</dd></div><div><dt>Fecha de revisión impresa</dt><dd>' +
    esc(manual.reviewed) + '</dd></div><div><dt>Fecha de vigencia impresa</dt><dd>' + esc(manual.validity) + '</dd></div></dl>' +
    (manual.related.length ? '<h3>Procedimientos relacionados</h3><ul>' + manual.related.map(code => '<li><a href="' + manualLink(code) + '">' +
      esc(byCode.get(code)?.title || code) + '</a></li>').join('') + '</ul>' : '') + '</section>');
}

function openModule(index) {
  location.hash = manualLink(catalog[index].code);
}

function choiceActivity(title, prompt, options, correct, figure = '') {
  return '<section class="panel activity"><h3>' + esc(title) + '</h3>' + figure + '<p>' + esc(prompt) + '</p><div class="choices">' +
    shuffled(options).map(option => '<button class="choice" type="button" data-feedback="' +
      esc((option === correct ? 'Correcto. ' : 'Vuelve a comparar con la fuente. ') + 'Respuesta: ' + correct) + '">' + esc(option) + '</button>').join('') +
    '</div><p class="feedback" role="status"></p></section>';
}

function chapterActivities(manual, page) {
  const questions = manual.questions.filter(question => question.page === page.number);
  const practice = questions.find(question => /^(Si |Ante )/.test(question.prompt)) || questions[0];
  const others = shuffled(manual.pages.filter(item => item.number !== page.number)).slice(0, 3).map(item => item.topic);
  const illustration = page.figures[0] && photo(page.figures[0], 'Figura didáctica', page.thumbnails?.[0]);
  const identification = illustration && others.length >= 2 ?
    choiceActivity('Identificación visual', '¿A qué tema corresponde esta figura?', [page.topic, ...others], page.topic, illustration) : '';
  const visualCheck = manual.activities?.checks?.[page.number];
  const comparison = visualCheck && illustration
    ? choiceActivity('Comparación fotográfica', visualCheck[0], visualCheck.slice(1), visualCheck[1],
      illustration) : '';
  const pairs = questions.slice(0, 3);
  const distract = [...new Set(pairs.flatMap(question => question.options))];
  const match = pairs.length > 1 ?
    '<form class="panel activity" data-association><h3>Asociación de conceptos</h3>' + pairs.map((question, index) => '<label>' + esc(question.prompt) +
      '<select required data-correct="' + esc(question.options[0]) + '" aria-label="Asociación ' + (index + 1) + '"><option value="">Elige una respuesta</option>' +
      shuffled(distract).map(option => '<option>' + esc(option) + '</option>').join('') +
      '</select></label>').join('') + '<button>Comprobar asociaciones</button><p class="feedback" role="status"></p></form>' : '';
  const review = questions.length ? '<section class="panel activity"><h3>Tarjetas de repaso</h3><div class="grid">' +
    questions.slice(0, 6).map(question => '<details class="review-card"><summary>' + esc(question.prompt) +
      '</summary><p>' + esc(question.options[0]) + '</p><small>Fuente · p. ' + question.page + '</small></details>').join('') + '</div></section>' : '';
  return review + (practice ? choiceActivity(/^(Si |Ante )/.test(practice.prompt) ? 'Caso documentado' : 'Reto de conocimiento', practice.prompt, practice.options, practice.options[0]) : '') + match + comparison + identification;
}

function sequence(manual, chapter) {
  const pages = manual.activities?.sequence;
  if (!pages || chapter !== pages[0]) return '';
  return '<form class="panel activity" data-sequence><h3>Ordena la secuencia</h3><p>Asocia cada bloque con su posición en el procedimiento.</p>' +
    shuffled(pages).map(pageNumber => {
      const page = manual.pages[pageNumber - 1];
      const figure = page.figures[0] ? photo(page.figures[0], 'Bloque ' + page.topic, page.thumbnails?.[0]) : '';
      return '<div class="' + (figure ? 'sequence-row' : '') + '">' + figure + '<label>' + esc(page.topic) +
        '<select required data-correct="' + (pages.indexOf(pageNumber) + 1) + '"><option value="">Posición</option>' +
        pages.map((_, index) => '<option>' + (index + 1) + '</option>').join('') + '</select></label></div>';
    }).join('') + '<button>Comprobar secuencia</button><p class="feedback" role="status"></p></form>';
}

function chapterPage(manual, index) {
  const chapter = manual.chapters[index - 1];
  if (!chapter) return modulePage(manual);
  const page = manual.pages[chapter.pages[0] - 1];
  const learned = learning.completed(manual.code).includes(index);
  const figures = page.figures.length ? '<div class="figures">' + page.figures.map((figure, i) =>
    photo(figure, manual.code + ' · página ' + page.number + ' · imagen ' + (i + 1), page.thumbnails?.[i])).join('') + '</div>' : '';
  const diagramNote = manual.activities?.notes?.[page.number];
  const content = chapter.html || '<div class="' + (figures ? 'source-layout' : '') + '">' +
    '<div><h3>Material de estudio</h3><p>' + esc(diagramNote || manual.objective) + '</p></div>' + figures + '</div>';
  show(libraryView.chapterHeader(manual, chapter, index, learned) +
    '<p class="notice">Material de estudio pendiente de validación de Seguridad.</p>' +
    (chapter.description ? '<p>' + esc(chapter.description) + '</p>' : '') + content + '</section>' +
    sequence(manual, index) + (chapter.html ? '' : chapterActivities(manual, page)) +
    '<section class="panel row chapter-nav">' + btn(index > 1 ? '← Capítulo anterior' : '← Manual', index > 1 ? chapterLink(manual.code, index - 1) : manualLink(manual.code)) +
    '<button class="primary" data-complete="' + index + '" data-code="' + manual.code + '">' + (learned ? 'Continuar' : 'Marcar estudiado y continuar') +
    '</button><p id="progress-status" role="status"></p></section>');
}

function tracePage(filter) {
  const manuals = filter ? [filter] : catalog;
  const rows = manuals.flatMap(manual => manual.pages.map(page => {
    const chapters = manual.chapters.map((chapter, index) => chapter.pages.includes(page.number) ?
      '<a href="' + chapterLink(manual.code, index + 1) + '">' + esc(chapter.title) + '</a>' : '').filter(Boolean);
    const ids = manual.questions.filter(question => question.page === page.number).map(question => 'P' + (question.id + 1));
    return '<tr><td><a href="' + manualLink(manual.code) + '">' + manual.code + '</a><br><small>Rev. ' + esc(manual.revision || 'por confirmar') +
      '</small></td><td>' + page.number + '</td><td>' + esc(page.topic) + '</td><td>' + chapters.join('<br>') + '</td><td>' +
      (page.figures.map((figure, i) => '<a href="' + esc(figure) + '" target="_blank" rel="noopener">Figura ' + (i + 1) + '</a>').join('<br>') || '—') +
      '</td><td>' + (ids.join(', ') || '—') + '</td></tr>';
  })).join('');
  show('<section class="panel"><h1>Matriz de trazabilidad</h1><p>Documento, página, capítulo, imágenes y preguntas vinculadas.</p>' +
    '<label>Procedimiento<select id="trace-filter"><option value="">Todos</option>' + catalog.map(manual =>
      '<option value="' + manual.code + '"' + (manual === filter ? ' selected' : '') + '>' + manual.code + ' · ' + esc(manual.title) + '</option>').join('') +
    '</select></label><div class="scroll"><table><thead><tr><th>Documento</th><th>P.</th><th>Contenido técnico</th><th>Capítulo</th><th>Imágenes</th><th>Preguntas</th></tr></thead><tbody>' +
    rows + '</tbody></table></div></section>');
}

function formPage(manual) {
  const current = learning.person || {};
  const guests = learning.guestStudies().length;
  const guestOption = guests ? '<label><input type="checkbox" name="guest" checked> Asociar a este CN los ' +
    guests + ' capítulos estudiados sin perfil en este navegador</label>' : '';
  show('<section class="panel narrow"><h1>' + (manual ? 'Realizar evaluación' : 'Mi perfil') + '</h1>' +
    (manual ? '<p>' + esc(manual.title) + ' · 10 preguntas · mínimo 70/100</p>' : '<p>Registra tu CN antes de estudiar para que el avance quede asociado a tu perfil.</p>') +
    '<aside class="notice">Entorno de estudio. Usa datos ficticios mientras el CN no se verifique.</aside>' +
    '<form id="profile-form" data-code="' + (manual?.code || '') + '"><label>Nombres y apellidos<input name="name" maxlength="100" required autocomplete="name" value="' +
    esc(current.name) + '"></label><label>Usuario CN<input name="cn" maxlength="40" required autocomplete="username" value="' + esc(current.cn) + '"></label>' + guestOption +
    '<p class="feedback" role="status"></p><button class="primary">' + (manual ? 'Comenzar evaluación' : 'Guardar perfil') + '</button> ' +
    btn(manual ? '← Volver al manual' : '← Biblioteca', manual ? manualLink(manual.code) : '#biblioteca') + '</form></section>');
}

async function startExam(manual, person) {
  const route = location.hash;
  const prior = await learning.last(person.cn, manual.code);
  if (location.hash !== route) return;
  const selected = selectQuestions(manual.questions, prior);
  if (selected.length !== maxQuestions) {
    return show('<section class="panel"><h1>Evaluación pendiente</h1><p>El banco aún no tiene diez preguntas respaldadas por la fuente.</p>' +
      btn('Volver al manual', manualLink(manual.code)) + '</section>');
  }
  activeExam = {
    manual, person, selected, options: selected.map(() => shuffled([0, 1, 2, 3])),
    answers: Array(maxQuestions).fill(null), index: 0, started: Date.now()
  };
  renderExam();
}

function renderExam(focus = true) {
  const { manual, person, selected, options, answers, index } = activeExam;
  const question = selected[index];
  const sourcePage = manual.pages[question.page - 1];
  const illustration = question.id >= (manual.activities?.illustrationFrom ?? Infinity) && sourcePage.figures[0] ?
    photo(sourcePage.figures[0], 'Ilustración de la pregunta', sourcePage.thumbnails?.[0]) : '';
  show('<section class="panel narrow"><div class="row"><span class="eyebrow">EVALUACIÓN · ' + esc(person.cn) + '</span><strong>' +
    (index + 1) + ' de ' + maxQuestions + '</strong></div><p class="muted">' + esc(manual.title) + '</p>' +
    bar(index + 1, maxQuestions, 'Pregunta actual') + '<form id="exam-form"><fieldset><legend>' + esc(question.prompt) + '</legend>' +
    illustration + '<div class="choices">' +
    options[index].map((option, position) => '<label class="radio-choice"><input type="radio" name="answer" value="' + option + '" required' +
      (answers[index] === option ? ' checked' : '') + '><span>' + String.fromCharCode(65 + position) + '. ' + esc(question.options[option]) + '</span></label>').join('') +
    '</div></fieldset><div class="row"><button type="button" data-back' + (index === 0 ? ' disabled' : '') +
    '>← Anterior</button><button class="primary">' + (index === maxQuestions - 1 ? 'Calificar evaluación' : 'Siguiente →') +
    '</button></div></form></section>', focus);
}

function gradeExam() {
  const exam = activeExam;
  if (!exam || exam.answers.includes(null)) return;
  activeExam = null;
  const { manual, person, selected, answers, started } = exam;
  const key = Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('');
  const ids = selected.map(question => question.id);
  const choices = answers.map((option, index) => ({ id: ids[index], option }));
  const scored = choices.map(({ id, option }) => ({ id, correct: option === 0 }));
  const score = scored.filter(answer => answer.correct).length * 10;
  const seconds = Math.max(0, Math.min(86400, Math.round((Date.now() - started) / 1000)));
  const submission = { ...person, code: manual.code, key, answers: choices, seconds };
  const answerDetails = selected.map((question, index) => ({
    id: question.id,
    prompt: question.prompt,
    correct: scored[index].correct,
    selected: question.options[answers[index]],
    expected: question.options[0],
    code: manual.code,
    page: question.page
  }));
  const attempt = { ...person, code: manual.code, revision: manual.revision, key, ids, answers: answerDetails, score, seconds, date: new Date().toISOString() };
  const saved = learning.record(attempt, submission);
  evaluationPdfData = { name: person.name, cn: person.cn, course: manual.title, date: attempt.date, seconds, score, answers: answerDetails };
  const wrong = selected.filter((_, index) => !scored[index].correct);
  const chapters = [...new Set(wrong.map(question => question.chapter))];
  show('<section class="panel narrow result"><span class="eyebrow">' + esc(manual.title) + '</span><h1 class="' +
    (score >= passingScore ? 'success' : 'warning') + '">' + (score >= passingScore ? 'APROBADO' : 'NO APROBADO') +
    '</h1><div class="score">' + score + '<small>/100</small></div><p>' + esc(person.name) + ' · ' + esc(person.cn) +
    ' · ' + esc(timeLabel(attempt.date)) + '</p><p id="save-status" role="status"></p><p>La aprobación académica no constituye autorización para intervenir maquinaria.</p>' +
    (chapters.length ? '<h2>Temas para reforzar</h2><ul>' + chapters.map(chapter => {
      const item = manual.chapters[chapter - 1];
      const pages = [...new Set(wrong.filter(question => question.chapter === chapter).map(question => question.page))];
      return '<li><a href="' + chapterLink(manual.code, chapter) + '">' + esc(item.title) + ' · p. ' + pages.join(', ') + '</a></li>';
    }).join('') + '</ul>' : '') + '<div class="actions">' + btn('Volver al manual', manualLink(manual.code)) +
    '<button type="button" class="primary" data-download-evaluation>Descargar PDF</button>' +
    '<button class="primary" data-retry="' + manual.code + '">Realizar nueva evaluación</button></div></section>');
  const status = document.getElementById('save-status');
  status.textContent = saved.local ? 'Resultado guardado en este navegador.' : 'El navegador rechazó el guardado local.';
  saved.sync.then(synced => {
    if (synced) status.textContent = 'Resultado guardado en el servidor.';
    else if (saved.local && location.protocol !== 'file:') status.textContent += ' Sincronización pendiente.';
    else if (!saved.local) status.textContent += ' El resultado solo está disponible durante esta sesión.';
  });
}

function route() {
  activeExam = null;
  const [section, code, index] = location.hash.slice(1).split('/');
  const manual = byCode.get(code);
  if (section === 'manual' && manual) return modulePage(manual);
  if (section === 'capitulo' && manual) return chapterPage(manual, Number(index));
  if (section === 'registro' && manual) return formPage(manual);
  if (section === 'trazabilidad') return tracePage(manual);
  if (section === 'perfil') return formPage();
  if (section === 'admin') return renderAdmin();
  return library();
}

app.addEventListener('input', event => {
  if (event.target.name === 'answer' && activeExam) activeExam.answers[activeExam.index] = Number(event.target.value);
});

app.addEventListener('change', event => {
  if (event.target.id === 'trace-filter') location.hash = '#trazabilidad' + (event.target.value ? '/' + event.target.value : '');
});

app.addEventListener('click', async event => {
  const control = event.target.closest('button');
  if (!control) return;
  if (control.dataset.pdfLegacy) {
    const record = legacyPdfRecords.get(control.dataset.pdfLegacy);
    if (record) downloadEvaluationPdf(record);
    return;
  }
  if (control.hasAttribute('data-download-evaluation') && evaluationPdfData) {
    downloadEvaluationPdf(evaluationPdfData);
  }
  if (control.dataset.zoom) {
    const image = document.getElementById('zoomimg');
    image.src = control.dataset.zoom;
    image.alt = control.dataset.alt;
    document.getElementById('zoom').showModal();
  }
  if (control.dataset.feedback) control.closest('.activity').querySelector('[role="status"]').textContent = control.dataset.feedback;
  if (control.hasAttribute('data-back')) {
    activeExam.index--;
    renderExam();
  }
  if (control.dataset.complete) {
    const index = Number(control.dataset.complete);
    const manual = byCode.get(control.dataset.code);
    control.disabled = true;
    const saved = learning.mark(manual.code, index);
    if (!saved.local && !await saved.sync) {
      document.getElementById('progress-status').textContent = learning.status;
      control.disabled = false;
      return;
    }
    location.hash = index < manual.chapters.length ? chapterLink(manual.code, index + 1) : '#registro/' + manual.code;
  }
  if (control.dataset.retry) {
    control.disabled = true;
    await startExam(byCode.get(control.dataset.retry), learning.person);
  }
});

app.addEventListener('submit', async event => {
  const form = event.target;
  if (form.matches('[data-association], [data-sequence]')) {
    event.preventDefault();
    const fields = [...form.querySelectorAll('select')];
    const right = fields.filter(field => field.value === field.dataset.correct).length;
    const solution = fields.map(field => field.dataset.correct).join(' · ');
    form.querySelector('[role="status"]').textContent = right === fields.length ? 'Correcto. Completaste la actividad.' :
      right + ' de ' + fields.length + ' correctas. Solución en el orden mostrado: ' + solution;
  }
  if (form.id === 'profile-form') {
    event.preventDefault();
    const values = new FormData(form);
    const person = { name: values.get('name').trim(), cn: values.get('cn').trim().toUpperCase() };
    const status = form.querySelector('[role="status"]');
    if (!person.name || !person.cn) {
      status.textContent = 'Escribe el nombre y el CN.';
      return;
    }
    const saved = learning.signIn(person, values.has('guest'));
    const manual = byCode.get(form.dataset.code);
    document.getElementById('profile-link').textContent = person.cn;
    status.textContent = saved.local ? 'Perfil guardado en este navegador.' : learning.status;
    if (manual) {
      form.querySelector('button').disabled = true;
      await startExam(manual, person);
    } else {
      saved.sync.then(synced => { if (synced) status.textContent = 'Perfil guardado en el servidor.'; });
    }
  }
  if (form.id === 'exam-form') {
    event.preventDefault();
    const value = new FormData(form).get('answer');
    if (value === null) return;
    activeExam.answers[activeExam.index] = Number(value);
    if (activeExam.index === maxQuestions - 1) gradeExam();
    else {
      activeExam.index++;
      renderExam();
    }
  }
});

window.addEventListener('hashchange', route);
route();
