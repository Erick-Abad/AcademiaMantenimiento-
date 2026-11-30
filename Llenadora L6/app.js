'use strict';

const catalog = globalThis.AcademiaCatalog;
const app = document.getElementById('app');
const siteLine = document.documentElement.dataset.line === 'L7' ? 'L7' : 'L6';
document.title = 'PTE Llenadora ' + siteLine + ' | Academia Técnica de Envasado V3.0';
document.querySelectorAll('[data-site-line]').forEach(element => { element.textContent = siteLine; });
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
const normalized = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const timeLabel = value => value ? new Date(value).toLocaleString('es-EC', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Guayaquil' }) : '—';
const manualLink = code => '#manual/' + code;
const chapterLink = (code, chapter) => '#capitulo/' + code + '/' + chapter;
const maxQuestions = 10;
const passingScore = 70;
let activeExam;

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

function badge(text) {
  return '<span class="badge">' + esc(text) + '</span>';
}

function lineText(manual) {
  return manual.lines.map(line => 'Línea ' + line).join(' · ') || 'Línea por confirmar';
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

function pdfLinks(manual, page) {
  const local = manual.pdf ? '<a href="' + esc(manual.pdf) + (page ? '#page=' + page : '') + '" target="_blank" rel="noopener">Abrir PDF original' + (page ? ' · p. ' + page : '') + '</a>' : '';
  return '<div class="links">' + local + '<a href="' + esc(manual.url) + '" target="_blank" rel="noopener">Consultar ficha en Acadia</a></div>';
}

function libraryCards(filters = {}) {
  const words = normalized(filters.search || '').trim().split(/\s+/).filter(Boolean);
  const found = catalog.filter(manual => {
    const corpus = normalized([manual.title, manual.code, manual.machine, manual.category, manual.revision, lineText(manual), manual.objective].join(' '));
    return (!filters.line || (filters.line === '?' ? !manual.lines.length : manual.lines.includes(Number(filters.line)))) &&
      (!filters.machine || manual.machine === filters.machine) &&
      (!filters.category || manual.category === filters.category) &&
      (!filters.revision || (manual.revision || 'Por confirmar') === filters.revision) &&
      words.every(word => corpus.includes(word));
  });
  document.getElementById('library-count').textContent = found.length + ' procedimientos';
  document.getElementById('library-cards').innerHTML = found.length ? found.map(manual => {
    const done = learning.completed(manual.code).length;
    return '<article class="manual-card"><div class="card-top">' + badge(manual.category) + '<span>' + esc(lineText(manual)) +
      '</span></div><h2><a href="' + manualLink(manual.code) + '">' + esc(manual.title) + '</a></h2><p class="code">' + manual.code +
      ' · Rev. ' + esc(manual.revision || 'por confirmar') + '</p><p>' + esc(manual.objective) + '</p><div class="card-progress"><small>' +
      done + '/' + manual.chapters.length + ' capítulos estudiados · ' + manual.questions.length + ' preguntas</small>' +
      bar(done, manual.chapters.length, 'Capítulos estudiados') + '</div><a class="text-link" href="' + manualLink(manual.code) + '">Abrir procedimiento <span aria-hidden="true">→</span></a></article>';
  }).join('') : '<p class="empty">No hay coincidencias con esos filtros.</p>';
}

function filterSelect(name, label, options) {
  return '<label>' + label + '<select name="' + name + '"><option value="">Todas las opciones</option>' + options.map(item =>
    '<option value="' + esc(Array.isArray(item) ? item[0] : item) + '">' + esc(Array.isArray(item) ? item[1] : item) + '</option>').join('') + '</select></label>';
}

function library() {
  const distinct = key => [...new Set(catalog.map(manual => manual[key] || 'Por confirmar'))].sort();
  show('<section class="hero"><div><span class="eyebrow">ACADEMIA TÉCNICA DE ENVASADO · V3.0</span><h1>PTE Llenadora ' + siteLine + '</h1>' +
    '<p>Sistema integral de capacitación y evaluación de procedimientos industriales</p><a class="btn primary" href="#library-filters" data-focus="library-filters">Buscar un procedimiento</a></div>' +
    '<aside class="hero-summary"><strong>' + catalog.length + '</strong><span>procedimientos de estudio</span><strong>' + catalog.reduce((sum, m) => sum + m.chapters.length, 0) + '</strong><span>capítulos</span></aside></section>' +
    '<section class="panel"><h2>Biblioteca de procedimientos</h2><form class="filters" id="library-filters"><label class="search">Buscar por nombre, máquina o código<input type="search" name="search" placeholder="Ej. GYE-ENV-SOP-054"></label>' +
    filterSelect('line', 'Línea en la fuente', [...new Set(catalog.flatMap(m => m.lines))].sort((a,b) => a-b).map(line => [line, 'Línea ' + line]).concat([['?', 'Por confirmar']])) +
    filterSelect('machine', 'Máquina', distinct('machine')) + filterSelect('category', 'Categoría', distinct('category')) +
    filterSelect('revision', 'Revisión', distinct('revision')) + '</form><p class="muted" id="library-count" aria-live="polite"></p><div id="library-cards" class="grid"></div></section>' + caution());
  libraryCards();
}

function modulePage(manual) {
  const done = learning.completed(manual.code);
  const next = manual.chapters.findIndex((_, index) => !done.includes(index + 1)) + 1;
  show('<div class="breadcrumb"><a href="#biblioteca">Biblioteca</a><span> / </span>' + manual.code + '</div><section class="hero compact"><div>' +
    '<span class="eyebrow">' + esc(lineText(manual)) + ' · ' + esc(manual.category) + '</span><h1>' + esc(manual.title) + '</h1><p>' + esc(manual.objective) + '</p>' +
    btn(next > 1 ? 'Continuar estudio' : 'Abrir capítulos', chapterLink(manual.code, next || 1), 'primary') + '</div></section>' + caution(manual) +
    '<section class="panel"><div class="row"><div><h2>Capítulos</h2><p>' + done.length + ' de ' + manual.chapters.length +
    ' estudiados</p></div>' + btn('REALIZAR EVALUACIÓN', '#registro/' + manual.code, 'primary') + '</div>' + bar(done.length, manual.chapters.length, 'Progreso del manual') +
    '<ol class="chapter-list">' + manual.chapters.map((chapter, index) => '<li><a href="' + chapterLink(manual.code, index + 1) + '"><span>' +
      esc(chapter.title) + '</span><small>' + (done.includes(index + 1) ? 'Estudiado · ' : '') + 'p. ' + chapter.pages.join(', ') + '</small></a></li>').join('') + '</ol>' +
    '<div class="row"><p>10 preguntas · 70/100 para aprobar · banco de ' + manual.questions.length + '</p>' + btn('REALIZAR EVALUACIÓN', '#registro/' + manual.code, 'primary') + '</div></section>' +
    '<section class="panel"><h2>Control documental</h2><dl class="metadata"><div><dt>Código</dt><dd>' + manual.code + '</dd></div><div><dt>Revisión</dt><dd>' +
    esc(manual.revision || 'Por confirmar') + '</dd></div><div><dt>Máquina</dt><dd>' + esc(manual.machine) + '</dd></div><div><dt>Fecha de revisión impresa</dt><dd>' +
    esc(manual.reviewed) + '</dd></div><div><dt>Fecha de vigencia impresa</dt><dd>' + esc(manual.validity) + '</dd></div></dl>' + pdfLinks(manual) +
    '<p><a href="#trazabilidad/' + manual.code + '">Matriz de trazabilidad del procedimiento</a></p>' +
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
  const identification = others.length >= 2 ? choiceActivity('Identificación visual', '¿A qué tema corresponde esta página?', [page.topic, ...others], page.topic, photo(page.preview, 'Página ' + page.number + ' del procedimiento')) : '';
  const visualCheck = manual.activities?.checks?.[page.number];
  const comparison = visualCheck
    ? choiceActivity('Comparación fotográfica', visualCheck[0], visualCheck.slice(1), visualCheck[1],
      photo(page.preview, manual.code + ' · fotografía original · p. ' + page.number)) : '';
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
  return '<form class="panel activity" data-sequence><h3>Ordena la secuencia ilustrada</h3><p>Asocia cada bloque de la fuente con su posición en el procedimiento.</p>' +
    shuffled(pages).map(pageNumber => {
      const page = manual.pages[pageNumber - 1];
      return '<div class="sequence-row">' + photo(page.preview, 'Bloque ' + page.topic) + '<label>' + esc(page.topic) +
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
  const references = (page.links || []).filter(url => /^https:\/\//.test(url) && !url.startsWith(manual.url));
  const sourceReferences = references.length ? '<ul>' + references.map((url, index) =>
    '<li><a href="' + esc(url) + '" target="_blank" rel="noopener">Referencia externa ' + (index + 1) +
    ' · acceso sujeto a permisos</a></li>').join('') + '</ul>' : '';
  const diagramNote = manual.activities?.notes?.[page.number];
  const content = chapter.html || '<div class="source-layout">' +
    '<div>' + photo(page.preview, manual.code + ' · página ' + page.number) + '</div><div><p>' + esc(page.topic) + '</p>' +
    (diagramNote ? '<h3>Lectura del diagrama o fotografía</h3><p>' + esc(diagramNote) + '</p>' : '') +
    '<details><summary>Leer texto extraído de la página</summary><div class="source-text">' + esc(page.text) + '</div></details>' +
    pdfLinks(manual, page.number) + sourceReferences + '</div></div>' + (figures ? '<h3>Imágenes originales de la página</h3>' + figures : '');
  show('<div class="breadcrumb"><a href="#biblioteca">Biblioteca</a> / <a href="' + manualLink(manual.code) + '">' +
    manual.code + '</a></div><section class="panel"><div class="row"><span class="eyebrow">CAPÍTULO ' + index + ' DE ' + manual.chapters.length +
    '</span>' + (learned ? badge('Estudiado') : '') + '</div><h1>' + esc(chapter.title) + '</h1>' +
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
      '</small></td><td>' + page.number + '</td><td>' + esc(page.topic) + '</td><td>' + chapters.join('<br>') + '</td><td><a href="' +
      esc(page.preview) + '" target="_blank" rel="noopener">Vista de página</a>' + page.figures.map((figure, i) => '<br><a href="' + esc(figure) +
      '" target="_blank" rel="noopener">Imagen ' + (i + 1) + '</a>').join('') + '</td><td>' + (ids.join(', ') || '—') + '</td></tr>';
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
  const illustration = question.id >= (manual.activities?.illustrationFrom ?? Infinity) ?
    photo(sourcePage.figures[0] || sourcePage.preview, 'Ilustración original · página ' + question.page, sourcePage.thumbnails?.[0]) : '';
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
  const attempt = { ...person, code: manual.code, revision: manual.revision, key, ids, answers: scored, score, seconds, date: new Date().toISOString() };
  const saved = learning.record(attempt, submission);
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
  if (event.target.closest('#library-filters')) libraryCards(Object.fromEntries(new FormData(event.target.form)));
  if (event.target.name === 'answer' && activeExam) activeExam.answers[activeExam.index] = Number(event.target.value);
});

app.addEventListener('change', event => {
  if (event.target.id === 'trace-filter') location.hash = '#trazabilidad' + (event.target.value ? '/' + event.target.value : '');
});

app.addEventListener('click', async event => {
  const control = event.target.closest('button, [data-focus]');
  if (!control) return;
  if (control.dataset.focus) {
    event.preventDefault();
    document.querySelector('#' + control.dataset.focus + ' input')?.focus();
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
  if (form.matches('#library-filters')) return event.preventDefault();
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
