const fs = require('node:fs/promises');
const { createReadStream } = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { adminAllowed, createLearningHandler } = require('./learning');
const { createTraining, libraryRoutes, resourcePath } = require('./training');
const { createAdminAuth } = require('./admin-auth');
const catalog = require('./content/catalog');

const root = __dirname;
const l7Root = path.resolve(root, '../Llenadora L7');
const trainingRoot = path.resolve(root, '../../Lavadora');
const dataDirectory = process.env.DATA_DIR || path.join(root, 'data');
const projectRoot = path.resolve(root, '../..');
const publicPages = new Map([
  ['/', 'index.html'],
  ['/index.html', 'index.html'],
  ['/bibliotecas/', 'bibliotecas.html'],
  ['/favicon.ico', 'Llenadora/Llenadora L6/assets/soporte.png']
]);
const privateDocuments = process.env.PRIVATE_DOCUMENTS_DIR ||
  (process.env.NODE_ENV === 'production' ? path.join(dataDirectory, 'originales') : projectRoot);
const adminAuth = createAdminAuth(dataDirectory);
const authorizeAdmin = async request => adminAllowed(request) || Boolean(await adminAuth.current(request));
const recordsPath = path.join(dataDirectory, 'results.json');
const maxBodyBytes = 16 * 1024;
const mimeTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.txt': 'text/plain; charset=utf-8'
};

let writeLock = Promise.resolve();

async function readRecords() {
  try {
    const records = JSON.parse(await fs.readFile(recordsPath, 'utf8'));
    if (!Array.isArray(records)) {
      throw new Error('El archivo de resultados no contiene una lista.');
    }
    return records;
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

async function writeRecords(records) {
  await fs.mkdir(dataDirectory, { recursive: true });
  const temporaryPath = `${recordsPath}.tmp`;
  await fs.writeFile(temporaryPath, JSON.stringify(records, null, 2), 'utf8');
  await fs.rename(temporaryPath, recordsPath);
}

async function saveBestResult(input) {
  let release;
  const previousWrite = writeLock;
  writeLock = new Promise(resolve => {
    release = resolve;
  });
  await previousWrite;

  try {
    const records = await readRecords();
    const index = records.findIndex(record =>
      record.cn === input.cn && record.module === input.module
    );
    const current = index < 0 ? null : records[index];
    const improved = !current || input.score > current.score;
    const record = {
      cn: input.cn,
      name: improved ? input.name : current.name,
      module: input.module,
      score: improved ? input.score : current.score,
      date: improved ? new Date().toISOString() : current.date,
      seconds: improved ? input.seconds : current.seconds,
      ids: input.ids
    };

    if (index < 0) records.push(record);
    else records[index] = record;

    await writeRecords(records);
    return { record, improved };
  } finally {
    release();
  }
}

async function readJsonBody(request) {
  let body = '';
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > maxBodyBytes) {
      const error = new Error('La solicitud es demasiado grande.');
      error.statusCode = 413;
      throw error;
    }
    body += chunk;
  }
  try {
    return JSON.parse(body);
  } catch {
    const error = new Error('El cuerpo debe ser JSON válido.');
    error.statusCode = 400;
    throw error;
  }
}

function validateResult(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return 'Se esperaba un resultado válido.';
  }
  if (typeof input.cn !== 'string' || !input.cn.trim() || input.cn.trim().length > 40) {
    return 'El CN debe tener entre 1 y 40 caracteres.';
  }
  if (typeof input.name !== 'string' || !input.name.trim() || input.name.trim().length > 100) {
    return 'El nombre debe tener entre 1 y 100 caracteres.';
  }
  if (![0, 1].includes(input.module)) {
    return 'El manual indicado no es válido.';
  }
  if (!Number.isInteger(input.score) || input.score < 0 || input.score > 100 || input.score % 10 !== 0) {
    return 'La nota debe ser un múltiplo de 10 entre 0 y 100.';
  }
  if (!Number.isInteger(input.seconds) || input.seconds < 0 || input.seconds > 86400) {
    return 'La duración indicada no es válida.';
  }
  if (!Array.isArray(input.ids) || input.ids.length !== 10 ||
      input.ids.some(id => !Number.isInteger(id) || id < 0 || id >= 30)) {
    return 'Las preguntas del intento no son válidas.';
  }
  return null;
}

