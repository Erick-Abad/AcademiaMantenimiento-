'use strict';

let adminSnapshot;
let adminRows = [];
const adminCodes = ['GYE-ENV-LOT-014', 'GYE-ENV-SOP-076'];

function adminData(remote) {
  const local = learning.localAdmin();
  const legacy = [
    ...(remote.legacy || []).map(row => ({ ...row, code: adminCodes[row.module], historical: true })),
    ...local.legacy.map(row => ({ ...row, historical: true }))
  ].filter(row => row.code && row.cn);
  const keyedAttempts = new Map([...local.attempts, ...(remote.attempts || [])].map(row => [row.key, row]));
  const people = new Map();
  const attempts = [...keyedAttempts.values()];
  [...legacy, ...attempts, ...local.people, ...(remote.people || [])].forEach(row => {
    const cn = String(row.cn).trim().toUpperCase();
    people.set(cn, { cn, name: row.name || people.get(cn)?.name || '' });
  });
  return { attempts, legacy, people: [...people.values()], progress: [...local.progress, ...(remote.progress || [])] };
}

async function renderAdmin() {
  show('<section class="panel"><h1>Panel administrativo</h1><p role="status">Cargando registros…</p></section>');
  if (location.protocol === 'file:') {
    adminSnapshot = adminData({});
    return showAdmin('Datos de este navegador');
  }
  try {
    adminSnapshot = adminData(await learning.request('admin'));
    if (location.hash === '#admin') showAdmin('Registros del servidor y de este navegador');
  } catch (error) {
    if (location.hash !== '#admin') return;
    show('<section class="panel narrow"><h1>Historial de Llenadora</h1><p>' + esc(error.message) + '</p>' +
      '<a class="btn primary" href="/administracion/#evaluaciones">Abrir Administración</a></section>');
  }
}

function showAdmin(scope) {
  const central = (location.protocol === 'file:' ? 'http://localhost:3000' : '') + '/administracion/#evaluaciones';
  show('<section class="panel"><div class="row"><div><h1>Panel administrativo</h1><p>' + esc(scope) + '</p>' +
    '<p><a href="' + central + '">Administración general y Preparar enseñanza</a></p></div>' +
    '<button id="admin-export">Exportar CSV para Excel</button></div><form class="filters admin-filters" id="admin-filters">' +
    '<label>Nombre o CN<input type="search" name="search" placeholder="Buscar colaborador"></label>' +
    filterSelect('code', 'Procedimiento', catalog.map(manual => [manual.code, manual.title])) +
    filterSelect('result', 'Resultado', [['passed', 'Aprobado'], ['failed', 'No aprobado'], ['legacy', 'Registro V2']]) +
    '<label>Desde<input type="date" name="from"></label><label>Hasta<input type="date" name="to"></label></form></section><div id="admin-content"></div>');
  renderAdminRows();
}

function shortTable(title, headings, rows) {
  return '<section class="panel"><h2>' + title + '</h2><div class="scroll"><table><thead><tr>' + headings.map(head => '<th scope="col">' +
    esc(head) + '</th>').join('') + '</tr></thead><tbody>' + (rows.length ? rows.join('') :
    '<tr><td colspan="' + headings.length + '">Sin registros para este filtro.</td></tr>') + '</tbody></table></div></section>';
}

function tr(values) {
  return '<tr>' + values.map(value => '<td>' + esc(value) + '</td>').join('') + '</tr>';
}

