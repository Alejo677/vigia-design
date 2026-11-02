/* OneWatch — datos de ejemplo del prototipo.
 * Coherentes con los ejemplos y criterios de aceptación de Especificaciones.md.
 * Las formas de los objetos siguen los DTO previstos para la API (ver README). */

window.OW_DATA = {
  user: { name: 'Alejo García', email: 'alejo@acme.com', role: 'admin' },

  /* ---------- ESP-01 / ESP-02 / ESP-03 / ESP-05 ---------- */
  applications: [
    { key: 'chatbot', name: 'Chatbot de atención', contact: 'equipo.chatbot@acme.com', criticality: 'alta', active: true,
      repos: ['acme/chatbot-api', 'acme/chatbot-web', 'acme/shared-llm-utils'], lastSync: '2026-10-03T07:02:00', created: '2026-09-20T09:00:00', createdBy: 'alejo@acme.com', updated: '2026-09-29T10:15:00', updatedBy: 'alejo@acme.com' },
    { key: 'buscador', name: 'Buscador semántico', contact: 'luis@acme.com', criticality: 'media', active: true,
      repos: ['acme/buscador-api', 'acme/shared-llm-utils'], lastSync: '2026-10-03T07:02:00', created: '2026-09-20T09:00:00', createdBy: 'alejo@acme.com', updated: '2026-09-29T10:15:00', updatedBy: 'alejo@acme.com' },
    { key: 'copiloto-ventas', name: 'Copiloto de ventas', contact: null, criticality: 'baja', active: true,
      repos: ['acme/sales-copilot', 'acme/legacy-crm-hooks'], lastSync: '2026-10-03T07:02:00', created: '2026-09-20T09:00:00', createdBy: 'alejo@acme.com', updated: '2026-09-29T10:15:00', updatedBy: 'alejo@acme.com' },
    { key: 'legacy', name: 'Portal legacy', contact: 'marta@acme.com', criticality: 'media', active: false,
      repos: ['acme/legacy-portal'], lastSync: '2026-09-12T07:01:00', created: '2026-09-20T09:00:00', createdBy: 'alejo@acme.com', updated: '2026-10-01T16:40:00', updatedBy: 'ana@acme.com' },
  ],
  repositories: {
    'acme/chatbot-api':      { branch: 'main',    access: 'ok',        sbom: 'ok',              deps: 84,  ai: 4, active: true, lastSync: '2026-10-03T07:03:00' },
    'acme/chatbot-web':      { branch: 'main',    access: 'ok',        sbom: 'ok',              deps: 312, ai: 1, active: true, lastSync: '2026-10-03T07:03:00' },
    'acme/shared-llm-utils': { branch: 'develop', access: 'ok',        sbom: 'ok',              deps: 27,  ai: 3, active: true, lastSync: '2026-10-03T07:03:00' },
    'acme/buscador-api':     { branch: 'main',    access: 'ok',        sbom: 'unavailable',     deps: 0,   ai: 2, active: true, lastSync: '2026-10-03T07:03:00' },
    'acme/sales-copilot':    { branch: 'main',    access: 'ok',        sbom: 'ok',              deps: 141, ai: 2, active: true, lastSync: '2026-10-03T07:03:00' },
    'acme/legacy-crm-hooks': { branch: '—',       access: 'no-access', sbom: '—',               deps: 0,   ai: 0, active: true, lastSync: '2026-10-03T07:03:00' },
    'acme/legacy-portal':    { branch: 'master',  access: 'ok',        sbom: 'ok',              deps: 56,  ai: 0, active: true, lastSync: '2026-09-12T07:01:00' },
  },
  inventoryTotals: { applications: 3, applicationsInactive: 1, repositories: 6, components: 42, pending: 5 },

  /* ---------- ESP-04 / ESP-05 ---------- */
  catalog: [
    { id: 'provider:openai',              type: 'proveedor', name: 'OpenAI',                aliases: ['openai', 'open ai'],                       usage: 3, active: true },
    { id: 'provider:anthropic',           type: 'proveedor', name: 'Anthropic',             aliases: ['anthropic'],                               usage: 2, active: true },
    { id: 'provider:azure-openai',        type: 'proveedor', name: 'Azure OpenAI',          aliases: ['azure openai', 'aoai'],                    usage: 1, active: true },
    { id: 'provider:huggingface',         type: 'proveedor', name: 'Hugging Face',          aliases: ['hf', 'huggingface'],                       usage: 1, active: true },
    { id: 'model:openai/gpt-4o',          type: 'modelo',    name: 'GPT-4o',    provider: 'provider:openai',    family: 'gpt-4o', aliases: ['GPT-4o', 'gpt-4o-2024-08-06', 'OpenAI GPT 4o'], usage: 2, active: true },
    { id: 'model:openai/gpt-4o-mini',     type: 'modelo',    name: 'GPT-4o mini', provider: 'provider:openai',  family: 'gpt-4o', aliases: ['gpt-4o-mini'],               usage: 1, active: true },
    { id: 'model:anthropic/claude-sonnet-4', type: 'modelo', name: 'Claude Sonnet 4', provider: 'provider:anthropic', family: 'claude-sonnet', aliases: ['claude-sonnet-4', 'sonnet-4'], usage: 1, active: true },
    { id: 'model:openai/text-embedding-3-small', type: 'modelo', name: 'text-embedding-3-small', provider: 'provider:openai', family: 'text-embedding-3', aliases: ['text-embedding-3-small'], usage: 1, active: true },
    { id: 'pkg:pypi/langchain',           type: 'librería',  name: 'LangChain',             aliases: ['langchain'],                               usage: 3, active: true, docs: 'https://python.langchain.com' },
    { id: 'pkg:pypi/openai',              type: 'librería',  name: 'openai (Python)',       aliases: ['openai-python'],                           usage: 2, active: true },
    { id: 'pkg:pypi/anthropic',           type: 'librería',  name: 'anthropic (Python)',    aliases: ['anthropic-sdk-python'],                    usage: 1, active: true },
    { id: 'pkg:npm/openai',               type: 'librería',  name: 'openai (npm)',          aliases: ['openai-node'],                             usage: 1, active: true },
    { id: 'pkg:pypi/llama-index',         type: 'librería',  name: 'LlamaIndex',            aliases: ['llama-index', 'llamaindex'],               usage: 1, active: true },
    { id: 'pkg:pypi/transformers',        type: 'librería',  name: 'Transformers',          aliases: ['transformers'],                            usage: 0, active: false },
  ],
  catalogTotals: { libraries: 18, models: 9, providers: 5, unresolved: 5 },

  /* ---------- ESP-09 ---------- */
  alerts: [
    { id: 'A-1042', priority: 'P1', title: 'OpenAI retirará gpt-4o el 22 de octubre de 2026', component: 'model:openai/gpt-4o', event: 'retirada', severity: 'alta', effective: '2026-10-22', apps: ['chatbot'], repos: ['acme/chatbot-api', 'acme/shared-llm-utils'], detected: '2026-10-02T10:14:00', status: 'nueva', flags: [], source: 'openai-blog' },
    { id: 'A-1041', priority: 'P2', title: 'LangChain 0.3: cambios incompatibles en los retrievers', component: 'pkg:pypi/langchain', event: 'cambio incompatible', severity: 'alta', effective: null, apps: ['buscador'], repos: ['acme/shared-llm-utils'], detected: '2026-10-01T18:40:00', status: 'nueva', flags: ['versión sin verificar'], source: 'langchain-releases' },
    { id: 'A-1040', priority: 'P2', title: 'Azure OpenAI: retirement of gpt-4o-mini 2024-07-18 deployments', component: 'model:openai/gpt-4o-mini', event: 'deprecación', severity: 'media', effective: '2027-01-15', apps: ['chatbot'], repos: ['acme/chatbot-api'], detected: '2026-09-30T09:02:00', status: 'notificada', flags: [], source: 'azure-updates' },
    { id: 'A-1039', priority: 'P3', title: 'Anthropic SDK 0.40: nueva firma para tool use', component: 'pkg:pypi/anthropic', event: 'cambio incompatible', severity: 'media', effective: null, apps: ['copiloto-ventas'], repos: ['acme/sales-copilot'], detected: '2026-09-29T13:20:00', status: 'notificada', flags: ['baja confianza'], source: 'pypi-anthropic' },
    { id: 'A-1038', priority: 'P3', title: 'text-embedding-3-small cambia su precio por millón de tokens', component: 'model:openai/text-embedding-3-small', event: 'precio', severity: 'baja', effective: '2026-11-01', apps: ['buscador'], repos: ['acme/buscador-api'], detected: '2026-09-27T08:11:00', status: 'útil', flags: [], source: 'openai-blog' },
    { id: 'A-1037', priority: 'P1', title: 'Vulnerabilidad en openai-node < 4.52 (CVE-2026-1187)', component: 'pkg:npm/openai', event: 'seguridad', severity: 'alta', effective: null, apps: ['chatbot'], repos: ['acme/chatbot-web'], detected: '2026-09-26T16:45:00', status: 'resuelta', flags: [], source: 'openai-blog' },
    { id: 'A-1036', priority: 'P3', title: 'LlamaIndex depreca SimpleDirectoryReader legacy', component: 'pkg:pypi/llama-index', event: 'deprecación', severity: 'baja', effective: null, apps: ['buscador'], repos: ['acme/buscador-api'], detected: '2026-09-24T11:03:00', status: 'ruido', flags: ['versión sin verificar'], source: 'huggingface-blog' },
    { id: 'A-1035', priority: 'P2', title: 'Claude Sonnet 4: fin de soporte de la versión 20250514', component: 'model:anthropic/claude-sonnet-4', event: 'deprecación', severity: 'media', effective: '2027-02-01', apps: ['copiloto-ventas'], repos: ['acme/sales-copilot'], detected: '2026-09-22T09:30:00', status: 'notificada', flags: [], source: 'anthropic-news' },
  ],

  /* ---------- ESP-06 ---------- */
  sources: [
    { code: 'angular-releases', name: 'Angular — Releases', url: 'https://github.com/angular/angular/releases.atom', type: 'github_releases', freq: 24, enabled: true, status: 'ok', include: '', exclude: '^VSCode Extension', pre: false, news: 12, updated: '2026-09-28T11:20:00', updatedBy: 'alejo@acme.com', created: '2026-09-20T09:00:00', createdBy: 'seed' },
    { code: 'anthropic-news', name: 'Anthropic — News', url: 'https://www.anthropic.com/news/rss.xml', type: 'rss_atom', freq: 12, enabled: true, status: 'ok', include: '', exclude: '', pre: false, news: 31, updated: '2026-09-25T10:00:00', updatedBy: 'alejo@acme.com', created: '2026-09-20T09:00:00', createdBy: 'seed' },
    { code: 'azure-updates', name: 'Azure Updates', url: 'https://www.microsoft.com/releasecommunications/api/v2/azure/rss', type: 'rss_atom', freq: 6, enabled: true, status: 'ok', include: '', exclude: '', pre: false, news: 214, updated: '2026-09-26T08:10:00', updatedBy: 'alejo@acme.com', created: '2026-09-20T09:00:00', createdBy: 'seed' },
    { code: 'dotnet-blog', name: '.NET Blog', url: 'https://devblogs.microsoft.com/dotnet/feed/', type: 'rss_atom', freq: 24, enabled: false, status: 'ok', include: '', exclude: '', pre: false, news: 18, updated: '2026-09-27T15:44:00', updatedBy: 'ana@acme.com', created: '2026-09-20T09:00:00', createdBy: 'seed' },
    { code: 'huggingface-blog', name: 'Hugging Face Blog', url: 'https://huggingface.co/blog/feed.xml', type: 'rss_atom', freq: 24, enabled: true, status: 'ok', include: '', exclude: '', pre: false, news: 46, updated: '2026-09-20T09:00:00', updatedBy: 'seed', created: '2026-09-20T09:00:00', createdBy: 'seed' },
    { code: 'langchain-releases', name: 'LangChain — Releases', url: 'https://github.com/langchain-ai/langchain/releases.atom', type: 'github_releases', freq: 24, enabled: true, status: 'ok', include: '', exclude: '', pre: false, news: 22, updated: '2026-09-29T12:00:00', updatedBy: 'alejo@acme.com', created: '2026-09-29T12:00:00', createdBy: 'alejo@acme.com' },
    { code: 'openai-blog', name: 'OpenAI — Blog', url: 'https://openai.com/blog/rss.xml', type: 'rss_atom', freq: 12, enabled: true, status: 'error', include: '', exclude: '', pre: false, news: 57, updated: '2026-10-02T07:12:00', updatedBy: 'alejo@acme.com', created: '2026-09-20T09:00:00', createdBy: 'seed', lastError: 'HTTP 404 Not Found' },
    { code: 'pypi-anthropic', name: 'PyPI — anthropic', url: 'https://pypi.org/rss/project/anthropic/releases.xml', type: 'pypi_releases', freq: 24, enabled: true, status: 'ok', include: '', exclude: '', pre: false, news: 9, updated: '2026-09-20T09:00:00', updatedBy: 'seed', created: '2026-09-20T09:00:00', createdBy: 'seed' },
    { code: 'pypi-langchain', name: 'PyPI — langchain', url: 'https://pypi.org/rss/project/langchain/releases.xml', type: 'pypi_releases', freq: 24, enabled: true, status: 'ok', include: '', exclude: '', pre: false, news: 14, updated: '2026-09-20T09:00:00', updatedBy: 'seed', created: '2026-09-20T09:00:00', createdBy: 'seed' },
    { code: 'pypi-llama-index', name: 'PyPI — llama-index', url: 'https://pypi.org/rss/project/llama-index/releases.xml', type: 'pypi_releases', freq: 24, enabled: true, status: 'pending', include: '', exclude: '', pre: false, news: 0, updated: '2026-09-20T09:00:00', updatedBy: 'seed', created: '2026-09-20T09:00:00', createdBy: 'seed' },
    { code: 'pypi-openai', name: 'PyPI — openai', url: 'https://pypi.org/rss/project/openai/releases.xml', type: 'pypi_releases', freq: 24, enabled: true, status: 'ok', include: '', exclude: '', pre: false, news: 11, updated: '2026-09-20T09:00:00', updatedBy: 'seed', created: '2026-09-20T09:00:00', createdBy: 'seed' },
    { code: 'pypi-transformers', name: 'PyPI — transformers', url: 'https://pypi.org/rss/project/transformers/releases.xml', type: 'pypi_releases', freq: 48, enabled: true, status: 'pending', include: '', exclude: '', pre: false, news: 0, updated: '2026-09-20T09:00:00', updatedBy: 'seed', created: '2026-09-20T09:00:00', createdBy: 'seed' },
    { code: 'test-feed', name: 'Feed de pruebas', url: 'https://example.com/test-feed.xml', type: 'rss_atom', freq: 720, enabled: false, status: 'error', include: '', exclude: '', pre: false, news: 0, updated: '2026-09-30T17:05:00', updatedBy: 'alejo@acme.com', created: '2026-09-30T17:05:00', createdBy: 'alejo@acme.com', lastError: 'robots.txt prohíbe el acceso' },
  ],

  /* ---------- ESP-13 ---------- */
  templates: [
    { category: 'vigilancia', identifier: 'generico', name: 'Clasificación genérica de noticias', version: 1, enabled: true,
      keywords: [], updated: '2026-09-20T09:00:00', updatedBy: 'seed', created: '2026-09-20T09:00:00', createdBy: 'seed',
      template: 'Eres un analista de vigilancia tecnológica.\nClasifica la siguiente noticia de la fuente {{fuente}}.\n\nTítulo: {{titulo}}\nCategorías del feed: {{categorias}}\n\nElige los componentes afectados SOLO de esta lista:\n{{catalogo_ids}}\n\nResponde en JSON con: componentes_afectados, tipo_evento, severidad,\nfecha_efectiva, version_afectada, resumen (máx. 300 caracteres, en español) y confianza.\n\nNoticia:\n{{contenido}}',
      history: [] },
    { category: 'vigilancia', identifier: 'azure-updates', name: 'Azure Updates (prefijos y categorías de estado)', version: 3, enabled: true,
      keywords: ['retirement', 'retire', 'deprecat', 'breaking'], updated: '2026-10-01T12:30:00', updatedBy: 'alejo@acme.com', created: '2026-09-24T10:00:00', createdBy: 'alejo@acme.com',
      template: 'Eres un analista de vigilancia tecnológica especializado en Azure.\nLas entradas de Azure Updates indican su estado con un prefijo en el título\n([In preview], [Launched], Retirement:) y con las categorías {{categorias}}.\nUsa esas pistas para decidir tipo_evento: "Retirement" => retirada.\n\nTítulo: {{titulo}}\nComponentes admitidos: {{catalogo_ids}}\n\nResponde en JSON (componentes_afectados, tipo_evento, severidad, fecha_efectiva,\nversion_afectada, resumen, confianza).\n\n{{contenido}}',
      history: [ { version: 2, updated: '2026-09-28T09:15:00', updatedBy: 'alejo@acme.com' }, { version: 1, updated: '2026-09-24T10:00:00', updatedBy: 'alejo@acme.com' } ] },
    { category: 'vigilancia', identifier: 'pypi-langchain', name: 'Changelog de LangChain en PyPI', version: 1, enabled: false,
      keywords: ['breaking', 'deprecat'], updated: '2026-09-29T16:00:00', updatedBy: 'ana@acme.com', created: '2026-09-29T16:00:00', createdBy: 'ana@acme.com',
      template: 'Clasifica la versión {{titulo}} del paquete langchain.\nComponentes admitidos: {{catalogo_ids}}\n\n{{contenido}}', history: [] },
    { category: 'resumenes', identifier: 'generico', name: 'Resumen ejecutivo (borrador)', version: 2, enabled: true,
      keywords: [], updated: '2026-09-30T08:00:00', updatedBy: 'alejo@acme.com', created: '2026-09-27T08:00:00', createdBy: 'alejo@acme.com',
      template: 'Resume en 3 frases el siguiente texto para un comité técnico:\n\n{{texto}}', history: [ { version: 1, updated: '2026-09-27T08:00:00', updatedBy: 'alejo@acme.com' } ] },
  ],

  /* ---------- ESP-02 (Actividad: compartida por todos los procesos) ---------- */
  processes: {
    'sync-apps':      'Sincronización de aplicaciones',
    'import-sbom':    'Importación SBOM',
    'scan-ai':        'Escaneo de IA',
    'resolve-usages': 'Resolución de usos',
    'ingest-news':    'Ingesta de noticias',
    'classify-news':  'Clasificación LLM',
    'correlate':      'Correlación de alertas',
    'send-digest':    'Envío de digest',
  },
  runs: [
    { id: 'R-9312', process: 'correlate',      origin: 'Programada', start: '2026-10-03T09:05:12', dur: 4,    result: 'ok',      summary: '2 alertas nuevas (1 P1, 1 P2). 0 duplicadas descartadas.' },
    { id: 'R-9311', process: 'classify-news',  origin: 'Programada', start: '2026-10-03T09:02:40', dur: 152,  result: 'warning', summary: '14 noticias: 9 clasificadas por LLM, 3 por regla-adaptador, 1 no relevante, 1 error de clasificación (JSON inválido tras reintento).' },
    { id: 'R-9310', process: 'ingest-news',    origin: 'Programada', start: '2026-10-03T09:00:00', dur: 160,  result: 'warning', summary: '11 fuentes consultadas · 14 noticias nuevas · 3 entradas descartadas por filtros · 1 fuente con error (openai-blog: HTTP 404, 5 fallos consecutivos).' },
    { id: 'R-9309', process: 'resolve-usages', origin: 'Programada', start: '2026-10-03T07:09:30', dur: 6,    result: 'ok',      summary: '412 usos vigentes · 5 pendientes (mistral-large, voyage-3, cohere, …).' },
    { id: 'R-9308', process: 'scan-ai',        origin: 'Programada', start: '2026-10-03T07:05:02', dur: 268,  result: 'ok',      summary: '6 repositorios · 12 hallazgos (8 modelos, 3 proveedores, 1 endpoint).' },
    { id: 'R-9307', process: 'import-sbom',    origin: 'Programada', start: '2026-10-03T07:03:10', dur: 112,  result: 'warning', summary: '6 repositorios · acme/buscador-api: SBOM no disponible (dependency graph deshabilitado) · +1 dependencia nueva en acme/chatbot-api (langchain).' },
    { id: 'R-9306', process: 'sync-apps',      origin: 'CLI',        start: '2026-10-03T07:02:00', dur: 9,    result: 'warning', summary: '7 repositorios comprobados · 6 con acceso · 1 sin acceso (acme/legacy-crm-hooks).' },
    { id: 'R-9305', process: 'ingest-news',    origin: 'Programada', start: '2026-10-03T08:00:00', dur: 98,   result: 'ok',      summary: '4 fuentes consultadas · 2 noticias nuevas · 0 descartadas.' },
    { id: 'R-9304', process: 'sync-apps',      origin: 'Web',        start: '2026-10-02T18:31:00', dur: 8,    result: 'error',   summary: 'Error de autenticación con GitHub (token caducado). No se comprobó ningún repositorio.' },
    { id: 'R-9303', process: 'send-digest',    origin: 'Programada', start: '2026-09-28T08:00:00', dur: 12,   result: 'ok',      summary: '9 alertas notificadas · Slack #onewatch-alertas · 3 emails.' },
  ],
  activityToday: { executed: 9, ok: 4, warnings: 4, errors: 0, avgSeconds: 91 },
};