function sendJson(response, statusCode, value) {
  response.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  });
  response.end(JSON.stringify(value));
}

async function handleRequest(request, response) {
  const url = new URL(request.url, 'http://localhost');
  if (url.pathname.startsWith('/api/administracion/')) {
    return adminAuth.api(request, response, url.pathname.slice('/api/administracion/'.length), { readJsonBody, sendJson });
  }
  if (url.pathname.startsWith('/api/capacitacion/')) {
    return training.api(request, response, url.pathname.slice('/api/capacitacion/'.length),
      url.searchParams.get('curso') || url.searchParams.get('ruta'));
  }
  if (['/capacitacion', '/administracion', '/l6', '/l7'].includes(url.pathname) ||
      publicPages.has(url.pathname + '/') || libraryRoutes.has(url.pathname + '/')) {
    response.writeHead(308, { Location: url.pathname + '/' + url.search });
    return response.end();
  }
  const publicPage = publicPages.get(url.pathname);
  if (publicPage || url.pathname === '/administracion/' || libraryRoutes.has(url.pathname)) {
    if (!['GET', 'HEAD'].includes(request.method)) {
      response.writeHead(405, { Allow: 'GET, HEAD' });
      return response.end();
    }
    const isAdmin = Boolean(await adminAuth.current(request));
    const hasTrainingSession = await training.hasSession(request);
    const authorized = isAdmin || hasTrainingSession;
    if (hasTrainingSession && !isAdmin && (url.pathname === '/bibliotecas/' || libraryRoutes.get(url.pathname)?.length > 1)) {
      response.writeHead(303, { Location: '/capacitacion/#biblioteca', 'Cache-Control': 'no-store' });
      return response.end();
    }
    if ((url.pathname === '/bibliotecas/' || libraryRoutes.has(url.pathname)) && !authorized) {
      response.writeHead(303, { Location: '/capacitacion/', 'Cache-Control': 'no-store' });
      return response.end();
    }
    const file = publicPage ? path.join(projectRoot, publicPage) : path.join(trainingRoot, 'index.html');
    return serveFile(request, response, file, 'private, no-store');
  }
  if (url.pathname.startsWith('/capacitacion/')) {
    if (!['GET', 'HEAD'].includes(request.method)) {
      response.writeHead(405, { Allow: 'GET, HEAD' });
      return response.end();
    }
    const requested = url.pathname.slice('/capacitacion/'.length);
    const document = /^documentos\/([A-Z0-9]+(?:-[A-Z0-9]+)+)\.pdf$/.exec(requested);
    if (document) return serveFile(request, response,
      await training.documentPath(request, document[1], url.searchParams.get('curso')), 'private, no-store');
    const file = requested || 'index.html';
    const resource = /^recursos\/(?:(?<course>[a-z0-9-]+)\/)?(?<lesson>[1-9]\d*)\.jpg$/.exec(requested);
    if (resource) {
      const course = resource.groups.course ?? 'lavadora-l6';
      const file = resourcePath(course, Number(resource.groups.lesson));
      if (file) {
        if (!await training.mayStudy(request, course, Number(resource.groups.lesson))) {
          return sendJson(response, 403, { error: 'Este recurso aún no está disponible para tu código.' });
        }
        return serveFile(request, response, path.join(projectRoot, file), 'private, no-store');
      }
    }
    if (['index.html', 'portal.js', 'portal.css'].includes(file)) return serveFile(request, response, path.join(trainingRoot, file));
    return sendJson(response, 404, { error: 'Página de capacitación no encontrada.' });
  }
  const isL7 = url.pathname.startsWith('/l7/');
  if (isL7 || url.pathname.startsWith('/l6/')) url.pathname = url.pathname.slice('/l6'.length);

  const legacyLearning = url.pathname.startsWith('/api/v3/');
  const legacyResults = !isL7 && url.pathname === '/api/results';
  if ((legacyLearning || legacyResults) && !await authorizeAdmin(request)) {
    return sendJson(response, 401, { error: 'Inicia sesión en Administración.' });
  }
  if (legacyLearning) {
    return (isL7 ? handleL7Learning : handleLearning).handleLearning(request, response, url);
  }
  if (legacyResults && request.method === 'GET') {
    sendJson(response, 200, await readRecords());
    return;
  }

  if (legacyResults && request.method === 'POST') {
    const input = await readJsonBody(request);
    const validationError = validateResult(input);
    if (validationError) {
      sendJson(response, 400, { error: validationError });
      return;
    }
    const result = await saveBestResult({
      cn: input.cn.trim().toUpperCase(),
      name: input.name.trim(),
      module: input.module,
      score: input.score,
      seconds: input.seconds,
      ids: input.ids
    });
    sendJson(response, 200, result);
    return;
  }

  if (url.pathname.startsWith('/api/')) {
    sendJson(response, 404, { error: 'Ruta de API no encontrada.' });
    return;
  }

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' });
    response.end();
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    response.writeHead(400);
    response.end('Ruta inválida.');
    return;
  }
  if (pathname === '/') pathname = '/index.html';
  if (pathname.startsWith('/assets/documentos/')) pathname = pathname.slice('/assets'.length);

  const requestedPath = path.resolve(root, `.${pathname}`);
  const relativePath = path.relative(root, requestedPath);
  const webPath = relativePath.split(path.sep).join('/');
  const publicFiles = ['index.html', 'styles.css', 'biblioteca.js', 'app.js', 'storage.js', 'admin.js'];
  const isContent = /^content\/(catalog|sources|editorial|legacy|questions|activities)\.js$/.test(webPath);
  const isAsset = webPath.startsWith('assets/') && /\.(png|jpg|jpeg)$/i.test(webPath) &&
    !webPath.split('/').some(part => part.startsWith('.'));
  const isDocument = /^documentos\/[^./][^/]*\.pdf$/i.test(webPath);
  if (!publicFiles.includes(webPath) && !isContent && !isAsset && !isDocument) {
    response.writeHead(403);
    response.end('Acceso denegado.');
    return;
  }
  const filePath = isL7 && (isAsset || isDocument || webPath === 'content/sources.js')
    ? path.join(l7Root, relativePath) : requestedPath;
  const originalPage = isAsset && /(?:\/pagina-[^/]+\.(?:png|jpe?g)$|^assets\/jog-[1-5]\.png$)/i.test(webPath);
  if (isDocument || originalPage) {
    if (!await adminAuth.current(request)) return sendJson(response, 401, { error: 'Inicia sesión en Administración para consultar el documento.' });
    return serveFile(request, response, path.join(privateDocuments, path.relative(projectRoot, filePath)), 'private, no-store');
  }
  const sharedFile = ['styles.css', 'biblioteca.js', 'assets/soporte.png'].includes(webPath);
  if (!sharedFile && !await adminAuth.current(request)) {
    if (webPath === 'index.html') {
      response.writeHead(303, { Location: '/capacitacion/', 'Cache-Control': 'no-store' });
      return response.end();
    }
    return sendJson(response, 401, { error: 'Inicia sesión en Administración para consultar las bibliotecas.' });
  }
  if (webPath === 'content/sources.js') {
    const js = isL7 ? l7StudySources : l6StudySources;
    response.writeHead(200, {
      'Content-Type': mimeTypes['.js'], 'Content-Length': Buffer.byteLength(js),
      'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'private, no-store'
    });
    return response.end(request.method === 'HEAD' ? undefined : js);
  }

  try {
    if (isL7 && webPath === 'index.html') {
      const template = await fs.readFile(filePath, 'utf8');
      const html = template.replace('data-line="L6"', 'data-line="L7"');
      response.writeHead(200, {
        'Content-Type': mimeTypes['.html'], 'Content-Length': Buffer.byteLength(html),
        'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'private, no-store'
      });
      return response.end(request.method === 'HEAD' ? undefined : html);
    }
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return sendJson(response, 404, { error: 'No encontrado.' });
  }
  return serveFile(request, response, filePath, sharedFile ? 'no-cache' : 'private, no-store');
}

