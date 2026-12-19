/* Peuma Lodge · Portal del huésped (móvil) */
(function () {
  'use strict';
  var UI = { srv: null, dia: 0, hora: null, pax: 2, escribiendo: false, repFoto: false };
  var LODGE_TEL = '+56 9 8639 3508';
  function onE(r, ev, fn) { r['on' + ev] = fn; }
  function E(s) { return typeof esc === 'function' ? esc(s) : String(s == null ? '' : s); }
  function arr(k) { return Array.isArray(DB && DB[k]) ? DB[k] : []; }
  function esHuesped(u) { return !!u && u.rol === 'huesped'; }
  function miReserva() {
    var r = usuario && usuario.reservaId && typeof reservaPorId === 'function' ? reservaPorId(usuario.reservaId) : null;
    if (r) return r;
    var h = hoy(); return arr('reservas').find(function (x) { return x.estado === 'en_casa' || (x.checkin <= h && h < x.checkout && x.estado !== 'cancelada'); }) || arr('reservas')[0] || null;
  }
  function miHuesped() {
    var id = (usuario && usuario.huespedId) || (miReserva() || {}).huespedId;
    return id && typeof huespedPorId === 'function' ? huespedPorId(id) : null;
  }
  function unidadNom(r) { var u = r && typeof unidadPorId === 'function' ? unidadPorId(r.unidadId) : null; return u ? u.nombre : 'tu unidad'; }
  function nombre() { var g = miHuesped(); return ((g && g.nombre) || (usuario && usuario.nombre) || 'huésped').split(' ')[0]; }
  function mins(h) { var p = String(h || '0:0').split(':'); return (+p[0]) * 60 + (+p[1] || 0); }
  function planTxt(p) { var L = (typeof PLAN_LABEL !== 'undefined' && PLAN_LABEL) || (window.W && W.PLAN_LABEL) || {}; return L[p] || ({ desayuno: 'Solo desayuno', media_pension: 'Media pensión', pension_completa: 'Pensión completa' })[p] || ''; }
  function estadoTxt(e) { if (e === 'en_casa') return 'En estadía'; var L = (typeof ESTADO_LABEL !== 'undefined' && ESTADO_LABEL) || (window.W && W.ESTADO_LABEL) || {}; return L[e] || ''; }
  function ahoraMin() { var d = new Date(); return d.getHours() * 60 + d.getMinutes(); }
  function menuHoy(f) {
    try {
      var out = [], nom = function (id) { var p = arr('platos').find(function (x) { return x.id === id; }); return p ? p.nombre : null; };
      [['almuerzo', 'Almuerzo'], ['cena', 'Cena']].forEach(function (sv) {
        var m = arr('menu').find(function (x) { return x.fecha === f && x.servicio === sv[0]; }); if (!m) return;
        var a = nom(m.platoId), b = nom(m.postreId); if (!a) return;
        out.push([sv[1], a + (b ? ' · de postre ' + b.toLowerCase() : '')]);
      });
      return out;
    } catch (e) { return []; }
  }
  function head(t, sub) { return '<div class="hue-hero"><h2>' + t + '</h2>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>'; }

  /* ---------- INICIO ---------- */
  function vInicio() {
    var r = miReserva(), h = hoy(), noches = r ? diasEntre(r.checkin, r.checkout) : 0, rest = r ? Math.max(0, diasEntre(h, r.checkout)) : 0;
    var menu = menuHoy(h);
    var ins = arr('inscripciones').filter(function (i) { return r && i.reservaId === r.id && i.fecha >= h && i.estado !== 'cancelada'; }).sort(function (a, b) { return (a.fecha + a.hora) < (b.fecha + b.hora) ? -1 : 1; });
    var am = function (id) { return arr('amenidades').find(function (a) { return a.id === id; }) || { nombre: id, emoji: '✨' }; };
    var ph = '<div class="hue-wrap">' + head('Mari mari, ' + E(nombre()) + ' 🌿', 'Te damos la bienvenida a Peuma Lodge · Futaleufú') +
      (r ? '<div class="hue-card"><b>' + E(unidadNom(r)) + '</b><div class="muted">' + fmtFecha(r.checkin, 'corta') + ' → ' + fmtFecha(r.checkout, 'corta') + ' · ' + noches + ' noches · ' + (r.pax || 1) + ' personas</div><span class="hue-pill" style="background:#2398D122;color:#126a6e">' + (rest > 0 ? 'Te quedan ' + rest + ' noche' + (rest > 1 ? 's' : '') : 'Último día') + '</span><span class="hue-pill" style="background:#6C6C6C22;color:#6b4527">' + E(planTxt(r.plan)) + '</span></div>' : '<div class="empty">No encontramos tu reserva</div>') +
      '<h3 class="hue-sec">Hoy en el lodge</h3><div class="hue-card"><b>🍽️ Menú del día</b>' +
      '<div class="muted">Desayuno 08:00–10:00 · almuerzo 13:00–15:00 · cena 20:00–21:30</div>' + (menu.length ? menu.map(function (k) { return '<div class="hue-list-row"><span class="badge b-info">' + E(k[0]) + '</span><span>' + E(k[1]) + '</span></div>'; }).join('') : '<div class="muted">Hoy te sorprendemos con un menú casero de la cocina.</div>') + '</div>' +
      '<div class="hue-card"><b>🗓️ Tus inscripciones</b>' + (ins.length ? ins.map(function (i) { var a = am(i.amenidadId); return '<div class="hue-list-row"><span style="font-size:1.4rem">' + E(a.emoji || '✨') + '</span><div style="flex:1"><b>' + E(a.nombre) + '</b><div class="muted">' + (i.fecha === h ? 'Hoy' : fmtFecha(i.fecha, 'corta')) + ' · ' + E(i.hora) + ' · ' + (i.pax || 1) + ' persona' + ((i.pax || 1) > 1 ? 's' : '') + '</div></div><span class="badge ' + (i.estado === 'confirmada' ? 'b-ok' : 'b-warn') + '">' + (i.estado === 'confirmada' ? 'Confirmada' : 'Por confirmar') + '</span></div>'; }).join('') : '<div class="muted">Aún no tienes actividades. Mira la pestaña Servicios.</div>') + '</div>' +
      '<div class="hue-card"><b>🌤️ Futaleufú hoy</b><div class="muted">Mañanas frescas (6–8 °C) y tardes agradables. Lleva capa impermeable y algo abrigado para la tinaja de noche. Tip: la tinaja se disfruta mejor al atardecer ♨️</div></div>' +
      '<div class="row" style="gap:.5rem;flex-wrap:wrap"><button class="btn btn-primary" data-ir="h_chat">💬 Hablar con el concierge</button>' + (typeof btnWA === 'function' ? btnWA(LODGE_TEL, 'Hola Peuma Lodge, soy ' + nombre() + ' (' + unidadNom(r) + ')', 'WhatsApp del lodge') : '') + '</div></div>';
    return ph;
  }
  function bindIr(root) { onE(root, 'click', function (e) { var t = e.target.closest('[data-ir]'); if (t) irA(t.dataset.ir); }); }

  /* ---------- SERVICIOS ---------- */
  function panelServicio() {
    var a = arr('amenidades').find(function (x) { return x.id === UI.srv; }); if (!a) return '';
    var f = addDias(hoy(), UI.dia), sl = srvSlots(a, f).filter(function (s) { return UI.dia !== 0 || s.min > ahoraMin(); });
    var tabs = [0, 1, 2].map(function (d) { return '<button class="tab' + (UI.dia === d ? ' active' : '') + '" data-dia="' + d + '">' + (d === 0 ? 'Hoy' : d === 1 ? 'Mañana' : nombreDia(addDias(hoy(), d))) + '</button>'; }).join('');
    var chips = sl.map(function (s) { var dis = s.pasado || s.libre < UI.pax; return '<button class="hue-slot' + (UI.hora === s.hora ? ' sel' : '') + '" data-hora="' + s.hora + '"' + (dis ? ' disabled' : '') + '>' + s.hora + '</button>'; }).join('') || '<span class="muted">' + (UI.dia === 0 ? 'Ya no quedan horarios hoy. Prueba con mañana.' : 'Sin horarios') + '</span>';
    return '<div class="hue-card" style="border:2px solid #2398D1"><b>' + E(a.emoji || '') + ' ' + E(a.nombre) + '</b>' + (a.precio ? ' · ' + fmtCLP(a.precio) : '') + '<div class="tabs" style="margin:.5rem 0">' + tabs + '</div><div class="hue-slots">' + chips + '</div>' +
      '<div class="row" style="align-items:center;gap:.6rem;margin:.4rem 0"><label>Personas <input id="hPax" type="number" min="1" max="' + (a.cap || 10) + '" value="' + UI.pax + '" style="width:70px"></label></div><input id="hNota" placeholder="Nota para recepción (opcional)" style="width:100%;margin-bottom:.5rem">' +
      '<div class="row"><button class="btn btn-primary" data-solicitar>Solicitar</button><button class="btn btn-ghost" data-cerrar>Cerrar</button></div><div class="muted" style="margin-top:.4rem">Recepción confirma tu solicitud, normalmente en minutos.</div></div>';
  }
  function vServicios() {
    var ams = arr('amenidades');
    return '<div class="hue-wrap">' + head('Servicios y actividades ♨️', 'Pide tu horario y recepción lo confirma') + (UI.srv ? panelServicio() : '') +
      '<div class="hue-svc">' + ams.map(function (a) { return '<div class="hue-card"><div class="emo">' + E(a.emoji || '✨') + '</div><b>' + E(a.nombre) + '</b><div class="muted">' + (a.precio ? fmtCLP(a.precio) : 'Consultar') + ' · ' + (a.bloqueMin || 60) + ' min</div><button class="btn btn-sm btn-primary" data-srv="' + a.id + '" style="margin-top:.4rem">Reservar</button></div>'; }).join('') + '</div></div>';
  }
  function bindServicios(root) {
    onE(root, 'click', function (e) {
      var t = e.target.closest('[data-srv],[data-dia],[data-hora],[data-solicitar],[data-cerrar]'); if (!t) return;
      var px = root.querySelector('#hPax'); if (px) UI.pax = Math.max(1, +px.value || 1);
      if (t.dataset.srv) { UI.srv = t.dataset.srv; UI.hora = null; UI.dia = 0; var r0 = miReserva(); UI.pax = Math.min((r0 && r0.pax) || 2, (arr('amenidades').find(function (a) { return a.id === UI.srv; }) || {}).cap || 2); render(); }
      else if (t.hasAttribute('data-dia')) { UI.dia = +t.dataset.dia; UI.hora = null; render(); }
      else if (t.dataset.hora) { UI.hora = t.dataset.hora; render(); }
      else if (t.hasAttribute('data-cerrar')) { UI.srv = null; render(); }
      else if (t.hasAttribute('data-solicitar')) {
        var a = arr('amenidades').find(function (x) { return x.id === UI.srv; }), r = miReserva(); if (!a || !r) return;
        if (!UI.hora) { toast('Elige un horario'); return; }
        var f = addDias(hoy(), UI.dia), sl = srvSlots(a, f).find(function (s) { return s.hora === UI.hora; });
        if (!sl || (UI.dia === 0 && sl.min <= ahoraMin()) || sl.libre < UI.pax) { toast('Ese horario ya no tiene cupo'); return; }
        var nota = root.querySelector('#hNota');
        if (!srvCrearInscripcion({ amenidadId: a.id, fecha: f, hora: UI.hora, reservaId: r.id, pax: UI.pax, origen: 'huesped', estado: 'pendiente', nota: nota ? nota.value : '' })) { toast('Ese horario se cruza con otra inscripción'); render(); return; }
        notificar({ para: 'recepcion', texto: unidadNom(r) + ' solicita ' + a.nombre + ' ' + UI.hora + (UI.dia === 0 ? ' hoy' : ' ' + fmtFecha(f, 'corta')), ico: '📱', vista: 'servicios' });
        registrarActividad('📱', unidadNom(r) + ' solicitó ' + a.nombre + ' ' + UI.hora + ' desde el portal');
        toast('Solicitud enviada ✓ Recepción te confirma pronto'); UI.srv = null; UI.hora = null; render();
      }
    });
  }

  /* ---------- CHAT ---------- */
  var QUICK = [['♨️ Reservar tinaja hoy', 'Quiero reservar la tinaja hoy a las 20:00'], ['🍽️ No cenaremos hoy', 'Hoy no vamos a cenar'], ['🧺 Necesito toallas', 'Necesito toallas extra por favor'], ['🕐 Late checkout', '¿Podemos hacer late checkout?']];
  function convMia() { var r = miReserva(), g = miHuesped(); return typeof iaConvDeHuesped === 'function' ? iaConvDeHuesped(g && g.id, r && r.id) : null; }
  function bub(m) {
    var yo = m.de === 'huesped';
    var chips = (m.acciones || []).filter(function (a) { return a.ok !== false; }).map(function (a) { return '<span class="hue-done" title="Hecho en el sistema">✓ Hecho en el sistema · ' + E(a.label) + '</span>'; }).join('');
    return '<div class="ia-msg ' + (yo ? 'ia-out' : 'ia-in') + '"><div class="ia-bub" style="' + (yo ? '' : 'background:#fff;') + '">' + (m.de === 'ia' ? '<span class="ia-tag">🤖 Concierge</span>' : m.de === 'admin' ? '<span class="ia-tag ia-tag-adm">Equipo Peuma</span>' : '') + '<div class="ia-txt">' + E(m.texto).replace(/\n/g, '<br>') + '</div><div class="ia-hora">' + E(m.hora || '') + '</div></div>' + (chips ? '<div class="ia-chips">' + chips + '</div>' : '') + '</div>';
  }
  function vChat() {
    var c = convMia();
    if (c && !(c.mensajes || []).length) { var d = new Date(); c.mensajes = [{ de: 'ia', texto: 'Mari mari, ' + nombre() + ' 🌿 Soy el concierge de Peuma Lodge. Puedo inscribirte en la tinaja o el sauna, avisar a cocina, pedir toallas o ayudarte con cualquier cosa de tu estadía.', hora: ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2), ts: d.toISOString() }]; guardar(); }
    var msgs = c ? c.mensajes.map(bub).join('') : '';
    var typing = UI.escribiendo ? '<div class="ia-msg ia-in"><div class="ia-bub ia-typing"><span></span><span></span><span></span></div></div>' : '';
    return '<div class="hue-wrap"><div class="hue-chat"><div class="hue-chat-h"><div class="ia-av">🌿</div><div><b>Concierge Peuma</b><div style="font-size:.75rem;opacity:.85">' + (c && c.iaActiva ? 'Responde al instante' : 'Atiende el equipo') + '</div></div><div style="margin-left:auto">' + (typeof btnWA === 'function' ? btnWA(LODGE_TEL, 'Hola Peuma Lodge, soy ' + nombre() + ' (' + unidadNom(miReserva()) + ')', 'Hablar con una persona') : '') + '</div></div>' +
      '<div class="hue-chat-b" data-body>' + msgs + typing + '</div><div class="hue-quick">' + QUICK.map(function (q, i) { return '<button data-q="' + i + '">' + q[0] + '</button>'; }).join('') + '</div><div class="hue-comp"><input id="hMsg" placeholder="Escribe al concierge…"><button class="btn btn-primary btn-sm" data-send>Enviar</button></div></div></div>';
  }
  function enviar(texto) {
    var c = convMia(); if (!c || !texto.trim() || UI.escribiendo) return;
    UI.escribiendo = true; var pr = iaResponder(c.id, texto.trim()); render();
    Promise.all([pr, new Promise(function (r) { setTimeout(r, 900); })]).then(function (x) {
      UI.escribiendo = false;
      if (x[0] && x[0].respuesta === null) { var d = new Date(); c.mensajes.push({ de: 'admin', texto: 'Recibimos tu mensaje; una persona del equipo te responde en un momento 🌿', hora: ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2), ts: d.toISOString() }); guardar(); }
      render();
    }, function () { UI.escribiendo = false; render(); });
  }
  function bindChat(root) {
    var b = root.querySelector('[data-body]'); if (b) b.scrollTop = b.scrollHeight;
    onE(root, 'click', function (e) {
      var t = e.target.closest('[data-q],[data-send]'); if (!t) return;
      if (t.dataset.q != null && t.hasAttribute('data-q')) enviar(QUICK[+t.dataset.q][1]);
      else { var i = root.querySelector('#hMsg'); enviar(i.value); }
    });
    onE(root, 'keydown', function (e) { if (e.key === 'Enter' && e.target.id === 'hMsg') enviar(e.target.value); });
  }

  /* ---------- REPORTAR ---------- */
  var CATS = { mantencion: ['🔧 Algo no funciona (agua caliente, luz, calefacción…)', 'mantencion'], limpieza: ['🧹 Limpieza de la unidad', 'limpieza'], lavanderia: ['🧺 Toallas / sábanas', 'lavanderia'], cocina: ['🍽️ Comida / dieta', 'cocina'], otro: ['💬 Otro', 'mantencion'] };
  var PASOS = ['Recibido', 'Asignado', 'En curso', 'Resuelto'];
  function paso(c) { var e = String(c.estado || '').toLowerCase(); if (/hecho|resuelt|cerrad|complet/.test(e)) return 3; if (/curso|proceso|trabaj/.test(e)) return 2; if (c.asignadoA && c.asignadoA.length) return 1; return 0; }
  function misReportes() { var g = miHuesped(); return arr('cachos').filter(function (c) { return c.reportadoPor && g && c.reportadoPor.huespedId === g.id; }).sort(function (a, b) { return (b.fecha || '') > (a.fecha || '') ? 1 : -1; }); }
  function vReportar() {
    var l = misReportes();
    return '<div class="hue-wrap">' + head('Reportar un problema 🛠️', 'Cuéntanos y lo resolvemos') +
      '<div class="hue-card form-grid"><label>¿Qué pasa?<select id="rCat">' + Object.keys(CATS).map(function (k) { return '<option value="' + k + '">' + CATS[k][0] + '</option>'; }).join('') + '</select></label><label>Descripción<textarea id="rDesc" rows="3" placeholder="Ej: no sale agua caliente en la ducha"></textarea></label><label><input type="checkbox" id="rUrg"> Es urgente</label>' +
      '<div class="hue-foto" data-foto>' + (UI.repFoto ? '📷 Foto adjunta (demo) ✓' : '📷 Adjuntar foto (demo)') + '</div><button class="btn btn-primary" data-rep>Enviar reporte</button></div>' +
      '<h3 class="hue-sec">Mis reportes</h3>' + (l.length ? l.map(function (c) { var p = paso(c); return '<div class="hue-card"><b>' + E(c.titulo) + '</b><div class="muted">' + (c.fecha ? fmtFecha(c.fecha, 'corta') : '') + '</div><div class="hue-track">' + PASOS.map(function (s, i) { return '<span class="hue-step' + (i <= p ? ' on' : '') + '">' + s + '</span>'; }).join('→') + '</div></div>'; }).join('') : '<div class="empty">Sin reportes por ahora ✨</div>') + '</div>';
  }
  function bindReportar(root) {
    onE(root, 'click', function (e) {
      if (e.target.closest('[data-foto]')) { UI.repFoto = !UI.repFoto; var d = root.querySelector('[data-foto]'); d.textContent = UI.repFoto ? '📷 Foto adjunta (demo) ✓' : '📷 Adjuntar foto (demo)'; return; }
      if (!e.target.closest('[data-rep]')) return;
      var desc = root.querySelector('#rDesc').value.trim(); if (!desc) { toast('Cuéntanos qué pasa'); return; }
      var cat = root.querySelector('#rCat').value, urg = root.querySelector('#rUrg').checked, r = miReserva(), g = miHuesped();
      if (!Array.isArray(DB.cachos)) DB.cachos = [];
      var c = {
        id: uid('c'), titulo: desc.length > 60 ? desc.slice(0, 57) + '…' : desc, descripcion: desc + (UI.repFoto ? ' [foto adjunta]' : ''), area: CATS[cat][1], tipo: 'reporte', prioridad: urg ? 'urgente' : 'media', estado: 'pendiente',
        reportadoPor: { id: (g && g.id) || 'huesped', nombre: (g && g.nombre) || 'Huésped', huespedId: g && g.id, huesped: true }, asignadoA: [], fecha: hoy(), vence: hoy(), unidadId: r && r.unidadId, foto: UI.repFoto,
        timeline: [{ hito: 'Reportado por el huésped desde el portal', cuando: new Date().toISOString(), por: (g && g.nombre) || 'Huésped' }], comentarios: []
      };
      DB.cachos.push(c); UI.repFoto = false;
      notificar({ para: 'admin', texto: unidadNom(r) + ' reporta: ' + c.titulo, ico: urg ? '🚨' : '🛠️', vista: 'cachos' });
      notificar({ para: c.area, texto: unidadNom(r) + ': ' + c.titulo, ico: '🛠️', vista: 'cachos' });
      registrarActividad('🛠️', unidadNom(r) + ' reportó: ' + c.titulo); guardar(); toast('Reporte enviado ✓ Te avisamos cuando esté resuelto'); render();
    });
  }

  /* ---------- MI ESTADÍA ---------- */
  function vEstadia() {
    var r = miReserva(), g = miHuesped(); if (!r) return '<div class="hue-wrap"><div class="empty">Sin reserva</div></div>';
    var dietas = ['', 'vegetariano', 'vegano', 'celiaco', 'sin_lactosa'];
    return '<div class="hue-wrap">' + head('Mi estadía 🏡', E(unidadNom(r))) +
      '<div class="hue-card"><table class="hue-info"><tr><td>Fechas</td><td><b>' + fmtFecha(r.checkin, 'larga') + ' → ' + fmtFecha(r.checkout, 'larga') + '</b></td></tr><tr><td>Personas</td><td>' + (r.pax || 1) + '</td></tr><tr><td>Plan</td><td>' + E(planTxt(r.plan)) + '</td></tr><tr><td>Total</td><td>' + (r.total ? fmtCLP(r.total) + ' · pagado ' + fmtCLP(r.pagado || 0) : '—') + '</td></tr><tr><td>Reserva</td><td>' + E(estadoTxt(r.estado)) + '</td></tr></table></div>' +
      '<div class="hue-card"><b>🥗 Dieta</b><div class="row" style="gap:.5rem;margin-top:.4rem"><select id="eDieta">' + dietas.map(function (d) { return '<option value="' + d + '"' + ((g && g.dieta || '') === d ? ' selected' : '') + '>' + (d ? d.charAt(0).toUpperCase() + d.slice(1).replace('_', ' ') : 'Sin restricción') + '</option>'; }).join('') + '</select><button class="btn btn-sm btn-primary" data-dieta>Guardar</button></div><div class="muted">Cocina lo ve al instante.</div></div>' +
      '<div class="hue-card"><b>🕐 Late checkout</b><div class="muted">Check-out normal hasta las 11:00.</div>' + (r.lateCheckout || r.lateCheckoutSolicitado ? '<span class="badge b-warn">' + (r.lateCheckout ? 'Confirmado' : 'Solicitado · recepción confirma') + '</span>' : '<button class="btn btn-sm btn-primary" data-late style="margin-top:.4rem">Pedir late checkout</button>') + '</div>' +
      '<div class="hue-card"><b>ℹ️ Info útil</b><table class="hue-info"><tr><td>📶 Wifi</td><td>PeumaLodge · clave en tu unidad</td></tr><tr><td>🍳 Desayuno</td><td>08:00–10:00</td></tr><tr><td>🍽️ Almuerzo / cena</td><td>13:00–15:00 / 20:00–21:30</td></tr><tr><td>🕞 Check-in / out</td><td>15:30–22:00 / 08:00–11:00</td></tr><tr><td>📍 Cómo llegar</td><td>Sector El Azul s/n, Futaleufú · ~20 min del pueblo, ~3 km del río</td></tr><tr><td>📞 Contacto</td><td>' + LODGE_TEL + '</td></tr></table>' + (typeof btnWA === 'function' ? btnWA(LODGE_TEL, 'Hola Peuma Lodge, soy ' + nombre() + ' (' + unidadNom(r) + ')', 'Escribir al lodge') : '') + '</div></div>';
  }
  function bindEstadia(root) {
    onE(root, 'click', function (e) {
      var r = miReserva(), g = miHuesped();
      if (e.target.closest('[data-dieta]') && r) {
        var d = root.querySelector('#eDieta').value; if (g) g.dieta = d || null; r.dietas = r.dietas || {};
        Object.keys(r.dietas).forEach(function (k) { if (['vegetariano', 'vegano', 'celiaco', 'sin_lactosa'].indexOf(k) >= 0) delete r.dietas[k]; });
        if (d) r.dietas[d] = Math.max(1, r.dietas[d] || 0);
        guardar(); notificar({ para: 'cocina', texto: unidadNom(r) + ' actualizó su dieta: ' + (d || 'sin restricción'), ico: '🥗', vista: 'cocina' }); registrarActividad('🥗', unidadNom(r) + ' actualizó su dieta'); toast('Dieta guardada ✓'); render();
      } else if (e.target.closest('[data-late]') && r) {
        r.lateCheckoutSolicitado = true; guardar(); notificar({ para: 'recepcion', texto: unidadNom(r) + ' pide late checkout', ico: '🕐', vista: 'inbox' }); registrarActividad('🕐', unidadNom(r) + ' pidió late checkout'); toast('Solicitud enviada ✓'); render();
      }
    });
  }

  function reg(key, titulo, ico, orden, rf, bf) {
    registrarVista(key, { titulo: titulo, ico: ico, orden: orden, huesped: true, visible: esHuesped, render: rf, bind: function (root) { bindIr(root); if (bf) bf(root); } });
  }
  reg('h_inicio', 'Inicio', '🏠', 1, vInicio, function (root) { onE(root, 'click', function (e) { var t = e.target.closest('[data-ir]'); if (t) irA(t.dataset.ir); }); });
  reg('h_servicios', 'Servicios', '♨️', 2, vServicios, bindServicios);
  reg('h_chat', 'Concierge', '💬', 3, vChat, bindChat);
  reg('h_reportar', 'Reportar', '🛠️', 4, vReportar, bindReportar);
  reg('h_estadia', 'Mi estadía', '🏡', 5, vEstadia, bindEstadia);
})();
