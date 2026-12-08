const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { test } = require('node:test');
const catalog = require('./content/catalog');
const l7Root = path.resolve(__dirname, '../Llenadora L7');
const l7Catalog = catalog.forSources(require(path.join(l7Root, 'content/sources.js')));

async function checkSources(catalog, directory) {
  const sourceDirectory = path.join(directory, 'documentos');
  const found = (await fs.readdir(sourceDirectory).catch(error => {
    if (error.code !== 'ENOENT') throw error;
    return [];
  })).filter(name => name.endsWith('.pdf')).sort();
  const manuals = catalog.filter(manual => manual.pdf);
  if (found.length) assert.deepEqual(manuals.map(manual => manual.filename).sort(), found);
  assert.equal(new Set(catalog.map(manual => manual.code)).size, catalog.length);
  const hashes = [];
  for (const manual of catalog) {
    if (manual.pdf && found.length) {
      const bytes = await fs.readFile(path.join(sourceDirectory, manual.filename));
      const hash = createHash('sha256').update(bytes).digest('hex');
      assert.equal(hash, manual.sha256);
      hashes.push(hash);
    }
    assert(manual.questions.length >= 10 && manual.questions.length <= 50);
    assert.equal(new Set(manual.questions.map(question => question.id)).size, manual.questions.length);
    assert.equal(new Set(manual.questions.map(question => question.prompt)).size, manual.questions.length);
    for (const question of manual.questions) {
      assert.equal(question.options.length, 4, manual.code + ' pregunta ' + question.id);
      assert.equal(new Set(question.options).size, 4);
      assert(question.options.every(option => option.length > 0));
      assert(manual.chapters[question.chapter - 1]?.pages.includes(question.page), manual.code + ' pregunta ' + question.id);
    }
    for (const [index, page] of manual.pages.entries()) {
      assert.equal(page.number, index + 1);
      assert(page.topic && manual.chapters.some(chapter => chapter.pages.includes(page.number)));
      for (const file of [...page.figures, ...page.thumbnails || [], ...(found.length ? [page.preview] : [])]) {
        assert((await fs.stat(path.join(directory, file))).size > 0, file);
      }
    }
  }
  assert.equal(hashes.length, new Set(hashes).size, 'No hay PDF idénticos por SHA-256');
}

test('L6 original PDFs, pages, illustrations and question references', () => checkSources(catalog, __dirname));
test('L7 original PDFs, pages, illustrations and question references', async () => {
  await checkSources(l7Catalog, l7Root);
  assert(l7Catalog.every(manual => manual.pdf));
  assert(l7Catalog.every(manual => manual.related.every(code => l7Catalog.some(item => item.code === code))));
});

