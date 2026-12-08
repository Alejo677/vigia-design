/* VigIA — prototipo navegable.
 * Router por hash cuyas rutas coinciden 1:1 con las rutas previstas en app.routes.ts
 * (ver README). Sin dependencias: se abre con doble clic en index.html. */
(function () {
  'use strict';
  const D = window.VIGIA_DATA;
  const app = document.getElementById('app');
  const VigIA = (window.VigIA = {});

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
    sun: 'M6.76 4.84l-1.8-1.79-1.41 1.41 1.79 1.79 1.42-1.41zM4 10.5H1v2h3v-2zm9-9.95h-2V3.5h2V.55zm7.45 3.91l-1.41-1.41-1.79 1.79 1.41 1.41 1.79-1.79zm-3.21 13.7l1.79 1.8 1.41-1.41-1.8-1.79-1.4 1.4zM20 10.5v2h3v-2h-3zm-8-5c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6zm-1 16.95h2V19.5h-2v2.95zm-7.45-3.91l1.41 1.41 1.79-1.8-1.41-1.41-1.79 1.8z',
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
    box: 'M20 2H4c-1 0-2 .9-2 2v3.01c0 .72.43 1.34 1 1.69V20c0 1.1 1.1 2 2 2h14c.9 0 2-.9 2-2V8.7c.57-.35 1-.97 1-1.69V4c0-1.1-1-2-2-2zm-5 12H9v-2h6v2zm5-7H4V4h16v3z',
    grid: 'M3 3h8v8H3V3zm2 2v4h4V5H5zm8-2h8v8h-8V3zm2 2v4h4V5h-4zM3 13h8v8H3v-8zm2 2v4h4v-4H5zm8-2h8v8h-8v-8zm2 2v4h4v-4h-4z',
    quiz: 'M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-5.99 13a1.25 1.25 0 1 1 .01-2.5 1.25 1.25 0 0 1-.01 2.5zm3.01-7.4c-.76 1.11-1.48 1.46-1.87 2.17-.16.29-.22.48-.22 1.41h-1.82c0-.49-.08-1.29.31-1.98.49-.87 1.42-1.39 1.96-2.16.57-.81.25-2.33-1.37-2.33-1.06 0-1.58.8-1.8 1.48l-1.65-.7C11.45 6.15 12.71 5 14.01 5c1.11 0 1.87.5 2.26 1.14.33.55.53 1.57.01 2.46z',
    leader: 'M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z',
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
  VigIA.menu = (ev, items) => {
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
  VigIA.close = closeOverlay;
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
    overlayEl.innerHTML = `<aside class="drawer" role="dialog" aria-modal="true"><div class="drawer-head"><h2>${title}</h2><button class="icon-btn" onclick="VigIA.close()" aria-label="Cerrar">${icon('close')}</button></div><div class="drawer-body">${html}</div></aside>`;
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
  // ESP-20: luna en tema claro (pasa a oscuro), sol en tema oscuro (pasa a claro). Sin elección previa, el del sistema.
  const isDark = () => { const r = document.documentElement; return r.dataset.theme ? r.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; };
  const themeBtn = () => { const d = isDark(); const l = d ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'; return `<button class="icon-btn" id="theme-btn" onclick="VigIA.toggleTheme()" title="${l}" aria-label="${l}">${icon(d ? 'sun' : 'moon')}</button>`; };
  VigIA.toggleTheme = () => {
    const root = document.documentElement;
    const dark = isDark();
    root.dataset.theme = dark ? 'light' : 'dark';
    const b = document.getElementById('theme-btn'); if (b) b.outerHTML = themeBtn();
    try { localStorage.setItem('vigia-theme', root.dataset.theme); } catch (e) { /* sin almacenamiento */ }
  };
  try { const t = localStorage.getItem('vigia-theme'); if (t) document.documentElement.dataset.theme = t; } catch (e) { /* noop */ }

  /* ======================= Shell ======================= */
  const NAV = [
    ['Espacio de trabajo', [['resumen', 'Resumen', '#/resumen', 'dashboard'], ['aplicaciones', 'Aplicaciones', '#/aplicaciones', 'apps'], ['matriz', 'Matriz de riesgo', '#/aplicaciones/matriz', 'grid'], ['catalogo', 'Catálogo', '#/catalogo', 'catalog'], ['alertas', 'Alertas', '#/alertas', 'bell']]],
    ['Maestros', [['fuentes', 'Fuentes de noticias', '#/maestros/fuentes', 'rss'], ['plantillas', 'Plantillas de prompt', '#/maestros/plantillas', 'prompt']] /* Líderes de práctica: en StandBy, oculto del menú */],
    ['Sistema', [['actividad', 'Actividad', '#/sistema/actividad', 'history']]],
  ];
  function shell(active, crumbs, content) {
    const p1 = D.alerts.filter((a) => a.priority === 'P1' && ['nueva', 'notificada'].includes(a.status)).length;
    const nav = NAV.map(([g, items]) => `<div class="nav-group">${g}</div>` + items.map(([k, l, h, ic]) =>
      `<a href="${h}" class="${k === active ? 'active' : ''}" ${k === active ? 'aria-current="page"' : ''}>${icon(ic)}<span>${l}</span>${k === 'alertas' && p1 ? `<span class="badge" title="Alertas P1 sin revisar">${p1}</span>` : ''}</a>`).join('')).join('');
    const ini = D.user.name.split(' ').map((w) => w[0]).slice(0, 2).join('');
    return `<div class="shell" id="shell">
      <nav class="sidenav" aria-label="Menú principal">
        <div class="brand"><span class="brand-mark">${icon('eyeLogo', 'sm')}</span><span class="brand-name">VigIA</span></div>
        <div class="nav">${nav}</div>
        <div class="sidenav-foot"><a href="#/_mapa" style="display:inline-flex;gap:8px;align-items:center">${icon('map', 'sm')}Mapa del prototipo</a><div style="margin-top:6px">Vigilancia tecnológica de IA · MVP</div></div>
      </nav>
      <div class="main">
        <header class="toolbar">
          <button class="icon-btn menu-btn" aria-label="Abrir menú" onclick="document.getElementById('shell').classList.toggle('nav-open')">${icon('menu')}</button>
          <div class="crumbs">${crumbs.map((c, i) => (i === crumbs.length - 1 ? `<b>${esc(c)}</b>` : `<span>${esc(c)}</span>${icon('chevron', 'sm')}`)).join('')}</div>
          <span class="spacer"></span>
          ${themeBtn()}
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
  const sortTh = (st, key, label, fn, cls = '') => `<th class="sortable ${cls} ${st.sort === key ? 'sorted' : ''}" onclick="VigIA.${fn}('${key}')" aria-sort="${st.sort === key ? (st.dir > 0 ? 'ascending' : 'descending') : 'none'}">${label}<span class="arrow">${st.sort === key && st.dir < 0 ? '↓' : '↑'}</span></th>`;
  const cmp = (key, dir) => (a, b) => { const x = a[key] ?? '', y = b[key] ?? ''; return (typeof x === 'number' ? x - y : String(x).localeCompare(String(y), 'es')) * dir; };
  function pager(total, st, fn) {
    const pages = Math.max(1, Math.ceil(total / st.size)); if (st.page > pages) st.page = pages;
    const from = total ? (st.page - 1) * st.size + 1 : 0, to = Math.min(total, st.page * st.size);
    return `<div class="paginator"><span>Elementos por página: ${st.size}</span><span>${from}–${to} de ${total}</span>
      <button class="icon-btn" ${st.page <= 1 ? 'disabled' : ''} onclick="VigIA.${fn}(-1)" aria-label="Página anterior" style="transform:scaleX(-1)">${icon('chevron')}</button>
      <button class="icon-btn" ${st.page >= pages ? 'disabled' : ''} onclick="VigIA.${fn}(1)" aria-label="Página siguiente">${icon('chevron')}</button></div>`;
  }

  /* ======================= ESP-14: Bienvenida y Sin acceso ======================= */
  function viewWelcome() {
    return `<div class="auth"><div class="card auth-card">
      <div class="brand-mark">${icon('eyeLogo')}</div>
      <h1>VigIA</h1>
      <p>Vigilancia tecnológica de los componentes de IA que usan tus aplicaciones.</p>
      <button class="ms-btn" onclick="location.hash='#/resumen'">${msLogo}Iniciar sesión con Microsoft</button>
      <div class="auth-foot">Acceso con tu cuenta corporativa (Microsoft Entra ID).<br>¿Sin acceso? <a href="#/sin-acceso">Ver pantalla de cuenta sin rol</a></div>
    </div></div>`;
  }
  function viewNoAccess() {
    return `<div class="auth"><div class="card auth-card">
      <div class="brand-mark" style="background:var(--vigia-warning-soft);color:var(--vigia-warning)">${icon('lock')}</div>
      <h1>No tienes acceso a VigIA</h1>
      <p>Tu cuenta <b>pedro@acme.com</b> se ha identificado correctamente, pero no tiene asignado ningún rol de VigIA. Solicítalo a un administrador.</p>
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
              <span style="width:${(cnt.ok / tot) * 100}%;background:var(--vigia-success)"></span><span style="width:${(cnt.pending / tot) * 100}%;background:var(--vigia-neutral)"></span><span style="width:${(cnt.error / tot) * 100}%;background:var(--vigia-danger)"></span></div>
              <div class="tags" style="margin-top:12px;gap:12px"><span class="chip ok">${cnt.ok} operativas</span><span class="chip">${cnt.pending} pendientes</span><span class="chip error">${cnt.error} en error</span></div></div>
          </section>
          <section class="card"><div class="card-head"><h2>Última actividad</h2><div class="actions"><a class="btn" href="#/sistema/actividad">Ver</a></div></div>
            <ul class="list">${runs.map((r) => `<li><div class="grow"><div class="title">${esc(D.processes[r.process])}</div><div class="cell-sub">${fmt(r.start)} · ${dur(r.dur)}</div></div>${runChip(r.result)}</li>`).join('')}</ul>
          </section>
        </div>
      </div>`;
  }

  /* ======================= ESP-01/02/03/05: Inventario (fusionado en Aplicaciones, ESP-28) ======================= */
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
  // ESP-28 R2: el chevron despliega los repositorios sin navegar; el estado se conserva al volver del detalle.
  VigIA.invToggle = (k) => { invSt.open.has(k) ? invSt.open.delete(k) : invSt.open.add(k); apRefresh(); };
  VigIA.appMenu = (ev, key) => {
    const a = findApp(key);
    VigIA.menu(ev, [
      { label: 'Editar', icon: 'edit', action: () => (location.hash = `#/aplicaciones/${key}/editar`) },
      { label: a.active ? 'Desactivar' : 'Activar', icon: 'power', action: () => VigIA.appToggle(key) },
      { label: 'Agregar repositorio', icon: 'add', action: () => VigIA.repoForm(key) },
    ]);
  };
  VigIA.repoMenu = (ev, key, repo) => {
    const x = D.repositories[repo];
    VigIA.menu(ev, [
      { label: 'Editar', icon: 'edit', action: () => VigIA.repoForm(key, repo) },
      { label: x.active ? 'Desactivar' : 'Activar', icon: 'power', action: () => { x.active = !x.active; touch(x); render(); snack(`Repositorio ${repo} ${x.active ? 'activado' : 'desactivado'}`); } },
    ]);
  };
  VigIA.appToggle = (key) => {
    const a = findApp(key); const go = () => { a.active = !a.active; touch(a); render(); snack(`Aplicación ${a.name} ${a.active ? 'activada' : 'desactivada'}. Su histórico se conserva.`); };
    if (!a.active) return go();
    dialog({ title: `¿Desactivar ${a.name}?`, tone: 'warn', body: '<p>Dejará de procesarse y de generar alertas nuevas, y saldrá de la Matriz de riesgo. Se conserva con su histórico y puedes volver a activarla.</p>', actions: [{ label: 'Cancelar' }, { label: 'Desactivar', cls: 'flat', action: go }] });
  };
  VigIA.sync = () => {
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
    const v = a || { key: '', name: '', contact: '', criticality: 'media', active: true, analysisHours: 24 };
    formCtx = { kind: 'app', edit, orig: a, models: a ? (a.models = a.models || []) : [] };
    const ff = (id, label, req, control, hint, cls = '') => `<div class="ff ${cls}" id="ff-${id}"><label for="f-${id}">${label}${req ? '<span class="req">*</span>' : ''}</label>${control}<div class="hint">${hint}</div><div class="err" id="err-${id}"></div></div>`;
    return head(edit ? 'Editar aplicación' : 'Nueva aplicación', edit ? `<span class="mono">${esc(key)}</span> · alta ${fmt(a.created)} (${esc(a.createdBy)}) · última modificación ${fmt(a.updated)} (${esc(a.updatedBy)})` : 'Los campos con * son obligatorios. Al guardar se abre el cuestionario de clasificación de riesgo (N1/N2/N3); los repositorios se agregan después, desde la aplicación creada.', '', edit ? [`#/aplicaciones/${key}`, a.name] : ['#/aplicaciones', 'Aplicaciones']) +
      `<form class="card" onsubmit="event.preventDefault();VigIA.appSave()" novalidate>
        <div class="card-body"><div class="form">
          ${ff('key', 'Identificador (key)', true, `<input id="f-key" class="field mono" value="${esc(v.key)}" ${edit ? 'disabled' : ''} placeholder="chatbot" maxlength="64">`, edit ? 'No editable una vez creada la aplicación.' : 'Minúsculas, sin espacios. No se podrá cambiar.')}
          ${ff('name', 'Nombre', true, `<input id="f-name" class="field" value="${esc(v.name)}" maxlength="200" placeholder="Chatbot corporativo">`, 'Nombre visible de la aplicación.')}
          ${ff('contact', 'Correo de contacto', false, `<input id="f-contact" type="email" class="field" value="${esc(v.contact || '')}" placeholder="equipo@acme.com">`, 'Recibe el digest de alertas de esta aplicación (ESP-10).')}
          ${ff('crit', 'Criticidad', false, `<select id="f-crit" class="field" style="width:100%">${['alta', 'media', 'baja'].map((c) => `<option value="${c}" ${v.criticality === c ? 'selected' : ''}>${c[0].toUpperCase() + c.slice(1)}</option>`).join('')}</select>`, 'Por defecto media. Interviene en la prioridad de las alertas (ESP-09).')}
          ${ff('hours', 'Frecuencia de análisis (horas)', true, `<div class="hours-field"><input id="f-hours" type="number" class="field" min="1" max="720" step="1" value="${esc(v.analysisHours ?? 24)}" inputmode="numeric"><span>horas</span></div>`, `Cada cuántas horas se cruzan sus componentes con las noticias nuevas. Por defecto 24; entre 1 y 720.${edit && a.lastAnalysis ? ` Último análisis: ${fmt(a.lastAnalysis)} · próximo: ${fmt(new Date(new Date(a.lastAnalysis).getTime() + (a.analysisHours || 24) * 3600e3).toISOString())}.` : ''}`)}
          <div class="ff"><label class="toggle"><input type="checkbox" id="f-active" ${v.active ? 'checked' : ''}><span class="track"></span>Activa</label><div class="hint">Una aplicación inactiva se conserva con su histórico, pero no se procesa ni genera alertas nuevas.</div></div>
          ${modelsSection()}
        </div></div>
        <div class="form-actions"><a class="btn" href="${edit ? `#/aplicaciones/${key}` : '#/aplicaciones'}">Cancelar</a><button type="submit" class="btn flat">Guardar</button></div>
      </form>`;
  }
  VigIA.appSave = () => {
    const g = (id) => document.getElementById('f-' + id);
    const v = { key: g('key').value.trim(), name: g('name').value.trim(), contact: g('contact').value.trim(), criticality: g('crit').value, active: g('active').checked, analysisHours: g('hours').value.trim() };
    const { edit, orig } = formCtx; const e = {};
    if (!v.key) e.key = 'Obligatorio.'; else if (!KEY_RE.test(v.key)) e.key = 'Solo minúsculas, números, guiones y guion bajo, sin espacios.'; else if (!edit && findApp(v.key)) e.key = 'El identificador ya existe.';
    if (!v.name) e.name = 'Obligatorio.';
    if (v.contact && !EMAIL_RE.test(v.contact)) e.contact = 'Introduce una dirección de email válida.';
    // ESP-31 R2: entero entre 1 y 720.
    if (!/^\d+$/.test(v.analysisHours) || +v.analysisHours < 1 || +v.analysisHours > 720) e.hours = 'Introduce un número entero de horas entre 1 y 720.'; else v.analysisHours = +v.analysisHours;
    ['key', 'name', 'contact', 'hours'].forEach((k) => setErr(k, e[k]));
    if (Object.keys(e).length) { document.querySelector('.ff.invalid .field')?.focus(); return; }
    let a;
    if (edit) { a = orig; Object.assign(a, { name: v.name, contact: v.contact || null, criticality: v.criticality, active: v.active, analysisHours: v.analysisHours }); }
    else { a = { ...v, contact: v.contact || null, repos: [], models: formCtx.models, lastSync: null, lastAnalysis: null, created: nowIso(), createdBy: D.user.email }; D.applications.push(a); }
    touch(a); invSt.open.add(a.key);
    // ESP-21 R11: al crear una aplicación se presenta su cuestionario de clasificación de riesgo.
    if (!edit) { clSt = null; location.hash = `#/aplicaciones/${a.key}/clasificacion`; snack(`Aplicación ${a.key} creada. Clasifica su nivel de riesgo para terminar el alta.`); return; }
    location.hash = '#/aplicaciones';
    snack(`Aplicación ${a.key} guardada`);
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
  /* ESP-30: los componentes de la aplicación se eligen del catálogo (librerías, modelos, proveedores y runtimes).
   * Los modelos importados de un archivo (ESP-03) se resuelven por nombre; todos se cruzan con las noticias. */
  const CTYPES = [['librería', 'Librerías'], ['modelo', 'Modelos'], ['proveedor', 'Proveedores'], ['runtime', 'Runtimes']];
  const TYPE_L = { librería: 'Librería', modelo: 'Modelo', proveedor: 'Proveedor', runtime: 'Runtime' };
  const compOf = (m) => m.component || resolveModel(m.name);
  const catById = (id) => D.catalog.find((c) => c.id === id);
  function modelsSection() {
    const ms = formCtx.models;
    const rows = ms.map((m, i) => { const cid = compOf(m); const c = cid && catById(cid); return `<tr>
      <td><div class="cell-title">${esc(c ? c.name : m.name)}</div><div class="cell-sub mono">${esc(cid || m.name)}</div></td>
      <td>${c ? `<span class="tag t-${c.type === 'librería' ? 'lib' : c.type}">${TYPE_L[c.type]}</span>` : '<span class="muted">—</span>'}</td>
      <td class="mono">${m.version ? esc(m.version) : '<span class="muted">—</span>'}</td>
      <td>${cid ? '<span class="chip ok">Se analiza</span>' : '<span class="chip warn">No está en el catálogo</span>'}</td>
      <td>${m.origin === 'manual' ? 'Manual' : `Importado de <span class="mono">${esc(m.origin)}</span>`}${m.evidence ? `<div class="cell-sub" style="max-width:240px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="${esc(m.evidence.fragment)}">línea ${m.evidence.line} · <span class="mono">${esc(m.evidence.fragment)}</span></div>` : ''}</td>
      <td>${fmt(m.updated)}<div class="cell-sub">${esc(m.updatedBy)}</div></td>
      <td class="act"><button type="button" class="icon-btn" aria-label="Acciones de ${esc(m.name)}" onclick="VigIA.modelMenu(event,${i})">${icon('more')}</button></td></tr>`; }).join('');
    const pend = ms.filter((m) => !compOf(m)).length;
    const CT_ONE = { librería: 'librería', modelo: 'modelo', proveedor: 'proveedor', runtime: 'runtime' };
    const byType = CTYPES.map(([t, l]) => [t, l, ms.filter((m) => { const c = compOf(m) && catById(compOf(m)); return c && c.type === t; }).length]).filter(([, , n]) => n);
    return `<div id="models-sec" class="full" style="border-top:1px solid var(--vigia-border);margin:4px -20px 0;padding:20px 20px 0">
      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:flex-start;margin-bottom:12px">
        <div style="flex:1 1 320px"><h3 style="margin:0;font-size:16px">Componentes de IA <span class="tags" style="display:inline-flex;margin-left:6px;vertical-align:2px"><span class="tag">${ms.length}</span>${byType.map(([t, l, n]) => `<span class="tag">${n} ${n === 1 ? CT_ONE[t] : l.toLowerCase()}</span>`).join('')}${pend ? `<span class="tag warn">${pend} sin catálogo</span>` : ''}</span></h3>
        <div class="cell-sub" style="margin-top:2px">Librerías, modelos, proveedores y runtimes del catálogo que usa la aplicación. Todos se analizan contra las noticias y pueden generar alertas.${formCtx.edit ? '' : ' <b>Se guardarán junto con la aplicación.</b>'}</div></div>
        <button type="button" class="btn stroked" onclick="VigIA.importForm()">${icon('upload')}Importar archivo de configuración</button>
        <button type="button" class="btn stroked" onclick="VigIA.modelForm()">${icon('add')}Agregar modelo / proveedor</button>
      </div>
      ${ms.length ? `<div class="table-wrap" style="border:1px solid var(--vigia-border);border-radius:10px"><table class="t"><thead><tr><th>Componente</th><th>Tipo</th><th>Versión</th><th>Análisis</th><th>Origen</th><th>Última modificación</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`
        : '<div class="empty" style="padding:24px;border:1px dashed var(--vigia-border-strong);border-radius:10px">Esta aplicación aún no tiene componentes de IA registrados.</div>'}
    </div>`;
  }
  const modelsRefresh = () => { const el = document.getElementById('models-sec'); if (el) el.outerHTML = modelsSection(); };
  VigIA.modelMenu = (ev, i) => VigIA.menu(ev, [
    { label: 'Editar', icon: 'edit', action: () => VigIA.modelForm(i) },
    '-', { label: 'Eliminar', icon: 'delete', danger: true, action: () => VigIA.modelDelete(i) },
  ]);
  /* Diálogo «Agregar modelo / proveedor»: lista desplegable del catálogo con filtro por tipo
   * y filtrado por texto a medida que se escribe (nombre, identificador y alias). */
  let pk = null;
  const normQ = (x) => fold(x).replace(/[\s_-]/g, '');
  function pkMatches() {
    const q = normQ(pk.q); const used = new Set(formCtx.models.map(compOf).filter(Boolean));
    return D.catalog.filter((c) => c.active && (!pk.type || c.type === pk.type) && (!q || [c.name, c.id, ...c.aliases].some((x) => normQ(x).includes(q))))
      .sort((x, y) => CTYPES.findIndex(([t]) => t === x.type) - CTYPES.findIndex(([t]) => t === y.type) || x.name.localeCompare(y.name, 'es'))
      .map((c) => ({ c, used: used.has(c.id) && c.id !== pk.editId }));
  }
  function pkRender() {
    const el = document.getElementById('pk-list'); if (!el) return; const list = pkMatches(); const q = normQ(pk.q);
    const cnt = (t) => D.catalog.filter((c) => c.active && (!t || c.type === t) && (!q || [c.name, c.id, ...c.aliases].some((x) => normQ(x).includes(q)))).length;
    document.getElementById('pk-types').innerHTML = [['', 'Todos'], ...CTYPES].map(([t, l]) => `<button type="button" class="${pk.type === t ? 'on' : ''}" aria-pressed="${pk.type === t}" onclick="VigIA.pkType('${t}')">${l}<span class="n">${cnt(t)}</span></button>`).join('');
    el.innerHTML = list.length ? list.map(({ c, used }, i) => `<li role="option" id="pk-o-${i}" aria-selected="${pk.sel === c.id}" aria-disabled="${used}" class="${pk.sel === c.id ? 'sel' : ''} ${used ? 'used' : ''}" ${used ? '' : `onclick="VigIA.pkPick('${c.id}')"`}>
        <span class="tag t-${c.type === 'librería' ? 'lib' : c.type}">${TYPE_L[c.type]}</span>
        <span style="min-width:0;flex:1"><span class="cell-title">${esc(c.name)}</span><span class="cell-sub mono" style="display:block">${esc(c.id)}${c.provider ? ` · ${esc(c.provider.replace('provider:', ''))}` : ''}</span></span>
        ${used ? '<span class="cell-sub">Ya registrado</span>' : pk.sel === c.id ? icon('check', 'sm') : ''}</li>`).join('')
      : `<li class="pk-empty">Ningún elemento del catálogo coincide${pk.type ? ` en ${CTYPES.find(([t]) => t === pk.type)[1].toLowerCase()}` : ''}. Si falta, pídelo en <a href="#/catalogo" onclick="VigIA.close()">Catálogo</a>.</li>`;
    document.getElementById('pk-count').textContent = `${list.length} resultado${list.length === 1 ? '' : 's'}`;
    const c = pk.sel && catById(pk.sel);
    document.getElementById('pk-sel').innerHTML = c ? `<span class="tag t-${c.type === 'librería' ? 'lib' : c.type}">${TYPE_L[c.type]}</span><b>${esc(c.name)}</b><span class="cell-sub mono">${esc(c.id)}</span>` : '<span class="cell-sub">Ningún elemento seleccionado.</span>';
  }
  VigIA.pkType = (t) => { pk.type = t; pkRender(); };
  VigIA.pkQ = (v) => { pk.q = v; document.getElementById('pk-list').hidden = false; pkRender(); };
  VigIA.pkPick = (id) => { pk.sel = id; setErr('pk'); pkRender(); };
  VigIA.modelForm = (i) => {
    const m = i == null ? null : formCtx.models[i];
    pk = { type: '', q: '', sel: m ? compOf(m) : null, editId: m ? compOf(m) : null };
    dialog({ title: m ? 'Editar componente' : 'Agregar modelo / proveedor', wide: true, body: `
      <div class="ff" id="ff-pk"><label for="pk-q">Elemento del catálogo<span class="req">*</span></label>
        <div class="seg pk-types" id="pk-types" role="group" aria-label="Filtrar por tipo"></div>
        <div class="pk-combo"><span class="search" style="max-width:none;display:block">${icon('search')}<input id="pk-q" class="field" role="combobox" aria-expanded="true" aria-controls="pk-list" aria-autocomplete="list" autocomplete="off" placeholder="Escribe para filtrar: nombre, identificador o alias" oninput="VigIA.pkQ(this.value)" style="width:100%"></span>
          <ul id="pk-list" class="pk-list" role="listbox" aria-label="Elementos del catálogo"></ul>
          <div class="cell-sub" id="pk-count" style="text-align:right;margin-top:4px"></div></div>
        <div class="err" id="err-pk"></div></div>
      <div class="pk-selrow"><span class="cell-sub" style="flex:none">Seleccionado:</span><div id="pk-sel" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;min-width:0"></div></div>
      <div class="ff" id="ff-pkv" style="margin-top:14px;max-width:260px"><label for="f-pkv">Versión</label><input id="f-pkv" class="field mono" maxlength="50" value="${esc(m && m.version ? m.version : '')}" placeholder="p. ej. 1.52 o 2024-07-18"><div class="hint">Opcional. Afina el cruce con noticias de versiones concretas.</div></div>
      <div class="banner" style="margin-top:16px">${icon('info')}<div>Todos los elementos agregados se analizan contra las noticias en el próximo análisis de la aplicación y pueden generar alertas (ESP-08, ESP-09).</div></div>`,
      actions: [{ label: 'Cancelar' }, { label: m ? 'Guardar' : 'Agregar', cls: 'flat', keepOpen: true, action: () => VigIA.modelSave(i) }] });
    pkRender(); setTimeout(() => document.getElementById('pk-q')?.focus());
  };
  VigIA.modelSave = (i) => {
    if (!pk.sel) return setErr('pk', 'Elige un elemento del catálogo.');
    const c = catById(pk.sel); const version = document.getElementById('f-pkv').value.trim();
    closeOverlay();
    const stamp = { updated: nowIso(), updatedBy: D.user.email };
    if (i == null) formCtx.models.push({ component: c.id, name: c.name, version: version || null, origin: 'manual', created: stamp.updated, createdBy: stamp.updatedBy, ...stamp });
    else Object.assign(formCtx.models[i], { component: c.id, name: c.name, version: version || null }, stamp);
    modelsRefresh();
    snack(`${c.name} (${TYPE_L[c.type].toLowerCase()}) ${i == null ? 'agregado a la aplicación' : 'guardado'} · se analizará contra las noticias${formCtx.edit ? '' : ' · se guardará con la aplicación'}`);
  };
  VigIA.modelDelete = (i) => {
    const m = formCtx.models[i];
    dialog({ title: `¿Quitar ${m.name} de ${appLabel()}?`, tone: 'error', body: '<p>El componente dejará de figurar en la aplicación y de analizarse contra las noticias. Las alertas ya generadas se conservan con su componente y su evidencia.</p>',
      actions: [{ label: 'Cancelar' }, { label: 'Quitar', cls: 'danger flat', action: () => { formCtx.models.splice(i, 1); modelsRefresh(); snack(`${m.name} quitado de la aplicación`); } }] });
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
  const cfgError = (cat) => `<div class="result error" style="margin-top:16px">${icon('error', 'ico')}<div><b>Error de configuración</b><div>No hay ninguna plantilla activa <span class="mono">${cat} / generico</span>. Revísala en <a href="#/maestros/plantillas" onclick="VigIA.close()">Maestros › Plantillas de prompt</a>. No se ha procesado el archivo.</div></div></div>`;
  VigIA.importForm = () => {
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
    const cancel = '<button type="button" class="btn" onclick="VigIA.close()">Cancelar</button>';
    if (step === 'pick') {
      body.innerHTML = `<div class="ff" id="ff-file"><label for="f-file">Archivo<span class="req">*</span></label>
        <input id="f-file" type="file" class="field" style="height:auto;padding:8px" onchange="VigIA.impPick(this.files[0])">
        <div class="hint">Un único archivo .json, .env* (.env, .env.example, .env.production…) o .md, de hasta 1 MB.</div><div class="err" id="err-file"></div></div>
        <div id="imp-sel" class="cell-sub" style="margin-top:8px">${imp.name ? `Seleccionado: <span class="mono">${esc(imp.name)}</span>` : 'Prototipo: <button type="button" class="btn" style="height:28px;padding:0 6px" onclick="VigIA.impSample(\'.env\')">usar .env de ejemplo</button> <button type="button" class="btn" style="height:28px;padding:0 6px" onclick="VigIA.impSample(\'config.json\')">usar config.json de ejemplo</button>'}</div>${extra}`;
      foot.innerHTML = `${cancel}<button type="button" class="btn flat" ${imp.name ? '' : 'disabled'} onclick="VigIA.impAnon()">Anonimizar</button>`;
    } else if (step === 'busy') {
      body.innerHTML = `<div class="result info">${icon('sync', 'ico')}<div><b>${extra}</b><div>El archivo solo se procesa en memoria y no se guarda.</div></div></div>`;
      foot.innerHTML = `<button type="button" class="btn" disabled>Cancelar</button>`;
    } else if (step === 'anon') {
      const hl = esc(imp.anon.text).replace(/xxxx/g, '<span class="ph" style="background:var(--vigia-warning-soft);color:var(--vigia-warning)">xxxx</span>');
      body.innerHTML = `<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px"><span class="mono" style="font-weight:500">${esc(imp.name)}</span><span class="chip ${imp.anon.count ? 'warn' : 'ok'}">${imp.anon.count} valor${imp.anon.count === 1 ? '' : 'es'} sustituido${imp.anon.count === 1 ? '' : 's'} por xxxx</span><span class="cell-sub">Solo lectura · no se guarda</span></div>
        <pre class="code" style="max-height:300px" aria-label="Contenido anonimizado">${hl}</pre>${extra}`;
      foot.innerHTML = `${cancel}<button type="button" class="btn flat" onclick="VigIA.impDetect()">${icon('search')}Detectar modelos</button>`;
    } else if (step === 'done') {
      body.innerHTML = extra;
      foot.innerHTML = '<button type="button" class="btn flat" onclick="VigIA.close()">Cerrar</button>';
    }
  }
  VigIA.impSample = (name) => { imp.name = name; imp.text = SAMPLES[name]; impStep('pick'); };
  VigIA.impPick = (file) => {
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
  VigIA.impAnon = () => {
    if (!tplOk('anonimizacion-configuracion')) return impStep('pick', cfgError('anonimizacion-configuracion'));
    impStep('busy', 'Anonimizando…');
    setTimeout(() => { imp.anon = anonymize(imp.text); impStep('anon'); }, 900);
  };
  VigIA.impDetect = () => {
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
      <button type="button" class="icon-btn" id="tok-eye" aria-label="Mostrar token" aria-pressed="false" style="position:absolute;right:1px;top:1px;width:36px;height:36px" onclick="VigIA.tokVis()">${icon('eye', 'sm')}</button></div>
      <div class="hint">${TOKEN_HINT}</div><div class="err" id="err-token"></div></div>`;
  VigIA.tokVis = () => { const i = document.getElementById('f-token'), b = document.getElementById('tok-eye'); const show = i.type === 'password'; i.type = show ? 'text' : 'password'; b.setAttribute('aria-pressed', String(show)); b.setAttribute('aria-label', show ? 'Ocultar token' : 'Mostrar token'); };
  VigIA.repoForm = (key, repo) => {
    const a = findApp(key); const x = repo ? D.repositories[repo] : null;
    const others = repo ? D.applications.filter((o) => o.key !== key && o.repos.includes(repo)).map((o) => o.key) : [];
    const tokenBlock = repo ? `<div class="ff" id="ff-token" style="margin-bottom:16px"><label>Token de acceso</label>
        <div id="tok-box" style="display:flex;align-items:center;gap:12px;padding:10px 12px;border:1px solid var(--vigia-border);border-radius:var(--vigia-radius-sm);background:var(--vigia-surface-2)">${icon('lock', 'sm')}
          <div style="flex:1;min-width:0"><div class="mono">••••••••••••••••</div><div class="cell-sub">Configurado el ${fmt(x.tokenSetAt || '2026-09-20T09:00:00')} por ${esc(x.tokenSetBy || 'alejo@acme.com')}. No se puede consultar.</div></div>
          <button type="button" class="btn stroked" onclick="VigIA.tokReplace()">Reemplazar token</button></div>
        <div class="hint">Por seguridad el token no se muestra. Si lo reemplazas, el nuevo token sustituirá al actual al guardar.</div></div>`
      : `<div id="tok-wrap">${tokenInput('Token de acceso')}</div><div id="tok-shared" class="banner" style="display:none;margin-bottom:16px">${icon('lock')}<div>Este repositorio ya existe en el sistema y tiene un token configurado: se asociará con ese mismo token. Para cambiarlo, edita el repositorio y usa <b>Reemplazar token</b>.</div></div>`;
    dialog({ title: repo ? 'Editar repositorio' : `Agregar repositorio a ${a.name}`, body: `
      <div class="ff" id="ff-repo" style="margin-bottom:16px"><label for="f-repo">Repositorio<span class="req">*</span></label><input id="f-repo" class="field mono" value="${esc(repo || '')}" ${repo ? 'disabled' : 'oninput="VigIA.repoCheck()"'} placeholder="owner/nombre"><div class="hint">${repo ? 'No editable una vez agregado.' + (others.length ? ` También pertenece a: ${others.join(', ')}.` : '') : 'Formato owner/nombre. Si ya existe en el sistema se asocia sin duplicarlo.'}</div><div class="err" id="err-repo"></div></div>
      <div class="ff" id="ff-branch" style="margin-bottom:16px"><label for="f-branch">Rama</label><input id="f-branch" class="field mono" value="${esc(x && x.branch !== '—' && x.branch !== 'por defecto' ? x.branch : '')}" placeholder="rama por defecto"><div class="hint">Si no se indica se usa la rama por defecto del repositorio.</div><div class="err" id="err-branch"></div></div>
      ${tokenBlock}
      <div class="ff"><label class="toggle"><input type="checkbox" id="f-ractive" ${!x || x.active ? 'checked' : ''}><span class="track"></span>Activo</label><div class="hint">Solo se procesa si está activo y pertenece al menos a una aplicación activa.</div></div>`,
      actions: [{ label: 'Cancelar' }, { label: repo ? 'Guardar' : 'Agregar', cls: 'flat', keepOpen: true, action: () => VigIA.repoSave(key, repo) }] });
  };
  VigIA.repoCheck = () => {
    const n = document.getElementById('f-repo').value.trim(); const shared = !!D.repositories[n];
    document.getElementById('tok-wrap').style.display = shared ? 'none' : '';
    document.getElementById('tok-shared').style.display = shared ? '' : 'none';
  };
  VigIA.tokReplace = () => {
    const box = document.getElementById('ff-token');
    box.outerHTML = tokenInput('Nuevo token de acceso').replace('<div class="err" id="err-token"></div></div>', '<div class="err" id="err-token"></div><button type="button" class="btn" style="margin-top:4px;padding:0 8px" onclick="VigIA.tokCancel()">No reemplazar</button></div>');
    document.getElementById('f-token').focus();
  };
  VigIA.tokCancel = () => { const r = document.querySelector('.dialog #f-repo').value; const k = D.applications.find((o) => o.repos.includes(r)).key; VigIA.repoForm(k, r); };
  VigIA.repoSave = (key, repo) => {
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
      `<div class="kpis">${kpi('Librerías', t.libraries)}${kpi('Modelos', t.models)}${kpi('Proveedores', t.providers)}${kpi('Runtimes', t.runtimes)}${kpi('Sin resolver', t.unresolved, 'Usos sin componente (ESP-05)', 'warn')}</div>
      <section class="card">
        <div class="filters">
          <div class="search">${icon('search', 'sm')}<input class="field" placeholder="Buscar identificador, nombre o alias" value="${esc(catSt.q)}" oninput="VigIA.catF('q',this.value)" aria-label="Buscar"></div>
          <select class="field" onchange="VigIA.catF('type',this.value)" aria-label="Tipo"><option value="">Tipo: todos</option>${['librería', 'modelo', 'proveedor', 'runtime'].map((x) => `<option ${catSt.type === x ? 'selected' : ''}>${x}</option>`).join('')}</select>
          <select class="field" onchange="VigIA.catF('active',this.value)" aria-label="Estado"><option value="">Estado: todos</option><option value="1">Activos</option><option value="0">Inactivos</option></select>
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
    document.getElementById('cat-body').innerHTML = rows.map((c) => `<tr class="clickable ${c.active ? '' : 'dim'}" onclick="VigIA.catDetail('${c.id}')">
      <td class="mono">${esc(c.id)}</td><td class="cell-title">${esc(c.name)}</td><td><span class="tag">${c.type}</span></td>
      <td class="mono">${c.provider ? esc(c.provider.replace('provider:', '')) : '<span class="muted">—</span>'}</td>
      <td><div class="tags">${c.aliases.slice(0, 2).map((a) => `<span class="tag">${esc(a)}</span>`).join('')}${c.aliases.length > 2 ? `<span class="tag">+${c.aliases.length - 2}</span>` : ''}</div></td>
      <td class="num">${c.usage}</td><td>${c.active ? '<span class="chip ok">Activo</span>' : '<span class="chip">Inactivo</span>'}</td></tr>`).join('') || `<tr><td colspan="7" class="empty">Ningún componente coincide.</td></tr>`;
  }
  VigIA.catF = (k, v) => { catSt[k] = v; catRefresh(); };
  VigIA.catS = (k) => { catSt.dir = catSt.sort === k ? -catSt.dir : 1; catSt.sort = k; catRefresh(); };
  VigIA.catDetail = (id) => {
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
  const alSt = { tab: 'todas', q: '', prio: '', event: '', app: '', news: '', sel: new Set(), page: 1, size: 10, sort: 'detected', dir: -1 };
  const isOpen = (a) => ['nueva', 'notificada'].includes(a.status);
  function viewAlerts() {
    const n = { todas: D.alerts.length, criticas: D.alerts.filter((a) => a.priority === 'P1').length, sin: D.alerts.filter(isOpen).length };
    const events = [...new Set(D.alerts.map((a) => a.event))];
    return head('Alertas', 'Noticias clasificadas que afectan a componentes en uso, una por noticia y aplicación. La valoración individual (útil, ruido, resuelta) se hace desde Slack o CLI.',
      `<button class="btn flat" id="al-mark" onclick="VigIA.alMark()" disabled>${icon('doneall')}Marcar revisadas</button>`) +
      `<section class="card">
        <div class="tabs" role="tablist">${[['todas', 'Todas', n.todas], ['criticas', 'Críticas', n.criticas], ['sin', 'Sin revisar', n.sin]].map(([k, l, c]) => `<button role="tab" aria-selected="${alSt.tab === k}" class="${alSt.tab === k ? 'active' : ''}" onclick="VigIA.alTab('${k}')">${l}<span class="n">${c}</span></button>`).join('')}</div>
        <div class="filters">
          <div class="search">${icon('search', 'sm')}<input class="field" placeholder="Buscar noticia o componente" value="${esc(alSt.q)}" oninput="VigIA.alF('q',this.value)" aria-label="Buscar"></div>
          <select class="field" onchange="VigIA.alF('prio',this.value)" aria-label="Prioridad"><option value="">Prioridad: todas</option><option>P1</option><option>P2</option><option>P3</option></select>
          <select class="field" onchange="VigIA.alF('event',this.value)" aria-label="Tipo de evento"><option value="">Tipo de evento: todos</option>${events.map((e) => `<option>${e}</option>`).join('')}</select>
          <select class="field" onchange="VigIA.alF('app',this.value)" aria-label="Aplicación"><option value="">Aplicación: todas</option>${D.applications.filter((a) => a.active).map((a) => `<option value="${a.key}">${esc(a.name)}</option>`).join('')}</select>
          ${alSt.news && newsById(alSt.news) ? `<span class="fchip">${icon('rss', 'sm')}Noticia: ${esc(newsById(alSt.news).title)}<button type="button" class="icon-btn" aria-label="Quitar filtro de noticia" onclick="location.hash='#/alertas'">${icon('close', 'sm')}</button></span>` : ''}
        </div>
        <div class="table-wrap"><table class="t"><thead id="al-head"></thead><tbody id="al-body"></tbody></table></div>
        <div id="al-pager"></div>
      </section>`;
  }
  function alRows() {
    const q = norm(alSt.q);
    return D.alerts.filter((a) => (alSt.tab === 'todas' || (alSt.tab === 'criticas' ? a.priority === 'P1' : isOpen(a))) &&
      (!alSt.prio || a.priority === alSt.prio) && (!alSt.news || (newsById(alSt.news) || { alerts: [] }).alerts.includes(a.id)) && (!alSt.event || a.event === alSt.event) && (!alSt.app || a.apps.includes(alSt.app)) &&
      (!q || norm(a.title + ' ' + a.component).includes(q))).sort(cmp(alSt.sort, alSt.dir));
  }
  function alRefresh() {
    const all = alRows(); const rows = all.slice((alSt.page - 1) * alSt.size, alSt.page * alSt.size);
    const allSel = rows.length && rows.every((a) => alSt.sel.has(a.id));
    document.getElementById('al-head').innerHTML = `<tr><th class="check"><input type="checkbox" aria-label="Seleccionar página" ${allSel ? 'checked' : ''} onclick="VigIA.alSelAll(this.checked)"></th>${sortTh(alSt, 'priority', 'Prioridad', 'alS')}<th>Noticia</th><th>Componente · evento</th><th>Alcance</th>${sortTh(alSt, 'detected', 'Detectada', 'alS')}<th>Estado</th></tr>`;
    document.getElementById('al-body').innerHTML = rows.map((a) => `<tr class="clickable" onclick="VigIA.alDetail('${a.id}')">
      <td class="check" onclick="event.stopPropagation()"><input type="checkbox" aria-label="Seleccionar ${a.id}" ${alSt.sel.has(a.id) ? 'checked' : ''} onclick="VigIA.alSel('${a.id}',this.checked)"></td>
      <td>${prio(a.priority)}</td>
      <td style="max-width:420px"><div class="cell-title">${esc(a.title)}</div><div class="tags" style="margin-top:4px"><span class="cell-sub mono">${esc(a.source)}</span>${a.flags.map((f) => `<span class="tag warn">${esc(f)}</span>`).join('')}</div></td>
      <td><div class="mono">${esc(a.component)}</div><div class="cell-sub">${esc(a.event)}${a.effective ? ` · efectiva ${fmtDay(a.effective)}` : ''}</div></td>
      <td><div>${a.apps.map((k) => esc(D.applications.find((x) => x.key === k).name)).join(', ')}</div><div class="cell-sub">${a.repos.length} repositorio${a.repos.length !== 1 ? 's' : ''}</div></td>
      <td>${fmt(a.detected)}</td><td>${alertChip(a.status)}</td></tr>`).join('') || `<tr><td colspan="7" class="empty">No hay alertas en esta vista.</td></tr>`;
    document.getElementById('al-pager').innerHTML = pager(all.length, alSt, 'alP');
    const m = document.getElementById('al-mark'); m.disabled = !alSt.sel.size; m.innerHTML = `${icon('doneall')}Marcar revisadas${alSt.sel.size ? ` (${alSt.sel.size})` : ''}`;
  }
  VigIA.alTab = (t) => { alSt.tab = t; alSt.page = 1; render(); };
  VigIA.alF = (k, v) => { alSt[k] = v; alSt.page = 1; alRefresh(); };
  VigIA.alS = (k) => { alSt.dir = alSt.sort === k ? -alSt.dir : (k === 'detected' ? -1 : 1); alSt.sort = k; alRefresh(); };
  VigIA.alP = (d) => { alSt.page += d; alRefresh(); };
  VigIA.alSel = (id, on) => { on ? alSt.sel.add(id) : alSt.sel.delete(id); alRefresh(); };
  VigIA.alSelAll = (on) => { alRows().slice((alSt.page - 1) * alSt.size, alSt.page * alSt.size).forEach((a) => (on ? alSt.sel.add(a.id) : alSt.sel.delete(a.id))); alRefresh(); };
  VigIA.alMark = () => {
    const n = alSt.sel.size;
    dialog({ title: `Marcar ${n} alerta${n > 1 ? 's' : ''} como revisada${n > 1 ? 's' : ''}`, body: '<p>Equivale a ejecutar <span class="mono">rate-alert</span> sobre cada alerta seleccionada. La valoración útil / ruido / resuelta sigue haciéndose desde Slack o CLI.</p>',
      actions: [{ label: 'Cancelar' }, { label: 'Marcar revisadas', cls: 'flat', action: () => { D.alerts.forEach((a) => alSt.sel.has(a.id) && (a.status = 'revisada')); alSt.sel.clear(); render(); snack(`${n} alerta${n > 1 ? 's' : ''} marcada${n > 1 ? 's' : ''} como revisada${n > 1 ? 's' : ''}`); } }] });
  };
  VigIA.alDetail = (id) => {
    const a = D.alerts.find((x) => x.id === id);
    drawer(`${prio(a.priority)} <span style="margin-left:8px">${a.id}</span>`, `<h3 style="margin:0 0 12px;font-size:16px">${esc(a.title)}</h3>
      <dl class="dl" style="grid-template-columns:150px 1fr">
        <dt>Componente</dt><dd class="mono">${esc(a.component)}</dd><dt>Tipo de evento</dt><dd>${esc(a.event)}</dd><dt>Severidad</dt><dd>${esc(a.severity)}</dd>
        <dt>Fecha efectiva</dt><dd>${a.effective ? fmtDay(a.effective) : '—'}</dd><dt>Fuente</dt><dd><a href="#/maestros/fuentes/${a.source}" onclick="VigIA.close()">${esc(a.source)}</a></dd>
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
          <div class="search">${icon('search', 'sm')}<input class="field" placeholder="Buscar en el resumen" oninput="VigIA.acF('q',this.value)" aria-label="Buscar"></div>
          <select class="field" onchange="VigIA.acF('proc',this.value)" aria-label="Proceso"><option value="">Proceso: todos</option>${Object.entries(D.processes).map(([k2, v]) => `<option value="${k2}">${v}</option>`).join('')}</select>
          <select class="field" onchange="VigIA.acF('result',this.value)" aria-label="Resultado"><option value="">Resultado: todos</option><option value="ok">Correcto</option><option value="warning">Con avisos</option><option value="error">Error</option></select>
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
    document.getElementById('ac-body').innerHTML = rows.map((r) => `<tr class="clickable" onclick="VigIA.acDetail('${r.id}')">
      <td><div class="cell-title">${esc(D.processes[r.process])}</div><div class="cell-sub mono">${r.process}</div></td><td>${r.origin}</td><td>${fmt(r.start)}</td><td class="num">${dur(r.dur)}</td><td>${runChip(r.result)}</td>
      <td style="max-width:420px"><div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(r.summary)}</div></td></tr>`).join('') || `<tr><td colspan="6" class="empty">Sin ejecuciones.</td></tr>`;
    document.getElementById('ac-pager').innerHTML = pager(all.length, acSt, 'acP');
  }
  VigIA.acF = (k, v) => { acSt[k] = v; acSt.page = 1; acRefresh(); };
  VigIA.acP = (d) => { acSt.page += d; acRefresh(); };
  VigIA.acDetail = (id) => {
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
          <div class="search">${icon('search', 'sm')}<input class="field" placeholder="Buscar por identificador, nombre o URL" value="${esc(srcSt.q)}" oninput="VigIA.srcF('q',this.value)" aria-label="Buscar"></div>
          <select class="field" onchange="VigIA.srcF('type',this.value)" aria-label="Tipo"><option value="">Tipo: todos</option>${Object.entries(SRC_TYPES).map(([k, v]) => `<option value="${k}" ${srcSt.type === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
          <select class="field" onchange="VigIA.srcF('status',this.value)" aria-label="Estado"><option value="">Estado: todos</option>${Object.entries(SRC_STATUS).map(([k, v]) => `<option value="${k}" ${srcSt.status === k ? 'selected' : ''}>${v[0]}</option>`).join('')}</select>
          <select class="field" onchange="VigIA.srcF('enabled',this.value)" aria-label="Activa"><option value="">Activa: todas</option><option value="1" ${srcSt.enabled === '1' ? 'selected' : ''}>Sí</option><option value="0" ${srcSt.enabled === '0' ? 'selected' : ''}>No</option></select>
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
      <td class="act" onclick="event.stopPropagation()"><button class="icon-btn" aria-label="Acciones de ${esc(s.code)}" onclick="VigIA.srcMenu(event,'${s.code}')">${icon('more')}</button></td></tr>`).join('') ||
      `<tr><td colspan="8" class="empty">Ninguna fuente coincide con la búsqueda.</td></tr>`;
    document.getElementById('src-pager').innerHTML = pager(all.length, srcSt, 'srcP');
  }
  VigIA.srcF = (k, v) => { srcSt[k] = v; srcSt.page = 1; srcRefresh(); };
  VigIA.srcS = (k) => { srcSt.dir = srcSt.sort === k ? -srcSt.dir : 1; srcSt.sort = k; srcRefresh(); };
  VigIA.srcP = (d) => { srcSt.page += d; srcRefresh(); };
  VigIA.srcMenu = (ev, code) => {
    const s = findSrc(code);
    VigIA.menu(ev, [
      { label: 'Ver detalle', icon: 'eye', action: () => (location.hash = `#/maestros/fuentes/${code}`) },
      { label: 'Editar', icon: 'edit', action: () => (location.hash = `#/maestros/fuentes/${code}/editar`) },
      { label: s.enabled ? 'Desactivar' : 'Activar', icon: 'power', action: () => VigIA.srcToggle(code) },
      { label: 'Validar ahora', icon: 'check', action: () => VigIA.srcValidate(code) }, '-',
      { label: 'Eliminar', icon: 'delete', danger: true, action: () => VigIA.srcDelete(code) },
    ]);
  };
  const touch = (o) => { o.updated = nowIso(); o.updatedBy = D.user.email; };
  VigIA.srcToggle = (code) => { const s = findSrc(code); s.enabled = !s.enabled; touch(s); render(); snack(`Fuente ${code} ${s.enabled ? 'activada' : 'desactivada'}`); };
  VigIA.srcValidate = (code) => {
    const s = findSrc(code); snack(`Validando ${code}…`);
    setTimeout(() => { const r = feedCheck(s.url); s.status = r.ok ? 'ok' : 'error'; s.lastError = r.error; render(); snack(r.ok ? `${code}: feed válido · Operativa` : `${code}: ${r.error} · En error`); }, 900);
  };
  VigIA.srcDelete = (code) => {
    const s = findSrc(code);
    if (s.news > 0) {
      dialog({ title: 'No se puede eliminar la fuente', tone: 'warn', body: `<p>La fuente <b class="mono">${esc(code)}</b> tiene <b>${s.news} noticias asociadas</b> y no puede eliminarse para conservar el histórico.</p><p>Puedes desactivarla: dejará de consultarse, pero se conservará con sus noticias.</p>`,
        actions: [{ label: 'Cancelar' }, ...(s.enabled ? [{ label: 'Desactivar fuente', cls: 'flat', action: () => VigIA.srcToggle(code) }] : [])] });
      return;
    }
    dialog({ title: '¿Eliminar la fuente?', tone: 'error', body: `<p>Se eliminará <b class="mono">${esc(code)}</b> de forma definitiva. No tiene noticias asociadas.</p>`,
      actions: [{ label: 'Cancelar' }, { label: 'Eliminar', cls: 'danger flat', action: () => { D.sources.splice(D.sources.indexOf(s), 1); location.hash = '#/maestros/fuentes'; snack(`Fuente ${code} eliminada`); } }] });
  };

  /* ---------- ESP-29 · Histórico de noticias de una fuente ----------
   * En la app salen de GET /api/news-sources/{code}/news (paginado en servidor). Aquí se generan de forma
   * determinista: las noticias que generaron alertas (agrupadas por fuente y título) más relleno hasta el total. */
  const NEWS_ST = { clasificada: ['Clasificada', 'ok'], 'no-relevante': ['No relevante', ''], pendiente: ['Pendiente', 'info'], error: ['Error', 'error'] };
  let NEWS_IDX = null;
  function alertNews() {
    if (NEWS_IDX) return NEWS_IDX;
    const g = new Map();
    [...D.alerts].sort((a, b) => (a.id < b.id ? -1 : 1)).forEach((a) => { const k = a.source + '|' + a.title; if (!g.has(k)) g.set(k, { source: a.source, title: a.title, alerts: [], detected: a.detected, component: a.component }); g.get(k).alerts.push(a.id); });
    NEWS_IDX = [...g.values()].map((x, i) => { const smp = Object.values(D.newsSamples).flat().find((y) => y.title === x.title && y.r);
      const d = new Date(new Date(x.detected).getTime() - 2 * 3600e3).toISOString().slice(0, 19);
      return { id: 'N-' + (55120 + i * 7), title: x.title, url: '#', published: d, ingested: new Date(new Date(x.detected).getTime() - 3600e3).toISOString().slice(0, 19), st: 'clasificada', summary: smp ? smp.r.summary : `Afecta a ${x.component}.`, alerts: x.alerts, source: x.source }; });
    return NEWS_IDX;
  }
  const newsById = (id) => alertNews().find((x) => x.id === id);
  const NS_FILL = { rss_atom: ['Novedades del mes en la plataforma', 'Guía: buenas prácticas de seguridad', 'Caso de éxito de un cliente', 'Webinar: IA generativa en producción', 'Mejoras de rendimiento en la consola', 'Actualización de la política de uso', 'Nuevas regiones disponibles', 'Cambios en los límites de uso', 'Anuncio de evento para desarrolladores', 'Resumen trimestral de producto'] };
  function srcNews(s) {
    if (s._news) return s._news;
    const own = alertNews().filter((x) => x.source === s.code);
    let seed = s.code.length * 7919 + 13; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const samples = (D.newsSamples[s.code] || []).filter((x) => !own.some((o) => o.title === x.title));
    const pool = s.code === 'azure-updates' ? PN_EXTRA_AZ : s.code === 'openai-blog' ? PN_EXTRA : NS_FILL.rss_atom;
    const list = own.map((x) => ({ ...x }));
    samples.forEach((x, i) => { const d = (x.date || '2026-09-20') + 'T0' + (6 + (i % 3)) + ':00:00'; list.push({ id: 'N-' + (54000 + s.code.length * 100 + i), title: x.title, url: '#', published: d, ingested: d.replace(/T0(\d)/, (m, h) => 'T0' + (+h + 1)), st: x.r ? 'clasificada' : 'no-relevante', summary: x.r ? x.r.summary : x.nr || 'No afecta a componentes de IA del catálogo.', alerts: [] }); });
    let t = new Date('2026-10-03T10:00:00').getTime(); let v = [4, 2, 0];
    for (let i = 0; list.length < s.news; i++) {
      t -= (6 + rnd() * 16) * 3600e3; const d = new Date(t).toISOString().slice(0, 19);
      const rel = s.type !== 'rss_atom'; if (rel) { v[2]++; if (rnd() < .15) { v[1]++; v[2] = 0; } }
      const title = rel ? `${s.name.split(' — ')[1] || s.name} ${v.join('.')}` : pool[Math.floor(rnd() * pool.length)];
      const stt = i < 2 && s.enabled ? 'pendiente' : i % 23 === 11 ? 'error' : rnd() < .3 ? 'clasificada' : 'no-relevante';
      list.push({ id: 'N-' + (40000 + s.code.length * 1000 + i), title, url: '#', published: d, ingested: new Date(t + (20 + rnd() * 90) * 60e3).toISOString().slice(0, 19), st: stt,
        summary: stt === 'clasificada' ? 'Cambio menor sin impacto en los componentes en uso.' : stt === 'no-relevante' ? 'No afecta a componentes de IA del catálogo.' : stt === 'error' ? 'La clasificación devolvió un JSON inválido.' : 'Pendiente de clasificar.', alerts: [] });
    }
    s._news = list.sort((a, b) => (a.published < b.published ? 1 : a.published > b.published ? -1 : a.ingested < b.ingested ? 1 : -1));
    return s._news;
  }
  const nsSt = { code: null, q: '', from: '', to: '', page: 1, size: 20, err: '' };
  const fold = (x) => norm(x).normalize('NFD').replace(/[̀-ͯ]/g, '');
  function nsRows() {
    const s = findSrc(nsSt.code); if (!s) return []; const q = fold(nsSt.q); const bad = nsSt.from && nsSt.to && nsSt.from > nsSt.to;
    return srcNews(s).filter((x) => (!q || fold(x.title + ' ' + x.summary).includes(q)) && (bad || ((!nsSt.from || x.published.slice(0, 10) >= nsSt.from) && (!nsSt.to || x.published.slice(0, 10) <= nsSt.to))));
  }
  function nsRefresh() {
    const el = document.getElementById('ns-table'); if (!el) return; const s = findSrc(nsSt.code); const all = srcNews(s); const rows = nsRows();
    const bad = nsSt.from && nsSt.to && nsSt.from > nsSt.to;
    document.getElementById('ns-err').textContent = bad ? 'La fecha Desde no puede ser posterior a Hasta' : '';
    document.getElementById('ff-ns-from').classList.toggle('invalid', !!bad);
    document.getElementById('ns-count').textContent = `${rows.length} noticias`;
    const page = rows.slice((nsSt.page - 1) * nsSt.size, nsSt.page * nsSt.size);
    el.innerHTML = rows.length ? `<div class="table-wrap"><table class="t"><thead><tr><th>Publicada</th><th style="min-width:320px">Noticia</th><th>Clasificación</th><th>Impacto</th><th>Ingestada</th></tr></thead><tbody>
      ${page.map((x) => `<tr>
        <td style="white-space:nowrap">${fmt(x.published)}</td>
        <td><a class="cell-title" href="${esc(x.url)}" target="_blank" rel="noopener" style="color:inherit">${esc(x.title)}</a><div class="cell-sub" style="max-width:520px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="${esc(x.summary)}">${esc(x.summary)}</div></td>
        <td><span class="chip ${NEWS_ST[x.st][1]}">${NEWS_ST[x.st][0]}</span></td>
        <td style="white-space:nowrap">${x.alerts.length ? `<a class="impact" href="#/alertas?noticia=${x.id}">${icon('bell', 'sm')}${x.alerts.length} alerta${x.alerts.length > 1 ? 's' : ''}</a>` : '<span class="muted">—</span>'}</td>
        <td style="white-space:nowrap">${fmtDay(x.ingested)}</td></tr>`).join('')}
      </tbody></table></div>${pager(rows.length, nsSt, 'nsP')}` : `<div class="empty">${all.length ? 'Ninguna noticia coincide con los filtros.' : 'Esta fuente aún no ha traído noticias.'}${all.length ? '<div style="margin-top:12px"><button class="btn stroked" onclick="VigIA.nsClear()">Limpiar</button></div>' : ''}</div>`;
  }
  VigIA.nsF = (k, v) => { nsSt[k] = v; nsSt.page = 1; nsRefresh(); };
  VigIA.nsP = (d) => { nsSt.page += d; nsRefresh(); };
  VigIA.nsClear = () => { Object.assign(nsSt, { q: '', from: '', to: '', page: 1 }); render(); };

  function viewSourceDetail(code) {
    const s = findSrc(code); if (!s) return notFound();
    if (nsSt.code !== code) Object.assign(nsSt, { code, q: '', from: '', to: '', page: 1 });
    const own = tplFor(code); const generic = tplFor('generico');
    const usesOwn = own && own.enabled;
    const personalize = own ? `#/maestros/plantillas/vigilancia/${code}/editar` : `#/maestros/plantillas/nueva?categoria=vigilancia&identificador=${code}`;
    return head(`${esc(s.name)} ${srcChip(s.status)}`, `<span class="mono">${esc(s.code)}</span>${s.enabled ? '' : ' · <b>Desactivada</b>'}`,
      `<button class="btn stroked" onclick="VigIA.srcValidate('${code}')">${icon('check')}Validar ahora</button>
       <button class="btn stroked" onclick="VigIA.srcToggle('${code}')">${icon('power')}${s.enabled ? 'Desactivar' : 'Activar'}</button>
       <button class="btn stroked danger" onclick="VigIA.srcDelete('${code}')">${icon('delete')}Eliminar</button>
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
            <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px"><button type="button" class="btn flat" onclick="VigIA.ptOpen('${code}')">${icon('play')}Probar prompt</button><a class="btn stroked" href="${personalize}">${icon('edit')}Personalizar</a>
            <a class="btn" href="#/maestros/plantillas/vigilancia/${usesOwn ? code : 'generico'}">Ver plantilla</a></div>
            <p class="cell-sub" style="margin:10px 0 0">Probar prompt evalúa el prompt con las noticias reales del feed, sin guardar nada.</p></div></section>
          <section class="card"><div class="card-head"><h2>Auditoría</h2></div><div class="card-body"><dl class="dl" style="grid-template-columns:120px 1fr">
            <dt>Alta</dt><dd>${fmt(s.created)}<div class="cell-sub">${esc(s.createdBy)}</div></dd><dt>Modificación</dt><dd>${fmt(s.updated)}<div class="cell-sub">${esc(s.updatedBy)}</div></dd></dl></div></section>
        </div>
      </div>
      <section class="card" style="margin-top:var(--vigia-space-5)" aria-labelledby="ns-title"><div class="card-head"><h2 id="ns-title">Histórico de noticias</h2><span class="cell-sub" style="margin-left:auto">${srcNews(s).length} noticias · ${srcNews(s).filter((x) => x.alerts.length).length} con impacto</span></div>
        <div class="filters">
          <label class="search">${icon('search')}<input class="field" placeholder="Buscar en título o resumen" value="${esc(nsSt.q)}" oninput="VigIA.nsF('q',this.value)" aria-label="Buscar en título o resumen"></label>
          <div class="ff inline" id="ff-ns-from"><label for="ns-from">Desde</label><input id="ns-from" type="date" class="field" value="${nsSt.from}" onchange="VigIA.nsF('from',this.value)"></div>
          <div class="ff inline"><label for="ns-to">Hasta</label><input id="ns-to" type="date" class="field" value="${nsSt.to}" onchange="VigIA.nsF('to',this.value)"></div>
          <button class="btn" onclick="VigIA.nsClear()">Limpiar</button>
          <span class="err" id="ns-err" role="alert" style="color:var(--vigia-danger);font-size:12px"></span>
          <span class="count" id="ns-count"></span></div>
        <div id="ns-table"></div></section>`;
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
  VigIA.ptOpen = (code) => {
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
              <input id="f-ptn" type="number" min="1" max="${PT_MAX}" class="field" value="${ptSt.n}" ${ptSt.running ? 'disabled' : ''} oninput="VigIA.ptN(this.value)" style="width:120px">
              <div class="hint" id="pt-est"></div><div class="err" id="err-ptn"></div></div>
            <button type="button" class="btn flat" id="pt-run" style="width:100%;margin-top:16px" ${ptSt.running ? 'disabled' : ''} onclick="VigIA.ptRun()">${icon('play')}${ptSt.results || ptSt.fail ? 'Volver a evaluar' : 'Evaluar'}</button>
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
  VigIA.ptN = (v) => {
    const n = Number(v); const ok = Number.isInteger(n) && n >= 1 && n <= PT_MAX;
    setErr('ptn', ok ? '' : `Debe ser un número entero entre 1 y ${PT_MAX}.`);
    document.getElementById('pt-run').disabled = !ok; if (ok) { ptSt.n = n; ptEstimate(); }
  };
  const pct = (c) => `${Math.round(c * 100)} %`;
  function ptCard(x, i) {
    let status, body;
    if (x.err) { status = '<span class="chip error">Error de clasificación</span>'; body = `<p style="margin:8px 0 0;color:var(--vigia-danger);font-size:13px">${esc(x.err)}</p>`; }
    else if (x.nr) { status = '<span class="chip">No relevante</span>'; body = `<p class="cell-sub" style="margin:8px 0 0">${esc(x.nr)}</p>`; }
    else {
      const r = x.r; const low = r.confidence < 0.5;
      status = low ? '<span class="chip warn">Revisar · confianza baja</span>' : '<span class="chip ok">Clasificada</span>';
      body = `<dl class="dl" style="grid-template-columns:140px 1fr;margin-top:6px">
        <dt>Componentes</dt><dd><div class="tags">${r.comps.map(([id, ver]) => `<span class="tag mono" style="font-size:12px">${esc(id)}${ver ? ` <b style="margin-left:4px">${esc(ver)}</b>` : ''}</span>`).join('')}</div></dd>
        <dt>Tipo de evento</dt><dd>${esc(r.event)}</dd>
        <dt>Severidad</dt><dd><span class="chip plain ${SEV_CHIP[r.severity]}">${esc(r.severity)}</span></dd>
        <dt>Fecha efectiva</dt><dd>${r.effective ? fmtDay(r.effective) : '<span class="muted">—</span>'}</dd>
        <dt>Confianza</dt><dd style="display:flex;align-items:center;gap:10px"><span class="bar" style="width:120px"><span style="width:${r.confidence * 100}%;background:${low ? 'var(--vigia-warning)' : 'var(--vigia-success)'}"></span></span>${pct(r.confidence)}</dd>
        <dt>Resumen</dt><dd>${esc(r.summary)}</dd></dl>`;
    }
    const short = x.short ? ` · <span class="chip plain warn" title="El feed solo trae un extracto breve: la clasificación puede ser menos fiable." style="height:20px;font-size:11px">Contenido corto</span>` : '';
    return `<article style="padding:14px 0;border-top:${i ? '1px solid var(--vigia-border)' : '0'}">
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
      (ptSt.running ? `<div class="result info" style="margin-bottom:8px">${icon('sync', 'ico')}<div><b>Evaluando ${rs.length + 1} de ${ptSt.total}…</b><div class="bar" style="margin-top:8px;width:240px"><span style="width:${(rs.length / ptSt.total) * 100}%;background:var(--vigia-primary)"></span></div></div></div>` : '') + rs.map(ptCard).join('');
  }
  VigIA.ptRun = () => {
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
      `<form class="card" onsubmit="event.preventDefault();VigIA.srcSave()" novalidate>
        <div class="card-body"><div class="form">
          ${ff('code', 'Identificador', true, `<input id="f-code" class="field mono" value="${esc(v.code)}" ${edit ? 'disabled' : ''} placeholder="langchain-releases" maxlength="64">`, edit ? 'No editable una vez creada la fuente.' : 'Formato slug: minúsculas, números y guiones.')}
          ${ff('name', 'Nombre', true, `<input id="f-name" class="field" value="${esc(v.name)}" maxlength="200">`, 'Máximo 200 caracteres.')}
          ${ff('type', 'Tipo', true, `<select id="f-type" class="field" style="width:100%" onchange="VigIA.srcTypeChange()">${Object.entries(SRC_TYPES).map(([k, l]) => `<option value="${k}" ${v.type === k ? 'selected' : ''}>${l}</option>`).join('')}</select>`, 'Determina el adaptador de la ingesta.')}
          ${ff('freq', 'Frecuencia de consulta (horas)', true, `<input id="f-freq" type="number" min="1" max="720" class="field" value="${v.freq}">`, 'Entre 1 y 720. Por defecto 24.')}
          ${ff('url', 'URL', true, `<input id="f-url" class="field mono" value="${esc(v.url)}" placeholder="https://…">`, '<span id="url-hint"></span>', 'full')}
          ${ff('include', 'Filtro de inclusión', false, `<input id="f-include" class="field mono" value="${esc(v.include)}" maxlength="500" placeholder="Expresión regular sobre el título">`, 'Si se informa, solo se ingieren las entradas cuyo título coincide.')}
          ${ff('exclude', 'Filtro de exclusión', false, `<input id="f-exclude" class="field mono" value="${esc(v.exclude)}" maxlength="500" placeholder="^VSCode Extension">`, 'Se descartan las entradas cuyo título coincide.')}
          <div class="ff"><label class="toggle"><input type="checkbox" id="f-enabled" ${v.enabled ? 'checked' : ''}><span class="track"></span>Activa</label><div class="hint">Las fuentes desactivadas no se consultan, pero se conservan.</div></div>
          <div class="ff" id="ff-pre"><label class="toggle"><input type="checkbox" id="f-pre" ${v.pre ? 'checked' : ''}><span class="track"></span>Incluir prereleases</label><div class="hint">alpha, beta, rc, dev, next. Por defecto no se ingieren.</div></div>
          <div class="full" id="test-result" aria-live="polite"></div>
        </div></div>
        <div class="form-actions"><div class="left" style="display:flex;flex-wrap:wrap;gap:8px"><button type="button" class="btn stroked" onclick="VigIA.srcTest()">${icon('play')}Probar feed</button><button type="button" class="btn stroked" onclick="VigIA.ptOpen()">${icon('play')}Probar prompt</button></div>
          <a class="btn" href="${edit ? `#/maestros/fuentes/${code}` : '#/maestros/fuentes'}">Cancelar</a><button type="submit" class="btn flat">Guardar</button></div>
      </form>`;
  }
  const URL_PATTERNS = {
    rss_atom: [/^https?:\/\/.+/, 'Cualquier feed RSS 2.0 o Atom (http/https).'],
    github_releases: [/^https:\/\/github\.com\/[^/\s]+\/[^/\s]+\/releases\.atom$/, 'Patrón: https://github.com/{owner}/{repo}/releases.atom'],
    pypi_releases: [/^https:\/\/pypi\.org\/rss\/project\/[^/\s]+\/releases\.xml$/, 'Patrón: https://pypi.org/rss/project/{paquete}/releases.xml'],
  };
  VigIA.srcTypeChange = () => {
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
  VigIA.srcTest = () => {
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
  VigIA.srcSave = (force) => {
    const v = readSrcForm(); if (!validateSrc(v)) { document.querySelector('.ff.invalid .field')?.focus(); return; }
    const { edit, orig } = formCtx;
    const revalidate = !edit || orig.url !== v.url || orig.type !== v.type;
    const check = revalidate ? feedCheck(v.url) : { ok: orig.status !== 'error' };
    if (revalidate && !check.ok && !force) {
      dialog({ title: 'El feed no es válido', tone: 'warn', body: `<p>Al comprobar la URL se ha obtenido este error:</p><pre class="code">${esc(check.error)}</pre><p style="margin-top:12px">Puedes guardar igualmente (la fuente quedará <b>En error</b>) o volver al formulario para corregirla.</p>`,
        actions: [{ label: 'Corregir', action: () => document.getElementById('f-url').focus() }, { label: 'Guardar igualmente', cls: 'flat', action: () => VigIA.srcSave(true) }] });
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
          <div class="search">${icon('search', 'sm')}<input class="field" placeholder="Buscar por categoría, identificador o nombre" value="${esc(tpSt.q)}" oninput="VigIA.tpF('q',this.value)" aria-label="Buscar"></div>
          <select class="field" onchange="VigIA.tpF('cat',this.value)" aria-label="Categoría"><option value="">Categoría: todas</option>${cats.map((c) => `<option ${tpSt.cat === c ? 'selected' : ''}>${c}</option>`).join('')}</select>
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
        <td class="act" onclick="event.stopPropagation()"><button class="icon-btn" aria-label="Acciones" onclick="VigIA.tpMenu(event,'${t.category}','${t.identifier}')">${icon('more')}</button></td></tr>`;
    }).join('') || `<tr><td colspan="7" class="empty">Ninguna plantilla coincide.</td></tr>`;
  }
  VigIA.tpF = (k, v) => { tpSt[k] = v; tpRefresh(); };
  VigIA.tpS = (k) => { tpSt.dir = tpSt.sort === k ? -tpSt.dir : 1; tpSt.sort = k; tpRefresh(); };
  VigIA.tpMenu = (ev, c, i) => {
    const t = findTpl(c, i);
    VigIA.menu(ev, [
      { label: 'Ver detalle', icon: 'eye', action: () => (location.hash = `#/maestros/plantillas/${c}/${i}`) },
      { label: 'Editar', icon: 'edit', action: () => (location.hash = `#/maestros/plantillas/${c}/${i}/editar`) },
      { label: t.enabled ? 'Desactivar' : 'Activar', icon: 'power', action: () => VigIA.tpToggle(c, i) }, '-',
      { label: 'Eliminar', icon: 'delete', danger: true, action: () => VigIA.tpDelete(c, i) },
    ]);
  };
  const noFallback = (c) => dialog({ title: 'Acción no permitida', tone: 'error', body: `<p>La categoría <b class="mono">${esc(c)}</b> se quedaría sin plantilla de respaldo. Debe existir siempre una plantilla <span class="mono">generico</span> activa por categoría.</p>`, actions: [{ label: 'Entendido', cls: 'flat' }] });
  VigIA.tpToggle = (c, i) => { const t = findTpl(c, i); if (t.enabled && onlyGeneric(t)) return noFallback(c); t.enabled = !t.enabled; touch(t); render(); snack(`Plantilla ${c} / ${i} ${t.enabled ? 'activada' : 'desactivada'}`); };
  VigIA.tpDelete = (c, i) => {
    const t = findTpl(c, i); if (onlyGeneric(t)) return noFallback(c);
    dialog({ title: '¿Eliminar la plantilla?', tone: 'error', body: `<p>Se eliminará <b class="mono">${esc(c)} / ${esc(i)}</b> con su historial de versiones. ${c === 'vigilancia' ? 'Las fuentes que la usaban pasarán a usar la plantilla genérica.' : ''}</p>`,
      actions: [{ label: 'Cancelar' }, { label: 'Eliminar', cls: 'danger flat', action: () => { D.templates.splice(D.templates.indexOf(t), 1); location.hash = '#/maestros/plantillas'; snack('Plantilla eliminada'); } }] });
  };
  const hl = (txt) => esc(txt).replace(/\{\{\w+\}\}/g, (m) => `<span class="ph">${m}</span>`);
  function viewTemplateDetail(c, i) {
    const t = findTpl(c, i); if (!t) return notFound();
    return head(esc(t.name), `<span class="mono">${esc(c)} / ${esc(i)}</span> · versión ${t.version} · ${t.enabled ? 'Activa' : '<b>Desactivada</b>'}`,
      `<button class="btn stroked" onclick="VigIA.tpToggle('${c}','${i}')">${icon('power')}${t.enabled ? 'Desactivar' : 'Activar'}</button>
       <button class="btn stroked danger" onclick="VigIA.tpDelete('${c}','${i}')">${icon('delete')}Eliminar</button>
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
      `<form class="card" onsubmit="event.preventDefault();VigIA.tpSave()" novalidate><div class="card-body"><div class="form">
        ${ff('cat', 'Categoría', true, `<input id="f-cat" class="field mono" list="cats" value="${esc(v.category)}" ${edit ? 'disabled' : ''} oninput="VigIA.tpCatChange()"><datalist id="cats">${cats.map((x) => `<option value="${x}">`).join('')}</datalist>`, 'Elige una existente o escribe una nueva (slug).')}
        ${ff('ident', 'Identificador', true, `<input id="f-ident" class="field mono" value="${esc(v.identifier)}" ${edit ? 'disabled' : ''} oninput="VigIA.tpIdentHint()">`, edit ? 'No editable una vez creada.' : '<span id="ident-hint"></span>')}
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
    box.innerHTML = formCtx.keywords.map((k, n) => `<span class="tag">${esc(k)}<button type="button" aria-label="Quitar ${esc(k)}" onclick="VigIA.kwDel(${n})">×</button></span>`).join('') + '<input id="kw-in" placeholder="deprecat, breaking…" aria-label="Añadir palabra de alerta">';
    document.getElementById('kw-in').onkeydown = (e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); const val = e.target.value.trim(); if (val && !formCtx.keywords.includes(val)) formCtx.keywords.push(val); kwRender(); document.getElementById('kw-in').focus(); } };
  }
  VigIA.kwDel = (n) => { formCtx.keywords.splice(n, 1); kwRender(); };
  VigIA.tpCatChange = () => {
    const cat = document.getElementById('f-cat').value.trim();
    document.getElementById('ph-bar').innerHTML = cat === 'vigilancia' ? `<span class="cell-sub" style="align-self:center">Placeholders de ESP-08:</span>` + ESP08_PH.map(([p, d]) => `<button type="button" class="tag" style="border:0;cursor:pointer${p === '{{contenido}}' ? ';font-weight:600' : ''}" title="${d}" onclick="VigIA.phIns('${p}')">${p}${p === '{{contenido}}' ? ' · obligatorio' : ''}</button>`).join('') : '';
    VigIA.tpIdentHint();
  };
  VigIA.phIns = (p) => { const ta = document.getElementById('f-tpl'); const s = ta.selectionStart; ta.value = ta.value.slice(0, s) + p + ta.value.slice(ta.selectionEnd); ta.focus(); ta.selectionStart = ta.selectionEnd = s + p.length; };
  VigIA.tpIdentHint = () => {
    const h = document.getElementById('ident-hint'); if (!h) return;
    const cat = document.getElementById('f-cat').value.trim(), id = document.getElementById('f-ident').value.trim();
    const catExists = D.templates.some((t) => t.category === cat);
    h.innerHTML = id === 'generico' ? (catExists ? '<span style="color:var(--vigia-warning)">Esta categoría ya tiene plantilla genérica: sustitúyelo por un identificador propio (p. ej. <span class="mono">azure-updates</span>).</span>' : 'Primera plantilla de una categoría nueva: <span class="mono">generico</span> es correcto.') : 'Identificador propio del caso de uso (slug), único en la categoría.';
  };
  VigIA.tpSave = () => {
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

  /* ======================= VigIA · Clasificación de riesgo (marco de gobierno de vibecoding) =======================
   * Nivel base = matriz audiencia (A1–A3) × dato (D1–D3); +1 por cada agravante; máximo N3.
   * Ante la duda sobre el dato, se toma el nivel más alto (D3). */
  const AUD = { A1: ['Para mí', 'Solo la usa su creador. Ej.: un agente que resume mis correos.'], A2: ['Para mi equipo', 'Un equipo o departamento, hasta 10 usuarios. Ej.: informes semanales de preventa.'], A3: ['Para la organización', 'Varios departamentos o más de 10 usuarios. Ej.: buscador de políticas de RR. HH.'] };
  const DAT = { D1: ['Confidencialidad baja', 'Público o interno no sensible: sin datos personales de terceros; procedimientos, datos agregados o anonimizados.'], D2: ['Confidencialidad media', 'Interno o confidencial: datos básicos de empleados con riesgo bajo (nombre, correo, puesto, equipo).'], D3: ['Confidencialidad alta', 'Restringido: datos de clientes (incluidos servicios gestionados), financieros, secretos comerciales, salud o nóminas.'] };
  const AGG = [
    ['escritura', 'Escritura', '¿Crea, modifica o borra datos en un sistema de registro (ERP, CRM, ITSM, SWODP, RR. HH.)?'],
    ['autonomia', 'Autonomía', '¿Algún agente ejecuta acciones sin aprobación humana en cada paso?'],
    ['dependencia', 'Dependencia operativa', '¿Se detiene algún proceso si la aplicación falla más de un día?'],
    ['decisiones', 'Decisiones críticas', '¿Influye en decisiones críticas: contratación de personas, Go/NoGo de una oportunidad o contratación de un proveedor?'],
  ];
  const AGG_L = Object.fromEntries(AGG.map(([k, l]) => [k, l]));
  const MATRIX = { D1: { A1: 'N1', A2: 'N1', A3: 'N2' }, D2: { A1: 'N1', A2: 'N2', A3: 'N2' }, D3: { A1: 'N3', A2: 'N3', A3: 'N3' } };
  const LV_NAME = { N1: 'Bajo', N2: 'Medio', N3: 'Alto' };
  const REQ = {
    N1: [['Acciones permitidas', 'Solo lectura y borradores para revisión humana'], ['Vía de construcción', 'Low-code o full code en sandbox'], ['Aprobación', 'Autoaprobación con registro en el catálogo'], ['Revisión periódica', 'Anual; se retira a los 90 días sin uso'], ['Soporte', 'El creador']],
    N2: [['Acciones permitidas', 'Escritura en sistemas no críticos con confirmación humana'], ['Vía de construcción', 'Low-code en entorno gestionado o full code en suscripción de equipo'], ['Aprobación', 'Revisión asíncrona de Arquitectura y Seguridad (≤ 5 días hábiles)'], ['Revisión periódica', 'Semestral'], ['Soporte', 'El equipo propietario, con responsable técnico nombrado']],
    N3: [['Acciones permitidas', 'Escritura en sistemas de registro; agentes con autonomía acotada'], ['Vía de construcción', 'Full code en landing zone corporativa; low-code solo por excepción'], ['Aprobación', 'Comité de aprobación; DPIA si hay datos personales'], ['Revisión periódica', 'Trimestral, más pentest antes de producción'], ['Soporte', 'IT con SLA y runbook de operación']],
  };
  const BUILD = { lowcode: 'Low-code / no-code', fullcode: 'Full code' };
  const riskOf = (aud, dat, aggs) => { const base = MATRIX[dat][aud]; return { base, level: 'N' + Math.min(3, +base[1] + aggs.length) }; };
  const lvChip = (l, big) => (l ? `<span class="lv ${l.toLowerCase()} ${big ? 'big' : ''}" title="Nivel ${l} · ${LV_NAME[l]}">${l}${big ? ` · ${LV_NAME[l]}` : ''}</span>` : '<span class="chip plain">Sin clasificar</span>');
  // ESP-21 R10: etiqueta de clasificación en una línea, p. ej. «N3 (A1 - D2 - +2A)»; vacía si no está clasificada.
  const riskLabel = (r) => (r ? `${r.level} (${r.audience} - ${r.data} - +${r.aggravants.length}A)` : '');
  const riskTag = (r, big) => (r ? `<span class="risk-tag">${lvChip(r.level, big)}<span>(${r.audience} - ${r.data} - +${r.aggravants.length}A)</span></span>` : '');
  // ESP-21 R7 / ESP-22 R11: icono de alerta para N3 construida en low-code.
  const lowcodeN3 = (r) => r && r.level === 'N3' && r.build === 'lowcode';
  const lcIcon = (r) => (lowcodeN3(r) ? `<span class="lc-alert" role="img" aria-label="N3 en low-code: solo por excepción del comité" title="N3 en low-code: solo por excepción del comité">${icon('warning', 'sm')}</span>` : '');
  const appAlerts = (k) => D.alerts.filter((a) => isOpen(a) && a.apps.includes(k));
  const PRIO_N = { P1: 1, P2: 2, P3: 3 };
  const worst = (als) => als.reduce((w, a) => (!w || PRIO_N[a.priority] < PRIO_N[w] ? a.priority : w), null);
  const catName = (id) => (D.catalog.find((c) => c.id === id) || {}).name || id;
  const catType = (id) => (D.catalog.find((c) => c.id === id) || {}).type || (id.startsWith('model:') ? 'modelo' : id.startsWith('provider:') ? 'proveedor' : id.startsWith('runtime:') ? 'runtime' : 'librería');

  /* ---------- Vista de Aplicaciones: alertas y componentes por repositorio ---------- */
  const apSt = { lv: '', aud: '', dat: '', st: '', q: '', onlyAlerts: false };
  // ESP-22 R1/R1b: nivel, audiencia y datos se combinan con AND; las no clasificadas solo salen con «Todas» o «Sin clasificar».
  const apMatch = (a, skip) => (skip === 'lv' || !apSt.lv || (apSt.lv === 'none' ? !a.risk : a.risk && a.risk.level === apSt.lv)) &&
    (skip === 'aud' || !apSt.aud || (a.risk && a.risk.audience === apSt.aud)) &&
    (skip === 'dat' || !apSt.dat || (a.risk && a.risk.data === apSt.dat)) &&
    (skip === 'st' || !apSt.st || (apSt.st === 'on' ? a.active : !a.active)) &&
    (!apSt.q || [a.name, a.key, a.contact, ...a.repos].some((x) => norm(x).includes(norm(apSt.q))));
  function apList() { return D.applications.filter((a) => apMatch(a)); }
  function viewApps() {
    const list = apList(); const t = D.inventoryTotals, k = invTotals();
    const last = D.runs.filter((r) => r.process === 'sync-apps').sort(cmp('start', -1))[0];
    const cnt = (g, f) => D.applications.filter((x) => apMatch(x, g) && f(x)).length;
    const segOf = (g, opts) => `<div class="seg" role="group" aria-label="${{ lv: 'Filtrar por nivel', aud: 'Filtrar por audiencia', dat: 'Filtrar por datos', st: 'Filtrar por estado' }[g]}">${opts.map(([v, l, f]) => `<button type="button" class="${apSt[g] === v ? 'on' : ''}" aria-pressed="${apSt[g] === v}" onclick="VigIA.apF('${g}','${v}')">${l}<span class="n">${cnt(g, f)}</span></button>`).join('')}</div>`;
    const any = () => true;
    const lv = segOf('lv', [['', 'Todas', any], ['N1', 'N1', (x) => x.risk && x.risk.level === 'N1'], ['N2', 'N2', (x) => x.risk && x.risk.level === 'N2'], ['N3', 'N3', (x) => x.risk && x.risk.level === 'N3'], ['none', 'Sin clasificar', (x) => !x.risk]]);
    const au = segOf('aud', [['', 'Audiencia: todas', any], ...['A1', 'A2', 'A3'].map((k2) => [k2, k2, (x) => x.risk && x.risk.audience === k2])]);
    const da = segOf('dat', [['', 'Datos: todos', any], ...['D1', 'D2', 'D3'].map((k2) => [k2, k2, (x) => x.risk && x.risk.data === k2])]);
    const es = segOf('st', [['', 'Estado: todas', any], ['on', 'Activas', (x) => x.active], ['off', 'Inactivas', (x) => !x.active]]);
    return head('Aplicaciones', 'Inventario de aplicaciones y repositorios con su clasificación de riesgo y alertas. Pulsa <b>v</b> para ver los repositorios o la fila para ver el detalle.',
      `<a class="btn stroked" href="#/aplicaciones/matriz">${icon('grid')}Matriz de riesgo</a><button class="btn stroked" id="sync-btn" onclick="VigIA.sync()">${icon('sync')}Sincronizar</button><a class="btn flat" href="#/aplicaciones/nueva">${icon('add')}Nueva aplicación</a>`) +
      `<div class="banner">${icon('info')}<div>Última sincronización: <b>${fmt(last.start)}</b> (${last.origin}) — ${esc(last.summary)} <a href="#/sistema/actividad">Ver en Actividad</a></div></div>
      <div class="kpis">
        ${kpi('Aplicaciones', k.apps, `+${k.inactive} inactiva${k.inactive === 1 ? '' : 's'}`)}
        ${kpi('Repositorios', k.repos, `${k.noAccess} sin acceso`)}
        ${kpi('Componentes', t.components, 'SBOM (ESP-02) + modelos de IA (ESP-03)')}
        ${kpi('Pendientes', t.pending, 'Sin resolver en el catálogo · <span class="mono">list-unresolved</span>', 'warn')}
      </div>
      <section class="card"><div class="filters">${lv}${au}${da}${es}
          <label class="search">${icon('search')}<input class="field" placeholder="Buscar aplicación, contacto o repositorio" value="${esc(apSt.q)}" oninput="VigIA.apQ(this.value)" aria-label="Buscar aplicación, contacto o repositorio"></label>
          <span class="count" id="ap-count">${list.length} de ${D.applications.length}</span></div>
        <div id="ap-items">${apTable(list)}</div></section>`;
  }
  // Resumen de componentes de una aplicación: total y con alertas abiertas (repositorios + modelos registrados).
  function apCompStats(a) {
    const al = appAlerts(a.key); let total = 0, withAl = 0;
    a.repos.forEach((repo) => (D.repoComponents[repo] || []).forEach(([id]) => { total++; if (al.some((x) => x.component === id && x.repos.includes(repo))) withAl++; }));
    (a.models || []).forEach((m) => { total++; const id = compOf(m); if (id && al.some((x) => x.component === id)) withAl++; });
    return { total, withAl };
  }
  function apRepoSub(a) {
    const repoRows = a.repos.map((r) => { const x = D.repositories[r]; return `<tr class="${x.active ? '' : 'dim'}"><td class="mono">${esc(r)}</td><td class="mono">${esc(x.branch || 'por defecto')}</td>
        <td>${x.active ? '<span class="chip ok plain">Activo</span>' : '<span class="chip plain">Inactivo</span>'}</td>
        <td>${x.access === 'ok' ? '<span class="chip ok">Con acceso</span>' : x.access === 'pending' ? '<span class="chip">Pendiente</span>' : '<span class="chip error">Sin acceso</span>'}</td>
        <td>${x.sbom === 'ok' ? '<span class="chip ok">Disponible</span>' : x.sbom === 'unavailable' ? '<span class="chip warn">No disponible</span>' : '<span class="muted">—</span>'}</td>
        <td class="num">${x.deps}</td>
        <td class="act"><button class="icon-btn" aria-label="Acciones de ${esc(r)}" onclick="VigIA.repoMenu(event,'${a.key}','${r}')">${icon('more')}</button></td></tr>`; }).join('');
    return `<tr class="sub"><td></td><td colspan="9" style="padding:0 16px 12px">${a.repos.length ? `
      <table class="t repo-sub"><thead><tr><th>Repositorio</th><th>Rama</th><th>Estado</th><th>Acceso</th><th>SBOM</th><th class="num">Dependencias</th><th></th></tr></thead><tbody>${repoRows}</tbody></table>` :
      `<div class="empty" style="padding:20px;border:1px dashed var(--vigia-border-strong);border-radius:10px">Esta aplicación aún no tiene repositorios.</div>`}
      <button class="btn" style="margin-top:8px" onclick="VigIA.repoForm('${a.key}')">${icon('add')}Agregar repositorio</button></td></tr>`;
  }
  function apTable(list) {
    if (!list.length) return `<div class="empty">Ninguna aplicación coincide con los filtros.<div style="margin-top:12px"><button class="btn stroked" onclick="VigIA.apClear()">Limpiar filtros</button></div></div>`;
    return `<div class="table-wrap"><table class="t ap-t"><thead><tr><th style="width:48px"><span class="sr-only">Repositorios</span></th><th>Aplicación</th><th>Clasificación</th><th>Vía</th><th>Alertas abiertas</th><th class="num">Componentes con alertas</th><th class="num">Repositorios</th><th>Contacto</th><th>Clasificada</th><th style="width:48px"></th></tr></thead><tbody>
      ${list.map((x) => {
        const al = appAlerts(x.key); const by = (p) => al.filter((y) => y.priority === p).length;
        const dots = ['P1', 'P2', 'P3'].filter((p) => by(p)).map((p) => `<span class="adot ${p.toLowerCase()}" title="${by(p)} alertas ${p} abiertas">${by(p)}</span>`).join(' ');
        const st = apCompStats(x); const open = invSt.open.has(x.key);
        return `<tr class="clickable ${x.active ? '' : 'dim'} ${open ? 'open' : ''}" onclick="location.hash='#/aplicaciones/${x.key}'">
          <td class="act" onclick="event.stopPropagation()"><button class="icon-btn" aria-expanded="${open}" aria-label="${open ? 'Ocultar' : 'Ver'} repositorios de ${esc(x.name)}" title="${open ? 'Ocultar' : 'Ver'} repositorios" onclick="VigIA.invToggle('${x.key}')">${icon(open ? 'expand' : 'chevron')}</button></td>
          <td><div style="display:flex;align-items:center;gap:6px;white-space:nowrap"><a class="cell-title" href="#/aplicaciones/${x.key}" style="color:inherit;text-decoration:none">${esc(x.name)}</a>${lcIcon(x.risk)}${x.active ? '' : '<span class="chip plain">Inactiva</span>'}</div><div class="cell-sub mono">${esc(x.key)}</div></td>
          <td>${riskTag(x.risk)}</td><td style="white-space:nowrap">${x.risk ? (x.risk.build === 'lowcode' ? 'Low-code' : 'Full code') : '<span class="muted">—</span>'}</td>
          <td><div style="display:flex;gap:4px">${dots || '<span class="adot none" title="Sin alertas abiertas">0</span>'}</div></td>
          <td class="num">${st.withAl ? `<b>${st.withAl}</b>` : '0'} de ${st.total}</td><td class="num">${x.repos.length}</td>
          <td>${x.contact ? esc(x.contact) : '<span class="muted">—</span>'}</td><td>${x.risk ? fmtDay(x.risk.classified) : '<a href="#/aplicaciones/' + x.key + '/clasificacion" onclick="event.stopPropagation()">Clasificar</a>'}</td>
          <td class="act" onclick="event.stopPropagation()"><button class="icon-btn" aria-label="Acciones de ${esc(x.name)}" onclick="VigIA.appMenu(event,'${x.key}')">${icon('more')}</button></td></tr>${open ? apRepoSub(x) : ''}`;
      }).join('')}</tbody></table></div>`;
  }
  function viewAppDetail(key) {
    const a = findApp(key); if (!a) return `<a class="back" href="#/aplicaciones">${icon('back', 'sm')}Aplicaciones</a>` + head('Aplicación no encontrada', `No existe ninguna aplicación con la clave <span class="mono">${esc(key)}</span>.`);
    return `<a class="back" href="#/aplicaciones">${icon('back', 'sm')}Aplicaciones</a>` + apDetail(a);
  }
  function cmpRow(id, ver, als) {
    const w = worst(als); const cls = w ? w.toLowerCase() : 'ok';
    const state = w ? `${w} · ${als.length === 1 ? 'alerta abierta' : `${als.length} alertas abiertas`}` : 'Sin alertas';
    return `<div class="cmp c-${cls}">
      <span class="cmp-dot" aria-hidden="true"></span>
      <div style="min-width:0;flex:1"><div class="cell-title">${esc(catName(id))}</div><div class="cell-sub mono">${esc(id)}</div></div>
      <span class="mono cmp-ver">${ver ? esc(ver) : '<span class="muted">—</span>'}</span>
      <span class="tag">${catType(id)}</span>
      <span class="cmp-state">${state}</span>
      <span class="cmp-al">${als.map((x) => `<button type="button" class="linkish mono" onclick="VigIA.alDetail('${x.id}')">${x.id}</button>`).join(' ')}</span>
    </div>`;
  }
  function apDetail(a) {
    const r = a.risk; const al = appAlerts(a.key);
    const by = (p) => al.filter((y) => y.priority === p).length;
    const repoBlocks = a.repos.map((repo) => {
      const meta = D.repositories[repo] || {}; const comps = D.repoComponents[repo] || [];
      const rows = comps.map(([id, ver]) => ({ id, ver, als: al.filter((x) => x.component === id && x.repos.includes(repo)) })).filter((c) => !apSt.onlyAlerts || c.als.length);
      const w = worst(rows.flatMap((c) => c.als));
      const body = meta.access === 'no-access' ? `<div class="cell-sub" style="padding:12px 16px">${icon('lock', 'sm')} Sin acceso al repositorio: no se pueden listar sus componentes.</div>`
        : !comps.length ? '<div class="cell-sub" style="padding:12px 16px">Sin componentes de IA detectados.</div>'
        : !rows.length ? '<div class="cell-sub" style="padding:12px 16px">Ningún componente con alertas abiertas.</div>' : rows.map((c) => cmpRow(c.id, c.ver, c.als)).join('');
      return `<div class="repo-block"><div class="repo-head"><span class="cmp-dot ${w ? w.toLowerCase() : comps.length ? 'ok' : 'none'}" aria-hidden="true"></span><b class="mono">${esc(repo)}</b><span class="cell-sub">${esc(meta.branch || '—')} · ${comps.length} componentes de IA</span></div>${body}</div>`;
    }).join('');
    const models = (a.models || []).map((m) => { const id = compOf(m); return { id, m, als: id ? al.filter((x) => x.component === id) : [] }; }).filter((x) => !apSt.onlyAlerts || x.als.length);
    const modelBlock = `<div class="repo-block"><div class="repo-head"><span class="cmp-dot ${worst(models.flatMap((x) => x.als)) ? worst(models.flatMap((x) => x.als)).toLowerCase() : models.length ? 'ok' : 'none'}" aria-hidden="true"></span><b>Componentes registrados en la aplicación</b><span class="cell-sub">ESP-03 / ESP-30 · ${(a.models || []).length} componentes</span></div>
      ${models.length ? models.map((x) => (x.id ? cmpRow(x.id, x.m.version || null, x.als) : `<div class="cmp c-none"><span class="cmp-dot" aria-hidden="true"></span><div style="min-width:0;flex:1"><div class="cell-title">${esc(x.m.name)}</div><div class="cell-sub">No está en el catálogo: no puede generar alertas</div></div><span class="cmp-state">Sin catálogo</span></div>`)).join('') : `<div class="cell-sub" style="padding:12px 16px">${apSt.onlyAlerts ? 'Ningún componente con alertas abiertas.' : 'Sin componentes registrados.'}</div>`}</div>`;
    return `<div class="stack">
      <section class="card"><div class="card-body ap-head">
        <div style="flex:1 1 320px;min-width:0">
          <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap"><h2 style="margin:0;font-size:20px">${esc(a.name)}</h2>${riskTag(r)}${lcIcon(r)}</div>
          <div class="cell-sub" style="margin-top:4px"><span class="mono">${esc(a.key)}</span> · ${a.contact ? esc(a.contact) : 'sin contacto'}${r ? ` · ${BUILD[r.build]}` : ''} · ${icon('history', 'sm')} análisis cada <b>${a.analysisHours || 24} h</b>${a.lastAnalysis ? ` (último ${fmt(a.lastAnalysis)})` : ''}</div>
          ${r ? `<div style="margin-top:10px;font-size:13px">Base <b>${r.base}</b> (${r.audience} ${AUD[r.audience][0].toLowerCase()} × ${r.data} ${DAT[r.data][0].toLowerCase()})${r.aggravants.map((g) => ` + <b>${AGG_L[g]}</b>`).join('')} = <b>${r.level}</b> <span class="cell-sub">· clasificada el ${fmt(r.classified)} por ${esc(r.classifiedBy)}</span></div>`
            : `<div class="banner warn" style="margin-top:12px">${icon('warning')}<div>Esta aplicación aún no tiene nivel de riesgo. Responde el cuestionario para clasificarla.</div></div>`}
          ${r && r.level === 'N3' && r.build === 'lowcode' ? `<div class="banner warn" style="margin-top:12px">${icon('warning')}<div>N3 en low-code: solo por excepción del comité. Debería pasar a full code.</div></div>` : ''}
        </div>
        <div class="actions" style="align-self:flex-start"><a class="btn stroked" href="#/aplicaciones/${a.key}/editar">${icon('edit')}Editar</a><a class="btn flat" href="#/aplicaciones/${a.key}/clasificacion">${icon('quiz')}${r ? 'Reclasificar' : 'Clasificar'}</a></div>
      </div></section>
      <section class="card"><div class="card-head"><h2>Alertas abiertas</h2><span class="cell-sub" style="margin-left:auto">${['P1', 'P2', 'P3'].map((p) => `${prio(p)} ${by(p)}`).join(' &nbsp; ')}</span></div>
        ${al.length ? `<div class="table-wrap"><table class="t"><thead><tr><th>Prioridad</th><th style="min-width:260px">Alerta</th><th>Componente</th><th>Repositorios</th><th>Estado</th><th>Detectada</th></tr></thead><tbody>
          ${al.sort((x, y) => PRIO_N[x.priority] - PRIO_N[y.priority]).map((x) => `<tr class="clickable" onclick="VigIA.alDetail('${x.id}')"><td>${prio(x.priority)}</td><td><div class="cell-title">${esc(x.title)}</div><div class="cell-sub mono">${x.id}</div></td><td class="mono" style="font-size:12px">${esc(x.component)}</td><td class="mono" style="font-size:12px">${x.repos.map(esc).join('<br>')}</td><td>${alertChip(x.status)}</td><td>${fmt(x.detected)}</td></tr>`).join('')}
        </tbody></table></div>` : '<div class="empty" style="padding:28px">Sin alertas abiertas.</div>'}</section>
      <section class="card"><div class="card-head" style="flex-wrap:wrap;gap:8px 16px"><h2>Componentes y modelos por repositorio</h2>
        <div class="legend" style="margin-left:auto"><span><i class="cmp-dot p1"></i>P1</span><span><i class="cmp-dot p2"></i>P2</span><span><i class="cmp-dot p3"></i>P3</span><span><i class="cmp-dot ok"></i>Sin alertas</span></div>
        <label class="toggle" style="font-size:13px"><input type="checkbox" ${apSt.onlyAlerts ? 'checked' : ''} onchange="VigIA.apF('onlyAlerts',this.checked)"><span class="track"></span>Solo con alertas</label></div>
        <div class="card-body stack" style="gap:12px">${a.repos.length ? repoBlocks : `<div class="banner">${icon('info')}<div>Aplicación ${r && r.build === 'lowcode' ? 'low-code' : ''} sin repositorios: solo se vigilan sus modelos registrados.</div></div>`}${modelBlock}</div></section>
    </div>`;
  }
  VigIA.apF = (k, v) => { apSt[k] = v; render(); };
  VigIA.apClear = () => { Object.assign(apSt, { lv: '', aud: '', dat: '', st: '', q: '' }); render(); };
  function apRefresh() { const list = apList(); document.getElementById('ap-items').innerHTML = apTable(list); document.getElementById('ap-count').textContent = `${list.length} de ${D.applications.length}`; }
  VigIA.apQ = (v) => { apSt.q = v; apRefresh(); };

  /* ---------- Cuestionario de clasificación ---------- */
  let clSt = null;
  function viewClassify(key) {
    const a = findApp(key); if (!a) return notFound();
    if (!clSt || clSt.key !== key) { const r = a.risk; clSt = { key, a: r ? r.audience : '', d: r ? r.data : '', unsure: false, ag: r ? Object.fromEntries(AGG.map(([k]) => [k, r.aggravants.includes(k)])) : {}, build: r ? r.build : '' }; }
    const s = clSt;
    const opt = (name, val, title, desc, on, fn) => `<label class="opt ${on ? 'on' : ''}"><input type="radio" name="${name}" value="${val}" ${on ? 'checked' : ''} onchange="${fn}"><span><b>${title}</b><span class="cell-sub">${desc}</span></span></label>`;
    const q = (n, id, title, hint, body) => `<fieldset class="q" id="ff-${id}"><legend><span class="qn">${n}</span>${title}</legend>${hint ? `<p class="cell-sub" style="margin:0 0 10px">${hint}</p>` : ''}${body}<div class="err" id="err-${id}"></div></fieldset>`;
    return head(`Clasificar ${esc(a.name)}`, 'Siete preguntas para obtener el nivel de riesgo (N1, N2 o N3) según el marco de gobierno de aplicaciones internas con IA.', '', [`#/aplicaciones/${key}`, a.name]) +
      `<div class="cl-layout"><form class="card" onsubmit="event.preventDefault();VigIA.clSave()" novalidate><div class="card-body stack" style="gap:24px">
        ${q(1, 'aud', '¿Quién va a usar la aplicación?', 'Audiencia: cuenta a todas las personas que la usan, no solo a quien la creó.', `<div class="opts">${Object.entries(AUD).map(([k, [t, d]]) => opt('aud', k, `${k} · ${t}`, d, s.a === k, `VigIA.clSet('a','${k}')`)).join('')}</div>`)}
        ${q(2, 'dat', '¿Qué datos usa o puede ver la aplicación?', 'Nivel de confidencialidad del dato más sensible que toca, aunque sea de forma ocasional.', `<div class="opts">${Object.entries(DAT).map(([k, [t, d]]) => opt('dat', k, `${k} · ${t}`, d, s.d === k && !s.unsure, `VigIA.clSet('d','${k}')`)).join('')}${opt('dat', 'x', 'No estoy seguro', 'Se aplica el nivel más alto (D3) hasta que se confirme.', s.unsure, "VigIA.clSet('d','x')")}</div>`)}
        ${AGG.map(([k, l, txt], i) => q(i + 3, 'ag-' + k, txt, `Agravante: ${l}. Si la respuesta es sí, sube un nivel.`, `<div class="opts yn">${opt('ag-' + k, '1', 'Sí', '', s.ag[k] === true, `VigIA.clAg('${k}',true)`)}${opt('ag-' + k, '0', 'No', '', s.ag[k] === false, `VigIA.clAg('${k}',false)`)}</div>`)).join('')}
        ${q(7, 'build', '¿Con qué vía se construye?', 'No cambia el nivel, pero genera una alerta si la aplicación es N3.', `<div class="opts">${opt('build', 'lowcode', 'Low-code / no-code', 'Microsoft 365 Copilot, Copilot Studio, Power Apps, Gemini Enterprise.', s.build === 'lowcode', "VigIA.clSet('build','lowcode')")}${opt('build', 'fullcode', 'Full code', '.NET, Python, Angular en Azure, AWS o GCP, con toda la IA a través de LiteLLM.', s.build === 'fullcode', "VigIA.clSet('build','fullcode')")}</div>`)}
      </div>
      <div class="form-actions"><a class="btn" href="#/aplicaciones/${key}">Cancelar</a><button type="submit" class="btn flat">Guardar clasificación</button></div></form>
      <aside class="card cl-res" aria-live="polite"><div class="card-head"><h2>Resultado</h2></div><div class="card-body" id="cl-res"></div></aside></div>`;
  }
  function clRender() {
    const el = document.getElementById('cl-res'); if (!el) return; const s = clSt;
    const d = s.unsure ? 'D3' : s.d;
    if (!s.a || !d) { el.innerHTML = '<div class="empty" style="padding:24px 8px">Responde las preguntas 1 y 2 para ver el nivel base.</div>'; return; }
    const aggs = AGG.filter(([k]) => s.ag[k]).map(([k]) => k); const { base, level } = riskOf(s.a, d, aggs);
    const pend = AGG.filter(([k]) => s.ag[k] === undefined).length;
    el.innerHTML = `<div class="mini-mx" role="img" aria-label="Matriz: ${s.a} por ${d} da ${base}"><span></span>${['A1', 'A2', 'A3'].map((x) => `<span class="h">${x}</span>`).join('')}
        ${['D1', 'D2', 'D3'].map((y) => `<span class="h">${y}</span>${['A1', 'A2', 'A3'].map((x) => `<span class="c ${MATRIX[y][x].toLowerCase()} ${x === s.a && y === d ? 'sel' : ''}">${MATRIX[y][x]}</span>`).join('')}`).join('')}</div>
      <dl class="dl" style="grid-template-columns:1fr auto;margin-top:12px">
        <dt>Nivel base (${s.a} × ${d}${s.unsure ? ', por duda' : ''})</dt><dd>${lvChip(base)}</dd>
        ${aggs.map((g) => `<dt>+ ${AGG_L[g]}</dt><dd><b>+1</b></dd>`).join('')}
        <dt><b>Nivel final</b>${+base[1] + aggs.length > 3 ? ' <span class="cell-sub">(máximo N3)</span>' : ''}</dt><dd>${lvChip(level, true)}</dd></dl>
      ${pend ? `<div class="banner" style="margin-top:12px">${icon('info')}<div>Faltan ${pend} preguntas de agravantes: el nivel puede subir.</div></div>` : ''}
      ${level === 'N3' && s.build === 'lowcode' ? `<div class="banner warn" style="margin-top:12px">${icon('warning')}<div>N3 en low-code solo es posible por excepción del comité.</div></div>` : ''}
      <h3 style="font-size:13px;margin:16px 0 4px;color:var(--vigia-text-2)">Qué exige ${level}</h3>
      <dl class="dl req">${REQ[level].map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`;
  }
  VigIA.clSet = (k, v) => { if (k === 'd') { clSt.unsure = v === 'x'; clSt.d = v === 'x' ? '' : v; } else clSt[k] = v; setErr({ a: 'aud', d: 'dat', build: 'build' }[k]); render(); };
  VigIA.clAg = (k, v) => { clSt.ag[k] = v; setErr('ag-' + k); render(); };
  VigIA.clSave = () => {
    const s = clSt; const e = {};
    if (!s.a) e.aud = 'Elige quién usará la aplicación.';
    if (!s.d && !s.unsure) e.dat = 'Elige el tipo de datos, o «No estoy seguro».';
    AGG.forEach(([k]) => { if (s.ag[k] === undefined) e['ag-' + k] = 'Responde sí o no.'; });
    if (!s.build) e.build = 'Elige la vía de construcción.';
    ['aud', 'dat', 'build', ...AGG.map(([k]) => 'ag-' + k)].forEach((k) => setErr(k, e[k]));
    if (Object.keys(e).length) { document.querySelector('.q .err:not(:empty)')?.closest('.q').scrollIntoView({ block: 'center' }); return; }
    const a = findApp(s.key); const d = s.unsure ? 'D3' : s.d; const aggs = AGG.filter(([k]) => s.ag[k]).map(([k]) => k);
    a.risk = { audience: s.a, data: d, aggravants: aggs, build: s.build, ...riskOf(s.a, d, aggs), classified: nowIso(), classifiedBy: D.user.email };
    clSt = null; location.hash = `#/aplicaciones/${a.key}`; snack(`${a.name} clasificada como ${a.risk.level} · ${LV_NAME[a.risk.level]}`);
  };

  /* ---------- Matriz de riesgo (ESP-23 + ESP-27) ----------
   * ESP-27 R1: cada aplicación activa clasificada recibe un número: celdas D1→D3 y, en cada fila, A1→A3;
   * dentro de la celda, por fecha de alta y nombre. El mismo número se usa en las dos gráficas y en el índice. */
  function mxNumbered() {
    const apps = D.applications.filter((a) => a.active && a.risk);
    const out = [];
    ['D1', 'D2', 'D3'].forEach((d) => ['A1', 'A2', 'A3'].forEach((au) => apps.filter((a) => a.risk.data === d && a.risk.audience === au)
      .sort((x, y) => (x.created < y.created ? -1 : x.created > y.created ? 1 : x.name.localeCompare(y.name, 'es'))).forEach((a) => out.push({ n: out.length + 1, a }))));
    return out;
  }
  const mxAria = (x) => `Aplicación ${x.n}: ${x.a.name}, ${x.a.risk.level}, ${x.a.risk.aggravants.length ? x.a.risk.aggravants.length + (x.a.risk.aggravants.length === 1 ? ' agravante' : ' agravantes') : 'sin agravantes'}`;
  const mxTip = (x) => `${x.n} - ${x.a.name} · ${riskLabel(x.a.risk)}${x.a.risk.aggravants.length ? ' · ' + x.a.risk.aggravants.map((g) => AGG_L[g]).join(' · ') : ''}`;
  function viewMatrix() {
    const act = D.applications.filter((a) => a.active); const none = act.filter((a) => !a.risk); // ESP-23 R6: sin inactivas
    const nums = mxNumbered();
    const n = (l) => nums.filter((x) => x.a.risk.level === l).length;
    const dot = (x, extra = '') => `<a class="mx-num ${x.a.risk.level.toLowerCase()}" data-n="${x.n}" href="#/aplicaciones/${x.a.key}" title="${esc(mxTip(x))}" aria-label="${esc(mxAria(x))}" onmouseenter="VigIA.mxHi(${x.n})" onmouseleave="VigIA.mxHi()" onfocus="VigIA.mxHi(${x.n})" onblur="VigIA.mxHi()"><span class="mx-n">${x.n}</span>${extra}</a>`;
    const areas = ['N1', 'N2', 'N3'].map((l) => { const here = nums.filter((x) => x.a.risk.level === l);
      return `<div class="lv-area ${l.toLowerCase()}"><div class="lv-area-h"><b>${l} · ${LV_NAME[l]}</b><span>${here.length}</span></div><div class="lv-area-b">${here.length ? here.map((x) => dot(x)).join('') : '<span class="lv-none">Sin aplicaciones</span>'}</div></div>`; }).join('');
    const cell = (d, au) => {
      const base = MATRIX[d][au]; const here = nums.filter((x) => x.a.risk.data === d && x.a.risk.audience === au);
      return `<div class="mx-cell ${base.toLowerCase()}"><span class="mx-base">${base}</span><div class="mx-dots">${here.map((x) => dot(x, `${x.a.risk.aggravants.length ? `<span class="mx-ag">+${x.a.risk.aggravants.length}A</span>` : ''}${x.a.risk.level !== base ? `<span class="mx-up">↑${x.a.risk.level}</span>` : ''}`)).join('')}</div></div>`;
    };
    return head(`Matriz de riesgo <button type="button" class="icon-btn info-btn" onclick="VigIA.mxHow()" title="Cómo se calcula" aria-label="Cómo se calcula">${icon('info')}</button>`, 'Primero, el nivel final de cada aplicación; después, su posición en el cruce de datos y audiencia con sus agravantes. Cada número corresponde a una aplicación del índice.', `<a class="btn stroked" href="#/aplicaciones">${icon('apps')}Ver aplicaciones</a>`) +
      `<div class="kpis">${kpi('N1 · Bajo', n('N1'), 'nivel final', 'lv-k n1')}${kpi('N2 · Medio', n('N2'), 'nivel final', 'lv-k n2')}${kpi('N3 · Alto', n('N3'), 'nivel final', 'lv-k n3')}${kpi('Sin clasificar', none.length, 'pendientes del cuestionario')}</div>
      <div class="grid-3-1 mx-layout">
        <div class="stack">
          <section class="card"><div class="card-head"><h2>Nivel final</h2><span class="cell-sub" style="margin-left:auto">Calificación final de cada aplicación, con agravantes</span></div>
            <div class="card-body"><div class="lv-areas" role="list" aria-label="Aplicaciones por nivel final">${areas}</div></div></section>
          <section class="card"><div class="card-head"><h2>Cruce de datos y audiencia</h2><span class="cell-sub" style="margin-left:auto">Color de celda = nivel base · +nA = agravantes · ↑ = sube de nivel</span></div>
            <div class="card-body"><div class="mx" role="table" aria-label="Matriz de riesgo: dato por audiencia">
              <div class="mx-h corner">Dato \\ Audiencia</div>${['A1', 'A2', 'A3'].map((x) => `<div class="mx-h">${x} · ${AUD[x][0]}</div>`).join('')}
              ${['D1', 'D2', 'D3'].map((d) => `<div class="mx-h row">${d} · ${DAT[d][0]}<span>${{ D1: 'No sensible', D2: 'Empleados, riesgo bajo', D3: 'Clientes, financiero, salud, secretos' }[d]}</span></div>${['A1', 'A2', 'A3'].map((au) => cell(d, au)).join('')}`).join('')}
            </div>
            <div class="mx-foot"><b class="t-n1">N1</b> bajo · <b class="t-n2">N2</b> medio · <b class="t-n3">N3</b> alto: cada nivel tiene su vía, su aprobación y su revisión.</div></div></section>
        </div>
        <div class="stack mx-side">
          <section class="card"><div class="card-head"><h2>Aplicaciones</h2><span class="cell-sub" style="margin-left:auto">${nums.length}</span></div>
            ${nums.length ? `<ol class="mx-index">${nums.map((x) => `<li><a href="#/aplicaciones/${x.a.key}" data-n="${x.n}" onmouseenter="VigIA.mxHi(${x.n})" onmouseleave="VigIA.mxHi()" onfocus="VigIA.mxHi(${x.n})" onblur="VigIA.mxHi()"><span class="mx-num ${x.a.risk.level.toLowerCase()} solid"><span class="mx-n">${x.n}</span></span><span style="min-width:0"><span class="cell-title">${x.n} - ${esc(x.a.name)}</span>${lcIcon(x.a.risk)}<span class="cell-sub mono" style="display:block">${riskLabel(x.a.risk)}</span></span></a></li>`).join('')}</ol>` : '<div class="empty" style="padding:24px">Todavía no hay aplicaciones clasificadas.</div>'}</section>
          <section class="card"><div class="card-head"><h2>Sin clasificar</h2><span class="cell-sub" style="margin-left:auto">${none.length}</span></div>
            ${none.length ? `<div class="card-body" style="padding-top:4px">${none.map((a) => `<div class="li-row"><div style="flex:1;min-width:0"><div class="cell-title">${esc(a.name)}</div><div class="cell-sub mono">${a.key}</div></div><a class="btn stroked sm" href="#/aplicaciones/${a.key}/clasificacion">Clasificar</a></div>`).join('')}</div>` : '<div class="empty" style="padding:24px">Todas las aplicaciones están clasificadas.</div>'}</section>
        </div>
      </div>`;
  }
  VigIA.mxHi = (n) => document.querySelectorAll('[data-n]').forEach((el) => { el.classList.toggle('hi', n != null && el.dataset.n === String(n)); el.classList.toggle('lo', n != null && el.dataset.n !== String(n) && el.classList.contains('mx-num')); });
  VigIA.mxHow = () => dialog({ title: 'Cómo se calcula', tone: 'info', body: `<ol class="steps">
      <li><b>Cruzar audiencia y dato</b><span>La matriz da el nivel base.</span></li>
      <li><b>Sumar agravantes</b><span>+1 nivel por cada uno: escritura, autonomía, dependencia operativa y decisiones críticas. Máximo N3.</span></li>
      <li><b>Ante la duda, el nivel más alto</b><span>Arquitectura audita una muestra de N1 cada trimestre.</span></li></ol>
    <div style="display:grid;grid-template-columns:200px 1fr;gap:20px;margin-top:20px;align-items:start">
      <div><div class="cell-sub" style="margin-bottom:6px">Nivel base (dato × audiencia)</div><div class="mini-mx"><span></span>${['A1', 'A2', 'A3'].map((x) => `<span class="h">${x}</span>`).join('')}${['D1', 'D2', 'D3'].map((y) => `<span class="h">${y}</span>${['A1', 'A2', 'A3'].map((x) => `<span class="c ${MATRIX[y][x].toLowerCase()}" style="opacity:1">${MATRIX[y][x]}</span>`).join('')}`).join('')}</div></div>
      <div><div class="cell-sub" style="margin-bottom:6px">Agravantes (+1 cada uno)</div><ul style="margin:0;padding-left:18px;font-size:13px;line-height:1.6">${AGG.map(([, l, t]) => `<li><b>${l}</b>: ${t}</li>`).join('')}</ul></div></div>`,
    actions: [{ label: 'Entendido', cls: 'flat' }] });

  /* ======================= VigIA · Maestro de Líderes de práctica =======================
   * Cada registro tiene un líder (único que lo edita), una fuente, un prompt de resumen,
   * un prompt de tema de interés y un umbral de certeza. Cuando una noticia de la fuente
   * cumple el interés con certeza ≥ umbral, se envía su resumen al líder y a los suscriptores.
   * Los suscriptores reciben las notificaciones y ven el registro en solo lectura. */
  const plSt = { q: '', st: '' };
  const findPl = (c) => D.practiceLeads.find((p) => p.code === c);
  const uName = (e) => (D.users.find((u) => u.email === e) || { name: e }).name;
  const canEditPl = (p) => p.leader === D.user.email;
  const isSub = (p) => p.subscribers.some((s) => s.email === D.user.email);
  const CH = { email: 'Email' }; // Las notificaciones de líderes de práctica solo se envían por email (Slack retirado).
  const PL_PH = [['{{titulo}}', 'Título de la noticia'], ['{{contenido}}', 'Texto de la noticia (obligatorio)'], ['{{fuente}}', 'Nombre de la fuente'], ['{{fecha}}', 'Fecha de publicación']];
  function viewLeads() {
    return head('Líderes de práctica', 'Cada líder vigila una fuente con su propio criterio de interés y recibe un resumen de las noticias que lo cumplen. Otras personas pueden suscribirse en modo solo lectura.', `<a class="btn flat" href="#/maestros/lideres/nuevo">${icon('add')}Nuevo líder de práctica</a>`) +
      `<section class="card"><div class="filters">
        <label class="search">${icon('search')}<input class="field" placeholder="Buscar práctica o líder" value="${esc(plSt.q)}" oninput="VigIA.plF('q',this.value)" aria-label="Buscar"></label>
        <select class="field" onchange="VigIA.plF('st',this.value)" aria-label="Estado"><option value="">Todos los estados</option><option value="on" ${plSt.st === 'on' ? 'selected' : ''}>Activos</option><option value="off" ${plSt.st === 'off' ? 'selected' : ''}>Inactivos</option><option value="mine" ${plSt.st === 'mine' ? 'selected' : ''}>Mis suscripciones</option></select>
        <span class="count" id="pl-count"></span></div><div id="pl-table"></div></section>`;
  }
  function plRefresh() {
    const rows = D.practiceLeads.filter((p) => (!plSt.q || norm(p.name + ' ' + p.code + ' ' + uName(p.leader)).includes(norm(plSt.q))) &&
      (!plSt.st || (plSt.st === 'on' ? p.enabled : plSt.st === 'off' ? !p.enabled : isSub(p) || canEditPl(p))));
    document.getElementById('pl-count').textContent = `${rows.length} de ${D.practiceLeads.length}`;
    document.getElementById('pl-table').innerHTML = rows.length ? `<div class="table-wrap"><table class="t"><thead><tr><th>Práctica</th><th>Líder</th><th>Fuente</th><th class="num">Certeza mínima</th><th class="num">Suscriptores</th><th>Última notificación</th><th>Estado</th><th></th></tr></thead><tbody>
      ${rows.map((p) => `<tr class="clickable ${p.enabled ? '' : 'dim'}" onclick="location.hash='#/maestros/lideres/${p.code}'">
        <td><div class="cell-title">${esc(p.name)}</div><div class="cell-sub mono">${p.code}</div></td>
        <td>${esc(uName(p.leader))}${canEditPl(p) ? ' <span class="tag">Tú</span>' : ''}</td><td class="mono" style="font-size:12px">${esc(p.source)}</td><td class="num">${p.threshold} %</td>
        <td class="num">${p.subscribers.length}${isSub(p) ? ' <span class="tag">Suscrito</span>' : ''}</td>
        <td>${p.sent.length ? fmt(p.sent[0].date) : '<span class="muted">—</span>'}</td><td>${p.enabled ? '<span class="chip ok">Activo</span>' : '<span class="chip">Inactivo</span>'}</td>
        <td class="num"><button class="icon-btn" aria-label="Acciones de ${esc(p.name)}" onclick="event.stopPropagation();VigIA.plMenu(event,'${p.code}')">${icon('more')}</button></td></tr>`).join('')}
      </tbody></table></div>` : '<div class="empty">Ningún líder de práctica coincide con el filtro.</div>';
  }
  VigIA.plF = (k, v) => { plSt[k] = v; plRefresh(); };
  VigIA.plMenu = (ev, c) => {
    const p = findPl(c);
    VigIA.menu(ev, canEditPl(p) ? [
      { label: 'Ver detalle', icon: 'eye', action: () => (location.hash = `#/maestros/lideres/${c}`) },
      { label: 'Editar', icon: 'edit', action: () => (location.hash = `#/maestros/lideres/${c}/editar`) },
      { label: p.enabled ? 'Desactivar' : 'Activar', icon: 'power', action: () => VigIA.plToggle(c) }, '-',
      { label: 'Eliminar', icon: 'delete', danger: true, action: () => VigIA.plDelete(c) },
    ] : [
      { label: 'Ver detalle', icon: 'eye', action: () => (location.hash = `#/maestros/lideres/${c}`) },
      isSub(p) ? { label: 'Cancelar suscripción', icon: 'close', action: () => VigIA.plSub(c, false) } : { label: 'Suscribirme', icon: 'bell', action: () => VigIA.plSub(c, true) },
    ]);
  };
  VigIA.plToggle = (c) => { const p = findPl(c); p.enabled = !p.enabled; touch(p); render(); snack(`${p.name} ${p.enabled ? 'activado' : 'desactivado'}`); };
  VigIA.plDelete = (c) => {
    const p = findPl(c);
    dialog({ title: '¿Eliminar el líder de práctica?', tone: 'error', body: `<p>Se eliminará <b>${esc(p.name)}</b>. ${p.subscribers.length ? `Sus <b>${p.subscribers.length} suscriptores</b> dejarán de recibir notificaciones.` : ''} El historial de notificaciones enviadas se conserva en Actividad.</p>`,
      actions: [{ label: 'Cancelar' }, { label: 'Eliminar', cls: 'danger flat', action: () => { D.practiceLeads.splice(D.practiceLeads.indexOf(p), 1); location.hash = '#/maestros/lideres'; snack(`${p.name} eliminado`); } }] });
  };
  VigIA.plSub = (c, on, email) => {
    const p = findPl(c); const e = email || D.user.email;
    if (on) { if (!p.subscribers.some((s) => s.email === e)) p.subscribers.push({ email: e, since: nowIso() }); }
    else p.subscribers = p.subscribers.filter((s) => s.email !== e);
    render(); snack(email ? (on ? `${uName(e)} suscrito en modo solo lectura` : `${uName(e)} ya no está suscrito`) : on ? `Te has suscrito a ${p.name}: recibirás sus notificaciones` : `Has cancelado tu suscripción a ${p.name}`);
  };
  VigIA.plAddSub = (c) => {
    const p = findPl(c); const opts = D.users.filter((u) => u.email !== p.leader && !p.subscribers.some((s) => s.email === u.email));
    dialog({ title: 'Añadir suscriptor', body: `<p style="margin-top:0">El suscriptor recibe las notificaciones de <b>${esc(p.name)}</b> y ve el registro en <b>solo lectura</b>: no puede editarlo.</p>
      <div class="ff"><label for="f-sub">Persona</label><select id="f-sub" class="field" style="width:100%">${opts.map((u) => `<option value="${u.email}">${esc(u.name)} · ${u.email}</option>`).join('')}</select></div>`,
      actions: [{ label: 'Cancelar' }, { label: 'Añadir', cls: 'flat', keepOpen: true, action: () => { const v = document.getElementById('f-sub').value; closeOverlay(); VigIA.plSub(c, true, v); } }] });
  };
  const plHl = (t) => esc(t).replace(/\{\{\w+\}\}/g, (m) => `<span class="ph">${m}</span>`);
  function viewLeadDetail(c) {
    const p = findPl(c); if (!p) return notFound(); const edit = canEditPl(p); const sub = isSub(p); const src = findSrc(p.source);
    if (pnSt.code !== c) Object.assign(pnSt, { code: c, from: '', to: '', res: '', page: 1 });
    const acts = edit ? `<button class="btn stroked" onclick="VigIA.plToggle('${c}')">${icon('power')}${p.enabled ? 'Desactivar' : 'Activar'}</button><button class="btn stroked danger" onclick="VigIA.plDelete('${c}')">${icon('delete')}Eliminar</button><a class="btn flat" href="#/maestros/lideres/${c}/editar">${icon('edit')}Editar</a>`
      : sub ? `<button class="btn stroked" onclick="VigIA.plSub('${c}',false)">${icon('close')}Cancelar suscripción</button>` : `<button class="btn flat" onclick="VigIA.plSub('${c}',true)">${icon('bell')}Suscribirme</button>`;
    return head(`${esc(p.name)} ${p.enabled ? '<span class="chip ok">Activo</span>' : '<span class="chip">Inactivo</span>'}`, `<span class="mono">${p.code}</span> · Líder: <b>${esc(uName(p.leader))}</b>`, acts, ['#/maestros/lideres', 'Líderes de práctica']) +
      (!edit ? `<div class="banner">${icon('lock')}<div>${sub ? 'Estás suscrito en <b>modo solo lectura</b>: recibes las notificaciones, pero solo el líder puede editar este registro.' : 'Solo el líder puede editar este registro. Puedes suscribirte para recibir sus notificaciones en modo solo lectura.'}</div></div>` : '') +
      `<div class="grid-3-1">
        <div class="stack">
          <section class="card"><div class="card-head"><h2>Datos del líder de práctica</h2></div><div class="card-body"><dl class="dl pl-dl">
            <dt>Identificador</dt><dd class="mono">${p.code}</dd>
            <dt>Práctica</dt><dd>${esc(p.name)}</dd>
            <dt>Líder de práctica</dt><dd>${esc(uName(p.leader))} <span class="cell-sub">${p.leader}</span></dd>
            <dt>Fuente de noticias</dt><dd>${src ? `<a href="#/maestros/fuentes/${src.code}">${esc(src.name)}</a> <span class="cell-sub mono">${src.code}</span> ${src.status === 'error' ? '<span class="chip error">En error</span>' : ''}` : esc(p.source)}</dd>
            <dt>Prompt del tema de interés</dt><dd><pre class="code prompt">${plHl(p.interestPrompt)}</pre><div class="cell-sub" style="margin-top:6px">Decide si la noticia interesa a la práctica y con qué certeza (0–100).</div></dd>
            <dt>Certeza mínima</dt><dd><div style="display:flex;align-items:center;gap:10px"><span class="bar" style="width:160px"><span style="width:${p.threshold}%;background:var(--vigia-primary)"></span></span><b>${p.threshold} %</b></div><div class="cell-sub">Se notifica cuando el LLM devuelve una certeza igual o superior.</div></dd>
            <dt>Prompt de resumen</dt><dd><pre class="code prompt">${plHl(p.summaryPrompt)}</pre><div class="cell-sub" style="margin-top:6px">Genera el texto del email que reciben el líder y los suscriptores.</div></dd>
            <dt>Activo</dt><dd>${p.enabled ? '<span class="chip ok">Sí</span>' : '<span class="chip">No</span>'}</dd>
          </dl></div></section>
        </div>
        <div class="stack">
          <section class="card"><div class="card-head"><h2>Suscriptores</h2><span class="cell-sub" style="margin-left:auto">${p.subscribers.length}</span></div><div class="card-body" style="padding-top:4px">
            <div class="li-row"><span class="avatar sm">${uName(p.leader).split(' ').map((w) => w[0]).join('').slice(0, 2)}</span><div style="flex:1;min-width:0"><div class="cell-title">${esc(uName(p.leader))}</div><div class="cell-sub">${p.leader}</div></div><span class="tag">Líder · edita</span></div>
            ${p.subscribers.map((s) => `<div class="li-row"><span class="avatar sm">${uName(s.email).split(' ').map((w) => w[0]).join('').slice(0, 2)}</span><div style="flex:1;min-width:0"><div class="cell-title">${esc(uName(s.email))}${s.email === D.user.email ? ' <span class="cell-sub">(tú)</span>' : ''}</div><div class="cell-sub">${s.email} · desde ${fmtDay(s.since)}</div></div><span class="tag">${icon('lock', 'sm')}Solo lectura</span>${edit ? `<button class="icon-btn" aria-label="Quitar a ${esc(uName(s.email))}" onclick="VigIA.plSub('${c}',false,'${s.email}')">${icon('close')}</button>` : ''}</div>`).join('')}
            ${!p.subscribers.length ? '<p class="cell-sub" style="margin:8px 0">Todavía no hay suscriptores.</p>' : ''}
            ${edit ? `<button class="btn stroked" style="margin-top:12px" onclick="VigIA.plAddSub('${c}')">${icon('add')}Añadir suscriptor</button>` : ''}
          </div></section>
          <section class="card"><div class="card-head"><h2>Auditoría</h2></div><div class="card-body"><dl class="dl" style="grid-template-columns:120px 1fr">
            <dt>Alta</dt><dd>${fmt(p.created)}<div class="cell-sub">${esc(p.createdBy)}</div></dd><dt>Modificación</dt><dd>${fmt(p.updated)}<div class="cell-sub">${esc(p.updatedBy)}</div></dd></dl></div></section>
        </div>
      </div>
      <section class="card" style="margin-top:var(--vigia-space-5)" aria-labelledby="pn-title"><div class="card-head"><h2 id="pn-title">Noticias evaluadas</h2><span class="cell-sub" style="margin-left:auto" id="pn-sum"></span></div>
        <div class="filters">
          <div class="ff inline"><label for="pn-from">Desde</label><input id="pn-from" type="date" class="field" value="${pnSt.from}" onchange="VigIA.pnF('from',this.value)"></div>
          <div class="ff inline"><label for="pn-to">Hasta</label><input id="pn-to" type="date" class="field" value="${pnSt.to}" onchange="VigIA.pnF('to',this.value)"></div>
          <select class="field" aria-label="Resultado" onchange="VigIA.pnF('res',this.value)"><option value="">Resultado: todos</option>${Object.entries(PN_RES).map(([k, [l]]) => `<option value="${k}" ${pnSt.res === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
          <button class="btn" onclick="VigIA.pnClear()">Limpiar</button>
          <span class="count" id="pn-count"></span></div>
        <div id="pn-table"></div></section>`;
  }
  /* Listado de noticias evaluadas por el líder (ESP-24): filtro por fechas y resultado, 50 por página.
   * En el prototipo se generan de forma determinista; en la app salen de PracticeLeadEvaluation (ESP-25). */
  const PN_RES = { notified: ['Notificada', 'ok'], below: ['Por debajo del umbral', ''], error: ['Error de evaluación', 'error'] };
  const pnSt = { code: null, from: '', to: '', res: '', page: 1, size: 50 };
  const PN_EXTRA = ['OpenAI DevDay: anuncios para desarrolladores', 'Sora disponible en más países', 'ChatGPT Enterprise: nuevas funciones de administración', 'Mejoras en el modo de voz', 'Caso de éxito: banca y LLM', 'Guía de buenas prácticas de prompting', 'Actualización de la política de uso', 'Nuevo programa de investigación en seguridad', 'Integración con hojas de cálculo', 'Webinar: agentes en producción', 'Resultados del benchmark de razonamiento', 'Nuevas regiones de despliegue', 'Fine-tuning de modelos de visión', 'Límites de uso actualizados para la API', 'Mejoras en el Playground'];
  const PN_EXTRA_AZ = ['[In preview] Azure AI Foundry: nuevos modelos', '[Launched] Reservas de capacidad para Azure OpenAI', 'Retirement: Azure Cognitive Search legacy SKU', '[Launched] Nuevas regiones para Azure OpenAI', 'Cambios en la facturación de Azure Monitor', '[In preview] Batch API en Azure OpenAI', 'Azure Savings Plan: nuevas opciones', '[Launched] Cuotas ampliadas para gpt-4o'];
  function plNews(p) {
    if (p._news) return p._news;
    const n = p.enabled ? (p.code === 'ia-generativa' ? 126 : 58) : 0; let seed = p.code.length * 7919;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const own = D.newsSamples[p.source]; const pool = own ? [...own.map((x) => x.title), ...(p.source === 'openai-blog' ? PN_EXTRA : PN_EXTRA_AZ)] : [...Object.values(D.newsSamples).flat().map((x) => x.title), ...PN_EXTRA];
    const sentT = new Set(p.sent.map((x) => x.title)); const pool2 = pool.filter((x) => !sentT.has(x));
    const list = p.sent.map((x) => ({ id: x.id, date: x.newsDate || x.date, title: x.title, url: x.url, certainty: x.certainty, res: 'notified' }));
    let t = new Date('2026-11-26T10:00:00').getTime();
    for (let i = 0; list.length < n; i++) {
      t -= (4 + rnd() * 14) * 3600e3;
      const err = i % 17 === 9; const cert = err ? null : Math.round(5 + rnd() * (p.threshold - 6));
      list.push({ id: null, date: new Date(t).toISOString().slice(0, 19), title: pool2[Math.floor(rnd() * pool2.length)], url: '#', certainty: cert, res: err ? 'error' : 'below' });
    }
    p._news = list.sort((a, b) => (a.date < b.date ? 1 : -1));
    return p._news;
  }
  function pnRows() {
    const p = findPl(pnSt.code); if (!p) return [];
    return plNews(p).filter((x) => (!pnSt.from || x.date.slice(0, 10) >= pnSt.from) && (!pnSt.to || x.date.slice(0, 10) <= pnSt.to) && (!pnSt.res || x.res === pnSt.res));
  }
  function pnRefresh() {
    const el = document.getElementById('pn-table'); if (!el) return; const p = findPl(pnSt.code); const all = plNews(p); const rows = pnRows();
    document.getElementById('pn-sum').textContent = `${all.filter((x) => x.res === 'notified').length} notificadas · ${all.filter((x) => x.res === 'below').length} por debajo del umbral · ${all.filter((x) => x.res === 'error').length} con error`;
    document.getElementById('pn-count').textContent = `${rows.length} noticias`;
    const page = rows.slice((pnSt.page - 1) * pnSt.size, pnSt.page * pnSt.size);
    el.innerHTML = rows.length ? `<div class="table-wrap"><table class="t"><thead><tr><th>Fecha</th><th>Noticia</th><th>Certeza</th><th>Resultado</th><th></th></tr></thead><tbody>
      ${page.map((x) => `<tr ${x.id ? `class="clickable" onclick="location.hash='#/maestros/lideres/${p.code}/notificaciones/${x.id}'"` : ''}>
        <td style="white-space:nowrap">${fmt(x.date)}</td>
        <td><div class="cell-title">${esc(x.title)}</div><div class="cell-sub">${esc(p.source)}</div></td>
        <td style="white-space:nowrap">${x.certainty == null ? '<span class="muted">—</span>' : `<span class="bar" style="width:72px;display:inline-block;vertical-align:middle"><span style="width:${x.certainty}%;background:${x.certainty >= p.threshold ? 'var(--vigia-success)' : 'var(--vigia-neutral)'}"></span></span> ${x.certainty} %`}</td>
        <td><span class="chip ${PN_RES[x.res][1]}">${PN_RES[x.res][0]}</span></td>
        <td class="num">${x.id ? `<a href="#/maestros/lideres/${p.code}/notificaciones/${x.id}" onclick="event.stopPropagation()">Ver notificación</a>` : ''}</td></tr>`).join('')}
      </tbody></table></div>${pager(rows.length, pnSt, 'pnP')}` : `<div class="empty">${all.length ? 'Ninguna noticia coincide con los filtros.' : 'Todavía no se ha evaluado ninguna noticia.'}</div>`;
  }
  VigIA.pnF = (k, v) => { pnSt[k] = v; pnSt.page = 1; pnRefresh(); };
  VigIA.pnP = (d) => { pnSt.page += d; pnRefresh(); };
  VigIA.pnClear = () => { Object.assign(pnSt, { from: '', to: '', res: '', page: 1 }); render(); };
  /* ESP-24/25 · Detalle de una notificación enviada por el proceso notify-leads.
   * Lo pueden consultar el líder y cualquier persona con acceso (suscriptores en solo lectura).
   * Es el destino del enlace «Ver en VigIA» del email y del mensaje de Slack. */
  function viewLeadNotification(c, id) {
    const p = findPl(c); const n = p && p.sent.find((x) => x.id === id);
    if (!n) return `<a class="back" href="#/maestros/lideres${p ? '/' + c : ''}">${icon('back', 'sm')}${p ? esc(p.name) : 'Líderes de práctica'}</a>` + head('Notificación no encontrada', 'La notificación no existe o ya no está disponible.');
    const src = findSrc(p.source); const recips = [{ email: p.leader, role: 'Líder' }, ...p.subscribers.map((x) => ({ email: x.email, role: 'Suscriptor' }))];
    const failed = n.failed || {}; const nFail = Object.values(failed).reduce((k, v) => k + v.length, 0);
    const okRole = !canEditPl(p) && !isSub(p) ? `<div class="banner">${icon('info')}<div>Ves esta notificación en modo consulta. Suscríbete a <b>${esc(p.name)}</b> para recibir las próximas.</div></div>` : '';
    const deliv = recips.map((r) => `<div class="li-row"><span class="avatar sm">${uName(r.email).split(' ').map((w) => w[0]).join('').slice(0, 2)}</span><div style="flex:1;min-width:0"><div class="cell-title">${esc(uName(r.email))}${r.email === D.user.email ? ' <span class="cell-sub">(tú)</span>' : ''}</div><div class="cell-sub">${r.email} · ${r.role}</div><div class="tags" style="margin-top:6px">${p.channels.map((ch) => (failed[r.email] || []).includes(ch) ? `<span class="chip error">${CH[ch]} · error</span>` : `<span class="chip ok">${CH[ch]} · enviado</span>`).join('')}</div></div></div>`).join('');
    return head(esc(n.title), `Notificación <span class="mono">${n.id}</span> de <a href="#/maestros/lideres/${c}">${esc(p.name)}</a> · enviada el ${fmt(n.date)}`,
      `<a class="btn stroked" href="${esc(n.url)}" target="_blank" rel="noopener">${icon('open')}Abrir noticia</a>`, [`#/maestros/lideres/${c}`, p.name]) + okRole +
      `<div class="grid-3-1">
        <div class="stack">
          <section class="card"><div class="card-head"><h2>Resumen enviado</h2></div><div class="card-body"><p style="margin:0;font-size:15px;line-height:1.6">${esc(n.summary)}</p><p class="cell-sub" style="margin:10px 0 0">Generado con el prompt de resumen de la práctica.</p></div></section>
          <section class="card"><div class="card-head"><h2>Evaluación del interés</h2><span class="chip ok" style="margin-left:auto">Cumple el interés</span></div><div class="card-body">
            <div class="cert"><div class="cert-bar"><span style="width:${n.certainty}%"></span><i style="left:${p.threshold}%" title="Certeza mínima ${p.threshold} %"></i></div><div class="cert-legend"><b>${n.certainty} %</b> de certeza · mínimo para notificar ${p.threshold} %</div></div>
            <dl class="dl" style="grid-template-columns:140px 1fr;margin-top:12px"><dt>Motivo del LLM</dt><dd>${esc(n.motivo || '—')}</dd><dt>Criterio aplicado</dt><dd><a href="#/maestros/lideres/${c}">Prompt de tema de interés</a> de ${esc(p.name)}</dd></dl></div></section>
          <section class="card"><div class="card-head"><h2>Email recibido</h2></div><div class="card-body">
            <div class="msg-preview"><div class="msg-head">${icon('eyeLogo', 'sm')}<b>VigIA</b><span>· ${esc(p.name)}</span></div>
              <a class="msg-title" href="${esc(n.url)}" target="_blank" rel="noopener">${esc(n.title)}</a>
              <div class="cell-sub">Práctica ${esc(p.name)} · certeza ${n.certainty} %</div>
              <p>${esc(n.summary)}</p>
              <div class="msg-actions"><span class="btn flat sm">Ver en VigIA</span><span class="btn stroked sm">Abrir noticia</span></div>
              <div class="msg-foot">Recibes esto porque eres líder/suscriptor de ${esc(p.name)} en VigIA.</div></div></div></section>
        </div>
        <div class="stack">
          <section class="card"><div class="card-head"><h2>Noticia</h2></div><div class="card-body"><dl class="dl" style="grid-template-columns:110px 1fr">
            <dt>Fuente</dt><dd>${src ? `<a href="#/maestros/fuentes/${src.code}">${esc(src.name)}</a>` : esc(p.source)}</dd>
            <dt>Publicada</dt><dd>${fmt(n.newsDate)}</dd><dt>Enviada</dt><dd>${fmt(n.date)}</dd>
            <dt>Enlace</dt><dd style="word-break:break-all"><a href="${esc(n.url)}" target="_blank" rel="noopener" class="mono" style="font-size:12px">${esc(n.url)}</a></dd></dl></div></section>
          <section class="card"><div class="card-head"><h2>Entrega</h2><span class="cell-sub" style="margin-left:auto">${recips.length} destinatarios${nFail ? ` · <span style="color:var(--vigia-danger)">${nFail} error</span>` : ''}</span></div><div class="card-body" style="padding-top:4px">${deliv}
            ${nFail ? `<p class="cell-sub" style="margin:10px 0 0">El error queda registrado en Actividad.</p>` : ''}</div></section>
        </div>
      </div>`;
  }
  function viewLeadForm(c) {
    const edit = !!c; const p = edit ? findPl(c) : null; if (edit && !p) return notFound();
    if (edit && !canEditPl(p)) return head('Sin permiso para editar', `Solo el líder de práctica (${esc(uName(p.leader))}) puede editar este registro. Los suscriptores lo ven en modo solo lectura.`, `<a class="btn flat" href="#/maestros/lideres/${c}">Volver al detalle</a>`);
    const v = p || { code: '', name: '', leader: D.user.email, source: '', threshold: 75, channels: ['email'], enabled: true, summaryPrompt: 'Resume en 3 frases la noticia {{titulo}} de {{fuente}}: qué cambia, a quién afecta y desde cuándo.\n\n{{contenido}}', interestPrompt: '' };
    formCtx = { kind: 'lead', edit, orig: p };
    const ff = (id, label, req, control, hint, cls = '') => `<div class="ff ${cls}" id="ff-${id}"><label for="f-${id}">${label}${req ? '<span class="req">*</span>' : ''}</label>${control}<div class="hint">${hint}</div><div class="err" id="err-${id}"></div></div>`;
    const phBar = (t) => `<div class="ph-bar">${PL_PH.map(([ph, d]) => `<button type="button" class="tag mono" title="${d}" onclick="VigIA.plIns('${t}','${ph}')">${ph === '{{contenido}}' ? `<b>${ph}</b> · obligatorio` : ph}</button>`).join('')}</div>`;
    return head(edit ? 'Editar líder de práctica' : 'Nuevo líder de práctica', edit ? `<span class="mono">${c}</span> · solo el líder puede editarlo` : 'Los campos con * son obligatorios.', '', edit ? [`#/maestros/lideres/${c}`, 'Detalle'] : ['#/maestros/lideres', 'Líderes de práctica']) +
      `<form class="card" onsubmit="event.preventDefault();VigIA.plSave()" novalidate><div class="card-body"><div class="form">
        ${ff('code', 'Identificador', true, `<input id="f-code" class="field mono" value="${esc(v.code)}" ${edit ? 'disabled' : ''} placeholder="ia-generativa" maxlength="64">`, edit ? 'No editable una vez creado.' : 'Formato slug: minúsculas, números y guiones.')}
        ${ff('name', 'Práctica', true, `<input id="f-name" class="field" value="${esc(v.name)}" maxlength="120" placeholder="IA generativa">`, 'Nombre de la práctica que vigila el líder.')}
        ${ff('leader', 'Líder de práctica', true, `<select id="f-leader" class="field" style="width:100%">${D.users.map((u) => `<option value="${u.email}" ${v.leader === u.email ? 'selected' : ''}>${esc(u.name)} · ${u.email}</option>`).join('')}</select>`, 'Única persona que puede editar el registro. Recibe también las notificaciones.')}
        ${ff('source', 'Fuente de noticias', true, `<select id="f-source" class="field" style="width:100%"><option value="">Elige una fuente</option>${D.sources.map((s) => `<option value="${s.code}" ${v.source === s.code ? 'selected' : ''} ${!s.enabled ? 'disabled' : ''}>${esc(s.name)} · ${s.code}${s.enabled ? '' : ' (desactivada)'}${s.status === 'error' ? ' · en error' : ''}</option>`).join('')}</select>`, 'Del maestro Fuentes de noticias. Solo fuentes activas.')}
        ${ff('interest', 'Prompt de tema de interés', true, phBar('interest') + `<textarea id="f-interest" class="field mono" rows="7" placeholder="Interesan las noticias sobre… No interesan… Devuelve la certeza (0-100) de que la noticia cumple el interés.">${esc(v.interestPrompt)}</textarea>`, 'Describe qué interesa y qué no. El LLM devuelve una certeza de 0 a 100.', 'full')}
        ${ff('threshold', 'Certeza mínima para notificar (%)', true, `<div style="display:flex;align-items:center;gap:12px"><input id="f-thr-r" type="range" min="50" max="100" step="5" value="${v.threshold}" oninput="document.getElementById('f-threshold').value=this.value" style="flex:1" aria-label="Certeza mínima"><input id="f-threshold" type="number" min="50" max="100" class="field" value="${v.threshold}" style="width:90px" oninput="document.getElementById('f-thr-r').value=this.value"></div>`, 'Entre 50 y 100. Por defecto 75. Más alto: menos avisos y más precisos.')}
        <div class="ff"><label>Canal</label><div style="min-height:44px;display:flex;align-items:center"><span class="tag">${icon('mail', 'sm')}Email</span></div><div class="hint">Las notificaciones se envían por email al líder y a los suscriptores.</div></div>
        ${ff('summary', 'Prompt de resumen', true, phBar('summary') + `<textarea id="f-summary" class="field mono" rows="5">${esc(v.summaryPrompt)}</textarea>`, 'Genera el texto de la notificación.', 'full')}
        <div class="ff"><label class="toggle"><input type="checkbox" id="f-enabled" ${v.enabled ? 'checked' : ''}><span class="track"></span>Activo</label><div class="hint">Si está inactivo no evalúa noticias ni envía notificaciones; los suscriptores se conservan.</div></div>
        <div class="ff full"><div class="banner">${icon('info')}<div>Los suscriptores se gestionan desde el detalle, una vez guardado. Ven el registro en <b>solo lectura</b>.</div></div></div>
      </div></div>
      <div class="form-actions"><a class="btn" href="${edit ? `#/maestros/lideres/${c}` : '#/maestros/lideres'}">Cancelar</a><button type="submit" class="btn flat">Guardar</button></div></form>`;
  }
  VigIA.plIns = (t, ph) => { const ta = document.getElementById('f-' + t); const s = ta.selectionStart; ta.value = ta.value.slice(0, s) + ph + ta.value.slice(ta.selectionEnd); ta.focus(); ta.selectionStart = ta.selectionEnd = s + ph.length; };
  VigIA.plSave = () => {
    const g = (id) => document.getElementById('f-' + id); const { edit, orig } = formCtx;
    const v = { code: g('code').value.trim(), name: g('name').value.trim(), leader: g('leader').value, source: g('source').value, interestPrompt: g('interest').value.trim(), summaryPrompt: g('summary').value.trim(), threshold: g('threshold').value, channels: ['email'], enabled: g('enabled').checked };
    const e = {};
    if (!edit) { if (!v.code) e.code = 'Obligatorio.'; else if (!SLUG.test(v.code)) e.code = 'Formato slug: minúsculas, números y guiones.'; else if (findPl(v.code) || v.code === 'nuevo') e.code = 'El identificador ya existe.'; }
    if (!v.name) e.name = 'Obligatorio.';
    if (!v.source) e.source = 'Elige la fuente que vigila el líder.';
    if (!v.interestPrompt) e.interest = 'Obligatorio.'; else if (!v.interestPrompt.includes('{{contenido}}')) e.interest = 'Debe incluir el placeholder obligatorio {{contenido}}.';
    if (!v.summaryPrompt) e.summary = 'Obligatorio.'; else if (!v.summaryPrompt.includes('{{contenido}}')) e.summary = 'Debe incluir el placeholder obligatorio {{contenido}}.';
    const t = Number(v.threshold); if (!Number.isInteger(t) || t < 50 || t > 100) e.threshold = 'Debe ser un número entero entre 50 y 100.';
    ['code', 'name', 'source', 'interest', 'summary', 'threshold'].forEach((k) => setErr(k, e[k]));
    if (Object.keys(e).length) { document.querySelector('.ff.invalid .field')?.focus(); return; }
    let p;
    if (edit) { p = orig; Object.assign(p, { ...v, code: orig.code, threshold: t }); p.subscribers = p.subscribers.filter((s) => s.email !== p.leader); }
    else { p = { ...v, threshold: t, subscribers: [], sent: [], discarded: 0, created: nowIso(), createdBy: D.user.email }; D.practiceLeads.push(p); }
    touch(p);
    location.hash = canEditPl(p) ? `#/maestros/lideres/${p.code}` : '#/maestros/lideres';
    snack(edit ? 'Líder de práctica guardado' : `Líder de práctica ${p.name} creado`);
  };

  /* ======================= ESP-10 / ESP-11: canales externos ======================= */
  function viewEmail() {
    const groups = {}; D.alerts.filter((a) => ['nueva', 'notificada'].includes(a.status)).forEach((a) => a.apps.forEach((k) => (groups[k] = groups[k] || []).push(a)));
    const all = Object.values(groups).flat(); const c = (p) => all.filter((a) => a.priority === p).length;
    return `<div class="map-wrap">${head('Digest semanal — email', 'Plantilla HTML sencilla del correo (ESP-10). Cada responsable recibe solo sus aplicaciones; este ejemplo muestra todas.', '', ['#/_mapa', 'Mapa del prototipo'])}
      <div class="email">
        <div class="eh"><div style="opacity:.8;font-size:13px">VigIA · Digest semanal</div><h1>Del 28/09/2026 al 05/10/2026</h1><div class="tot"><span>${all.length} alertas nuevas</span><span>P1: ${c('P1')}</span><span>P2: ${c('P2')}</span><span>P3: ${c('P3')}</span></div></div>
        ${Object.entries(groups).map(([k, list]) => `<div class="app"><h2>${esc(D.applications.find((x) => x.key === k).name)}</h2>${list.sort(cmp('priority', 1)).map((a) => `<div class="al ${a.priority.toLowerCase()}">
          <b>${a.priority}</b> · <a href="#">${esc(a.title)}</a><div class="meta">Componente: <code>${esc(a.component)}</code> · Repos: ${a.repos.join(', ')}${a.effective ? ` · Fecha efectiva: ${fmtDay(a.effective)}` : ''}${a.flags.length ? ` · <b>${a.flags.join(', ')}</b>` : ''}</div>
          <div class="rate">Valorar: <a href="#">Útil</a> · <a href="#">Ruido</a> · <a href="#">Resuelta</a> &nbsp;|&nbsp; CLI: <code>rate-alert ${a.id} util</code></div></div>`).join('')}</div>`).join('')}
        <div class="ef">Recibes este correo porque eres responsable de una o más aplicaciones en VigIA. Envío programado los lunes a las 08:00.</div>
      </div></div>`;
  }
  const slackRated = {};
  function viewSlack() {
    const msg = (a, immediate) => `<div class="msg"><div class="bot">${icon('eyeLogo', 'sm')}</div><div style="flex:1;min-width:0">
      <div class="who">VigIA <small>APP · ${immediate ? 'alerta inmediata' : 'digest semanal'}</small></div>
      ${immediate ? '<div>🚨 <b>Nueva alerta P1</b></div>' : ''}
      <div class="att ${a.priority === 'P1' ? '' : 'p2'}"><b>${a.priority} · ${esc(a.title)}</b><br><span style="font-size:14px">${esc(D.applications.find((x) => x.key === a.apps[0]).name)} · <code>${esc(a.component)}</code> · ${a.repos.join(', ')}${a.effective ? ` · efectiva ${fmtDay(a.effective)}` : ''}</span></div>
      <div id="rate-${a.id}">${slackRated[a.id] ? `<div class="rated">✅ Valorada como <b>${esc(slackRated[a.id])}</b> por @alejo · ahora</div>` : `<div class="sbtns"><button class="sbtn primary" onclick="VigIA.slRate('${a.id}','Útil')">Útil</button><button class="sbtn" onclick="VigIA.slNoise('${a.id}')">Ruido</button><button class="sbtn" onclick="VigIA.slRate('${a.id}','Resuelta')">Resuelta</button></div>`}</div>
    </div></div>`;
    const p1 = D.alerts.find((a) => a.id === 'A-1042'), p2 = D.alerts.find((a) => a.id === 'A-1041');
    return `<div class="map-wrap">${head('Slack — alertas y valoración', 'Mensaje inmediato de una alerta P1 (ESP-10 Regla 4) y alerta del digest con los botones de valoración (ESP-11). Tras valorar, los botones se sustituyen por el texto de la valoración.', '', ['#/_mapa', 'Mapa del prototipo'])}
      <div class="slack">${msg(p1, true)}${msg(p2, false)}</div></div>`;
  }
  VigIA.slRate = (id, val) => { slackRated[id] = val; render(); };
  VigIA.slNoise = (id) => {
    dialog({ title: 'Marcar como ruido', body: `<div class="ff"><label>Motivo<span class="req">*</span></label><select class="field" id="nz-r" style="width:100%"><option>componente equivocado</option><option>no nos afecta</option><option>versión no afectada</option><option>noticia irrelevante</option><option>otro</option></select></div>
      <div class="ff" style="margin-top:14px"><label>Comentario (opcional)</label><input class="field" id="nz-c"></div>`,
      actions: [{ label: 'Cancelar' }, { label: 'Enviar', cls: 'flat', keepOpen: true, action: () => { slackRated[id] = `Ruido (${document.getElementById('nz-r').value})`; render(); } }] });
  };

  /* ======================= Mapa del prototipo ======================= */
  const MAP = [
    ['Acceso (ESP-14)', [['#/bienvenida', 'Bienvenida', 'Botón Iniciar sesión con Microsoft (MSAL → Entra ID).'], ['#/sin-acceso', 'Sin acceso', 'Cuenta autenticada sin rol de VigIA.']]],
    ['Espacio de trabajo', [['#/resumen', 'Resumen', 'Totales de inventario, alertas, fuentes y actividad.'], ['#/aplicaciones/nueva', 'Aplicaciones — nueva aplicación (ESP-01, ESP-28)', 'Formulario de aplicación con la sección Modelos de IA (ESP-03); los repositorios se agregan después en un diálogo.'], ['#/aplicaciones/chatbot/editar', 'Aplicaciones — editar aplicación (ESP-01, ESP-28)', 'Identificador bloqueado, auditoría y Modelos de IA: + Agregar modelo/proveedor, editar, eliminar e importar archivo de configuración.'], ['#/catalogo', 'Catálogo (ESP-04/05)', 'Componentes, alias y elementos sin resolver.'], ['#/alertas', 'Alertas (ESP-09)', 'Listado con pestañas, filtros y Marcar revisadas.']]],
    ['Gobierno de aplicaciones (VigIA)', [['#/aplicaciones', 'Aplicaciones — listado (ESP-22, ESP-28)', 'Inventario fusionado: filtros por nivel, audiencia, datos y estado; v para desplegar repositorios y ⋮ para Editar, Desactivar o Agregar repositorio.'], ['#/aplicaciones/chatbot', 'Aplicaciones — detalle', 'Alertas abiertas y componentes por repositorio coloreados por prioridad.'], ['#/aplicaciones/copiloto-ventas/clasificacion', 'Cuestionario de clasificación', 'Siete preguntas: audiencia, datos, cuatro agravantes y vía de construcción.'], ['#/aplicaciones/matriz', 'Matriz de riesgo (ESP-23, ESP-27)', 'Aplicaciones numeradas: gráfica de nivel final, cruce dato × audiencia con agravantes e índice. Cómo se calcula tras el icono de información.']]],
    // Líderes de práctica: en StandBy (oculto del menú y del mapa; las rutas siguen en el prototipo).
    ['Maestros', [['#/maestros/fuentes', 'Fuentes — listado (ESP-06)', 'Tabla paginada, búsqueda, filtros y acciones por fila.'], ['#/maestros/fuentes/nueva', 'Fuentes — alta (ESP-06)', 'Formulario con Probar feed, Probar prompt y validaciones.'], ['#/maestros/fuentes/azure-updates', 'Fuentes — detalle (ESP-06, ESP-29)', 'Datos, auditoría, Prompt de clasificación e histórico de noticias con filtros, 20 por página e impacto.'], ['#/maestros/fuentes/nueva', 'Fuentes — probar prompt (ESP-06, BUG-03)', 'Desde el alta: rellena identificador y URL y pulsa Probar prompt. También desde el detalle de una fuente.'], ['#/maestros/fuentes/openai-blog/editar', 'Fuentes — edición en error (ESP-06)', 'Cambia la URL para revalidar.'],
      ['#/maestros/plantillas', 'Plantillas — listado (ESP-13)', 'Agrupadas por categoría, genérico destacado.'], ['#/maestros/plantillas/nueva', 'Plantillas — alta (ESP-13)', 'Identificador propuesto generico; exige {{contenido}} en vigilancia.'], ['#/maestros/plantillas/vigilancia/azure-updates', 'Plantillas — detalle (ESP-13)', 'Versión vigente e historial.']]],
    ['Sistema', [['#/sistema/actividad', 'Actividad (ESP-02 y procesos)', 'Ejecuciones de sync-apps, import-sbom, resolve-usages, ingest-news, classify-news, correlate…']]],
    ['Canales fuera de la app', [['#/canales/email', 'Digest por email (ESP-10)', 'Plantilla HTML del correo semanal.'], ['#/canales/slack', 'Slack (ESP-10/11)', 'Alerta P1 inmediata y botones Útil / Ruido / Resuelta.']]],
  ];
  function viewMap() {
    return `<div class="map-wrap">${head('Mapa del prototipo', 'Todas las pantallas de VigIA. Cada ruta coincide con la ruta Angular prevista (ver README).', `<a class="btn flat" href="#/resumen">Entrar en la aplicación</a>`)}
      ${MAP.map(([g, items]) => `<h2 style="font-size:13px;text-transform:uppercase;letter-spacing:.06em;color:var(--vigia-text-3);margin:28px 0 12px">${g}</h2><div class="map-grid">${items.map(([h, t, d]) => `<a class="card map-item" href="${h}"><div class="route">${h.slice(1)}</div><h3>${t}</h3><p>${d}</p></a>`).join('')}</div>`).join('')}</div>`;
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
    // ESP-28: Inventario se fusiona en Aplicaciones; las rutas antiguas redirigen.
    [/^\/inventario(\/aplicaciones(\/.*)?)?$/, (m) => { setTimeout(() => location.replace('#/aplicaciones' + (m[2] || ''))); return { nav: 'aplicaciones', crumbs: ['Espacio de trabajo', 'Aplicaciones'], html: '' }; }],
    [/^\/catalogo$/, () => ({ nav: 'catalogo', crumbs: ['Espacio de trabajo', 'Catálogo'], html: viewCatalog(), after: catRefresh })],
    // ESP-29 R6: /alertas?noticia=N-… filtra por la noticia; con una sola alerta abre también su panel.
    [/^\/alertas$/, (m, q) => { alSt.news = q.get('noticia') || ''; if (alSt.news) { alSt.tab = 'todas'; alSt.page = 1; }
      return { nav: 'alertas', crumbs: ['Espacio de trabajo', 'Alertas'], html: viewAlerts(), after: () => { alRefresh(); const nw = alSt.news && newsById(alSt.news); if (nw && nw.alerts.length === 1) VigIA.alDetail(nw.alerts[0]); } }; }],
    [/^\/sistema\/actividad$/, () => ({ nav: 'actividad', crumbs: ['Sistema', 'Actividad'], html: viewActivity(), after: acRefresh })],
    [/^\/aplicaciones$/, () => ({ nav: 'aplicaciones', crumbs: ['Espacio de trabajo', 'Aplicaciones'], html: viewApps() })],
    [/^\/aplicaciones\/nueva$/, () => ({ nav: 'aplicaciones', crumbs: ['Espacio de trabajo', 'Aplicaciones', 'Nueva aplicación'], html: viewAppForm() })],
    [/^\/aplicaciones\/([\w-]+)\/editar$/, (m) => ({ nav: 'aplicaciones', crumbs: ['Espacio de trabajo', 'Aplicaciones', m[1], 'Editar'], html: viewAppForm(m[1]) })],
    [/^\/aplicaciones\/matriz$/, () => ({ nav: 'matriz', crumbs: ['Espacio de trabajo', 'Matriz de riesgo'], html: viewMatrix() })],
    [/^\/aplicaciones\/([\w-]+)\/clasificacion$/, (m) => ({ nav: 'aplicaciones', crumbs: ['Espacio de trabajo', 'Aplicaciones', m[1], 'Clasificación'], html: viewClassify(m[1]), after: clRender })],
    [/^\/aplicaciones\/([\w-]+)$/, (m) => ({ nav: 'aplicaciones', crumbs: ['Espacio de trabajo', 'Aplicaciones', m[1]], html: viewAppDetail(m[1]) })],
    [/^\/maestros\/lideres$/, () => ({ nav: 'lideres', crumbs: ['Maestros', 'Líderes de práctica'], html: viewLeads(), after: plRefresh })],
    [/^\/maestros\/lideres\/nuevo$/, () => ({ nav: 'lideres', crumbs: ['Maestros', 'Líderes de práctica', 'Nuevo'], html: viewLeadForm() })],
    [/^\/maestros\/lideres\/([\w-]+)\/editar$/, (m) => ({ nav: 'lideres', crumbs: ['Maestros', 'Líderes de práctica', m[1], 'Editar'], html: viewLeadForm(m[1]) })],
    [/^\/maestros\/lideres\/([\w-]+)\/notificaciones\/([\w-]+)$/, (m) => ({ nav: 'lideres', crumbs: ['Maestros', 'Líderes de práctica', m[1], 'Notificación ' + m[2]], html: viewLeadNotification(m[1], m[2]) })],
    [/^\/maestros\/lideres\/([\w-]+)$/, (m) => ({ nav: 'lideres', crumbs: ['Maestros', 'Líderes de práctica', m[1]], html: viewLeadDetail(m[1]), after: pnRefresh })],
    [/^\/maestros\/fuentes$/, () => ({ nav: 'fuentes', crumbs: ['Maestros', 'Fuentes de noticias'], html: viewSources(), after: srcRefresh })],
    [/^\/maestros\/fuentes\/nueva$/, () => ({ nav: 'fuentes', crumbs: ['Maestros', 'Fuentes de noticias', 'Nueva fuente'], html: viewSourceForm(), after: VigIA.srcTypeChange })],
    [/^\/maestros\/fuentes\/([\w-]+)\/editar$/, (m) => ({ nav: 'fuentes', crumbs: ['Maestros', 'Fuentes de noticias', m[1], 'Editar'], html: viewSourceForm(m[1]), after: () => findSrc(m[1]) && VigIA.srcTypeChange() })],
    [/^\/maestros\/fuentes\/probar-prompt$/, () => {
      if (!ptDraft) { setTimeout(() => { location.replace('#/maestros/fuentes/nueva'); snack('La prueba del prompt no se conserva al recargar la página.'); }); return { nav: 'fuentes', crumbs: ['Maestros', 'Fuentes de noticias'], html: '' }; }
      return { nav: 'fuentes', crumbs: ['Maestros', 'Fuentes de noticias', ptDraft.form ? (ptDraft.saved ? ptDraft.src.code : 'Nueva fuente') : ptDraft.src.code, 'Probar prompt'], html: viewPromptTest(), after: () => { ptEstimate(); ptRender(); } };
    }],
    [/^\/maestros\/fuentes\/([\w-]+)$/, (m) => ({ nav: 'fuentes', crumbs: ['Maestros', 'Fuentes de noticias', m[1]], html: viewSourceDetail(m[1]), after: nsRefresh })],
    [/^\/maestros\/plantillas$/, () => ({ nav: 'plantillas', crumbs: ['Maestros', 'Plantillas de prompt'], html: viewTemplates(), after: tpRefresh })],
    [/^\/maestros\/plantillas\/nueva$/, (m, q) => ({ nav: 'plantillas', crumbs: ['Maestros', 'Plantillas de prompt', 'Nueva plantilla'], html: viewTemplateForm(null, null, q), after: () => { kwRender(); VigIA.tpCatChange(); } })],
    [/^\/maestros\/plantillas\/([\w-]+)\/([\w-]+)\/editar$/, (m, q) => ({ nav: 'plantillas', crumbs: ['Maestros', 'Plantillas de prompt', `${m[1]} / ${m[2]}`, 'Editar'], html: viewTemplateForm(m[1], m[2], q), after: () => { if (findTpl(m[1], m[2])) { kwRender(); VigIA.tpCatChange(); } } })],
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
    document.title = `${out.crumbs ? out.crumbs[out.crumbs.length - 1] : 'VigIA'} · VigIA`;
  }
  document.addEventListener('input', (e) => { const f = e.target.closest && e.target.closest('.ff.invalid'); if (f) f.classList.remove('invalid'); });
  let lastPath = '';
  window.addEventListener('hashchange', () => { const p = location.hash.split('?')[0]; if (p !== lastPath) window.scrollTo(0, 0); lastPath = p; render(); });
  render();
})();
