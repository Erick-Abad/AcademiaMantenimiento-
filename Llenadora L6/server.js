const fs = require('node:fs/promises');
const { createReadStream } = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { adminAllowed, createLearningHandler } = require('./learning');
const catalog = require('./content/catalog');

const root = __dirname;
const l7Root = path.resolve(root, '../Llenadora L7');
const dataDirectory = process.env.DATA_DIR || path.join(root, 'data');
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
    'Cache-Control': 'no-store'
  });
  response.end(JSON.stringify(value));
}

async function handleRequest(request, response) {
  const url = new URL(request.url, 'http://localhost');
  if (url.pathname === '/l7') {
    response.writeHead(308, { Location: '/l7/' + url.search });
    return response.end();
  }
  const isL7 = url.pathname.startsWith('/l7/');
  if (isL7) url.pathname = url.pathname.slice('/l7'.length);

  if (url.pathname.startsWith('/api/v3/')) {
    return (isL7 ? handleL7Learning : handleLearning)(request, response, url);
  }
  if (!isL7 && url.pathname === '/api/results' && !adminAllowed(request)) {
    return sendJson(response, 401, { error: 'El historial anterior requiere acceso administrativo.' });
  }
  if (!isL7 && url.pathname === '/api/results' && request.method === 'GET') {
    sendJson(response, 200, await readRecords());
    return;
  }

  if (!isL7 && url.pathname === '/api/results' && request.method === 'POST') {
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
  const publicFiles = ['index.html', 'styles.css', 'app.js', 'storage.js', 'admin.js'];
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

  try {
    if (isL7 && webPath === 'index.html') {
      const template = await fs.readFile(filePath, 'utf8');
      const html = template.replace('data-line="L6"', 'data-line="L7"');
      response.writeHead(200, {
        'Content-Type': mimeTypes['.html'], 'Content-Length': Buffer.byteLength(html),
        'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-cache'
      });
      return response.end(request.method === 'HEAD' ? undefined : html);
    }
    const stat = await fs.stat(filePath);
    if (!stat.isFile()) {
      response.writeHead(404);
      return response.end('No encontrado.');
    }
    response.writeHead(200, {
      'Content-Type': mimeTypes[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
      'Content-Length': stat.size,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-cache'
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

const handleLearning = createLearningHandler(dataDirectory, { catalog, readJsonBody, sendJson, readLegacy: readRecords });
const handleL7Learning = createLearningHandler(path.join(dataDirectory, 'l7'), {
  catalog: catalog.forSources(require(path.join(l7Root, 'content/sources.js'))), readJsonBody, sendJson
});

function createServer() {
  return http.createServer((request, response) => {
    handleRequest(request, response).catch(error => {
      console.error('Error al procesar solicitud:', error);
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
