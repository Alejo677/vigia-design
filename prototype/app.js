/* OneWatch — prototipo navegable.
 * Router por hash cuyas rutas coinciden 1:1 con las rutas previstas en app.routes.ts
 * (ver README). Sin dependencias: se abre con doble clic en index.html. */
(function () {
  'use strict';
  const D = window.OW_DATA;
  const app = document.getElementById('app');
  const OW = (window.OW = {});

  /* ======================= Utilidades ======================= */
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = (n) => String(n).padStart(2, '0');
  const fmt = (iso) => { if (!iso) return '—'; const d = new Date(iso); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const fmtDay = (iso) => { if (!iso) return '—'; const d = new Date(iso); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`; };
  const dur = (s) => (s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${pad(s % 60)} s`);
  const nowIso = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 19); };
  const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
  const norm = (s) => String(s || '').toLowerCase();

  const P = {
    dashboard: 'M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z',
    apps: 'M4 8h4V4H4v4zm6 12h4v-4h-4v4zm-6 0h4v-4H4v4zm0-6h4v-4H4v4zm6 0h4v-4h-4v4zm6-10v4h4V4h-4zm-6 4h4V4h-4v4zm6 6h4v-4h-4v4zm0 6h4v-4h-4v4z',
    catalog: 'M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-1 9H9V9h10v2zm-4 4H9v-2h6v2zm4-8H9V5h10v2z',
    bell: 'M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z',
    rss: 'M6.18 15.64a2.18 2.18 0 0 1 2.18 2.18C8.36 19 7.38 20 6.18 20 5 20 4 19 4 17.82a2.18 2.18 0 0 1 2.18-2.18M4 4.44A15.56 15.56 0 0 1 19.56 20h-2.83A12.73 12.73 0 0 0 4 7.27V4.44m0 5.66a9.9 9.9 0 0 1 9.9 9.9h-2.83A7.07 7.07 0 0 0 4 12.93V10.1z',
    prompt: 'M20 4H4c-1.11 0-2 .9-2 2v12c0 1.1.89 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.89-2-2-2zm0 14H4V8h16v10zm-2-1h-6v-2h6v2zM7.5 17l-1.41-1.41L8.67 13l-2.59-2.59L7.5 9l4 4-4 4z',
    history: 'M13 3a9 9 0 0 0-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42A8.954 8.954 0 0 0 13 21a9 9 0 0 0 0-18zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z',
    sync: 'M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46A7.93 7.93 0 0 0 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74A7.93 7.93 0 0 0 4 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z',
    add: 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z',
    search: 'M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
    more: 'M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z',
    edit: 'M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z',
    delete: 'M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z',
    eye: 'M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z',
    check: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z',
    power: 'M13 3h-2v10h2V3zm4.83 2.17-1.42 1.42A6.92 6.92 0 0 1 19 12c0 3.87-3.13 7-7 7A6.995 6.995 0 0 1 7.58 6.58L6.17 5.17A8.932 8.932 0 0 0 3 12a9 9 0 0 0 18 0c0-2.74-1.23-5.18-3.17-6.83z',
    play: 'M8 5v14l11-7z',
    logout: 'M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z',
    moon: 'M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 0 1-4.4 2.26 5.403 5.403 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z',
    menu: 'M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z',
    back: 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z',
    close: 'M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z',
    open: 'M19 19H5V5h7V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z',
    warning: 'M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z',
    error: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z',
    info: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z',
    chevron: 'M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z',
    expand: 'M16.59 8.59 12 13.17 7.41 8.59 6 10l6 6 6-6z',
    map: 'M20.5 3l-.16.03L15 5.1 9 3 3.36 4.9c-.21.07-.36.25-.36.48V20.5c0 .28.22.5.5.5l.16-.03L9 18.9l6 2.1 5.64-1.9c.21-.07.36-.25.36-.48V3.5c0-.28-.22-.5-.5-.5zM15 19l-6-2.11V5l6 2.11V19z',
    mail: 'M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z',
    chat: 'M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 9h12v2H6V9zm8 5H6v-2h8v2zm4-6H6V6h12v2z',
    doneall: 'M18 7l-1.41-1.41-6.34 6.34 1.41 1.41L18 7zm4.24-1.41L11.66 16.17 7.48 12l-1.41 1.41L11.66 19l12-12-1.42-1.41zM.41 13.41 6 19l1.41-1.41L1.83 12 .41 13.41z',
    lock: 'M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z',
    upload: 'M9 16h6v-6h4l-7-7-7 7h4v6zm-4 2h14v2H5v-2z',
    star: 'M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z',
    eyeLogo: 'M12 5C6.5 5 2.3 8.6 1 12c1.3 3.4 5.5 7 11 7s9.7-3.6 11-7c-1.3-3.4-5.5-7-11-7zm0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm0-6a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
  };
  const icon = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
  const msLogo = '<svg width="20" height="20" viewBox="0 0 21 21" aria-hidden="true"><rect x="1" y="1" width="9" height="9" fill="#f25022"/><rect x="11" y="1" width="9" height="9" fill="#7fba00"/><rect x="1" y="11" width="9" height="9" fill="#00a4ef"/><rect x="11" y="11" width="9" height="9" fill="#ffb900"/></svg>';

  /* ---------- Etiquetas de dominio ---------- */
  const SRC_TYPES = { rss_atom: 'RSS/Atom', github_releases: 'Releases de GitHub', pypi_releases: 'Versiones de PyPI' };
  const SRC_STATUS = { pending: ['Pendiente de validar', ''], ok: ['Operativa', 'ok'], error: ['En error', 'error'] };
  const srcChip = (s) => `<span class="chip ${SRC_STATUS[s][1]}">${SRC_STATUS[s][0]}</span>`;
  const ALERT_STATUS = { nueva: 'info', notificada: '', revisada: 'ok', 'útil': 'ok', ruido: 'warn', resuelta: 'ok' };
  const alertChip = (s) => `<span class="chip ${ALERT_STATUS[s] ?? ''}">${s[0].toUpperCase() + s.slice(1)}</span>`;
  const RUN_RESULT = { ok: ['Correcto', 'ok'], warning: ['Con avisos', 'warn'], error: ['Error', 'error'] };
  const runChip = (r) => `<span class="chip ${RUN_RESULT[r][1]}">${RUN_RESULT[r][0]}</span>`;
  const critChip = (c) => `<span class="chip plain ${c === 'alta' ? 'error' : c === 'media' ? 'warn' : ''}">${c[0].toUpperCase() + c.slice(1)}</span>`;
  const prio = (p) => `<span class="prio ${p.toLowerCase()}">${p}</span>`;

  /* ======================= Overlays: menú, diálogo, drawer, snackbar ======================= */
  let menuEl = null;
  function closeMenu() { if (menuEl) { menuEl.remove(); menuEl = null; } }
  OW.menu = (ev, items) => {
    ev.stopPropagation(); closeMenu();
    const r = ev.currentTarget.getBoundingClientRect();
    menuEl = document.createElement('div'); menuEl.className = 'menu'; menuEl.setAttribute('role', 'menu');
    items.forEach((it) => {
      if (it === '-') { menuEl.appendChild(document.createElement('hr')); return; }
      const b = document.createElement('button'); b.setAttribute('role', 'menuitem');
      if (it.danger) b.className = 'danger';
      b.innerHTML = `${icon(it.icon)}${esc(it.label)}`;
      b.onclick = () => { closeMenu(); it.action(); };
      menuEl.appendChild(b);
    });
    document.body.appendChild(menuEl);
    const w = menuEl.offsetWidth, h = menuEl.offsetHeight;
    menuEl.style.left = Math.max(8, Math.min(r.right - w, innerWidth - w - 8)) + 'px';
    menuEl.style.top = (r.bottom + h + 8 > innerHeight ? r.top - h - 4 : r.bottom + 4) + 'px';
  };
  document.addEventListener('click', closeMenu);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeMenu(); closeOverlay(); } });

  let overlayEl = null;
  function closeOverlay() { if (overlayEl) { overlayEl.remove(); overlayEl = null; } }
  OW.close = closeOverlay;
  function dialog({ title, tone, body, actions, wide }) {
    closeOverlay();
    overlayEl = document.createElement('div'); overlayEl.className = 'scrim';
    overlayEl.onclick = (e) => { if (e.target === overlayEl) closeOverlay(); };
    const ic = tone ? icon(tone === 'error' ? 'error' : tone === 'warn' ? 'warning' : 'info', tone) : '';
    overlayEl.innerHTML = `<div class="dialog ${wide ? 'wide' : ''}" role="dialog" aria-modal="true"><h2>${ic}${esc(title)}</h2><div class="body">${body}</div><div class="foot"></div></div>`;
    const foot = overlayEl.querySelector('.foot');
    actions.forEach((a) => { const b = document.createElement('button'); b.className = 'btn ' + (a.cls || ''); b.textContent = a.label; b.onclick = () => { if (a.keepOpen !== true) closeOverlay(); a.action && a.action(); }; foot.appendChild(b); });
    document.body.appendChild(overlayEl);
    const f = overlayEl.querySelector('input,select,textarea') || foot.lastChild; f && f.focus();
  }
  function drawer(title, html) {
    closeOverlay();
    overlayEl = document.createElement('div'); overlayEl.className = 'scrim clear';
    overlayEl.onclick = (e) => { if (e.target === overlayEl) closeOverlay(); };
    overlayEl.innerHTML = `<aside class="drawer" role="dialog" aria-modal="true"><div class="drawer-head"><h2>${title}</h2><button class="icon-btn" onclick="OW.close()" aria-label="Cerrar">${icon('close')}</button></div><div class="drawer-body">${html}</div></aside>`;
    document.body.appendChild(overlayEl);
  }
  let snackT;
  function snack(msg, actionLabel, action) {
    document.querySelectorAll('.snack').forEach((n) => n.remove()); clearTimeout(snackT);
    const s = document.createElement('div'); s.className = 'snack'; s.setAttribute('role', 'status');
    s.innerHTML = `<span>${esc(msg)}</span>`;
    if (actionLabel) { const b = document.createElement('button'); b.textContent = actionLabel; b.onclick = () => { s.remove(); action(); }; s.appendChild(b); }
    document.body.appendChild(s); snackT = setTimeout(() => s.remove(), 4500);
  }

  /* ======================= Tema claro / oscuro ======================= */
  OW.toggleTheme = () => {
    const root = document.documentElement;
    const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.theme = dark ? 'light' : 'dark';
    try { localStorage.setItem('ow-theme', root.dataset.theme); } catch (e) { /* sin almacenamiento */ }
  };
  try { const t = localStorage.getItem('ow-theme'); if (t) document.documentElement.dataset.theme = t; } catch (e) { /* noop */ }

  /* ======================= Shell ======================= */
  const NAV = [
    ['Espacio de trabajo', [['resumen', 'Resumen', '#/resumen', 'dashboard'], ['inventario', 'Inventario', '#/inventario', 'apps'], ['catalogo', 'Catálogo', '#/catalogo', 'catalog'], ['alertas', 'Alertas', '#/alertas', 'bell']]],
    ['Maestros', [['fuentes', 'Fuentes de noticias', '#/maestros/fuentes', 'rss'], ['plantillas', 'Plantillas de prompt', '#/maestros/plantillas', 'prompt']]],
    ['Sistema', [['actividad', 'Actividad', '#/sistema/actividad', 'history']]],
  ];
  function shell(active, crumbs, content) {
    const p1 = D.alerts.filter((a) => a.priority === 'P1' && ['nueva', 'notificada'].includes(a.status)).length;
    const nav = NAV.map(([g, items]) => `<div class="nav-group">${g}</div>` + items.map(([k, l, h, ic]) =>
      `<a href="${h}" class="${k === active ? 'active' : ''}" ${k === active ? 'aria-current="page"' : ''}>${icon(ic)}<span>${l}</span>${k === 'alertas' && p1 ? `<span class="badge" title="Alertas P1 sin revisar">${p1}</span>` : ''}</a>`).join('')).join('');
    const ini = D.user.name.split(' ').map((w) => w[0]).slice(0, 2).join('');
    return `<div class="shell" id="shell">
      <nav class="sidenav" aria-label="Menú principal">
        <div class="brand"><span class="brand-mark">${icon('eyeLogo', 'sm')}</span><span class="brand-name">OneWatch</span></div>
        <div class="nav">${nav}</div>
        <div class="sidenav-foot"><a href="#/_mapa" style="display:inline-flex;gap:8px;align-items:center">${icon('map', 'sm')}Mapa del prototipo</a><div style="margin-top:6px">Vigilancia tecnológica de IA · MVP</div></div>
      </nav>
      <div class="main">
        <header class="toolbar">
          <button class="icon-btn menu-btn" aria-label="Abrir menú" onclick="document.getElementById('shell').classList.toggle('nav-open')">${icon('menu')}</button>
          <div class="crumbs">${crumbs.map((c, i) => (i === crumbs.length - 1 ? `<b>${esc(c)}</b>` : `<span>${esc(c)}</span>${icon('chevron', 'sm')}`)).join('')}</div>
          <span class="spacer"></span>
          <button class="icon-btn" onclick="OW.toggleTheme()" title="Cambiar tema claro/oscuro" aria-label="Cambiar tema">${icon('moon')}</button>
          <div class="user">
            <span class="avatar" aria-hidden="true">${ini}</span><span class="uname">${esc(D.user.name)}</span>
            <a class="icon-btn" href="#/bienvenida" title="Cerrar sesión" aria-label="Cerrar sesión">${icon('logout')}</a>
          </div>
        </header>
        <main class="content" id="content">${content}</main>
      </div>
    </div>`;
  }
  const head = (title, desc, actions = '', back = '') =>
    `${back ? `<a class="back" href="${back[0]}">${icon('back', 'sm')}${esc(back[1])}</a>` : ''}<div class="page-head"><div><h1>${title}</h1>${desc ? `<p>${desc}</p>` : ''}</div>${actions ? `<div class="actions">${actions}</div>` : ''}</div>`;
  const kpi = (label, value, hint = '', cls = '') => `<div class="card kpi ${cls}"><div class="label">${label}</div><div class="value">${value}</div>${hint ? `<div class="hint">${hint}</div>` : ''}</div>`;
  const sortTh = (st, key, label, fn, cls = '') => `<th class="sortable ${cls} ${st.sort === key ? 'sorted' : ''}" onclick="OW.${fn}('${key}')" aria-sort="${st.sort === key ? (st.dir > 0 ? 'ascending' : 'descending') : 'none'}">${label}<span class="arrow">${st.sort === key && st.dir < 0 ? '↓' : '↑'}</span></th>`;
  const cmp = (key, dir) => (a, b) => { const x = a[key] ?? '', y = b[key] ?? ''; return (typeof x === 'number' ? x - y : String(x).localeCompare(String(y), 'es')) * dir; };
  function pager(total, st, fn) {
    const pages = Math.max(1, Math.ceil(total / st.size)); if (st.page > pages) st.page = pages;
    const from = total ? (st.page - 1) * st.size + 1 : 0, to = Math.min(total, st.page * st.size);
    return `<div class="paginator"><span>Elementos por página: ${st.size}</span><span>${from}–${to} de ${total}</span>
      <button class="icon-btn" ${st.page <= 1 ? 'disabled' : ''} onclick="OW.${fn}(-1)" aria-label="Página anterior" style="transform:scaleX(-1)">${icon('chevron')}</button>
      <button class="icon-btn" ${st.page >= pages ? 'disabled' : ''} onclick="OW.${fn}(1)" aria-label="Página siguiente">${icon('chevron')}</button></div>`;
  }

  /* ======================= ESP-14: Bienvenida y Sin acceso ======================= */
  function viewWelcome() {
    return `<div class="auth"><div class="card auth-card">
      <div class="brand-mark">${icon('eyeLogo')}</div>
      <h1>OneWatch</h1>
      <p>Vigilancia tecnológica de los componentes de IA que usan tus aplicaciones.</p>
      <button class="ms-btn" onclick="location.hash='#/resumen'">${msLogo}Iniciar sesión con Microsoft</button>
      <div class="auth-foot">Acceso con tu cuenta corporativa (Microsoft Entra ID).<br>¿Sin acceso? <a href="#/sin-acceso">Ver pantalla de cuenta sin rol</a></div>
    </div></div>`;
  }
  function viewNoAccess() {
    return `<div class="auth"><div class="card auth-card">
      <div class="brand-mark" style="background:var(--ow-warning-soft);color:var(--ow-warning)">${icon('lock')}</div>
      <h1>No tienes acceso a OneWatch</h1>
      <p>Tu cuenta <b>pedro@acme.com</b> se ha identificado correctamente, pero no tiene asignado ningún rol de OneWatch. Solicítalo a un administrador.</p>
      <a class="btn stroked" href="#/bienvenida" style="width:100%">${icon('logout')}Cerrar sesión</a>
    </div></div>`;
  }

  /* ======================= Resumen ======================= */
  function viewSummary() {
    const open = D.alerts.filter((a) => ['nueva', 'notificada'].includes(a.status));
    const p1 = open.filter((a) => a.priority === 'P1').length;
    const cnt = { ok: 0, pending: 0, error: 0 }; D.sources.filter((s) => s.enabled).forEach((s) => cnt[s.status]++);
    const tot = cnt.ok + cnt.pending + cnt.error;
    const t = D.inventoryTotals;
    const recent = [...D.alerts].sort(cmp('detected', -1)).slice(0, 5);
    const runs = [...D.runs].sort(cmp('start', -1)).slice(0, 5);
    return head('Resumen', 'Estado general del inventario, las alertas y los procesos.') +
      `<div class="kpis">
        ${kpi(`${icon('apps', 'sm')}Aplicaciones activas`, t.applications, `${t.repositories} repositorios · ${t.applicationsInactive} inactiva`)}
        ${kpi(`${icon('catalog', 'sm')}Componentes en uso`, t.components, `${t.pending} pendientes de catálogo`)}
        ${kpi(`${icon('bell', 'sm')}Alertas sin revisar`, open.length, `${p1} de prioridad P1`, p1 ? 'bad' : '')}
        ${kpi(`${icon('rss', 'sm')}Fuentes en error`, cnt.error, `de ${tot} fuentes activas`, cnt.error ? 'warn' : '')}
      </div>
      <div class="grid-3-1">
        <section class="card"><div class="card-head"><h2>Alertas recientes</h2><div class="actions"><a class="btn" href="#/alertas">Ver todas</a></div></div>
          <ul class="list">${recent.map((a) => `<li>${prio(a.priority)}<div class="grow"><div class="title">${esc(a.title)}</div><div class="cell-sub">${esc(a.apps.join(', '))} · <span class="mono">${esc(a.component)}</span></div></div><span class="cell-sub">${fmtDay(a.detected)}</span></li>`).join('')}</ul>
        </section>
        <div class="stack">
          <section class="card"><div class="card-head"><h2>Fuentes de noticias</h2><div class="actions"><a class="btn" href="#/maestros/fuentes">Abrir</a></div></div>
            <div class="card-body"><div class="bar" role="img" aria-label="${cnt.ok} operativas, ${cnt.pending} pendientes, ${cnt.error} en error">
              <span style="width:${(cnt.ok / tot) * 100}%;background:var(--ow-success)"></span><span style="width:${(cnt.pending / tot) * 100}%;background:var(--ow-neutral)"></span><span style="width:${(cnt.error / tot) * 100}%;background:var(--ow-danger)"></span></div>
              <div class="tags" style="margin-top:12px;gap:12px"><span class="chip ok">${cnt.ok} operativas</span><span class="chip">${cnt.pending} pendientes</span><span class="chip error">${cnt.error} en error</span></div></div>
          </section>
          <section class="card"><div class="card-head"><h2>Última actividad</h2><div class="actions"><a class="btn" href="#/sistema/actividad">Ver</a></div></div>
            <ul class="list">${runs.map((r) => `<li><div class="grow"><div class="title">${esc(D.processes[r.process])}</div><div class="cell-sub">${fmt(r.start)} · ${dur(r.dur)}</div></div>${runChip(r.result)}</li>`).join('')}</ul>
          </section>
        </div>
      </div>`;
  }

  /* ======================= ESP-01/02/03/05: Inventario ======================= */
  const invSt = { q: '', crit: '', active: '', open: new Set(['chatbot']) };
  const KEY_RE = /^[a-z0-9][a-z0-9_-]*$/;
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const REPO_RE = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
  const findApp = (k) => D.applications.find((a) => a.key === k);
  function invTotals() {
    const act = D.applications.filter((a) => a.active);
    const repos = [...new Set(act.flatMap((a) => a.repos))].filter((r) => D.repositories[r].active);
    return { apps: act.length, inactive: D.applications.length - act.length, repos: repos.length, noAccess: repos.filter((r) => D.repositories[r].access !== 'ok').length };
  }
  function viewInventory() {
    const t = D.inventoryTotals, k = invTotals();
    const last = D.runs.filter((r) => r.process === 'sync-apps').sort(cmp('start', -1))[0];
    return head('Inventario', 'Aplicaciones y repositorios de GitHub que las componen. Se dan de alta y se mantienen desde esta pantalla; <b>Sincronizar</b> solo comprueba el acceso a los repositorios.',
      `<button class="btn stroked" id="sync-btn" onclick="OW.sync()">${icon('sync')}Sincronizar</button><a class="btn flat" href="#/inventario/aplicaciones/nueva">${icon('add')}Nueva aplicación</a>`) +
      `<div class="banner">${icon('info')}<div>Última sincronización: <b>${fmt(last.start)}</b> (${last.origin}) — ${esc(last.summary)} <a href="#/sistema/actividad">Ver en Actividad</a></div></div>
      <div class="kpis">
        ${kpi('Aplicaciones', k.apps, `+${k.inactive} inactiva${k.inactive === 1 ? '' : 's'}`)}
        ${kpi('Repositorios', k.repos, `${k.noAccess} sin acceso`)}
        ${kpi('Componentes', t.components, 'SBOM (ESP-02) + modelos de IA (ESP-03)')}
        ${kpi('Pendientes', t.pending, 'Sin resolver en el catálogo · <span class="mono">list-unresolved</span>', 'warn')}
      </div>
      <section class="card">
        <div class="filters">
          <div class="search">${icon('search', 'sm')}<input class="field" placeholder="Buscar aplicación, contacto o repositorio" value="${esc(invSt.q)}" oninput="OW.invF('q',this.value)" aria-label="Buscar"></div>
          <select class="field" onchange="OW.invF('crit',this.value)" aria-label="Criticidad"><option value="">Criticidad: todas</option>${['alta', 'media', 'baja'].map((c) => `<option ${invSt.crit === c ? 'selected' : ''} value="${c}">${c[0].toUpperCase() + c.slice(1)}</option>`).join('')}</select>
          <select class="field" onchange="OW.invF('active',this.value)" aria-label="Estado"><option value="">Estado: todos</option><option value="1" ${invSt.active === '1' ? 'selected' : ''}>Activas</option><option value="0" ${invSt.active === '0' ? 'selected' : ''}>Inactivas</option></select>
          <span class="count" id="inv-count"></span>
        </div>
        <div class="table-wrap"><table class="t"><thead><tr><th style="width:36px"></th><th>Aplicación</th><th>Correo de contacto</th><th>Criticidad</th><th class="num">Repos</th><th>Modelos IA</th><th>Estado</th><th>Última sincronización</th><th></th></tr></thead><tbody id="inv-body"></tbody></table></div>
      </section>`;
  }
  function invRefresh() {
    const q = norm(invSt.q);
    const rows = D.applications.filter((a) => (!invSt.crit || a.criticality === invSt.crit) && (!invSt.active || String(+a.active) === invSt.active) &&
      (!q || [a.key, a.name, a.contact, ...a.repos].some((x) => norm(x).includes(q))));
    document.getElementById('inv-count').textContent = `${rows.length} aplicaciones`;
    document.getElementById('inv-body').innerHTML = rows.length ? rows.map((a) => {
      const open = invSt.open.has(a.key);
      const main = `<tr class="clickable ${a.active ? '' : 'dim'}" onclick="OW.invToggle('${a.key}')" aria-expanded="${open}">
        <td>${icon(open ? 'expand' : 'chevron', 'sm')}</td>
        <td><div class="cell-title">${esc(a.name)}</div><div class="cell-sub mono">${esc(a.key)}</div></td>
        <td>${a.contact ? esc(a.contact) : '<span class="muted">Sin contacto</span>'}</td>
        <td>${critChip(a.criticality)}</td><td class="num">${a.repos.length}</td>
        <td>${(a.models || []).length}${(a.models || []).some((m) => !resolveModel(m.name)) ? ` <span class="tag warn">${a.models.filter((m) => !resolveModel(m.name)).length} sin catálogo</span>` : ''}</td>
        <td>${a.active ? '<span class="chip ok">Activa</span>' : '<span class="chip">Inactiva</span>'}</td>
        <td>${fmt(a.lastSync)}</td>
        <td class="act" onclick="event.stopPropagation()"><button class="icon-btn" aria-label="Acciones de ${esc(a.key)}" onclick="OW.appMenu(event,'${a.key}')">${icon('more')}</button></td></tr>`;
      const repoRows = a.repos.map((r) => { const x = D.repositories[r]; return `<tr class="${x.active ? '' : 'dim'}"><td class="mono">${esc(r)}</td><td class="mono">${esc(x.branch || 'por defecto')}</td>
          <td>${x.active ? '<span class="chip ok plain">Activo</span>' : '<span class="chip plain">Inactivo</span>'}</td>
          <td>${x.access === 'ok' ? '<span class="chip ok">Con acceso</span>' : x.access === 'pending' ? '<span class="chip">Pendiente</span>' : '<span class="chip error">Sin acceso</span>'}</td>
          <td>${x.sbom === 'ok' ? '<span class="chip ok">Disponible</span>' : x.sbom === 'unavailable' ? '<span class="chip warn">SBOM no disponible</span>' : '<span class="muted">—</span>'}</td>
          <td class="num">${x.deps}</td>
          <td class="act"><button class="icon-btn" aria-label="Acciones de ${esc(r)}" onclick="OW.repoMenu(event,'${a.key}','${r}')">${icon('more')}</button></td></tr>`; }).join('');
      const sub = open ? `<tr class="sub"><td></td><td colspan="8" style="padding:0 16px 12px">${a.repos.length ? `
        <table class="t" style="border:1px solid var(--ow-border);border-radius:10px;overflow:hidden"><thead><tr><th>Repositorio</th><th>Rama</th><th>Estado</th><th>Acceso</th><th>SBOM</th><th class="num">Dependencias</th><th></th></tr></thead><tbody>${repoRows}</tbody></table>` :
        `<div class="empty" style="padding:20px;border:1px dashed var(--ow-border-strong);border-radius:10px">Esta aplicación aún no tiene repositorios y no genera inventario.</div>`}
        <button class="btn" style="margin-top:8px" onclick="OW.repoForm('${a.key}')">${icon('add')}Agregar repositorio</button></td></tr>` : '';
      return main + sub;
    }).join('') : `<tr><td colspan="9" class="empty">No hay aplicaciones con estos filtros.</td></tr>`;
  }
  OW.invF = (k, v) => { invSt[k] = v; invRefresh(); };
  OW.invToggle = (k) => { invSt.open.has(k) ? invSt.open.delete(k) : invSt.open.add(k); invRefresh(); };
  OW.appMenu = (ev, key) => {
    const a = findApp(key);
    OW.menu(ev, [
      { label: 'Editar', icon: 'edit', action: () => (location.hash = `#/inventario/aplicaciones/${key}/editar`) },
      { label: a.active ? 'Desactivar' : 'Activar', icon: 'power', action: () => OW.appToggle(key) },
      { label: 'Agregar repositorio', icon: 'add', action: () => OW.repoForm(key) },
    ]);
  };
  OW.repoMenu = (ev, key, repo) => {
    const x = D.repositories[repo];
    OW.menu(ev, [
      { label: 'Editar', icon: 'edit', action: () => OW.repoForm(key, repo) },
      { label: x.active ? 'Desactivar' : 'Activar', icon: 'power', action: () => { x.active = !x.active; touch(x); render(); snack(`Repositorio ${repo} ${x.active ? 'activado' : 'desactivado'}`); } },
    ]);
  };
  OW.appToggle = (key) => { const a = findApp(key); a.active = !a.active; touch(a); render(); snack(`Aplicación ${key} ${a.active ? 'activada' : 'desactivada'}. Su histórico se conserva.`); };
  OW.sync = () => {
    const b = document.getElementById('sync-btn'); b.disabled = true; b.innerHTML = `${icon('sync')}Sincronizando…`;
    setTimeout(() => {
      const repos = Object.entries(D.repositories).filter(([, x]) => x.active);
      repos.forEach(([n, x]) => { if (x.access === 'pending') x.access = /legacy|private/.test(n) ? 'no-access' : 'ok'; });
      const noAcc = repos.filter(([, x]) => x.access !== 'ok').length;
      D.runs.unshift({ id: 'R-' + Date.now(), process: 'sync-apps', origin: 'Web', start: nowIso(), dur: 8, result: noAcc ? 'warning' : 'ok', summary: `${repos.length} repositorios comprobados · ${repos.length - noAcc} con acceso · ${noAcc} sin acceso.` });
      render(); snack(`Sincronización completada: ${repos.length} repositorios, ${noAcc} sin acceso`, 'Ver actividad', () => (location.hash = '#/sistema/actividad'));
    }, 1200);
  };

  /* ---- Formulario de aplicación (alta y edición) ---- */
  function viewAppForm(key) {
    const edit = !!key; const a = edit ? findApp(key) : null; if (edit && !a) return notFound();
    const v = a || { key: '', name: '', contact: '', criticality: 'media', active: true };
    formCtx = { kind: 'app', edit, orig: a, models: a ? (a.models = a.models || []) : [] };
    const ff = (id, label, req, control, hint, cls = '') => `<div class="ff ${cls}" id="ff-${id}"><label for="f-${id}">${label}${req ? '<span class="req">*</span>' : ''}</label>${control}<div class="hint">${hint}</div><div class="err" id="err-${id}"></div></div>`;
    return head(edit ? 'Editar aplicación' : 'Nueva aplicación', edit ? `<span class="mono">${esc(key)}</span> · alta ${fmt(a.created)} (${esc(a.createdBy)}) · última modificación ${fmt(a.updated)} (${esc(a.updatedBy)})` : 'Los campos con * son obligatorios. Los repositorios se agregan después, desde la aplicación creada.', '', ['#/inventario', 'Inventario']) +
      `<form class="card" onsubmit="event.preventDefault();OW.appSave()" novalidate>
        <div class="card-body"><div class="form">
          ${ff('key', 'Identificador (key)', true, `<input id="f-key" class="field mono" value="${esc(v.key)}" ${edit ? 'disabled' : ''} placeholder="chatbot" maxlength="64">`, edit ? 'No editable una vez creada la aplicación.' : 'Minúsculas, sin espacios. No se podrá cambiar.')}
          ${ff('name', 'Nombre', true, `<input id="f-name" class="field" value="${esc(v.name)}" maxlength="200" placeholder="Chatbot corporativo">`, 'Nombre visible de la aplicación.')}
          ${ff('contact', 'Correo de contacto', false, `<input id="f-contact" type="email" class="field" value="${esc(v.contact || '')}" placeholder="equipo@acme.com">`, 'Recibe el digest de alertas de esta aplicación (ESP-10).')}
          ${ff('crit', 'Criticidad', false, `<select id="f-crit" class="field" style="width:100%">${['alta', 'media', 'baja'].map((c) => `<option value="${c}" ${v.criticality === c ? 'selected' : ''}>${c[0].toUpperCase() + c.slice(1)}</option>`).join('')}</select>`, 'Por defecto media. Interviene en la prioridad de las alertas (ESP-09).')}
          <div class="ff"><label class="toggle"><input type="checkbox" id="f-active" ${v.active ? 'checked' : ''}><span class="track"></span>Activa</label><div class="hint">Una aplicación inactiva se conserva con su histórico, pero no se procesa ni genera alertas nuevas.</div></div>
          ${modelsSection()}
        </div></div>
        <div class="form-actions"><a class="btn" href="#/inventario">Cancelar</a><button type="submit" class="btn flat">Guardar</button></div>
      </form>`;
  }
  OW.appSave = () => {
    const g = (id) => document.getElementById('f-' + id);
    const v = { key: g('key').value.trim(), name: g('name').value.trim(), contact: g('contact').value.trim(), criticality: g('crit').value, active: g('active').checked };
    const { edit, orig } = formCtx; const e = {};
    if (!v.key) e.key = 'Obligatorio.'; else if (!KEY_RE.test(v.key)) e.key = 'Solo minúsculas, números, guiones y guion bajo, sin espacios.'; else if (!edit && findApp(v.key)) e.key = 'El identificador ya existe.';
    if (!v.name) e.name = 'Obligatorio.';
    if (v.contact && !EMAIL_RE.test(v.contact)) e.contact = 'Introduce una dirección de email válida.';
    ['key', 'name', 'contact'].forEach((k) => setErr(k, e[k]));
    if (Object.keys(e).length) { document.querySelector('.ff.invalid .field')?.focus(); return; }
    let a;
    if (edit) { a = orig; Object.assign(a, { name: v.name, contact: v.contact || null, criticality: v.criticality, active: v.active }); }
    else { a = { ...v, contact: v.contact || null, repos: [], models: formCtx.models, lastSync: null, created: nowIso(), createdBy: D.user.email }; D.applications.push(a); }
    touch(a); invSt.open.add(a.key);
    location.hash = '#/inventario';
    snack(edit ? `Aplicación ${a.key} guardada` : `Aplicación ${a.key} creada. Agrega ahora sus repositorios.`, edit ? null : 'Agregar repositorio', edit ? null : () => OW.repoForm(a.key));
  };

  /* ======================= ESP-03: Modelos de IA de la aplicación =======================
   * Sección del formulario de aplicación. En edición los cambios se guardan al momento;
   * en el alta quedan preparados y se guardan con la aplicación. */
  const normM = (x) => String(x || '').toLowerCase().replace(/[\s-]/g, '');   // normalización de alias de ESP-04
  function resolveModel(name) {
    const n = normM(name);
    const c = D.catalog.find((c) => c.type === 'modelo' && [c.id.split('/').pop(), ...c.aliases].some((x) => normM(x) === n));
    return c ? c.id : null;
  }
  const appLabel = () => (formCtx.edit ? formCtx.orig.name : (document.getElementById('f-name')?.value.trim() || 'la nueva aplicación'));
  function modelsSection() {
    const ms = formCtx.models;
    const rows = ms.map((m, i) => { const cid = resolveModel(m.name); return `<tr>
      <td><div class="cell-title mono">${esc(m.name)}</div></td>
      <td>${m.provider ? esc(m.provider) : '<span class="muted">—</span>'}</td>
      <td>${cid ? `<span class="chip ok">En catálogo</span><div class="cell-sub mono" style="margin-top:2px">${esc(cid)}</div>` : '<span class="chip warn">No está en el catálogo</span>'}</td>
      <td>${m.origin === 'manual' ? 'Manual' : `Importado de <span class="mono">${esc(m.origin)}</span>`}${m.evidence ? `<div class="cell-sub" style="max-width:280px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="${esc(m.evidence.fragment)}">línea ${m.evidence.line} · <span class="mono">${esc(m.evidence.fragment)}</span></div>` : ''}</td>
      <td>${fmt(m.updated)}<div class="cell-sub">${esc(m.updatedBy)}</div></td>
      <td class="act"><button type="button" class="icon-btn" aria-label="Acciones de ${esc(m.name)}" onclick="OW.modelMenu(event,${i})">${icon('more')}</button></td></tr>`; }).join('');
    const pend = ms.filter((m) => !resolveModel(m.name)).length;
    return `<div id="models-sec" class="full" style="border-top:1px solid var(--ow-border);margin:4px -20px 0;padding:20px 20px 0">
      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:flex-start;margin-bottom:12px">
        <div style="flex:1 1 320px"><h3 style="margin:0;font-size:16px">Modelos de IA <span class="tags" style="display:inline-flex;margin-left:6px;vertical-align:2px"><span class="tag">${ms.length}</span>${pend ? `<span class="tag warn">${pend} sin catálogo</span>` : ''}</span></h3>
        <div class="cell-sub" style="margin-top:2px">Modelos que usa la aplicación. Los que están en el catálogo generan usos y alertas; los demás cuentan como pendientes.${formCtx.edit ? '' : ' <b>Se guardarán junto con la aplicación.</b>'}</div></div>
        <button type="button" class="btn stroked" onclick="OW.importForm()">${icon('upload')}Importar archivo de configuración</button>
        <button type="button" class="btn stroked" onclick="OW.modelForm()">${icon('add')}Agregar modelo</button>
      </div>
      ${ms.length ? `<div class="table-wrap" style="border:1px solid var(--ow-border);border-radius:10px"><table class="t"><thead><tr><th>Modelo</th><th>Proveedor</th><th>Catálogo</th><th>Origen</th><th>Última modificación</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`
        : '<div class="empty" style="padding:24px;border:1px dashed var(--ow-border-strong);border-radius:10px">Esta aplicación aún no tiene modelos de IA registrados.</div>'}
    </div>`;
  }
  const modelsRefresh = () => { const el = document.getElementById('models-sec'); if (el) el.outerHTML = modelsSection(); };
  OW.modelMenu = (ev, i) => OW.menu(ev, [
    { label: 'Editar', icon: 'edit', action: () => OW.modelForm(i) },
    '-', { label: 'Eliminar', icon: 'delete', danger: true, action: () => OW.modelDelete(i) },
  ]);
  OW.modelForm = (i) => {
    const m = i == null ? null : formCtx.models[i];
    dialog({ title: m ? 'Editar modelo' : 'Agregar modelo', body: `
      <div class="ff" id="ff-mname" style="margin-bottom:16px"><label for="f-mname">Modelo<span class="req">*</span></label><input id="f-mname" class="field mono" maxlength="200" value="${esc(m ? m.name : '')}" placeholder="gpt-4o"><div class="hint">Nombre del modelo tal como lo usa la aplicación. Máximo 200 caracteres.</div><div class="err" id="err-mname"></div></div>
      <div class="ff" id="ff-mprov"><label for="f-mprov">Proveedor</label><input id="f-mprov" class="field" maxlength="100" value="${esc(m && m.provider ? m.provider : '')}" placeholder="openai"><div class="hint">Opcional. Máximo 100 caracteres.</div><div class="err" id="err-mprov"></div></div>
      ${m && m.origin !== 'manual' ? `<p class="cell-sub" style="margin:14px 0 0">Importado de <span class="mono">${esc(m.origin)}</span>. Al guardar se conservan el origen y la evidencia, y se vuelve a resolver contra el catálogo.</p>` : '<p class="cell-sub" style="margin:14px 0 0">Al guardar se resuelve contra el catálogo por su nombre normalizado.</p>'}`,
      actions: [{ label: 'Cancelar' }, { label: 'Guardar', cls: 'flat', keepOpen: true, action: () => OW.modelSave(i) }] });
  };
  OW.modelSave = (i) => {
    const name = document.getElementById('f-mname').value.trim(), provider = document.getElementById('f-mprov').value.trim();
    if (!name) return setErr('mname', 'Obligatorio.');
    if (formCtx.models.some((x, j) => j !== i && normM(x.name) === normM(name))) return setErr('mname', 'Este modelo ya está registrado en la aplicación.');
    closeOverlay();
    const stamp = { updated: nowIso(), updatedBy: D.user.email };
    if (i == null) formCtx.models.push({ name, provider: provider || null, origin: 'manual', created: stamp.updated, createdBy: stamp.updatedBy, ...stamp });
    else Object.assign(formCtx.models[i], { name, provider: provider || null }, stamp);
    modelsRefresh();
    const cid = resolveModel(name);
    snack(`Modelo ${name} guardado · ${cid ? `En catálogo (${cid})` : 'No está en el catálogo'}${formCtx.edit ? '' : ' · se guardará con la aplicación'}`);
  };
  OW.modelDelete = (i) => {
    const m = formCtx.models[i];
    dialog({ title: `¿Eliminar el modelo ${m.name} de ${appLabel()}?`, tone: 'error', body: '<p>El modelo dejará de figurar en la aplicación. Las alertas ya generadas se conservan con su componente y su evidencia.</p>',
      actions: [{ label: 'Cancelar' }, { label: 'Eliminar', cls: 'danger flat', action: () => { formCtx.models.splice(i, 1); modelsRefresh(); snack(`Modelo ${m.name} eliminado`); } }] });
  };

  /* ---- Importar archivo de configuración (anonimizar → detectar) ----
   * En la aplicación real ambos pasos los hace el backend con las plantillas de ESP-13
   * (anonimizacion-configuracion/generico y deteccion-modelos/generico). Aquí se simulan. */
  let imp = null;
  const IMP_WARN = 'Recomendamos ajustar tus archivos para que no tengan claves. Aun así, el archivo no se persistirá y se anonimizarán las claves identificadas.';
  const SAMPLES = {
    '.env': '# Configuración del chatbot\nOPENAI_API_KEY=sk-abc123def456ghi789\nOPENAI_MODEL=gpt-4o\nEMBEDDINGS_MODEL=text-embedding-3-small\nDATABASE_URL=postgres://chatbot:S3cret!@db.acme.local:5432/chatbot\nFALLBACK_MODEL=gpt-4.1\nLOG_LEVEL=info\n',
    'config.json': '{\n  "llm": {\n    "provider": "azure-openai",\n    "deployment": "gpt-4o",\n    "apiKey": "f3a9c2e1b7d84a0c9e6f",\n    "endpoint": "https://acme-openai.openai.azure.com/"\n  },\n  "embeddingModel": "text-embedding-3-small",\n  "summaries": { "model": "claude-sonnet-4", "token": "sk-ant-api03-XYZ987" }\n}\n',
  };
  const SENSITIVE = /(key|token|secret|password|passwd|pwd|credential|connection|conn_?str|database_url|dsn|auth|private)/i;
  function anonymize(text) {
    let n = 0;
    const out = text.split('\n').map((line) => {
      let l = line.replace(/^(\s*(?:export\s+)?([A-Za-z0-9_.-]+)\s*[=:]\s*)(["']?)(.+?)\3\s*$/, (all, pre, k, q, v) => (SENSITIVE.test(k) && v && v !== 'xxxx' ? (n++, `${pre}${q}xxxx${q}`) : all));
      l = l.replace(/("([^"]+)"\s*:\s*)"([^"]*)"/g, (all, pre, k, v) => (SENSITIVE.test(k) && v && v !== 'xxxx' ? (n++, `${pre}"xxxx"`) : all));
      l = l.replace(/\b(sk-[A-Za-z0-9_-]{6,}|github_pat_\w+|AKIA[0-9A-Z]{12,})\b/g, () => (n++, 'xxxx'));
      l = l.replace(/(\/\/[^:\s/]+:)([^@\s]+)(@)/g, (all, a, p, b) => (p === 'xxxx' ? all : (n++, `${a}xxxx${b}`)));
      return l;
    }).join('\n');
    return { text: out, count: n };
  }
  const MODEL_RE = /\b(gpt-[\w.-]*\w|claude-[\w.-]*\w|text-embedding-[\w-]*\w|mistral-[\w-]*\w|llama-?\d[\w.-]*\w|gemini-[\w.-]*\w|command-r[\w-]*)/gi;
  const provOf = (m) => (/^(gpt|text-embedding)/i.test(m) ? 'openai' : /^claude/i.test(m) ? 'anthropic' : /^mistral/i.test(m) ? 'mistral' : /^llama/i.test(m) ? 'meta' : /^gemini/i.test(m) ? 'google' : /^command/i.test(m) ? 'cohere' : null);
  function detect(text) {
    const seen = new Map();
    text.split('\n').forEach((line, i) => { for (const mm of line.matchAll(MODEL_RE)) { const k = normM(mm[1]); if (!seen.has(k)) seen.set(k, { name: mm[1], provider: provOf(mm[1]), line: i + 1, fragment: line.trim().slice(0, 200) }); } });
    return [...seen.values()];
  }
  const tplOk = (cat) => D.templates.some((t) => t.category === cat && t.identifier === 'generico' && t.enabled);
  const cfgError = (cat) => `<div class="result error" style="margin-top:16px">${icon('error', 'ico')}<div><b>Error de configuración</b><div>No hay ninguna plantilla activa <span class="mono">${cat} / generico</span>. Revísala en <a href="#/maestros/plantillas" onclick="OW.close()">Maestros › Plantillas de prompt</a>. No se ha procesado el archivo.</div></div></div>`;
  OW.importForm = () => {
    imp = { name: null, text: '', anon: null };
    dialog({ title: 'Importar archivo de configuración', wide: true, body: `
      <div class="banner warn" style="margin-bottom:16px">${icon('warning')}<div>${IMP_WARN}</div></div>
      <div id="imp-body"></div>
      <div class="foot" id="imp-foot" style="padding:16px 0 0"></div>`, actions: [] });
    impStep('pick');
  };
  function impStep(step, extra = '') {
    const body = document.getElementById('imp-body'), foot = document.getElementById('imp-foot');
    if (!body) return;
    const cancel = '<button type="button" class="btn" onclick="OW.close()">Cancelar</button>';
    if (step === 'pick') {
      body.innerHTML = `<div class="ff" id="ff-file"><label for="f-file">Archivo<span class="req">*</span></label>
        <input id="f-file" type="file" class="field" style="height:auto;padding:8px" onchange="OW.impPick(this.files[0])">
        <div class="hint">Un único archivo .json, .env* (.env, .env.example, .env.production…) o .md, de hasta 1 MB.</div><div class="err" id="err-file"></div></div>
        <div id="imp-sel" class="cell-sub" style="margin-top:8px">${imp.name ? `Seleccionado: <span class="mono">${esc(imp.name)}</span>` : 'Prototipo: <button type="button" class="btn" style="height:28px;padding:0 6px" onclick="OW.impSample(\'.env\')">usar .env de ejemplo</button> <button type="button" class="btn" style="height:28px;padding:0 6px" onclick="OW.impSample(\'config.json\')">usar config.json de ejemplo</button>'}</div>${extra}`;
      foot.innerHTML = `${cancel}<button type="button" class="btn flat" ${imp.name ? '' : 'disabled'} onclick="OW.impAnon()">Anonimizar</button>`;
    } else if (step === 'busy') {
      body.innerHTML = `<div class="result info">${icon('sync', 'ico')}<div><b>${extra}</b><div>El archivo solo se procesa en memoria y no se guarda.</div></div></div>`;
      foot.innerHTML = `<button type="button" class="btn" disabled>Cancelar</button>`;
    } else if (step === 'anon') {
      const hl = esc(imp.anon.text).replace(/xxxx/g, '<span class="ph" style="background:var(--ow-warning-soft);color:var(--ow-warning)">xxxx</span>');
      body.innerHTML = `<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px"><span class="mono" style="font-weight:500">${esc(imp.name)}</span><span class="chip ${imp.anon.count ? 'warn' : 'ok'}">${imp.anon.count} valor${imp.anon.count === 1 ? '' : 'es'} sustituido${imp.anon.count === 1 ? '' : 's'} por xxxx</span><span class="cell-sub">Solo lectura · no se guarda</span></div>
        <pre class="code" style="max-height:300px" aria-label="Contenido anonimizado">${hl}</pre>${extra}`;
      foot.innerHTML = `${cancel}<button type="button" class="btn flat" onclick="OW.impDetect()">${icon('search')}Detectar modelos</button>`;
    } else if (step === 'done') {
      body.innerHTML = extra;
      foot.innerHTML = '<button type="button" class="btn flat" onclick="OW.close()">Cerrar</button>';
    }
  }
  OW.impSample = (name) => { imp.name = name; imp.text = SAMPLES[name]; impStep('pick'); };
  OW.impPick = (file) => {
    imp.name = null; impStep('pick');
    if (!file) return;
    const okExt = /\.(json|md)$/i.test(file.name) || /^\.env(\..+)?$/i.test(file.name) || /\.env(\.[\w-]+)?$/i.test(file.name);
    const fail = (msg) => { impStep('pick'); setErr('file', msg); };
    if (!okExt) return fail('Solo se admiten archivos .json, .env* y .md.');
    if (file.size > 1024 * 1024) return fail('El archivo supera el tamaño máximo de 1 MB.');
    if (!file.size) return fail('El archivo está vacío.');
    const rd = new FileReader();
    rd.onload = () => { const t = String(rd.result); if (t.includes('\u0000')) return fail('El archivo no es de texto.'); if (!t.trim()) return fail('El archivo está vacío.'); imp.name = file.name; imp.text = t; impStep('pick'); };
    rd.readAsText(file);
  };
  OW.impAnon = () => {
    if (!tplOk('anonimizacion-configuracion')) return impStep('pick', cfgError('anonimizacion-configuracion'));
    impStep('busy', 'Anonimizando…');
    setTimeout(() => { imp.anon = anonymize(imp.text); impStep('anon'); }, 900);
  };
  OW.impDetect = () => {
    if (!tplOk('deteccion-modelos')) return impStep('anon', cfgError('deteccion-modelos'));
    impStep('busy', 'Detectando…');
    setTimeout(() => {
      const found = detect(imp.anon.text);
      const added = [], skipped = [];
      const stamp = { updated: nowIso(), updatedBy: D.user.email };
      found.forEach((f) => {
        if (formCtx.models.some((m) => normM(m.name) === normM(f.name))) { skipped.push(f.name); return; }
        formCtx.models.push({ name: f.name, provider: f.provider, origin: imp.name, evidence: { line: f.line, fragment: f.fragment }, created: stamp.updated, createdBy: stamp.updatedBy, ...stamp });
        added.push(f.name);
      });
      imp.text = ''; imp.anon = null;   // nada del archivo queda en memoria
      modelsRefresh();
      const pend = added.filter((n) => !resolveModel(n)).length;
      const li = (arr, withCat) => `<ul style="margin:6px 0 0;padding-left:20px">${arr.map((n) => `<li><span class="mono">${esc(n)}</span>${withCat ? (resolveModel(n) ? ' <span class="chip ok plain">En catálogo</span>' : ' <span class="chip warn plain">No está en el catálogo</span>') : ''}</li>`).join('')}</ul>`;
      let html;
      if (!found.length) html = `<div class="result info">${icon('info', 'ico')}<div><b>No se han detectado modelos</b><div>No se ha guardado nada.</div></div></div>`;
      else html = `<div class="result ${added.length ? 'ok' : 'info'}">${icon(added.length ? 'check' : 'info', 'ico')}<div style="flex:1">
          <b>${added.length ? `${added.length} modelo${added.length === 1 ? '' : 's'} agregado${added.length === 1 ? '' : 's'}` : 'No se ha guardado nada'}</b>${added.length ? `${pend ? ` · ${pend} no está${pend === 1 ? '' : 'n'} en el catálogo` : ''}${li(added, true)}` : ''}
          ${skipped.length ? `<div style="margin-top:10px"><b>${skipped.length} ya estaba${skipped.length === 1 ? '' : 'n'} registrado${skipped.length === 1 ? '' : 's'}</b> y no se agrega${skipped.length === 1 ? '' : 'n'}:${li(skipped, false)}</div>` : ''}</div></div>`;
      html += `<div class="banner" style="margin:14px 0 0">${icon('info')}<div>Los modelos que ya no uses debes eliminarlos manualmente.</div></div>`;
      impStep('done', html);
    }, 1100);
  };

  /* ---- Diálogo de repositorio (agregar y editar) ----
   * El token de acceso es de solo escritura: se ve únicamente mientras se escribe al agregar el
   * repositorio (o al reemplazarlo). Nunca se devuelve al front ni se puede consultar después. */
  const TOKEN_HINT = 'Token de GitHub de solo lectura (contents:read, metadata:read). Solo se ve mientras lo escribes: al guardar se almacena cifrado y no se podrá consultar de nuevo. Para cambiarlo habrá que introducir un token nuevo.';
  const tokenInput = (label) => `<div class="ff" id="ff-token" style="margin-bottom:16px"><label for="f-token">${label}<span class="req">*</span></label>
      <div style="position:relative"><input id="f-token" type="password" class="field mono" autocomplete="new-password" spellcheck="false" placeholder="github_pat_…" style="padding-right:44px">
      <button type="button" class="icon-btn" id="tok-eye" aria-label="Mostrar token" aria-pressed="false" style="position:absolute;right:1px;top:1px;width:36px;height:36px" onclick="OW.tokVis()">${icon('eye', 'sm')}</button></div>
      <div class="hint">${TOKEN_HINT}</div><div class="err" id="err-token"></div></div>`;
  OW.tokVis = () => { const i = document.getElementById('f-token'), b = document.getElementById('tok-eye'); const show = i.type === 'password'; i.type = show ? 'text' : 'password'; b.setAttribute('aria-pressed', String(show)); b.setAttribute('aria-label', show ? 'Ocultar token' : 'Mostrar token'); };
  OW.repoForm = (key, repo) => {
    const a = findApp(key); const x = repo ? D.repositories[repo] : null;
    const others = repo ? D.applications.filter((o) => o.key !== key && o.repos.includes(repo)).map((o) => o.key) : [];
    const tokenBlock = repo ? `<div class="ff" id="ff-token" style="margin-bottom:16px"><label>Token de acceso</label>
        <div id="tok-box" style="display:flex;align-items:center;gap:12px;padding:10px 12px;border:1px solid var(--ow-border);border-radius:var(--ow-radius-sm);background:var(--ow-surface-2)">${icon('lock', 'sm')}
          <div style="flex:1;min-width:0"><div class="mono">••••••••••••••••</div><div class="cell-sub">Configurado el ${fmt(x.tokenSetAt || '2026-09-20T09:00:00')} por ${esc(x.tokenSetBy || 'alejo@acme.com')}. No se puede consultar.</div></div>
          <button type="button" class="btn stroked" onclick="OW.tokReplace()">Reemplazar token</button></div>
        <div class="hint">Por seguridad el token no se muestra. Si lo reemplazas, el nuevo token sustituirá al actual al guardar.</div></div>`
      : `<div id="tok-wrap">${tokenInput('Token de acceso')}</div><div id="tok-shared" class="banner" style="display:none;margin-bottom:16px">${icon('lock')}<div>Este repositorio ya existe en el sistema y tiene un token configurado: se asociará con ese mismo token. Para cambiarlo, edita el repositorio y usa <b>Reemplazar token</b>.</div></div>`;
    dialog({ title: repo ? 'Editar repositorio' : `Agregar repositorio a ${a.name}`, body: `
      <div class="ff" id="ff-repo" style="margin-bottom:16px"><label for="f-repo">Repositorio<span class="req">*</span></label><input id="f-repo" class="field mono" value="${esc(repo || '')}" ${repo ? 'disabled' : 'oninput="OW.repoCheck()"'} placeholder="owner/nombre"><div class="hint">${repo ? 'No editable una vez agregado.' + (others.length ? ` También pertenece a: ${others.join(', ')}.` : '') : 'Formato owner/nombre. Si ya existe en el sistema se asocia sin duplicarlo.'}</div><div class="err" id="err-repo"></div></div>
      <div class="ff" id="ff-branch" style="margin-bottom:16px"><label for="f-branch">Rama</label><input id="f-branch" class="field mono" value="${esc(x && x.branch !== '—' && x.branch !== 'por defecto' ? x.branch : '')}" placeholder="rama por defecto"><div class="hint">Si no se indica se usa la rama por defecto del repositorio.</div><div class="err" id="err-branch"></div></div>
      ${tokenBlock}
      <div class="ff"><label class="toggle"><input type="checkbox" id="f-ractive" ${!x || x.active ? 'checked' : ''}><span class="track"></span>Activo</label><div class="hint">Solo se procesa si está activo y pertenece al menos a una aplicación activa.</div></div>`,
      actions: [{ label: 'Cancelar' }, { label: repo ? 'Guardar' : 'Agregar', cls: 'flat', keepOpen: true, action: () => OW.repoSave(key, repo) }] });
  };
  OW.repoCheck = () => {
    const n = document.getElementById('f-repo').value.trim(); const shared = !!D.repositories[n];
    document.getElementById('tok-wrap').style.display = shared ? 'none' : '';
    document.getElementById('tok-shared').style.display = shared ? '' : 'none';
  };
  OW.tokReplace = () => {
    const box = document.getElementById('ff-token');
    box.outerHTML = tokenInput('Nuevo token de acceso').replace('<div class="err" id="err-token"></div></div>', '<div class="err" id="err-token"></div><button type="button" class="btn" style="margin-top:4px;padding:0 8px" onclick="OW.tokCancel()">No reemplazar</button></div>');
    document.getElementById('f-token').focus();
  };
  OW.tokCancel = () => { const r = document.querySelector('.dialog #f-repo').value; const k = D.applications.find((o) => o.repos.includes(r)).key; OW.repoForm(k, r); };
  OW.repoSave = (key, repo) => {
    const a = findApp(key);
    const name = repo || document.getElementById('f-repo').value.trim();
    const branch = document.getElementById('f-branch').value.trim();
    const active = document.getElementById('f-ractive').checked;
    const tokEl = document.getElementById('f-token'); const token = tokEl ? tokEl.value.trim() : '';
    if (!repo) {
      if (!name) return setErr('repo', 'Obligatorio.');
      if (!REPO_RE.test(name)) return setErr('repo', 'Formato owner/nombre, por ejemplo acme/chatbot-api.');
      if (a.repos.includes(name)) return setErr('repo', 'Este repositorio ya está asociado a esta aplicación.');
      setErr('repo');
      if (!D.repositories[name] && !token) return setErr('token', 'Obligatorio para un repositorio nuevo.');
    } else if (tokEl && !token) return setErr('token', 'Introduce el nuevo token o pulsa «No reemplazar».');
    closeOverlay();
    // El valor del token se envía al backend y no se guarda en el front: solo quedan fecha y usuario.
    const stamp = { tokenSetAt: nowIso(), tokenSetBy: D.user.email };
    if (repo) {
      const x = D.repositories[repo]; Object.assign(x, { branch: branch || 'por defecto', active }, token ? stamp : {});
      if (token) x.access = /invalid|caducado/.test(token) ? 'no-access' : 'ok';
      touch(x); render(); snack(token ? `Token de ${repo} reemplazado. El anterior deja de usarse y el nuevo ya no se podrá consultar.` : `Repositorio ${repo} guardado`); return;
    }
    const existed = !!D.repositories[name];
    if (!existed) {
      const ok = !/legacy|private/.test(name) && !/invalid|caducado/.test(token);
      D.repositories[name] = { branch: branch || 'por defecto', access: ok ? 'ok' : 'no-access', sbom: '—', deps: 0, active, lastSync: nowIso(), created: nowIso(), createdBy: D.user.email, ...stamp };
    }
    a.repos.push(name); touch(a); invSt.open.add(key); render();
    const acc = D.repositories[name].access === 'ok' ? 'con acceso en GitHub' : 'sin acceso en GitHub (revisa el token)';
    snack(existed ? `${name} ya existía en el sistema: se ha asociado a ${key} con su token actual` : `Repositorio ${name} agregado · ${acc}. El token ya no se podrá consultar.`);
  };

  /* ======================= ESP-04/05: Catálogo ======================= */
  const catSt = { q: '', type: '', active: '', sort: 'id', dir: 1 };
  function viewCatalog() {
    const t = D.catalogTotals;
    return head('Catálogo', 'Vocabulario común de componentes de IA con identificador canónico y alias. Se mantiene en <span class="mono">catalog.yaml</span> con <span class="mono">sync-catalog</span>.',
      `<span class="tag" style="align-self:center">MVP: alta por archivo</span><button class="btn flat" disabled title="No operativo en el MVP: el alta se hace en catalog.yaml + sync-catalog">${icon('add')}Nuevo componente</button>`) +
      `<div class="kpis">${kpi('Librerías', t.libraries)}${kpi('Modelos', t.models)}${kpi('Proveedores', t.providers)}${kpi('Sin resolver', t.unresolved, 'Usos sin componente (ESP-05)', 'warn')}</div>
      <section class="card">
        <div class="filters">
          <div class="search">${icon('search', 'sm')}<input class="field" placeholder="Buscar identificador, nombre o alias" value="${esc(catSt.q)}" oninput="OW.catF('q',this.value)" aria-label="Buscar"></div>
          <select class="field" onchange="OW.catF('type',this.value)" aria-label="Tipo"><option value="">Tipo: todos</option>${['librería', 'modelo', 'proveedor'].map((x) => `<option ${catSt.type === x ? 'selected' : ''}>${x}</option>`).join('')}</select>
          <select class="field" onchange="OW.catF('active',this.value)" aria-label="Estado"><option value="">Estado: todos</option><option value="1">Activos</option><option value="0">Inactivos</option></select>
          <span class="count" id="cat-count"></span>
        </div>
        <div class="table-wrap"><table class="t"><thead id="cat-head"></thead><tbody id="cat-body"></tbody></table></div>
      </section>`;
  }
  function catRefresh() {
    const q = norm(catSt.q).replace(/[\s-]/g, '');
    const rows = D.catalog.filter((c) => (!catSt.type || c.type === catSt.type) && (!catSt.active || String(+c.active) === catSt.active) &&
      (!q || [c.id, c.name, ...c.aliases].some((x) => norm(x).replace(/[\s-]/g, '').includes(q)))).sort(cmp(catSt.sort, catSt.dir));
    document.getElementById('cat-count').textContent = `${rows.length} componentes`;
    document.getElementById('cat-head').innerHTML = `<tr>${sortTh(catSt, 'id', 'Identificador canónico', 'catS')}${sortTh(catSt, 'name', 'Nombre', 'catS')}${sortTh(catSt, 'type', 'Tipo', 'catS')}<th>Proveedor</th><th>Alias</th>${sortTh(catSt, 'usage', 'Apps que lo usan', 'catS', 'num')}<th>Estado</th></tr>`;
    document.getElementById('cat-body').innerHTML = rows.map((c) => `<tr class="clickable ${c.active ? '' : 'dim'}" onclick="OW.catDetail('${c.id}')">
      <td class="mono">${esc(c.id)}</td><td class="cell-title">${esc(c.name)}</td><td><span class="tag">${c.type}</span></td>
      <td class="mono">${c.provider ? esc(c.provider.replace('provider:', '')) : '<span class="muted">—</span>'}</td>
      <td><div class="tags">${c.aliases.slice(0, 2).map((a) => `<span class="tag">${esc(a)}</span>`).join('')}${c.aliases.length > 2 ? `<span class="tag">+${c.aliases.length - 2}</span>` : ''}</div></td>
      <td class="num">${c.usage}</td><td>${c.active ? '<span class="chip ok">Activo</span>' : '<span class="chip">Inactivo</span>'}</td></tr>`).join('') || `<tr><td colspan="7" class="empty">Ningún componente coincide.</td></tr>`;
  }
  OW.catF = (k, v) => { catSt[k] = v; catRefresh(); };
  OW.catS = (k) => { catSt.dir = catSt.sort === k ? -catSt.dir : 1; catSt.sort = k; catRefresh(); };
  OW.catDetail = (id) => {
    const c = D.catalog.find((x) => x.id === id);
    const apps = D.alerts.filter((a) => a.component === id).flatMap((a) => a.apps);
    drawer(esc(c.name), `<dl class="dl" style="grid-template-columns:150px 1fr">
      <dt>Identificador</dt><dd class="mono">${esc(c.id)}</dd><dt>Tipo</dt><dd>${c.type}</dd>
      ${c.provider ? `<dt>Proveedor</dt><dd class="mono">${esc(c.provider)}</dd>` : ''}${c.family ? `<dt>Familia</dt><dd class="mono">${esc(c.family)}</dd>` : ''}
      ${c.docs ? `<dt>Documentación</dt><dd><a href="${esc(c.docs)}" target="_blank" rel="noopener">${esc(c.docs)}</a></dd>` : ''}
      <dt>Alias</dt><dd><div class="tags">${c.aliases.map((a) => `<span class="tag">${esc(a)}</span>`).join('')}</div></dd>
      <dt>Usado en</dt><dd>${c.usage} aplicaciones${apps.length ? ` (${[...new Set(apps)].join(', ')})` : ''}</dd>
      <dt>Estado</dt><dd>${c.active ? 'Activo' : 'Inactivo (eliminado del archivo, conserva usos)'}</dd></dl>
      <div class="banner" style="margin-top:20px">${icon('info')}<div>Solo consulta. Para cambiar este componente edita <span class="mono">catalog.yaml</span> y ejecuta <span class="mono">sync-catalog</span>.</div></div>`);
  };

  /* ======================= ESP-09: Alertas ======================= */
  const alSt = { tab: 'todas', q: '', prio: '', event: '', app: '', sel: new Set(), page: 1, size: 10, sort: 'detected', dir: -1 };
  const isOpen = (a) => ['nueva', 'notificada'].includes(a.status);
  function viewAlerts() {
    const n = { todas: D.alerts.length, criticas: D.alerts.filter((a) => a.priority === 'P1').length, sin: D.alerts.filter(isOpen).length };
    const events = [...new Set(D.alerts.map((a) => a.event))];
    return head('Alertas', 'Noticias clasificadas que afectan a componentes en uso, una por noticia y aplicación. La valoración individual (útil, ruido, resuelta) se hace desde Slack o CLI.',
      `<button class="btn flat" id="al-mark" onclick="OW.alMark()" disabled>${icon('doneall')}Marcar revisadas</button>`) +
      `<section class="card">
        <div class="tabs" role="tablist">${[['todas', 'Todas', n.todas], ['criticas', 'Críticas', n.criticas], ['sin', 'Sin revisar', n.sin]].map(([k, l, c]) => `<button role="tab" aria-selected="${alSt.tab === k}" class="${alSt.tab === k ? 'active' : ''}" onclick="OW.alTab('${k}')">${l}<span class="n">${c}</span></button>`).join('')}</div>
        <div class="filters">
          <div class="search">${icon('search', 'sm')}<input class="field" placeholder="Buscar noticia o componente" value="${esc(alSt.q)}" oninput="OW.alF('q',this.value)" aria-label="Buscar"></div>
          <select class="field" onchange="OW.alF('prio',this.value)" aria-label="Prioridad"><option value="">Prioridad: todas</option><option>P1</option><option>P2</option><option>P3</option></select>
          <select class="field" onchange="OW.alF('event',this.value)" aria-label="Tipo de evento"><option value="">Tipo de evento: todos</option>${events.map((e) => `<option>${e}</option>`).join('')}</select>
          <select class="field" onchange="OW.alF('app',this.value)" aria-label="Aplicación"><option value="">Aplicación: todas</option>${D.applications.filter((a) => a.active).map((a) => `<option value="${a.key}">${esc(a.name)}</option>`).join('')}</select>
        </div>
        <div class="table-wrap"><table class="t"><thead id="al-head"></thead><tbody id="al-body"></tbody></table></div>
        <div id="al-pager"></div>
      </section>`;
  }
  function alRows() {
    const q = norm(alSt.q);
    return D.alerts.filter((a) => (alSt.tab === 'todas' || (alSt.tab === 'criticas' ? a.priority === 'P1' : isOpen(a))) &&
      (!alSt.prio || a.priority === alSt.prio) && (!alSt.event || a.event === alSt.event) && (!alSt.app || a.apps.includes(alSt.app)) &&
      (!q || norm(a.title + ' ' + a.component).includes(q))).sort(cmp(alSt.sort, alSt.dir));
  }
  function alRefresh() {
    const all = alRows(); const rows = all.slice((alSt.page - 1) * alSt.size, alSt.page * alSt.size);
    const allSel = rows.length && rows.every((a) => alSt.sel.has(a.id));
    document.getElementById('al-head').innerHTML = `<tr><th class="check"><input type="checkbox" aria-label="Seleccionar página" ${allSel ? 'checked' : ''} onclick="OW.alSelAll(this.checked)"></th>${sortTh(alSt, 'priority', 'Prioridad', 'alS')}<th>Noticia</th><th>Componente · evento</th><th>Alcance</th>${sortTh(alSt, 'detected', 'Detectada', 'alS')}<th>Estado</th></tr>`;
    document.getElementById('al-body').innerHTML = rows.map((a) => `<tr class="clickable" onclick="OW.alDetail('${a.id}')">
      <td class="check" onclick="event.stopPropagation()"><input type="checkbox" aria-label="Seleccionar ${a.id}" ${alSt.sel.has(a.id) ? 'checked' : ''} onclick="OW.alSel('${a.id}',this.checked)"></td>
      <td>${prio(a.priority)}</td>
      <td style="max-width:420px"><div class="cell-title">${esc(a.title)}</div><div class="tags" style="margin-top:4px"><span class="cell-sub mono">${esc(a.source)}</span>${a.flags.map((f) => `<span class="tag warn">${esc(f)}</span>`).join('')}</div></td>
      <td><div class="mono">${esc(a.component)}</div><div class="cell-sub">${esc(a.event)}${a.effective ? ` · efectiva ${fmtDay(a.effective)}` : ''}</div></td>
      <td><div>${a.apps.map((k) => esc(D.applications.find((x) => x.key === k).name)).join(', ')}</div><div class="cell-sub">${a.repos.length} repositorio${a.repos.length > 1 ? 's' : ''}</div></td>
      <td>${fmt(a.detected)}</td><td>${alertChip(a.status)}</td></tr>`).join('') || `<tr><td colspan="7" class="empty">No hay alertas en esta vista.</td></tr>`;
    document.getElementById('al-pager').innerHTML = pager(all.length, alSt, 'alP');
    const m = document.getElementById('al-mark'); m.disabled = !alSt.sel.size; m.innerHTML = `${icon('doneall')}Marcar revisadas${alSt.sel.size ? ` (${alSt.sel.size})` : ''}`;
  }
  OW.alTab = (t) => { alSt.tab = t; alSt.page = 1; render(); };
  OW.alF = (k, v) => { alSt[k] = v; alSt.page = 1; alRefresh(); };
  OW.alS = (k) => { alSt.dir = alSt.sort === k ? -alSt.dir : (k === 'detected' ? -1 : 1); alSt.sort = k; alRefresh(); };
  OW.alP = (d) => { alSt.page += d; alRefresh(); };
  OW.alSel = (id, on) => { on ? alSt.sel.add(id) : alSt.sel.delete(id); alRefresh(); };
  OW.alSelAll = (on) => { alRows().slice((alSt.page - 1) * alSt.size, alSt.page * alSt.size).forEach((a) => (on ? alSt.sel.add(a.id) : alSt.sel.delete(a.id))); alRefresh(); };
  OW.alMark = () => {
    const n = alSt.sel.size;
    dialog({ title: `Marcar ${n} alerta${n > 1 ? 's' : ''} como revisada${n > 1 ? 's' : ''}`, body: '<p>Equivale a ejecutar <span class="mono">rate-alert</span> sobre cada alerta seleccionada. La valoración útil / ruido / resuelta sigue haciéndose desde Slack o CLI.</p>',
      actions: [{ label: 'Cancelar' }, { label: 'Marcar revisadas', cls: 'flat', action: () => { D.alerts.forEach((a) => alSt.sel.has(a.id) && (a.status = 'revisada')); alSt.sel.clear(); render(); snack(`${n} alerta${n > 1 ? 's' : ''} marcada${n > 1 ? 's' : ''} como revisada${n > 1 ? 's' : ''}`); } }] });
  };
  OW.alDetail = (id) => {
    const a = D.alerts.find((x) => x.id === id);
    drawer(`${prio(a.priority)} <span style="margin-left:8px">${a.id}</span>`, `<h3 style="margin:0 0 12px;font-size:16px">${esc(a.title)}</h3>
      <dl class="dl" style="grid-template-columns:150px 1fr">
        <dt>Componente</dt><dd class="mono">${esc(a.component)}</dd><dt>Tipo de evento</dt><dd>${esc(a.event)}</dd><dt>Severidad</dt><dd>${esc(a.severity)}</dd>
        <dt>Fecha efectiva</dt><dd>${a.effective ? fmtDay(a.effective) : '—'}</dd><dt>Fuente</dt><dd><a href="#/maestros/fuentes/${a.source}" onclick="OW.close()">${esc(a.source)}</a></dd>
        <dt>Aplicaciones</dt><dd>${a.apps.join(', ')}</dd><dt>Repositorios</dt><dd>${a.repos.map((r) => `<div class="mono">${esc(r)}</div>`).join('')}</dd>
        <dt>Indicadores</dt><dd>${a.flags.length ? a.flags.map((f) => `<span class="tag warn">${esc(f)}</span>`).join(' ') : '—'}</dd>
        <dt>Detectada</dt><dd>${fmt(a.detected)}</dd><dt>Estado</dt><dd>${alertChip(a.status)}</dd></dl>
      <div class="banner" style="margin-top:20px">${icon('info')}<div>Para valorar esta alerta como útil, ruido o resuelta usa los botones del mensaje de Slack o <span class="mono">rate-alert ${a.id} &lt;valoración&gt;</span>.</div></div>`);
  };

  /* ======================= ESP-02: Actividad ======================= */
  const acSt = { q: '', proc: '', result: '', page: 1, size: 10 };
  function viewActivity() {
    const today = D.runs.filter((r) => r.start.slice(0, 10) === '2026-10-03');
    const k = { n: today.length, ok: today.filter((r) => r.result === 'ok').length, w: today.filter((r) => r.result === 'warning').length, avg: today.length ? Math.round(today.reduce((s, r) => s + r.dur, 0) / today.length) : 0 };
    return head('Actividad', 'Ejecuciones de los procesos programados y CLI. Solo lectura: complementa el resumen que imprime cada comando en consola.') +
      `<div class="kpis">${kpi('Procesos ejecutados hoy', k.n)}${kpi('Correctos', k.ok)}${kpi('Con avisos', k.w, '', k.w ? 'warn' : '')}${kpi('Tiempo medio', dur(k.avg))}</div>
      <section class="card">
        <div class="filters">
          <div class="search">${icon('search', 'sm')}<input class="field" placeholder="Buscar en el resumen" oninput="OW.acF('q',this.value)" aria-label="Buscar"></div>
          <select class="field" onchange="OW.acF('proc',this.value)" aria-label="Proceso"><option value="">Proceso: todos</option>${Object.entries(D.processes).map(([k2, v]) => `<option value="${k2}">${v}</option>`).join('')}</select>
          <select class="field" onchange="OW.acF('result',this.value)" aria-label="Resultado"><option value="">Resultado: todos</option><option value="ok">Correcto</option><option value="warning">Con avisos</option><option value="error">Error</option></select>
          <span class="count" id="ac-count"></span>
        </div>
        <div class="table-wrap"><table class="t"><thead><tr><th>Proceso</th><th>Origen</th><th>Inicio</th><th class="num">Duración</th><th>Resultado</th><th>Resumen</th></tr></thead><tbody id="ac-body"></tbody></table></div>
        <div id="ac-pager"></div>
      </section>`;
  }
  function acRefresh() {
    const q = norm(acSt.q);
    const all = D.runs.filter((r) => (!acSt.proc || r.process === acSt.proc) && (!acSt.result || r.result === acSt.result) && (!q || norm(r.summary).includes(q))).sort(cmp('start', -1));
    const rows = all.slice((acSt.page - 1) * acSt.size, acSt.page * acSt.size);
    document.getElementById('ac-count').textContent = `${all.length} ejecuciones`;
    document.getElementById('ac-body').innerHTML = rows.map((r) => `<tr class="clickable" onclick="OW.acDetail('${r.id}')">
      <td><div class="cell-title">${esc(D.processes[r.process])}</div><div class="cell-sub mono">${r.process}</div></td><td>${r.origin}</td><td>${fmt(r.start)}</td><td class="num">${dur(r.dur)}</td><td>${runChip(r.result)}</td>
      <td style="max-width:420px"><div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(r.summary)}</div></td></tr>`).join('') || `<tr><td colspan="6" class="empty">Sin ejecuciones.</td></tr>`;
    document.getElementById('ac-pager').innerHTML = pager(all.length, acSt, 'acP');
  }
  OW.acF = (k, v) => { acSt[k] = v; acSt.page = 1; acRefresh(); };
  OW.acP = (d) => { acSt.page += d; acRefresh(); };
  OW.acDetail = (id) => {
    const r = D.runs.find((x) => x.id === id);
    drawer(esc(D.processes[r.process]), `<dl class="dl" style="grid-template-columns:120px 1fr"><dt>Comando</dt><dd class="mono">${r.process}</dd><dt>Origen</dt><dd>${r.origin}</dd><dt>Inicio</dt><dd>${fmt(r.start)}</dd><dt>Duración</dt><dd>${dur(r.dur)}</dd><dt>Resultado</dt><dd>${runChip(r.result)}</dd></dl>
      <h3 style="font-size:14px;margin:20px 0 8px">Resumen de la ejecución</h3><pre class="code">${esc(r.summary.replace(/ · /g, '\n'))}</pre>`);
  };

  /* ======================= ESP-06: Fuentes de noticias ======================= */
  const srcSt = { q: '', type: '', status: '', enabled: '', sort: 'name', dir: 1, page: 1, size: 10 };
  const findSrc = (code) => D.sources.find((s) => s.code === code);
  const tplFor = (code) => D.templates.find((t) => t.category === 'vigilancia' && t.identifier === code);
  function feedCheck(url) {
    if (/openai\.com\/blog|404/.test(url)) return { ok: false, error: 'HTTP 404 Not Found' };
    if (/example\.com/.test(url)) return { ok: false, error: 'robots.txt prohíbe el acceso' };
    if (!/^https?:\/\//.test(url)) return { ok: false, error: 'URL no válida' };
    return { ok: true };
  }
  function viewSources() {
    return head('Fuentes de noticias', 'Feeds de proveedores y productos que alimentan la ingesta de noticias.', `<a class="btn flat" href="#/maestros/fuentes/nueva">${icon('add')}Nueva fuente</a>`) +
      `<section class="card">
        <div class="filters">
          <div class="search">${icon('search', 'sm')}<input class="field" placeholder="Buscar por identificador, nombre o URL" value="${esc(srcSt.q)}" oninput="OW.srcF('q',this.value)" aria-label="Buscar"></div>
          <select class="field" onchange="OW.srcF('type',this.value)" aria-label="Tipo"><option value="">Tipo: todos</option>${Object.entries(SRC_TYPES).map(([k, v]) => `<option value="${k}" ${srcSt.type === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
          <select class="field" onchange="OW.srcF('status',this.value)" aria-label="Estado"><option value="">Estado: todos</option>${Object.entries(SRC_STATUS).map(([k, v]) => `<option value="${k}" ${srcSt.status === k ? 'selected' : ''}>${v[0]}</option>`).join('')}</select>
          <select class="field" onchange="OW.srcF('enabled',this.value)" aria-label="Activa"><option value="">Activa: todas</option><option value="1" ${srcSt.enabled === '1' ? 'selected' : ''}>Sí</option><option value="0" ${srcSt.enabled === '0' ? 'selected' : ''}>No</option></select>
          <span class="count" id="src-count"></span>
        </div>
        <div class="table-wrap"><table class="t"><thead id="src-head"></thead><tbody id="src-body"></tbody></table></div>
        <div id="src-pager"></div>
      </section>`;
  }
  function srcRefresh() {
    const q = norm(srcSt.q);
    const all = D.sources.filter((s) => (!srcSt.type || s.type === srcSt.type) && (!srcSt.status || s.status === srcSt.status) && (!srcSt.enabled || String(+s.enabled) === srcSt.enabled) &&
      (!q || [s.code, s.name, s.url].some((x) => norm(x).includes(q)))).sort(cmp(srcSt.sort, srcSt.dir));
    const rows = all.slice((srcSt.page - 1) * srcSt.size, srcSt.page * srcSt.size);
    document.getElementById('src-count').textContent = `${all.length} fuentes`;
    document.getElementById('src-head').innerHTML = `<tr>${sortTh(srcSt, 'code', 'Identificador', 'srcS')}${sortTh(srcSt, 'name', 'Nombre', 'srcS')}${sortTh(srcSt, 'type', 'Tipo', 'srcS')}${sortTh(srcSt, 'freq', 'Frecuencia (h)', 'srcS', 'num')}${sortTh(srcSt, 'status', 'Estado', 'srcS')}${sortTh(srcSt, 'enabled', 'Activa', 'srcS')}${sortTh(srcSt, 'updated', 'Última modificación', 'srcS')}<th></th></tr>`;
    document.getElementById('src-body').innerHTML = rows.map((s) => `<tr class="clickable ${s.enabled ? '' : 'dim'}" onclick="location.hash='#/maestros/fuentes/${s.code}'">
      <td class="mono">${esc(s.code)}</td><td class="cell-title">${esc(s.name)}</td><td>${SRC_TYPES[s.type]}</td><td class="num">${s.freq}</td>
      <td>${srcChip(s.status)}</td><td>${s.enabled ? 'Sí' : 'No'}</td><td><div>${fmt(s.updated)}</div><div class="cell-sub">${esc(s.updatedBy)}</div></td>
      <td class="act" onclick="event.stopPropagation()"><button class="icon-btn" aria-label="Acciones de ${esc(s.code)}" onclick="OW.srcMenu(event,'${s.code}')">${icon('more')}</button></td></tr>`).join('') ||
      `<tr><td colspan="8" class="empty">Ninguna fuente coincide con la búsqueda.</td></tr>`;
    document.getElementById('src-pager').innerHTML = pager(all.length, srcSt, 'srcP');
  }
  OW.srcF = (k, v) => { srcSt[k] = v; srcSt.page = 1; srcRefresh(); };
  OW.srcS = (k) => { srcSt.dir = srcSt.sort === k ? -srcSt.dir : 1; srcSt.sort = k; srcRefresh(); };
  OW.srcP = (d) => { srcSt.page += d; srcRefresh(); };
  OW.srcMenu = (ev, code) => {
    const s = findSrc(code);
    OW.menu(ev, [
      { label: 'Ver detalle', icon: 'eye', action: () => (location.hash = `#/maestros/fuentes/${code}`) },
      { label: 'Editar', icon: 'edit', action: () => (location.hash = `#/maestros/fuentes/${code}/editar`) },
      { label: s.enabled ? 'Desactivar' : 'Activar', icon: 'power', action: () => OW.srcToggle(code) },
      { label: 'Validar ahora', icon: 'check', action: () => OW.srcValidate(code) }, '-',
      { label: 'Eliminar', icon: 'delete', danger: true, action: () => OW.srcDelete(code) },
    ]);
  };
  const touch = (o) => { o.updated = nowIso(); o.updatedBy = D.user.email; };
  OW.srcToggle = (code) => { const s = findSrc(code); s.enabled = !s.enabled; touch(s); render(); snack(`Fuente ${code} ${s.enabled ? 'activada' : 'desactivada'}`); };
  OW.srcValidate = (code) => {
    const s = findSrc(code); snack(`Validando ${code}…`);
    setTimeout(() => { const r = feedCheck(s.url); s.status = r.ok ? 'ok' : 'error'; s.lastError = r.error; render(); snack(r.ok ? `${code}: feed válido · Operativa` : `${code}: ${r.error} · En error`); }, 900);
  };
  OW.srcDelete = (code) => {
    const s = findSrc(code);
    if (s.news > 0) {
      dialog({ title: 'No se puede eliminar la fuente', tone: 'warn', body: `<p>La fuente <b class="mono">${esc(code)}</b> tiene <b>${s.news} noticias asociadas</b> y no puede eliminarse para conservar el histórico.</p><p>Puedes desactivarla: dejará de consultarse, pero se conservará con sus noticias.</p>`,
        actions: [{ label: 'Cancelar' }, ...(s.enabled ? [{ label: 'Desactivar fuente', cls: 'flat', action: () => OW.srcToggle(code) }] : [])] });
      return;
    }
    dialog({ title: '¿Eliminar la fuente?', tone: 'error', body: `<p>Se eliminará <b class="mono">${esc(code)}</b> de forma definitiva. No tiene noticias asociadas.</p>`,
      actions: [{ label: 'Cancelar' }, { label: 'Eliminar', cls: 'danger flat', action: () => { D.sources.splice(D.sources.indexOf(s), 1); location.hash = '#/maestros/fuentes'; snack(`Fuente ${code} eliminada`); } }] });
  };

  function viewSourceDetail(code) {
    const s = findSrc(code); if (!s) return notFound();
    const own = tplFor(code); const generic = tplFor('generico');
    const usesOwn = own && own.enabled;
    const personalize = own ? `#/maestros/plantillas/vigilancia/${code}/editar` : `#/maestros/plantillas/nueva?categoria=vigilancia&identificador=${code}`;
    return head(`${esc(s.name)} ${srcChip(s.status)}`, `<span class="mono">${esc(s.code)}</span>${s.enabled ? '' : ' · <b>Desactivada</b>'}`,
      `<button class="btn stroked" onclick="OW.srcValidate('${code}')">${icon('check')}Validar ahora</button>
       <button class="btn stroked" onclick="OW.srcToggle('${code}')">${icon('power')}${s.enabled ? 'Desactivar' : 'Activar'}</button>
       <button class="btn stroked danger" onclick="OW.srcDelete('${code}')">${icon('delete')}Eliminar</button>
       <a class="btn flat" href="#/maestros/fuentes/${code}/editar">${icon('edit')}Editar</a>`, ['#/maestros/fuentes', 'Fuentes de noticias']) +
      (s.status === 'error' ? `<div class="banner warn">${icon('warning')}<div>La última validación falló: <b>${esc(s.lastError || 'error desconocido')}</b>. Corrige la URL y guarda, o pulsa <b>Validar ahora</b>.</div></div>` : '') +
      `<div class="grid-3-1">
        <section class="card"><div class="card-head"><h2>Datos de la fuente</h2></div><div class="card-body"><dl class="dl">
          <dt>Identificador</dt><dd class="mono">${esc(s.code)}</dd><dt>Nombre</dt><dd>${esc(s.name)}</dd>
          <dt>URL</dt><dd><a href="${esc(s.url)}" target="_blank" rel="noopener" class="mono">${esc(s.url)}</a></dd>
          <dt>Tipo</dt><dd>${SRC_TYPES[s.type]}</dd><dt>Frecuencia de consulta</dt><dd>Cada ${s.freq} h</dd><dt>Activa</dt><dd>${s.enabled ? 'Sí' : 'No'}</dd>
          <dt>Filtro de inclusión</dt><dd class="mono">${s.include ? esc(s.include) : '<span class="muted">—</span>'}</dd>
          <dt>Filtro de exclusión</dt><dd class="mono">${s.exclude ? esc(s.exclude) : '<span class="muted">—</span>'}</dd>
          ${s.type !== 'rss_atom' ? `<dt>Incluir prereleases</dt><dd>${s.pre ? 'Sí' : 'No'}</dd>` : ''}
          <dt>Noticias asociadas</dt><dd>${s.news}</dd></dl></div></section>
        <div class="stack">
          <section class="card"><div class="card-head"><h2>Prompt de clasificación</h2></div><div class="card-body">
            <p style="margin:0 0 6px">${usesOwn ? 'Usa su <b>plantilla propia</b>:' : 'Usa la <b>plantilla genérica</b> de la categoría:'}</p>
            <p class="mono" style="margin:0 0 4px">${usesOwn ? `vigilancia / ${esc(code)} · v${own.version}` : `vigilancia / generico · v${generic.version}`}</p>
            ${own && !own.enabled ? `<p class="cell-sub" style="margin:0 0 4px">Tiene una plantilla propia desactivada (v${own.version}).</p>` : ''}
            <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px"><button type="button" class="btn flat" onclick="OW.ptOpen('${code}')">${icon('play')}Probar prompt</button><a class="btn stroked" href="${personalize}">${icon('edit')}Personalizar</a>
            <a class="btn" href="#/maestros/plantillas/vigilancia/${usesOwn ? code : 'generico'}">Ver plantilla</a></div>
            <p class="cell-sub" style="margin:10px 0 0">Probar prompt evalúa el prompt con las noticias reales del feed, sin guardar nada.</p></div></section>
          <section class="card"><div class="card-head"><h2>Auditoría</h2></div><div class="card-body"><dl class="dl" style="grid-template-columns:120px 1fr">
            <dt>Alta</dt><dd>${fmt(s.created)}<div class="cell-sub">${esc(s.createdBy)}</div></dd><dt>Modificación</dt><dd>${fmt(s.updated)}<div class="cell-sub">${esc(s.updatedBy)}</div></dd></dl></div></section>
        </div>
      </div>`;
  }

  /* ======================= BUG-03 / ESP-06: Probar prompt con noticias reales =======================
   * Ruta /maestros/fuentes/probar-prompt (sin código: la fuente puede no existir todavía).
   * Se abre desde el formulario de alta/edición (junto a Probar feed) o desde el detalle.
   * Recibe un borrador en memoria (en Angular: estado de navegación o un servicio, nunca la URL);
   * al recargar la página el borrador se pierde y se vuelve al alta.
   * Descarga las noticias del feed, aplica los filtros y ejecuta el prompt resuelto
   * (plantilla vigilancia/<identificador> o generico). No guarda nada. */
  const PT_MAX = 25;
  let ptDraft = null; // { src, back, backLabel, form, saved }
  const ptSt = { n: 10, results: null, running: false, total: 0, fail: null, fetched: 0, passed: 0 };
  const SEV_CHIP = { alta: 'error', media: 'warn', baja: 'info', informativa: '' };
  const ptReset = () => Object.assign(ptSt, { n: 10, results: null, running: false, total: 0, fail: null, fetched: 0, passed: 0 });
  function resolvedTpl(code) {
    const own = tplFor(code); const g = tplFor('generico');
    if (own && own.enabled) return { t: own, own: true };
    return { t: g, own: false, why: own ? 'disabled' : 'missing' };
  }
  OW.ptOpen = (code) => {
    if (code) {
      const s = findSrc(code);
      ptDraft = { src: { ...s }, back: `#/maestros/fuentes/${code}`, backLabel: 'Detalle de la fuente', form: false, saved: true };
    } else {
      const v = readSrcForm(); const e = {};
      if (!v.code) e.code = 'Indica el identificador: con él se busca la plantilla del prompt.'; else if (!SLUG.test(v.code)) e.code = 'Formato slug: minúsculas, números y guiones.';
      if (!v.url || !URL_PATTERNS[v.type][0].test(v.url)) e.url = `Introduce una URL válida para probar. ${URL_PATTERNS[v.type][1]}`;
      ['code', 'url'].forEach((k) => setErr(k, e[k]));
      if (Object.keys(e).length) { document.querySelector('.ff.invalid .field')?.focus(); return; }
      const { edit, orig } = formCtx;
      ptDraft = { src: { ...v, code: edit ? orig.code : v.code, status: edit ? orig.status : null }, back: location.hash, backLabel: edit ? 'Volver a la edición' : 'Volver al alta', form: true, saved: edit };
    }
    ptReset(); location.hash = '#/maestros/fuentes/probar-prompt';
  };
  function viewPromptTest() {
    const d = ptDraft; const s = d.src;
    const { t, own, why } = resolvedTpl(s.code);
    const filters = [s.include ? `incluye <span class="mono">${esc(s.include)}</span>` : '', s.exclude ? `excluye <span class="mono">${esc(s.exclude)}</span>` : '', s.type !== 'rss_atom' && !s.pre ? 'sin prereleases' : ''].filter(Boolean).join(' · ');
    return head('Probar prompt', 'Descarga las noticias del feed y muestra lo que devolvería el LLM con el prompt de clasificación de la fuente.', '', [d.back, d.backLabel]) +
      `<div style="display:flex;flex-wrap:wrap;gap:20px;align-items:flex-start">
        <aside style="flex:1 1 320px;max-width:400px;min-width:0;display:flex;flex-direction:column;gap:20px;position:sticky;top:76px">
          <section class="card"><div class="card-head"><h2>${esc(s.name || 'Fuente sin nombre')}</h2>${d.saved && s.status ? srcChip(s.status) : '<span class="chip">Sin guardar</span>'}</div><div class="card-body" style="padding-top:8px">
            <dl class="dl" style="grid-template-columns:130px 1fr">
              <dt>Identificador</dt><dd class="mono">${esc(s.code)}</dd><dt>Tipo</dt><dd>${SRC_TYPES[s.type]}</dd>
              <dt>URL</dt><dd class="mono" style="font-size:12px;word-break:break-all">${esc(s.url)}</dd>
              <dt>Filtros</dt><dd>${filters || '<span class="muted">—</span>'}</dd>
              <dt>Prompt aplicado</dt><dd>${own ? 'Plantilla propia' : 'Plantilla genérica'}<div class="mono" style="font-size:12px">vigilancia / ${esc(t.identifier)} · v${t.version}</div><a href="#/maestros/plantillas/vigilancia/${t.identifier}" style="font-size:13px">Ver plantilla</a></dd>
            </dl>
            ${own ? '' : `<div class="banner warn" style="margin:12px 0 0">${icon('warning')}<div>${why === 'disabled' ? `La plantilla <span class="mono">vigilancia / ${esc(s.code)}</span> está desactivada` : `No hay ninguna plantilla <span class="mono">vigilancia / ${esc(s.code)}</span>`}: se usa la <b>plantilla genérica</b>.</div></div>`}
          </div></section>
          <section class="card"><div class="card-body">
            <div class="ff" id="ff-ptn"><label for="f-ptn">Noticias a evaluar</label>
              <input id="f-ptn" type="number" min="1" max="${PT_MAX}" class="field" value="${ptSt.n}" ${ptSt.running ? 'disabled' : ''} oninput="OW.ptN(this.value)" style="width:120px">
              <div class="hint" id="pt-est"></div><div class="err" id="err-ptn"></div></div>
            <button type="button" class="btn flat" id="pt-run" style="width:100%;margin-top:16px" ${ptSt.running ? 'disabled' : ''} onclick="OW.ptRun()">${icon('play')}${ptSt.results || ptSt.fail ? 'Volver a evaluar' : 'Evaluar'}</button>
            <div class="banner" style="margin:16px 0 0">${icon('info')}<div>La prueba no guarda nada: ni la fuente, ni noticias, ni clasificaciones.</div></div>
          </div></section>
        </aside>
        <section class="card" style="flex:999 1 520px;min-width:0"><div class="card-head"><h2>Resultado de la evaluación</h2><span class="cell-sub" id="pt-sum" style="margin-left:auto"></span></div>
          <div class="card-body" id="pt-out"></div></section>
      </div>`;
  }
  function ptEstimate() {
    const el = document.getElementById('pt-est'); if (!el) return;
    el.innerHTML = `Las más recientes que pasan los filtros. De 1 a ${PT_MAX}; por defecto 10. Consumo estimado: ${(ptSt.n * 2).toLocaleString('es')}.000–${(ptSt.n * 6).toLocaleString('es')}.000 tokens de entrada.`;
  }
  OW.ptN = (v) => {
    const n = Number(v); const ok = Number.isInteger(n) && n >= 1 && n <= PT_MAX;
    setErr('ptn', ok ? '' : `Debe ser un número entero entre 1 y ${PT_MAX}.`);
    document.getElementById('pt-run').disabled = !ok; if (ok) { ptSt.n = n; ptEstimate(); }
  };
  const pct = (c) => `${Math.round(c * 100)} %`;
  function ptCard(x, i) {
    let status, body;
    if (x.err) { status = '<span class="chip error">Error de clasificación</span>'; body = `<p style="margin:8px 0 0;color:var(--ow-danger);font-size:13px">${esc(x.err)}</p>`; }
    else if (x.nr) { status = '<span class="chip">No relevante</span>'; body = `<p class="cell-sub" style="margin:8px 0 0">${esc(x.nr)}</p>`; }
    else {
      const r = x.r; const low = r.confidence < 0.5;
      status = low ? '<span class="chip warn">Revisar · confianza baja</span>' : '<span class="chip ok">Clasificada</span>';
      body = `<dl class="dl" style="grid-template-columns:140px 1fr;margin-top:6px">
        <dt>Componentes</dt><dd><div class="tags">${r.comps.map(([id, ver]) => `<span class="tag mono" style="font-size:12px">${esc(id)}${ver ? ` <b style="margin-left:4px">${esc(ver)}</b>` : ''}</span>`).join('')}</div></dd>
        <dt>Tipo de evento</dt><dd>${esc(r.event)}</dd>
        <dt>Severidad</dt><dd><span class="chip plain ${SEV_CHIP[r.severity]}">${esc(r.severity)}</span></dd>
        <dt>Fecha efectiva</dt><dd>${r.effective ? fmtDay(r.effective) : '<span class="muted">—</span>'}</dd>
        <dt>Confianza</dt><dd style="display:flex;align-items:center;gap:10px"><span class="bar" style="width:120px"><span style="width:${r.confidence * 100}%;background:${low ? 'var(--ow-warning)' : 'var(--ow-success)'}"></span></span>${pct(r.confidence)}</dd>
        <dt>Resumen</dt><dd>${esc(r.summary)}</dd></dl>`;
    }
    const short = x.short ? ` · <span class="chip plain warn" title="El feed solo trae un extracto breve: la clasificación puede ser menos fiable." style="height:20px;font-size:11px">Contenido corto</span>` : '';
    return `<article style="padding:14px 0;border-top:${i ? '1px solid var(--ow-border)' : '0'}">
      <div style="display:flex;flex-wrap:wrap;gap:8px 12px;align-items:flex-start"><div style="flex:1 1 260px;min-width:0"><div class="cell-title">${esc(x.title)}</div><div class="cell-sub">${fmtDay(x.date)}${short}</div></div>${status}</div>${body}</article>`;
  }
  function ptRender() {
    const out = document.getElementById('pt-out'), sum = document.getElementById('pt-sum'); if (!out) return;
    const back = `<a href="${ptDraft.back}">${ptDraft.form ? 'Volver al formulario' : 'Editar la fuente'}</a>`;
    if (ptSt.fail && ptSt.fail.kind === 'download') { sum.textContent = ''; out.innerHTML = `<div class="result error">${icon('error', 'ico')}<div><b>No se han podido descargar las noticias del feed</b><div>${esc(ptSt.fail.msg)}</div><div style="margin-top:6px">Revisa la URL y el tipo. ${back}</div></div></div>`; return; }
    if (ptSt.fail && ptSt.fail.kind === 'filters') { sum.textContent = `${ptSt.fetched} descargadas · 0 pasan los filtros`; out.innerHTML = `<div class="result warn">${icon('warning', 'ico')}<div><b>Ninguna noticia pasa los filtros</b><div>Se han descargado ${ptSt.fetched} noticias del feed, pero los filtros de inclusión, exclusión o prereleases las descartan todas. Ajusta los filtros. ${back}</div></div></div>`; return; }
    if (!ptSt.results && !ptSt.running) { out.innerHTML = `<div class="empty">Pulsa <b>Evaluar</b> para descargar el feed y ejecutar el prompt con las ${ptSt.n} noticias más recientes.</div>`; sum.textContent = ''; return; }
    if (!ptSt.results) { sum.textContent = ''; out.innerHTML = `<div class="result info">${icon('sync', 'ico')}<div><b>Descargando las noticias del feed…</b></div></div>`; return; }
    const rs = ptSt.results;
    const k = { ok: rs.filter((x) => x.r && x.r.confidence >= 0.5).length, rev: rs.filter((x) => x.r && x.r.confidence < 0.5).length, nr: rs.filter((x) => x.nr).length, err: rs.filter((x) => x.err).length };
    sum.innerHTML = `${rs.length}${ptSt.running ? ` de ${ptSt.total}` : ''} evaluadas · ${k.ok} clasificadas · ${k.rev} revisar · ${k.nr} no relevantes · ${k.err} errores`;
    out.innerHTML = `<p class="cell-sub" style="margin:0 0 8px">${ptSt.fetched} noticias descargadas · ${ptSt.passed} pasan los filtros · se evalúan las ${ptSt.total} más recientes.</p>` +
      (ptSt.running ? `<div class="result info" style="margin-bottom:8px">${icon('sync', 'ico')}<div><b>Evaluando ${rs.length + 1} de ${ptSt.total}…</b><div class="bar" style="margin-top:8px;width:240px"><span style="width:${(rs.length / ptSt.total) * 100}%;background:var(--ow-primary)"></span></div></div></div>` : '') + rs.map(ptCard).join('');
  }
  OW.ptRun = () => {
    const s = ptDraft.src; const here = () => location.hash === '#/maestros/fuentes/probar-prompt';
    Object.assign(ptSt, { results: null, running: true, total: 0, fail: null });
    render();
    setTimeout(() => {
      if (!here()) { ptSt.running = false; return; }
      const chk = feedCheck(s.url);
      if (!chk.ok) { Object.assign(ptSt, { running: false, fail: { kind: 'download', msg: chk.error } }); render(); return; }
      const base = D.newsSamples[s.code] || (/openai\.com/.test(s.url) ? D.newsSamples['openai-blog'] : D.newsSamples['azure-updates']);
      const re = (r) => { try { return r ? new RegExp(r, 'i') : null; } catch (e) { return null; } };
      const inc = re(s.include), exc = re(s.exclude);
      const pool = base.filter((x) => (!inc || inc.test(x.title)) && (!exc || !exc.test(x.title)));
      ptSt.fetched = base.length; ptSt.passed = pool.length;
      if (!pool.length) { Object.assign(ptSt, { running: false, fail: { kind: 'filters' } }); render(); return; }
      ptSt.total = Math.min(ptSt.n, pool.length); ptSt.results = [];
      ptRender();
      const step = () => {
        if (!here()) { ptSt.running = false; return; }
        ptSt.results.push(pool[ptSt.results.length]);
        if (ptSt.results.length >= ptSt.total) { ptSt.running = false; render(); snack(`Evaluación terminada: ${ptSt.total} noticias. No se ha guardado nada.`); return; }
        ptRender(); setTimeout(step, 350);
      };
      setTimeout(step, 350);
    }, 700);
  };

  let formCtx = null;
  function viewSourceForm(code) {
    const edit = !!code; const s = edit ? findSrc(code) : null; if (edit && !s) return notFound();
    let v = s || { code: '', name: '', url: '', type: 'rss_atom', freq: 24, enabled: true, include: '', exclude: '', pre: false };
    // BUG-03: al volver de Probar prompt se recupera lo que se había escrito.
    if (ptDraft && ptDraft.form && ptDraft.back === location.hash) { v = { ...v, ...ptDraft.src, code: edit ? s.code : ptDraft.src.code }; ptDraft = null; }
    formCtx = { kind: 'source', edit, orig: s };
    const ff = (id, label, req, control, hint, cls = '') => `<div class="ff ${cls}" id="ff-${id}"><label for="f-${id}">${label}${req ? '<span class="req">*</span>' : ''}</label>${control}<div class="hint">${hint}</div><div class="err" id="err-${id}"></div></div>`;
    return head(edit ? `Editar fuente` : 'Nueva fuente', edit ? `<span class="mono">${esc(code)}</span>` : 'Los campos con * son obligatorios.', '', edit ? [`#/maestros/fuentes/${code}`, 'Detalle de la fuente'] : ['#/maestros/fuentes', 'Fuentes de noticias']) +
      `<form class="card" onsubmit="event.preventDefault();OW.srcSave()" novalidate>
        <div class="card-body"><div class="form">
          ${ff('code', 'Identificador', true, `<input id="f-code" class="field mono" value="${esc(v.code)}" ${edit ? 'disabled' : ''} placeholder="langchain-releases" maxlength="64">`, edit ? 'No editable una vez creada la fuente.' : 'Formato slug: minúsculas, números y guiones.')}
          ${ff('name', 'Nombre', true, `<input id="f-name" class="field" value="${esc(v.name)}" maxlength="200">`, 'Máximo 200 caracteres.')}
          ${ff('type', 'Tipo', true, `<select id="f-type" class="field" style="width:100%" onchange="OW.srcTypeChange()">${Object.entries(SRC_TYPES).map(([k, l]) => `<option value="${k}" ${v.type === k ? 'selected' : ''}>${l}</option>`).join('')}</select>`, 'Determina el adaptador de la ingesta.')}
          ${ff('freq', 'Frecuencia de consulta (horas)', true, `<input id="f-freq" type="number" min="1" max="720" class="field" value="${v.freq}">`, 'Entre 1 y 720. Por defecto 24.')}
          ${ff('url', 'URL', true, `<input id="f-url" class="field mono" value="${esc(v.url)}" placeholder="https://…">`, '<span id="url-hint"></span>', 'full')}
          ${ff('include', 'Filtro de inclusión', false, `<input id="f-include" class="field mono" value="${esc(v.include)}" maxlength="500" placeholder="Expresión regular sobre el título">`, 'Si se informa, solo se ingieren las entradas cuyo título coincide.')}
          ${ff('exclude', 'Filtro de exclusión', false, `<input id="f-exclude" class="field mono" value="${esc(v.exclude)}" maxlength="500" placeholder="^VSCode Extension">`, 'Se descartan las entradas cuyo título coincide.')}
          <div class="ff"><label class="toggle"><input type="checkbox" id="f-enabled" ${v.enabled ? 'checked' : ''}><span class="track"></span>Activa</label><div class="hint">Las fuentes desactivadas no se consultan, pero se conservan.</div></div>
          <div class="ff" id="ff-pre"><label class="toggle"><input type="checkbox" id="f-pre" ${v.pre ? 'checked' : ''}><span class="track"></span>Incluir prereleases</label><div class="hint">alpha, beta, rc, dev, next. Por defecto no se ingieren.</div></div>
          <div class="full" id="test-result" aria-live="polite"></div>
        </div></div>
        <div class="form-actions"><div class="left" style="display:flex;flex-wrap:wrap;gap:8px"><button type="button" class="btn stroked" onclick="OW.srcTest()">${icon('play')}Probar feed</button><button type="button" class="btn stroked" onclick="OW.ptOpen()">${icon('play')}Probar prompt</button></div>
          <a class="btn" href="${edit ? `#/maestros/fuentes/${code}` : '#/maestros/fuentes'}">Cancelar</a><button type="submit" class="btn flat">Guardar</button></div>
      </form>`;
  }
  const URL_PATTERNS = {
    rss_atom: [/^https?:\/\/.+/, 'Cualquier feed RSS 2.0 o Atom (http/https).'],
    github_releases: [/^https:\/\/github\.com\/[^/\s]+\/[^/\s]+\/releases\.atom$/, 'Patrón: https://github.com/{owner}/{repo}/releases.atom'],
    pypi_releases: [/^https:\/\/pypi\.org\/rss\/project\/[^/\s]+\/releases\.xml$/, 'Patrón: https://pypi.org/rss/project/{paquete}/releases.xml'],
  };
  OW.srcTypeChange = () => {
    const t = document.getElementById('f-type').value;
    document.getElementById('ff-pre').style.display = t === 'rss_atom' ? 'none' : '';
    document.getElementById('url-hint').textContent = URL_PATTERNS[t][1];
  };
  function setErr(id, msg) { const f = document.getElementById('ff-' + id); if (!f) return; f.classList.toggle('invalid', !!msg); document.getElementById('err-' + id).textContent = msg || ''; }
  function readSrcForm() {
    const g = (id) => document.getElementById('f-' + id);
    return { code: g('code').value.trim(), name: g('name').value.trim(), url: g('url').value.trim(), type: g('type').value, freq: g('freq').value, enabled: g('enabled').checked, include: g('include').value, exclude: g('exclude').value, pre: g('pre').checked };
  }
  function validRegex(r) { try { new RegExp(r); return true; } catch (e) { return false; } }
  function validateSrc(v) {
    const { edit, orig } = formCtx; const e = {};
    if (!v.code) e.code = 'Obligatorio.'; else if (!SLUG.test(v.code)) e.code = 'Formato slug: minúsculas, números y guiones.'; else if (!edit && findSrc(v.code)) e.code = 'El identificador ya existe.'; else if (!edit && ['nueva', 'probar-prompt'].includes(v.code)) e.code = 'Identificador reservado por la aplicación.';
    if (!v.name) e.name = 'Obligatorio.';
    if (!v.url) e.url = 'Obligatorio.'; else if (!URL_PATTERNS[v.type][0].test(v.url)) e.url = `La URL no sigue el patrón del tipo. ${URL_PATTERNS[v.type][1]}`;
    else if (D.sources.some((s) => s !== orig && norm(s.url) === norm(v.url))) e.url = 'Ya existe una fuente con esta URL.';
    const f = Number(v.freq); if (!Number.isInteger(f) || f < 1 || f > 720) e.freq = 'Debe ser un número entero entre 1 y 720.';
    if (v.include && !validRegex(v.include)) e.include = 'Expresión regular no válida.';
    if (v.exclude && !validRegex(v.exclude)) e.exclude = 'Expresión regular no válida.';
    ['code', 'name', 'url', 'freq', 'include', 'exclude'].forEach((k) => setErr(k, e[k]));
    return Object.keys(e).length === 0;
  }
  OW.srcTest = () => {
    const v = readSrcForm(); const box = document.getElementById('test-result');
    if (!v.url || !URL_PATTERNS[v.type][0].test(v.url)) { setErr('url', `Introduce una URL válida para probar. ${URL_PATTERNS[v.type][1]}`); box.innerHTML = ''; return; }
    setErr('url'); box.innerHTML = `<div class="result info">${icon('sync', 'ico')}<div>Probando el feed… (no se guarda nada)</div></div>`;
    setTimeout(() => {
      const r = feedCheck(v.url);
      if (!r.ok) { box.innerHTML = `<div class="result error">${icon('error', 'ico')}<div><b>No se ha podido validar el feed</b><div>${esc(r.error)}</div></div></div>`; return; }
      let total = 25, pass = 25; if (v.type !== 'rss_atom' && !v.pre) pass -= 4; if (v.exclude) pass -= 3; if (v.include) pass = Math.min(pass, 9);
      const title = v.type === 'pypi_releases' ? `PyPI recent updates for ${v.url.split('/')[5]}` : v.type === 'github_releases' ? `Release notes from ${v.url.split('/')[4]}` : 'Feed de ejemplo';
      box.innerHTML = `<div class="result ok">${icon('check', 'ico')}<div><b>Feed válido</b><dl><dt>Título del feed</dt><dd>${esc(title)}</dd><dt>Entradas</dt><dd>${total}</dd><dt>Pasan los filtros</dt><dd>${pass} de ${total}</dd><dt>Última entrada</dt><dd>${fmt('2026-10-02T21:14:00')}</dd></dl></div></div>`;
    }, 800);
  };
  OW.srcSave = (force) => {
    const v = readSrcForm(); if (!validateSrc(v)) { document.querySelector('.ff.invalid .field')?.focus(); return; }
    const { edit, orig } = formCtx;
    const revalidate = !edit || orig.url !== v.url || orig.type !== v.type;
    const check = revalidate ? feedCheck(v.url) : { ok: orig.status !== 'error' };
    if (revalidate && !check.ok && !force) {
      dialog({ title: 'El feed no es válido', tone: 'warn', body: `<p>Al comprobar la URL se ha obtenido este error:</p><pre class="code">${esc(check.error)}</pre><p style="margin-top:12px">Puedes guardar igualmente (la fuente quedará <b>En error</b>) o volver al formulario para corregirla.</p>`,
        actions: [{ label: 'Corregir', action: () => document.getElementById('f-url').focus() }, { label: 'Guardar igualmente', cls: 'flat', action: () => OW.srcSave(true) }] });
      return;
    }
    const data = { ...v, freq: Number(v.freq), pre: v.type === 'rss_atom' ? false : v.pre };
    let s;
    if (edit) { s = orig; Object.assign(s, data, { code: orig.code }); } else { s = { ...data, news: 0, created: nowIso(), createdBy: D.user.email }; D.sources.push(s); }
    if (revalidate) { s.status = check.ok ? 'ok' : 'error'; s.lastError = check.error; }
    touch(s);
    location.hash = `#/maestros/fuentes/${s.code}`;
    snack(edit ? 'Fuente guardada' : `Fuente ${s.code} creada · ${SRC_STATUS[s.status][0]}`);
  };

  /* ======================= ESP-13: Plantillas de prompt ======================= */
  const tpSt = { q: '', cat: '', sort: 'category', dir: 1 };
  const findTpl = (c, i) => D.templates.find((t) => t.category === c && t.identifier === i);
  const onlyGeneric = (t) => t.identifier === 'generico' && D.templates.filter((x) => x.category === t.category && x.identifier === 'generico').length === 1;
  const ESP08_PH = [['{{contenido}}', 'Texto de la noticia (obligatorio)'], ['{{catalogo_ids}}', 'Identificadores del catálogo (obligatorio)'], ['{{titulo}}', 'Título de la noticia'], ['{{fuente}}', 'Nombre de la fuente'], ['{{categorias}}', 'Categorías del feed']];
  function viewTemplates() {
    const cats = [...new Set(D.templates.map((t) => t.category))];
    return head('Plantillas de prompt', 'Prompts para los procesos con LLM, por categoría e identificador. Cada categoría tiene una plantilla <span class="mono">generico</span> de respaldo.', `<a class="btn flat" href="#/maestros/plantillas/nueva">${icon('add')}Nueva plantilla</a>`) +
      `<section class="card">
        <div class="filters">
          <div class="search">${icon('search', 'sm')}<input class="field" placeholder="Buscar por categoría, identificador o nombre" value="${esc(tpSt.q)}" oninput="OW.tpF('q',this.value)" aria-label="Buscar"></div>
          <select class="field" onchange="OW.tpF('cat',this.value)" aria-label="Categoría"><option value="">Categoría: todas</option>${cats.map((c) => `<option ${tpSt.cat === c ? 'selected' : ''}>${c}</option>`).join('')}</select>
          <span class="count" id="tp-count"></span>
        </div>
        <div class="table-wrap"><table class="t"><thead id="tp-head"></thead><tbody id="tp-body"></tbody></table></div>
      </section>`;
  }
  function tpRefresh() {
    const q = norm(tpSt.q);
    let rows = D.templates.filter((t) => (!tpSt.cat || t.category === tpSt.cat) && (!q || [t.category, t.identifier, t.name].some((x) => norm(x).includes(q))));
    const grouped = tpSt.sort === 'category';
    rows.sort(grouped ? (a, b) => a.category.localeCompare(b.category) * tpSt.dir || (a.identifier === 'generico' ? -1 : b.identifier === 'generico' ? 1 : a.identifier.localeCompare(b.identifier)) : cmp(tpSt.sort, tpSt.dir));
    document.getElementById('tp-count').textContent = `${rows.length} plantillas`;
    document.getElementById('tp-head').innerHTML = `<tr>${sortTh(tpSt, 'category', 'Categoría', 'tpS')}${sortTh(tpSt, 'identifier', 'Identificador', 'tpS')}${sortTh(tpSt, 'name', 'Nombre', 'tpS')}${sortTh(tpSt, 'version', 'Versión', 'tpS', 'num')}${sortTh(tpSt, 'enabled', 'Activa', 'tpS')}${sortTh(tpSt, 'updated', 'Última modificación', 'tpS')}<th></th></tr>`;
    let lastCat = null;
    document.getElementById('tp-body').innerHTML = rows.map((t) => {
      const g = grouped && t.category !== lastCat ? `<tr class="group"><td colspan="7">${esc(t.category)}</td></tr>` : ''; lastCat = t.category;
      const gen = t.identifier === 'generico';
      return g + `<tr class="clickable ${t.enabled ? '' : 'dim'}" onclick="location.hash='#/maestros/plantillas/${t.category}/${t.identifier}'" ${gen ? 'style="font-weight:500"' : ''}>
        <td class="mono">${esc(t.category)}</td><td><span class="mono">${esc(t.identifier)}</span> ${gen ? `<span class="tag" title="Plantilla de respaldo de la categoría">${icon('star', 'sm')} Respaldo</span>` : ''}</td>
        <td class="cell-title">${esc(t.name)}</td><td class="num">v${t.version}</td><td>${t.enabled ? 'Sí' : 'No'}</td>
        <td><div>${fmt(t.updated)}</div><div class="cell-sub">${esc(t.updatedBy)}</div></td>
        <td class="act" onclick="event.stopPropagation()"><button class="icon-btn" aria-label="Acciones" onclick="OW.tpMenu(event,'${t.category}','${t.identifier}')">${icon('more')}</button></td></tr>`;
    }).join('') || `<tr><td colspan="7" class="empty">Ninguna plantilla coincide.</td></tr>`;
  }
  OW.tpF = (k, v) => { tpSt[k] = v; tpRefresh(); };
  OW.tpS = (k) => { tpSt.dir = tpSt.sort === k ? -tpSt.dir : 1; tpSt.sort = k; tpRefresh(); };
  OW.tpMenu = (ev, c, i) => {
    const t = findTpl(c, i);
    OW.menu(ev, [
      { label: 'Ver detalle', icon: 'eye', action: () => (location.hash = `#/maestros/plantillas/${c}/${i}`) },
      { label: 'Editar', icon: 'edit', action: () => (location.hash = `#/maestros/plantillas/${c}/${i}/editar`) },
      { label: t.enabled ? 'Desactivar' : 'Activar', icon: 'power', action: () => OW.tpToggle(c, i) }, '-',
      { label: 'Eliminar', icon: 'delete', danger: true, action: () => OW.tpDelete(c, i) },
    ]);
  };
  const noFallback = (c) => dialog({ title: 'Acción no permitida', tone: 'error', body: `<p>La categoría <b class="mono">${esc(c)}</b> se quedaría sin plantilla de respaldo. Debe existir siempre una plantilla <span class="mono">generico</span> activa por categoría.</p>`, actions: [{ label: 'Entendido', cls: 'flat' }] });
  OW.tpToggle = (c, i) => { const t = findTpl(c, i); if (t.enabled && onlyGeneric(t)) return noFallback(c); t.enabled = !t.enabled; touch(t); render(); snack(`Plantilla ${c} / ${i} ${t.enabled ? 'activada' : 'desactivada'}`); };
  OW.tpDelete = (c, i) => {
    const t = findTpl(c, i); if (onlyGeneric(t)) return noFallback(c);
    dialog({ title: '¿Eliminar la plantilla?', tone: 'error', body: `<p>Se eliminará <b class="mono">${esc(c)} / ${esc(i)}</b> con su historial de versiones. ${c === 'vigilancia' ? 'Las fuentes que la usaban pasarán a usar la plantilla genérica.' : ''}</p>`,
      actions: [{ label: 'Cancelar' }, { label: 'Eliminar', cls: 'danger flat', action: () => { D.templates.splice(D.templates.indexOf(t), 1); location.hash = '#/maestros/plantillas'; snack('Plantilla eliminada'); } }] });
  };
  const hl = (txt) => esc(txt).replace(/\{\{\w+\}\}/g, (m) => `<span class="ph">${m}</span>`);
  function viewTemplateDetail(c, i) {
    const t = findTpl(c, i); if (!t) return notFound();
    return head(esc(t.name), `<span class="mono">${esc(c)} / ${esc(i)}</span> · versión ${t.version} · ${t.enabled ? 'Activa' : '<b>Desactivada</b>'}`,
      `<button class="btn stroked" onclick="OW.tpToggle('${c}','${i}')">${icon('power')}${t.enabled ? 'Desactivar' : 'Activar'}</button>
       <button class="btn stroked danger" onclick="OW.tpDelete('${c}','${i}')">${icon('delete')}Eliminar</button>
       <a class="btn flat" href="#/maestros/plantillas/${c}/${i}/editar">${icon('edit')}Editar</a>`, ['#/maestros/plantillas', 'Plantillas de prompt']) +
      `<div class="grid-3-1">
        <div class="stack">
          <section class="card"><div class="card-head"><h2>Plantilla de prompt</h2></div><div class="card-body"><pre class="code">${hl(t.template)}</pre></div></section>
          <section class="card"><div class="card-head"><h2>Datos</h2></div><div class="card-body"><dl class="dl">
            <dt>Categoría</dt><dd class="mono">${esc(c)}</dd><dt>Identificador</dt><dd class="mono">${esc(i)}${i === 'generico' ? ' <span class="tag">Respaldo de la categoría</span>' : ''}</dd>
            <dt>Nombre</dt><dd>${esc(t.name)}</dd><dt>Palabras de alerta</dt><dd>${t.keywords.length ? `<div class="tags">${t.keywords.map((k) => `<span class="tag">${esc(k)}</span>`).join('')}</div>` : '<span class="muted">— (el consumidor usa su lista por defecto)</span>'}</dd>
            <dt>Activa</dt><dd>${t.enabled ? 'Sí' : 'No'}</dd>
            </dl></div></section>
        </div>
        <div class="stack">
          <section class="card"><div class="card-head"><h2>Versiones</h2></div>
            <table class="t"><thead><tr><th>Versión</th><th>Fecha</th><th>Usuario</th></tr></thead><tbody>
              <tr><td><b>v${t.version}</b> <span class="chip ok plain">Vigente</span></td><td>${fmt(t.updated)}</td><td>${esc(t.updatedBy)}</td></tr>
              ${t.history.map((h) => `<tr><td>v${h.version}</td><td>${fmt(h.updated)}</td><td>${esc(h.updatedBy)}</td></tr>`).join('')}</tbody></table></section>
          <section class="card"><div class="card-head"><h2>Auditoría</h2></div><div class="card-body"><dl class="dl" style="grid-template-columns:120px 1fr">
            <dt>Alta</dt><dd>${fmt(t.created)}<div class="cell-sub">${esc(t.createdBy)}</div></dd><dt>Modificación</dt><dd>${fmt(t.updated)}<div class="cell-sub">${esc(t.updatedBy)}</div></dd></dl></div></section>
        </div>
      </div>`;
  }
  function viewTemplateForm(c, i, query) {
    const edit = !!c; const t = edit ? findTpl(c, i) : null; if (edit && !t) return notFound();
    const v = t || { category: query.get('categoria') || '', identifier: query.get('identificador') || 'generico', name: '', template: '', keywords: [], enabled: true };
    formCtx = { kind: 'template', edit, orig: t, keywords: [...v.keywords] };
    const cats = [...new Set(D.templates.map((x) => x.category))];
    const lockActive = t && t.enabled && onlyGeneric(t);
    const ff = (id, label, req, control, hint, cls = '') => `<div class="ff ${cls}" id="ff-${id}"><label for="f-${id}">${label}${req ? '<span class="req">*</span>' : ''}</label>${control}<div class="hint">${hint}</div><div class="err" id="err-${id}"></div></div>`;
    return head(edit ? 'Editar plantilla' : 'Nueva plantilla', edit ? `<span class="mono">${esc(c)} / ${esc(i)}</span> · al guardar un cambio de texto se crea la versión ${t.version + 1}` : 'Los campos con * son obligatorios.', '',
      edit ? [`#/maestros/plantillas/${c}/${i}`, 'Detalle de la plantilla'] : ['#/maestros/plantillas', 'Plantillas de prompt']) +
      (query.get('identificador') && !edit ? `<div class="banner">${icon('info')}<div>Vienes de <b>Personalizar</b> en la fuente <a class="mono" href="#/maestros/fuentes/${esc(v.identifier)}">${esc(v.identifier)}</a>: se proponen la categoría <span class="mono">vigilancia</span> y el identificador de la fuente.</div></div>` : '') +
      `<form class="card" onsubmit="event.preventDefault();OW.tpSave()" novalidate><div class="card-body"><div class="form">
        ${ff('cat', 'Categoría', true, `<input id="f-cat" class="field mono" list="cats" value="${esc(v.category)}" ${edit ? 'disabled' : ''} oninput="OW.tpCatChange()"><datalist id="cats">${cats.map((x) => `<option value="${x}">`).join('')}</datalist>`, 'Elige una existente o escribe una nueva (slug).')}
        ${ff('ident', 'Identificador', true, `<input id="f-ident" class="field mono" value="${esc(v.identifier)}" ${edit ? 'disabled' : ''} oninput="OW.tpIdentHint()">`, edit ? 'No editable una vez creada.' : '<span id="ident-hint"></span>')}
        ${ff('name', 'Nombre', true, `<input id="f-name" class="field" value="${esc(v.name)}" maxlength="200">`, 'Máximo 200 caracteres.', 'full')}
        ${ff('tpl', 'Plantilla de prompt', true, `<div id="ph-bar" class="tags" style="margin-bottom:8px"></div><textarea id="f-tpl" class="field">${esc(v.template)}</textarea>`, 'Admite los placeholders que documenta cada funcionalidad consumidora.', 'full')}
        <div class="ff full"><label>Palabras de alerta</label><div class="chip-input" id="kw-box" onclick="document.getElementById('kw-in').focus()"></div><div class="hint">Opcional. Pulsa Intro para añadir. ESP-08 las usa para decidir si escala al LLM; vacío = lista por defecto.</div></div>
        <div class="ff"><label class="toggle" ${lockActive ? 'title="Es la única plantilla genérica de la categoría"' : ''}><input type="checkbox" id="f-enabled" ${v.enabled ? 'checked' : ''} ${lockActive ? 'disabled' : ''}><span class="track"></span>Activa</label>
          <div class="hint">${lockActive ? 'No se puede desactivar: es la plantilla de respaldo de la categoría.' : 'Por defecto activa.'}</div></div>
      </div></div>
      <div class="form-actions"><a class="btn" href="${edit ? `#/maestros/plantillas/${c}/${i}` : '#/maestros/plantillas'}">Cancelar</a><button type="submit" class="btn flat">Guardar</button></div></form>`;
  }
  function kwRender() {
    const box = document.getElementById('kw-box'); if (!box) return;
    box.innerHTML = formCtx.keywords.map((k, n) => `<span class="tag">${esc(k)}<button type="button" aria-label="Quitar ${esc(k)}" onclick="OW.kwDel(${n})">×</button></span>`).join('') + '<input id="kw-in" placeholder="deprecat, breaking…" aria-label="Añadir palabra de alerta">';
    document.getElementById('kw-in').onkeydown = (e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); const val = e.target.value.trim(); if (val && !formCtx.keywords.includes(val)) formCtx.keywords.push(val); kwRender(); document.getElementById('kw-in').focus(); } };
  }
  OW.kwDel = (n) => { formCtx.keywords.splice(n, 1); kwRender(); };
  OW.tpCatChange = () => {
    const cat = document.getElementById('f-cat').value.trim();
    document.getElementById('ph-bar').innerHTML = cat === 'vigilancia' ? `<span class="cell-sub" style="align-self:center">Placeholders de ESP-08:</span>` + ESP08_PH.map(([p, d]) => `<button type="button" class="tag" style="border:0;cursor:pointer${p === '{{contenido}}' ? ';font-weight:600' : ''}" title="${d}" onclick="OW.phIns('${p}')">${p}${p === '{{contenido}}' ? ' · obligatorio' : ''}</button>`).join('') : '';
    OW.tpIdentHint();
  };
  OW.phIns = (p) => { const ta = document.getElementById('f-tpl'); const s = ta.selectionStart; ta.value = ta.value.slice(0, s) + p + ta.value.slice(ta.selectionEnd); ta.focus(); ta.selectionStart = ta.selectionEnd = s + p.length; };
  OW.tpIdentHint = () => {
    const h = document.getElementById('ident-hint'); if (!h) return;
    const cat = document.getElementById('f-cat').value.trim(), id = document.getElementById('f-ident').value.trim();
    const catExists = D.templates.some((t) => t.category === cat);
    h.innerHTML = id === 'generico' ? (catExists ? '<span style="color:var(--ow-warning)">Esta categoría ya tiene plantilla genérica: sustitúyelo por un identificador propio (p. ej. <span class="mono">azure-updates</span>).</span>' : 'Primera plantilla de una categoría nueva: <span class="mono">generico</span> es correcto.') : 'Identificador propio del caso de uso (slug), único en la categoría.';
  };
  OW.tpSave = () => {
    const g = (id) => document.getElementById('f-' + id);
    const v = { category: g('cat').value.trim(), identifier: g('ident').value.trim(), name: g('name').value.trim(), template: g('tpl').value, enabled: g('enabled').checked };
    const { edit, orig } = formCtx; const e = {};
    if (!v.category) e.cat = 'Obligatorio.'; else if (!SLUG.test(v.category)) e.cat = 'Formato slug: minúsculas, números y guiones.';
    if (!v.identifier) e.ident = 'Obligatorio.'; else if (!SLUG.test(v.identifier)) e.ident = 'Formato slug.'; else if (!edit && findTpl(v.category, v.identifier)) e.ident = 'Ya existe una plantilla con esta categoría e identificador.';
    if (!v.name) e.name = 'Obligatorio.';
    if (!v.template.trim()) e.tpl = 'Obligatorio.';
    else if (v.category === 'vigilancia' && !v.template.includes('{{contenido}}')) e.tpl = 'Las plantillas de la categoría vigilancia deben incluir el placeholder obligatorio {{contenido}}.';
    ['cat', 'ident', 'name', 'tpl'].forEach((k) => setErr(k, e[k]));
    if (Object.keys(e).length) { document.querySelector('.ff.invalid .field')?.focus(); return; }
    if (!edit && v.identifier !== 'generico' && !D.templates.some((t) => t.category === v.category && t.identifier === 'generico' && t.enabled)) {
      setErr('ident', `La categoría "${v.category}" no tiene plantilla genérica activa: crea primero ${v.category} / generico.`); return;
    }
    let t;
    if (edit) {
      t = orig;
      if (t.template !== v.template) { t.history.unshift({ version: t.version, updated: t.updated, updatedBy: t.updatedBy }); t.version++; }
      Object.assign(t, { name: v.name, template: v.template, enabled: v.enabled, keywords: [...formCtx.keywords] });
    } else { t = { ...v, keywords: [...formCtx.keywords], version: 1, history: [], created: nowIso(), createdBy: D.user.email }; D.templates.push(t); }
    touch(t);
    location.hash = `#/maestros/plantillas/${t.category}/${t.identifier}`;
    snack(edit ? `Plantilla guardada · versión ${t.version}` : 'Plantilla creada en versión 1');
  };

  /* ======================= ESP-10 / ESP-11: canales externos ======================= */
  function viewEmail() {
    const groups = {}; D.alerts.filter((a) => ['nueva', 'notificada'].includes(a.status)).forEach((a) => a.apps.forEach((k) => (groups[k] = groups[k] || []).push(a)));
    const all = Object.values(groups).flat(); const c = (p) => all.filter((a) => a.priority === p).length;
    return `<div class="map-wrap">${head('Digest semanal — email', 'Plantilla HTML sencilla del correo (ESP-10). Cada responsable recibe solo sus aplicaciones; este ejemplo muestra todas.', '', ['#/_mapa', 'Mapa del prototipo'])}
      <div class="email">
        <div class="eh"><div style="opacity:.8;font-size:13px">OneWatch · Digest semanal</div><h1>Del 28/09/2026 al 05/10/2026</h1><div class="tot"><span>${all.length} alertas nuevas</span><span>P1: ${c('P1')}</span><span>P2: ${c('P2')}</span><span>P3: ${c('P3')}</span></div></div>
        ${Object.entries(groups).map(([k, list]) => `<div class="app"><h2>${esc(D.applications.find((x) => x.key === k).name)}</h2>${list.sort(cmp('priority', 1)).map((a) => `<div class="al ${a.priority.toLowerCase()}">
          <b>${a.priority}</b> · <a href="#">${esc(a.title)}</a><div class="meta">Componente: <code>${esc(a.component)}</code> · Repos: ${a.repos.join(', ')}${a.effective ? ` · Fecha efectiva: ${fmtDay(a.effective)}` : ''}${a.flags.length ? ` · <b>${a.flags.join(', ')}</b>` : ''}</div>
          <div class="rate">Valorar: <a href="#">Útil</a> · <a href="#">Ruido</a> · <a href="#">Resuelta</a> &nbsp;|&nbsp; CLI: <code>rate-alert ${a.id} util</code></div></div>`).join('')}</div>`).join('')}
        <div class="ef">Recibes este correo porque eres responsable de una o más aplicaciones en OneWatch. Envío programado los lunes a las 08:00.</div>
      </div></div>`;
  }
  const slackRated = {};
  function viewSlack() {
    const msg = (a, immediate) => `<div class="msg"><div class="bot">${icon('eyeLogo', 'sm')}</div><div style="flex:1;min-width:0">
      <div class="who">OneWatch <small>APP · ${immediate ? 'alerta inmediata' : 'digest semanal'}</small></div>
      ${immediate ? '<div>🚨 <b>Nueva alerta P1</b></div>' : ''}
      <div class="att ${a.priority === 'P1' ? '' : 'p2'}"><b>${a.priority} · ${esc(a.title)}</b><br><span style="font-size:14px">${esc(D.applications.find((x) => x.key === a.apps[0]).name)} · <code>${esc(a.component)}</code> · ${a.repos.join(', ')}${a.effective ? ` · efectiva ${fmtDay(a.effective)}` : ''}</span></div>
      <div id="rate-${a.id}">${slackRated[a.id] ? `<div class="rated">✅ Valorada como <b>${esc(slackRated[a.id])}</b> por @alejo · ahora</div>` : `<div class="sbtns"><button class="sbtn primary" onclick="OW.slRate('${a.id}','Útil')">Útil</button><button class="sbtn" onclick="OW.slNoise('${a.id}')">Ruido</button><button class="sbtn" onclick="OW.slRate('${a.id}','Resuelta')">Resuelta</button></div>`}</div>
    </div></div>`;
    const p1 = D.alerts.find((a) => a.id === 'A-1042'), p2 = D.alerts.find((a) => a.id === 'A-1041');
    return `<div class="map-wrap">${head('Slack — alertas y valoración', 'Mensaje inmediato de una alerta P1 (ESP-10 Regla 4) y alerta del digest con los botones de valoración (ESP-11). Tras valorar, los botones se sustituyen por el texto de la valoración.', '', ['#/_mapa', 'Mapa del prototipo'])}
      <div class="slack">${msg(p1, true)}${msg(p2, false)}</div></div>`;
  }
  OW.slRate = (id, val) => { slackRated[id] = val; render(); };
  OW.slNoise = (id) => {
    dialog({ title: 'Marcar como ruido', body: `<div class="ff"><label>Motivo<span class="req">*</span></label><select class="field" id="nz-r" style="width:100%"><option>componente equivocado</option><option>no nos afecta</option><option>versión no afectada</option><option>noticia irrelevante</option><option>otro</option></select></div>
      <div class="ff" style="margin-top:14px"><label>Comentario (opcional)</label><input class="field" id="nz-c"></div>`,
      actions: [{ label: 'Cancelar' }, { label: 'Enviar', cls: 'flat', keepOpen: true, action: () => { slackRated[id] = `Ruido (${document.getElementById('nz-r').value})`; render(); } }] });
  };

  /* ======================= Mapa del prototipo ======================= */
  const MAP = [
    ['Acceso (ESP-14)', [['#/bienvenida', 'Bienvenida', 'Botón Iniciar sesión con Microsoft (MSAL → Entra ID).'], ['#/sin-acceso', 'Sin acceso', 'Cuenta autenticada sin rol de OneWatch.']]],
    ['Espacio de trabajo', [['#/resumen', 'Resumen', 'Totales de inventario, alertas, fuentes y actividad.'], ['#/inventario', 'Inventario (ESP-01/02/03/05)', 'Aplicaciones y repositorios: alta, edición, activar/desactivar y Sincronizar.'], ['#/inventario/aplicaciones/nueva', 'Inventario — nueva aplicación (ESP-01)', 'Formulario de aplicación con la sección Modelos de IA (ESP-03); los repositorios se agregan después en un diálogo.'], ['#/inventario/aplicaciones/chatbot/editar', 'Inventario — editar aplicación (ESP-01)', 'Identificador bloqueado, auditoría y Modelos de IA: agregar, editar, eliminar e importar archivo de configuración.'], ['#/catalogo', 'Catálogo (ESP-04/05)', 'Componentes, alias y elementos sin resolver.'], ['#/alertas', 'Alertas (ESP-09)', 'Listado con pestañas, filtros y Marcar revisadas.']]],
    ['Maestros', [['#/maestros/fuentes', 'Fuentes — listado (ESP-06)', 'Tabla paginada, búsqueda, filtros y acciones por fila.'], ['#/maestros/fuentes/nueva', 'Fuentes — alta (ESP-06)', 'Formulario con Probar feed, Probar prompt y validaciones.'], ['#/maestros/fuentes/angular-releases', 'Fuentes — detalle (ESP-06)', 'Datos, auditoría y Prompt de clasificación.'], ['#/maestros/fuentes/nueva', 'Fuentes — probar prompt (ESP-06, BUG-03)', 'Desde el alta: rellena identificador y URL y pulsa Probar prompt. También desde el detalle de una fuente.'], ['#/maestros/fuentes/openai-blog/editar', 'Fuentes — edición en error (ESP-06)', 'Cambia la URL para revalidar.'],
      ['#/maestros/plantillas', 'Plantillas — listado (ESP-13)', 'Agrupadas por categoría, genérico destacado.'], ['#/maestros/plantillas/nueva', 'Plantillas — alta (ESP-13)', 'Identificador propuesto generico; exige {{contenido}} en vigilancia.'], ['#/maestros/plantillas/vigilancia/azure-updates', 'Plantillas — detalle (ESP-13)', 'Versión vigente e historial.']]],
    ['Sistema', [['#/sistema/actividad', 'Actividad (ESP-02 y procesos)', 'Ejecuciones de sync-apps, import-sbom, resolve-usages, ingest-news, classify-news, correlate…']]],
    ['Canales fuera de la app', [['#/canales/email', 'Digest por email (ESP-10)', 'Plantilla HTML del correo semanal.'], ['#/canales/slack', 'Slack (ESP-10/11)', 'Alerta P1 inmediata y botones Útil / Ruido / Resuelta.']]],
  ];
  function viewMap() {
    return `<div class="map-wrap">${head('Mapa del prototipo', 'Todas las pantallas de OneWatch. Cada ruta coincide con la ruta Angular prevista (ver README).', `<a class="btn flat" href="#/resumen">Entrar en la aplicación</a>`)}
      ${MAP.map(([g, items]) => `<h2 style="font-size:13px;text-transform:uppercase;letter-spacing:.06em;color:var(--ow-text-3);margin:28px 0 12px">${g}</h2><div class="map-grid">${items.map(([h, t, d]) => `<a class="card map-item" href="${h}"><div class="route">${h.slice(1)}</div><h3>${t}</h3><p>${d}</p></a>`).join('')}</div>`).join('')}</div>`;
  }
  function notFound() { return head('No encontrado', 'El elemento no existe o ha sido eliminado.', '<a class="btn flat" href="#/resumen">Ir al resumen</a>'); }

  /* ======================= Router ======================= */
  const ROUTES = [
    [/^\/bienvenida$/, () => ({ bare: viewWelcome() })],
    [/^\/sin-acceso$/, () => ({ bare: viewNoAccess() })],
    [/^\/_mapa$/, () => ({ bare: viewMap(), noFab: true })],
    [/^\/canales\/email$/, () => ({ bare: viewEmail() })],
    [/^\/canales\/slack$/, () => ({ bare: viewSlack() })],
    [/^\/resumen$/, () => ({ nav: 'resumen', crumbs: ['Espacio de trabajo', 'Resumen'], html: viewSummary() })],
    [/^\/inventario$/, () => ({ nav: 'inventario', crumbs: ['Espacio de trabajo', 'Inventario'], html: viewInventory(), after: invRefresh })],
    [/^\/inventario\/aplicaciones\/nueva$/, () => ({ nav: 'inventario', crumbs: ['Espacio de trabajo', 'Inventario', 'Nueva aplicación'], html: viewAppForm() })],
    [/^\/inventario\/aplicaciones\/([\w-]+)\/editar$/, (m) => ({ nav: 'inventario', crumbs: ['Espacio de trabajo', 'Inventario', m[1], 'Editar'], html: viewAppForm(m[1]) })],
    [/^\/catalogo$/, () => ({ nav: 'catalogo', crumbs: ['Espacio de trabajo', 'Catálogo'], html: viewCatalog(), after: catRefresh })],
    [/^\/alertas$/, () => ({ nav: 'alertas', crumbs: ['Espacio de trabajo', 'Alertas'], html: viewAlerts(), after: alRefresh })],
    [/^\/sistema\/actividad$/, () => ({ nav: 'actividad', crumbs: ['Sistema', 'Actividad'], html: viewActivity(), after: acRefresh })],
    [/^\/maestros\/fuentes$/, () => ({ nav: 'fuentes', crumbs: ['Maestros', 'Fuentes de noticias'], html: viewSources(), after: srcRefresh })],
    [/^\/maestros\/fuentes\/nueva$/, () => ({ nav: 'fuentes', crumbs: ['Maestros', 'Fuentes de noticias', 'Nueva fuente'], html: viewSourceForm(), after: OW.srcTypeChange })],
    [/^\/maestros\/fuentes\/([\w-]+)\/editar$/, (m) => ({ nav: 'fuentes', crumbs: ['Maestros', 'Fuentes de noticias', m[1], 'Editar'], html: viewSourceForm(m[1]), after: () => findSrc(m[1]) && OW.srcTypeChange() })],
    [/^\/maestros\/fuentes\/probar-prompt$/, () => {
      if (!ptDraft) { setTimeout(() => { location.replace('#/maestros/fuentes/nueva'); snack('La prueba del prompt no se conserva al recargar la página.'); }); return { nav: 'fuentes', crumbs: ['Maestros', 'Fuentes de noticias'], html: '' }; }
      return { nav: 'fuentes', crumbs: ['Maestros', 'Fuentes de noticias', ptDraft.form ? (ptDraft.saved ? ptDraft.src.code : 'Nueva fuente') : ptDraft.src.code, 'Probar prompt'], html: viewPromptTest(), after: () => { ptEstimate(); ptRender(); } };
    }],
    [/^\/maestros\/fuentes\/([\w-]+)$/, (m) => ({ nav: 'fuentes', crumbs: ['Maestros', 'Fuentes de noticias', m[1]], html: viewSourceDetail(m[1]) })],
    [/^\/maestros\/plantillas$/, () => ({ nav: 'plantillas', crumbs: ['Maestros', 'Plantillas de prompt'], html: viewTemplates(), after: tpRefresh })],
    [/^\/maestros\/plantillas\/nueva$/, (m, q) => ({ nav: 'plantillas', crumbs: ['Maestros', 'Plantillas de prompt', 'Nueva plantilla'], html: viewTemplateForm(null, null, q), after: () => { kwRender(); OW.tpCatChange(); } })],
    [/^\/maestros\/plantillas\/([\w-]+)\/([\w-]+)\/editar$/, (m, q) => ({ nav: 'plantillas', crumbs: ['Maestros', 'Plantillas de prompt', `${m[1]} / ${m[2]}`, 'Editar'], html: viewTemplateForm(m[1], m[2], q), after: () => { if (findTpl(m[1], m[2])) { kwRender(); OW.tpCatChange(); } } })],
    [/^\/maestros\/plantillas\/([\w-]+)\/([\w-]+)$/, (m) => ({ nav: 'plantillas', crumbs: ['Maestros', 'Plantillas de prompt', `${m[1]} / ${m[2]}`], html: viewTemplateDetail(m[1], m[2]) })],
  ];
  function render() {
    closeMenu(); closeOverlay();
    const raw = location.hash.replace(/^#/, '') || '/resumen';
    const [path, qs] = raw.split('?'); const query = new URLSearchParams(qs || '');
    let out = null;
    for (const [re, fn] of ROUTES) { const m = path.match(re); if (m) { out = fn(m, query); break; } }
    if (!out) { location.replace('#/resumen'); return; }
    app.innerHTML = (out.bare ?? shell(out.nav, out.crumbs, out.html)) + (out.noFab || !out.bare ? '' : `<a class="proto-fab" href="#/_mapa">${icon('map', 'sm')}Mapa del prototipo</a>`);
    out.after && out.after();
    document.title = `${out.crumbs ? out.crumbs[out.crumbs.length - 1] : 'OneWatch'} · OneWatch`;
  }
  document.addEventListener('input', (e) => { const f = e.target.closest && e.target.closest('.ff.invalid'); if (f) f.classList.remove('invalid'); });
  let lastPath = '';
  window.addEventListener('hashchange', () => { const p = location.hash.split('?')[0]; if (p !== lastPath) window.scrollTo(0, 0); lastPath = p; render(); });
  render();
})();
