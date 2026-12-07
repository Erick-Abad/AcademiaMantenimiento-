const path = require('node:path');
const { createAdminAuth } = require('../admin-auth');

async function main() {
  const parts = [];
  for await (const chunk of process.stdin) parts.push(chunk);
  const password = Buffer.concat(parts).toString('utf8').replace(/\r?\n$/, '');
  const directory = process.env.DATA_DIR || path.resolve(__dirname, '../data');
  await createAdminAuth(directory).provision(process.argv[2], password);
  console.log('Cuenta administrativa configurada.');
}

main().catch(error => { console.error(error.message); process.exitCode = 1; });
