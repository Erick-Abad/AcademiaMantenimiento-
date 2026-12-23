'use strict';

globalThis.AcademiaBiblioteca = (() => {
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));
  const normalized = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const manualLink = code => '#manual/' + encodeURIComponent(code);
  const btn = (label, href, style = '') => '<a class="btn ' + esc(style) + '" href="' + esc(href) + '">' + esc(label) + '</a>';
  const bar = (value, max, label) => '<progress value="' + value + '" max="' + max + '" aria-label="' + esc(label) + '"></progress>';
  const badge = text => '<span class="badge">' + esc(text) + '</span>';
  const lineText = manual => manual.lineLabel || manual.lines.map(line => 'Línea ' + line).join(' · ') || 'Línea por confirmar';
  const countLabel = (count, plural) => count + ' ' + (count === 1 ? plural.slice(0, -1) : plural);

  function filterSelect(name, label, options) {
    return '<label>' + esc(label) + '<select name="' + esc(name) + '"><option value="">Todas las opciones</option>' + options.map(item =>
      '<option value="' + esc(Array.isArray(item) ? item[0] : item) + '">' + esc(Array.isArray(item) ? item[1] : item) + '</option>').join('') + '</select></label>';
  }

  function page({ manuals, title, description, example, extra = '', listTitle = 'Biblioteca de procedimientos', showReferences = true }) {
    const distinct = key => [...new Set(manuals.map(manual => manual[key] || 'Por confirmar'))].sort();
    const chapters = manuals.reduce((sum, manual) => sum + manual.chapters.length, 0);
    return '<section class="hero"><div><span class="eyebrow">SOPORTE DE APRENDIZAJE TÉCNICO DE ENVASADO</span><h1>' + esc(title) + '</h1>' +
      '<p>' + esc(description) + '</p><a class="btn primary" href="#library-filters" data-library-focus>Buscar un procedimiento</a></div>' +
      '<aside class="hero-summary"><strong>' + manuals.length + '</strong><span>' +
      (manuals.length === 1 ? 'procedimiento' : 'procedimientos') + ' de estudio</span><strong>' +
      chapters + '</strong><span>' + (chapters === 1 ? 'capítulo' : 'capítulos') + '</span></aside></section>' +
      '<section class="panel"><h2>' + esc(listTitle) + '</h2><form class="filters" id="library-filters"><label class="search">' +
      (showReferences ? 'Buscar por nombre, máquina o código' : 'Buscar por nombre o máquina') + '<input type="search" name="search" placeholder="' + esc('Ej. ' + example) + '"></label>' +
      filterSelect('line', showReferences ? 'Línea en la fuente' : 'Línea', [...new Set(manuals.flatMap(manual => manual.lines))].sort((a, b) => a - b)
        .map(line => [line, 'Línea ' + line]).concat(manuals.some(manual => !manual.lines.length) ? [['?', 'Sin línea indicada']] : [])) +
      filterSelect('machine', 'Máquina', distinct('machine')) + filterSelect('category', 'Categoría', distinct('category')) +
      (showReferences ? filterSelect('revision', 'Revisión', distinct('revision')) : '') + '</form><p class="muted" id="library-count" aria-live="polite"></p>' +
      '<div id="library-cards" class="grid"></div></section>' + extra;
  }

  function populate(root, manuals, completed, itemLabel = 'preguntas') {
    const form = root.querySelector('#library-filters');
    function refresh() {
      const filters = Object.fromEntries(new FormData(form));
      const words = normalized(filters.search).trim().split(/\s+/).filter(Boolean);
      const found = manuals.filter(manual => {
        const corpus = normalized([manual.title, manual.code, manual.machine, manual.category, manual.revision, lineText(manual),
          manual.objective, ...manual.chapters.map(chapter => chapter.title)].join(' '));
        return (!filters.line || (filters.line === '?' ? !manual.lines.length : manual.lines.includes(Number(filters.line)))) &&
          (!filters.machine || manual.machine === filters.machine) && (!filters.category || manual.category === filters.category) &&
          (!filters.revision || (manual.revision || 'Por confirmar') === filters.revision) && words.every(word => corpus.includes(word));
      });
      root.querySelector('#library-count').textContent = countLabel(found.length, 'procedimientos');
      root.querySelector('#library-cards').innerHTML = found.length ? found.map(manual => {
        const done = completed(manual);
        const href = manualLink(manual.code);
        const title = manual.action ? esc(manual.title) : '<a href="' + href + '">' + esc(manual.title) + '</a>';
        return '<article class="manual-card"><div class="card-top">' + badge(manual.category) + '<span>' + esc(lineText(manual)) +
          '</span></div><h2>' + title + '</h2>' + (manual.action ? '' : '<p class="code">' + esc(manual.code) +
          ' · Rev. ' + esc(manual.revision || 'por confirmar') + '</p>') +
          (manual.courseTitle ? '<p class="muted">' + esc(manual.courseTitle) + '</p>' : '') +
          '<p>' + esc(manual.objective) + '</p><div class="card-progress"><small>' +
          (done === null ? countLabel(manual.chapters.length, 'capítulos') : done + '/' + manual.chapters.length + ' capítulos estudiados') +
          (manual.action ? '' : ' · ' + esc(countLabel(manual.itemCount ?? manual.questions.length, itemLabel))) + '</small>' +
          (done === null ? '' : bar(done, manual.chapters.length, 'Capítulos estudiados')) +
          '</div>' + (manual.action ? btn(manual.action, href, 'primary') :
            '<a class="text-link" href="' + href + '">Abrir procedimiento <span aria-hidden="true">→</span></a>') +
          (manual.evaluation ? '<div class="module-card-evaluation">' + btn('Evaluación del módulo', manual.evaluation.href) +
            '<small>' + esc(manual.evaluation.state) + '</small></div>' : '') + '</article>';
      }).join('') : '<p class="empty">No hay coincidencias con esos filtros.</p>';
    }
    form.addEventListener('input', refresh);
    form.addEventListener('submit', event => event.preventDefault());
    root.querySelector('[data-library-focus]').addEventListener('click', event => {
      event.preventDefault();
      form.elements.search.focus();
    });
    refresh();
  }

  function moduleHeader(manual, nextHref, nextLabel) {
    return '<div class="breadcrumb"><a href="' + esc(manual.listHref || '#biblioteca') + '">' + esc(manual.listLabel || 'Biblioteca') + '</a><span> / </span>' + esc(manual.code) +
      '</div><section class="hero compact"><div><span class="eyebrow">' + esc(lineText(manual)) + ' · ' + esc(manual.category) +
      '</span><h1>' + esc(manual.title) + '</h1><p>' + esc(manual.objective) + '</p>' + btn(nextLabel, nextHref, 'primary') + '</div></section>';
  }

  function chapterHeader(manual, chapter, index, studied) {
    return '<div class="breadcrumb"><a href="' + esc(manual.listHref || '#biblioteca') + '">' + esc(manual.listLabel || 'Biblioteca') + '</a> / <a href="' + manualLink(manual.code) + '">' +
      esc(manual.code) + '</a></div><section class="panel"><div class="row"><span class="eyebrow">CAPÍTULO ' + index + ' DE ' +
      manual.chapters.length + '</span>' + (studied ? badge('Estudiado') : '') + '</div><h1>' + esc(chapter.title) + '</h1>';
  }

  return { page, populate, moduleHeader, chapterHeader, filterSelect, lineText, manualLink, bar, btn };
})();
