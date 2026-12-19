/* Peuma Lodge · demo — CORE: estado, utilidades, shell, login y vistas base */
(function () {
'use strict';
const W = window;
const LS_DB = 'peuma_demo_v3', LS_SES = 'peuma_sesion_v3';
try { ['peuma_demo_v1', 'peuma_sesion_v1'].forEach(k => localStorage.removeItem(k)); } catch (e) { }

/* ---------- utilidades ---------- */
const pad = n => String(n).padStart(2, '0');
const fstr = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parse = f => { const [y, m, d] = f.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
W.DIAS = DIAS; W.MESES = MESES;
W.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const esc = W.esc;
W.fmtCLP = n => '$' + Math.round(Number(n) || 0).toLocaleString('es-CL');
W.hoy = () => fstr(new Date());
W.addDias = (f, n) => { const d = parse(f); d.setDate(d.getDate() + n); return fstr(d); };
W.diasEntre = (a, b) => Math.round((parse(b) - parse(a)) / 86400000);
W.nombreDia = f => DIAS[(parse(f).getDay() + 6) % 7];
W.fmtFecha = (f, tipo) => {
  if (!f) return '';
  const d = parse(f), nd = W.nombreDia(f);
  if (tipo === 'larga') return nd + ' ' + d.getDate() + ' de ' + MESES[d.getMonth()] + ' de ' + d.getFullYear();
  return nd.slice(0, 3) + ' ' + d.getDate() + ' ' + MESES[d.getMonth()].slice(0, 3);
};
let _uid = 0;
W.uid = (p) => (p || 'id') + Date.now().toString(36) + (++_uid).toString(36) + Math.random().toString(36).slice(2, 5);
const qs = (s, r) => (r || document).querySelector(s);
const qsa = (s, r) => Array.from((r || document).querySelectorAll(s));
const ahoraISO = () => new Date().toISOString();
const relativo = iso => {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return 'ahora'; if (m < 60) return 'hace ' + m + ' min';
  if (m < 1440) return 'hace ' + Math.round(m / 60) + ' h';
  return 'hace ' + Math.round(m / 1440) + ' d';
};
W.relativo = relativo;
W.waLink = (tel, texto) => {
  let n = String(tel || '').replace(/\D/g, '').replace(/^0+/, '');
  if (n.length === 9 && n[0] === '9') n = '56' + n;
  return 'https://wa.me/' + n + '?text=' + encodeURIComponent(texto || '');
};
W.btnWA = (tel, texto, label, extra) => '<a class="btn btn-wa ' + (extra || '') + '" target="_blank" rel="noopener" href="' + esc(W.waLink(tel, texto)) + '">💬 ' + esc(label || 'Abrir en WhatsApp') + '</a>';

/* ---------- bus de eventos ---------- */
const bus = {};
W.on = (e, fn) => { (bus[e] = bus[e] || []).push(fn); };
W.emit = (e, d) => (bus[e] || []).forEach(fn => { try { fn(d); } catch (x) { console.error(x); } });

/* ---------- constantes de dominio ---------- */
W.AREAS = {
  recepcion: { label: 'Recepción', ico: '🛎️', color: '#2398D1' },
  cocina: { label: 'Cocina', ico: '🍳', color: '#C2762B' },
  mantencion: { label: 'Mantención', ico: '🔧', color: '#6C6C6C' },
  lavanderia: { label: 'Lavandería', ico: '🧺', color: '#3F8DB7' },
  limpieza: { label: 'Limpieza', ico: '🧹', color: '#1ABC9C' },
  admin: { label: 'Administración', ico: '🏔️', color: '#1B6E9C' }
};
W.PLAN_LABEL = { desayuno: 'Solo desayuno', media_pension: 'Media pensión', pension_completa: 'Pensión completa' };
W.CANAL_LABEL = { booking: 'Booking', whatsapp: 'WhatsApp', directo: 'Directo', airbnb: 'Airbnb', agencia: 'Agencia / Expedia' };
W.ESTADO_LABEL = { pendiente: 'Pendiente', confirmada: 'Confirmada', en_casa: 'En casa', finalizada: 'Finalizada', cancelada: 'Cancelada' };
const ESTADO_B = { pendiente: 'b-warn', confirmada: 'b-info', en_casa: 'b-ok', finalizada: 'b-muted', cancelada: 'b-danger' };
W.PERMISOS = [
  { k: 'reservas_ver', g: 'Huéspedes', l: 'Ver reservas', d: 'Ver calendario, llegadas y salidas' },
  { k: 'reservas_gestionar', g: 'Huéspedes', l: 'Gestionar reservas', d: 'Crear, confirmar, check-in/out y cancelar' },
  { k: 'inbox_huespedes', g: 'Huéspedes', l: 'Bandeja huéspedes', d: 'Ver conversaciones con huéspedes y la IA, y tomar el control' },
  { k: 'servicios_gestionar', g: 'Huéspedes', l: 'Servicios', d: 'Inscribir tinajas, sauna, masajes, excursiones' },
  { k: 'aseo_gestionar', g: 'Operación', l: 'Aseo de unidades', d: 'Cambiar estado de aseo y asignar limpieza' },
  { k: 'cachos_gestionar', g: 'Operación', l: 'Gestionar Cachos', d: 'Asignar y cerrar cachos (reportar es de todos)' },
  { k: 'cachos_ver_todos', g: 'Operación', l: 'Ver todos los Cachos', d: 'Ver cachos de otras áreas' },
  { k: 'mantencion_ver', g: 'Operación', l: 'Ver mantención', d: 'Ver activos y calendario de mantención' },
  { k: 'mantencion_gestionar', g: 'Operación', l: 'Gestionar mantención', d: 'Registrar mantenciones y editar activos' },
  { k: 'cocina', g: 'Cocina e inventario', l: 'Panel de cocina', d: 'Comensales, menú y regla de no repetir' },
  { k: 'inventario_alimentos', g: 'Cocina e inventario', l: 'Inventario alimentos', d: 'Ver y ajustar stock de despensa' },
  { k: 'inventario_general', g: 'Cocina e inventario', l: 'Inventario general', d: 'Loza, cubiertos, sábanas, toallas' },
  { k: 'pedidos_proveedores', g: 'Cocina e inventario', l: 'Pedidos a proveedores', d: 'Armar y enviar pedidos' },
  { k: 'turnos_ver', g: 'Equipo y ajustes', l: 'Ver turnos', d: 'Ver días libres y demanda' },
  { k: 'turnos_gestionar', g: 'Equipo y ajustes', l: 'Gestionar turnos', d: 'Definir días libres y refuerzos' },
  { k: 'equipo_ver', g: 'Equipo y ajustes', l: 'Ver equipo', d: 'Fichas del equipo y contacto' },
  { k: 'permisos_admin', g: 'Equipo y ajustes', l: 'Administrar permisos', d: 'Esta pantalla' },
  { k: 'finanzas_ver', g: 'Equipo y ajustes', l: 'Ver montos', d: 'Totales y saldos de reservas' }
];
W.permisosDe = lista => { const o = {}; W.PERMISOS.forEach(p => o[p.k] = lista === 'all' || (lista || []).includes(p.k)); return o; };
W.PLANTILLAS_PERMISOS = {
  admin: { label: 'Administración', lista: 'all' },
  recepcion: { label: 'Recepción', lista: ['reservas_ver', 'reservas_gestionar', 'inbox_huespedes', 'servicios_gestionar', 'aseo_gestionar', 'cachos_gestionar', 'cachos_ver_todos', 'turnos_ver', 'equipo_ver', 'mantencion_ver'] },
  cocina: { label: 'Cocina', lista: ['cocina', 'inventario_alimentos', 'pedidos_proveedores', 'cachos_ver_todos', 'turnos_ver'] },
  mantencion: { label: 'Mantención', lista: ['mantencion_ver', 'mantencion_gestionar', 'inventario_general', 'turnos_ver'] },
  lavanderia: { label: 'Lavandería', lista: ['inventario_general', 'turnos_ver', 'cachos_ver_todos'] },
  limpieza: { label: 'Limpieza', lista: ['aseo_gestionar', 'turnos_ver'] },
  practicante: { label: 'Practicante (básico)', lista: ['turnos_ver'] }
};

/* ---------- estado y persistencia ---------- */
W.DB = {};
W.usuario = null;
const semillas = [];
W.semilla = (clave, fn) => { const i = semillas.findIndex(s => s[0] === clave); if (i >= 0) semillas[i][1] = fn; else semillas.push([clave, fn]); };
function sembrar(d, soloFaltantes) {
  semillas.forEach(([c, fn]) => {
    if (soloFaltantes && d[c] !== undefined) return;
    try { d[c] = fn(); } catch (e) { console.error('semilla ' + c, e); d[c] = Array.isArray(d[c]) ? d[c] : []; }
  });
}
function construirDB() { const d = {}; W.DB = d; sembrar(d, false); W.guardar(); }
W.guardar = () => { try { localStorage.setItem(LS_DB, JSON.stringify({ v: 2, fecha: W.hoy(), db: W.DB })); } catch (e) { } };
function cargarDB() {
  try {
    const raw = JSON.parse(localStorage.getItem(LS_DB) || 'null');
    if (raw && raw.v === 2 && raw.fecha === W.hoy() && raw.db && raw.db.staff) {
      W.DB = raw.db; sembrar(W.DB, true); return;
    }
  } catch (e) { }
  construirDB();
}
const lista = k => W.DB[k] || [];
W.staffPorId = id => lista('staff').find(x => x.id === id);
W.unidadPorId = id => lista('unidades').find(x => x.id === id);
W.huespedPorId = id => lista('huespedes').find(x => x.id === id);
W.reservaPorId = id => lista('reservas').find(x => x.id === id);
W.reservasActivas = f => lista('reservas').filter(r => r.estado !== 'cancelada' && r.checkin <= f && f < r.checkout);
W.paxEnCasa = f => W.reservasActivas(f).reduce((s, r) => s + (r.pax || 0), 0);
W.comensales = fecha => {
  const out = { desayuno: 0, almuerzo: 0, cena: 0, dietas: {} };
  lista('reservas').forEach(r => {
    if (r.estado === 'cancelada') return;
    const presente = r.checkin <= fecha && fecha < r.checkout;
    const sv = {
      desayuno: r.checkin < fecha && fecha <= r.checkout,
      almuerzo: presente && r.plan === 'pension_completa',
      cena: presente && (r.plan === 'media_pension' || r.plan === 'pension_completa')
    };
    const n = {};
    ['desayuno', 'almuerzo', 'cena'].forEach(s => {
      let v = sv[s] ? (r.pax || 0) : 0;
      (r.omitidas || []).forEach(o => { if (o.fecha === fecha && o.servicio === s && sv[s]) v -= (o.pax || r.pax || 0); });
      (r.extras || []).forEach(o => { if (o.fecha === fecha && o.servicio === s) v += (o.pax || 0); });
      n[s] = Math.max(0, v); out[s] += n[s];
    });
    if (n.desayuno + n.almuerzo + n.cena > 0) Object.keys(r.dietas || {}).forEach(k => { out.dietas[k] = (out.dietas[k] || 0) + (r.dietas[k] || 0); });
  });
  return out;
};
W.calcTotal = (unidad, noches, pax, plan) => {
  const base = unidad && unidad.tipo === 'chalet' ? 160000 : 95000;
  const pp = plan === 'pension_completa' ? 32000 : plan === 'media_pension' ? 20000 : 0;
  return noches * (base + pp * pax);
};
/* una sola verdad: ocupada = unidad con reserva 'en casa' (coincide con Habitaciones) */
const ocupadasHoy = () => new Set(lista('reservas').filter(r => r.estado === 'en_casa').map(r => r.unidadId)).size;
const paxAlojados = () => lista('reservas').filter(r => r.estado === 'en_casa').reduce((n, r) => n + (r.pax || 0), 0);

/* ---------- permisos ---------- */
W.puede = p => {
  const u = W.usuario; if (!u || u.rol === 'huesped') return false;
  const s = W.staffPorId(u.id) || u;
  if (s.tipo === 'admin') return true;
  return !!(s.permisos && s.permisos[p]);
};
const esAdmin = () => W.usuario && W.usuario.tipo === 'admin';

/* ---------- registro de vistas / widgets ---------- */
const vistas = {}, widgets = {};
W.VISTAS = vistas;
W.registrarVista = (key, d) => { vistas[key] = Object.assign({ key, orden: 50, grupo: 'Operación', huesped: false, ico: '•', titulo: key }, d); };
W.registrarWidget = (key, d) => { widgets[key] = Object.assign({ key, orden: 50 }, d); };
W.rolesDe = u => !u ? [] : u.tipo === 'admin' ? ['admin'] : (u.tipo === 'practicante' && u.roles && u.roles.length) ? u.roles.slice() : [u.area];
W.esAdminU = () => !!(W.usuario && W.usuario.tipo === 'admin');
W.tieneRol = a => W.esAdminU() || W.rolesDe(W.usuario).includes(a);
W.PERFIL = {
  recepcion: ['inicio', 'reservas', 'inbox', 'servicios', 'habitaciones', 'cachos', 'turnos', { key: 'ia_wa', orden: -20 }, { key: 'srv_hoy', orden: -10 }],
  cocina: ['inicio', 'cocina', 'inventario', 'cachos', 'turnos', { key: 'cocina_hoy', orden: -20 }, { key: 'inventario_bajo', orden: -10 }],
  mantencion: ['inicio', 'cachos', 'servicios', 'mantencion', 'turnos', { key: 'inventario', titulo: 'Herramientas', orden: 900 }, { key: 'srv_prep', orden: -20 }],
  lavanderia: ['inicio', 'habitaciones', { key: 'inventario', titulo: 'Ropa blanca' }, 'cachos', 'turnos', { key: 'lav_hoy', orden: -20 }],
  limpieza: ['inicio', 'habitaciones', 'cachos', 'turnos', { key: 'aseo_hoy', orden: -20 }]
};
/* entrada de perfil para una key (null si no aplica); admin -> null siempre */
function perfilDe(key) {
  if (W.esAdminU() || !W.usuario) return null;
  let best = null;
  W.rolesDe(W.usuario).forEach(a => (W.PERFIL[a] || []).forEach((e, i) => {
    const o = typeof e === 'string' ? { key: e } : e;
    if (o.key !== key) return;
    const ord = o.orden != null ? o.orden : (key === 'turnos' ? 800 : i * 10);
    if (!best || ord < best.orden) best = { titulo: o.titulo || (key === 'turnos' ? 'Mi horario' : null), orden: ord };
  }));
  return best;
}
const visibleV = v => {
  try {
    if (!W.usuario || v.huesped || W.esAdminU()) return !v.visible || v.visible(W.usuario);
    return !!perfilDe(v.key);
  } catch (e) { return false; }
};
const tituloV = v => { const p = perfilDe(v.key); return (p && p.titulo) || v.titulo; };
const ordenV = v => { const p = perfilDe(v.key); return p ? p.orden : v.orden; };
let actual = { key: null, params: null };

/* ---------- notificaciones y actividad ---------- */
W.notificar = n => {
  (W.DB.notificaciones = W.DB.notificaciones || []).unshift({ id: W.uid('n'), para: n.para || 'todos', texto: n.texto, ico: n.ico || '🔔', vista: n.vista || null, cuando: ahoraISO(), leida: false });
  W.guardar(); actualizarCampana(); W.emit('db:cambio', { clave: 'notificaciones' });
};
W.registrarActividad = (ico, texto) => {
  W.DB.actividad = W.DB.actividad || [];
  const ult = W.DB.actividad[0]; if (ult && ult.texto === texto && ult.ico === (ico || '•')) return;
  W.DB.actividad.unshift({ ico: ico || '•', texto, cuando: ahoraISO() });
  W.DB.actividad.length = Math.min(W.DB.actividad.length, 80); W.guardar();
};
function misNotifs() {
  const u = W.usuario; if (!u || u.rol === 'huesped') return [];
  return lista('notificaciones').filter(n => n.para === u.id || n.para === u.area || (u.roles || []).includes(n.para) || n.para === 'todos' || (n.para === 'admin' && u.tipo === 'admin'));
}
function actualizarCampana() {
  const b = qs('#ntf-count'); if (!b) return;
  const n = misNotifs().filter(x => !x.leida).length;
  b.textContent = n; b.style.display = n ? 'flex' : 'none';
}

/* ---------- modal y toast ---------- */
W.cerrarModal = () => { const r = qs('#modal-root'); if (r) r.innerHTML = ''; };
W.modal = o => {
  W.cerrarModal();
  const acc = o.acciones && o.acciones.length ? o.acciones : [{ label: 'Cerrar', clase: 'btn-ghost' }];
  const ov = document.createElement('div'); ov.className = 'modal-ov';
  const w = typeof o.ancho === 'number' ? o.ancho + 'px' : (o.ancho || '560px');
  ov.innerHTML = '<div class="modal" style="max-width:' + w + '"><div class="modal-h"><h3>' + (o.titulo || '') + '</h3><button class="modal-x" aria-label="Cerrar">✕</button></div><div class="modal-b">' + (o.html || '') + '</div><div class="modal-f"></div></div>';
  const body = qs('.modal-b', ov), foot = qs('.modal-f', ov);
  acc.forEach(a => {
    const b = document.createElement('button'); b.className = 'btn ' + (a.clase || 'btn-ghost'); b.innerHTML = a.label;
    b.addEventListener('click', () => { let r; try { r = a.onClick && a.onClick(body); } catch (e) { console.error(e); } if (r !== false) W.cerrarModal(); });
    foot.appendChild(b);
  });
  ov.addEventListener('mousedown', e => { if (e.target === ov) W.cerrarModal(); });
  qs('.modal-x', ov).addEventListener('click', W.cerrarModal);
  qs('#modal-root').appendChild(ov);
  if (o.bind) { try { o.bind(body); } catch (e) { console.error(e); } }
  return body;
};
document.addEventListener('keydown', e => { if (e.key === 'Escape') { W.cerrarModal(); cerrarMenus(); } });
W.toast = msg => {
  const r = qs('#toast-root'); if (!r) return;
  const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = msg; r.appendChild(t);
  setTimeout(() => t.classList.add('out'), 3200); setTimeout(() => t.remove(), 3700);
};
function confirmar(titulo, texto, label, fn) {
  W.modal({ titulo, html: '<p>' + texto + '</p>', ancho: 420, acciones: [{ label: 'Cancelar' }, { label, clase: 'btn-primary', onClick: () => { fn(); } }] });
}

/* ---------- ayuda "¿Qué estoy viendo?" ---------- */
const AYUDA = {
  inicio: ['Tu resumen del día: quién llega, quién sale y lo que hay que hacer hoy.', 'No hay que preguntar a nadie ni revisar cuadernos: todo lo urgente aparece en una sola pantalla.'],
  resumen: ['El mes en números: ocupación, ventas, servicios y consultas que respondió la asistente.', 'Sabes cómo va el negocio sin armar planillas a mano.'],
  reservas: ['Calendario de las 12 unidades con llegadas, salidas y quién está pendiente de pago.', 'Evita dobles reservas y el cuaderno de papel; todo queda en un solo lugar y se ve desde el celular.'],
  habitaciones: ['Estado de cada habitación y chalet: ocupada, sucia, en limpieza o lista.', 'Limpieza sabe qué preparar primero según quién llega, y recepción sabe cuándo está lista.'],
  inbox: ['Todos los WhatsApp de huéspedes en un lugar. La asistente responde lo rutinario a cualquier hora, inscribe servicios y avisa a quien corresponda; lo delicado se lo pasa a una persona.', 'Ya no se pierden mensajes a deshora ni consultas sin responder.'],
  servicios: ['Tinajas, sauna, masajes y excursiones con sus horarios y cupos. Cada inscripción avisa sola a quien debe prepararla.', 'Nadie olvida encender la tinaja ni se cruzan dos grupos en el mismo horario.'],
  cocina: ['Cuántos comen hoy y mañana, con dietas y alergias, y un menú que no repite platos a la misma persona.', 'Se compra y se cocina lo justo, y nadie recibe dos veces el mismo plato.'],
  inventario: ['Lo que hay en bodega y lo que está por acabarse, con el pedido listo para el proveedor.', 'Se acabaron los quiebres de stock y las compras de emergencia.'],
  cachos: ['Los problemas y tareas del lodge: quién los reportó, quién los resuelve y en qué estado van.', 'Los cachos dejan de perderse en conversaciones sueltas y se resuelven más rápido.'],
  mantencion: ['Calendario de mantención de tinajas, calefacción, vehículos y equipos, con lo que vence pronto.', 'Se previene la falla antes de que pase con huéspedes en casa.'],
  turnos: ['Los días libres y el refuerzo necesario cada semana, según cuánta gente hay en el lodge.', 'Se arma la semana en minutos y sin discusiones, con más gente cuando hay más huéspedes.'],
  turnos_mi: ['Tu semana de trabajo: qué días trabajas, en qué área y cuándo es tu día libre.', 'Sabes tu horario sin tener que preguntar.'],
  equipo: ['Las personas del lodge con su horario, área y contacto directo por WhatsApp.', 'Encontrar y avisar a alguien toma un toque, no una llamada.'],
  permisos: ['Aquí defines qué ve y qué puede hacer cada persona. Cada uno parte con una plantilla según su cargo.', 'Cada persona ve solo lo suyo, así evitas errores y proteges los datos de los huéspedes.'],
  h_inicio: ['Tu estadía en un vistazo: tus reservas, el menú de hoy y lo que puedes pedir.', 'Menos viajes a recepción; todo está en tu celular.'],
  h_servicios: ['Reserva tinaja, sauna, masajes y excursiones desde el celular.', 'Sin esperar a que alguien conteste: reservas cuando quieras.'],
  h_chat: ['Pregunta lo que necesites en tu idioma; la asistente responde al tiro y avisa al equipo.', 'Atención a cualquier hora, sin esperar.'],
  h_reportar: ['Cuéntanos si algo no funciona en tu unidad y le llega al equipo.', 'Se arregla más rápido porque nadie tiene que ir a buscar a alguien.'],
  h_estadia: ['Detalle de tu reserva, tu dieta y la hora de salida.', 'Todo lo de tu estadía en un solo lugar.']
};
function mostrarAyuda() {
  const k = actual.key, v = vistas[k]; if (!v) return;
  const a = AYUDA[(k === 'turnos' && !W.esAdminU()) ? 'turnos_mi' : k] || ['Esta sección es parte de la plataforma de Peuma Lodge.', 'Ordena el trabajo diario del equipo.'];
  W.modal({ titulo: '¿Qué estoy viendo?', ancho: 440, html: '<p><b>' + esc(tituloV(v)) + '.</b> ' + esc(a[0]) + '</p><p class="muted"><b>Qué problema resuelve:</b> ' + esc(a[1]) + '</p>', acciones: [{ label: 'Entendido', clase: 'btn-primary' }] });
}

/* ---------- navegación y render ---------- */
const marca = (h) => '<span class="marca"><img src="img/marca.png" alt="" style="height:' + (h || 24) + 'px"><b>Peuma</b></span>';
const logo = (h) => '<img class="logo-img" src="img/logo-peuma-t.png" alt="Peuma Lodge" style="height:' + (h || 34) + 'px;width:' + Math.round((h || 34) * 273 / 175) + 'px">';
W.irA = (key, params) => {
  actual = { key, params: params || null };
  render(); cerrarMenus(); const sb = qs('.sidebar'); if (sb) sb.classList.remove('open');
  const ov = qs('.sb-ov'); if (ov) ov.classList.remove('open'); window.scrollTo(0, 0);
};
function render() {
  const root = qs('#view'); if (!root) return;
  let v = vistas[actual.key];
  if (!v || !visibleV(v)) { const d = primeraVista(); if (!d) { root.innerHTML = '<div class="empty">Sin vistas disponibles para este perfil.</div>'; return; } v = d; actual.key = d.key; }
  const y = window.scrollY;
  try { root.innerHTML = v.render(actual.params) || ''; } catch (e) { console.error(e); root.innerHTML = errorCard(v, e); return; }
  try { v.bind && v.bind(root, actual.params); } catch (e) { console.error(e); root.insertAdjacentHTML('beforeend', errorCard(v, e)); }
  window.scrollTo(0, y);
  qsa('[data-nav]').forEach(b => b.classList.toggle('active', b.dataset.nav === v.key));
  const t = qs('#topbar-title'); if (t) t.textContent = tituloV(v);
  qsa('.bn-item[data-nav]').forEach(b => b.classList.toggle('active', b.dataset.nav === v.key));
}
W.render = render;
const errorCard = (v, e) => '<div class="card err"><b>⚠️ Esta sección no se pudo mostrar</b><p class="muted">' + esc(v.titulo) + ': ' + esc(e && e.message) + '</p></div>';
function primeraVista() {
  const arr = Object.values(vistas).filter(v => !!v.huesped === (W.usuario && W.usuario.rol === 'huesped') && visibleV(v)).sort((a, b) => ordenV(a) - ordenV(b));
  return arr.find(v => v.key === 'inicio') || arr[0];
}

/* ---------- shells ---------- */
const GRUPOS = ['General', 'Operación', 'Huéspedes', 'Cocina', 'Equipo', 'Ajustes'];
function iniciales(n) { return String(n || '?').split(' ').filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase(); }
function shellStaff() {
  const u = W.usuario, a = W.AREAS[u.area] || W.AREAS.admin, adm = W.esAdminU();
  const items = Object.values(vistas).filter(v => !v.huesped && visibleV(v));
  const btn = v => '<button class="sb-item" data-nav="' + esc(v.key) + '"><span class="ico">' + v.ico + '</span>' + esc(tituloV(v)) + '</button>';
  let nav = '', plano = [];
  if (!adm) { plano = items.slice().sort((x, y) => ordenV(x) - ordenV(y)); nav = plano.map(btn).join(''); }
  else {
    const gs = GRUPOS.concat(items.map(v => v.grupo).filter(g => !GRUPOS.includes(g)));
    gs.filter((g, i) => gs.indexOf(g) === i).forEach(g => {
      const its = items.filter(v => (v.key === 'inicio' ? 'General' : v.grupo) === g).sort((x, y) => x.orden - y.orden);
      if (!its.length) return;
      if (g !== 'General') nav += '<div class="sb-section">' + esc(g) + '</div>';
      its.forEach(v => { nav += btn(v); plano.push(v); });
    });
  }
  const corto = t => { t = String(t).replace(/^Habitaciones y aseo$/, 'Habitaciones'); return t.length > 12 ? t.split(' ')[0] : t; };
  const bn = plano.slice(0, 4).map(v => '<button class="bn-item" data-nav="' + esc(v.key) + '"><span class="ico">' + v.ico + '</span><span class="bn-t">' + esc(corto(tituloV(v))) + '</span></button>').join('') +
    '<button class="bn-item" id="bn-mas"><span class="ico">☰</span><span class="bn-t">Más</span></button>';
  qs('#app').innerHTML = '<div class="shell"><aside class="sidebar"><div class="sb-head">' + logo(72) + '</div><nav>' + nav + '</nav><div class="sb-foot">Demo · datos ficticios<br>Perfil: ' + esc(a.label) + '</div></aside><div class="sb-ov"></div>' +
    '<div class="main-col"><header class="topbar"><button class="icon-btn hamb" id="hamb">☰</button><span class="tb-logo">' + marca(22) + '</span><h1 id="topbar-title"></h1>' +
    '<button class="icon-btn" id="ayuda" title="¿Qué estoy viendo?" aria-label="¿Qué estoy viendo?"><b>?</b></button><button class="icon-btn" id="bell" title="Notificaciones">🔔<span class="ntf-count" id="ntf-count" style="display:none">0</span></button>' +
    '<button class="avatar" id="avatar" style="background:' + esc(u.color || a.color) + '" title="' + esc(u.nombre) + '">' + esc(u.iniciales || iniciales(u.nombre)) + '</button>' +
    '<div class="dropdown hidden" id="dd"></div></header><main class="content" id="view"></main></div><nav class="bottom-nav">' + bn + '</nav></div>';
  const abrir = () => { qs('.sidebar').classList.toggle('open'); qs('.sb-ov').classList.toggle('open'); };
  qsa('[data-nav]').forEach(b => b.addEventListener('click', () => W.irA(b.dataset.nav)));
  qs('#hamb').addEventListener('click', abrir); qs('#bn-mas').addEventListener('click', abrir);
  qs('.sb-ov').addEventListener('click', () => { qs('.sidebar').classList.remove('open'); qs('.sb-ov').classList.remove('open'); });
  qs('#ayuda').addEventListener('click', mostrarAyuda);
  qs('#bell').addEventListener('click', e => { e.stopPropagation(); menuNotifs(); });
  qs('#avatar').addEventListener('click', e => { e.stopPropagation(); menuUsuario(); });
  actualizarCampana();
}
function shellHuesped() {
  const u = W.usuario, r = W.reservaPorId(u.reservaId), un = r && W.unidadPorId(r.unidadId);
  const tabs = Object.values(vistas).filter(v => v.huesped && visibleV(v)).sort((a, b) => a.orden - b.orden);
  qs('#app').innerHTML = '<div class="g-wrap"><div class="g-phone"><header class="g-head"><img src="img/marca.png" alt="" style="height:28px;width:auto"><div class="g-who"><b>Peuma Lodge</b><small>' + esc(u.nombre) + (un ? ' · ' + esc(un.nombre) : '') + '</small></div><button class="icon-btn g-out" id="g-ayuda" title="¿Qué estoy viendo?" aria-label="¿Qué estoy viendo?"><b>?</b></button><button class="icon-btn g-out" id="g-out" title="Cambiar de perfil">⎋</button></header>' +
    '<main class="g-body" id="view"></main>' +
    (tabs.length ? '<nav class="g-tabs">' + tabs.map(v => '<button data-nav="' + esc(v.key) + '"><span>' + v.ico + '</span>' + esc(v.titulo) + '</button>').join('') + '</nav>' : '') +
    '</div></div>';
  qs('#g-out').addEventListener('click', verLogin); qs('#g-ayuda').addEventListener('click', mostrarAyuda);
  qsa('[data-nav]').forEach(b => b.addEventListener('click', () => W.irA(b.dataset.nav)));
  if (!tabs.length) qs('#view').innerHTML = '<div class="empty">🌲 El portal del huésped se está preparando…</div>';
}
function cerrarMenus() { const d = qs('#dd'); if (d) d.classList.add('hidden'); }
document.addEventListener('click', e => { if (!e.target.closest('#dd')) cerrarMenus(); });
function menuNotifs() {
  const d = qs('#dd'), arr = misNotifs().slice(0, 15);
  d.innerHTML = '<div class="dropdown-head">Notificaciones <button class="btn btn-ghost btn-sm" id="n-all" style="float:right">Marcar leídas</button></div>' +
    (arr.length ? arr.map(n => '<div class="ntf-item" data-id="' + n.id + '" style="' + (n.leida ? 'opacity:.6' : '') + '"><div class="ntf-ico">' + n.ico + '</div><div><span>' + esc(n.texto) + '</span><small>' + relativo(n.cuando) + (n.leida ? '' : ' · nueva') + '</small></div></div>').join('') : '<div class="empty">Sin notificaciones</div>');
  d.classList.remove('hidden');
  d.onclick = e => e.stopPropagation();
  qsa('.ntf-item', d).forEach(el => el.addEventListener('click', () => {
    const n = lista('notificaciones').find(x => x.id === el.dataset.id); if (n) { n.leida = true; W.guardar(); }
    actualizarCampana(); cerrarMenus(); if (n && n.vista && vistas[n.vista] && visibleV(vistas[n.vista])) W.irA(n.vista);
  }));
  const all = qs('#n-all'); if (all) all.addEventListener('click', () => { misNotifs().forEach(n => n.leida = true); W.guardar(); actualizarCampana(); cerrarMenus(); });
}
function menuUsuario() {
  const u = W.usuario, d = qs('#dd'), a = W.AREAS[u.area] || {};
  d.innerHTML = '<div class="dropdown-head">' + esc(u.nombre) + '<br><small class="muted">' + esc(a.label || '') + (u.tipo === 'practicante' ? ' · Practicante' : '') + '</small></div>' +
    '<button class="menu-item" id="m-cambiar"><b>Cambiar de perfil</b><small>Volver a la pantalla de entrada</small></button>' +
    '<button class="menu-item" id="m-reset"><b>Reiniciar demo</b><small>Restaura los datos de ejemplo</small></button>' +
    '<div class="menu-item dd-pov"><b>Ver como</b>' + povHtml() + '</div>';
  const ps = qs('.dd-pov select', d); if (ps) ps.addEventListener('change', povCambiar);
  d.classList.remove('hidden'); d.onclick = e => e.stopPropagation();
  qs('#m-cambiar').addEventListener('click', verLogin);
  qs('#m-reset').addEventListener('click', () => { cerrarMenus(); reiniciarDemo(); });
}
function reiniciarDemo() {
  confirmar('Reiniciar demo', 'Se borrarán los cambios hechos y se restauran los datos de ejemplo.', 'Reiniciar', () => {
    construirDB();
    const ses = leerSesion(); if (ses) entrar(ses, true); else verLogin();
    W.toast('Demo reiniciada con datos de ejemplo');
  });
}
W.reiniciarDemo = reiniciarDemo;
W.entrarComo = (ses) => entrar(ses, true);

/* ---------- login y sesión ---------- */
const PERFILES = [
  { id: 's1', t: 'Administración', d: 'Todo el lodge: reservas, equipo, permisos y cachos.' },
  { id: 's2', t: 'Recepción', d: 'Llegadas, salidas, reservas y mensajes de huéspedes.' },
  { id: 's4', t: 'Cocina', d: 'Cuántos comen hoy, menú del día e inventario de alimentos.' },
  { id: 's6', t: 'Mantención', d: 'Tus cachos y los encendidos de tinajas, sauna y hot tub.' },
  { id: 's7', t: 'Lavandería', d: 'Ropa blanca: sábanas y toallas por lavar y reponer.' },
  { id: 's8', t: 'Limpieza', d: 'Qué habitaciones limpiar primero según las llegadas.' },
  { id: 's10', t: 'Practicante', d: 'Recepción y limpieza, según el día.' }
];
function leerSesion() { try { return JSON.parse(localStorage.getItem(LS_SES) || 'null'); } catch (e) { return null; } }
function enCasa() {
  const h = W.hoy(); return lista('reservas').filter(r => r.estado === 'en_casa' || (r.estado === 'confirmada' && r.checkin <= h && h < r.checkout)).map(r => ({ r, g: W.huespedPorId(r.huespedId) })).filter(x => x.g);
}
function entrar(ses, silencioso) {
  if (ses.huespedId) {
    const g = W.huespedPorId(ses.huespedId), r = W.reservaPorId(ses.reservaId) || lista('reservas').find(x => x.huespedId === ses.huespedId);
    if (!g || !r) return verLogin();
    W.usuario = { id: g.id, rol: 'huesped', huespedId: g.id, reservaId: r.id, unidadId: r.unidadId, nombre: g.nombre, idioma: g.idioma };
    ses = { huespedId: g.id, reservaId: r.id };
  } else {
    const s = W.staffPorId(ses.staffId); if (!s) return verLogin();
    W.usuario = s; ses = { staffId: s.id };
  }
  localStorage.setItem(LS_SES, JSON.stringify(ses));
  actual = { key: null, params: null };
  if (W.usuario.rol === 'huesped') shellHuesped(); else shellStaff();
  const p = primeraVista(); if (p) W.irA(p.key); else render();
  document.body.classList.toggle('modo-huesped', W.usuario.rol === 'huesped');
  povSwitcher();
}
function verLogin() {
  cerrarMenus(); W.cerrarModal(); localStorage.removeItem(LS_SES); W.usuario = null; document.body.classList.remove('modo-huesped');
  const sw = qs('#pov'); if (sw) sw.remove();
  const ec = enCasa(); const def = ec.find(x => x.g.id === 'g1') || ec[0];
  qs('#app').innerHTML = '<div class="login"><div class="login-head">' + logo(96) + '</div>' +
    '<div class="bienvenida"><div><small>Hoy</small><p>Mensajes de WhatsApp a deshora, cachos que se olvidan, platos que se repiten, turnos a mano.</p></div><div><small>Con Peuma</small><p>Una asistente que responde y reserva 24/7 en 3 idiomas, y cada persona del equipo ve solo lo suyo en el celular.</p></div><div><small>Resultado</small><p>Menos horas perdidas, más tinajas vendidas y huéspedes más contentos.</p></div></div>' +
    '<p class="login-sub">Elige un perfil para ver la plataforma con sus ojos</p>' +
    '<div class="login-grid">' + PERFILES.map(p => {
      const s = W.staffPorId(p.id) || {}, a = W.AREAS[s.area] || {};
      return '<div class="perfil" role="button" tabindex="0" data-staff="' + p.id + '"><div class="avatar-sm" style="background:' + esc(s.color || a.color) + '">' + esc(s.iniciales || iniciales(s.nombre)) + '</div><div><b>' + esc(s.nombre || p.t) + '</b><span class="rol-tag">' + esc(p.t) + '</span><small>' + esc(p.d) + '</small></div></div>';
    }).join('') +
    '<div class="perfil perfil-g" role="button" tabindex="0" data-huesped="1"><div class="avatar-sm" style="background:#2398D1">🧳</div><div><b>Huésped</b><span class="rol-tag">Portal del huésped</span><small>Su estadía en el celular: servicios, menú y pedidos.</small>' +
    '<select id="sel-g">' + ec.map(x => '<option value="' + x.g.id + '|' + x.r.id + '"' + (def && x.g.id === def.g.id ? ' selected' : '') + '>' + esc(x.g.nombre) + ' · ' + esc((W.unidadPorId(x.r.unidadId) || {}).nombre) + '</option>').join('') + '</select></div></div></div>' +
    '<p class="login-nota">Demo con datos ficticios.</p></div>';
  const go = el => {
    if (el.dataset.staff) entrar({ staffId: el.dataset.staff });
    else { const [g, r] = qs('#sel-g').value.split('|'); entrar({ huespedId: g, reservaId: r }); }
  };
  qsa('.perfil').forEach(el => { el.addEventListener('click', e => { if (e.target.tagName === 'SELECT') return; go(el); }); el.addEventListener('keydown', e => { if (e.key === 'Enter') go(el); }); });
}
function povHtml() {
  const cur = W.usuario.rol === 'huesped' ? 'g:' + W.usuario.huespedId + '|' + W.usuario.reservaId : 's:' + W.usuario.id;
  return '<select>' + '<optgroup label="Staff">' + PERFILES.map(p => { const s = W.staffPorId(p.id) || {}; return '<option value="s:' + p.id + '"' + (cur === 's:' + p.id ? ' selected' : '') + '>' + esc(p.t + ' · ' + (s.nombre || '')) + '</option>'; }).join('') + '</optgroup>' +
    '<optgroup label="Huéspedes de hoy">' + enCasa().map(x => '<option value="g:' + x.g.id + '|' + x.r.id + '"' + (cur === 'g:' + x.g.id + '|' + x.r.id ? ' selected' : '') + '>Huésped · ' + esc(x.g.nombre) + '</option>').join('') + '</optgroup></select>';
}
function povCambiar(e) {
  const v = e.target.value; W.cerrarModal();
  if (v[0] === 's') entrar({ staffId: v.slice(2) }); else { const [g, r] = v.slice(2).split('|'); entrar({ huespedId: g, reservaId: r }); }
}
function povSwitcher() {
  let sw = qs('#pov'); if (sw) sw.remove();
  sw = document.createElement('div'); sw.id = 'pov'; sw.className = 'pov';
  sw.innerHTML = '<label>Ver como</label>' + povHtml();
  document.body.appendChild(sw);
  qs('select', sw).addEventListener('change', povCambiar);
}

/* ---------- Vista: INICIO ---------- */
const kpi = (n, l, s) => '<div class="kpi"><div class="kpi-num">' + n + '</div><div class="kpi-label">' + l + '</div>' + (s ? '<div class="kpi-sub">' + s + '</div>' : '') + '</div>';
W.registrarVista('inicio', {
  titulo: 'Inicio', ico: '🏠', orden: 0, grupo: 'General',
  render() {
    const u = W.usuario, h = W.hoy(), hr = new Date().getHours(), adm = W.esAdminU(), roles = W.rolesDe(u);
    const saludo = hr < 12 ? 'Buenos días' : hr < 20 ? 'Buenas tardes' : 'Buenas noches';
    const R = lista('reservas').filter(r => r.estado !== 'cancelada');
    const llegan = R.filter(r => r.checkin === h), salen = R.filter(r => r.checkout === h && r.estado === 'en_casa');
    const occ = ocupadasHoy(), pax = paxAlojados();
    let kp = '', cols = 4, feedOk = false;
    if (adm) { feedOk = true; kp = kpi(pax, 'Pax en casa hoy', llegan.reduce((s, r) => s + r.pax, 0) + ' llegan hoy') + kpi(llegan.length, 'Llegadas hoy', 'check-in 15:30–22:00') + kpi(salen.length, 'Salidas hoy', 'check-out hasta 11:00') + kpi(Math.round(occ / 12 * 100) + '%', 'Ocupación', occ + ' de 12 unidades'); }
    else if (roles.includes('recepcion')) { feedOk = true; cols = 3; kp = kpi(llegan.length, 'Llegadas', 'hoy') + kpi(salen.length, 'Salidas', 'hoy') + kpi(pax, 'En casa', 'personas'); }
    else if (roles.includes('cocina')) { const c = W.comensales(h); kp = kpi(c.desayuno, 'Desayunos', 'hoy') + kpi(c.almuerzo, 'Almuerzos', 'hoy') + kpi(c.cena, 'Cenas', 'hoy') + kpi(Object.values(c.dietas).reduce((a, b) => a + b, 0), 'Dietas', Object.keys(c.dietas).map(k => ({ celiaco: 'celíaco', sin_lactosa: 'sin lactosa' }[k] || k)).join(', ') || 'ninguna'); }
    const ws = Object.values(widgets).filter(w => { try { return adm ? (!w.visible || w.visible(u)) : (w.key !== 'turnos' && !!perfilDe(w.key)); } catch (e) { return false; } }).sort((a, b) => adm ? a.orden - b.orden : perfilDe(a.key).orden - perfilDe(b.key).orden);
    const feed = feedOk ? lista('actividad').slice(0, adm ? 10 : 5) : [];
    const sub = adm ? W.fmtFecha(h, 'larga') + ' · ' + ((W.AREAS[u.area] || {}).label || '') : W.fmtFecha(h, 'larga');
    return '<div class="view-head"><div class="vh-txt"><h2>' + saludo + ', ' + esc(String(u.nombre).split(' ')[0]) + '</h2><p>' + esc(sub) + '</p></div></div>' +
      (kp ? '<div class="grid-' + cols + ' kpis">' + kp + '</div>' : '') +
      (!adm && !kp && ws.length ? '<h3 class="tu-dia">Tu día</h3>' : '') +
      (ws.length ? '<div class="grid-2 widgets">' + ws.map(w => '<div class="widget" data-w="' + esc(w.key) + '">' + safe(w, 'render') + '</div>').join('') + '</div>' : '') +
      (feedOk ? '<div class="card"><div class="card-head"><h3>Lo último</h3></div>' + (feed.length ? feed.map(a => '<div class="feed-i"><span>' + a.ico + '</span><div>' + esc(a.texto) + '<small class="muted"> · ' + relativo(a.cuando) + '</small></div></div>').join('') : '<div class="empty">Todavía no hay actividad.</div>') + '</div>' : '');
  },
  bind(root) {
    qsa('.widget', root).forEach(el => { const w = widgets[el.dataset.w]; if (w && w.bind) { try { w.bind(el); } catch (e) { console.error(e); } } });
  }
});
W.registrarWidget('aseo_hoy', {
  orden: 10,
  render() {
    const h = W.hoy(), us = lista('unidades'), R = lista('reservas').filter(r => r.estado !== 'cancelada');
    const llegaHoy = u => R.some(r => r.unidadId === u.id && r.checkin === h);
    const sucias = us.filter(u => u.aseo === 'sucia');
    const l = sucias.filter(llegaHoy).concat(sucias.filter(u => !llegaHoy(u))).slice(0, 5);
    return '<div class="card"><div class="card-head"><h3>🧹 Limpiar primero</h3></div>' + (l.length ? l.map(u => '<div class="feed-i"><b>' + esc(u.nombre) + '</b>' + (llegaHoy(u) ? '<span class="badge b-warn">llegan hoy</span>' : '<span class="muted">sucia</span>') + '</div>').join('') : '<div class="empty">Todo limpio 🌿</div>') +
      '<button class="btn btn-sm btn-ghost" data-ir-hab>Ver habitaciones</button></div>';
  },
  bind(el) { const b = qs('[data-ir-hab]', el); if (b) b.addEventListener('click', () => W.irA('habitaciones')); }
});
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
function safe(w, fn) { try { return w[fn](); } catch (e) { console.error(e); return '<div class="card err">⚠️ Widget no disponible</div>'; } }

/* ---------- Vista: RESERVAS ---------- */
let rvTab = 'cal';
const NDIAS = 14;
W.registrarVista('reservas', {
  titulo: 'Reservas', ico: '📅', orden: 10, grupo: 'Huéspedes', visible: () => W.puede('reservas_ver'),
  render() {
    const gestion = W.puede('reservas_gestionar');
    return '<div class="view-head"><div class="vh-txt"><h2>Reservas</h2><p>12 unidades · próximos 14 días</p></div><div class="vh-actions">' + (gestion ? '<button class="btn btn-primary" id="rv-new">+ Nueva reserva</button>' : '') + '</div></div>' +
      '<div class="tabs">' + [['cal', 'Calendario'], ['hoy', 'Llegadas y salidas de hoy'], ['lista', 'Lista']].map(t => '<button class="tab ' + (rvTab === t[0] ? 'active' : '') + '" data-tab="' + t[0] + '">' + t[1] + '</button>').join('') + '</div>' +
      (rvTab === 'cal' ? rvGantt() : rvTab === 'hoy' ? rvHoy() : rvLista());
  },
  bind(root) {
    qsa('[data-tab]', root).forEach(b => b.addEventListener('click', () => { rvTab = b.dataset.tab; render(); }));
    const n = qs('#rv-new', root); if (n) n.addEventListener('click', () => rvForm());
    qsa('[data-rid]', root).forEach(b => b.addEventListener('click', () => rvDetalle(b.dataset.rid)));
    qsa('[data-ract]', root).forEach(b => b.addEventListener('click', e => { e.stopPropagation(); rvAccion(b.dataset.ract, b.dataset.id); }));
  }
});
function rvGantt() {
  const ini = W.addDias(W.hoy(), -3), h = W.hoy();
  const days = Array.from({ length: NDIAS }, (_, i) => W.addDias(ini, i));
  let o = '<div class="card gantt-card"><div class="rv-gantt"><div class="rv-row rv-head"><div class="rv-u"></div><div class="rv-track">' + days.map(f => '<div class="rv-d ' + (f === h ? 'hoy' : '') + '"><small>' + W.nombreDia(f).slice(0, 3) + '</small><b>' + f.slice(8) + '</b></div>').join('') + '</div></div>';
  lista('unidades').forEach(u => {
    o += '<div class="rv-row"><div class="rv-u"><b>' + esc(u.nombre) + '</b><small>' + (u.tipo === 'chalet' ? 'Chalet' : 'Hab.') + ' · ' + u.cap + ' pax</small></div><div class="rv-track">' + days.map(f => '<div class="rv-c ' + (f === h ? 'hoy' : '') + '"></div>').join('');
    lista('reservas').filter(r => r.unidadId === u.id && r.estado !== 'cancelada' && r.estado !== 'finalizada' || r.unidadId === u.id && r.estado === 'finalizada').forEach(r => {
      if (r.estado === 'cancelada') return;
      let s = W.diasEntre(ini, r.checkin) + .5, e = W.diasEntre(ini, r.checkout) + .4;
      if (e <= 0 || s >= NDIAS) return; s = Math.max(0, s); e = Math.min(NDIAS, e);
      o += '<button class="rv-bar canal-' + r.canal + ' est-' + r.estado + '" data-rid="' + r.id + '" style="left:' + (s / NDIAS * 100) + '%;width:' + ((e - s) / NDIAS * 100) + '%" title="' + esc(r.nombreGrupo) + '">' + esc(r.nombreGrupo) + ' · ' + r.pax + '</button>';
    });
    o += '</div></div>';
  });
  return o + '</div></div><div class="rv-leyenda">' + ['booking', 'whatsapp', 'directo', 'agencia'].map(c => '<span><i class="canal-' + c + '"></i>' + (c === 'agencia' ? 'Expedia / agencia' : W.CANAL_LABEL[c]) + '</span>').join('') + '<span><i class="est-pendiente"></i>Pendiente de confirmar</span></div>';
}
function rvFila(r, acciones) {
  const g = W.huespedPorId(r.huespedId) || {}, u = W.unidadPorId(r.unidadId) || {};
  return '<tr><td><b>' + esc(r.nombreGrupo) + '</b><br><small class="muted">' + esc(g.pais || '') + '</small></td><td>' + esc(u.nombre) + '</td><td>' + W.fmtFecha(r.checkin) + ' → ' + W.fmtFecha(r.checkout) + '</td><td>' + r.pax + '</td><td>' + esc(W.PLAN_LABEL[r.plan] || '') + '</td><td><span class="badge ' + ESTADO_B[r.estado] + '">' + W.ESTADO_LABEL[r.estado] + '</span></td><td class="row">' + acciones + '</td></tr>';
}
function rvHoy() {
  const h = W.hoy(), R = lista('reservas'), g = W.puede('reservas_gestionar');
  const lleg = R.filter(r => r.checkin === h && r.estado !== 'cancelada'), sal = R.filter(r => r.checkout === h && r.estado === 'en_casa');
  const tabla = (arr, tipo) => arr.length ? '<table class="table"><tbody>' + arr.map(r => {
    const gu = W.huespedPorId(r.huespedId) || {}, u = W.unidadPorId(r.unidadId) || {};
    const btn = g ? (tipo === 'in' ? (r.estado === 'en_casa' ? '<span class="badge b-ok">Ya llegó</span>' : '<button class="btn btn-primary btn-sm" data-ract="in" data-id="' + r.id + '">Hacer check-in</button>') : '<button class="btn btn-primary btn-sm" data-ract="out" data-id="' + r.id + '">Hacer check-out</button>') : '';
    return '<tr><td><b>' + esc(r.nombreGrupo) + '</b><br><small class="muted">' + r.pax + ' pax · ' + esc(u.nombre) + (tipo === 'in' && r.horaLlegada ? ' · llega ~' + r.horaLlegada : '') + '</small></td><td class="row">' + btn + W.btnWA(gu.tel, 'Hola ' + String(gu.nombre || '').split(' ')[0] + ', le escribimos de Peuma Lodge. ', 'WhatsApp', 'btn-sm') + '<button class="btn btn-ghost btn-sm" data-rid="' + r.id + '">Ver</button></td></tr>';
  }).join('') + '</tbody></table>' : '<div class="empty">Nada por aquí hoy.</div>';
  return '<div class="grid-2"><div class="card"><div class="card-head"><h3>🛬 Llegadas de hoy (' + lleg.length + ')</h3></div>' + tabla(lleg, 'in') + '</div><div class="card"><div class="card-head"><h3>🛫 Salidas de hoy (' + sal.length + ')</h3></div>' + tabla(sal, 'out') + '</div></div>';
}
function rvLista() {
  const g = W.puede('reservas_gestionar');
  const R = lista('reservas').slice().sort((a, b) => a.checkin.localeCompare(b.checkin));
  return '<div class="card" style="overflow-x:auto"><table class="table"><thead><tr><th>Grupo</th><th>Unidad</th><th>Fechas</th><th>Pax</th><th>Plan</th><th>Estado</th><th></th></tr></thead><tbody>' + R.map(r => rvFila(r, '<button class="btn btn-ghost btn-sm" data-rid="' + r.id + '">Ver</button>' + (g && r.estado === 'pendiente' ? '<button class="btn btn-primary btn-sm" data-ract="conf" data-id="' + r.id + '">Confirmar</button>' : ''))).join('') + '</tbody></table></div>';
}
function rvDetalle(id) {
  const r = W.reservaPorId(id); if (!r) return;
  const g = W.huespedPorId(r.huespedId) || {}, u = W.unidadPorId(r.unidadId) || {}, gest = W.puede('reservas_gestionar'), fin = W.puede('finanzas_ver');
  const dietas = Object.keys(r.dietas || {}).map(k => '<span class="chip">' + esc(k) + ' ×' + r.dietas[k] + '</span>').join(' ') || '<span class="muted">Sin dietas especiales</span>';
  const noches = W.diasEntre(r.checkin, r.checkout);
  const acc = [];
  if (gest) {
    if (r.estado === 'pendiente') acc.push({ label: 'Confirmar reserva', clase: 'btn-primary', onClick: () => { rvAccion('conf', id); } });
    if (r.estado === 'confirmada') acc.push({ label: 'Hacer check-in', clase: 'btn-primary', onClick: () => { rvAccion('in', id); } });
    if (r.estado === 'en_casa') acc.push({ label: 'Hacer check-out', clase: 'btn-primary', onClick: () => { rvAccion('out', id); } });
    if (r.estado !== 'cancelada' && r.estado !== 'finalizada') acc.push({ label: 'Cancelar reserva', clase: 'btn-danger', onClick: () => { rvAccion('cancel', id); } });
  }
  acc.push({ label: 'Cerrar' });
  W.modal({
    titulo: esc(r.nombreGrupo) + ' <span class="badge ' + ESTADO_B[r.estado] + '">' + W.ESTADO_LABEL[r.estado] + '</span>', ancho: 580, acciones: acc,
    html: '<div class="det"><div><small>Unidad</small><b>' + esc(u.nombre) + '</b></div><div><small>Fechas</small><b>' + W.fmtFecha(r.checkin) + ' → ' + W.fmtFecha(r.checkout) + ' (' + noches + ' noches)</b></div><div><small>Huésped</small><b>' + esc(g.nombre) + '</b><br><span class="muted">' + esc(g.pais || '') + ' · ' + esc((g.idioma || '').toUpperCase()) + '</span></div><div><small>Pax</small><b>' + r.pax + '</b></div><div><small>Plan</small><b>' + esc(W.PLAN_LABEL[r.plan] || '') + '</b></div><div><small>Canal</small><b>' + esc(W.CANAL_LABEL[r.canal] || r.canal) + '</b></div>' +
      '<div><small>Total / pagado</small><b>' + (fin ? W.fmtCLP(r.total) + ' / ' + W.fmtCLP(r.pagado) : '—') + '</b>' + (fin && r.total > r.pagado ? '<br><span class="badge b-warn">Saldo ' + W.fmtCLP(r.total - r.pagado) + '</span>' : '') + '</div><div><small>Llegada estimada</small><b>' + esc(r.horaLlegada || 'Sin informar') + '</b></div></div>' +
      '<p><small class="muted">Dietas</small><br>' + dietas + '</p><p><small class="muted">Notas</small><br>' + esc(r.notas || g.notas || '—') + '</p><div class="row">' + W.btnWA(g.tel, 'Hola ' + String(g.nombre || '').split(' ')[0] + ', le escribimos de Peuma Lodge sobre su reserva del ' + W.fmtFecha(r.checkin) + '. ', 'Escribir al huésped') + '</div>'
  });
}
function rvAccion(act, id) {
  const r = W.reservaPorId(id); if (!r) return; const u = W.unidadPorId(r.unidadId) || {};
  if (act === 'conf') { r.estado = 'confirmada'; W.registrarActividad('✅', 'Reserva confirmada: ' + r.nombreGrupo + ' en ' + u.nombre); W.toast('Reserva confirmada'); }
  else if (act === 'in') { r.estado = 'en_casa'; if (u) u.aseo = 'ocupada'; W.registrarActividad('🛬', 'Check-in: ' + r.nombreGrupo + ' → ' + u.nombre); W.toast('Check-in hecho: ' + esc(u.nombre) + ' ocupada'); }
  else if (act === 'out') { r.estado = 'finalizada'; if (u) { u.aseo = 'sucia'; u.aseoPor = null; } W.registrarActividad('🛫', 'Check-out: ' + r.nombreGrupo + ' dejó ' + u.nombre); W.notificar({ para: 'limpieza', texto: u.nombre + ' quedó libre: hay que limpiarla', ico: '🧹', vista: 'habitaciones' }); W.toast('Check-out hecho · aviso enviado a limpieza'); }
  else if (act === 'cancel') { r.estado = 'cancelada'; W.registrarActividad('❌', 'Reserva cancelada: ' + r.nombreGrupo); W.toast('Reserva cancelada'); }
  W.guardar(); W.emit('db:cambio', { clave: 'reservas' }); render();
}
function rvForm() {
  const us = lista('unidades'), h = W.hoy();
  W.modal({
    titulo: 'Nueva reserva', ancho: 600,
    html: '<div class="form-grid"><label>Unidad<select id="f-u">' + us.map(u => '<option value="' + u.id + '">' + esc(u.nombre) + ' (' + (u.tipo === 'chalet' ? 'chalet' : 'hab.') + ', ' + u.cap + ' pax)</option>').join('') + '</select></label><label>Canal<select id="f-c">' + Object.keys(W.CANAL_LABEL).map(c => '<option value="' + c + '">' + W.CANAL_LABEL[c] + '</option>').join('') + '</select></label>' +
      '<label>Nombre del huésped<input id="f-n" placeholder="Ej: Camila Rojas"></label><label>Teléfono<input id="f-t" placeholder="+56 9 1234 5678"></label><label>Check-in<input type="date" id="f-i" value="' + h + '"></label><label>Check-out<input type="date" id="f-o" value="' + W.addDias(h, 2) + '"></label><label>Pax<input type="number" id="f-p" min="1" max="8" value="2"></label><label>Plan<select id="f-pl">' + Object.keys(W.PLAN_LABEL).map(p => '<option value="' + p + '">' + W.PLAN_LABEL[p] + '</option>').join('') + '</select></label></div><p class="nota-demo">💡 En la versión real: el total se calcula con la tarifa y temporada de Peuma.</p>',
    acciones: [{ label: 'Cancelar' }, {
      label: 'Crear reserva', clase: 'btn-primary', onClick: b => {
        const v = i => qs('#' + i, b).value, uid_ = v('f-u'), ci = v('f-i'), co = v('f-o'), pax = parseInt(v('f-p'), 10), nom = v('f-n').trim();
        if (!nom) { W.toast('Falta el nombre del huésped'); return false; }
        if (!ci || !co || co <= ci) { W.toast('Revisa las fechas: el check-out debe ser posterior'); return false; }
        if (!(pax > 0)) { W.toast('Indica la cantidad de pax'); return false; }
        const un = W.unidadPorId(uid_);
        if (pax > un.cap) { W.toast(un.nombre + ' admite hasta ' + un.cap + ' pax'); return false; }
        const choque = lista('reservas').find(r => r.unidadId === uid_ && r.estado !== 'cancelada' && r.estado !== 'finalizada' && ci < r.checkout && r.checkin < co);
        if (choque) { W.toast('⚠️ ' + un.nombre + ' ya está tomada esas fechas (' + choque.nombreGrupo + ')'); return false; }
        const g = { id: W.uid('g'), nombre: nom, tel: v('f-t'), pais: 'Chile', idioma: 'es', dieta: null, notas: '' };
        DB.huespedes.push(g); const pl = v('f-pl'), nn = W.diasEntre(ci, co), tot = W.calcTotal(un, nn, pax, pl);
        const r = { id: W.uid('r'), unidadId: uid_, huespedId: g.id, nombreGrupo: nom.split(' ').slice(-1)[0] ? 'Grupo ' + nom.split(' ').slice(-1)[0] : nom, pax, checkin: ci, checkout: co, canal: v('f-c'), estado: 'confirmada', plan: pl, total: tot, pagado: 0, dietas: {}, omitidas: [], extras: [], notas: '', lateCheckout: false };
        DB.reservas.push(r); W.registrarActividad('📅', 'Nueva reserva: ' + nom + ' en ' + un.nombre + ' (' + W.fmtFecha(ci) + ')'); W.guardar(); W.toast('Reserva creada'); W.emit('db:cambio', { clave: 'reservas' }); render();
      }
    }]
  });
}

/* ---------- Vista: HABITACIONES Y ASEO ---------- */
const ASEO = { ocupada: ['Ocupada', 'b-info'], sucia: ['Sucia', 'b-danger'], en_limpieza: ['En limpieza', 'b-warn'], lista: ['Lista', 'b-ok'], inspeccionada: ['Inspeccionada ✔', 'b-ok'] };
const FLUJO = ['sucia', 'en_limpieza', 'lista', 'inspeccionada'];
W.registrarVista('habitaciones', {
  titulo: 'Habitaciones y aseo', ico: '🛏️', orden: 20, grupo: 'Operación',
  visible: u => W.puede('aseo_gestionar') || u.area === 'limpieza' || u.area === 'lavanderia' || (u.roles || []).includes('limpieza'),
  render() {
    const h = W.hoy(), us = lista('unidades'), limp = lista('staff').filter(s => (s.roles || []).includes('limpieza'));
    const info = us.map(u => {
      const R = lista('reservas').filter(r => r.unidadId === u.id && r.estado !== 'cancelada');
      const dentro = R.find(r => r.estado === 'en_casa'), prox = R.filter(r => r.checkin >= h && r.estado === 'confirmada').sort((a, b) => a.checkin.localeCompare(b.checkin))[0];
      return { u, dentro, prox, prio: !!(prox && prox.checkin === h && u.aseo !== 'lista' && u.aseo !== 'inspeccionada') };
    }).sort((a, b) => (b.prio - a.prio));
    const cnt = k => us.filter(u => u.aseo === k).length;
    return '<div class="view-head"><div class="vh-txt"><h2>Habitaciones y aseo</h2><p>Estado de las 12 unidades en tiempo real</p></div></div>' +
      '<div class="row aseo-res">' + Object.keys(ASEO).map(k => '<span class="badge ' + ASEO[k][1] + '">' + ASEO[k][0] + ': ' + cnt(k) + '</span>').join('') + '</div>' +
      '<div class="grid-3">' + info.map(({ u, dentro, prox, prio }) => {
        const i = FLUJO.indexOf(u.aseo), sig = i >= 0 && i < FLUJO.length - 1 ? FLUJO[i + 1] : null;
        const who = dentro ? '👤 ' + esc(dentro.nombreGrupo) + ' (' + dentro.pax + ')' + (dentro.checkout === h ? ' · <b>sale hoy</b>' : '') : '<span class="muted">Vacía</span>';
        const next = prox ? '🛬 ' + (prox.checkin === h ? '<b>hoy' + (prox.horaLlegada ? ' ~' + prox.horaLlegada : '') + '</b>' : W.fmtFecha(prox.checkin)) + ' · ' + esc(prox.nombreGrupo) : '<span class="muted">Sin próxima llegada</span>';
        return '<div class="card hb hb-' + u.aseo + '"><div class="card-head"><h3>' + esc(u.nombre) + '</h3><span class="badge ' + ASEO[u.aseo][1] + '">' + ASEO[u.aseo][0] + '</span></div>' + (prio ? '<div class="prio">⚡ Prioridad: llegan hoy</div>' : '') +
          '<p>' + who + '</p><p>' + next + '</p><small class="muted">' + (u.tipo === 'chalet' ? 'Chalet' : 'Habitación') + ' · ' + u.cap + ' pax' + (u.notas ? ' · ' + esc(u.notas) : '') + '</small>' +
          '<div class="row" style="margin-top:10px">' + (u.aseo === 'ocupada' ? '' : (W.esAdminU() || W.puede('aseo_gestionar') ? '<select data-asig="' + u.id + '"><option value="">Asignar a…</option>' + limp.map(s => '<option value="' + s.id + '"' + (u.aseoPor === s.id ? ' selected' : '') + '>' + esc(s.nombre.split(' ')[0]) + '</option>').join('') + '</select>' : '')) +
          (sig ? '<button class="btn btn-primary btn-sm" data-adv="' + u.id + '">→ ' + ASEO[sig][0].replace(' ✔', '') + '</button>' : '') + '</div></div>';
      }).join('') + '</div>';
  },
  bind(root) {
    qsa('[data-adv]', root).forEach(b => b.addEventListener('click', () => {
      const u = W.unidadPorId(b.dataset.adv), i = FLUJO.indexOf(u.aseo); if (i < 0 || i >= FLUJO.length - 1) return;
      u.aseo = FLUJO[i + 1];
      if (u.aseo === 'en_limpieza' && !u.aseoPor && W.usuario.area === 'limpieza') u.aseoPor = W.usuario.id;
      if (u.aseo === 'lista') { W.notificar({ para: 'recepcion', texto: u.nombre + ' está lista para recibir huéspedes', ico: '✅', vista: 'habitaciones' }); W.registrarActividad('✅', u.nombre + ' quedó lista'); }
      W.guardar(); W.toast(esc(u.nombre) + ': ' + ASEO[u.aseo][0].replace(' ✔', '') + (u.aseo === 'lista' ? ' · recepción avisada' : '')); render();
    }));
    qsa('[data-asig]', root).forEach(s => s.addEventListener('change', () => {
      const u = W.unidadPorId(s.dataset.asig); u.aseoPor = s.value || null;
      if (s.value) { W.notificar({ para: s.value, texto: 'Te asignaron limpiar ' + u.nombre, ico: '🧹', vista: 'habitaciones' }); W.toast(esc(u.nombre) + ' asignada a ' + esc(W.staffPorId(s.value).nombre.split(' ')[0])); }
      W.guardar();
    }));
  }
});

/* ---------- Vista: EQUIPO ---------- */
const DIA_L = d => DIAS[d] || '—';
W.registrarVista('equipo', {
  titulo: 'Equipo', ico: '👥', orden: 10, grupo: 'Equipo', visible: () => W.puede('equipo_ver'),
  render() {
    return '<div class="view-head"><div class="vh-txt"><h2>Equipo</h2><p>' + lista('staff').length + ' personas · contacto directo por WhatsApp</p></div><div class="vh-actions"><button class="btn btn-primary" id="eq-instr">💬 Enviar instrucción por WhatsApp</button></div></div>' +
      '<div class="grid-3">' + lista('staff').map(s => {
        const a = W.AREAS[s.area] || {};
        return '<div class="card eq"><div class="row"><div class="avatar-sm" style="background:' + esc(s.color || a.color) + '">' + esc(s.iniciales) + '</div><div><b>' + esc(s.nombre) + '</b><br><small class="muted">' + esc(a.ico) + ' ' + esc(a.label) + '</small></div><span class="spacer"></span><span class="badge ' + (s.tipo === 'practicante' ? 'b-warn' : s.tipo === 'admin' ? 'b-info' : 'b-muted') + '">' + (s.tipo === 'practicante' ? 'Practicante' : s.tipo === 'admin' ? 'Admin' : 'Planta') + '</span></div>' +
          '<p style="margin:10px 0 6px">' + (s.roles || []).map(r => '<span class="chip">' + esc((W.AREAS[r] || {}).label || r) + '</span>').join(' ') + '</p><small class="muted">🕗 ' + esc(s.horario.inicio) + '–' + esc(s.horario.fin) + ' · día libre: <b>' + DIA_L(s.diaLibre) + '</b><br>📞 ' + esc(s.tel) + '</small>' +
          '<div class="row" style="margin-top:10px">' + W.btnWA(s.tel, 'Hola ' + s.nombre.split(' ')[0] + ', ', 'WhatsApp', 'btn-sm') + '<button class="btn btn-ghost btn-sm" data-instr="' + s.id + '">Instrucción</button></div></div>';
      }).join('') + '</div>';
  },
  bind(root) {
    const open = id => instruccion(id);
    qs('#eq-instr', root).addEventListener('click', () => open());
    qsa('[data-instr]', root).forEach(b => b.addEventListener('click', () => open(b.dataset.instr)));
  }
});
const PLANTILLAS_MSG = ['Preparar {unidad} para llegada 16:00', 'Encender la tinaja 1 a las 17:00', 'Encender la tinaja 2 a las 18:00', 'Reponer leña en los chalets', 'Hoy necesitamos refuerzo en cocina desde las 11:00', 'Revisar {unidad}: huésped reportó un problema', 'Cambiar sábanas y toallas en {unidad}', 'Llegan huéspedes hoy; avísame cuando esté todo listo'];
function instruccion(id) {
  const st = lista('staff'), us = lista('unidades');
  W.modal({
    titulo: 'Instrucción por WhatsApp', ancho: 520,
    html: '<div class="form-grid"><label>Para<select id="i-s">' + st.map(s => '<option value="' + s.id + '"' + (s.id === id ? ' selected' : '') + '>' + esc(s.nombre) + ' · ' + esc((W.AREAS[s.area] || {}).label) + '</option>').join('') + '</select></label><label>Unidad (opcional)<select id="i-u">' + us.map(u => '<option>' + esc(u.nombre) + '</option>').join('') + '</select></label><label style="grid-column:1/-1">Plantilla<select id="i-t">' + PLANTILLAS_MSG.map(t => '<option>' + esc(t) + '</option>').join('') + '</select></label><label style="grid-column:1/-1">Mensaje<textarea id="i-m" rows="4"></textarea></label></div><p class="nota-demo">💡 En la versión real: la instrucción queda registrada como tarea y se confirma al marcarla hecha.</p>',
    bind(b) {
      const fill = () => { const s = W.staffPorId(qs('#i-s', b).value); qs('#i-m', b).value = 'Hola ' + s.nombre.split(' ')[0] + ', ' + qs('#i-t', b).value.replace('{unidad}', qs('#i-u', b).value); };
      ['i-s', 'i-t', 'i-u'].forEach(i => qs('#' + i, b).addEventListener('change', fill)); fill();
    },
    acciones: [{ label: 'Cancelar' }, { label: '💬 Abrir en WhatsApp', clase: 'btn-wa', onClick: b => { const s = W.staffPorId(qs('#i-s', b).value); window.open(W.waLink(s.tel, qs('#i-m', b).value), '_blank'); W.registrarActividad('💬', 'Instrucción enviada a ' + s.nombre.split(' ')[0]); W.toast('Abriendo WhatsApp…'); } }]
  });
}

/* ---------- Vista: PERMISOS ---------- */
let permDetalle = false;
const FRASES_PERM = [['reservas_gestionar', 'gestiona reservas'], ['reservas_ver', 've reservas'], ['inbox_huespedes', 'atiende mensajes de huéspedes'], ['servicios_gestionar', 'inscribe servicios'], ['aseo_gestionar', 'organiza el aseo'], ['cocina', 'maneja la cocina'], ['inventario_alimentos', 've el inventario de alimentos'], ['inventario_general', 've el inventario general'], ['pedidos_proveedores', 'arma pedidos'], ['mantencion_gestionar', 'registra mantenciones'], ['mantencion_ver', 've la mantención'], ['cachos_gestionar', 'asigna cachos'], ['turnos_gestionar', 'arma turnos'], ['turnos_ver', 've turnos']];
function plantillaDe(s) {
  if (s.tipo === 'admin') return 'admin';
  const mias = Object.keys(s.permisos || {}).filter(k => s.permisos[k]).sort().join(',');
  return Object.keys(W.PLANTILLAS_PERMISOS).find(k => k !== 'admin' && (W.PLANTILLAS_PERMISOS[k].lista || []).slice().sort().join(',') === mias) || null;
}
function resumenPerm(s) {
  if (s.tipo === 'admin') return 'Puede ver y hacer todo.';
  const p = s.permisos || {}, fr = [];
  FRASES_PERM.forEach(([k, t]) => { if (p[k] && !(k === 'reservas_ver' && p.reservas_gestionar) && !(k === 'mantencion_ver' && p.mantencion_gestionar) && !(k === 'turnos_ver' && p.turnos_gestionar)) fr.push(t); });
  const l = fr.slice(0, 4).join(', ');
  return l ? l.charAt(0).toUpperCase() + l.slice(1) + '.' : 'Solo ve su horario.';
}
W.registrarVista('permisos', {
  titulo: 'Permisos', ico: '🔐', orden: 10, grupo: 'Ajustes', visible: () => W.puede('permisos_admin'),
  render() {
    const gs = []; W.PERMISOS.forEach(p => { let g = gs.find(x => x.n === p.g); if (!g) gs.push(g = { n: p.g, c: 0 }); g.c++; });
    const tarjetas = '<div class="grid-3">' + lista('staff').map(s => {
      const a = W.AREAS[s.area] || {}, adm = s.tipo === 'admin', pl = plantillaDe(s);
      return '<div class="card"><div class="row"><div class="avatar-sm" style="background:' + esc(s.color) + '">' + esc(s.iniciales) + '</div><div><b>' + esc(s.nombre) + '</b><br><small class="muted">' + esc(a.label) + (s.tipo === 'practicante' ? ' · practicante' : '') + '</small></div></div>' +
        '<p style="margin:10px 0 6px"><small class="muted">Plantilla</small><br>' + (adm ? '<span class="chip">🔒 Administración</span>' : '<select data-plant="' + s.id + '">' + (pl ? '' : '<option value="" selected>Personalizado</option>') + Object.keys(W.PLANTILLAS_PERMISOS).filter(k => k !== 'admin').map(k => '<option value="' + k + '"' + (pl === k ? ' selected' : '') + '>' + esc(W.PLANTILLAS_PERMISOS[k].label) + '</option>').join('') + '</select>') + '</p>' +
        '<small class="muted">' + esc(resumenPerm(s)) + '</small></div>';
    }).join('') + '</div>';
    const tabla = '<div class="card perm-card"><table class="table perm"><thead><tr><th rowspan="2" class="sticky-c">Persona</th>' + gs.map(g => '<th colspan="' + g.c + '" class="grp">' + esc(g.n) + '</th>').join('') + '</tr><tr>' +
      W.PERMISOS.map(p => '<th title="' + esc(p.d) + '" class="pl"><span>' + esc(p.l) + '</span></th>').join('') + '</tr></thead><tbody>' +
      lista('staff').map(s => {
        const adm = s.tipo === 'admin', a = W.AREAS[s.area] || {};
        return '<tr><td class="sticky-c"><div class="row"><div class="avatar-sm" style="background:' + esc(s.color) + '">' + esc(s.iniciales) + '</div><div><b>' + esc(s.nombre) + '</b><br><small class="muted">' + esc(a.label) + (s.tipo === 'practicante' ? ' · practicante' : '') + '</small></div></div>' + (adm ? '<small class="muted">🔒 Admin: todos los permisos</small>' : '') + '</td>' +
          W.PERMISOS.map(p => '<td class="pc"><input type="checkbox" title="' + esc(p.d) + '" data-s="' + s.id + '" data-p="' + p.k + '"' + (adm || (s.permisos || {})[p.k] ? ' checked' : '') + (adm ? ' disabled' : '') + '></td>').join('') + '</tr>';
      }).join('') + '</tbody></table></div>';
    return '<div class="view-head"><div class="vh-txt"><h2>Permisos del equipo</h2><p>Cada persona parte con una plantilla según su cargo.</p></div><div class="vh-actions"><button class="btn btn-ghost" id="perm-det">' + (permDetalle ? 'Ocultar detalle' : 'Ver detalle') + '</button></div></div>' + tarjetas +
      (permDetalle ? '<h3 style="margin:18px 0 8px">Detalle permiso por permiso</h3>' + tabla : '') +
      '<p class="nota-demo">💡 Usa "Ver como" para entrar con ese perfil y ver el efecto.</p>';
  },
  bind(root) {
    const pd = qs('#perm-det', root); if (pd) pd.addEventListener('click', () => { permDetalle = !permDetalle; render(); });
    qsa('input[data-s]', root).forEach(c => c.addEventListener('change', () => {
      const s = W.staffPorId(c.dataset.s); s.permisos = s.permisos || {}; s.permisos[c.dataset.p] = c.checked; W.guardar();
      W.toast('Cambios aplicados: entra con ese perfil para verlo');
    }));
    qsa('select[data-plant]', root).forEach(sel => sel.addEventListener('change', () => {
      if (!sel.value) return; const s = W.staffPorId(sel.dataset.plant); s.permisos = W.permisosDe(W.PLANTILLAS_PERMISOS[sel.value].lista); W.guardar();
      W.toast('Plantilla ' + esc(W.PLANTILLAS_PERMISOS[sel.value].label) + ' aplicada a ' + esc(s.nombre.split(' ')[0]) + ': entra con ese perfil para verlo'); render();
    }));
  }
});

/* ---------- arranque ---------- */
W.iniciarApp = () => {
  cargarDB();
  // Enlaces directos: ?pov=s4&vista=cocina&tab=menu  (o ?pov=g1 para huésped)
  const q = new URLSearchParams(location.search); let pov = q.get('pov');
  if (pov) {
    if (q.get('reset') === '1') { try { construirDB(); } catch (e) {} }
    if (pov.indexOf('huesped:') === 0) pov = pov.slice(8);
    if (pov[0] === 'g') { const r = lista('reservas').find(x => x.huespedId === pov && x.estado !== 'cancelada'); entrar({ huespedId: pov, reservaId: r && r.id }, true); }
    else entrar({ staffId: pov }, true);
    if (q.get('vista')) W.irA(q.get('vista'), q.get('tab') ? { tab: q.get('tab') } : null);
    return;
  }
  if (q.get('login') !== null) return verLogin();
  const ses = leerSesion();
  if (ses) entrar(ses, true); else verLogin();
};
})();
