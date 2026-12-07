const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

const temporaryDirectory = path.join(os.tmpdir(), `academia-test-${process.pid}`);
process.env.DATA_DIR = temporaryDirectory;
process.env.ADMIN_TOKEN = 'token-ficticio-api-v2';
const authorization = { Authorization: 'Bearer ' + process.env.ADMIN_TOKEN };
const { createServer } = require('./server');

test('stores the highest score per CN and manual across server restarts', async t => {
  await fs.rm(temporaryDirectory, { recursive: true, force: true });
  const recordsPath = path.join(temporaryDirectory, 'results.json');
  const ids = Array.from({ length: 10 }, (_, index) => index);
  let server = createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  let baseUrl = `http://127.0.0.1:${server.address().port}`;
  t.after(async () => {
    await new Promise(resolve => server.close(resolve));
    await fs.rm(temporaryDirectory, { recursive: true, force: true });
  });

  async function submit(score, name) {
    const response = await fetch(`${baseUrl}/api/results`, {
      method: 'POST',
      headers: { ...authorization, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        cn: ' cn-123 ',
        name,
        module: 0,
        score,
        seconds: 60,
        ids
      })
    });
    assert.equal(response.status, 200);
    return response.json();
  }

  const first = await submit(80, 'Ana');
  assert.equal(first.improved, true);
  const lower = await submit(70, 'Ana Actualizada');
  assert.equal(lower.improved, false);
  assert.equal(lower.record.score, 80);
  assert.deepEqual(lower.record.ids, ids);

  await new Promise(resolve => server.close(resolve));
  server = createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;

  const response = await fetch(`${baseUrl}/api/results`, { headers: authorization });
  assert.equal(response.status, 200);
  const records = await response.json();
  assert.equal(records.length, 1);
  assert.equal(records[0].cn, 'CN-123');
  assert.equal(records[0].score, 80);
  assert.equal(records[0].name, 'Ana');
  assert.equal((await fs.stat(recordsPath)).isFile(), true);
});

test('rejects invalid scores instead of storing them', async t => {
  const server = createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));

  const response = await fetch(`http://127.0.0.1:${server.address().port}/api/results`, {
    method: 'POST',
    headers: { ...authorization, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      cn: 'CN-123',
      name: 'Ana',
      module: 0,
      score: 101,
      seconds: 60,
      ids: Array.from({ length: 10 }, (_, index) => index)
    })
  });
  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /nota/i);
});