function renderAdminRows(filters = {}) {
  const all = adminSnapshot;
  const search = normalized(filters.search || '').trim();
  const people = all.people.filter(row => normalized(row.cn + ' ' + row.name).includes(search));
  const cns = new Set(people.map(row => row.cn));
  const scope = filters.code ? catalog.filter(manual => manual.code === filters.code) : catalog;
  const dayFormat = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Guayaquil', year: 'numeric', month: '2-digit', day: '2-digit' });
  const included = row => {
    const date = row.date ? dayFormat.formatToParts(new Date(row.date)).filter(part => part.type !== 'literal') : [];
    const parts = Object.fromEntries(date.map(part => [part.type, part.value]));
    const day = parts.year ? parts.year + '-' + parts.month + '-' + parts.day : '';
    return cns.has(String(row.cn).toUpperCase()) && (!filters.code || row.code === filters.code) &&
      (!filters.from || day >= filters.from) && (!filters.to || (day && day <= filters.to));
  };
  const attempts = all.attempts.filter(included);
  const legacy = all.legacy.filter(included);
  const filtered = [...attempts, ...legacy].filter(row => !filters.result ||
    (filters.result === 'legacy' ? row.historical : !row.historical && (filters.result === 'passed' ? row.score >= 70 : row.score < 70)));
  adminRows = filtered.sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const approval = attempts.length ? Math.round(attempts.filter(row => row.score >= 70).length * 100 / attempts.length) : null;
  const summaries = people.map(person => {
    const personAttempts = attempts.filter(row => row.cn === person.cn);
    const personLegacy = legacy.filter(row => String(row.cn).toUpperCase() === person.cn);
    const approved = new Set([...personAttempts, ...personLegacy].filter(row => row.score >= 70).map(row => row.code));
    const progress = all.progress.filter(row => row.cn === person.cn && (!filters.code || row.code === filters.code));
    const steps = new Set(progress.map(row => row.code + '/' + row.chapter));
    const total = scope.reduce((sum, manual) => sum + manual.chapters.length, 0);
    const studied = scope.filter(manual => manual.chapters.every((_, index) => steps.has(manual.code + '/' + (index + 1))));
    const pending = scope.filter(manual => !approved.has(manual.code));
    const best = [...personAttempts, ...personLegacy].map(row => row.score);
    return tr([person.cn, person.name, studied.map(manual => manual.code).join(', ') || '—',
      [...approved].join(', ') || '—', pending.map(manual => manual.code).join(', ') || '—',
      personAttempts.length, best.length ? Math.max(...best) + '/100' : '—', Math.round(steps.size * 100 / total) + '%']);
  });
  const graph = scope.map(manual => {
    const rows = attempts.filter(row => row.code === manual.code);
    const passed = rows.filter(row => row.score >= 70).length;
    return '<div class="metric-row"><span title="' + esc(manual.title) + '">' + manual.code + '</span>' +
      bar(passed, rows.length || 1, 'Aprobación de ' + manual.code) + '<strong>' + (rows.length ? Math.round(passed * 100 / rows.length) + '%' : '—') +
      '</strong><small>' + passed + '/' + rows.length + '</small></div>';
  }).join('');
  const questionErrors = new Map();
  for (const row of attempts) {
    for (const answer of row.answers || []) {
      const id = row.code + '/' + answer.id;
      const entry = questionErrors.get(id) || { code: row.code, id: answer.id, wrong: 0, count: 0 };
      entry.count++;
      if (!answer.correct) entry.wrong++;
      questionErrors.set(id, entry);
    }
  }
  const errors = [...questionErrors.values()].filter(item => item.wrong > 0).sort((a, b) => (b.wrong / b.count - a.wrong / a.count) || (b.count - a.count));
  const errorRows = errors.slice(0, 20).map(entry => {
    const question = byCode.get(entry.code)?.questions.find(item => item.id === entry.id);
    return tr([entry.code, question?.prompt, question?.page, entry.wrong, entry.count, Math.round(entry.wrong * 100 / entry.count) + '%']);
  });
  document.getElementById('admin-content').innerHTML = '<div class="stats">' +
    [[people.length, 'Colaboradores'], [attempts.length, 'Intentos V3'], [legacy.length, 'Registros V2'], [approval === null ? '—' : approval + '%', 'Aprobación de intentos']].map(([value,label]) =>
      '<div><strong>' + value + '</strong><span>' + label + '</span></div>').join('') + '</div>' +
    '<section class="panel"><h2>Aprobación por procedimiento</h2><p>Tasa calculada con los intentos V3 de cada procedimiento.</p>' + graph + '</section>' +
    shortTable('Avance por colaborador', ['CN', 'Nombre', 'Estudiados', 'Aprobados', 'Pendientes', 'Intentos V3', 'Mejor nota', 'Avance'], summaries) +
    shortTable('Historial de evaluaciones', ['CN', 'Nombre', 'Procedimiento', 'Revisión', 'Fecha y hora', 'Duración', 'Nota', 'Resultado', 'Origen'],
      adminRows.map((row, index) => {
        if (!row.historical) legacyPdfRecords.set('legacy-' + index, {
          name: row.name, cn: row.cn, course: byCode.get(row.code)?.title || row.code,
          date: row.date, seconds: row.seconds || 0, score: row.score,
          answers: (row.answers || []).map(answer => {
            const question = byCode.get(row.code)?.questions.find(item => item.id === answer.id);
            return { ...answer, prompt: answer.prompt || question?.prompt, selected: answer.selected,
              expected: answer.expected || question?.options?.[0], code: row.code, page: answer.page || question?.page };
          })
        });
        const pdfButton = row.historical ? '' :
          '<button type="button" class="btn" data-pdf-legacy="legacy-' + index + '">Descargar PDF</button>';
        return tr([row.cn, row.name, row.code, row.revision || '—', timeLabel(row.date), Number.isInteger(row.seconds) ? row.seconds + ' s' : '—',
          row.score, row.score >= 70 ? 'Aprobado' : 'No aprobado',
          (row.historical ? 'V2' : 'V3') + ' ' + pdfButton]);
      })) +
    shortTable('Preguntas con más errores', ['Procedimiento', 'Pregunta', 'P.', 'Errores', 'Respuestas', '% error'], errorRows);
}

function exportAdmin() {
  const cell = value => {
    const string = String(value ?? '');
    const safe = /^[\s\uFEFF]*[=+\-@\t\r]/u.test(string) ? "'" + string : string;
    return '"' + safe.replaceAll('"', '""') + '"';
  };
  const columns = ['CN', 'Nombre', 'Procedimiento', 'Revision', 'Fecha_Hora_ISO', 'Duracion_segundos', 'Nota', 'Estado', 'Origen'];
  const rows = adminRows.map(row => [row.cn, row.name, row.code, row.revision, row.date, row.seconds, row.score,
    row.score >= 70 ? 'Aprobado' : 'No aprobado', row.historical ? 'V2' : 'V3']);
  const file = new Blob(['\uFEFFsep=;\r\n', [columns, ...rows].map(row => row.map(cell).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'academia-v3-resultados-' + siteLine.toLowerCase() + '.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

document.addEventListener('submit', event => {
  if (event.target.id === 'admin-filters') return event.preventDefault();
});
document.addEventListener('input', event => {
  if (event.target.form?.id === 'admin-filters') renderAdminRows(Object.fromEntries(new FormData(event.target.form)));
});
document.addEventListener('click', event => {
  if (event.target.closest('#admin-export')) exportAdmin();
});