async function serveFile(request, response, filePath, cacheControl = 'no-cache') {
  try {
    const stat = await fs.stat(filePath);
    if (!stat.isFile()) {
      response.writeHead(404);
      return response.end('No encontrado.');
    }
    response.writeHead(200, {
      'Content-Type': mimeTypes[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
      'Content-Length': stat.size,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': cacheControl
    });
    if (request.method === 'HEAD') return response.end();
    createReadStream(filePath).on('error', error => response.destroy(error)).pipe(response);
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'EISDIR') {
      response.writeHead(404);
      response.end('No encontrado.');
      return;
    }
    throw error;
  }
}

const handleLearning = createLearningHandler(dataDirectory, { catalog, readJsonBody, sendJson, readLegacy: readRecords, authorizeAdmin });
const l7Sources = require(path.join(l7Root, 'content/sources.js'));
const l7Catalog = catalog.forSources(l7Sources);
function studySources(sources) {
  const data = sources.map(({ code, title, reviewed, validity, pages }) => ({
    code, title, reviewed, validity, pages: pages.map(({ number, figures, thumbnails }) => ({ number, figures, thumbnails }))
  }));
  return 'globalThis.AcademiaSources = ' + JSON.stringify(data) + ';';
}
const l6StudySources = studySources(require('./content/sources'));
const l7StudySources = studySources(l7Sources);
const handleL7Learning = createLearningHandler(path.join(dataDirectory, 'l7'), {
  catalog: l7Catalog, readJsonBody, sendJson, authorizeAdmin
});
const training = createTraining(dataDirectory, {
  readJsonBody, sendJson, authorizeAdmin: request => adminAuth.current(request),
  confirmPassword: adminAuth.confirmPassword,
  privateDocuments,
  libraries: [
    { title: 'Llenadora L6', route: '/l6/', catalog },
    { title: 'Llenadora L7', route: '/l7/', catalog: l7Catalog }
  ].map(({ title, route, catalog: library }) => ({
    title, href: route, trace: route + '#trazabilidad', modules: library.map(manual => ({
      code: manual.code, title: manual.title, chapters: manual.chapters.length, questions: manual.questions.length,
      href: route + '#manual/' + manual.code,
      documents: manual.pdf ? [{ title: 'Abrir PDF original', href: route + manual.pdf }] :
        manual.pages.map(page => ({ title: 'Reproducción · página ' + page.number, href: route + page.preview }))
    }))
  })),
  async readHistory() {
    const groups = await Promise.all([handleLearning.readAdmin(), handleL7Learning.readAdmin()]);
    return groups.flatMap(({ attempts, legacy }, index) =>
      [...attempts, ...legacy].map(item => {
        const manual = item.code
          ? (index === 0 ? catalog : l7Catalog).find(entry => entry.code === item.code)
          : catalog[item.module];
        return {
          courseId: index === 0 ? 'llenadora-l6' : 'llenadora-l7',
          scope: index === 0 ? 'Llenadora L6' : 'Llenadora L7', name: item.name, identifier: item.cn,
          title: manual?.title || item.code || 'Evaluación histórica',
          score: item.score, date: item.date, seconds: item.seconds,
          answers: item.answers?.map(answer => ({
            prompt: manual?.questions.find(question => question.id === answer.id)?.prompt || 'Pregunta ' + (answer.id + 1),
            correct: answer.correct
          })) || []
        };
      }));
  }
});

function createServer() {
  return http.createServer((request, response) => {
    handleRequest(request, response).catch(error => {
      if (!error.statusCode || error.statusCode >= 500) console.error('Error al procesar solicitud:', error);
      if (!response.headersSent) {
        sendJson(response, error.statusCode || 500, {
          error: error.statusCode ? error.message : 'Error interno del servidor.'
        });
      } else {
        response.destroy(error);
      }
    });
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  createServer().listen(port, '0.0.0.0', () => {
    console.log(`Academia disponible en el puerto ${port}.`);
  });
}

module.exports = { createServer };
