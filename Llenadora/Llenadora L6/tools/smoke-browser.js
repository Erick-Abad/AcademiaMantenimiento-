const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { setTimeout: delay } = require('node:timers/promises');
const { pathToFileURL } = require('node:url');

async function waitFor(fn, description, attempts = 100) {
  for (let index = 0; index < attempts; index++) {
    const result = await fn();
    if (result) return result;
    await delay(100);
  }
  throw Error('Tiempo agotado: ' + description);
}

async function main() {
  const binary = process.argv[2];
  if (!binary) throw Error('Indica la ruta de Chrome o Edge como primer argumento.');
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'academia-browser-'));
  process.env.DATA_DIR = path.join(temp, 'data');
  process.env.ADMIN_ERICK_PASSWORD = 'contraseña-ficticia-para-navegador';
  delete process.env.ADMIN_NELSON_PASSWORD;
  const { createServer } = require('../server');
  const catalog = require('../content/catalog');
  const [washer] = require('../../../Lavadora/L6/curso');
  const server = createServer();
  const browser = spawn(binary, ['--headless', '--disable-gpu', '--disable-background-networking',
    '--no-first-run', '--remote-debugging-port=0', '--user-data-dir=' + path.join(temp, 'profile'), 'about:blank'],
    { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] });
  let stderr = '';
  browser.stderr.on('data', data => { stderr += data; });
  let socket;
  try {
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const base = 'http://127.0.0.1:' + server.address().port + '/';
    const port = await waitFor(async () => {
      if (browser.exitCode !== null) throw Error('El navegador terminó con código ' + browser.exitCode + '\n' + stderr.slice(-1500));
      return fs.readFile(path.join(temp, 'profile', 'DevToolsActivePort'), 'utf8').then(text => text.split('\n')[0]).catch(() => null);
    }, 'puerto de Chrome');
    const [tab] = await fetch('http://127.0.0.1:' + port + '/json/list').then(response => response.json());
    socket = new WebSocket(tab.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      socket.addEventListener('open', resolve);
      socket.addEventListener('error', reject);
    });
    let counter = 0;
    const pending = new Map();
    const errors = [];
    socket.addEventListener('message', event => {
      const message = JSON.parse(event.data);
      if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails);
      if (pending.has(message.id)) {
        const [resolve, reject] = pending.get(message.id);
        pending.delete(message.id);
        if (message.error) reject(Error(message.error.message));
        else resolve(message.result);
      }
    });
    function send(method, params = {}) {
      const id = ++counter;
      return new Promise((resolve, reject) => {
        pending.set(id, [resolve, reject]);
        socket.send(JSON.stringify({ id, method, params }));
      });
    }
    async function evaluate(expression) {
      const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      if (result.exceptionDetails) throw Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
      return result.result.value;
    }
    async function captureLibrary(name) {
      if (!process.env.PTE_QA_DIR) return;
      await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
      const screenshot = await send('Page.captureScreenshot', { format: 'png' });
      await fs.writeFile(path.join(process.env.PTE_QA_DIR, name), Buffer.from(screenshot.data, 'base64'));
      await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    }

    await send('Runtime.enable');
    await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await send('Page.navigate', { url: base });
    await waitFor(() => evaluate('!!document.querySelector(\'main a[href="/herramientas/"]\')'), 'Herramientas en la portada');
    await evaluate('document.querySelector(\'main a[href="/herramientas/"]\').click()');
    await waitFor(() => evaluate('document.querySelectorAll(".manual-card").length === 8'), 'ocho procedimientos en Herramientas');
    await evaluate('document.querySelector(\'a.text-link[href="#manual/BAQ-502762"]\').click()');
    await waitFor(() => evaluate('document.querySelectorAll(".chapter-list li").length === 5'), 'clases de soldadura en Envase');
    await evaluate('document.querySelector(".chapter-list a").click()');
    await waitFor(() => evaluate('document.querySelector(".training-figure img")?.naturalWidth > 0'), 'figura de soldadura');
    await evaluate('document.querySelector("[data-practice-choice=correct]").click()');
    assert.match(await evaluate('document.querySelector(".practice-feedback").textContent'), /^Correcto\./);
    await send('Page.navigate', { url: base + 'herramientas/' });
    await waitFor(() => evaluate('document.querySelectorAll(".manual-card").length === 8'), 'biblioteca de Herramientas');
    await evaluate('document.querySelector(\'a.text-link[href="#manual/CMT-501266"]\').click()');
    await waitFor(() => evaluate('document.querySelectorAll(".chapter-list li").length === 3'), 'verificaciones de fresadora');
    await evaluate('document.querySelector(".chapter-list a").click()');
    await waitFor(() => evaluate('document.querySelector(".training-figure img")?.naturalWidth > 0'), 'figura de fresadora');
    await evaluate('document.querySelector("[data-practice-choice=correct]").click()');
    assert.match(await evaluate('document.querySelector(".practice-feedback").textContent'), /^Correcto\./);
    await send('Page.navigate', { url: base + 'herramientas/' });
    await waitFor(() => evaluate('document.querySelectorAll(".manual-card").length === 8'), 'biblioteca de Herramientas');
    await evaluate('document.querySelector(\'a.text-link[href="#manual/BDR-500730"]\').click()');
    await waitFor(() => evaluate('document.querySelectorAll(".chapter-list li").length === 3'), 'capítulos de la guía visual de amoladora');
    await evaluate('document.querySelector(".chapter-list a").click()');
    await waitFor(() => evaluate('document.querySelector(".training-figure img")?.naturalWidth > 0'), 'figura de la guía visual de amoladora');
    await evaluate('document.querySelector("[data-practice-choice=correct]").click()');
    assert.match(await evaluate('document.querySelector(".practice-feedback").textContent'), /^Correcto\./);
    await send('Page.navigate', { url: base + 'herramientas/' });
    await waitFor(() => evaluate('document.querySelectorAll(".manual-card").length === 8'), 'biblioteca de Herramientas');
    await evaluate('document.querySelector(\'a.text-link[href="#manual/BUC-501037"]\').click()');
    await waitFor(() => evaluate('document.querySelectorAll(".chapter-list li").length === 10'), 'capítulos del SWI de herramientas eléctricas');
    await evaluate('document.querySelector(".chapter-list a").click()');
    await waitFor(() => evaluate('document.querySelector(".training-figure img")?.naturalWidth > 0'), 'figura del SWI de herramientas eléctricas');
    await evaluate('document.querySelector("[data-practice-choice=correct]").click()');
    assert.match(await evaluate('document.querySelector(".practice-feedback").textContent'), /^Correcto\./);
    await send('Page.navigate', { url: base + 'herramientas/taladro/' });
    await waitFor(() => evaluate('document.querySelector(".manual-card")?.textContent.includes("MEX-506191")'), 'procedimiento del taladro');
    await evaluate('document.querySelector(".manual-card .text-link").click()');
    await waitFor(() => evaluate('document.querySelectorAll(".chapter-list li").length === 7'), 'capítulos del taladro');
    await evaluate('document.querySelector(".chapter-list a").click()');
    await waitFor(() => evaluate('document.querySelector(".training-figure img")?.naturalWidth > 0'), 'figura del taladro');
    await evaluate('document.querySelector("[data-practice-choice=correct]").click()');
    assert.match(await evaluate('document.querySelector(".practice-feedback").textContent'), /^Correcto\./);
    assert(await evaluate('!Array.from(document.links).some(link => link.pathname.endsWith(".pdf"))'));
    await send('Page.navigate', { url: base });
    await waitFor(() => evaluate('!!document.querySelector(\'main a[href="/lavadora/l1/"]\')'), 'Línea 1 dentro de Lavadora');
    await evaluate('document.querySelector(\'main a[href="/lavadora/l1/"]\').click()');
    await waitFor(() => evaluate('document.querySelector(".manual-card")?.textContent.includes("SWI-1014")'), 'biblioteca de Lavadora L1');
    await evaluate('document.querySelector(".manual-card .text-link").click()');
    await waitFor(() => evaluate('document.querySelectorAll(".chapter-list li").length === 8'), 'capítulos de Lavadora L1');
    await evaluate('document.querySelector(".chapter-list a").click()');
    await waitFor(() => evaluate('document.querySelector(".training-figure img")?.naturalWidth > 0'), 'figura de Lavadora L1');
    await evaluate('document.querySelector("[data-practice-choice=correct]").click()');
    assert.match(await evaluate('document.querySelector(".practice-feedback").textContent'), /^Correcto\./);
    await send('Page.navigate', { url: base });
    await waitFor(() => evaluate('!!document.querySelector(\'main a[href="/pasteurizadora/"]\')'), 'Pasteurizadora en la portada');
    await evaluate('document.querySelector(\'main a[href="/pasteurizadora/"]\').click()');
    await waitFor(() => evaluate('document.querySelectorAll(".manual-card").length === 1'), 'biblioteca de Pasteurizadora');
    await captureLibrary('pte-qa-pasteurizadora.png');
    await evaluate('document.querySelector(".manual-card .text-link").click()');
    await waitFor(() => evaluate('document.querySelectorAll(".chapter-list li").length === 7'), 'capítulos de Pasteurizadora');
    await evaluate('document.querySelector(".chapter-list a").click()');
    await waitFor(() => evaluate('document.querySelector(".training-figure img")?.naturalWidth > 0'), 'figura de Pasteurizadora');
    await evaluate('document.querySelector("[data-practice-choice=correct]").click()');
    assert.match(await evaluate('document.querySelector(".practice-feedback").textContent'), /^Correcto\./);
    assert(await evaluate('!Array.from(document.links).some(link => link.pathname.endsWith(".pdf"))'));
    await send('Page.navigate', { url: base });
    await waitFor(() => evaluate('Array.from(document.querySelectorAll("main h2")).some(item => item.textContent === "Lavadora de botellas")'), 'curso de Lavadora visible en la portada');
    await evaluate('Array.from(document.querySelectorAll("main a")).find(link => link.pathname === "/lavadora/").click()');
    await waitFor(() => evaluate('document.querySelectorAll(".manual-card").length === 10'), '10 procedimientos de Lavadora');
    assert(await evaluate('!document.querySelector("#enter") && !document.querySelector("#start-exam")'));
    assert.equal(await evaluate('document.querySelectorAll("#library-filters select").length'), 4);
    await captureLibrary('pte-qa-lavadora.png');
    await evaluate(`(() => {
      const input = document.querySelector('[name=search]');
      input.value = 'lot-209';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    assert.equal(await evaluate('document.querySelectorAll(".manual-card").length'), 1);
    await evaluate('document.querySelector(".manual-card .text-link").click()');
    await waitFor(() => evaluate('!!document.querySelector(".chapter-list")'), 'capítulos del procedimiento');
    await evaluate('document.querySelector(".chapter-list a").click()');
    await waitFor(() => evaluate('!!document.querySelector("[data-practice-choice=correct]")'), 'capítulo independiente');
    await evaluate('document.querySelector("[data-practice-choice=correct]").click()');
    assert(await evaluate('document.querySelector(".practice-feedback").textContent.startsWith("Correcto.")'));
    await waitFor(() => evaluate('document.querySelector(".training-lesson img")?.naturalWidth > 0'), 'figura de clase');
    await evaluate('document.querySelector("[data-figure]").click()');
    assert(await evaluate('document.querySelector("#training-image").open'));
    await evaluate('document.querySelector("#training-image").close()');
    await send('Page.navigate', { url: base + 'administracion/' });
    await waitFor(() => evaluate('!!document.querySelector("#admin-login")'), 'inicio de sesión');
    await evaluate(`(() => {
      const form = document.querySelector('#admin-login');
      form.elements.account.value = 'erick';
      form.elements.password.value = ${JSON.stringify(process.env.ADMIN_ERICK_PASSWORD)};
      form.requestSubmit();
    })()`);
    await waitFor(() => evaluate('document.querySelector("#view-resumen")?.hidden === false'), 'resumen administrativo');
    await evaluate('location.hash = "#ensenanzas"');
    await waitFor(() => evaluate('document.querySelector("#view-ensenanzas")?.hidden === false'), 'enseñanzas');
    assert.equal(await evaluate('document.querySelectorAll("#view-ensenanzas a[href*=\\"#manual/\\"]").length'), 22);
    assert(await evaluate('Array.from(document.querySelectorAll("#view-ensenanzas a")).some(link => link.href.includes("/l7/documentos/"))'));
    assert.equal(await evaluate('document.querySelector(".training-preview ol").children.length'), 18);
    await evaluate('document.querySelector("[data-prepare-course]").click()');
    await waitFor(() => evaluate('document.querySelector("#view-preparar")?.hidden === false'), 'asignación desde catálogo');
    assert.equal(await evaluate('document.querySelector("#assign").elements.course.value'), 'lavadora-l6');
    assert.equal(await evaluate('document.querySelector("#assignment-preview ol").children.length'), 18);
    await evaluate('location.hash = "#cuentas"');
    await waitFor(() => evaluate('document.querySelector("#view-cuentas")?.hidden === false'), 'administradores');
    assert(await evaluate('document.querySelector("#view-cuentas").textContent.includes("Contraseña pendiente")'));
    await send('Page.navigate', { url: base + 'l6/' });
    await waitFor(() => evaluate('document.querySelectorAll(".manual-card").length === 16'), 'biblioteca');
    await captureLibrary('pte-qa-llenadora.png');
    assert(await evaluate('document.documentElement.scrollWidth === innerWidth'));
    assert(await evaluate(`(() => {
      const input = document.querySelector('[name=search]');
      input.value = 'gye-env-sop-054';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      return document.querySelectorAll('.manual-card').length === 1;
    })()`));

    const go = async (hash, selector) => {
      await evaluate('location.hash = ' + JSON.stringify(hash));
      await waitFor(() => evaluate('!!document.querySelector(' + JSON.stringify(selector) + ')'), hash);
    };
    for (const manual of catalog) {
      await go('#manual/' + manual.code, '.chapter-list');
      assert.equal(await evaluate('document.querySelectorAll(".chapter-list li").length'), manual.chapters.length);
      for (let chapter = 1; chapter <= manual.chapters.length; chapter++) {
        await evaluate('location.hash = ' + JSON.stringify('#capitulo/' + manual.code + '/' + chapter));
        const title = manual.chapters[chapter - 1].title;
        await waitFor(() => evaluate('document.querySelector("h1")?.textContent === ' + JSON.stringify(title)), title);
      }
      await go('#registro/' + manual.code, '#profile-form');
      assert(await evaluate('document.querySelector("#profile-form").querySelector("[name=cn]").required'));
    }

    const code = 'GYE-ENV-SOP-054';
    await go('#capitulo/' + code + '/2', '.source-layout');
    assert(await evaluate('document.documentElement.scrollWidth === innerWidth'));
    await waitFor(() => evaluate('document.querySelector(".source-layout img")?.naturalWidth > 0'), 'imagen original');
    assert(await evaluate(`document.querySelector('[data-zoom]').click(); document.querySelector('#zoom').open`));
    await evaluate('document.querySelector("#zoom").close()');
    await evaluate('document.querySelector(".activity .choice").click()');
    assert(await evaluate('!!document.querySelector(".activity [role=status]").textContent'));
    await evaluate('document.querySelector("[data-complete]").click()');
    await waitFor(() => evaluate('location.hash.endsWith("/3")'), 'avance de invitado');
    await go('#registro/' + code, '#profile-form');
    await evaluate(`(() => {
      const form = document.querySelector('#profile-form');
      form.elements.name.value = 'Prueba de navegador';
      form.elements.cn.value = 'DEMO-V3';
      form.requestSubmit();
    })()`);
    await waitFor(() => evaluate('!!document.querySelector("#exam-form")'), 'primer examen');
    const first = await evaluate('activeExam.selected.map(q => q.id)');
    async function grade(correctCount) {
      for (let index = 0; index < 10; index++) {
        await evaluate(`(() => {
          const form = document.querySelector('#exam-form');
          form.querySelector('[value="${index < correctCount ? 0 : 1}"]').checked = true;
          form.requestSubmit();
        })()`);
      }
    }
    await grade(6);
    assert(await evaluate('document.querySelector("h1").textContent === "NO APROBADO"'));
    assert(await evaluate('document.querySelector(".result li a").href.includes("#capitulo/")'));
    await waitFor(() => evaluate('document.querySelector("#save-status").textContent.includes("servidor")'), 'guardado inicial');
    await evaluate('document.querySelector("[data-retry]").click()');
    await waitFor(() => evaluate('!!document.querySelector("#exam-form")'), 'reintento');
    const second = await evaluate('activeExam.selected.map(q => q.id)');
    assert.equal(new Set(second).size, 10);
    assert(second.every(id => !first.includes(id)));
    await grade(7);
    assert(await evaluate('document.querySelector("h1").textContent === "APROBADO"'));
    await waitFor(() => evaluate('document.querySelector("#save-status").textContent.includes("servidor")'), 'segundo guardado');
    await go('#admin', '#admin-content');
    assert(await evaluate('document.querySelector("#admin-content").textContent.includes("DEMO-V3")'));
    assert(await evaluate('document.documentElement.scrollWidth === innerWidth'));
    assert(await evaluate('learning.completed("GYE-ENV-SOP-054").includes(2)'));
    assert(await evaluate(`(() => {
      const bank = byCode.get('GYE-ENV-ATO-005').questions;
      const first = selectQuestions(bank, []);
      const next = selectQuestions(bank, first.map(q => q.id));
      return next.length === 10 && new Set(next.map(q => q.id)).size === 10 &&
        next.filter(q => !first.includes(q)).length === bank.length - 10;
    })()`));
    const csv = await evaluate(`(async () => {
      const original = URL.createObjectURL;
      let csv;
      URL.createObjectURL = file => { csv = file.text(); return original(file); };
      try { document.querySelector('#admin-export').click(); return await csv; }
      finally { URL.createObjectURL = original; }
    })()`);
    assert.match(csv, /DEMO-V3/);
    assert.match(csv, /"70";"Aprobado"/);
    assert.match(csv, /"60";"No aprobado"/);
    await go('#trazabilidad/' + code, '#trace-filter');
    assert.equal(await evaluate('document.querySelectorAll("tbody tr").length'), 5);
    await send('Emulation.clearDeviceMetricsOverride');
    await go('#biblioteca', '#library-cards');
    assert.equal(await evaluate('document.querySelectorAll(".manual-card").length'), 16);
    assert.equal(await evaluate('document.querySelector(".equipment-menu summary").textContent.trim()'), 'Llenadora');
    assert.equal(await evaluate('document.querySelector(".equipment-menu [aria-current]").textContent'), 'L6');
    assert.deepEqual(await evaluate('Array.from(document.querySelectorAll(".equipment-menu a"), link => link.textContent)'), ['L6', 'L7']);
    await evaluate('document.querySelector(".equipment-menu summary").click()');
    assert(await evaluate('document.querySelector(".equipment-menu").open'));
    await evaluate(`(() => {
      const link = document.querySelector('[data-study-line="L7"]');
      link.focus();
      link.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    })()`);
    assert(await evaluate('!document.querySelector(".equipment-menu").open && document.activeElement.matches(".equipment-menu summary")'));
    await evaluate(`(() => {
      document.querySelector('.equipment-menu summary').click();
      document.querySelector('[data-study-line="L7"]').click();
    })()`);
    await waitFor(() => evaluate('document.querySelectorAll(".manual-card").length === 6'), 'biblioteca L7');
    assert.equal(await evaluate('document.querySelector("h1").textContent'), 'PTE Llenadora L7');
    assert.equal(await evaluate('document.querySelector(".equipment-menu [aria-current]").textContent'), 'L7');
    assert(await evaluate('learning.person === null'));
    await go('#trazabilidad', '#trace-filter');
    assert.equal(await evaluate('document.querySelectorAll("tbody tr").length'), 29);
    await go('#manual/GYE-ENV-LOT-014', '.chapter-list');
    assert(await evaluate('!Array.from(document.links).some(link => link.href.includes("/l7/documentos/"))'));
    await go('#capitulo/GYE-ENV-LOT-014/1', '.source-layout');
    await waitFor(() => evaluate('document.querySelector(".source-layout img")?.naturalWidth > 0'), 'imagen L7');
    await go('#registro/GYE-ENV-LOT-014', '#profile-form');
    await evaluate(`(() => {
      const form = document.querySelector('#profile-form');
      form.elements.name.value = 'Prueba de Línea 7';
      form.elements.cn.value = 'DEMO-L7';
      form.requestSubmit();
    })()`);
    await waitFor(() => evaluate('!!document.querySelector("#exam-form")'), 'evaluación L7');
    await grade(7);
    await waitFor(() => evaluate('document.querySelector("#save-status")?.textContent.includes("servidor")'), 'guardado L7');
    await go('#admin', '#admin-content');
    assert(await evaluate('document.querySelector("#admin-content").textContent.includes("DEMO-L7")'));
    assert(await evaluate('!document.querySelector("#admin-content").textContent.includes("DEMO-V3")'));
    await send('Page.navigate', { url: base + 'administracion/#preparar' });
    await waitFor(() => evaluate('document.querySelector("#view-preparar")?.hidden === false'), 'preparar enseñanza');
    await evaluate(`(() => {
      const form = document.querySelector('#assign');
      form.elements.type.value = 'contratista';
      form.elements.type.dispatchEvent(new Event('change', { bubbles: true }));
      form.elements.name.value = 'Contratista de prueba';
      form.elements.cedula.value = '9999999101';
      form.requestSubmit();
    })()`);
    const codeTraining = await waitFor(() => evaluate('document.querySelector("#code-output input")?.value'), 'código individual');
    await send('Page.navigate', { url: base + 'capacitacion/' });
    await waitFor(() => evaluate('!!document.querySelector("#enter")'), 'identificación de participante');
    assert(await evaluate('document.querySelector("h1").textContent.includes("Acceso del participante")'));
    await evaluate(`(() => {
      const form = document.querySelector('#enter');
      form.elements.code.value = ${JSON.stringify(codeTraining)};
      form.elements.cedula.value = '9999999101';
      form.requestSubmit();
    })()`);
    await waitFor(() => evaluate('document.querySelectorAll(".manual-card").length === 10'), 'misma biblioteca con código');
    assert(await evaluate('!document.querySelector("#start-exam")'));
    for (const document of washer.documents) {
      const chapters = washer.lessons.filter(item => item.code === document.code);
      for (const [index, chapter] of chapters.entries()) {
        const selector = '[data-study="' + chapter.id + '"]';
        await go('#capitulo/' + document.code + '/' + (index + 1), selector);
        assert(await evaluate('!Array.from(document.links).some(link => link.href.includes("/capacitacion/documentos/"))'));
        await evaluate('document.querySelector(' + JSON.stringify(selector) + ').requestSubmit()');
        await waitFor(() => evaluate('!document.querySelector(' + JSON.stringify(selector) + ')'), 'avance de capítulo ' + chapter.id);
      }
    }
    await go('#evaluacion', '#start-exam');
    await evaluate('document.querySelector("#start-exam").click()');
    await waitFor(() => evaluate('document.querySelectorAll("#exam fieldset").length === 18'), 'evaluación de Lavadora');
    await evaluate(`(() => {
      const form = document.querySelector('#exam');
      for (const question of form.querySelectorAll('fieldset')) question.querySelector('input').checked = true;
      form.requestSubmit();
    })()`);
    await waitFor(() => evaluate('!!document.querySelector("#return-course")'), 'nota de Lavadora');
    await send('Page.navigate', { url: base + 'administracion/#evaluaciones' });
    await waitFor(() => evaluate('document.querySelector("#view-evaluaciones")?.hidden === false'), 'evaluaciones centralizadas');
    assert(await evaluate('document.querySelector("#history").textContent.includes("Contratista de prueba")'));
    assert(await evaluate('document.querySelector("#history").textContent.includes("DEMO-L7")'));
    await evaluate('document.getElementById("admin-logout").click()');
    await waitFor(() => evaluate('!!document.querySelector("#admin-login")'), 'cierre de sesión');
    assert(await evaluate('!document.querySelector("#history")'));
    await send('Page.navigate', { url: pathToFileURL(path.join(process.cwd(), 'index.html')).href });
    await waitFor(() => evaluate('location.protocol === "file:" && !!document.querySelector(\'a[href^="Llenadora/Llenadora%20L6"]\')'), 'portada local');
    await evaluate('document.querySelector(\'a[href^="Llenadora/Llenadora%20L6"]\').click()');
    await waitFor(() => evaluate('location.protocol === "file:" && document.querySelectorAll(".manual-card").length === 16'), 'apertura local');
    assert.deepEqual(errors, []);
    console.log('Chrome: biblioteca, ' + catalog.length + ' manuales y entradas de evaluación, ' +
      catalog.reduce((total, manual) => total + manual.chapters.length, 0) +
      ' capítulos de L6, 6 manuales de L7, 7 clases de Pasteurizadora, asignación por código y evaluación de Lavadora, historial general y modo archivo de L6.');
  } finally {
    socket?.close();
    browser.kill();
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
    await fs.rm(temp, { recursive: true, force: true, maxRetries: 3, retryDelay: 200 }).catch(() => {});
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
