const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { setTimeout: delay } = require('node:timers/promises');
const { pathToFileURL } = require('node:url');

async function waitFor(fn, description, attempts = 100) {
  for (let index = 0; index < attempts; index++) {
    let result;
    try {
      result = await fn();
    } catch (error) {
      throw Error('Falló la espera de ' + description + '\n' + error.stack);
    }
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
  const { questionsForCourse } = require('../training');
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
        if (message.error) reject(Error(message.error.message + '\nRequest: ' + JSON.stringify({ method, params })));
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
      let result;
      try {
        result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      } catch (error) {
        throw Error('Expression failed: ' + expression + '\n' + error.stack);
      }
      if (result.exceptionDetails) throw Error((result.exceptionDetails.exception?.description || result.exceptionDetails.text) +
        '\nExpression: ' + expression);
      return result.result.value;
    }
    async function capture(name) {
      if (!process.env.PTE_QA_DIR) return;
      const screenshot = await send('Page.captureScreenshot', { format: 'png' });
      await fs.writeFile(path.join(process.env.PTE_QA_DIR, name), Buffer.from(screenshot.data, 'base64'));
    }
    async function captureLibrary(name) {
      if (!process.env.PTE_QA_DIR) return;
      await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
      await capture(name);
      await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    }

    await send('Runtime.enable');
    await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await send('Page.navigate', { url: base });
    await waitFor(() => evaluate('document.querySelectorAll(".access-options a").length === 2'), 'opciones de entrada');
    assert.equal(await evaluate('document.querySelectorAll("main a").length'), 2);
    assert(await evaluate('!document.querySelector(".library-directory, .manual-card")'));
    assert.match(await evaluate('document.querySelector("h1").textContent'), /Soporte de Aprendizaje Técnico de Envasado/);
    assert.equal((await fetch(base + 'favicon.ico')).headers.get('content-type'), 'image/png');
    assert.equal((await fetch(base + 'assets/soporte.png')).status, 200);
    for (const width of [320, 390, 768, 1280]) {
      await send('Emulation.setDeviceMetricsOverride', { width, height: 568, deviceScaleFactor: 1, mobile: width < 768 });
      const layout = await evaluate(`(() => {
        const links = [...document.querySelectorAll(".access-options a")];
        const [participant, admin] = links.map(link => link.getBoundingClientRect());
        const card = document.querySelector(".entry-card").getBoundingClientRect();
        return {
          labels: links.map(link => link.textContent.trim()),
          visible: [participant, admin].every(rect => rect.left >= 0 && rect.right <= innerWidth && rect.bottom <= innerHeight && rect.height >= 44),
          stacked: admin.top > participant.top,
          fits: document.documentElement.scrollWidth <= innerWidth,
          centered: Math.abs(card.left + card.width / 2 - innerWidth / 2) < 2 &&
            Math.abs(card.top + card.height / 2 - innerHeight / 2) < 2
        };
      })()`);
      assert.deepEqual(layout, {
        labels: ['Acceder por código', 'Administrador'], visible: true, stacked: width <= 520, fits: true, centered: true
      }, 'portada a ' + width + ' px');
    }
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    await capture('pte-acceso-escritorio.png');
    await send('Emulation.setDeviceMetricsOverride', { width: 400, height: 546, deviceScaleFactor: 1, mobile: true });
    await capture('pte-acceso-movil.png');
    await send('Emulation.setDeviceMetricsOverride', { width: 320, height: 568, deviceScaleFactor: 1, mobile: true });
    await evaluate('document.querySelector(\'.access-options a[href="/capacitacion/"]\').click()');
    await waitFor(() => evaluate('!!document.querySelector("#enter")'), 'acceso por código desde la portada');
    assert.equal(await evaluate('document.querySelector(".access-options [aria-current]").pathname'), '/capacitacion/');
    assert(await evaluate('!document.querySelector(\'main a[href="/bibliotecas/"]\') && getComputedStyle(document.querySelector(".site-header nav")).display === "none"'));
    assert(await evaluate('document.documentElement.scrollWidth <= innerWidth && document.querySelector("#enter button").getBoundingClientRect().bottom <= innerHeight'));
    await capture('pte-formulario-codigo-movil.png');
    await evaluate('document.querySelector(\'.access-options a[href="/administracion/"]\').click()');
    await waitFor(() => evaluate('!!document.querySelector("#admin-login")'), 'cambio a Administrador');
    assert.equal(await evaluate('document.querySelector(".access-options [aria-current]").pathname'), '/administracion/');
    assert(await evaluate('!document.querySelector(\'main a[href="/bibliotecas/"]\') && getComputedStyle(document.querySelector(".site-header nav")).display === "none"'));
    assert(await evaluate('document.documentElement.scrollWidth <= innerWidth && document.querySelector("#admin-login button").getBoundingClientRect().bottom <= innerHeight'));
    await send('Page.navigate', { url: base + 'bibliotecas/' });
    await waitFor(() => evaluate('location.pathname === "/capacitacion/" && !!document.querySelector("#enter")'), 'biblioteca protegida');
    await send('Page.navigate', { url: base + 'administracion/' });
    await waitFor(() => evaluate('!!document.querySelector("#admin-login")'), 'inicio de sesión para consultar bibliotecas');
    await evaluate(`(() => {
      const form = document.querySelector('#admin-login');
      form.elements.account.value = 'erick';
      form.elements.password.value = ${JSON.stringify(process.env.ADMIN_ERICK_PASSWORD)};
      form.requestSubmit();
    })()`);
    await waitFor(() => evaluate('document.querySelector("#view-resumen")?.hidden === false'), 'sesión del administrador');
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await send('Page.navigate', { url: base + '#bibliotecas' });
    await waitFor(() => evaluate('location.pathname === "/bibliotecas/" && !!document.querySelector(\'main a[href="/herramientas/"]\')'), 'Herramientas en Bibliotecas de estudio');
    await evaluate('document.querySelector(\'main a[href="/herramientas/"]\').click()');
    await waitFor(() => evaluate('document.querySelectorAll(".manual-card").length === 8'), 'ocho procedimientos en Herramientas');
    await evaluate('document.querySelector(\'a.btn[href="#manual/BAQ-502762"]\').click()');
    await waitFor(() => evaluate('document.querySelectorAll(".study-grid li").length === 5'), 'clases de soldadura en Envase');
    await evaluate('document.querySelector(".study-grid a").click()');
    await waitFor(() => evaluate('document.querySelector(".training-figure img")?.naturalWidth > 0'), 'figura de soldadura');
    await evaluate('document.querySelector("[data-practice-choice=correct]").click()');
    assert.match(await evaluate('document.querySelector(".practice-feedback").textContent'), /^Correcto\./);
    await send('Page.navigate', { url: base + 'herramientas/' });
    await waitFor(() => evaluate('document.querySelectorAll(".manual-card").length === 8'), 'biblioteca de Herramientas');
    await evaluate('document.querySelector(\'a.btn[href="#manual/CMT-501266"]\').click()');
    await waitFor(() => evaluate('document.querySelectorAll(".study-grid li").length === 3'), 'verificaciones de fresadora');
    await evaluate('document.querySelector(".study-grid a").click()');
    await waitFor(() => evaluate('document.querySelector(".training-figure img")?.naturalWidth > 0'), 'figura de fresadora');
    await evaluate('document.querySelector("[data-practice-choice=correct]").click()');
    assert.match(await evaluate('document.querySelector(".practice-feedback").textContent'), /^Correcto\./);
    await send('Page.navigate', { url: base + 'herramientas/' });
    await waitFor(() => evaluate('document.querySelectorAll(".manual-card").length === 8'), 'biblioteca de Herramientas');
    await evaluate('document.querySelector(\'a.btn[href="#manual/BDR-500730"]\').click()');
    await waitFor(() => evaluate('document.querySelectorAll(".study-grid li").length === 3'), 'capítulos de la guía visual de amoladora');
    await evaluate('document.querySelector(".study-grid a").click()');
    await waitFor(() => evaluate('document.querySelector(".training-figure img")?.naturalWidth > 0'), 'figura de la guía visual de amoladora');
    await evaluate('document.querySelector("[data-practice-choice=correct]").click()');
    assert.match(await evaluate('document.querySelector(".practice-feedback").textContent'), /^Correcto\./);
    await send('Page.navigate', { url: base + 'herramientas/' });
    await waitFor(() => evaluate('document.querySelectorAll(".manual-card").length === 8'), 'biblioteca de Herramientas');
    await evaluate('document.querySelector(\'a.btn[href="#manual/BUC-501037"]\').click()');
    await waitFor(() => evaluate('document.querySelectorAll(".study-grid li").length === 10'), 'capítulos del SWI de herramientas eléctricas');
    await evaluate('document.querySelector(".study-grid a").click()');
    await waitFor(() => evaluate('document.querySelector(".training-figure img")?.naturalWidth > 0'), 'figura del SWI de herramientas eléctricas');
    await evaluate('document.querySelector("[data-practice-choice=correct]").click()');
    assert.match(await evaluate('document.querySelector(".practice-feedback").textContent'), /^Correcto\./);
    await send('Page.navigate', { url: base + 'herramientas/taladro/' });
    await waitFor(() => evaluate('document.querySelector(".manual-card")?.textContent.includes("MEX-506191")'), 'procedimiento del taladro');
    await evaluate('document.querySelector(".manual-card .btn").click()');
    await waitFor(() => evaluate('document.querySelectorAll(".study-grid li").length === 5'), 'capítulos del taladro');
    await evaluate('document.querySelector(".study-grid a").click()');
    await waitFor(() => evaluate('document.querySelector(".training-figure img")?.naturalWidth > 0'), 'figura del taladro');
    await evaluate('document.querySelector("[data-practice-choice=correct]").click()');
    assert.match(await evaluate('document.querySelector(".practice-feedback").textContent'), /^Correcto\./);
    assert(await evaluate('!Array.from(document.links).some(link => link.pathname.endsWith(".pdf"))'));
    await send('Page.navigate', { url: base + 'bibliotecas/' });
    await waitFor(() => evaluate('!!document.querySelector(\'main a[href="/lavadora/l1/"]\')'), 'Línea 1 dentro de Lavadora');
    await evaluate('document.querySelector(\'main a[href="/lavadora/l1/"]\').click()');
    await waitFor(() => evaluate('document.querySelector(".manual-card")?.textContent.includes("SWI-1014")'), 'biblioteca de Lavadora L1');
    await evaluate('document.querySelector(".manual-card .btn").click()');
    await waitFor(() => evaluate('document.querySelectorAll(".study-grid li").length === 7'), 'capítulos de Lavadora L1');
    await evaluate('document.querySelector(".study-grid a").click()');
    await waitFor(() => evaluate('document.querySelector(".training-figure img")?.naturalWidth > 0'), 'figura de Lavadora L1');
    await evaluate('document.querySelector("[data-practice-choice=correct]").click()');
    assert.match(await evaluate('document.querySelector(".practice-feedback").textContent'), /^Correcto\./);
    await evaluate('location.hash = "#seguridad/GYE-ENV-SWI-1014"');
    await waitFor(() => evaluate('!!document.querySelector("#course-safety .study-grid")'), 'Seguridad de Lavadora L1');
    assert.equal(await evaluate('document.querySelectorAll("#course-safety .study-grid a").length'), 4);
    await evaluate('document.querySelector("#course-safety .study-grid a").click()');
    await waitFor(() => evaluate('!!document.querySelector("[data-scenario-choice]")'), 'SAM y LOTOTO integrado en Lavadora L1');
    await evaluate('document.querySelector(\'[data-scenario-step]:not([hidden]) [data-scenario-choice="correct"]\').click()');
    assert(await evaluate('document.querySelector("[data-scenario-progress]").textContent === "1 de 2 resueltos"'));
    await send('Page.navigate', { url: base + 'bibliotecas/' });
    await waitFor(() => evaluate('!!document.querySelector(\'main a[href="/pasteurizadora/"]\')'), 'Pasteurizadora en Bibliotecas de estudio');
    await evaluate('document.querySelector(\'main a[href="/pasteurizadora/"]\').click()');
    await waitFor(() => evaluate('document.querySelectorAll(".manual-card").length === 1'), 'biblioteca de Pasteurizadora');
    await captureLibrary('pte-qa-pasteurizadora.png');
    await evaluate('document.querySelector(".manual-card .btn").click()');
    await waitFor(() => evaluate('document.querySelectorAll(".study-grid li").length === 4'), 'capítulos de Pasteurizadora');
    await evaluate('document.querySelector(\'a[href="#seguridad/GYE-ENV-SWI-1013"]\').click()');
    await waitFor(() => evaluate('document.querySelectorAll("#course-safety .study-grid a").length === 6'), 'Seguridad dentro de la inspección');
    assert(await evaluate('document.querySelector(\'#course-safety a[href*="BOY-500581.pdf"]\')?.target === "_blank"'));
    await captureLibrary('pte-qa-seguridad-pasteurizadora.png');
    await evaluate('document.querySelector("#course-safety .study-grid a").click()');
    await waitFor(() => evaluate('document.querySelector(".study-source")?.textContent.includes("Cervecería de Boyacá")'), 'LOTOTO con planta identificada');
    assert(await evaluate('document.querySelector(".study-page-nav a").getAttribute("href") === "#seguridad/GYE-ENV-SWI-1013"'));
    const activeCase = '[data-scenario-step]:not([hidden])';
    await evaluate(`document.querySelector('${activeCase} [data-scenario-choice="incorrect"]').click()`);
    assert(await evaluate(`document.querySelector('${activeCase} [role="status"]').textContent.includes("no identifica")`));
    assert(await evaluate(`document.querySelector('${activeCase} [data-scenario-next]').disabled`));
    for (let i = 0; i < 2; i++) {
      await evaluate(`document.querySelector('${activeCase} [data-scenario-choice="correct"]').click()`);
      await evaluate(`document.querySelector('${activeCase} [data-scenario-next]').click()`);
    }
    assert(await evaluate('document.querySelector("[data-scenario-progress]").textContent === "2 de 2 resueltos"'));
    assert(await evaluate('!Array.from(document.links).some(link => link.pathname.endsWith(".pdf"))'));
    await send('Page.navigate', { url: base + 'bibliotecas/' });
    await waitFor(() => evaluate('Array.from(document.querySelectorAll(".library-directory h2")).some(item => item.textContent === "Lavadora de botellas")'), 'Lavadora en Bibliotecas de estudio');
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
    await evaluate('document.querySelector(".manual-card .btn").click()');
    await waitFor(() => evaluate('!!document.querySelector(".study-grid")'), 'capítulos del procedimiento');
    await evaluate('document.querySelector(".study-grid a").click()');
    await waitFor(() => evaluate('!!document.querySelector("[data-practice-choice=correct]")'), 'capítulo independiente');
    await evaluate('document.querySelector("[data-practice-choice=correct]").click()');
    assert(await evaluate('document.querySelector(".practice-feedback").textContent.startsWith("Correcto.")'));
    await waitFor(() => evaluate('document.querySelector(".training-lesson img")?.naturalWidth > 0'), 'figura de clase');
    await evaluate('document.querySelector("[data-figure]").click()');
    assert(await evaluate('document.querySelector("#training-image").open'));
    await evaluate('document.querySelector("#training-image").close()');
    await send('Page.navigate', { url: base + 'administracion/' });
    await waitFor(() => evaluate('document.querySelector("#view-resumen")?.hidden === false'), 'resumen administrativo');
    assert.equal(await evaluate('document.querySelectorAll(".dashboard-metric").length'), 4);
    assert.equal(await evaluate('document.querySelectorAll(".activity-chart li").length'), 7);
    assert(await evaluate('document.querySelector(".course-compliance .dashboard-empty") !== null'));
    assert(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
    await evaluate('location.hash = "#ensenanzas"');
    await waitFor(() => evaluate('document.querySelector("#view-ensenanzas")?.hidden === false'), 'enseñanzas');
    await captureLibrary('pte-ensenanzas.png');
    await evaluate(`(() => {
      const field = document.getElementById('teaching-search');
      field.value = 'fresadora';
      field.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    assert.equal(await evaluate('document.querySelectorAll(".teaching-card:not([hidden])").length'), 1);
    await evaluate(`(() => {
      const field = document.getElementById('teaching-search');
      field.value = '';
      field.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    assert.equal(await evaluate('document.querySelectorAll(".teaching-card").length'), 10);
    assert(await evaluate('!document.querySelector(".teaching-card details")'));
    assert(await evaluate('document.querySelector(".teaching-card .teaching-actions a").textContent === "Abrir curso"'));
    assert.equal(await evaluate('document.querySelectorAll(".teaching-card .teaching-actions a").length'), 10);
    assert.equal(await evaluate('document.querySelector(".teaching-card").querySelectorAll(".teaching-actions a").length'), 1);
    await evaluate('location.hash = "#preparar"');
    await waitFor(() => evaluate('document.querySelector("#view-preparar")?.hidden === false'), 'asignación desde catálogo');
    await evaluate('document.querySelector("#assign").elements.namedItem("courses").options[0].selected = true');
    await evaluate('document.querySelector("#assign").elements.namedItem("courses").dispatchEvent(new Event("change", { bubbles: true }))');
    assert.equal(await evaluate('document.querySelector("#assign").elements.courses.selectedOptions[0].value'), 'lavadora-l6');
    assert.equal(await evaluate('document.querySelector("#assignment-preview li").textContent.includes("10 PDF · 23 capítulos")'), true);
    await evaluate('document.querySelector("#assign").elements.type.value = "colaborador"');
    await evaluate('document.querySelector("#assign").elements.type.dispatchEvent(new Event("change", { bubbles: true }))');
    assert(await evaluate('!document.getElementById("assignment-shart").hidden && document.querySelector("#assign").elements.shart.required'));
    await evaluate('document.querySelector("#assign").elements.shart.value = "PRUEBA"');
    await evaluate('document.querySelector("#assign").elements.type.value = "contratista"');
    await evaluate('document.querySelector("#assign").elements.type.dispatchEvent(new Event("change", { bubbles: true }))');
    assert(await evaluate('document.getElementById("assignment-shart").hidden && document.querySelector("#assign").elements.shart.disabled && !document.querySelector("#assign").elements.shart.value'));
    await evaluate('location.hash = "#cuentas"');
    await waitFor(() => evaluate('document.querySelector("#view-cuentas")?.hidden === false'), 'administradores');
    assert(await evaluate('document.querySelector("#view-cuentas").textContent.includes("Sin contraseña configurada")'));
    for (const [line, procedures] of [[6, 16], [7, 6]]) {
      await send('Page.navigate', { url: base + 'llenadora/l' + line + '/' });
      await waitFor(() => evaluate('document.querySelectorAll(".manual-card").length === ' + procedures), 'portal Llenadora L' + line);
      await evaluate('document.querySelector(".manual-card a").click()');
      await waitFor(() => evaluate('!!document.querySelector(".study-heading + .panel .study-grid a")'), 'procedimiento de Llenadora L' + line);
      await evaluate('document.querySelector(".study-grid a").click()');
      await waitFor(() => evaluate('!!document.querySelector(".training-figure img")'), 'capítulo de Llenadora L' + line);
      await evaluate('document.querySelector(".training-figure img").scrollIntoView()');
      await waitFor(() => evaluate('document.querySelector(".training-figure img")?.naturalWidth > 0'), 'figura de Llenadora L' + line);
    }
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
      form.elements.courses.options[0].selected = true;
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
    assert(await evaluate('!document.querySelector("#course-safety")'));
    assert(await evaluate('!document.querySelector("#portal-navigation").hidden && !document.querySelector("#portal-library").hidden && !document.querySelector("#participant-controls").hidden && !document.querySelector("#portal-brand").hasAttribute("href")'));
    assert(await evaluate('!document.querySelector("#start-exam")'));
    await evaluate('document.querySelector("#portal-library").click()');
    await waitFor(() => evaluate('document.querySelectorAll(".teaching-card").length === 1'), 'solo el curso asignado');
    await evaluate('document.querySelector(".teaching-card a:first-of-type").click()');
    await waitFor(() => evaluate('!!document.querySelector("#library-cards")'), 'volver al curso asignado');
    await evaluate('document.querySelector("#participant-evaluation").click()');
    await waitFor(() => evaluate('document.querySelector("#course-evaluation")?.textContent.includes("23 capítulos pendientes")'), 'evaluación visible sin avance');
    assert(await evaluate('!document.querySelector("#start-exam")'));
    assert.equal(await evaluate('document.querySelectorAll(".module-card-evaluation a").length'), 0);
    await go('#capitulo/GYE-ENV-SOP-217/1', 'a[href="#seguridad/GYE-ENV-SOP-217"]');
    await waitFor(() => evaluate('document.querySelector("#app [role=status]")?.textContent.includes("Completa la revisión de Seguridad")'), 'una URL directa no omite Seguridad');
    assert(await evaluate('!document.querySelector("[data-study]") && !document.querySelector(".training-figure")'));
    await evaluate('document.querySelector(\'a[href="#seguridad/GYE-ENV-SOP-217"]\').click()');
    await waitFor(() => evaluate('!!document.querySelector("#course-safety") && !document.querySelector(".procedure-panel")'), 'Seguridad dentro del módulo bloqueado');
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await waitFor(() => evaluate('innerWidth === 390'), 'pantalla móvil de Seguridad');
    assert(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
    await capture('pte-seguridad-procedimiento-movil.png');
    for (const document of washer.documents) {
      if (!['GYE-ENV-LOT-209', 'GYE-ENV-SOP-217'].includes(document.code)) {
        await go('#manual/' + document.code, '[data-review-security="' + document.code + '"]');
        await evaluate('document.querySelector("[data-review-security]").requestSubmit()');
        await waitFor(() => evaluate('!!document.querySelector(".procedure-panel") && !document.querySelector("#course-safety")'), 'confirmación de Seguridad por módulo');
      }
      const chapters = washer.lessons.filter(item => item.code === document.code);
      for (const [index, chapter] of chapters.entries()) {
        const selector = '[data-study="' + chapter.id + '"]';
        await go('#capitulo/' + document.code + '/' + (index + 1), selector);
        assert(await evaluate('!Array.from(document.links).some(link => link.href.includes("/capacitacion/documentos/"))'));
        if (chapter.reference && chapter.picture) {
          await evaluate('document.querySelector(".training-figure img").scrollIntoView()');
          await waitFor(() => evaluate('document.querySelector(".training-figure img")?.naturalWidth > 0'), 'foto de la cartilla LOTOTO');
        } else if (chapter.reference) {
          assert(await evaluate('!document.querySelector(".training-figure")'));
        }
        if (chapter.reference) {
          const activeStep = '[data-scenario-step]:not([hidden])';
          await evaluate(`document.querySelector('${activeStep} [data-scenario-choice="incorrect"]').click()`);
          assert(await evaluate(`document.querySelector('${activeStep} [role="status"]').textContent.startsWith("Vuelve a intentarlo.")`));
          assert(await evaluate(`document.querySelector('${activeStep} [data-scenario-next]').disabled`));
          for (let i = 0; i < chapter.activity.scenarios.length; i++) {
            await evaluate(`document.querySelector('${activeStep} [data-scenario-choice="correct"]').click()`);
            assert(await evaluate(`document.querySelector('${activeStep} [role="status"]').textContent.startsWith("Correcto.")`));
            await evaluate(`document.querySelector('${activeStep} [data-scenario-next]').click()`);
          }
          assert(await evaluate(`document.querySelector('${activeStep} h4').textContent === 'Práctica completada'`));
          assert(await evaluate('document.querySelector("[data-scenario-progress]").textContent === "2 de 2 resueltos"'));
        }
        await evaluate('document.querySelector(' + JSON.stringify(selector) + ').requestSubmit()');
        await waitFor(() => evaluate('!document.querySelector(' + JSON.stringify(selector) + ')'), 'avance de capítulo ' + chapter.id);
        if (chapter.id === 28) {
          await evaluate('document.querySelector("[data-continue-study]").requestSubmit()');
          await waitFor(() => evaluate('!!document.querySelector("[data-study=\'7\']")'), 'continuar de Seguridad al primer capítulo del procedimiento');
        }
      }
    }
    await waitFor(() => evaluate('document.querySelector(".procedure-completion h1")?.textContent === "Procedimiento finalizado"'), 'finalización del último procedimiento');
    const completionHash = await evaluate('location.hash');
    await evaluate('Array.from(document.querySelectorAll(".procedure-completion a")).find(link => link.textContent === "Omitir por ahora").click()');
    await waitFor(() => evaluate('!!document.querySelector("#library-cards")'), 'omitir y volver al curso con avance guardado');
    await go(completionHash, '.procedure-completion');
    await evaluate('document.querySelector(\'.procedure-completion a[href^="#evaluacion/"]\').click()');
    await waitFor(() => evaluate('!!document.querySelector("#start-exam")'), 'ir a evaluación desde la finalización');
    await evaluate('document.querySelector("#start-exam").click()');
    await waitFor(() => evaluate('document.querySelectorAll("#exam fieldset").length === 8'), 'evaluación de Lavadora');
    assert.equal(await evaluate('[...document.querySelectorAll(".training-question-category")].filter(node => node.textContent === "Seguridad").length'), 4);
    assert.equal(await evaluate('[...document.querySelectorAll(".training-question-category")].filter(node => node.textContent !== "Seguridad").length'), 4);
    const washerBank = questionsForCourse(washer);
    const expectedAnswers = washerBank.map(question => [question.code, question.prompt, question.options[0]]);
    await evaluate(`(() => {
      const form = document.querySelector('#exam');
      const answers = ${JSON.stringify(expectedAnswers)};
      [...form.querySelectorAll('fieldset')].forEach((question, index) => {
        const code = question.dataset.code;
        const answer = answers.find(([source, prompt]) => source === code && prompt === question.querySelector('legend').textContent.slice(3))?.[2];
        const option = [...question.querySelectorAll('label')].find(label => label.textContent === answer);
        option.querySelector('input').checked = true;
      });
      form.requestSubmit();
    })()`);
    await waitFor(() => evaluate('!!document.querySelector(".score")'), 'nota de Lavadora');
    await send('Page.navigate', { url: base + 'administracion/#evaluaciones' });
    await waitFor(() => evaluate('document.querySelector("#view-evaluaciones")?.hidden === false'), 'evaluaciones centralizadas');
    assert.equal(await evaluate('document.querySelectorAll("#history .evaluation-course").length'), 10);
    assert(await evaluate('!document.querySelector("#history .evaluation-course[open]")'));
    await evaluate('document.querySelector(\'#history [data-course="lavadora-l6"] summary\').click()');
    assert(await evaluate('document.querySelector(\'#history [data-course="lavadora-l6"][open]\')?.textContent.includes("Contratista de prueba")'));
    assert(await evaluate('document.querySelector(\'#history [data-course="pasteurizadora-l1"]\')?.textContent.includes("0 intentos")'));
    await evaluate('document.querySelector(\'#history [data-course="pasteurizadora-l1"] > summary\').click()');
    await evaluate('document.querySelector(\'#history [data-course="pasteurizadora-l1"] .evaluation-bank summary\').click()');
    assert.equal(await evaluate('document.querySelectorAll(\'#history [data-course="pasteurizadora-l1"] .evaluation-bank[open] li\').length'), 30);
    assert(await evaluate('document.querySelector("#history").textContent.includes("Contratista de prueba")'));
    assert(await evaluate('!document.querySelector("#history").textContent.includes("Módulo:")'));
    assert(await evaluate('document.querySelector("#history").textContent.includes("Lavadora de botellas · Validación L6")'));
    assert(await evaluate('document.querySelector("#history").textContent.includes("DEMO-L7")'));
    await evaluate('location.hash = "#resumen"');
    await waitFor(() => evaluate('document.querySelector("#view-resumen")?.hidden === false'), 'indicadores con resultados');
    assert.equal(await evaluate('document.querySelectorAll(".course-compliance li").length'), 1);
    assert(await evaluate('Number(document.querySelector(".status-ring strong").textContent) > 0'));
    assert.equal(await evaluate('document.querySelector(".dashboard-metric-featured dd").textContent'), '100%');
    await evaluate(`(() => {
      const scope = document.getElementById('dashboard-scope');
      scope.value = 'Herramientas';
      scope.dispatchEvent(new Event('change', { bubbles: true }));
    })()`);
    assert.equal(await evaluate('document.querySelector(".dashboard-metric-featured dd").textContent'), '—');
    await evaluate(`(() => {
      const scope = document.getElementById('dashboard-scope');
      scope.value = '';
      scope.dispatchEvent(new Event('change', { bubbles: true }));
    })()`);
    await captureLibrary('pte-cumplimiento.png');
    const actualCount = await evaluate('document.querySelector(".status-ring strong").textContent');
    await evaluate('document.querySelector(\'.admin-top a[href*="vista=ejemplo"]\').click()');
    await waitFor(() => evaluate('!!document.querySelector(".example-banner")'), 'modo de ejemplo');
    assert(await evaluate('Number(document.querySelector(".status-ring strong").textContent) >= 18'));
    assert(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
    await captureLibrary('pte-ejemplo-cumplimiento.png');
    await evaluate('document.querySelector(".example-banner a").click()');
    await waitFor(() => evaluate('document.querySelector("#view-participante")?.hidden === false'), 'vista del estudiante');
    assert(await evaluate('document.querySelector("#view-participante").textContent.includes("Uso seguro de la amoladora")'));
    assert(await evaluate('document.querySelector("#view-participante").textContent.includes("Evaluación del curso completo")'));
    assert(await evaluate('!document.querySelector("#view-participante").textContent.includes("Evaluaciones por módulo")'));
    assert(await evaluate('document.querySelector(".example-score .score")?.textContent.includes("/100")'));
    await captureLibrary('pte-ejemplo-estudiante.png');
    await evaluate('location.hash = "#preparar"');
    await waitFor(() => evaluate('document.querySelector("#view-preparar")?.hidden === false'), 'asignación de ejemplo');
    assert.equal(await evaluate('document.querySelector("#assign").elements.courses.selectedOptions[0].value'), 'herramientas-amoladora');
    await evaluate('document.querySelector("#assign").requestSubmit()');
    await waitFor(() => evaluate('document.querySelector("#code-output")?.textContent.includes("DEMO-1234")'), 'código ilustrativo');
    await evaluate('document.querySelector(\'.admin-top a[href="/administracion/#resumen"]\').click()');
    await waitFor(() => evaluate('!location.search && document.querySelector("#view-resumen")?.hidden === false'), 'volver al tablero real');
    assert.equal(await evaluate('document.querySelector(".status-ring strong").textContent'), actualCount);
    await evaluate('location.hash = "#asignaciones"');
    await waitFor(() => evaluate('document.querySelector("#view-asignaciones")?.hidden === false'), 'acciones de asignación');
    await evaluate('document.querySelector(".assignment-actions summary").click()');
    assert(await evaluate('document.querySelector(".assignment-actions[open] [data-code]").textContent.includes("Generar nuevo código")'));
    await evaluate('document.querySelector(".assignment-actions[open] [data-delete-assignment]").click()');
    assert(await evaluate('document.querySelector("#delete-assignment-dialog").open'));
    await evaluate(`(() => {
      const form = document.getElementById('delete-assignment');
      form.elements.password.value = 'clave-de-prueba-incorrecta';
      form.requestSubmit();
    })()`);
    await waitFor(() => evaluate('document.querySelector("#delete-assignment [role=status]")?.textContent.includes("incorrecta")'), 'confirmación de contraseña');
    assert(await evaluate('document.querySelector("#assignments").textContent.includes("Contratista de prueba")'));
    await evaluate(`(() => {
      const form = document.getElementById('delete-assignment');
      form.elements.password.value = ${JSON.stringify(process.env.ADMIN_ERICK_PASSWORD)};
      form.requestSubmit();
    })()`);
    await waitFor(() => evaluate('document.getElementById("assignment-status").textContent === "Asignación eliminada."'), 'confirmación de eliminación');
    assert(await evaluate('!document.querySelector("#assignments").textContent.includes("Contratista de prueba")'));
    await evaluate('document.getElementById("admin-logout").click()');
    await waitFor(() => evaluate('!!document.querySelector("#admin-login")'), 'cierre de sesión');
    assert(await evaluate('!document.querySelector("#history")'));
    await send('Page.navigate', { url: pathToFileURL(path.join(process.cwd(), 'bibliotecas.html')).href });
    await waitFor(() => evaluate('location.protocol === "file:" && !!document.querySelector(\'a[href^="Llenadora/Llenadora%20L6"]\')'), 'bibliotecas en modo archivo');
    await evaluate('document.querySelector(\'a[href^="Llenadora/Llenadora%20L6"]\').click()');
    await waitFor(() => evaluate('location.protocol === "file:" && document.querySelectorAll(".manual-card").length === 16'), 'apertura local');
    assert.deepEqual(errors, []);
    console.log('Chrome: biblioteca, ' + catalog.length + ' manuales y entradas de evaluación, ' +
      catalog.reduce((total, manual) => total + manual.chapters.length, 0) +
      ' capítulos de L6, 6 manuales de L7, LOTOTO dentro del procedimiento de Pasteurizadora, asignación por código y evaluación de Lavadora, historial general y modo archivo de L6.');
  } finally {
    socket?.close();
    browser.kill();
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
    await fs.rm(temp, { recursive: true, force: true, maxRetries: 3, retryDelay: 200 }).catch(() => {});
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
