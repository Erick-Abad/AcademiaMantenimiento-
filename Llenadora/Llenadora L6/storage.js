'use strict';

const learning = (() => {
  const isL7 = document.documentElement.dataset.line === 'L7';
  const key = isL7 ? 'academia-v3-l7' : 'academia-v3';
  const oldCodes = ['GYE-ENV-LOT-014', 'GYE-ENV-SOP-076'];
  let status = '';
  let running;
  const fresh = { person: null, people: [], progress: {}, attempts: [], legacy: [], queue: [] };
  let state = fresh;
  try {
    const saved = localStorage.getItem(key);
    if (saved) {
      state = { ...fresh, ...JSON.parse(saved) };
    } else if (!isL7) {
      const old = JSON.parse(localStorage.getItem('academia-piloto-v2') || '{}') || {};
      const progress = Array.isArray(old.modules) ? old.modules : [old.done, []];
      state.progress[''] = Object.fromEntries(oldCodes.map((code, index) => [
        code, (Array.isArray(progress[index]) ? progress[index] : [])
          .filter(chapter => Number.isInteger(chapter) && chapter >= 0 && chapter < 8)
          .map(chapter => chapter + 1)
      ]));
      state.legacy = (Array.isArray(old.history) ? old.history : [])
        .filter(record => record && typeof record.cn === 'string' && Number.isFinite(record.score))
        .map(record => ({ ...record, code: oldCodes[record.module ?? 0], browserLegacy: true }))
        .filter(record => record.code);
    }
  } catch {
    status = 'No se pudo leer el almacenamiento de este navegador.';
  }

  function persist() {
    try {
      localStorage.setItem(key, JSON.stringify(state));
      status = '';
      return true;
    } catch {
      status = 'El navegador rechazó el guardado local.';
      return false;
    }
  }

  async function request(route, options = {}) {
    if (location.protocol === 'file:') throw Error('Modo local sin servidor.');
    const response = await fetch((isL7 ? '/l7' : '') + '/api/v3/' + route, options);
    const data = await response.json();
    if (!response.ok) throw Error(data.error || 'No se pudo conectar con el servidor.');
    return data;
  }

  function flush() {
    if (location.protocol === 'file:') return Promise.resolve(false);
    if (running) return running;
    running = (async () => {
      while (state.queue.length) {
        const { route, data } = state.queue[0];
        try {
          const result = await request(route, {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
          });
          if (route === 'attempts') {
            const index = state.attempts.findIndex(row => row.key === result.key);
            if (index >= 0) state.attempts[index] = result;
          }
          state.queue.shift();
          persist();
        } catch {
          return false;
        }
      }
      return true;
    })().finally(() => { running = null; });
    return running;
  }

  function schedule(route, data) {
    if (location.protocol !== 'file:') state.queue.push({ route, data });
    const local = persist();
    return { local, sync: flush() };
  }

  function guestStudies() {
    return Object.entries(state.progress[''] || {}).flatMap(([code, chapters]) =>
      chapters.map(chapter => ({ code, chapter })));
  }

  function signIn(person, associateGuest) {
    state.person = person;
    state.people = [...state.people.filter(row => row.cn !== person.cn), person];
    if (associateGuest) {
      state.progress[person.cn] ||= {};
      for (const { code, chapter } of guestStudies()) {
        state.progress[person.cn][code] = [...new Set([...completed(code), chapter])];
        if (location.protocol !== 'file:') {
          state.queue.push({ route: 'progress', data: { ...person, code, chapter } });
        }
      }
      delete state.progress[''];
    }
    return schedule('profile', person);
  }

  function completed(code, cn = state.person?.cn || '') {
    return state.progress[cn]?.[code] || [];
  }

  function mark(code, chapter) {
    const cn = state.person?.cn || '';
    state.progress[cn] ||= {};
    state.progress[cn][code] = [...new Set([...completed(code), chapter])];
    if (cn) return schedule('progress', { ...state.person, code, chapter });
    return { local: persist(), sync: Promise.resolve(false) };
  }

  function record(attempt, submission) {
    state.attempts.push(attempt);
    return schedule('attempts', submission);
  }

  async function last(cn, code) {
    const own = [...state.legacy, ...state.attempts].findLast(row => String(row.cn).toUpperCase() === cn && row.code === code);
    if (own && state.queue.some(item => item.data.key === own.key && item.route === 'attempts')) return own.ids || [];
    try {
      const result = await request('last?' + new URLSearchParams({ cn, code }));
      if (result.ids.length) return result.ids;
    } catch {
      // El historial de este navegador permite reintentos sin conexión.
    }
    return own?.ids || [];
  }

  function localAdmin() {
    const progress = Object.entries(state.progress).flatMap(([cn, codes]) =>
      cn ? Object.entries(codes).flatMap(([code, chapters]) => chapters.map(chapter => ({ cn, code, chapter }))) : []);
    return { people: state.people, progress, attempts: state.attempts, legacy: state.legacy };
  }

  window.addEventListener('online', flush);
  flush();
  return { get person() { return state.person; }, get status() { return status; }, completed, guestStudies, signIn, mark, record, last, localAdmin, request };
})();
