/* VigIA — datos de ejemplo del prototipo.
 * Coherentes con los ejemplos y criterios de aceptación de Especificaciones.md.
 * Las formas de los objetos siguen los DTO previstos para la API (ver README). */

window.VIGIA_DATA = {
  user: { name: 'Alejo García', email: 'alejo@acme.com', role: 'admin' },

  /* ---------- ESP-01 / ESP-02 / ESP-03 / ESP-05 ---------- */
  applications: [
    { key: 'chatbot', name: 'VigIA', contact: 'equipo.chatbot@acme.com', criticality: 'alta', active: true, analysisHours: 6, lastAnalysis: '2026-12-08T06:00:00',
      risk: { audience: 'A3', data: 'D3', aggravants: ['escritura'], build: 'fullcode', base: 'N3', level: 'N3', classified: '2026-11-20T10:00:00', classifiedBy: 'alejo@acme.com' },
      models: [
      { name: 'gpt-4o', provider: 'openai', origin: 'manual', updated: '2026-09-29T10:15:00', updatedBy: 'alejo@acme.com' },
      { name: 'text-embedding-3-small', provider: 'openai', origin: 'config.json', evidence: { line: 14, fragment: '"embeddingModel": "text-embedding-3-small",' }, updated: '2026-10-02T12:40:00', updatedBy: 'alejo@acme.com' },
      { name: 'mistral-large', provider: 'mistral', origin: '.env.example', evidence: { line: 6, fragment: 'FALLBACK_MODEL=mistral-large' }, updated: '2026-10-02T12:41:00', updatedBy: 'alejo@acme.com' },
      { component: 'provider:azure-openai', name: 'Azure OpenAI', origin: 'manual', updated: '2026-12-08T10:05:00', updatedBy: 'alejo@acme.com' },
      { component: 'runtime:python', name: 'Python', version: '3.11', origin: 'manual', updated: '2026-12-08T10:06:00', updatedBy: 'alejo@acme.com' },
      { component: 'pkg:pypi/litellm', name: 'LiteLLM', version: '1.52', origin: 'manual', updated: '2026-12-08T10:06:30', updatedBy: 'alejo@acme.com' },
    ],
      repos: ['acme/chatbot-api', 'acme/chatbot-web', 'acme/shared-llm-utils'], lastSync: '2026-10-03T07:02:00', created: '2026-09-20T09:00:00', createdBy: 'alejo@acme.com', updated: '2026-09-29T10:15:00', updatedBy: 'alejo@acme.com' },
    { key: 'buscador', name: 'RAG-Riojanaturepharm', contact: 'luis@acme.com', criticality: 'media', active: true, analysisHours: 24, lastAnalysis: '2026-12-08T02:00:00',
      risk: { audience: 'A3', data: 'D2', aggravants: [], build: 'fullcode', base: 'N2', level: 'N2', classified: '2026-11-18T12:30:00', classifiedBy: 'luis@acme.com' },
      models: [
      { name: 'text-embedding-3-small', provider: 'openai', origin: 'manual', updated: '2026-09-25T09:00:00', updatedBy: 'luis@acme.com' },
    ],
      repos: ['acme/buscador-api', 'acme/shared-llm-utils'], lastSync: '2026-10-03T07:02:00', created: '2026-09-20T09:00:00', createdBy: 'alejo@acme.com', updated: '2026-09-29T10:15:00', updatedBy: 'alejo@acme.com' },
    { key: 'copiloto-ventas', name: 'Kinetia', contact: null, criticality: 'baja', active: true, analysisHours: 12, lastAnalysis: '2026-12-08T06:00:00',
      risk: { audience: 'A3', data: 'D3', aggravants: ['escritura', 'autonomia'], build: 'lowcode', base: 'N3', level: 'N3', classified: '2026-11-21T09:10:00', classifiedBy: 'ana@acme.com' },
      models: [
      { name: 'claude-sonnet-4', provider: 'anthropic', origin: 'README.md', evidence: { line: 31, fragment: 'Usamos `claude-sonnet-4` para generar los resúmenes de oportunidad.' }, updated: '2026-09-30T16:20:00', updatedBy: 'ana@acme.com' },
    ],
      repos: ['acme/sales-copilot', 'acme/legacy-crm-hooks'], lastSync: '2026-10-03T07:02:00', created: '2026-09-22T11:30:00', createdBy: 'alejo@acme.com', updated: '2026-09-29T10:15:00', updatedBy: 'alejo@acme.com' },
    { key: 'legacy', name: 'Portal legacy', contact: 'marta@acme.com', criticality: 'media', active: false, analysisHours: 24, lastAnalysis: '2026-12-08T02:00:00',
      risk: null,
      models: [],
      repos: ['acme/legacy-portal'], lastSync: '2026-09-12T07:01:00', created: '2026-09-20T09:00:00', createdBy: 'alejo@acme.com', updated: '2026-10-01T16:40:00', updatedBy: 'ana@acme.com' },
    /* Aplicaciones low-code: sin repositorios (VigIA · clasificación de riesgo) */
    { key: 'resumen-correos', name: 'eric_one', contact: 'marta@acme.com', criticality: 'baja', active: true, analysisHours: 24, lastAnalysis: '2026-12-08T02:00:00',
      risk: { audience: 'A3', data: 'D3', aggravants: [], build: 'lowcode', base: 'N3', level: 'N3', classified: '2026-11-15T08:20:00', classifiedBy: 'marta@acme.com' },
      models: [{ name: 'gpt-4o-mini', provider: 'openai', origin: 'manual', updated: '2026-11-15T08:20:00', updatedBy: 'marta@acme.com' }],
      repos: [], lastSync: null, created: '2026-11-15T08:00:00', createdBy: 'marta@acme.com', updated: '2026-11-15T08:20:00', updatedBy: 'marta@acme.com' },
    { key: 'informes-preventa', name: 'Licitaciones-Loxam', contact: 'preventa@acme.com', criticality: 'media', active: true, analysisHours: 48, lastAnalysis: '2026-12-08T02:00:00',
      risk: { audience: 'A3', data: 'D2', aggravants: [], build: 'lowcode', base: 'N2', level: 'N2', classified: '2026-11-19T15:45:00', classifiedBy: 'ana@acme.com' },
      models: [{ name: 'claude-sonnet-4', provider: 'anthropic', origin: 'manual', updated: '2026-11-19T15:45:00', updatedBy: 'ana@acme.com' }],
      repos: [], lastSync: null, created: '2026-11-19T15:00:00', createdBy: 'ana@acme.com', updated: '2026-11-19T15:45:00', updatedBy: 'ana@acme.com' },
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
  /* Componentes de IA por repositorio (SBOM + modelos detectados en código), con la versión en uso.
   * La vista de Aplicaciones los colorea por la alerta abierta de mayor prioridad. */
  repoComponents: {
    'acme/chatbot-api':      [['model:openai/gpt-4o', null], ['model:openai/gpt-4o-mini', '2024-07-18'], ['pkg:pypi/openai', '1.51.0'], ['pkg:pypi/langchain', '0.2.16'], ['provider:openai', null]],
    'acme/chatbot-web':      [['pkg:npm/openai', '4.55.0']],
    'acme/shared-llm-utils': [['model:openai/gpt-4o', null], ['pkg:pypi/langchain', '0.2.16'], ['pkg:pypi/openai', '1.51.0']],
    'acme/buscador-api':     [['model:openai/text-embedding-3-small', null], ['pkg:pypi/llama-index', '0.10.68']],
    'acme/sales-copilot':    [['model:anthropic/claude-sonnet-4', '20250514'], ['pkg:pypi/anthropic', '0.39.0']],
    'acme/legacy-crm-hooks': [],
    'acme/legacy-portal':    [],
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
    { id: 'provider:mistral',             type: 'proveedor', name: 'Mistral AI',            aliases: ['mistral', 'mistralai'],                    usage: 1, active: true },
    { id: 'model:mistral/mistral-large',  type: 'modelo',    name: 'Mistral Large', provider: 'provider:mistral', family: 'mistral-large', aliases: ['mistral-large', 'mistral-large-latest'], usage: 1, active: true },
    { id: 'pkg:pypi/litellm',             type: 'librería',  name: 'LiteLLM',               aliases: ['litellm'],                                 usage: 1, active: true },
    { id: 'pkg:npm/@azure/openai',        type: 'librería',  name: '@azure/openai (npm)',   aliases: ['azure-openai-js'],                         usage: 0, active: true },
    /* Runtimes (ESP-30) */
    { id: 'runtime:python',               type: 'runtime',   name: 'Python',                aliases: ['python', 'cpython', 'python3'],            usage: 2, active: true },
    { id: 'runtime:nodejs',               type: 'runtime',   name: 'Node.js',               aliases: ['node', 'nodejs'],                          usage: 1, active: true },
    { id: 'runtime:dotnet',               type: 'runtime',   name: '.NET',                  aliases: ['dotnet', '.net'],                          usage: 0, active: true },
    { id: 'runtime:ollama',               type: 'runtime',   name: 'Ollama',                aliases: ['ollama'],                                  usage: 0, active: true },
    { id: 'runtime:vllm',                 type: 'runtime',   name: 'vLLM',                  aliases: ['vllm'],                                    usage: 0, active: true },
  ],
  catalogTotals: { libraries: 20, models: 10, providers: 6, runtimes: 5, unresolved: 5 },

  /* ---------- ESP-09 ---------- */
  alerts: [
    { id: 'A-1042', priority: 'P1', title: 'OpenAI retirará gpt-4o el 22 de octubre de 2026', component: 'model:openai/gpt-4o', event: 'retirada', severity: 'alta', effective: '2026-10-22', apps: ['chatbot'], repos: ['acme/chatbot-api', 'acme/shared-llm-utils'], detected: '2026-10-02T10:14:00', status: 'nueva', flags: [], source: 'openai-blog' },
    { id: 'A-1041', priority: 'P2', title: 'LangChain 0.3: cambios incompatibles en los retrievers', component: 'pkg:pypi/langchain', event: 'cambio incompatible', severity: 'alta', effective: null, apps: ['buscador'], repos: ['acme/shared-llm-utils'], detected: '2026-10-01T18:40:00', status: 'nueva', flags: ['versión sin verificar'], source: 'langchain-releases' },
    { id: 'A-1043', priority: 'P2', title: 'Retirement: Azure OpenAI gpt-4o-mini (2024-07-18) on 15 January 2027', component: 'model:openai/gpt-4o-mini', event: 'deprecación', severity: 'media', effective: '2027-01-15', apps: ['resumen-correos'], repos: [], detected: '2026-09-30T09:02:00', status: 'nueva', flags: [], source: 'azure-updates' },
    { id: 'A-1040', priority: 'P2', title: 'Retirement: Azure OpenAI gpt-4o-mini (2024-07-18) on 15 January 2027', component: 'model:openai/gpt-4o-mini', event: 'deprecación', severity: 'media', effective: '2027-01-15', apps: ['chatbot'], repos: ['acme/chatbot-api'], detected: '2026-09-30T09:02:00', status: 'notificada', flags: [], source: 'azure-updates' },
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
    { category: 'anonimizacion-configuracion', identifier: 'generico', name: 'Anonimización de archivo de configuración', version: 1, enabled: true,
      keywords: [], updated: '2026-10-02T09:00:00', updatedBy: 'seed', created: '2026-10-02T09:00:00', createdBy: 'seed',
      template: 'Sustituye por xxxx todos los valores sensibles del archivo {{nombre_archivo}}: claves de API, tokens, contraseñas,\ncadenas de conexión, secretos y credenciales. No cambies nada más (ni nombres de variables, ni modelos, ni formato).\n\nResponde en JSON con: contenido_anonimizado y sustituciones (número).\n\n{{contenido}}',
      history: [] },
    { category: 'deteccion-modelos', identifier: 'generico', name: 'Detectar modelos', version: 1, enabled: true,
      keywords: [], updated: '2026-10-02T09:00:00', updatedBy: 'seed', created: '2026-10-02T09:00:00', createdBy: 'seed',
      template: 'Detecta los modelos de IA (LLM, embeddings, visión…) que se usan en este archivo de configuración ya anonimizado.\nIgnora librerías y SDK. Para cada modelo devuelve: modelo, proveedor (si se identifica), línea y fragmento (máx. 200 caracteres).\n\nResponde en JSON con la lista modelos.\n\nArchivo: {{nombre_archivo}}\n{{contenido}}',
      history: [] },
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

  /* ---------- BUG-03: muestras para "Probar prompt" en el detalle de la fuente ----------
   * Noticias reales de la fuente (las más recientes) y lo que devolvería el LLM con el prompt resuelto.
   * r = resultado validado (ESP-08) · nr = no relevante · err = error de clasificación. */
  newsSamples: {
    'openai-blog': [
      { title: 'OpenAI retirará gpt-4o el 22 de octubre de 2026', date: '2026-10-01', r: { comps: [['model:openai/gpt-4o', null]], event: 'retirada', severity: 'alta', effective: '2026-10-22', summary: 'OpenAI anuncia la retirada de gpt-4o el 22 de octubre de 2026 en favor de gpt-5.', confidence: 0.94 } },
      { title: 'Vulnerabilidad en openai-node < 4.52 (CVE-2026-1187)', date: '2026-09-26', r: { comps: [['pkg:npm/openai', '<4.52']], event: 'seguridad', severity: 'alta', effective: null, summary: 'Corregida una vulnerabilidad de request smuggling en openai-node; se recomienda actualizar a 4.52 o superior.', confidence: 0.91 } },
      { title: 'text-embedding-3-small: new pricing from November 1', date: '2026-09-25', r: { comps: [['model:openai/text-embedding-3-small', null]], event: 'precio', severity: 'baja', effective: '2026-11-01', summary: 'Cambia el precio por millón de tokens de text-embedding-3-small a partir del 1 de noviembre.', confidence: 0.88 } },
      { title: 'Deprecating gpt-4o-mini snapshot 2024-07-18', date: '2026-09-22', short: true, r: { comps: [['model:openai/gpt-4o-mini', '2024-07-18']], event: 'deprecación', severity: 'media', effective: '2027-01-15', summary: 'La instantánea 2024-07-18 de gpt-4o-mini queda obsoleta y dejará de servirse el 15 de enero de 2027.', confidence: 0.86 } },
      { title: 'Introducing GPT-4.1 in the API', date: '2026-09-18', nr: 'Ningún componente del catálogo: gpt-4.1 no está en el catálogo.' },
      { title: 'Changes to the Assistants API tool calling', date: '2026-09-15', r: { comps: [['pkg:pypi/openai', '>=1.40']], event: 'cambio incompatible', severity: 'media', effective: '2026-12-01', summary: 'La API de Assistants cambia el formato de las llamadas a herramientas; afecta a los SDK desde la 1.40.', confidence: 0.42 } },
      { title: 'openai-python 1.52.0 released', date: '2026-09-12', r: { comps: [['pkg:pypi/openai', '1.52.0']], event: 'nueva versión', severity: 'informativa', effective: null, summary: 'Nueva versión 1.52.0 del SDK de Python con mejoras menores y correcciones.', confidence: 0.95 } },
      { title: 'Batch API now 50% cheaper', date: '2026-09-10', err: 'JSON inválido tras un reintento: "severidad" con valor "baja-media" no admitido.' },
      { title: 'DevDay 2026: lo que tienes que saber', date: '2026-09-08', nr: 'La noticia no menciona componentes del catálogo.' },
      { title: 'Structured Outputs, ahora disponibles de forma general', date: '2026-09-04', r: { comps: [['model:openai/gpt-4o', null], ['model:openai/gpt-4o-mini', null]], event: 'otro', severity: 'informativa', effective: null, summary: 'Structured Outputs pasa a disponibilidad general para gpt-4o y gpt-4o-mini.', confidence: 0.77 } },
      { title: 'Realtime API: nuevas voces', date: '2026-09-01', short: true, nr: 'La noticia no menciona componentes del catálogo.' },
      { title: 'Moderation model update', date: '2026-08-28', nr: 'La noticia no menciona componentes del catálogo.' },
    ],
    'azure-updates': [
      { title: 'Retirement: Azure OpenAI gpt-4o-mini (2024-07-18) on 15 January 2027', date: '2026-09-30', r: { comps: [['model:openai/gpt-4o-mini', '2024-07-18']], event: 'retirada', severity: 'media', effective: '2027-01-15', summary: 'Azure OpenAI retirará los despliegues de gpt-4o-mini 2024-07-18 el 15 de enero de 2027.', confidence: 0.93 } },
      { title: '[Launched] Azure OpenAI: gpt-4.1 in Sweden Central', date: '2026-09-27', nr: 'Ningún componente del catálogo: gpt-4.1 no está en el catálogo.' },
      { title: '[In preview] Azure AI Search: integrated vectorization', date: '2026-09-24', nr: 'La noticia no menciona componentes del catálogo.' },
      { title: 'Retirement: text-embedding-ada-002 on Azure OpenAI', date: '2026-09-20', nr: 'Ningún componente del catálogo: text-embedding-ada-002 no está en el catálogo.' },
      { title: '[Launched] Provisioned throughput for gpt-4o', date: '2026-09-16', r: { comps: [['model:openai/gpt-4o', null], ['provider:azure-openai', null]], event: 'otro', severity: 'informativa', effective: null, summary: 'Azure OpenAI ofrece capacidad aprovisionada para gpt-4o.', confidence: 0.81 } },
      { title: 'Azure OpenAI: API version 2024-02-01 retiring', date: '2026-09-11', short: true, r: { comps: [['provider:azure-openai', '2024-02-01']], event: 'deprecación', severity: 'media', effective: '2026-12-31', summary: 'La versión de API 2024-02-01 de Azure OpenAI se retira el 31 de diciembre de 2026.', confidence: 0.84 } },
    ],
  },

  /* ---------- Líderes de práctica ---------- */
  users: [
    { name: 'Alejo García', email: 'alejo@acme.com' }, { name: 'Ana Ruiz', email: 'ana@acme.com' }, { name: 'Luis Pérez', email: 'luis@acme.com' },
    { name: 'Marta Gil', email: 'marta@acme.com' }, { name: 'Jorge Sanz', email: 'jorge@acme.com' }, { name: 'Elena Mora', email: 'elena@acme.com' },
  ],
  practiceLeads: [
    { code: 'ia-generativa', name: 'IA generativa', leader: 'alejo@acme.com', source: 'openai-blog', threshold: 75, channels: ['email'], enabled: true,
      summaryPrompt: 'Resume en 3 frases, en español y para un público técnico, la noticia {{titulo}} de {{fuente}}. Indica qué cambia, a quién afecta y desde cuándo.\n\n{{contenido}}',
      interestPrompt: 'Interesa a la práctica de IA generativa: nuevos modelos o retiradas de OpenAI, cambios de precio, cambios en la API de Assistants o Responses y novedades de agentes. No interesan casos de uso comerciales ni eventos.\n\nNoticia: {{titulo}}\n{{contenido}}\n\nDevuelve la certeza (0-100) de que la noticia cumple el interés.',
      subscribers: [{ email: 'luis@acme.com', since: '2026-11-10T09:00:00' }, { email: 'elena@acme.com', since: '2026-11-12T11:30:00' }, { email: 'jorge@acme.com', since: '2026-11-20T16:05:00' }],
      sent: [
        { id: 'N-0312', newsDate: '2026-11-25T08:10:00', url: 'https://openai.com/blog/gpt-4o-retirement', motivo: 'Anuncia la retirada de un modelo de OpenAI (gpt-4o) con fecha concreta: encaja con «nuevos modelos o retiradas de OpenAI».', date: '2026-11-25T09:04:00', title: 'OpenAI retirará gpt-4o el 22 de octubre de 2026', certainty: 96, summary: 'OpenAI retira gpt-4o el 22/10/2026 y recomienda migrar a gpt-5. Afecta a todas las integraciones que lo usan por API.' },
        { id: 'N-0298', newsDate: '2026-11-21T07:40:00', url: 'https://openai.com/blog/assistants-tool-calling', motivo: 'Describe un cambio en la API de Assistants, uno de los temas de interés de la práctica.', date: '2026-11-21T09:03:00', title: 'Changes to the Assistants API tool calling', certainty: 82, summary: 'La API de Assistants cambia el formato de las llamadas a herramientas a partir del 01/12/2026; afecta a los SDK desde la 1.40.' },
        { id: 'N-0281', newsDate: '2026-11-18T06:55:00', url: 'https://openai.com/blog/embeddings-pricing', motivo: 'Cambio de precio de un modelo de OpenAI; interesa, aunque es de impacto bajo.', date: '2026-11-18T09:02:00', title: 'text-embedding-3-small: new pricing from November 1', certainty: 77, summary: 'Nuevo precio por millón de tokens para text-embedding-3-small desde el 01/11/2026.' },
      ],
      discarded: 14, created: '2026-11-08T10:00:00', createdBy: 'alejo@acme.com', updated: '2026-11-20T16:05:00', updatedBy: 'alejo@acme.com' },
    { code: 'finops-cloud', name: 'FinOps cloud', leader: 'ana@acme.com', source: 'azure-updates', threshold: 80, channels: ['email'], enabled: true,
      summaryPrompt: 'Resume en 2 frases el impacto económico de {{titulo}}.\n\n{{contenido}}',
      interestPrompt: 'Interesan cambios de precio, retiradas de SKU y nuevas opciones de capacidad reservada o aprovisionada en Azure.\n\n{{titulo}}\n{{contenido}}\n\nDevuelve la certeza (0-100).',
      subscribers: [{ email: 'alejo@acme.com', since: '2026-11-14T10:00:00' }, { email: 'marta@acme.com', since: '2026-11-14T10:02:00' }],
      sent: [{ id: 'N-0305', newsDate: '2026-11-24T07:30:00', url: 'https://azure.microsoft.com/updates/provisioned-gpt-4o', motivo: 'Nueva opción de capacidad aprovisionada en Azure con impacto en el coste.', date: '2026-11-24T09:05:00', title: '[Launched] Provisioned throughput for gpt-4o', certainty: 88, summary: 'Azure OpenAI ofrece capacidad aprovisionada para gpt-4o, con precio por PTU mensual.' }],
      discarded: 37, created: '2026-11-13T09:00:00', createdBy: 'ana@acme.com', updated: '2026-11-14T10:02:00', updatedBy: 'ana@acme.com' },
    { code: 'seguridad-ia', name: 'Seguridad de IA', leader: 'jorge@acme.com', source: 'anthropic-news', threshold: 70, channels: ['email'], enabled: false,
      summaryPrompt: 'Resume la noticia {{titulo}} en 3 frases destacando riesgos de seguridad.\n\n{{contenido}}',
      interestPrompt: 'Interesan vulnerabilidades, guardarraíles, prompt injection y políticas de uso.\n\n{{titulo}}\n{{contenido}}\n\nDevuelve la certeza (0-100).',
      subscribers: [], sent: [], discarded: 0, created: '2026-11-22T12:00:00', createdBy: 'jorge@acme.com', updated: '2026-11-22T12:00:00', updatedBy: 'jorge@acme.com' },
  ],

  /* ---------- ESP-02 (Actividad: compartida por todos los procesos) ---------- */
  processes: {
    'sync-apps':      'Sincronización de aplicaciones',
    'import-sbom':    'Importación SBOM',
    'resolve-usages': 'Resolución de usos',
    'ingest-news':    'Ingesta de noticias',
    'classify-news':  'Clasificación LLM',
    'correlate':      'Correlación de alertas',
    'send-digest':    'Envío de digest',
    'notify-leads':   'Notificación de líderes de práctica',
  },
  runs: [
    { id: 'R-9313', process: 'notify-leads',   origin: 'Programada', start: '2026-10-03T09:03:10', dur: 38,   result: 'warning', summary: '14 noticias evaluadas · 3 notificadas · 10 por debajo del umbral · 1 error' },
    { id: 'R-9312', process: 'correlate',      origin: 'Programada', start: '2026-10-03T09:05:12', dur: 4,    result: 'ok',      summary: '2 alertas nuevas (1 P1, 1 P2). 0 duplicadas descartadas.' },
    { id: 'R-9311', process: 'classify-news',  origin: 'Programada', start: '2026-10-03T09:02:40', dur: 152,  result: 'warning', summary: '14 noticias: 9 clasificadas por LLM, 3 por regla-adaptador, 1 no relevante, 1 error de clasificación (JSON inválido tras reintento).' },
    { id: 'R-9310', process: 'ingest-news',    origin: 'Programada', start: '2026-10-03T09:00:00', dur: 160,  result: 'warning', summary: '11 fuentes consultadas · 14 noticias nuevas · 3 entradas descartadas por filtros · 1 fuente con error (openai-blog: HTTP 404, 5 fallos consecutivos).' },
    { id: 'R-9309', process: 'resolve-usages', origin: 'Programada', start: '2026-10-03T07:09:30', dur: 6,    result: 'ok',      summary: '412 usos vigentes (SBOM y modelos de IA registrados) · 5 pendientes (mistral-large, voyage-3, cohere, …).' },
    { id: 'R-9307', process: 'import-sbom',    origin: 'Programada', start: '2026-10-03T07:03:10', dur: 112,  result: 'warning', summary: '6 repositorios · acme/buscador-api: SBOM no disponible (dependency graph deshabilitado) · +1 dependencia nueva en acme/chatbot-api (langchain).' },
    { id: 'R-9306', process: 'sync-apps',      origin: 'CLI',        start: '2026-10-03T07:02:00', dur: 9,    result: 'warning', summary: '7 repositorios comprobados · 6 con acceso · 1 sin acceso (acme/legacy-crm-hooks).' },
    { id: 'R-9305', process: 'ingest-news',    origin: 'Programada', start: '2026-10-03T08:00:00', dur: 98,   result: 'ok',      summary: '4 fuentes consultadas · 2 noticias nuevas · 0 descartadas.' },
    { id: 'R-9304', process: 'sync-apps',      origin: 'Web',        start: '2026-10-02T18:31:00', dur: 8,    result: 'error',   summary: 'Error de autenticación con GitHub (token caducado). No se comprobó ningún repositorio.' },
    { id: 'R-9303', process: 'send-digest',    origin: 'Programada', start: '2026-09-28T08:00:00', dur: 12,   result: 'ok',      summary: '9 alertas notificadas · Slack #vigia-alertas · 3 emails.' },
  ],
  activityToday: { executed: 9, ok: 4, warnings: 4, errors: 0, avgSeconds: 91 },
};