test('V3 records every attempt, keeps legacy results, and serves original sources', async t => {
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'academia-v3-test-'));
  process.env.DATA_DIR = temp;
  process.env.PRIVATE_DOCUMENTS_DIR = path.join(temp, 'originales');
  process.env.ADMIN_TOKEN = 'prueba-panel-local';
  process.env.ADMIN_ERICK_PASSWORD = 'clave-ficticia-para-documentos';
  const { createServer } = require('./server');
  const server = createServer();
  t.after(async () => {
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
    await fs.rm(temp, { recursive: true, force: true });
  });
  const legacy = { cn: 'DEMO', name: 'Nombre V2', module: 0, score: 80, date: '2026-11-26T14:20:00.000Z', seconds: 60, ids: Array.from({ length: 10 }, (_, id) => id) };
  await fs.writeFile(path.join(temp, 'results.json'), JSON.stringify([legacy]), 'utf8');
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = 'http://127.0.0.1:' + server.address().port;
  const admin = { Authorization: 'Bearer prueba-panel-local' };
  const profile = { cn: ' demo ', name: 'Colaborador de prueba' };
  const code = catalog[0].code;
  const post = (route, input, line = '') => fetch(base + line + '/api/v3/' + route, {
    method: 'POST', headers: { ...admin, 'Content-Type': 'application/json' }, body: JSON.stringify(input)
  });
  assert.equal((await fetch(base + '/api/v3/admin')).status, 401);
  assert.equal((await fetch(base + '/api/results')).status, 401);
  assert.equal((await fetch(base + '/data/results.json')).status, 403);
  const readAdmin = () => fetch(base + '/api/v3/admin', { headers: admin }).then(response => response.json());
  assert.deepEqual((await readAdmin()).legacy, [legacy]);
  const last = () => fetch(base + '/api/v3/last?' + new URLSearchParams({ cn: 'DEMO', code }), { headers: admin }).then(res => res.json());
  assert.deepEqual((await last()).ids, legacy.ids);
  assert.equal((await post('profile', profile)).status, 200);
  for (const _ of [1, 2]) assert.equal((await post('progress', { ...profile, code, chapter: 1 })).status, 200);
  const input = {
    ...profile, code, key: '0123456789abcdef', seconds: 120,
    answers: Array.from({ length: 10 }, (_, index) => ({ id: index + 10, option: index < 7 ? 0 : 1 }))
  };
  const duplicate = { ...input, answers: Array(10).fill({ id: 10, option: 0 }) };
  assert.equal((await post('attempts', duplicate)).status, 400);
  for (const response of await Promise.all([post('attempts', input), post('attempts', input)])) {
    assert.equal(response.status, 200);
    assert.equal((await response.json()).score, 70);
  }
  const other = { ...input, key: '0123456789abcdee', answers: input.answers.map((_, index) => ({ id: index + 20, option: 1 })) };
  assert.equal((await (await post('attempts', other)).json()).score, 0);
  assert.deepEqual((await last()).ids, other.answers.map(answer => answer.id));
  const snapshot = await readAdmin();
  assert.equal(snapshot.progress.length, 1);
  assert.equal(snapshot.people[0].cn, 'DEMO');
  assert.deepEqual(snapshot.attempts.map(attempt => attempt.score), [70, 0]);
  assert.deepEqual(snapshot.legacy, [legacy]);
  assert.deepEqual(JSON.parse(await fs.readFile(path.join(temp, 'learning-v3.json'), 'utf8')).attempts, snapshot.attempts);
  assert.equal((await fetch(base + '/l7/', { redirect: 'manual' })).status, 303);
  assert.equal((await fetch(base + '/l7/api/v3/admin')).status, 401);
  assert.equal((await post('progress', { ...profile, code: 'GYE-ENV-SOP-054', chapter: 1 }, '/l7')).status, 400);
  const l7Baseline = await fetch(base + '/l7/api/v3/last?' + new URLSearchParams({ cn: 'DEMO', code }), { headers: admin }).then(response => response.json());
  assert.deepEqual(l7Baseline.ids, []);
  assert.equal((await post('attempts', { ...input, name: 'Colaborador de L7' }, '/l7')).status, 200);
  const l7Admin = await fetch(base + '/l7/api/v3/admin', { headers: admin }).then(response => response.json());
  assert.deepEqual(l7Admin.legacy, []);
  assert.deepEqual(l7Admin.attempts.map(row => row.name), ['Colaborador de L7']);
  assert.deepEqual((await readAdmin()).attempts, snapshot.attempts);
  assert.deepEqual(JSON.parse(await fs.readFile(path.join(temp, 'l7', 'learning-v3.json'), 'utf8')).attempts, l7Admin.attempts);
  const login = await fetch(base + '/api/administracion/entrar', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ account: 'erick', password: process.env.ADMIN_ERICK_PASSWORD })
  });
  const signedIn = { Cookie: login.headers.get('set-cookie').split(';')[0] };
  assert.match(await fetch(base + '/l7/', { headers: signedIn }).then(response => response.text()), /data-line="L7"/);
  const documents = ['/' + catalog[2].pdf, '/assets/' + catalog[2].pdf, '/l6/' + catalog[2].pdf, '/l7/' + l7Catalog[0].pdf];
  const scans = ['/assets/pagina-1.png', '/assets/jog-1.png', '/l7/' + l7Catalog[0].pages[0].preview];
  for (const [line, files] of [
    ['Llenadora L6', [catalog[2].pdf, ...scans.slice(0, 2)]],
    ['Llenadora L7', [l7Catalog[0].pdf, l7Catalog[0].pages[0].preview]]
  ]) {
    for (const file of files) {
      const privateFile = path.join(process.env.PRIVATE_DOCUMENTS_DIR, 'Llenadora', line, decodeURIComponent(file));
      await fs.mkdir(path.dirname(privateFile), { recursive: true });
      await fs.writeFile(privateFile, 'Archivo ficticio');
    }
  }
  for (const document of documents) {
    assert.equal((await fetch(base + document, { method: 'HEAD' })).status, 401, document);
    assert.equal((await fetch(base + document, { method: 'HEAD', headers: admin })).status, 401, document);
    const original = await fetch(base + document, { method: 'HEAD', headers: signedIn });
    assert.equal(original.headers.get('content-type'), 'application/pdf');
    assert.equal(original.headers.get('cache-control'), 'private, no-store');
  }
  for (const scan of scans) {
    assert.equal((await fetch(base + scan, { method: 'HEAD' })).status, 401, scan);
    assert.equal((await fetch(base + scan, { method: 'HEAD', headers: signedIn })).status, 200, scan);
  }
  for (const prefix of ['/l6/', '/l7/']) {
    assert.equal((await fetch(base + prefix + 'content/sources.js')).status, 401);
    const sources = await fetch(base + prefix + 'content/sources.js', { headers: signedIn }).then(res => res.text());
    assert.doesNotMatch(sources, /"(?:text|preview|links|pdf|filename)":/);
  }
  const artwork = new Set(catalog.flatMap(manual => manual.pages.flatMap(page => [...page.figures, ...page.thumbnails || []])));
  for (const file of artwork) assert.equal((await fetch(base + '/' + file, { method: 'HEAD', headers: signedIn })).status, 200, file);
});
