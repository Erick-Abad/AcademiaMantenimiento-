(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    const build = factory(require('./editorial'), require('./questions'), require('./legacy'), require('./activities'));
    module.exports = build(require('./sources'));
    Object.defineProperty(module.exports, 'forSources', { value: sources => build(sources, false) });
  } else {
    const build = factory(root.AcademiaEditorial, root.AcademiaBanks, root.AcademiaLegacy, root.AcademiaActivities);
    root.AcademiaCatalog = build(root.AcademiaSources, document.documentElement.dataset.line !== 'L7');
  }
})(globalThis, function (editorial, banks, legacy, activities) {
  const original = code => 'https://ab-inbev.acadia.sysalli.com/browse/' + code + '/es-mx';

  function buildDocument(source) {
    const inherited = legacyManuals.find(manual => manual.code === source.code);
    if (inherited) {
      if (inherited.pages.length !== source.pages.length) throw Error('Revisar trazabilidad de ' + source.code);
      const pages = source.pages.map((page, index) => ({ ...page, topic: inherited.pages[index].topic }));
      const issues = source.code === 'GYE-ENV-LOT-014'
        ? ['El PDF remite a cuatro anexos. Se requiere confirmar el personal autorizado, el árbol de decisión, la ficha LOTOTO y la cartilla SAM específicos de L7.']
        : ['El título identifica las llenadoras A y B de Línea 1. Confirmar con Seguridad el mando, los enclavamientos y el alcance aplicables en L7.'];
      return {
        ...inherited, ...source, pages, issues,
        chapters: pages.map(page => ({ title: page.topic, pages: [page.number] })),
        questions: inherited.questions.map(question => ({ ...question, chapter: question.page }))
      };
    }
    const [revision, lines, machine, category, objective, topics, related, issues] = editorial[source.code];
    const titles = topics.split('|');
    if (titles.length !== source.pages.length) throw Error('Páginas sin tema en ' + source.code);
    const pages = source.pages.map((page, index) => ({ ...page, topic: titles[index] }));
    const questions = banks[source.code].trim().split('\n').map((row, id) => {
      const [page, prompt, ...options] = row.split('|').map(part => part.trim());
      return { id, page: Number(page), chapter: Number(page), prompt, options };
    });
    return {
      ...source, pages, revision, lines, machine, category, objective, related, issues,
      url: original(source.code), questions, activities: activities[source.code],
      chapters: pages.map(page => ({ title: page.topic, pages: [page.number] }))
    };
  }

  const legacySources = [
    {
      code: 'GYE-ENV-LOT-014', title: 'SAM & LOTOTO · Llenadora B', machine: 'Llenadora B',
      revision: '005', reviewed: '19 de noviembre de 2026', validity: '12 de mayo de 2027',
      objective: 'Estudiar requisitos de protección, alcance y anomalías en intervenciones a equipos.',
      related: ['GYE-ENV-SOP-076', 'GYE-ENV-SWI-074', 'GYE-ENV-SWI-852'],
      issues: ['Faltan cuatro anexos: personal autorizado, árbol de decisión, ficha LOTOTO llenadora B y SAM de envasadora. El PDF original no está en la carpeta; se conservan las tres páginas de V2.'],
      bank: legacy.raw, lessons: legacy.lotLessons,
      pageByQuestion: [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,2,2,2,2,2,2,2,3,3,3,1,1,1,3,3],
      chapterByQuestion: [1,1,1,1,2,2,2,3,3,3,3,3,3,3,3,4,4,4,6,5,5,5,7,7,7,3,3,8,8,8],
      chapterPages: [[1],[1],[1,2],[2],[2],[2],[3],[1,2,3]],
      pageTopics: ['Propósito, alcance, DPA y EPP', 'Protección ARC y EPP por tipo de energía o sustancia', 'Anomalías, anexos e historial'],
      figures: [['general'],['energia','quimica'],[]], previewPrefix: 'pagina-'
    },
    {
      code: 'GYE-ENV-SOP-076', title: 'JOG CONTROL · Llenadoras A y B', machine: 'Llenadoras A y B',
      revision: '002', reviewed: '14 de abril de 2026', validity: '14 de abril de 2027',
      objective: 'Reconocer el alcance, los controles y las condiciones de seguridad de JOG.',
      related: ['GYE-ENV-LOT-014'],
      issues: ['El PDF original no está en la carpeta; se conservan las cinco páginas de V2. CIP y COP referencian GYE-ENV-SOP-659. Confirmar la relación documental y el alcance antes de reutilizar esa instrucción.'],
      bank: legacy.jogRaw, lessons: legacy.jogLessons,
      pageByQuestion: [1,1,1,2,1,1,2,2,2,2,3,3,3,3,3,3,4,4,4,4,4,4,4,4,4,4,4,4,1,5],
      chapterByQuestion: [1,1,1,2,2,2,2,2,3,3,4,4,4,4,4,4,5,5,5,5,5,5,6,6,6,6,7,7,8,8],
      chapterPages: [[1],[1,2],[2],[3],[4],[4],[4],[1,2,3,4,5]],
      pageTopics: ['Propósito, alcance y seguridad', 'EPP y señales de riesgo', 'Selectores, puertas y verificaciones', 'Comunicación, doble mando y acceso', 'Histórico documental'],
      figures: [[],['jog-epp','jog-riesgos'],['jog-a','jog-b'],['jog-mando'],[]], previewPrefix: 'jog-'
    }
  ];

  const legacyManuals = legacySources.map(source => ({
    code: source.code, title: source.title, revision: source.revision, reviewed: source.reviewed,
    validity: source.validity, lines: [1], machine: source.machine, category: 'Seguridad',
    objective: source.objective, related: source.related, issues: source.issues, url: original(source.code),
    pages: source.pageTopics.map((topic, index) => ({
      number: index + 1, topic, preview: 'assets/' + source.previewPrefix + (index + 1) + '.png',
      figures: source.figures[index].map(name => 'assets/' + name + '.png')
    })),
    chapters: source.lessons.map(([title, description, html], index) => ({
      title, description, html, pages: source.chapterPages[index]
    })),
    questions: source.bank.map(([prompt, ...options], id) => ({
      id, prompt, options, page: source.pageByQuestion[id], chapter: source.chapterByQuestion[id]
    }))
  }));

  return function buildCatalog(sources, includeLegacy = true) {
    const manuals = sources.map(buildDocument);
    const codes = new Set(manuals.map(manual => manual.code));
    if (includeLegacy) return [...legacyManuals.filter(manual => !codes.has(manual.code)), ...manuals];
    return manuals.map(manual => ({
      ...manual,
      related: manual.related.filter(code => codes.has(code))
    }));
  };
});
