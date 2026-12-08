const { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } = require('node:crypto');
const { promisify } = require('node:util');
const { createJsonStore } = require('./learning');

const derive = promisify(scrypt);
const digest = value => createHash('sha256').update(value).digest('hex');
const sessionSeconds = 8 * 60 * 60;
const people = [
  { id: 'erick', name: 'ERICK ABAD MONSERRATE', variable: 'ADMIN_ERICK_PASSWORD' },
  { id: 'nelson', name: 'NELSON DANILO CANDELARIO', variable: 'ADMIN_NELSON_PASSWORD' }
];
const dummySalt = randomBytes(16).toString('hex');

function createAdminAuth(dataDirectory) {
  const store = createJsonStore(dataDirectory, 'administradores.json', () => ({ accounts: {}, sessions: [] }));
  const limits = new Map();
  const environments = new Map();

  function configured(person, state) {
    if (person.variable && process.env[person.variable]) {
      if (!environments.has(person.id)) environments.set(person.id, passwordRecord(process.env[person.variable]));
      return environments.get(person.id);
    }
    return state.accounts[person.id] || null;
  }

  function personForId(id, state) {
    return people.find(person => person.id === id) || state.users?.find(person => person.id === id) || null;
  }

  function lookup(request, state) {
    const token = (request.headers.cookie || '').match(/(?:^|;\s*)pte_admin=([a-f0-9]{64})(?:;|$)/)?.[1];
    if (!token) return null;
    const session = state.sessions.find(item => item.hash === digest(token) && item.expires > Date.now());
    const person = session && personForId(session.person, state);
    if (person?.managed && person.active === false) return null;
    return person && { session, person };
  }

  async function current(request) {
    const active = await currentAccount(request);
    return active ? { id: active.person.id, name: active.person.name } : null;
  }

  async function currentAccount(request) {
    const state = await store.read();
    const entry = lookup(request, state);
    if (!entry) return null;
    const record = await configured(entry.person, state);
    return record?.hash === entry.session.passwordHash ? { person: entry.person, record } : null;
  }

  async function matchesPassword(value, record) {
    const password = typeof value === 'string' && value.length <= 256 ? value : '';
    const candidate = await derive(password, record?.salt || dummySalt, 32);
    return Boolean(record && timingSafeEqual(candidate, Buffer.from(record.hash, 'hex')));
  }

  async function confirmPassword(request, password) {
    const account = await currentAccount(request);
    if (!account) throw Object.assign(new Error('Inicia sesión en Administración.'), { statusCode: 401 });
    if (!track(request)) throw Object.assign(new Error('Demasiados intentos. Inténtalo en unos minutos.'), { statusCode: 429 });
    if (!await matchesPassword(password, account.record)) {
      throw Object.assign(new Error('La contraseña del administrador activo es incorrecta.'), { statusCode: 403 });
    }
    if (!await current(request)) throw Object.assign(new Error('La sesión administrativa ya no está activa.'), { statusCode: 401 });
    limits.delete(request.socket.remoteAddress);
  }

  function cookie(response, token, duration) {
    const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
    response.setHeader('Set-Cookie', 'pte_admin=' + token + '; Path=/; HttpOnly; SameSite=Strict; Max-Age=' + duration + secure);
  }

  async function passwordRecord(password) {
    if (typeof password !== 'string' || password.length < 12 || password.length > 256) {
      throw Error('La contraseña administrativa debe tener entre 12 y 256 caracteres.');
    }
    const salt = randomBytes(16).toString('hex');
    return { salt, hash: (await derive(password, salt, 32)).toString('hex') };
  }

  function track(request) {
    const now = Date.now();
    if (limits.size >= 1024) {
      for (const [key, entry] of limits) {
        if (entry.until <= now) limits.delete(key);
      }
      if (limits.size >= 1024) limits.delete(limits.keys().next().value);
    }
    const key = request.socket.remoteAddress;
    if (!limits.has(key) || limits.get(key).until <= now) limits.set(key, { count: 0, until: now + 10 * 60 * 1000 });
    return limits.get(key).count++ < 12;
  }

  async function api(request, response, route, { sendJson, readJsonBody }) {
    const method = request.method;
    if (route === 'cuentas' && method === 'GET') {
      return sendJson(response, 200, (await accounts()).filter(account => account.active)
        .map(({ id, name }) => ({ id, name })));
    }
    if (route === 'sesion' && method === 'GET') {
      const person = await current(request);
      if (!person) return sendJson(response, 401, { error: 'Inicia sesión en Administración.' });
      return sendJson(response, 200, { person, accounts: await accounts() });
    }
    if (method !== 'POST' || !['entrar', 'salir', 'cuentas/crear', 'cuentas/estado'].includes(route)) {
      return sendJson(response, 404, { error: 'Ruta administrativa no encontrada.' });
    }
    if (!/^application\/json(?:;|$)/i.test(request.headers['content-type'] || '')) {
      return sendJson(response, 415, { error: 'Se requiere una solicitud JSON.' });
    }
    if (route === 'salir') {
      const entry = lookup(request, await store.read());
      if (entry) await store.update(state => { state.sessions = state.sessions.filter(item => item.hash !== entry.session.hash); });
      cookie(response, '', 0);
      return sendJson(response, 200, { ok: true });
    }
    if (route === 'cuentas/crear' || route === 'cuentas/estado') {
      if (!await current(request)) return sendJson(response, 401, { error: 'Inicia sesión en Administración.' });
      const input = await readJsonBody(request);
      if (route === 'cuentas/crear') {
        return sendJson(response, 201, await createAccount(input));
      }
      return sendJson(response, 200, await setAccountActive(request, input));
    }
    if (!track(request)) return sendJson(response, 429, { error: 'Demasiados intentos. Inténtalo en unos minutos.' });
    const input = await readJsonBody(request);
    const state = await store.read();
    const person = personForId(input?.account, state);
    const record = person && person.active !== false && await configured(person, state);
    if (!await matchesPassword(input?.password, record)) {
      return sendJson(response, 401, { error: 'La cuenta o la contraseña son incorrectas.' });
    }
    const token = randomBytes(32).toString('hex');
    await store.update(state => {
      state.sessions = state.sessions.filter(item => item.expires > Date.now());
      state.sessions.push({ person: person.id, hash: digest(token), expires: Date.now() + sessionSeconds * 1000, passwordHash: record.hash });
    });
    limits.delete(request.socket.remoteAddress);
    cookie(response, token, sessionSeconds);
    return sendJson(response, 200, { person: { id: person.id, name: person.name } });
  }

  async function accounts() {
    const state = await store.read();
    return Promise.all([
      ...people.map(async person => ({
        id: person.id, username: person.id, name: person.name, managed: false,
        active: Boolean(await configured(person, state))
      })),
      ...(state.users || []).map(async person => ({
        id: person.id, username: person.username, name: person.name, managed: true,
        active: person.active !== false && Boolean(await configured(person, state))
      }))
    ]);
  }

  async function createAccount(input) {
    const name = typeof input?.name === 'string' ? input.name.trim() : '';
    const username = typeof input?.username === 'string' ? input.username.trim().toLowerCase() : '';
    if (name.length < 2 || name.length > 100 || !/^[a-z0-9._-]{3,30}$/.test(username)) {
      throw Object.assign(new Error('Ingresa un nombre y un usuario válido (3–30 caracteres: letras, números, punto, guion o guion bajo).'), { statusCode: 400 });
    }
    if (typeof input?.password !== 'string' || input.password.length < 12 || input.password.length > 256) {
      throw Object.assign(new Error('La contraseña debe tener entre 12 y 256 caracteres.'), { statusCode: 400 });
    }
    const record = await passwordRecord(input.password);
    const id = randomUUID();
    await store.update(state => {
      state.users ||= [];
      const duplicate = [...people.map(person => person.id), ...state.users.map(person => person.username)]
        .some(value => value.toLowerCase() === username);
      if (duplicate) throw Object.assign(new Error('Ese usuario ya existe.'), { statusCode: 409 });
      state.users.push({ id, username, name, managed: true, active: true });
      state.accounts[id] = record;
    });
    return { id, username, name, active: true, managed: true };
  }

  async function setAccountActive(request, input) {
    if (typeof input?.active !== 'boolean' || typeof input.id !== 'string') {
      throw Object.assign(new Error('Estado de cuenta inválido.'), { statusCode: 400 });
    }
    let updated;
    await store.update(state => {
      const target = state.users?.find(person => person.id === input.id);
      if (!target) throw Object.assign(new Error('Solo se pueden gestionar cuentas creadas desde el panel.'), { statusCode: 404 });
      const currentPerson = lookup(request, state)?.person;
      if (input.active === false && currentPerson?.id === target.id) {
        throw Object.assign(new Error('No puedes desactivar tu propia cuenta.'), { statusCode: 400 });
      }
      if (input.active === false) {
        const otherFixed = people.some(person =>
          person.id !== target.id && Boolean((person.variable && process.env[person.variable]) || state.accounts[person.id])
        );
        const otherManaged = (state.users || []).some(person =>
          person.id !== target.id && person.active !== false && Boolean(state.accounts[person.id])
        );
        if (!otherFixed && !otherManaged) {
          throw Object.assign(new Error('No puedes desactivar la última cuenta administrativa activa.'), { statusCode: 409 });
        }
      }
      target.active = input.active;
      if (!input.active) state.sessions = state.sessions.filter(session => session.person !== target.id);
      updated = { id: target.id, active: target.active };
    });
    return updated;
  }

  async function provision(id, password) {
    if (!people.some(person => person.id === id)) throw Error('Selecciona erick o nelson.');
    const record = await passwordRecord(password);
    await store.update(state => {
      state.accounts[id] = record;
      state.sessions = state.sessions.filter(item => item.person !== id);
    });
  }

  return { api, current, confirmPassword, provision };
}

module.exports = { createAdminAuth };
