# VigIA — Diseño de la aplicación web

Diseño de referencia del front Angular de **VigIA** (antes OneWatch; el repositorio sigue en `~/OneWatch/front`) para el MVP descrito en `Especificaciones.md`.

**Diseño principal: [VigIA — Diseño MVP en Claude Design](https://claude.ai/artifact/HM5mQWAyMTAnMxm21gWiM6)**. Es un lienzo con una mesa de trabajo por pantalla (más componentes y diálogos), navegable en modo Play. Es la referencia visual que enlazan las especificaciones; los cambios de diseño se hacen allí. Es privado hasta que se comparte desde su menú Compartir.

Los identificadores del diseño usan el nombre del producto (ESP-20): tokens `--vigia-*`, componentes `vigia-*` y, en el prototipo, el espacio de nombres `VigIA` y los datos `VIGIA_DATA`.

Esta carpeta es el complemento técnico: tokens de diseño, tema de Angular Material, mapa de rutas y componentes, y un prototipo HTML con las mismas pantallas.

| Mesa de trabajo en Claude Design | Ruta Angular |
| --- | --- |
| Componentes y estados | — |
| Bienvenida · Sin acceso | `/bienvenida` · `/sin-acceso` |
| Resumen | `/resumen` |
| Aplicaciones — listado · detalle · Clasificación de riesgo · Matriz de riesgo | `/aplicaciones` · `/aplicaciones/:key` · `/aplicaciones/:key/clasificacion` · `/aplicaciones/matriz` |
| Aplicaciones — alta y edición · repositorio y diálogos (Inventario fusionado, ESP-28) | `/aplicaciones/nueva` · `/aplicaciones/:key/editar` (`/inventario…` redirige) |
| Catálogo | `/catalogo` |
| Alertas | `/alertas` |
| Fuentes — listado · alta y edición · detalle · diálogos | `/maestros/fuentes…` |
| Plantillas — listado · alta · edición · detalle · diálogos | `/maestros/plantillas…` |
| Líderes de práctica — listado · alta y edición · detalle (líder) · detalle (suscriptor) | `/maestros/lideres…` |
| Actividad | `/sistema/actividad` |
| Digest por email · Slack | fuera de la app |

## Contenido

```
design/
├── README.md                  ← este documento: pantallas, rutas y componentes
├── tokens/
│   ├── tokens.css             ← fuente única de colores, tipografía, espaciado (claro + oscuro)
│   ├── _tokens.scss           ← alias SCSS para los .scss de los componentes
│   └── material-theme.scss    ← tema M3 de Angular Material 19+ con los mismos valores
└── prototype/
    ├── index.html             ← abrir con doble clic (no necesita servidor)
    ├── app.js                 ← router por hash + vistas
    ├── data.js                ← datos de ejemplo coherentes con los criterios de aceptación
    └── prototype.css          ← estilos; cada bloque indica su equivalente en Material
```

**Cómo verlo:** abre `design/prototype/index.html` en el navegador. Cada pantalla tiene su propia ruta (`index.html#/maestros/fuentes/nueva`), que coincide con la ruta Angular prevista, así que se puede enlazar directamente desde las especificaciones o desde Jira. La ruta `#/_mapa` lista todas las pantallas. El botón de la luna alterna claro/oscuro; por defecto sigue al sistema.

## Principios

- **Herramienta interna, densa y sobria.** Tablas a 44 px por fila (densidad −1 de Material), una sola acción primaria por pantalla, color reservado para estados.
- **El estado siempre es una etiqueta de color con texto**, nunca solo color: gris = pendiente, verde = correcto/operativa, rojo = error, ámbar = aviso. Prioridades P1 rojo, P2 naranja, P3 amarillo; en componentes, verde = sin alertas abiertas. Niveles de riesgo con los colores de la matriz del marco de gobierno: N1 verde azulado, N2 morado, N3 naranja (chip sólido con el texto N1/N2/N3).
- **Lo que no se puede hacer no se ofrece.** Las pantallas de solo consulta (Catálogo, Actividad) no tienen formularios; donde el MVP mantiene el alta por YAML/CLI se dice en la propia cabecera.
- **Tipografía IBM Plex Sans** para la interfaz e **IBM Plex Mono** para identificadores (`slug`, `purl`, `owner/repo`, comandos CLI).
- **Accesible:** contraste AA en ambos temas, foco visible, `aria-sort` en columnas ordenables, `aria-live` en resultados de pruebas.

## Shell de la aplicación

| Zona | Componente Angular Material | Contenido |
| --- | --- | --- |
| Menú lateral | `mat-sidenav` (`mode="side"`, `over` por debajo de 960 px) + `mat-nav-list` | Tres grupos: **Espacio de trabajo** (Resumen, Aplicaciones, Matriz de riesgo, Catálogo, Alertas; Inventario se fusiona en Aplicaciones, ESP-28), **Maestros** (Fuentes de noticias, Plantillas de prompt; Líderes de práctica queda en StandBy y oculto), **Sistema** (Actividad). La marca es **VigIA**. Alertas muestra un badge con las P1 sin revisar. |
| Cabecera | `mat-toolbar` | Migas de pan, botón de tema (ESP-20: icono **luna** en tema claro, «Cambiar a tema oscuro»; icono **sol** en tema oscuro, «Cambiar a tema claro»; sin elección previa sigue al sistema y la elección se guarda en el navegador con la clave `vigia-theme`), avatar con iniciales, nombre del usuario y botón **Cerrar sesión** (ESP-14). El rol no se muestra. |
| Contenido | `<router-outlet>` | Ancho máximo 1360 px, márgenes de 24 px (16 px en móvil). |

## Rutas y pantallas

Las rutas del prototipo son las rutas propuestas para `app.routes.ts`. Todas exigen sesión (`MsalGuard`) salvo `/bienvenida`.

| Ruta | Pantalla | Especificación | Componente sugerido |
| --- | --- | --- | --- |
| `/bienvenida` | Inicio de sesión con Microsoft | ESP-14 | `WelcomePage` |
| `/sin-acceso` | Cuenta sin rol de VigIA | ESP-14 | `NoAccessPage` |
| `/resumen` | Resumen (ruta por defecto) | ESP-01, ESP-06, ESP-09, ESP-02 | `SummaryPage` |
| `/aplicaciones` | Aplicaciones — listado: tabla filtrable por nivel (N1, N2, N3, sin clasificar), audiencia (A1–A3) y datos (D1–D3) | ESP-22 | `ApplicationListPage` |
| `/aplicaciones/:key` | Aplicaciones — detalle en pantalla completa: alertas abiertas y componentes por repositorio | ESP-22 | `ApplicationDetailPage` |
| `/aplicaciones/:key/clasificacion` | Cuestionario de clasificación de riesgo (también al crear una aplicación) | ESP-21 | `RiskQuestionnairePage` |
| `/aplicaciones/matriz` | Matriz de riesgo: nivel final, cruce dato × audiencia numerado e índice (solo activas) | ESP-23, ESP-27 | `RiskMatrixPage`, `RiskLevelChart`, `RiskMatrixIndex`, `RiskHowToDialog` |
| `/inventario`, `/inventario/aplicaciones/…` | Redirigen a `/aplicaciones…` (ESP-28) | ESP-28 | router |
| `/aplicaciones/nueva` | Alta de aplicación (frecuencia de análisis 24 h y Componentes de IA) | ESP-01, ESP-03, ESP-28, ESP-30, ESP-31 | `ApplicationFormPage` + `AppComponentsSection` |
| `/aplicaciones/:key/editar` | Edición de aplicación (frecuencia de análisis y Componentes de IA con **+ Agregar modelo / proveedor**) | ESP-01, ESP-03, ESP-28, ESP-30, ESP-31 | `ApplicationFormPage` + `AppComponentsSection`, `AddComponentDialog`, `ImportConfigDialog` |
| `/catalogo` | Catálogo de componentes (solo consulta) | ESP-04, ESP-05 | `CatalogPage` |
| `/alertas` | Alertas | ESP-09, ESP-11 | `AlertsPage` |
| `/maestros/fuentes` | Fuentes — listado | ESP-06 | `NewsSourceListPage` |
| `/maestros/fuentes/nueva` | Fuentes — alta | ESP-06 | `NewsSourceFormPage` |
| `/maestros/fuentes/:code` | Fuentes — detalle con histórico de noticias (20 por página, filtros texto y fechas, impacto → Alertas) | ESP-06, ESP-13, ESP-29 | `NewsSourceDetailPage` + `NewsSourceHistory` |
| `/maestros/fuentes/probar-prompt` | Fuentes — probar prompt (vista dividida; recibe un borrador en el estado de navegación, sin código en la URL) | ESP-06, ESP-08, ESP-13 (BUG-03) | `NewsSourcePromptTestPage` |
| `/maestros/fuentes/:code/editar` | Fuentes — edición | ESP-06 | `NewsSourceFormPage` |
| `/maestros/plantillas` | Plantillas — listado | ESP-13 | `PromptTemplateListPage` |
| `/maestros/plantillas/nueva?categoria=&identificador=` | Plantillas — alta | ESP-13 | `PromptTemplateFormPage` |
| `/maestros/plantillas/:categoria/:identificador` | Plantillas — detalle | ESP-13 | `PromptTemplateDetailPage` |
| `/maestros/plantillas/:categoria/:identificador/editar` | Plantillas — edición | ESP-13 | `PromptTemplateFormPage` |
| `/maestros/lideres` | Líderes de práctica — listado | ESP-24 | `PracticeLeadListPage` |
| `/maestros/lideres/nuevo` · `/maestros/lideres/:code/editar` | Líderes de práctica — alta y edición (solo el líder) | ESP-24 | `PracticeLeadFormPage` |
| `/maestros/lideres/:code` | Líderes de práctica — detalle, suscriptores y últimas notificaciones | ESP-24 | `PracticeLeadDetailPage` + `AddSubscriberDialog` |
| `/maestros/lideres/:code/notificaciones/:id` | Líderes de práctica — detalle de una notificación enviada (destino de «Ver en VigIA» del email) | ESP-24, ESP-25 | `PracticeLeadNotificationPage` |
| `/sistema/actividad` | Actividad de procesos (incluye `notify-leads`, ESP-25) | ESP-02 (y todos los procesos CLI), ESP-25 | `ActivityPage` |

Fuera de la aplicación (solo en el prototipo, para fijar el formato de los mensajes):

| Ruta del prototipo | Canal | Especificación |
| --- | --- | --- |
| `#/canales/email` | Email HTML del digest semanal | ESP-10 |
| `#/canales/slack` | Mensajes de Slack: alerta P1 inmediata y botones Útil / Ruido / Resuelta con motivo | ESP-10, ESP-11 |

Las rutas de plantillas usan `categoria/identificador` (clave de negocio única, ESP-13 Regla 2) en lugar del UUID técnico, para que el enlace **Personalizar** de una fuente sea predecible. El front resuelve el `id` con `GET /api/prompt-templates?category=&identifier=`.

## Componentes compartidos

Crear en `front/src/app/shared/ui/`:

| Componente | Base | Uso |
| --- | --- | --- |
| `vigia-page-header` | propio | Título, descripción, enlace "volver" y zona de acciones. Todas las páginas. |
| `vigia-kpi-card` | `mat-card appearance="outlined"` | Fila de 4 KPIs en Resumen, Inventario, Catálogo y Actividad. Variantes `warn` y `bad` colorean la cifra. |
| `vigia-status-chip` | propio (no `mat-chip`, no es interactivo) | Estado de fuente, resultado de proceso, estado de alerta, criticidad. Recibe `tone: neutral \| ok \| warn \| error \| info`. |
| `vigia-priority-badge` | propio | P1 / P2 / P3. |
| `vigia-filter-bar` | `mat-form-field appearance="outline" subscriptSizing="dynamic"` + `mat-select` | Búsqueda libre + filtros + contador de resultados. |
| `vigia-data-table` (patrón) | `mat-table` + `matSort` + `mat-paginator` | Tablas de todos los listados; filas atenuadas para elementos desactivados/inactivos. |
| `vigia-confirm-dialog` | `MatDialog` | Confirmaciones y bloqueos (eliminar fuente con noticias, último genérico, Guardar igualmente). |
| `vigia-detail-drawer` | `mat-drawer position="end"` o `MatDialog` lateral | Detalle de solo lectura en Catálogo, Alertas y Actividad. |
| Confirmaciones | `MatSnackBar` (4,5 s) | "Fuente creada", "Plantilla guardada · versión 3", etc. |
| Acciones por fila | `mat-icon-button` + `mat-menu` | Ver detalle, Editar, Activar/Desactivar, Validar ahora (solo fuentes), Eliminar (en rojo, tras un separador). |

Iconos: Material Symbols (`dashboard`, `apps`, `library_books`, `notifications`, `rss_feed`, `terminal`, `history`, `sync`, `add`, `more_vert`, `edit`, `delete`, `visibility`, `check_circle`, `power_settings_new`, `play_arrow`, `logout`, `dark_mode`, `done_all`).

## Detalle por pantalla

### Bienvenida y Sin acceso (ESP-14)
Tarjeta centrada con el logotipo, una frase y el botón **Iniciar sesión con Microsoft** (estilo del botón de Microsoft: fondo neutro, logotipo de cuatro colores). Sin campos de email ni contraseña. *Sin acceso* reutiliza la tarjeta con icono de candado, el texto "No tienes acceso a VigIA. Solicítalo a un administrador." y el botón **Cerrar sesión**.

### Resumen
KPIs: aplicaciones activas, componentes en uso, alertas sin revisar (con P1) y fuentes en error. Debajo, alertas recientes (5) y, a la derecha, barra de estado de las fuentes y últimas 5 ejecuciones de Actividad. Todo enlaza a su pantalla. *No la pide ninguna especificación de forma explícita; se propone como ruta por defecto tras el login.*

### Inventario (ESP-01, ESP-02, ESP-03, ESP-05)
Las aplicaciones y sus repositorios se dan de alta y se mantienen desde aquí (ESP-01). El estilo de formularios, diálogos y errores es el del maestro de fuentes (ESP-06).

**Listado**
- Cabecera con **Sincronizar** (secundario; lanza `sync-apps`, que solo comprueba el acceso a los repositorios; el botón pasa a "Sincronizando…" y al terminar muestra un snackbar con enlace a Actividad) y **Nueva aplicación** (principal).
- Banner con la última sincronización: fecha, origen y resumen (repositorios comprobados, con acceso y sin acceso).
- KPIs: Aplicaciones (+ inactivas), Repositorios (activos de aplicaciones activas, con los sin acceso), Componentes (SBOM + modelos de IA registrados, ESP-03), **Pendientes** (ESP-05, en ámbar; incluye los modelos que no están en el catálogo).
- Tabla de aplicaciones: nombre y `key`, correo de contacto o "Sin contacto", criticidad, nº de repositorios, nº de modelos de IA (con etiqueta ámbar "n sin catálogo" si alguno no está en el catálogo, ESP-03), Activa/Inactiva, última sincronización y menú ⋮ con **Editar**, **Activar/Desactivar** y **Agregar repositorio**. Inactivas atenuadas.
- Fila expandible (`multiTemplateDataRows`) con los repositorios: `owner/nombre`, rama ("por defecto" si no se indicó), Activo/Inactivo, acceso (Con acceso / Sin acceso), SBOM (Disponible / SBOM no disponible), dependencias y menú ⋮ con **Editar** y **Activar/Desactivar**. Bajo la tabla, botón de texto **Agregar repositorio**. Una aplicación sin repositorios muestra un estado vacío ("aún no tiene repositorios y no genera inventario").
- Filtros: búsqueda (aplicación, contacto o repositorio), criticidad y estado.
- Activar/Desactivar no pide confirmación (no se borra nada); muestra un snackbar indicando que el histórico se conserva.

**Formulario de aplicación** (`/inventario/aplicaciones/nueva` y `/:key/editar`, página como el de fuentes)
- Dos columnas: Identificador (`key`, mono; bloqueado en edición con la ayuda "No editable una vez creada la aplicación") · Nombre · Correo de contacto (email) · Criticidad (selector, por defecto Media) · interruptor **Activa**.
- En edición, bajo el título: `key`, fecha y usuario de alta y de última modificación.
- Errores junto a cada campo al guardar: obligatorio, formato de `key` (minúsculas, sin espacios), "El identificador ya existe.", email no válido.
- Al crear, vuelve al listado con la aplicación desplegada y un snackbar con la acción **Agregar repositorio**.

**Sección "Modelos de IA" del formulario de aplicación** (ESP-03)
- Separada de los campos por una línea, dentro de la misma tarjeta del formulario y antes de la barra Cancelar/Guardar. Título con el nº de modelos y la etiqueta ámbar "n sin catálogo".
- Botones secundarios **Importar archivo de configuración** y **Agregar modelo**.
- Tabla: Modelo (mono) · Proveedor · Catálogo ("En catálogo" en verde con el identificador canónico debajo, o "No está en el catálogo" en ámbar) · Origen ("Manual" o "Importado de {archivo}", y debajo línea y fragmento anonimizado de la evidencia) · Última modificación (fecha y usuario) · menú ⋮ con **Editar** y, tras un separador, **Eliminar** (rojo). Vacío: "Esta aplicación aún no tiene modelos de IA registrados."
- En edición cada operación se guarda al momento. En el alta los modelos quedan preparados y se guardan con la aplicación (lo indica el texto de la sección y el aviso).
- **Agregar / Editar modelo** (`MatDialog`): Modelo (obligatorio, máx. 200) y Proveedor (opcional, máx. 100). Al guardar se resuelve contra el catálogo y el aviso indica "En catálogo ({id})" o "No está en el catálogo". Error en el campo: "Este modelo ya está registrado en la aplicación." (comparación con la normalización de alias de ESP-04). En un modelo importado se recuerda que se conservan el origen y la evidencia.
- **Eliminar:** diálogo "¿Eliminar el modelo {modelo} de {aplicación}?" con **Cancelar** y **Eliminar** (rojo); avisa de que las alertas ya generadas se conservan.
- **Importar archivo de configuración** (`MatDialog` ancho, un solo flujo en pasos):
  1. Aviso ámbar siempre visible: "Recomendamos ajustar tus archivos para que no tengan claves. Aun así, el archivo no se persistirá y se anonimizarán las claves identificadas."
  2. Selector de un archivo `.json`, `.env*` o `.md` (≤ 1 MB). Errores bajo el campo: extensión no admitida, mayor de 1 MB, vacío o no es texto. Botones **Cancelar** y **Anonimizar** (deshabilitado hasta tener archivo válido).
  3. "Anonimizando…" y después el contenido en solo lectura (`pre` mono) con cada `xxxx` resaltado en ámbar y la etiqueta "N valores sustituidos por xxxx". Botones **Cancelar** y **Detectar modelos**.
  4. "Detectando…" y después el resumen: modelos agregados (cada uno con su estado de catálogo y cuántos no están en el catálogo), modelos ya registrados que no se agregan, o "No se han detectado modelos"; siempre el recordatorio "Los modelos que ya no uses debes eliminarlos manualmente". Botón **Cerrar**.
  - Si falta o está desactivada la plantilla `anonimizacion-configuracion / generico` o `deteccion-modelos / generico`, se muestra un error de configuración con enlace a Maestros › Plantillas de prompt y no se procesa nada.
  - Cancelar en cualquier paso cierra sin guardar. No hay botón para escanear repositorios.

**Diálogo de repositorio** (agregar y editar, `MatDialog`)
- Título "Agregar repositorio a {aplicación}" o "Editar repositorio". Campos: Repositorio (`owner/nombre`, mono; bloqueado en edición, donde la ayuda indica a qué otras aplicaciones pertenece) · Rama (opcional, "rama por defecto") · **Token de acceso** · interruptor **Activo**.
- **Token de acceso (solo escritura).** Al agregar un repositorio nuevo es obligatorio: campo de contraseña (`type="password"`, `autocomplete="new-password"`) con botón de ojo para mostrarlo u ocultarlo *mientras se escribe*. La ayuda indica los permisos (contents:read, metadata:read) y que, al guardar, el token se almacena cifrado y no se podrá consultar de nuevo.
- Si el repositorio ya existe en el sistema (compartido con otra aplicación), el campo de token se sustituye por un aviso: se asociará con el token que ya tiene.
- En edición el token nunca se muestra: un bloque bloqueado con `••••`, "Configurado el {fecha} por {usuario}. No se puede consultar." y el botón **Reemplazar token**. Al pulsarlo aparece "Nuevo token de acceso" (mismo control con ojo) y el enlace **No reemplazar**. La única forma de cambiar o "volver a ver" un token es introducir uno nuevo.
- El backend nunca devuelve el token al front (ni en listados, ni en detalle, ni en logs); solo la fecha y el usuario de la última configuración.
- Errores en el propio diálogo: formato `owner/nombre`, "Este repositorio ya está asociado a esta aplicación." (Caso 4), token obligatorio en un repositorio nuevo, y nuevo token vacío al reemplazar.
- Al agregar o reemplazar, el sistema comprueba el acceso en GitHub con ese token; el snackbar indica si queda con acceso, sin acceso ("revisa el token") o que el repositorio ya existía y se ha asociado con su token actual, y recuerda que el token ya no se podrá consultar.

### Catálogo (ESP-04, ESP-05)
- KPIs: Librerías, Modelos, Proveedores, **Sin resolver**.
- Tabla: identificador canónico, nombre, tipo, proveedor, alias (2 + "+n"), apps que lo usan, estado. Ordenable, búsqueda que normaliza espacios y guiones como ESP-04 Regla 5.
- Clic en fila → panel lateral de solo lectura con todos los alias, familia, documentación y aplicaciones.
- **Nuevo componente** visible pero deshabilitado con la etiqueta "MVP: alta por archivo" y tooltip explicativo.

### Alertas (ESP-09)
- Pestañas **Todas / Críticas / Sin revisar** con contador; búsqueda y filtros por prioridad, tipo de evento y aplicación.
- Columnas: selección, prioridad, noticia (título + fuente + indicadores "versión sin verificar" / "baja confianza"), componente y evento (+ fecha efectiva), alcance (aplicaciones + nº de repositorios), detectada, estado.
- **Marcar revisadas** se habilita al seleccionar y muestra el número; pide confirmación.
- Clic en fila → panel lateral de solo lectura con repositorios e indicadores, y la indicación de que la valoración individual se hace en Slack o con `rate-alert`.

### Actividad (ESP-02 y todos los procesos)
- KPIs del día: procesos ejecutados, correctos, con avisos y tiempo medio.
- Tabla: proceso (nombre + comando), origen (Programada / CLI / Web), inicio, duración, resultado y resumen truncado. Filtros por proceso y resultado.
- Clic en fila → panel lateral con el resumen completo (el mismo que imprime la consola).
- Nombres de proceso: Sincronización de aplicaciones (`sync-apps`), Importación SBOM (`import-sbom`), Resolución de usos (`resolve-usages`), Ingesta de noticias (`ingest-news`), Clasificación LLM (`classify-news`), Correlación de alertas (`correlate`), Envío de digest (`send-digest`), Notificación de líderes de práctica (`notify-leads`, ESP-25: «N noticias evaluadas · X notificadas · Y por debajo del umbral · Z errores»).

### Fuentes de noticias (ESP-06)
- **Listado:** columnas, filtros, búsqueda, ordenación por nombre y colores de estado exactamente como la especificación; fuentes desactivadas atenuadas; paginación de 10; menú por fila con las cinco acciones.
- **Formulario:** dos columnas (una en móvil). El tipo actualiza la ayuda de URL con el patrón esperado y oculta **Incluir prereleases** para RSS/Atom. Errores bajo cada campo al guardar (slug, duplicados, patrón de URL por tipo, rango 1–720, expresiones regulares). **Probar feed** muestra un panel verde con título del feed, nº de entradas, cuántas pasan los filtros y fecha de la última entrada, o un panel rojo con el error. Si al guardar el feed falla → diálogo *Corregir* / *Guardar igualmente* (Caso 1). Barra de acciones fija abajo: a la izquierda **Probar feed** y **Probar prompt**; a la derecha Cancelar y Guardar. **Probar prompt** comprueba solo el identificador (con él se busca la plantilla) y la URL, y abre la pantalla de prueba con lo escrito, aunque la fuente no esté guardada. Al volver, el formulario recupera todo lo que se había escrito. Los identificadores `nueva` y `probar-prompt` están reservados por las rutas.
- **Detalle:** estado junto al título; banner ámbar con el último error si está "En error"; tarjeta de datos; a la derecha **Prompt de clasificación** (plantilla propia o genérica con versión, botones **Probar prompt** —principal—, **Personalizar** y **Ver plantilla**, y la nota "Probar prompt evalúa el prompt con las noticias reales del feed, sin guardar nada") y **Auditoría**. Personalizar abre la edición de `vigilancia/<code>` si existe, o el alta con `?categoria=vigilancia&identificador=<code>`.
- **Probar prompt** (`/maestros/fuentes/probar-prompt`, BUG-03): se abre desde el formulario de alta/edición o desde el bloque Prompt de clasificación del detalle. La fuente puede no existir todavía: la pantalla recibe un borrador (identificador, nombre, URL, tipo, filtros y prereleases) por el estado de navegación o un servicio, nunca por la URL. **Al recargar la página la prueba se pierde** y se vuelve al alta (`/maestros/fuentes/nueva`), con el aviso "La prueba del prompt no se conserva al recargar la página". Migas: Maestros › Fuentes de noticias › {Nueva fuente | código} › Probar prompt. El enlace de vuelta dice *Volver al alta*, *Volver a la edición* o *Detalle de la fuente*, según el origen.
  - *Izquierda* (fija al hacer scroll, ~380 px): ficha del borrador (nombre y chip de estado, o **Sin guardar** si la fuente no existe; identificador, tipo, URL, filtros y **Prompt aplicado**, con `vigilancia / {identificador} · v{n}` y el enlace *Ver plantilla*). Si no hay ninguna plantilla `vigilancia/{identificador}` (o está desactivada), aparece un aviso ámbar: "No hay ninguna plantilla vigilancia / {identificador}: se usa la **plantilla genérica**". Debajo, el campo **Noticias a evaluar** (numérico, 1–25, 10 por defecto; la ayuda muestra el consumo estimado, de 2.000 a 6.000 tokens de entrada por noticia), el botón **Evaluar** (**Volver a evaluar** tras la primera ejecución) y el aviso "La prueba no guarda nada: ni la fuente, ni noticias, ni clasificaciones."
  - *Derecha:* tarjeta **Resultado de la evaluación**. Antes de evaluar, estado vacío. Al evaluar: "Descargando las noticias del feed…", luego la línea "N descargadas · M pasan los filtros · se evalúan las K más recientes" y "Evaluando n de K…" con barra de progreso, mientras las tarjetas aparecen una a una. En la cabecera, el resumen (evaluadas · clasificadas · revisar · no relevantes · errores). Cada tarjeta lleva título, fecha, la marca ámbar **Contenido corto** cuando el feed solo trae un extracto breve (tooltip: la clasificación puede ser menos fiable) y el estado: **Clasificada** (verde), **Revisar · confianza baja** (ámbar, < 0,5), **No relevante** (gris, con el motivo) o **Error de clasificación** (rojo, con el motivo). Las clasificadas muestran componentes (identificador y versión en negrita), tipo de evento, severidad, fecha efectiva, confianza (barra y %) y resumen.
  - *Estados de error:* **No se han podido descargar las noticias del feed** (panel rojo con el error, p. ej. HTTP 404, y el enlace para volver al formulario o editar la fuente) y **Ninguna noticia pasa los filtros** (panel ámbar: "Se han descargado N noticias, pero los filtros de inclusión, exclusión o prereleases las descartan todas"). Número fuera de rango: error bajo el campo y Evaluar deshabilitado.
- **Eliminar:** sin noticias → confirmación roja; con noticias → diálogo que informa del número y ofrece **Desactivar fuente** (Caso 4).

### Plantillas de prompt (ESP-13)
- Plantillas semilla, además de `vigilancia / generico`: `anonimizacion-configuracion / generico` ("Anonimización de archivo de configuración") y `deteccion-modelos / generico` ("Detectar modelos"), que usa la importación de ESP-03.
- **Listado:** agrupado por categoría con la plantilla `generico` primero y la etiqueta ★ Respaldo. Al ordenar por otra columna se muestra plano.
- **Formulario:** categoría con autocompletado (`mat-autocomplete`), identificador precargado con `generico` y una ayuda que cambia según la categoría exista o no (ESP-13 Regla 4). Para la categoría `vigilancia` aparecen sobre el área de texto los placeholders de ESP-08 como botones que se insertan en el cursor. Palabras de alerta con `mat-chip-grid`. El interruptor Activa se bloquea si es el único genérico de la categoría. En `vigilancia` el botón `{{contenido}}` aparece en negrita con "· obligatorio" y, al guardar sin él, el área de texto muestra el error "Las plantillas de la categoría vigilancia deben incluir el placeholder obligatorio {{contenido}}." (BUG-03). **No hay botón Probar prompt**: la prueba se hace desde la fuente (formulario o detalle).
- **Detalle:** plantilla con placeholders resaltados, datos, tabla de versiones (vigente + historial) y auditoría. Acciones: Activar/Desactivar, Eliminar y Editar; **sin Probar** (BUG-03). El menú ⋮ del listado tampoco incluye Probar. El dato **Usada por** se ha retirado del MVP (ver Próximos releases).
- **Bloqueos:** eliminar o desactivar el último `generico` → diálogo "la categoría se quedaría sin plantilla de respaldo" (Caso 2).

### Aplicaciones (gobierno de riesgo · ESP-21, ESP-22, ESP-23)
- **Origen:** marco de gobierno de aplicaciones vibecoding internas. El nivel base sale de cruzar **audiencia** (A1 para mí, A2 para mi equipo, A3 para la organización) y **dato** (D1 confidencialidad baja, D2 media, D3 alta). Cada **agravante** (escritura, autonomía, dependencia operativa, decisiones críticas) sube un nivel, con N3 como máximo. Ante la duda, el nivel más alto. Matriz: D1 → N1 · N1 · N2; D2 → N1 · N2 · N2; D3 → N3 · N3 · N3.
- **Etiqueta de clasificación (ESP-21 R10):** en una línea, chip del nivel y `(audiencia - datos - +nA)`, p. ej. **N3 (A1 - D2 - +2A)**. Vacía si la aplicación no está clasificada. Se usa en el listado, en la cabecera del detalle y en las tarjetas de la Matriz.
- **Icono de alerta N3 low-code (ESP-21 R7, ESP-22 R11):** triángulo ámbar junto al nombre (listado y detalle) con tooltip y texto accesible «N3 en low-code: solo por excepción del comité». Solo si el nivel es N3 y la vía es low-code.
- **Listado (`/aplicaciones`):** tabla a ancho completo. Encima, tres filtros segmentados con recuento por opción: **Todas · N1 · N2 · N3 · Sin clasificar**, **Audiencia: todas · A1 · A2 · A3** y **Datos: todos · D1 · D2 · D3**; se combinan con AND y cada recuento se calcula sobre lo filtrado por los otros dos grupos (las no clasificadas solo salen con «Todas» o «Sin clasificar»). Después, buscador y contador "x de y". Sin resultados → estado vacío con **Limpiar filtros**. Columnas: aplicación (nombre, icono N3 low-code y clave; inactivas atenuadas), clasificación (etiqueta), vía (Low-code / Full code), alertas abiertas (círculos P1 rojo, P2 naranja, P3 amarillo, o 0 verde), componentes con alertas ("4 de 12"), repositorios, contacto y fecha de clasificación (o enlace **Clasificar**). Pulsar una fila abre el detalle.
- **Detalle (`/aplicaciones/:key`), pantalla completa** con enlace de vuelta a Aplicaciones:
  - El enlace de vuelta conserva los filtros del listado. Clave inexistente → «Aplicación no encontrada».
  - *Cabecera:* nombre, etiqueta de clasificación (`N3 (A3 - D3 - +2A)`), icono N3 low-code, contacto y vía, y el cálculo ("Base N1 (A2 para mi equipo × D1 confidencialidad baja) + Escritura + Autonomía = N3 · clasificada el … por …"). Sin clasificar → aviso ámbar. N3 en low-code → aviso "solo por excepción del comité". Acciones: **Editar** y **Clasificar / Reclasificar** (principal).
  - *Alertas abiertas* (nueva y notificada): recuento P1/P2/P3 en la cabecera y tabla ordenada por prioridad (prioridad, alerta, componente, repositorios, estado, detectada). La fila abre el panel de detalle de la alerta.
  - *Componentes y modelos por repositorio:* leyenda de colores e interruptor **Solo con alertas**. Un bloque por repositorio (nombre, rama, nº de componentes y un punto con el peor color). Cada componente: punto y borde izquierdo de color, nombre, `purl`/id, versión, tipo y el estado en texto ("P1 · alerta abierta", "Sin alertas") con enlace a la alerta. Colores: **rojo P1, naranja P2, amarillo P3, verde sin alertas**; el color nunca va solo. Repositorio sin acceso o sin componentes → texto explicativo. Al final, el bloque **Modelos registrados en la aplicación** (ESP-03), con los que no están en el catálogo en gris ("No puede generar alertas"). Las aplicaciones low-code sin repositorios solo muestran este bloque.
- **Cuestionario (`/aplicaciones/:key/clasificacion`):** se abre desde **Clasificar / Reclasificar**, desde **Sin clasificar** en la Matriz y **al crear una aplicación** desde Aplicaciones (ESP-21 R11: tras guardar el alta, el aviso «Aplicación … creada. Clasifica su nivel de riesgo para terminar el alta.»). Siete preguntas en tarjetas de opción (`mat-radio-group`), todas obligatorias:
  1. ¿Quién va a usar la aplicación? A1 · Para mí / A2 · Para mi equipo (hasta 10 usuarios) / A3 · Para la organización (varios departamentos o más de 10).
  2. ¿Qué datos usa o puede ver? D1 · Confidencialidad baja / D2 · media / D3 · alta, más **No estoy seguro** (cuenta como D3).
  3. ¿Crea, modifica o borra datos en un sistema de registro (ERP, CRM, ITSM, SWODP, RR. HH.)? Sí / No.
  4. ¿Algún agente ejecuta acciones sin aprobación humana en cada paso? Sí / No.
  5. ¿Se detiene algún proceso si la aplicación falla más de un día? Sí / No.
  6. ¿Influye en decisiones críticas (contratación de personas, Go/NoGo de una oportunidad, contratación de un proveedor)? Sí / No.
  7. ¿Con qué vía se construye? Low-code / no-code o Full code (no cambia el nivel, pero genera una alerta si la aplicación es N3).
  - *Panel Resultado (fijo, `aria-live`):* minimatriz 3×3 con la celda elegida resaltada, nivel base, una línea "+1" por agravante, **nivel final** y "Qué exige N…" (acciones permitidas, vía, aprobación, revisión periódica y soporte). Avisos: agravantes sin responder ("el nivel puede subir") y N3 en low-code.
  - Al guardar sin responder, cada pregunta muestra su error en rojo. Guardar vuelve a la vista con el aviso "{Aplicación} clasificada como N3 · Alto".
- **Matriz de riesgo (`/aplicaciones/matriz`):** solo aplicaciones **activas** (ESP-23 R6: las inactivas no salen en la cuadrícula, los KPIs ni «Sin clasificar»). KPIs N1 · N2 · N3 (por nivel final, con borde superior del color) y Sin clasificar. Cuadrícula como la del marco: cabeceras azules A1–A3, filas azul marino D1–D3 y celdas del color del nivel base con el nivel en grande y en transparencia. Dentro, una tarjeta blanca por aplicación (enlace a su detalle) con su nombre y la etiqueta de clasificación; si los agravantes suben el nivel, "↑ N3 · +2" en naranja. Pie negro "N1 bajo · N2 medio · N3 alto". A la derecha, **Cómo se calcula** (tres pasos) y **Sin clasificar** con el botón **Clasificar**.
- **ESP-27 · Matriz numerada:** cada aplicación activa clasificada lleva un número (orden: D1→D3, A1→A3, fecha de alta, nombre). Primero la gráfica **Nivel final** (áreas N1/N2/N3 con los números), después el **Cruce de datos y audiencia** con marcadores «(n) +2A» y «↑N3», y a la derecha el **índice** fijo «1 - RAG-Riojanaturepharm» con la etiqueta; resaltado cruzado al pasar el ratón. «Cómo se calcula» pasa a un diálogo tras el icono de información del título. Sustituye a las tarjetas con nombre y a la tarjeta fija descritas arriba.
- **ESP-28 · Aplicaciones + Inventario:** el listado de Aplicaciones suma Sincronizar, Nueva aplicación, aviso de última sincronización, KPIs del inventario, filtro **Estado**, búsqueda por contacto y repositorio, botón **v** (primera columna) que despliega la subtabla de repositorios con **+ Agregar repositorio**, y menú **⋮** por fila (Editar, Desactivar/Activar con confirmación, Agregar repositorio). Inventario desaparece del menú.
- **ESP-29 · Histórico de noticias de una fuente:** tarjeta bajo los datos de la fuente con buscador (título y resumen), Desde/Hasta, Limpiar, tabla Publicada · Noticia · Clasificación · Impacto · Ingestada, de más reciente a más antigua, 20 por página. **Impacto** «n alertas» abre `/alertas?noticia={id}`: Alertas muestra el chip «Noticia: …» y, si hay una sola alerta, abre su panel.
- **ESP-30 · Componentes de IA:** la sección «Modelos de IA» pasa a **Componentes de IA** (librerías, modelos, proveedores y runtimes del catálogo; tabla con tipo, versión y «Se analiza»). **+ Agregar modelo / proveedor** (alta y edición) abre un diálogo con filtro por tipo (Todos · Librerías · Modelos · Proveedores · Runtimes), buscador `combobox` y lista desplegable que se filtra con cada tecla por nombre, identificador y alias; los ya registrados salen como «Ya registrado». Versión opcional. Todos los componentes se analizan contra las noticias. El catálogo incorpora el tipo **runtime**.
- **ESP-31 · Frecuencia de análisis:** campo **Frecuencia de análisis (horas)** en el formulario de aplicación (24 por defecto, entero 1–720) y «análisis cada N h (último …)» en la cabecera del detalle.

### Líderes de práctica (ESP-24, ESP-25)
- **Concepto:** cada registro tiene un **líder** (el único que lo edita), una **fuente de noticias**, un **prompt de tema de interés** (el LLM devuelve una certeza de 0 a 100), una **certeza mínima** y un **prompt de resumen**. Cuando una noticia de la fuente cumple el interés con certeza igual o superior al umbral, se envía su resumen por email al líder y a los **suscriptores**, que ven el registro en **solo lectura**.
- **Listado:** búsqueda, filtro Todos / Activos / Inactivos / Mis suscripciones; columnas práctica (nombre e identificador), líder (etiqueta "Tú"), fuente, certeza mínima, suscriptores (etiqueta "Suscrito"), última notificación y estado. Menú ⋮: para el líder, Ver, Editar, Activar/Desactivar y Eliminar; para los demás, Ver y **Suscribirme / Cancelar suscripción**.
- **Formulario (alta y edición):** identificador (slug, no editable), práctica, líder (`mat-select` de usuarios; por defecto quien da el alta), fuente (solo fuentes activas, se indica si está en error), prompt de tema de interés y prompt de resumen (con botones de placeholders `{{titulo}}`, `{{contenido}}` obligatorio, `{{fuente}}`, `{{fecha}}`), certeza mínima (deslizador + número, 50–100, por defecto 75), canal fijo **Email** (Slack retirado) y Activo. Errores bajo cada campo. Si quien abre la edición no es el líder → pantalla "Sin permiso para editar".
- **Detalle:** cabecera con estado y líder (acciones según permisos y banner de solo lectura para quien no es líder). **Datos del líder de práctica** en este orden: identificador, práctica, líder de práctica, fuente de noticias, prompt del tema de interés, certeza mínima, prompt de resumen y activo. A la derecha, **Suscriptores** y **Auditoría**. Debajo, a ancho completo, **Noticias evaluadas**: filtros **Desde / Hasta** (fecha), **Resultado** y **Limpiar**; tabla fecha · noticia · certeza · resultado (Notificada / Por debajo del umbral / Error de evaluación) · «Ver notificación»; **50 noticias por página**. El menú ⋮ del listado tiene siempre **Ver detalle** como primera opción.

- **Detalle de notificación (`/maestros/lideres/:code/notificaciones/:id`):** se abre desde una noticia **Notificada** de Noticias evaluadas o desde el botón **Ver en VigIA** del email. Lo ven el líder y cualquier persona con acceso (si no eres líder ni suscriptor, banner «Ves esta notificación en modo consulta. Suscríbete…»). Cabecera: título de la noticia, «Notificación N-0312 de {práctica} · enviada el …» y **Abrir noticia**. Columna izquierda: **Resumen enviado**; **Evaluación del interés** (chip «Cumple el interés», barra de certeza con marca en la certeza mínima, «96 % de certeza · mínimo para notificar 75 %», motivo del LLM y enlace al prompt de interés); **Email recibido** (vista previa del email con título, práctica, certeza, resumen, botones Ver en VigIA / Abrir noticia y pie). Columna derecha: **Noticia** (fuente, publicada, enviada, enlace) y **Entrega** (líder y suscriptores con «Email · enviado» o «Email · error»). Id inexistente → «Notificación no encontrada».
### Canales: email y Slack (ESP-10, ESP-11)
- **Email:** cabecera azul con el periodo y totales por prioridad, un bloque por aplicación y, dentro, las alertas ordenadas por prioridad con borde de color, enlace a la noticia, componente, repositorios, fecha efectiva, indicadores y enlaces/comando para valorar.
- **Slack:** alerta P1 inmediata y alerta de digest con botones **Útil** (primario), **Ruido** y **Resuelta**. Ruido abre un modal con el motivo (lista cerrada de ESP-11 Regla 2) y comentario opcional. Tras valorar, los botones se sustituyen por "✅ Valorada como … por @usuario".

## Datos y API

El prototipo usa `data.js`, con nombres alineados a la API de las especificaciones (`/api/news-sources`, `/api/prompt-templates`, `/api/auth/me`). Para las pantallas de consulta harán falta endpoints de lectura que aún no figuran en las especificaciones:

| Pantalla | Endpoint de lectura necesario |
| --- | --- |
| Inventario | `GET/POST /api/applications`, `PUT /api/applications/{key}`, `PATCH /api/applications/{key}/enabled`, `POST /api/applications/{key}/repositories`, `PUT`/`PATCH …/repositories/{owner}/{name}` (el token viaja solo en `POST` y en `PUT …/token`, nunca en respuestas) y `POST /api/applications/sync` |
| Inventario — modelos de IA (ESP-03) | `GET/POST /api/applications/{key}/models`, `PUT`/`DELETE …/models/{id}`, `POST …/models/import/anonymize` (multipart; devuelve contenido anonimizado firmado) y `POST …/models/import/detect` |
| Catálogo | `GET /api/catalog/components` y totales |
| Alertas | `GET /api/alerts` y `POST /api/alerts/review` (masivo) |
| Actividad | `GET /api/process-runs` |
| Resumen | `GET /api/summary` (o componer los anteriores) |
| Aplicaciones | `GET /api/applications/{key}/overview` (alertas abiertas y componentes por repositorio con su peor prioridad) |
| Clasificación de riesgo | `PUT /api/applications/{key}/risk` (`audience`, `data`, `aggravants[]`, `build`; el back calcula `baseLevel` y `level`) y `GET /api/applications/risk-matrix` |
| Líderes de práctica | `GET/POST /api/practice-leads`, `GET/PUT/DELETE /api/practice-leads/{code}` (solo el líder), `PATCH …/{code}/enabled`, `POST`/`DELETE …/{code}/subscribers/{email}` (el propio usuario o el líder) y `GET …/{code}/notifications` |

## Próximos releases

- **Plantillas — Usada por (ESP-13):** en el detalle de una plantilla `vigilancia`, mostrar las fuentes que la usan (la genérica: todas las que no tienen una plantilla propia activa), con enlace a cada una y la indicación "Para probarla con noticias reales, abre una de estas fuentes y pulsa Probar prompt."

## Decisiones pendientes

1. **Marcar revisadas (ESP-09):** el prototipo deja las alertas en un estado "Revisada". Hay que decidir si es un estado nuevo o equivale a una valoración concreta de ESP-11 (útil, ruido o resuelta).
2. **Detalle de alerta, componente y ejecución:** se proponen como paneles laterales de solo lectura; ninguna especificación los pide expresamente.
3. **Resumen:** pantalla propuesta como ruta por defecto; no figura en las especificaciones.
4. **Endpoints de lectura** de la tabla anterior: añadirlos a las especificaciones correspondientes.

Resueltas en `Especificaciones-Release2.md` (ESP-20 a ESP-25): filtro N1/N2/N3 por nivel de riesgo y colores por prioridad de alerta, más filtros A1–A3 y D1–D3; la clasificación se hace al crear la aplicación y no dispara aprobación; la Matriz excluye inactivas; una sola fuente por líder de práctica; sin límite de notificaciones.
