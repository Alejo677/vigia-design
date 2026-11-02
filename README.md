# OneWatch — Diseño de la aplicación web

Diseño de referencia del front Angular (`~/OneWatch/front`) para el MVP descrito en `Especificaciones.md`.

**Diseño principal: [OneWatch — Diseño MVP en Claude Design](https://claude.ai/artifact/HM5mQWAyMTAnMxm21gWiM6)**. Es un lienzo con una mesa de trabajo por pantalla (más componentes y diálogos), navegable en modo Play. Es la referencia visual que enlazan las especificaciones; los cambios de diseño se hacen allí. Es privado hasta que se comparte desde su menú Compartir.

Esta carpeta es el complemento técnico: tokens de diseño, tema de Angular Material, mapa de rutas y componentes, y un prototipo HTML con las mismas pantallas.

| Mesa de trabajo en Claude Design | Ruta Angular |
| --- | --- |
| Componentes y estados | — |
| Bienvenida · Sin acceso | `/bienvenida` · `/sin-acceso` |
| Resumen | `/resumen` |
| Inventario · Inventario — aplicación · Inventario — repositorio y diálogos | `/inventario` · `/inventario/aplicaciones/nueva` · `/inventario/aplicaciones/:key/editar` |
| Catálogo | `/catalogo` |
| Alertas | `/alertas` |
| Fuentes — listado · alta y edición · detalle · diálogos | `/maestros/fuentes…` |
| Plantillas — listado · alta · edición · detalle · diálogos | `/maestros/plantillas…` |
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
- **El estado siempre es una etiqueta de color con texto**, nunca solo color: gris = pendiente, verde = correcto/operativa, rojo = error, ámbar = aviso. Prioridades P1 rojo, P2 ámbar, P3 azul.
- **Lo que no se puede hacer no se ofrece.** Las pantallas de solo consulta (Alertas, Actividad) no tienen formularios.
- **Tipografía IBM Plex Sans** para la interfaz e **IBM Plex Mono** para identificadores (`slug`, `purl`, `owner/repo`, comandos CLI).
- **Accesible:** contraste AA en ambos temas, foco visible, `aria-sort` en columnas ordenables, `aria-live` en resultados de pruebas.

## Shell de la aplicación

| Zona | Componente Angular Material | Contenido |
| --- | --- | --- |
| Menú lateral | `mat-sidenav` (`mode="side"`, `over` por debajo de 960 px) + `mat-nav-list` | Tres grupos: **Espacio de trabajo** (Resumen, Inventario, Catálogo, Alertas), **Maestros** (Fuentes de noticias, Plantillas de prompt), **Sistema** (Actividad). Alertas muestra un badge con las P1 sin revisar. |
| Cabecera | `mat-toolbar` | Migas de pan, conmutador de tema, avatar con iniciales, nombre del usuario y botón **Cerrar sesión** (ESP-14). El rol no se muestra. |
| Contenido | `<router-outlet>` | Ancho máximo 1360 px, márgenes de 24 px (16 px en móvil). |

## Rutas y pantallas

Las rutas del prototipo son las rutas propuestas para `app.routes.ts`. Todas exigen sesión (`MsalGuard`) salvo `/bienvenida`.

| Ruta | Pantalla | Especificación | Componente sugerido |
| --- | --- | --- | --- |
| `/bienvenida` | Inicio de sesión con Microsoft | ESP-14 | `WelcomePage` |
| `/sin-acceso` | Cuenta sin rol de OneWatch | ESP-14 | `NoAccessPage` |
| `/resumen` | Resumen (ruta por defecto) | ESP-01, ESP-06, ESP-09, ESP-02 | `SummaryPage` |
| `/inventario` | Inventario: listado, acciones y diálogo de repositorio | ESP-01, ESP-02, ESP-03, ESP-05 | `InventoryPage` + `RepositoryDialog` |
| `/inventario/aplicaciones/nueva` | Inventario — alta de aplicación | ESP-01 | `ApplicationFormPage` |
| `/inventario/aplicaciones/:key/editar` | Inventario — edición de aplicación | ESP-01 | `ApplicationFormPage` |
| `/catalogo` | Catálogo de componentes (maestro: listado, alta y edición en diálogo) | ESP-04, ESP-05 | `CatalogPage` |
| `/alertas` | Alertas | ESP-09, ESP-11 | `AlertsPage` |
| `/maestros/fuentes` | Fuentes — listado | ESP-06 | `NewsSourceListPage` |
| `/maestros/fuentes/nueva` | Fuentes — alta | ESP-06 | `NewsSourceFormPage` |
| `/maestros/fuentes/:code` | Fuentes — detalle | ESP-06, ESP-13 | `NewsSourceDetailPage` |
| `/maestros/fuentes/:code/editar` | Fuentes — edición | ESP-06 | `NewsSourceFormPage` |
| `/maestros/plantillas` | Plantillas — listado | ESP-13 | `PromptTemplateListPage` |
| `/maestros/plantillas/nueva?categoria=&identificador=` | Plantillas — alta | ESP-13 | `PromptTemplateFormPage` |
| `/maestros/plantillas/:categoria/:identificador` | Plantillas — detalle | ESP-13 | `PromptTemplateDetailPage` |
| `/maestros/plantillas/:categoria/:identificador/editar` | Plantillas — edición | ESP-13 | `PromptTemplateFormPage` |
| `/sistema/actividad` | Actividad de procesos | ESP-02 (y todos los procesos CLI) | `ActivityPage` |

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
| `ow-page-header` | propio | Título, descripción, enlace "volver" y zona de acciones. Todas las páginas. |
| `ow-kpi-card` | `mat-card appearance="outlined"` | Fila de 4 KPIs en Resumen, Inventario, Catálogo y Actividad. Variantes `warn` y `bad` colorean la cifra. |
| `ow-status-chip` | propio (no `mat-chip`, no es interactivo) | Estado de fuente, resultado de proceso, estado de alerta, criticidad. Recibe `tone: neutral \| ok \| warn \| error \| info`. |
| `ow-priority-badge` | propio | P1 / P2 / P3. |
| `ow-filter-bar` | `mat-form-field appearance="outline" subscriptSizing="dynamic"` + `mat-select` | Búsqueda libre + filtros + contador de resultados. |
| `ow-data-table` (patrón) | `mat-table` + `matSort` + `mat-paginator` | Tablas de todos los listados; filas atenuadas para elementos desactivados/inactivos. |
| `ow-confirm-dialog` | `MatDialog` | Confirmaciones y bloqueos (eliminar fuente con noticias, último genérico, Guardar igualmente). |
| `ow-detail-drawer` | `mat-drawer position="end"` o `MatDialog` lateral | Detalle en Catálogo, Alertas y Actividad; solo lectura salvo en Catálogo, donde incluye las acciones Editar y Desactivar. |
| Confirmaciones | `MatSnackBar` (4,5 s) | "Fuente creada", "Plantilla guardada · versión 3", etc. |
| Acciones por fila | `mat-icon-button` + `mat-menu` | Ver detalle, Editar, Activar/Desactivar, Validar/Probar, Eliminar (en rojo, tras un separador). |

Iconos: Material Symbols (`dashboard`, `apps`, `library_books`, `notifications`, `rss_feed`, `terminal`, `history`, `sync`, `add`, `more_vert`, `edit`, `delete`, `visibility`, `check_circle`, `power_settings_new`, `play_arrow`, `logout`, `dark_mode`, `done_all`).

## Detalle por pantalla

### Bienvenida y Sin acceso (ESP-14)
Tarjeta centrada con el logotipo, una frase y el botón **Iniciar sesión con Microsoft** (estilo del botón de Microsoft: fondo neutro, logotipo de cuatro colores). Sin campos de email ni contraseña. *Sin acceso* reutiliza la tarjeta con icono de candado, el texto "No tienes acceso a OneWatch. Solicítalo a un administrador." y el botón **Cerrar sesión**.

### Resumen
KPIs: aplicaciones activas, componentes en uso, alertas sin revisar (con P1) y fuentes en error. Debajo, alertas recientes (5) y, a la derecha, barra de estado de las fuentes y últimas 5 ejecuciones de Actividad. Todo enlaza a su pantalla. *No la pide ninguna especificación de forma explícita; se propone como ruta por defecto tras el login.*

### Inventario (ESP-01, ESP-02, ESP-03, ESP-05)
Las aplicaciones y sus repositorios se dan de alta y se mantienen desde aquí (ESP-01). El estilo de formularios, diálogos y errores es el del maestro de fuentes (ESP-06).

**Listado**
- Cabecera con **Sincronizar** (secundario; lanza `sync-apps`, que solo comprueba el acceso a los repositorios; el botón pasa a "Sincronizando…" y al terminar muestra un snackbar con enlace a Actividad) y **Nueva aplicación** (principal).
- Banner con la última sincronización: fecha, origen y resumen (repositorios comprobados, con acceso y sin acceso).
- KPIs: Aplicaciones (+ inactivas), Repositorios (activos de aplicaciones activas, con los sin acceso), Componentes (SBOM + detección IA), **Pendientes** (ESP-05, en ámbar).
- Tabla de aplicaciones: nombre y `key`, correo de contacto o "Sin contacto", criticidad, nº de repositorios, Activa/Inactiva, última sincronización y menú ⋮ con **Editar**, **Activar/Desactivar** y **Agregar repositorio**. Inactivas atenuadas.
- Fila expandible (`multiTemplateDataRows`) con los repositorios: `owner/nombre`, rama ("por defecto" si no se indicó), Activo/Inactivo, acceso (Con acceso / Sin acceso), SBOM (Disponible / SBOM no disponible), dependencias, hallazgos de IA y menú ⋮ con **Editar** y **Activar/Desactivar**. Bajo la tabla, botón de texto **Agregar repositorio**. Una aplicación sin repositorios muestra un estado vacío ("aún no tiene repositorios y no genera inventario").
- Filtros: búsqueda (aplicación, contacto o repositorio), criticidad y estado.
- Activar/Desactivar no pide confirmación (no se borra nada); muestra un snackbar indicando que el histórico se conserva.

**Formulario de aplicación** (`/inventario/aplicaciones/nueva` y `/:key/editar`, página como el de fuentes)
- Dos columnas: Identificador (`key`, mono; bloqueado en edición con la ayuda "No editable una vez creada la aplicación") · Nombre · Correo de contacto (email) · Criticidad (selector, por defecto Media) · interruptor **Activa**.
- En edición, bajo el título: `key`, fecha y usuario de alta y de última modificación.
- Errores junto a cada campo al guardar: obligatorio, formato de `key` (minúsculas, sin espacios), "El identificador ya existe.", email no válido.
- Al crear, vuelve al listado con la aplicación desplegada y un snackbar con la acción **Agregar repositorio**.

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
- Filtros por tipo y estado. Los componentes inactivos se muestran atenuados.
- Clic en fila → panel lateral con todos los alias, familia, documentación y aplicaciones, y las acciones **Editar** y **Desactivar** (**Activar** si está inactivo).
- **Nuevo componente** operativo: abre un diálogo de alta con **Tipo**, **Identificador canónico**, **Nombre visible**, **Proveedor** (solo si el tipo es modelo; lista de proveedores activos), **Familia**, **URL de documentación** y **Alias** (`mat-chip-grid`). La edición usa el mismo diálogo, con **Tipo** e **Identificador canónico** bloqueados.
- Errores bajo cada campo al guardar (formato del identificador, identificador duplicado, proveedor inexistente o inactivo, alias en uso con el componente que lo tiene) y no se guarda nada mientras haya alguno.
- **Desactivar** un proveedor con modelos activos se bloquea con un diálogo que lista los modelos afectados. Nunca hay botón de eliminar.
- Snackbar al guardar, p. ej. "Componente creado".

### Alertas (ESP-09)
- Pestañas **Todas / Críticas / Sin revisar** con contador; búsqueda y filtros por prioridad, tipo de evento y aplicación.
- Columnas: selección, prioridad, noticia (título + fuente + indicadores "versión sin verificar" / "baja confianza"), componente y evento (+ fecha efectiva), alcance (aplicaciones + nº de repositorios), detectada, estado.
- **Marcar revisadas** se habilita al seleccionar y muestra el número; pide confirmación.
- Clic en fila → panel lateral de solo lectura con repositorios e indicadores, y la indicación de que la valoración individual se hace en Slack o con `rate-alert`.

### Actividad (ESP-02 y todos los procesos)
- KPIs del día: procesos ejecutados, correctos, con avisos y tiempo medio.
- Tabla: proceso (nombre + comando), origen (Programada / CLI / Web), inicio, duración, resultado y resumen truncado. Filtros por proceso y resultado.
- Clic en fila → panel lateral con el resumen completo (el mismo que imprime la consola).
- Nombres de proceso: Sincronización de aplicaciones (`sync-apps`), Importación SBOM (`import-sbom`), Escaneo de IA (`scan-ai`), Resolución de usos (`resolve-usages`), Ingesta de noticias (`ingest-news`), Clasificación LLM (`classify-news`), Correlación de alertas (`correlate`), Envío de digest (`send-digest`).

### Fuentes de noticias (ESP-06)
- **Listado:** columnas, filtros, búsqueda, ordenación por nombre y colores de estado exactamente como la especificación; fuentes desactivadas atenuadas; paginación de 10; menú por fila con las cinco acciones.
- **Formulario:** dos columnas (una en móvil). El tipo actualiza la ayuda de URL con el patrón esperado y oculta **Incluir prereleases** para RSS/Atom. Errores bajo cada campo al guardar (slug, duplicados, patrón de URL por tipo, rango 1–720, expresiones regulares). **Probar feed** muestra un panel verde con título del feed, nº de entradas, cuántas pasan los filtros y fecha de la última entrada, o un panel rojo con el error. Si al guardar el feed falla → diálogo *Corregir* / *Guardar igualmente* (Caso 1). Barra de acciones fija abajo.
- **Detalle:** estado junto al título; banner ámbar con el último error si está "En error"; tarjeta de datos; a la derecha **Prompt de clasificación** (plantilla propia o genérica con versión, botones **Personalizar** y **Ver plantilla**) y **Auditoría**. Personalizar abre la edición de `vigilancia/<code>` si existe, o el alta con `?categoria=vigilancia&identificador=<code>`.
- **Eliminar:** sin noticias → confirmación roja; con noticias → diálogo que informa del número y ofrece **Desactivar fuente** (Caso 4).

### Plantillas de prompt (ESP-13)
- **Listado:** agrupado por categoría con la plantilla `generico` primero y la etiqueta ★ Respaldo. Al ordenar por otra columna se muestra plano.
- **Formulario:** categoría con autocompletado (`mat-autocomplete`), identificador precargado con `generico` y una ayuda que cambia según la categoría exista o no (ESP-13 Regla 4). Para la categoría `vigilancia` aparecen sobre el área de texto los placeholders de ESP-08 como botones que se insertan en el cursor. Palabras de alerta con `mat-chip-grid`. El interruptor Activa se bloquea si es el único genérico de la categoría. **Probar prompt** abre un diálogo con el texto renderizado y los valores de ejemplo resaltados; no llama al LLM.
- **Detalle:** plantilla con placeholders resaltados, datos, fuentes que la usan, tabla de versiones (vigente + historial) y auditoría.
- **Bloqueos:** eliminar o desactivar el último `generico` → diálogo "la categoría se quedaría sin plantilla de respaldo" (Caso 2).

### Canales: email y Slack (ESP-10, ESP-11)
- **Email:** cabecera azul con el periodo y totales por prioridad, un bloque por aplicación y, dentro, las alertas ordenadas por prioridad con borde de color, enlace a la noticia, componente, repositorios, fecha efectiva, indicadores y enlaces/comando para valorar.
- **Slack:** alerta P1 inmediata y alerta de digest con botones **Útil** (primario), **Ruido** y **Resuelta**. Ruido abre un modal con el motivo (lista cerrada de ESP-11 Regla 2) y comentario opcional. Tras valorar, los botones se sustituyen por "✅ Valorada como … por @usuario".

## Datos y API

El prototipo usa `data.js`, con nombres alineados a la API de las especificaciones (`/api/news-sources`, `/api/prompt-templates`, `/api/auth/me`). Para las pantallas de consulta harán falta endpoints de lectura que aún no figuran en las especificaciones:

| Pantalla | Endpoint de lectura necesario |
| --- | --- |
| Inventario | `GET/POST /api/applications`, `PUT /api/applications/{key}`, `PATCH /api/applications/{key}/enabled`, `POST /api/applications/{key}/repositories`, `PUT`/`PATCH …/repositories/{owner}/{name}` (el token viaja solo en `POST` y en `PUT …/token`, nunca en respuestas) y `POST /api/applications/sync` |
| Catálogo | `GET/POST /api/catalog/components`, `PUT /api/catalog/components/{id}`, `PATCH /api/catalog/components/{id}/active` y totales |
| Alertas | `GET /api/alerts` y `POST /api/alerts/review` (masivo) |
| Actividad | `GET /api/process-runs` |
| Resumen | `GET /api/summary` (o componer los anteriores) |

## Decisiones pendientes

1. **Marcar revisadas (ESP-09):** el prototipo deja las alertas en un estado "Revisada". Hay que decidir si es un estado nuevo o equivale a una valoración concreta de ESP-11 (útil, ruido o resuelta).
2. **Detalle de alerta, componente y ejecución:** se proponen como paneles laterales de solo lectura; ninguna especificación los pide expresamente.
3. **Resumen:** pantalla propuesta como ruta por defecto; no figura en las especificaciones.
4. **Endpoints de lectura** de la tabla anterior: añadirlos a las especificaciones correspondientes.
