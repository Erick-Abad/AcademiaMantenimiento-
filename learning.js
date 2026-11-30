const fs = require('node:fs/promises');
const { timingSafeEqual } = require('node:crypto');
const path = require('node:path');
const catalog = require('./content/catalog');

const manuals = new Map(catalog.map(manual => [manual.code, manual]));
const empty = () => ({ people: [], progress: [], attempts: [] });

function createLearningStore(directory) {
  const target = path.join(directory, 'learning-v3.json');
  let writes = Promise.resolve();
  async function read() {
    try {
      return JSON.parse(await fs.readFile(target, 'utf8'));
    } catch (error) {
      if (error.code === 'ENOENT') return empty();
      throw error;
    }
  }
  function update(mutate) {
    const operation = writes.then(async () => {
      const state = await read();
      const result = mutate(state);
      await fs.mkdir(directory, { recursive: true });
      await fs.writeFile(target + '.tmp', JSON.stringify(state), 'utf8');
      await fs.rename(target + '.tmp', target);
      return result;
    });
    writes = operation.catch(() => {});
    return operation;
  }
  return { read, update };
}

function localRequest(request) {
  return /^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/.test(request.headers.host || '') &&
    ['::1', '127.0.0.1', '::ffff:127.0.0.1'].includes(request.socket.remoteAddress);
}

function adminAllowed(request) {
  const secret = process.env.ADMIN_TOKEN;
  if (!secret) return localRequest(request) && process.env.NODE_ENV !== 'production';
  const expected = Buffer.from('Bearer ' + secret);
  const provided = Buffer.from(request.headers.authorization || '');
  return expected.length === provided.length && timingSafeEqual(expected, provided);
}

function profileFrom(input) {
  if (typeof input?.cn !== 'string' || typeof input?.name !== 'string') return null;
  const cn = input.cn.trim().toUpperCase();
  const name = input.name.trim();
  return cn && cn.length <= 40 && name && name.length <= 100 ? { cn, name } : null;
}

function scoreAttempt(input, manual) {
  if (!Array.isArray(input.answers) || input.answers.length !== 10) return null;
  const seen = new Set();
  const questions = new Map(manual.questions.map(question => [question.id, question]));
  const answers = [];
  for (const answer of input.answers) {
    if (!answer || !questions.has(answer.id) || seen.has(answer.id) ||
        !Number.isInteger(answer.option) || answer.option < 0 || answer.option > 3) return null;
    seen.add(answer.id);
    answers.push({ id: answer.id, correct: answer.option === 0 });
  }
  return { answers, ids: [...seen], score: answers.filter(answer => answer.correct).length * 10 };
}

function saveProfile(state, profile) {
  const index = state.people.findIndex(person => person.cn === profile.cn);
  if (index < 0) state.people.push(profile);
  else state.people[index] = profile;
}

function createLearningHandler(directory, { readJsonBody, sendJson, readLegacy }) {
  const store = createLearningStore(directory);
  return async function handleLearning(request, response, url) {
    const { pathname } = url;
    if (request.method === 'GET' && pathname === '/api/v3/admin') {
      if (!adminAllowed(request)) return sendJson(response, 401, { error: 'Ingresa la clave del panel administrativo.' });
      return sendJson(response, 200, { ...await store.read(), legacy: await readLegacy() });
    }
    if (request.method === 'GET' && pathname === '/api/v3/last') {
      const cn = (url.searchParams.get('cn') || '').trim().toUpperCase();
      const code = url.searchParams.get('code');
      if (!cn || cn.length > 40 || !manuals.has(code)) return sendJson(response, 400, { error: 'Usuario o procedimiento inválido.' });
      const state = await store.read();
      const latest = state.attempts.findLast(attempt => attempt.cn === cn && attempt.code === code);
      const legacyModule = catalog.slice(0, 2).findIndex(manual => manual.code === code);
      const legacy = legacyModule < 0 || latest ? null : (await readLegacy()).find(record => record.cn === cn && record.module === legacyModule);
      return sendJson(response, 200, { ids: latest?.ids ?? legacy?.ids ?? [] });
    }
    if (request.method !== 'POST' || !['/api/v3/profile', '/api/v3/progress', '/api/v3/attempts'].includes(pathname)) {
      return sendJson(response, 404, { error: 'Ruta de aprendizaje no encontrada.' });
    }
    const input = await readJsonBody(request);
    const profile = profileFrom(input);
    if (!profile) return sendJson(response, 400, { error: 'El nombre y el CN son obligatorios.' });
    if (pathname === '/api/v3/profile') {
      await store.update(state => saveProfile(state, profile));
      return sendJson(response, 200, { saved: true });
    }
    const manual = manuals.get(input.code);
    if (!manual) return sendJson(response, 400, { error: 'Procedimiento inválido.' });
    if (pathname === '/api/v3/progress') {
      if (!Number.isInteger(input.chapter) || input.chapter < 1 || input.chapter > manual.chapters.length) {
        return sendJson(response, 400, { error: 'Capítulo inválido.' });
      }
      await store.update(state => {
        saveProfile(state, profile);
        const { cn } = profile;
        const { code, chapter } = input;
        if (!state.progress.some(row => row.cn === cn && row.code === code && row.chapter === chapter)) {
          state.progress.push({ cn, code, chapter, date: new Date().toISOString() });
        }
      });
      return sendJson(response, 200, { saved: true });
    }
    const scored = scoreAttempt(input, manual);
    if (!scored || typeof input.key !== 'string' || !/^[a-f0-9-]{16,64}$/i.test(input.key) ||
        !Number.isInteger(input.seconds) || input.seconds < 0 || input.seconds > 86400) {
      return sendJson(response, 400, { error: 'El intento, sus preguntas o la duración son inválidos.' });
    }
    const record = await store.update(state => {
      const existing = state.attempts.find(attempt => attempt.key === input.key && attempt.cn === profile.cn && attempt.code === input.code);
      if (existing) return existing;
      saveProfile(state, profile);
      const attempt = { ...profile, ...scored, code: input.code, revision: manual.revision, key: input.key, seconds: input.seconds, date: new Date().toISOString() };
      state.attempts.push(attempt);
      return attempt;
    });
    return sendJson(response, 200, record);
  };
}

module.exports = { adminAllowed, createLearningHandler };
