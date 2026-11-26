const sharedResultsApp = document.getElementById('app');
let sharedResultsStatus = 'Conectando con el almacenamiento compartido…';

db.history = [];
save = function () {
  try {
    localStorage.setItem(key, JSON.stringify({
      done: db.done,
      modules: db.modules
    }));
  } catch (error) {
    console.error('No se pudo guardar el progreso local:', error);
    throw error;
  }
};

async function requestSharedResults(url, options) {
  const response = await fetch(url, options);
  const value = await response.json();
  if (!response.ok) {
    throw new Error(value.error || `Error del servidor (${response.status}).`);
  }
  return value;
}

async function refreshSharedResults() {
  const records = await requestSharedResults('/api/results');
  if (!Array.isArray(records)) {
    throw new Error('El servidor devolvió un historial inválido.');
  }
  db.history = records;
  sharedResultsStatus = 'Historial público en línea: cualquier persona puede ver nombres y notas; el CN no se verifica y las calificaciones pueden falsificarse.';
}

function showSharedResultsError(error) {
  sharedResultsStatus = `No se pudo conectar al historial compartido: ${error.message}`;
  console.error(error);
}

const renderHome = home;
home = function () {
  renderHome();
  const headings = sharedResultsApp.querySelectorAll('h2');
  for (const heading of headings) {
    if (heading.textContent === 'Resultados locales') heading.textContent = 'Resultados compartidos';
  }
  for (const paragraph of sharedResultsApp.querySelectorAll('p')) {
    if (paragraph.textContent === 'Consulta ambos manuales y exporta los intentos.') {
      paragraph.textContent = 'Consulta las mejores notas por manual y exporta el historial.';
    }
  }
  sharedResultsApp.insertAdjacentHTML('beforeend',
    `<div class="notice">${esc(sharedResultsStatus)}</div>`);
};

const renderRegister = register;
register = async function () {
  try {
    await refreshSharedResults();
    renderRegister();
    const notice = sharedResultsApp.querySelector('.notice');
    if (notice) {
      notice.textContent = 'Demostración pública: el CN no se autentica. El historial y las notas son visibles para cualquiera que conozca la dirección.';
    }
  } catch (error) {
    showSharedResultsError(error);
    show(`<div class="panel"><h1>Evaluación no disponible</h1><p>${esc(sharedResultsStatus)}</p><button class="secondary" onclick="home()">Volver al inicio</button></div>`);
  }
};

const renderHistory = historyPage;
historyPage = async function () {
  try {
    await refreshSharedResults();
    renderHistory();
    const heading = sharedResultsApp.querySelector('h1');
    if (heading) heading.textContent = 'Historial compartido';
    for (const paragraph of sharedResultsApp.querySelectorAll('p')) {
      if (paragraph.textContent.startsWith('Datos de demostración')) {
        paragraph.textContent = 'Una nota más alta reemplaza la anterior por CN y manual. Este historial es público y puede exportarse a CSV.';
      }
    }
  } catch (error) {
    showSharedResultsError(error);
    show(`<div class="panel"><h1>Historial no disponible</h1><p>${esc(sharedResultsStatus)}</p><button class="secondary" onclick="home()">Volver al inicio</button></div>`);
  }
};

finish = async function () {
  const score = exam.reduce((total, question, index) =>
    total + (question.correct === answers[index] ? 10 : 0), 0);
  const submission = {
    ...person,
    module: moduleId,
    score,
    seconds: Math.round((Date.now() - started) / 1000),
    ids: exam.map(question => question.id)
  };

  async function submitResult() {
    try {
      const result = await requestSharedResults('/api/results', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submission)
      });
      db.history = db.history.filter(record =>
        record.cn !== result.record.cn || record.module !== result.record.module
      );
      db.history.push(result.record);
      sharedResultsStatus = 'Historial público en línea: cualquier persona puede ver nombres y notas; el CN no se verifica y las calificaciones pueden falsificarse.';
      const bestMessage = result.record.score > score
        ? `<p>Se conservó la nota más alta anterior: <strong>${result.record.score}/100</strong>.</p>`
        : `<p>Nota más alta guardada para este CN y manual: <strong>${result.record.score}/100</strong>.</p>`;
      show(`<div class="panel" style="text-align:center"><div class="tag" style="color:${score>=70?'#168979':'#a65c10'}">${score>=70?'APROBADO':'REQUIERE REFUERZO'}</div><div style="font-size:80px;font-weight:900;color:${score>=70?'#168979':'#a65c10'}">${score}<small style="font-size:24px">/100</small></div><p>${score/10} de 10 respuestas correctas</p><p>${esc(person.name)} · ${esc(person.cn)}</p>${bestMessage}${score<70?'<button onclick="startExam()">Nuevo intento con otras preguntas →</button>':'<p>Evaluación académica aprobada. No constituye autorización para intervenir equipos.</p>'} <button class="secondary" onclick="home()">Volver al manual</button><p class="muted">Nota guardada en el servidor.</p></div>`);
    } catch (error) {
      showSharedResultsError(error);
      show(`<div class="panel"><h1>No se pudo guardar la nota</h1><p>${esc(sharedResultsStatus)}</p><button onclick="finish()">Reintentar guardado</button> <button class="secondary" onclick="home()">Volver al inicio</button></div>`);
    }
  }

  await submitResult();
};

async function initializeSharedResults() {
  try {
    await refreshSharedResults();
  } catch (error) {
    showSharedResultsError(error);
  }
  home();
}

initializeSharedResults();
