const { statSync } = require('node:fs');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const catalog = require('../content/catalog');
const l7Sources = require('../../Llenadora L7/content/sources');
const lavadoraSources = require('../../../Lavadora/L6/fuentes.json');

const project = path.resolve(__dirname, '../../..');
const files = [];
for (const [line, manuals] of [['L6', catalog], ['L7', catalog.forSources(l7Sources)]]) {
  for (const manual of manuals) {
    if (manual.pdf) files.push(`Llenadora/Llenadora ${line}/documentos/${manual.filename}`);
    for (const page of manual.pages) {
      files.push(`Llenadora/Llenadora ${line}/${page.preview}`);
    }
  }
}
for (const { filename } of Object.values(lavadoraSources)) {
  files.push('Lavadora/L6/documentos/' + filename);
}

const originals = [...new Set(files)];
for (const file of originals) {
  if (!statSync(path.join(project, file), { throwIfNoEntry: false })?.isFile()) {
    throw new Error('Falta el original requerido: ' + file);
  }
}

const archive = 'originales-academia.tar.gz';
const args = ['-czf', archive, '--', ...originals];
const result = spawnSync('tar', args, { cwd: project, stdio: 'inherit' });
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status ?? 1);
console.log(`Paquete privado creado: ${archive} (${originals.length} archivos)`);
