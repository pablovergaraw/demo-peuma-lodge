/* Peuma Lodge · IA concierge + inbox WhatsApp huéspedes */
(function () {
  'use strict';
  var W = window;
  var UI = { sel: null, escribiendo: null, filtro: 'todas', motor: null };

  /* ---------- utilidades ---------- */
  function onE(r, ev, fn) { r['on' + ev] = fn; }
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function E(s) { return typeof esc === 'function' ? esc(s) : String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function F(f) { try { return typeof fmtFecha === 'function' ? fmtFecha(f, 'corta') : f; } catch (e) { return f; } }
  function H() { return typeof hoy === 'function' ? hoy() : new Date().toISOString().slice(0, 10); }
  function AD(f, n) { if (typeof addDias === 'function') return addDias(f, n); var d = new Date(f + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }
  function DE(a, b) { return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5); }
  function UID(p) { return typeof uid === 'function' ? uid(p) : p + Math.random().toString(36).slice(2, 9); }
  function hhmm(d) { d = d || new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function mins(h) { var p = String(h || '0:0').split(':'); return (+p[0]) * 60 + (+p[1] || 0); }
  function hstr(m) { return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + (m % 60)).slice(-2); }
  function T(i, es, en, pt) { return i === 'en' ? (en || es) : i === 'pt' ? (pt || en || es) : es; }
  function arr(k) { return Array.isArray(DB && DB[k]) ? DB[k] : []; }
  function dow(f) { return new Date(f + 'T12:00:00').getDay(); }
  function horaRel(m) {
    try {
      if (!m || !m.ts) return (m && m.hora) || '';
      var d = new Date(m.ts), n = new Date(), y = new Date(); y.setDate(n.getDate() - 1);
      if (d.toDateString() === n.toDateString()) return m.hora || '';
      if (d.toDateString() === y.toDateString()) return 'ayer';
      return ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'][d.getDay()] + ' ' + d.getDate();
    } catch (e) { return (m && m.hora) || ''; }
  }
  function ahoraMin() { var d = new Date(); return d.getHours() * 60 + d.getMinutes(); }
  function unidadNom(id) { var u = typeof unidadPorId === 'function' ? unidadPorId(id) : arr('unidades').find(function (x) { return x.id === id; }); return u ? u.nombre : ''; }
  function save() { try { guardar(); } catch (e) { } }
  function notif(para, texto, ico, vista) { try { notificar({ para: para, texto: texto, ico: ico || '🤖', vista: vista }); } catch (e) { } }
  function act(t) { try { registrarActividad('🤖', t); } catch (e) { } }

  /* ---------- semilla ---------- */
  function M(de, texto, minAtras, acciones) {
    var d = new Date(Date.now() - minAtras * 60000);
    var m = { de: de, texto: texto, hora: hhmm(d), ts: d.toISOString() };
    if (acciones) m.acciones = acciones;
    return m;
  }
  semilla('conversaciones', function () {
    var res = arr('reservas').filter(function (r) { return r.estado === 'en_casa'; });
    function gdata(i, fb) {
      var r = res[i]; var g = r && typeof huespedPorId === 'function' ? huespedPorId(r.huespedId) : null;
      return { hid: g ? g.id : null, rid: r ? r.id : null, nombre: g ? g.nombre : fb, tel: g ? g.tel : '+56 9 5550 01' + i + '0', idioma: g ? g.idioma : 'es', unidad: r ? unidadNom(r.unidadId) : 'tu unidad' };
    }
    var a = gdata(0, 'Javiera Contreras'), b = gdata(1, 'Tomás Ibarra'), c = gdata(2, 'Valentina Ossa');
    var hoyF = H(), f30 = AD(hoyF, 34);
    return [
      { id: 'cv1', huespedId: null, nombre: 'Camila Rojas', tel: '+56 9 7312 4408', idioma: 'es', origen: 'booking', etapa: 'consulta', iaActiva: true, noLeidos: 1, mensajes: [
        M('huesped', 'Hola! Vi Peuma Lodge en Booking. ¿Tienen disponibilidad este fin de semana para 2 personas? ¿Cuánto sale?', 52),
        M('ia', 'Hola Camila, mari mari 🌿 Para este fin de semana tengo habitaciones disponibles para 2 personas, con desayuno incluido. Te dejo la tarifa exacta apenas me confirmes las fechas de llegada y salida. ¿Te reservo una habitación de forma tentativa?', 51, [{ tipo: 'consulta', label: '📅 Consultó disponibilidad' }]),
        M('huesped', 'Perfecto, ¿y se puede hacer rafting desde ahí?', 6)
      ] },
      { id: 'cv2', huespedId: null, nombre: 'Mark Thompson', tel: '+1 415 555 0142', idioma: 'en', origen: 'booking', etapa: 'consulta', iaActiva: true, noLeidos: 0, mensajes: [
        M('huesped', 'Hi! We are 2 adults looking at ' + F(f30) + ' for 4 nights. Is a cabin available? Interested in rafting and fly fishing.', 180),
        M('ia', 'Hi Mark, welcome! 🌲 I can check that for you: please confirm the arrival date and I will see which chalets are free. Rafting (with our partner operator) and guided fly fishing can be booked at reception once you arrive.', 179, [{ tipo: 'consulta', label: '📅 Consultó disponibilidad' }]),
        M('huesped', 'Great, thanks. Please hold a chalet for us.', 170),
        M('ia', 'Done! I created a tentative booking and the team will confirm it shortly. ✨', 169, [{ tipo: 'reserva_tentativa', label: '📝 Reserva tentativa · Chalet · 4 noches' }])
      ] },
      { id: 'cv3', huespedId: null, nombre: 'Fernanda Lima', tel: '+55 11 98888 2210', idioma: 'pt', origen: 'booking', etapa: 'consulta', iaActiva: true, noLeidos: 2, mensajes: [
        M('huesped', 'Olá! Vi vocês no Booking. Quanto custa o chalé para 4 pessoas em janeiro?', 95),
        M('huesped', 'E o café da manhã está incluso?', 94)
      ] },
      { id: 'cv4', huespedId: null, nombre: 'Familia Soto Vergara', tel: '+56 9 6644 1821', idioma: 'es', origen: 'web', etapa: 'cotizado', iaActiva: false, noLeidos: 1, mensajes: [
        M('huesped', 'Hola, somos 5 (3 adultos y 2 niños). Queremos un chalet 4 noches en febrero con media pensión.', 1500),
        M('ia', 'Hola! Gracias por escribirnos 🌿 Te paso con una persona del equipo para armar la cotización de media pensión.', 1499, [{ tipo: 'derivar_humano', label: '👤 Derivado a recepción' }]),
        M('admin', 'Hola familia Soto! Les cotizo chalet 4 noches con media pensión. Les dejo el detalle por aquí y por correo.', 1440),
        M('huesped', 'Se pasa un poco de nuestro presupuesto, ¿hay algún descuento por 4 noches o por pago anticipado?', 200),
        M('huesped', 'Lo conversamos esta noche y les confirmamos 🙏', 190)
      ] },
      { id: 'cv5', huespedId: a.hid, reservaId: a.rid, nombre: a.nombre, tel: a.tel, idioma: a.idioma, origen: 'directo', etapa: 'en_estadia', iaActiva: true, noLeidos: 0, mensajes: [
        M('huesped', 'Hola! ¿Podemos usar la tinaja hoy en la noche, como a las 8?', 70),
        M('ia', 'Claro que sí ♨️ La Tinaja 1 queda reservada para hoy a las 20:30. Mantención la enciende con anticipación para que esté lista.', 69, [{ tipo: 'inscribir_servicio', label: '✅ Inscribió Tinaja · 20:30' }, { tipo: 'crear_cacho', label: '🔧 Cacho a Mantención · encender tinaja' }]),
        M('huesped', 'Genial, gracias!!', 66)
      ] },
      { id: 'cv6', huespedId: b.hid, reservaId: b.rid, nombre: b.nombre, tel: b.tel, idioma: b.idioma, origen: 'directo', etapa: 'en_estadia', iaActiva: true, noLeidos: 0, mensajes: [
        M('huesped', 'Buenas tardes, ¿nos pueden llevar toallas extra a la habitación?', 40),
        M('ia', 'Por supuesto 🧺 Ya avisé a Lavandería, te las llevan en unos minutos.', 39, [{ tipo: 'pedir_insumo', label: '🧺 Toallas extra → Lavandería' }])
      ] },
      { id: 'cv7', huespedId: c.hid, reservaId: c.rid, nombre: c.nombre, tel: c.tel, idioma: c.idioma, origen: 'directo', etapa: 'en_estadia', iaActiva: true, noLeidos: 0, mensajes: [
        M('huesped', 'Hola! ¿A qué hora sirven el desayuno?', 190),
        M('ia', 'Mari mari 🌿 El desayuno se sirve de 08:00 a 10:00 en el restaurante ☕ ¡Que lo disfruten!', 189, [{ tipo: 'consulta', label: '💬 Consultó horario de desayuno' }])
      ] },
      { id: 'cv8', huespedId: null, nombre: 'Rodrigo y Pía', tel: '+56 9 8123 7745', idioma: 'es', origen: 'instagram', etapa: 'post_estadia', iaActiva: true, noLeidos: 0, mensajes: [
        M('huesped', 'Muchas gracias por todo! La comida, las tinajas, el trato… increíble 🥹 Volvemos seguro.', 2900),
        M('admin', 'Gracias a ustedes por elegirnos! Si pueden dejarnos una reseña en Booking nos ayuda un montón 🌿', 2880),
        M('huesped', 'Listo, ya la dejamos ⭐', 2870)
      ] }
    ];
  });

  /* ---------- helpers de datos ---------- */
  function convPorId(id) { return arr('conversaciones').find(function (c) { return c.id === id; }); }
  function amenidades() { return arr('amenidades'); }
  function amenPorId(id) { return amenidades().find(function (a) { return a.id === id; }); }
  function amenPor(re) { return amenidades().filter(function (a) { return re.test(norm(a.id + ' ' + a.nombre)); }); }

  /* ---------- disponibilidad por intervalos [hora, hora+bloque) ---------- */
  function blk(a) { return +a.bloqueMin || 60; }
  W.srvExclusivo = function (a) {
    if (a.exclusivo != null) return !!a.exclusivo;
    return /tinaja|sauna|quincho|masaje/.test(norm(a.id + ' ' + a.nombre)) || (+a.cap || 1) <= 1;
  };
  W.srvDisp = function (a, fecha, startMin, ignorarId) {
    var bl = blk(a), cap = +a.cap || 1, fin = startMin + bl;
    var ov = arr('inscripciones').filter(function (i) {
      if (i.amenidadId !== a.id || i.fecha !== fecha || i.estado === 'cancelada' || i.id === ignorarId) return false;
      var s = mins(i.hora); return s < fin && startMin < s + bl;
    });
    var exc = W.srvExclusivo(a), usado = 0;
    if (exc) usado = ov.length ? cap : 0;
    else {
      var pts = [startMin]; ov.forEach(function (i) { var s = mins(i.hora); if (s > startMin && s < fin) pts.push(s); });
      pts.forEach(function (p) { var u = ov.reduce(function (t, i) { var s = mins(i.hora); return t + (s <= p && p < s + bl ? (+i.pax || 1) : 0); }, 0); if (u > usado) usado = u; });
    }
    return { min: startMin, usado: usado, libre: Math.max(0, cap - usado), inscs: ov, exclusivo: exc };
  };
  W.srvSlots = function (a, fecha) {
    var out = [], bl = blk(a), d = mins(a.desde || '10:00'), h = mins(a.hasta || '22:00');
    for (var m = d; m + bl <= h; m += bl) {
      var dp = W.srvDisp(a, fecha, m);
      out.push({ hora: hstr(m), min: m, usado: dp.usado, libre: dp.libre, inscs: dp.inscs, exclusivo: dp.exclusivo, pasado: fecha === H() && m < ahoraMin() - 30 });
    }
    return out;
  };
  function adjObj(a, hr) {
    if (!hr) return null;
    var obj = hr.min, ini = mins(a.desde || '10:00'), fin = mins(a.hasta || '22:00');
    if (!hr.ampm && !hr.vago && obj < 720 && (obj < ini || obj >= fin) && obj + 720 >= ini && obj + 720 < fin) obj += 720;
    return obj;
  }
  /* bloque válido más cercano a la hora pedida (la grilla de Servicios parte en desde + n*bloque) */
  function snapBloque(a, fecha, obj) {
    var bl = blk(a), ini = mins(a.desde || '10:00'), fin = mins(a.hasta || '22:00');
    if (obj < ini || obj + bl > fin || obj == null) return obj;
    if ((obj - ini) % bl === 0) return obj;
    var k = Math.round((obj - ini) / bl), m = ini + k * bl;
    if (m + bl > fin) m -= bl;
    return m;
  }
  W.srvSnap = snapBloque;
  function evaluar(a, fecha, obj, px) {
    var bl = blk(a), ini = mins(a.desde || '10:00'), fin = mins(a.hasta || '22:00'), cap = +a.cap || 1;
    if (fecha === H() && obj < ahoraMin() - 30) return { estado: 'pasado', ini: ini, fin: fin, ultimo: fin - bl };
    if (obj < ini) return { estado: 'antes', ini: ini, fin: fin, ultimo: fin - bl };
    if (obj + bl > fin) return { estado: 'cierre', ini: ini, fin: fin, ultimo: fin - bl };
    var d = W.srvDisp(a, fecha, obj);
    if (d.libre < Math.min(px || 1, cap)) return { estado: 'ocupado', libre: d.libre, exclusivo: d.exclusivo, ini: ini, fin: fin, ultimo: fin - bl };
    return { estado: 'ok', ini: ini, fin: fin, ultimo: fin - bl };
  }
  W.srvEvaluar = evaluar;
  function propias(r, a, fecha) {
    if (!r) return [];
    return arr('inscripciones').filter(function (i) { return i.amenidadId === a.id && i.fecha === fecha && i.reservaId === r.id && i.estado !== 'cancelada'; }).sort(function (x, y) { return mins(x.hora) - mins(y.hora); });
  }
  function artDe(a, i) {
    if (i !== 'es') return '';
    var n = norm(a.nombre);
    return /^(tinaja|cabalgata|pesca)/.test(n) ? 'La ' : /^(sauna|quincho|kayak|trekking|lunch|rafting|hot ?tub)/.test(n) ? 'El ' : /^masajes/.test(n) ? 'Los ' : /^bicicletas/.test(n) ? 'Las ' : '';
  }
  function ofertasCerca(a0, sibs, fecha, obj, px) {
    function cand(a) {
      var bl = blk(a), ini = mins(a.desde || '10:00'), fin = mins(a.hasta || '22:00'), l = [];
      for (var m = ini; m + bl <= fin; m += (bl || 30)) {
        if (fecha === H() && m < ahoraMin()) continue;
        if (m === obj && a.id === a0.id) continue;
        if (W.srvDisp(a, fecha, m).libre >= Math.min(px || 1, +a.cap || 1)) l.push({ a: a, min: m, dist: Math.abs(m - obj) });
      }
      return l;
    }
    var own = cand(a0), picks = [];
    var desp = own.filter(function (c) { return c.min >= obj; }).sort(function (x, y) { return x.dist - y.dist; })[0];
    var antes = own.filter(function (c) { return c.min < obj; }).sort(function (x, y) { return x.dist - y.dist; })[0];
    if (desp) picks.push(desp); if (antes) picks.push(antes);
    var sl = []; (sibs || []).forEach(function (s) { sl = sl.concat(cand(s)); });
    sl.sort(function (x, y) { return x.dist - y.dist || x.min - y.min; });
    if (sl[0]) picks.push(sl[0]);
    picks.sort(function (x, y) { return x.dist - y.dist; });
    return picks.slice(0, 3).map(function (c) { return { amenidadId: c.a.id, fecha: fecha, hora: hstr(c.min), pax: Math.min(px || 1, +c.a.cap || 1) }; });
  }
  var DS = { es: ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'], en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], pt: ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'] };
  var MS = { es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'], en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], pt: ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'] };
  function FL(f, i) {
    var d = new Date(f + 'T12:00:00'), dw = (DS[i] || DS.es)[d.getDay()], m = (MS[i] || MS.es)[d.getMonth()];
    return i === 'en' ? dw + ' ' + m + ' ' + d.getDate() : dw + ' ' + d.getDate() + ' ' + m;
  }
  W.iaFechaL = FL;
  function armarNoDisp(conv, i, a0, sibs, fecha, obj, px, ev, r) {
    var h = H(), hora = hstr(obj), art = artDe(a0, i), fd = fecha === h ? '' : ' (' + FL(fecha, i) + ')', head;
    if (ev.estado === 'pasado') head = T(i, 'Esa hora (' + hora + ') ya pasó 😅', 'That time (' + hora + ') has already passed 😅', 'Esse horário (' + hora + ') já passou 😅');
    else if (ev.estado === 'antes') head = T(i, art + a0.nombre + ' abre a las ' + hstr(ev.ini) + ', no alcanza a las ' + hora + ' 😕', a0.nombre + ' opens at ' + hstr(ev.ini) + ', so ' + hora + ' is too early 😕', a0.nombre + ' abre às ' + hstr(ev.ini) + ', então ' + hora + ' é cedo demais 😕');
    else if (ev.estado === 'cierre') head = T(i, art + a0.nombre + ' atiende hasta las ' + hstr(ev.fin) + ' y cada turno dura ' + blk(a0) + ' min: el último turno parte a las ' + hstr(ev.ultimo) + ' 😕', a0.nombre + ' closes at ' + hstr(ev.fin) + ' and each slot is ' + blk(a0) + ' min: the last slot starts at ' + hstr(ev.ultimo) + ' 😕', a0.nombre + ' fecha às ' + hstr(ev.fin) + ' e cada turno dura ' + blk(a0) + ' min: o último começa às ' + hstr(ev.ultimo) + ' 😕');
    else if (ev.libre > 0) head = T(i, art + a0.nombre + ' solo tiene ' + ev.libre + ' lugar' + (ev.libre > 1 ? 'es' : '') + ' a las ' + hora + ' 😕', a0.nombre + ' only has ' + ev.libre + ' spot(s) at ' + hora + ' 😕', a0.nombre + ' só tem ' + ev.libre + ' vaga(s) às ' + hora + ' 😕');
    else head = T(i, art + a0.nombre + (/^(Los|Las)/.test(art) ? ' están tomad' : ' está tomad') + (/^(La|Las)/.test(art) ? 'a' : 'o') + (/^(Los|Las)/.test(art) ? 's' : '') + ' a las ' + hora + ' 😕', a0.nombre + ' is taken at ' + hora + ' 😕', a0.nombre + ' está ocupado às ' + hora + ' 😕');
    var of = ofertasCerca(a0, sibs, fecha, obj, px), nm = function (o) { var a = amenPorId(o.amenidadId); return a.nombre + ' ' + T(i, 'a las', 'at', 'às') + ' ' + o.hora; };
    if (!of.length) return { resp: head + fd + ' ' + T(i, 'Ese día no me quedan horarios libres. ¿Probamos otro día?', 'No free slots left that day. Shall we try another day?', 'Não restam horários nesse dia. Tentamos outro dia?'), oferta: null };
    var lista = of.map(nm), orW = T(i, ' o ', ' or ', ' ou '), lt = lista.length > 1 ? lista.slice(0, -1).join(', ') + orW + lista[lista.length - 1] : lista[0];
    var notas = of.map(function (o) { var a = amenPorId(o.amenidadId), pr = a.id !== a0.id ? propias(r, a, fecha) : []; return pr.length ? T(i, ' (ojo: ya tienen ' + a.nombre + ' a las ' + pr[0].hora + ')', ' (note: you already have ' + a.nombre + ' at ' + pr[0].hora + ')', ' (atenção: já têm ' + a.nombre + ' às ' + pr[0].hora + ')') : ''; }).join('');
    return { resp: head + fd + ' ' + T(i, 'Puedo ofrecerte: ', 'I can offer you: ', 'Posso oferecer: ') + lt + '.' + notas + ' ' + (of.length > 1 ? T(i, '¿Cuál prefieres?', 'Which one do you prefer?', 'Qual prefere?') : T(i, '¿Te sirve?', 'Does that work?', 'Serve?')), oferta: { opciones: of, ts: Date.now() } };
  }

  function reservaDeConv(conv) {
    if (!conv) return null;
    var r = conv.reservaId && typeof reservaPorId === 'function' ? reservaPorId(conv.reservaId) : null;
    if (r && r.estado !== 'cancelada' && (!conv.huespedId || enCasa(r))) return r;
    if (conv.huespedId) {
      var ls = arr('reservas').filter(function (x) { return x.huespedId === conv.huespedId && x.estado !== 'cancelada'; });
      var h = H();
      return ls.find(function (x) { return x.checkin <= h && h < x.checkout; }) || ls.sort(function (a, b) { return b.checkin < a.checkin ? -1 : 1; })[0] || null;
    }
    return null;
  }
  function enCasa(r) { var h = H(); return !!r && r.checkin <= h && h < r.checkout; }

  function unidadesLibres(ci, co, tipo, pax) {
    var ocup = arr('reservas').filter(function (r) { return r.estado !== 'cancelada' && r.estado !== 'finalizada' && r.checkin < co && r.checkout > ci; }).map(function (r) { return r.unidadId; });
    return arr('unidades').filter(function (u) { return ocup.indexOf(u.id) < 0 && (!tipo || u.tipo === tipo) && (!pax || (u.cap || 2) >= pax); });
  }
  function precioRef(tipo) {
    try { var t = DB.lodge && (DB.lodge.tarifas || DB.lodge.precios); if (t && t[tipo]) return +t[tipo]; } catch (e) { }
    var l = arr('reservas').filter(function (r) { var u = arr('unidades').find(function (x) { return x.id === r.unidadId; }); return u && u.tipo === tipo && r.total && r.checkout > r.checkin; });
    if (!l.length) return null;
    var s = l.reduce(function (a, r) { return a + r.total / DE(r.checkin, r.checkout); }, 0) / l.length;
    return Math.round(s / 1000) * 1000;
  }
  function clp(n) { return typeof fmtCLP === 'function' ? fmtCLP(n) : '$' + Math.round(n).toLocaleString('es-CL'); }

  function menuDe(fecha) {
    try {
      var m = DB.menu, e = null;
      if (Array.isArray(m)) e = m.find(function (x) { return x.fecha === fecha; });
      else if (m && typeof m === 'object') e = m[fecha];
      if (!e) return null;
      var pl = arr('platos');
      var nombre = function (v) { if (!v) return null; if (typeof v === 'string') { var p = pl.find(function (x) { return x.id === v; }); return p ? p.nombre : v; } return v.nombre || null; };
      var out = {};
      ['desayuno', 'almuerzo', 'cena'].forEach(function (s) {
        var v = e[s]; if (!v) return;
        out[s] = (Array.isArray(v) ? v : [v]).map(nombre).filter(Boolean);
      });
      return Object.keys(out).length ? out : null;
    } catch (e) { return null; }
  }
  W.iaMenuDe = menuDe;

  function contexto(conv) {
    var h = H(), m = AD(h, 1), r = reservaDeConv(conv);
    var ctx = {
      hoy: h, horaActual: hhmm(), lodge: 'Peuma Lodge, Futaleufú', checkin: '15:30-22:00', checkout: '08:00-11:00',
      llegada: 'Pueblo de Futaleufú a ~20 min en auto, sector El Azul',
      huesped: { nombre: conv.nombre, idioma: conv.idioma, etapa: conv.etapa },
      reserva: r ? { unidad: unidadNom(r.unidadId), checkin: r.checkin, checkout: r.checkout, pax: r.pax, plan: r.plan, enCasa: enCasa(r) } : null,
      tarifaNocheReferencial: { chalet: precioRef('chalet'), habitacion: precioRef('habitacion') },
      amenidades: [], menuHoy: menuDe(h),
      personalDeTurno: { mantencion: primerNombre(personaTurno('mantencion')), lavanderia: primerNombre(personaTurno('lavanderia')), cocina: primerNombre(personaTurno('cocina')) },
      serviciosYaReservados: r ? arr('inscripciones').filter(function (x) { return x.reservaId === r.id && x.estado !== 'cancelada' && x.fecha >= h; }).map(function (x) { return x.amenidadId + ' ' + x.fecha + ' ' + x.hora; }) : [],
      ofertasYaHechas: conv.ofertasVenta || [],
      planIncluye: r ? (r.plan === 'pension_completa' ? 'desayuno, almuerzo y cena' : r.plan === 'media_pension' ? 'desayuno y cena' : 'solo desayuno') : null
    };
    var fin = AD(h, (5 - dow(h) + 7) % 7 || 7);
    ctx.libresFinDeSemana = { checkin: fin, checkout: AD(fin, 2), chalets: unidadesLibres(fin, AD(fin, 2), 'chalet').length, habitaciones: unidadesLibres(fin, AD(fin, 2), 'habitacion').length };
    amenidades().forEach(function (a) {
      var o = { id: a.id, nombre: a.nombre, precio: a.precio, bloqueMin: a.bloqueMin, cap: a.cap, libres: {} };
      [h, m].forEach(function (f) { o.libres[f] = W.srvSlots(a, f).filter(function (s) { return s.libre > 0 && !s.pasado; }).map(function (s) { return s.hora + '(' + s.libre + ')'; }); });
      ctx.amenidades.push(o);
    });
    return ctx;
  }

  /* ---------- parseo ---------- */
  var MESES = { enero: 1, ene: 1, january: 1, jan: 1, janeiro: 1, febrero: 2, feb: 2, february: 2, fevereiro: 2, fev: 2, marzo: 3, mar: 3, march: 3, marco: 3, abril: 4, abr: 4, april: 4, apr: 4, mayo: 5, may: 5, maio: 5, junio: 6, jun: 6, june: 6, junho: 6, julio: 7, jul: 7, july: 7, julho: 7, agosto: 8, ago: 8, august: 8, aug: 8, septiembre: 9, sep: 9, sept: 9, september: 9, setembro: 9, octubre: 10, oct: 10, october: 10, outubro: 10, noviembre: 11, nov: 11, november: 11, novembro: 11, diciembre: 12, dic: 12, december: 12, dec: 12, dezembro: 12, dez: 12 };
  var MRE = '(enero|ene|january|jan|janeiro|febrero|feb|february|fevereiro|fev|marzo|march|marco|abril|abr|april|apr|mayo|may|maio|junio|june|junho|julio|july|julho|agosto|ago|august|aug|septiembre|sept|sep|september|setembro|octubre|oct|october|outubro|noviembre|nov|november|novembro|diciembre|dic|december|dec|dezembro|dez)';
  var DIAS = { domingo: 0, sunday: 0, lunes: 1, monday: 1, martes: 2, tuesday: 2, miercoles: 3, wednesday: 3, jueves: 4, thursday: 4, viernes: 5, friday: 5, sexta: 5, sabado: 6, saturday: 6, sabado_: 6 };
  function pad(n) { return ('0' + n).slice(-2); }
  function mkFecha(d, mes) {
    var h = H(), y = +h.slice(0, 4), f = y + '-' + pad(mes) + '-' + pad(d);
    if (f < h) f = (y + 1) + '-' + pad(mes) + '-' + pad(d);
    return f;
  }
  function parseNoches(t) { var m = t.match(/(\d+)\s*(noches|noche|nights|night|noites|noite)/); return m ? +m[1] : null; }
  function parseFechas(txt) {
    var t = norm(txt), h = H(), m, noches = parseNoches(t), ci = null, co = null, sup = false;
    m = t.match(new RegExp('(\\d{1,2})\\s*(?:de\\s+|of\\s+)?' + MRE + '?\\s*(?:al|a|-|to|ate|until|hasta)\\s*(?:el\\s+)?(\\d{1,2})\\s*(?:de\\s+|of\\s+)?' + MRE));
    if (m && (m[2] || m[4])) { var mes1 = MESES[m[2] || m[4]], mes2 = MESES[m[4] || m[2]]; ci = mkFecha(+m[1], mes1); co = mkFecha(+m[3], mes2); if (co <= ci) co = mkFecha(+m[3], mes2 + 1 > 12 ? 1 : mes2 + 1); }
    if (!ci) { var all = []; var re = new RegExp('(\\d{1,2})\\s*(?:de\\s+|of\\s+)?' + MRE, 'g'); while ((m = re.exec(t))) all.push(mkFecha(+m[1], MESES[m[2]])); if (!all.length) { var re2 = new RegExp(MRE + '\\s+(\\d{1,2})', 'g'); while ((m = re2.exec(t))) all.push(mkFecha(+m[2], MESES[m[1]])); } if (all.length) { ci = all[0]; co = all[1] || null; } }
    if (!ci) { m = t.match(/(\d{1,2})\/(\d{1,2})(?:\s*(?:al|a|-|to)\s*(\d{1,2})\/(\d{1,2}))?/); if (m && +m[2] <= 12) { ci = mkFecha(+m[1], +m[2]); if (m[3]) co = mkFecha(+m[3], +m[4]); } }
    if (!ci && /fin de semana|finde|weekend|fim de semana|fds/.test(t)) { var df = (5 - dow(h) + 7) % 7; if (/proximo|next|que viene|proxim/.test(t) && df < 3) df += 7; ci = AD(h, df); co = AD(ci, /largo|long|prolongado/.test(t) ? 3 : 2); sup = true; }
    if (!ci) { for (var k in DIAS) { if (new RegExp('\\b' + k.replace('_', '') + '\\b').test(t)) { ci = AD(h, (DIAS[k] - dow(h) + 7) % 7 || 7); break; } } }
    if (!ci && /manana|tomorrow|amanha/.test(t) && !/por la manana|en la manana|de la manana|morning|de manha/.test(t)) ci = AD(h, 1);
    if (!ci && /\b(hoy|today|hoje|esta noche|tonight)\b/.test(t)) ci = h;
    if (!ci) return null;
    if (!co) { co = AD(ci, noches || 2); if (!noches) sup = true; }
    if (co <= ci) co = AD(ci, 1);
    return { ci: ci, co: co, noches: DE(ci, co), supuesto: sup };
  }
  function parsePax(t) {
    t = norm(t);
    var m = t.match(/(\d+)\s*(personas|persona|pax|adultos|adults|people|persons|guests|pessoas|ninos|kids|children)/) || t.match(/\b(?:somos|para|for|we are|we're|sao)\s+(\d+)\b/);
    if (m) return +m[1];
    if (/\b(los dos|nosotros dos|pareja|couple|casal)\b/.test(t)) return 2;
    return null;
  }
  function parseHora(txt) {
    var t = norm(txt), m;
    if ((m = t.match(/\b(\d{1,2})[:h](\d{2})\b/))) { var hh = +m[1]; if (/pm/.test(t.slice(m.index, m.index + 10)) && hh < 12) hh += 12; return { min: hh * 60 + (+m[2]), exp: true }; }
    if ((m = t.match(/\b(\d{1,2})\s*(am|pm)\b/))) { var h2 = +m[1]; if (m[2] === 'pm' && h2 < 12) h2 += 12; if (m[2] === 'am' && h2 === 12) h2 = 0; return { min: h2 * 60, exp: true, ampm: true }; }
    if ((m = t.match(/\b(?:a las|a la|at|as|around|como a las|tipo)\s*(\d{1,2})\b/)) || (m = t.match(/\b(\d{1,2})\s*(hrs|horas|hs|h)\b/))) return { min: (+m[1]) * 60, exp: true };
    if (/esta noche|tonight|esta noite|hoje a noite|por la noche|at night/.test(t)) return { min: 20 * 60, exp: false, vago: true };
    if (/tarde|afternoon/.test(t)) return { min: 17 * 60, exp: false, vago: true };
    if (/(en la |por la |de la )manana|morning|de manha/.test(t)) return { min: 10 * 60, exp: false, vago: true };
    return null;
  }
  function parseFechaServicio(t) {
    t = norm(t); var h = H();
    if (/pasado manana|day after tomorrow|depois de amanha/.test(t)) return AD(h, 2);
    if (/manana|tomorrow|amanha/.test(t) && !/(en la |por la |de la )manana|morning/.test(t)) return AD(h, 1);
    for (var k in DIAS) { if (new RegExp('\\b' + k.replace('_', '') + '\\b').test(t)) return AD(h, (DIAS[k] - dow(h) + 7) % 7 || 7); }
    return h;
  }
  function detectIdioma(t, actual) {
    t = norm(t);
    var en = (t.match(/\b(the|we|is|are|hello|hi|please|thanks|thank|would|can|available|price|how|what|tonight|towels|hot water|do you|our|and|for)\b/g) || []).length;
    var pt = (t.match(/\b(ola|voce|voces|quanto|custa|obrigado|obrigada|nao|tem|quero|gostaria|pessoas|chale|uma|preco|cafe|incluso|banheira|toalhas)\b/g) || []).length;
    var es = (t.match(/\b(hola|quiero|puedo|necesito|tienen|cuanto|gracias|por favor|nos|somos|que|una|noche|reservar|buenas)\b/g) || []).length;
    if (en >= 2 && en > es && en >= pt) return 'en';
    if (pt >= 2 && pt > es && pt > en) return 'pt';
    if (es >= 1 && es >= en && es >= pt) return 'es';
    return actual || 'es';
  }

  /* ---------- crear inscripción + cacho prep (compartido con servicios.js) ---------- */
  W.srvCachoDeInscripcion = function (iid) { return arr('cachos').find(function (c) { return c.inscripcionId === iid; }); };
  W.srvCrearCachoPrep = function (i, a, r) {
    if (!a || !a.prep) return null;
    if (!Array.isArray(DB.cachos)) DB.cachos = [];
    if (W.srvCachoDeInscripcion(i.id)) return null;
    var u = r ? unidadNom(r.unidadId) : '', verbo = String(a.prep.texto || 'Preparar').split(' ')[0];
    var hp = hstr(Math.max(0, mins(i.hora) - (+a.prep.minutosAntes || 0)));
    var pol = (i.origen === 'ia' ? 'Asistente WhatsApp' : i.origen === 'huesped' ? 'Huésped' : 'Recepción');
    var c = {
      id: UID('c'), titulo: verbo + ' ' + a.nombre + ' para ' + i.hora + (u ? ' (' + u + ')' : ''), descripcion: (a.prep.texto || '') + ' · listo a las ' + i.hora + ' · encender ~' + hp,
      area: a.prep.area || 'mantencion', tipo: 'tarea', prioridad: 'alta', estado: 'pendiente',
      reportadoPor: { id: i.origen === 'ia' ? 'ia' : 'recepcion', nombre: pol }, asignadoA: [], fecha: H(), vence: i.fecha, horaPrep: hp, inscripcionId: i.id,
      timeline: [{ hito: 'Creado por ' + pol + ' (inscripción ' + a.nombre + ')', cuando: new Date().toISOString(), por: pol }], comentarios: []
    };
    DB.cachos.push(c);
    notif(c.area, c.titulo, '♨️', 'cachos');
    return c;
  };
  W.srvCrearInscripcion = function (o) {
    var a = amenPorId(o.amenidadId); if (!a) return null;
    if (!Array.isArray(DB.inscripciones)) DB.inscripciones = [];
    var r = o.reservaId && typeof reservaPorId === 'function' ? reservaPorId(o.reservaId) : null;
    if (!o.forzar) { var dp = W.srvDisp(a, o.fecha, mins(o.hora)); if (dp.libre < Math.min(+o.pax || 1, +a.cap || 1)) return null; }
    var i = { id: UID('i'), amenidadId: a.id, fecha: o.fecha, hora: o.hora, reservaId: o.reservaId || null, pax: +o.pax || 1, estado: o.estado || 'confirmada', origen: o.origen || 'recepcion', nota: o.nota || '' };
    DB.inscripciones.push(i);
    if (a.prep && i.estado === 'confirmada') W.srvCrearCachoPrep(i, a, r);
    save(); try { emit('db:cambio', { clave: 'inscripciones' }); } catch (e) { }
    return i;
  };

  /* ---------- acciones IA ---------- */
  var AREA_OK = ['mantencion', 'limpieza', 'lavanderia', 'cocina', 'recepcion'];
  function personaTurno(area) {
    try {
      var all = arr('staff').filter(function (s) { return s.tipo !== 'admin'; });
      var st = all.filter(function (s) { return s.area === area; });
      if (!st.length) st = all.filter(function (s) { return (s.roles || []).indexOf(area) >= 0; });
      var now = ahoraMin();
      var on = st.filter(function (s) { return s.horario && mins(s.horario.inicio) <= now && now < mins(s.horario.fin); });
      return on[0] || st[0] || null;
    } catch (e) { return null; }
  }
  W.iaPersonaTurno = personaTurno;
  function primerNombre(p) { return p ? String(p.nombre || '').split(' ')[0] : ''; }
  function nuevoCacho(conv, o) {
    if (!Array.isArray(DB.cachos)) DB.cachos = [];
    var r = reservaDeConv(conv), u = r ? unidadNom(r.unidadId) : '';
    var area0 = AREA_OK.indexOf(o.area) >= 0 ? o.area : 'mantencion', pers = personaTurno(area0);
    var c = {
      id: UID('c'), titulo: o.titulo + (u && o.titulo.indexOf(u) < 0 ? ' (' + u + ')' : ''), descripcion: o.descripcion || ('Reportado por WhatsApp por ' + conv.nombre), area: AREA_OK.indexOf(o.area) >= 0 ? o.area : 'mantencion', tipo: o.tipo || 'reporte',
      prioridad: o.prioridad || 'media', estado: pers ? 'asignado' : 'pendiente', reportadoPor: { id: 'ia', nombre: 'Asistente WhatsApp' }, asignadoA: pers ? [pers.id] : [], fecha: H(), vence: o.vence || H(), unidadId: r ? r.unidadId : null,
      timeline: [{ hito: 'Reportado por ' + conv.nombre + ' vía WhatsApp (Asistente WhatsApp)', cuando: new Date().toISOString(), por: 'Asistente WhatsApp' }], comentarios: []
    };
    if (pers) c.timeline.push({ hito: 'Asignado a ' + pers.nombre + ' (automático)', cuando: new Date().toISOString(), por: 'Asistente WhatsApp' });
    DB.cachos.push(c); notif(c.area, c.titulo, o.prioridad === 'urgente' ? '🚨' : '🔧', 'cachos');
    if (pers) notif(pers.id, (o.prioridad === 'urgente' ? 'URGENTE: ' : 'Te asignaron: ') + c.titulo, o.prioridad === 'urgente' ? '🚨' : '🔧', 'cachos');
    return c;
  }

  W.aplicarAccionIA = function (acc, conv) {
    var res = { tipo: acc && acc.tipo, ok: true, label: '' };
    try {
      var r = reservaDeConv(conv), t = acc.tipo, h = H();
      if (t === 'inscribir_servicio') {
        var a = amenPorId(acc.amenidadId);
        if (!a) { res.ok = false; res.label = '⚠️ Servicio no encontrado'; }
        else if (!r) { res.ok = false; res.label = '⚠️ Requiere reserva activa'; notif('recepcion', conv.nombre + ' pidió ' + a.nombre + ' sin reserva en casa', '🤖', 'inbox'); }
        else {
          var f = acc.fecha || h, px = Math.min(+acc.pax || r.pax || 1, +a.cap || 1), mn0 = mins(acc.hora), mn = snapBloque(a, f, mn0), ev = evaluar(a, f, mn, px);
          if (mn !== mn0) res.snap = { de: hstr(mn0), a: hstr(mn) };
          var dup = arr('inscripciones').find(function (x) { return x.amenidadId === a.id && x.fecha === f && x.hora === hstr(mn) && x.reservaId === r.id && x.estado !== 'cancelada'; });
          if (dup) { res.label = '✅ Ya estaba inscrito · ' + a.nombre + ' · ' + hstr(mn); }
          else if (ev.estado !== 'ok') { res.ok = false; res.label = '⚠️ Horario no disponible · ' + a.nombre + ' ' + hstr(mn); res.ev = ev; res.a = a; res.obj = mn; res.px = px; res.fecha = f; }
          else {
            var ni = W.srvCrearInscripcion({ amenidadId: a.id, fecha: f, hora: hstr(mn), reservaId: r.id, pax: px, origen: 'ia', estado: 'confirmada', nota: acc.venta ? 'Venta sugerida por WhatsApp' : 'Pedido por WhatsApp' });
            if (!ni) { res.ok = false; res.label = '⚠️ Horario no disponible'; } else {
            acc.hora = hstr(mn);
            if (+a.precio > 0) { ni.venta = true; ni.monto = +a.precio; ni.creada = new Date().toISOString(); res.venta = { nombre: a.nombre, monto: ni.monto, sugerida: !!acc.venta }; }
            res.label = '✅ Inscribió ' + a.nombre + ' · ' + acc.hora + (f !== h ? ' · ' + F(f) : '');
            act('Asistente WhatsApp inscribió ' + a.nombre + ' ' + acc.hora + ' para ' + conv.nombre); notif('recepcion', 'IA inscribió ' + a.nombre + ' ' + acc.hora + ' (' + conv.nombre + ')', '🤖', 'servicios'); }
          }
        }
      } else if (t === 'reserva_tentativa') {
        var tipo = acc.unidadTipo === 'chalet' ? 'chalet' : 'habitacion', libres = unidadesLibres(acc.checkin, acc.checkout, tipo, +acc.pax || 0);
        if (!libres.length) libres = unidadesLibres(acc.checkin, acc.checkout, tipo);
        if (!libres.length) { res.ok = false; res.label = '⚠️ Sin disponibilidad'; }
        else {
          var gid = conv.huespedId;
          if (!gid) { var g = { id: UID('g'), nombre: conv.nombre, tel: conv.tel, pais: '—', idioma: conv.idioma, dieta: null, notas: 'Prospecto vía ' + conv.origen }; if (!Array.isArray(DB.huespedes)) DB.huespedes = []; DB.huespedes.push(g); gid = g.id; conv.huespedId = gid; }
          var noches = Math.max(1, DE(acc.checkin, acc.checkout)), pn = precioRef(tipo) || 0;
          var nr = { id: UID('r'), unidadId: libres[0].id, huespedId: gid, nombreGrupo: conv.nombre, pax: +acc.pax || 2, checkin: acc.checkin, checkout: acc.checkout, canal: 'whatsapp', estado: 'pendiente', plan: 'desayuno', total: pn * noches, pagado: 0, dietas: {}, omitidas: [], extras: [], notas: 'Reserva tentativa creada por Asistente WhatsApp desde WhatsApp (' + conv.origen + ')', lateCheckout: false };
          if (!Array.isArray(DB.reservas)) DB.reservas = []; DB.reservas.push(nr); if (!conv.reservaId) conv.reservaId = nr.id; if (conv.etapa === 'consulta') conv.etapa = 'cotizado';
          res.label = '📝 Reserva tentativa · ' + libres[0].nombre + ' · ' + noches + ' noche' + (noches > 1 ? 's' : '');
          act('Asistente WhatsApp creó reserva tentativa para ' + conv.nombre + ' (' + F(acc.checkin) + ' → ' + F(acc.checkout) + ')'); notif('admin', 'Nueva reserva tentativa de ' + conv.nombre + ' vía WhatsApp (IA)', '📝', 'reservas');
        }
      } else if (t === 'omitir_comida' || t === 'agregar_comida') {
        if (!r) { res.ok = false; res.label = '⚠️ Requiere reserva activa'; }
        else {
          var f2 = acc.fecha || h, sv = acc.servicio || 'cena';
          if (t === 'omitir_comida') { r.omitidas = r.omitidas || []; if (!r.omitidas.some(function (o) { return o.fecha === f2 && o.servicio === sv; })) r.omitidas.push({ fecha: f2, servicio: sv, origen: 'ia' }); res.label = '🍽️ Omitió ' + sv + (f2 === h ? ' de hoy' : ' · ' + F(f2)); notif('cocina', unidadNom(r.unidadId) + ' no ' + sv + ' ' + (f2 === h ? 'hoy' : F(f2)) + ' (' + r.pax + ' pax)', '🍽️', 'cocina'); }
          else { var px2 = +acc.pax || r.pax || 1; r.extras = r.extras || []; r.extras.push({ fecha: f2, servicio: sv, pax: px2, origen: 'ia' }); res.label = '🍽️ +' + px2 + ' ' + sv + (f2 === h ? ' hoy' : ' · ' + F(f2)); notif('cocina', unidadNom(r.unidadId) + ' agrega ' + sv + ' ' + (f2 === h ? 'hoy' : F(f2)) + ' (+' + px2 + ')', '🍽️', 'cocina'); }
          act('Asistente WhatsApp: ' + res.label.replace('🍽️ ', '') + ' (' + conv.nombre + ')');
        }
      } else if (t === 'nota_dieta') {
        var d = acc.dieta || 'vegetariano', g2 = conv.huespedId && typeof huespedPorId === 'function' ? huespedPorId(conv.huespedId) : null;
        if (g2) g2.dieta = d; if (r) { r.dietas = r.dietas || {}; r.dietas[d] = Math.max(1, r.dietas[d] || 0); }
        res.label = '🥗 Dieta registrada: ' + d; notif('cocina', 'Dieta ' + d + ' · ' + conv.nombre + (r ? ' (' + unidadNom(r.unidadId) + ')' : ''), '🥗', 'cocina'); act('Asistente WhatsApp registró dieta ' + d + ' de ' + conv.nombre);
      } else if (t === 'crear_cacho') {
        var c = nuevoCacho(conv, { titulo: acc.titulo || 'Problema reportado por huésped', area: acc.area, prioridad: acc.prioridad || 'alta' });
        var pc = (c.asignadoA && c.asignadoA[0]) ? primerNombre(personaTurno(c.area)) : '';
        res.label = '🔧 Cacho ' + (c.prioridad === 'urgente' ? 'urgente ' : '') + (pc ? '→ ' + pc + ' · ' : 'a ' + (typeof AREAS === 'object' && AREAS[c.area] ? AREAS[c.area].label : c.area) + ' · ') + (acc.titulo || ''); act('Asistente WhatsApp creó cacho: ' + c.titulo);
      } else if (t === 'pedir_insumo') {
        var it = acc.item || 'insumos'; var ci = nuevoCacho(conv, { titulo: 'Llevar ' + it, area: 'lavanderia', tipo: 'tarea', prioridad: 'media', descripcion: 'Pedido por WhatsApp de ' + conv.nombre });
        res.label = '🧺 ' + it + ' → ' + (ci.asignadoA && ci.asignadoA[0] ? primerNombre(personaTurno('lavanderia')) + ' (Lavandería)' : 'Lavandería'); act('Asistente WhatsApp pidió ' + it + ' para ' + conv.nombre);
      } else if (t === 'late_checkout') {
        if (r) { r.lateCheckoutSolicitado = true; }
        res.label = '🕐 Solicitó late checkout (Recepción confirma)'; notif('recepcion', conv.nombre + ' solicita late checkout', '🕐', 'inbox'); act('Asistente WhatsApp registró solicitud de late checkout de ' + conv.nombre);
      } else if (t === 'derivar_humano') {
        conv.derivada = true; res.label = '👤 Derivado a recepción' + (acc.motivo ? ' · ' + acc.motivo : ''); notif('admin', 'IA derivó a ' + conv.nombre + ': ' + (acc.motivo || 'requiere persona'), '👤', 'inbox'); act('Asistente WhatsApp derivó a humano la conversación de ' + conv.nombre);
      } else if (t === 'consulta') { res.label = acc.label || '💬 Consulta'; }
      else { res.ok = false; res.label = ''; }
    } catch (e) { res.ok = false; res.label = '⚠️ No se pudo aplicar'; }
    save(); try { emit('ia:accion', { accion: acc, conv: conv, resultado: res }); } catch (e) { }
    return res;
  };

  /* ---------- motor local ---------- */
  var CONF = /^(si|sii+|dale|ok|okay|ya|listo|perfecto|confirmo|confirmado|yes|yep|yeah|sure|please do|go ahead|sim|pode|claro|de acuerdo|bueno|buenisimo|por favor|hagale|hazlo|adelante|reservalo|reservame|hold)\b/;
  var NEG = /^(no|no gracias|no por ahora|ahora no|nop|nope|nao|nao obrigad[oa]|despues|mas tarde|later|no thanks|no thank you)\s*[.!]*$/;

  function dispText(a, fecha, objMin) {
    var libres = W.srvSlots(a, fecha).filter(function (s) { return s.libre > 0 && !s.pasado; });
    if (objMin != null) libres.sort(function (x, y) { return Math.abs(x.min - objMin) - Math.abs(y.min - objMin); });
    return libres.slice(0, 3).map(function (s) { return s.hora; }).sort().join(', ');
  }

  function iaLocal(texto, conv) {
    var t = norm(texto), i = conv.idioma || 'es', h = H(), r = reservaDeConv(conv), casa = enCasa(r);
    var nom = (conv.nombre || '').split(' ')[0];
    var FD = function (f) { return FL(f, i); };
    var out = function (resp, acc, pend, oferta) { conv.pendiente = pend || null; conv.ofertaPendiente = oferta || null; return { respuesta: resp, acciones: acc || [], motor: 'local' }; };
    var pre = nom && !/^familia$/i.test(nom) ? ', ' + nom : '';

    // reserva/oferta de servicio con validación de intervalos
    function pedir(a0, sibs, fecha, obj0, px, opt) {
      opt = opt || {};
      var obj = snapBloque(a0, fecha, obj0), blq = blk(a0);
      var cap = +a0.cap || 1, pxe = Math.min(px, cap), ev = evaluar(a0, fecha, obj, px), hora = hstr(obj), own = propias(r, a0, fecha);
      var cuando = fecha === h ? T(i, 'hoy', 'today', 'hoje') : T(i, 'el ' + FD(fecha), FD(fecha), FD(fecha));
      var ownTxt = own.length ? T(i, 'Ya tienen ' + a0.nombre + ' ' + cuando + ' a las ' + own.map(function (x) { return x.hora; }).join(' y ') + ' — ¿quieren otro turno además? ', 'You already have ' + a0.nombre + ' ' + cuando + ' at ' + own.map(function (x) { return x.hora; }).join(' and ') + ' — would you like another turn as well? ', 'Vocês já têm ' + a0.nombre + ' ' + cuando + ' às ' + own.map(function (x) { return x.hora; }).join(' e ') + ' — querem outro turno também? ') : '';
      if (ev.estado !== 'ok') {
        var nd = armarNoDisp(conv, i, a0, sibs, fecha, obj, px, ev, r);
        return out(ownTxt + nd.resp, [], null, nd.oferta);
      }
      var capNote = px > cap ? T(i, ' (el máximo por turno es ' + cap + ' personas; el resto lo coordina recepción)', ' (max ' + cap + ' per slot; reception coordinates the rest)', ' (máx. ' + cap + ' por turno; a recepção coordena o resto)') : '';
      var accion = { tipo: 'inscribir_servicio', amenidadId: a0.id, fecha: fecha, hora: hora, pax: pxe };
      if (opt.venta) accion.venta = true;
      var snapNote = obj !== obj0 ? T(i, ' Pediste las ' + hstr(obj0) + ', pero los turnos parten en bloques de ' + blq + ' min: te dejé a las ' + hora + ', que es el bloque más cercano.', ' You asked for ' + hstr(obj0) + ', but slots start in ' + blq + '-min blocks: I booked ' + hora + ', the closest slot.', ' Você pediu ' + hstr(obj0) + ', mas os turnos são de ' + blq + ' min: deixei às ' + hora + ', o bloco mais próximo.') : '';
      if (own.length && !opt.fromOffer && !opt.extra) {
        return out(ownTxt + T(i, 'Tengo libre a las ' + hora + ' para ' + pxe + ' ' + (pxe > 1 ? 'personas' : 'persona') + '. ¿Lo anoto?', 'I have ' + hora + ' free for ' + pxe + '. Shall I book it?', 'Tenho ' + hora + ' livre para ' + pxe + '. Anoto?'), [], null, { opciones: [accion], ts: Date.now() });
      }
      return out(T(i, 'Listo' + pre + ' ' + (a0.emoji || '✨') + ' Reserva confirmada: ' + a0.nombre + ' ' + cuando + ' a las ' + hora + ' para ' + pxe + ' ' + (pxe > 1 ? 'personas' : 'persona') + '.' + snapNote + capNote + (a0.prep && a0.prep.area === 'mantencion' ? ' Mantención lo deja listo antes de la hora.' : ''), 'Done' + pre + ' ' + (a0.emoji || '✨') + ' Booking confirmed: ' + a0.nombre + ' ' + cuando + ' at ' + hora + ' for ' + pxe + '.' + snapNote + capNote + (a0.prep && a0.prep.area === 'mantencion' ? ' Maintenance will get it ready beforehand.' : ''), 'Pronto' + pre + ' ' + (a0.emoji || '✨') + ' Reserva confirmada: ' + a0.nombre + ' ' + cuando + ' às ' + hora + ' para ' + pxe + '.' + snapNote + capNote + (a0.prep && a0.prep.area === 'mantencion' ? ' A Manutenção deixa tudo pronto.' : '')), [accion]);
    }

    // seguimiento de una oferta pendiente ("sí", "la primera", "tinaja 1", "a las 22")
    if (conv.ofertaPendiente && conv.ofertaPendiente.opciones && conv.ofertaPendiente.opciones.length && t.length < 100) {
      var ops = conv.ofertaPendiente.opciones, pick = null;
      if (NEG.test(t)) return out(T(i, 'Sin problema' + pre + ', aquí estoy por si necesitas algo más.', 'No problem' + pre + ', let me know if you need anything else.', 'Sem problema' + pre + ', qualquer coisa é só avisar.'));
      var hrO = parseHora(t), ord = /(primer|first|1ra|opcion 1|option 1)/.test(t) ? 0 : /(segund|second|2da|opcion 2|option 2)/.test(t) ? 1 : /(tercer|third|3ra|opcion 3|option 3)/.test(t) ? 2 : null;
      var named = ops.filter(function (o) { var am = amenPorId(o.amenidadId); return am && t.indexOf(norm(am.nombre)) >= 0; });
      if (ord != null && ops[ord]) pick = ops[ord];
      else if (named.length || hrO) {
        var pool = named.length ? named : ops;
        if (hrO) pool = pool.filter(function (o) { var m = hrO.min, om = mins(o.hora); return m === om || (!hrO.ampm && m < 720 && m + 720 === om); });
        if (pool.length) pick = pool[0];
      } else if (CONF.test(t) && t.length < 30) pick = ops[0];
      if (pick) {
        var ap = amenPorId(pick.amenidadId);
        if (ap) return pedir(ap, [], pick.fecha, mins(pick.hora), +pick.pax || 1, { fromOffer: true, venta: !!conv.ofertaPendiente.venta });
      }
    }

    // confirmación de propuesta pendiente
    if (conv.pendiente && t.length < 70) {
      if (CONF.test(t)) {
        var p = conv.pendiente;
        if (p.tipo === 'reserva_tentativa') return out(T(i, 'Listo' + pre + '! Dejé una reserva tentativa y recepción te la confirma por aquí con el detalle y la forma de pago 🌿', 'Done' + pre + '! I created a tentative booking and reception will confirm it here with details and payment info 🌿', 'Pronto' + pre + '! Deixei uma reserva tentativa e a recepção confirma aqui com os detalhes 🌿'), [p]);
        return out(T(i, 'Perfecto, listo ✨', 'Perfect, done ✨', 'Perfeito, feito ✨'), [p]);
      }
      if (NEG.test(t)) return out(T(i, 'Sin problema' + pre + ', aquí estoy por si necesitas algo más.', 'No problem' + pre + ', let me know if you need anything else.', 'Sem problema' + pre + ', qualquer coisa é só avisar.'));
    }

    // problemas
    if (/(agua caliente|hot water|agua quente|sin luz|no hay luz|no funciona|no sale|no anda|no prende|se corto|calefaccion|calefactor|estufa|heater|heating|no heat|wifi|wi-fi|internet|gotera|filtracion|ducha|inodoro|broken|not working|nao funciona|quebrad|roto|rota|apagon|power)/.test(t) && /(no |sin |not|nao|roto|rota|broken|se corto|problema|problem|falla|no hay|cold|fria|frio|caida|caido)/.test(t) && !/(late|toalla)/.test(t)) {
      var tit = 'Problema reportado por huésped', pr = 'alta';
      if (/agua caliente|hot water|agua quente|ducha|shower/.test(t)) { tit = 'Sin agua caliente en la ducha'; pr = 'urgente'; }
      else if (/luz|power|apagon/.test(t)) { tit = 'Sin luz en la unidad'; pr = 'urgente'; }
      else if (/calefa|estufa|heat/.test(t)) { tit = 'Calefacción no funciona'; pr = 'urgente'; }
      else if (/wifi|wi-fi|internet/.test(t)) { tit = 'Wifi sin conexión'; pr = 'alta'; }
      else if (/gotera|filtra/.test(t)) { tit = 'Gotera / filtración'; }
      var u = r ? unidadNom(r.unidadId) : '', pm = personaTurno('mantencion'), pmn = primerNombre(pm);
      var quien = pmn ? 'a ' + pmn + ' de mantención' : 'a Mantención';
      var cuandoV = pr === 'urgente' ? 'va en camino' + (u ? ' a ' + u : '') : 'lo revisa hoy mismo' + (u ? ' en ' + u : '');
      return out(T(i, 'Lamento el inconveniente' + pre + ' 🙏 Ya le avisé ' + quien + ' (prioridad ' + pr + '): ' + cuandoV + '. Te escribo apenas lo resuelva.', 'Sorry about that' + pre + ' 🙏 I have alerted ' + (pmn ? pmn + ' from maintenance' : 'Maintenance') + ' (' + pr + ' priority): ' + (pr === 'urgente' ? 'on the way' : 'checking it today') + (u ? ' to ' + u : '') + '. I will update you as soon as it is fixed.', 'Sinto muito' + pre + ' 🙏 Já avisei ' + (pmn ? pmn + ' da manutenção' : 'a Manutenção') + ' (prioridade ' + pr + '): ' + (pr === 'urgente' ? 'já está a caminho' : 'verifica hoje mesmo') + (u ? ' — ' + u : '') + '. Aviso quando estiver resolvido.'),
        [{ tipo: 'crear_cacho', titulo: tit, area: 'mantencion', prioridad: pr }]);
    }

    // insumos
    if (/(toalla|towel|toalha|sabana|sabanas|sheets|lencol|almohada|pillow|travesseiro|frazada|manta|blanket|cobija|papel higienico|toilet paper|shampoo|jabon|soap)/.test(t)) {
      var item = /toalla|towel|toalha/.test(t) ? T(i, 'toallas extra', 'extra towels', 'toalhas extras') : /sabana|sheet|lencol/.test(t) ? T(i, 'sábanas', 'sheets', 'lençóis') : /almohada|pillow|travesseiro/.test(t) ? T(i, 'almohadas', 'pillows', 'travesseiros') : /frazada|manta|blanket|cobija/.test(t) ? T(i, 'frazadas', 'blankets', 'cobertores') : T(i, 'insumos de baño', 'bathroom supplies', 'itens de banheiro');
      var pl = personaTurno('lavanderia'), pln = primerNombre(pl);
      return out(T(i, 'Claro' + pre + ' 🧺 Ya le avisé ' + (pln ? 'a ' + pln + ' de lavandería' : 'a Lavandería') + ', te llevan ' + item + ' en unos minutos.', 'Of course' + pre + ' 🧺 I have asked Laundry; ' + item + ' will be brought shortly.', 'Claro' + pre + ' 🧺 Avisei a Lavanderia, levam ' + item + ' em instantes.'), [{ tipo: 'pedir_insumo', item: item }]);
    }

    // late checkout
    if (/late check|check.?out (tarde|mas tarde|later|late|extendido)|salida tarde|salir mas tarde|salir tarde|late-out|sair mais tarde/.test(t) || (/(checkout|check-out)/.test(t) && /(podemos|puedo|can we|can i|possible|se puede|posso)/.test(t))) {
      return out(T(i, 'Anotado' + pre + ' 🕐 El check-out normal es hasta las 11:00; dejé tu solicitud de late checkout y recepción te confirma según ocupación del día.', 'Noted' + pre + ' 🕐 Standard check-out is until 11:00; I logged your late check-out request and reception will confirm depending on occupancy.', 'Anotado' + pre + ' 🕐 O check-out normal é até 11:00; registrei seu pedido de late check-out e a recepção confirma conforme a ocupação.'), [{ tipo: 'late_checkout' }]);
    }

    // comidas
    var mServ = t.match(/(desayun|almuerz|almorz|cenar|cena\b|breakfast|lunch|dinner|cafe da manha|jantar|almoco)/);
    if (mServ) {
      var sv = /desayun|breakfast|cafe da/.test(mServ[1]) ? 'desayuno' : /almuerz|almorz|lunch|almoco/.test(mServ[1]) ? 'almuerzo' : 'cena';
      var fch = parseFechaServicio(t);
      var omit = /(no (vamos|vamo|iremos|voy|queremos|necesitamos|comeremos|cenaremos|almorzaremos|desayunaremos|cenar|almorzar)|sin |skip|won.?t|will not|not (be )?(having|eat)|don.?t need|nao vamos|nao vou|sem )/.test(t);
      var agre = /(extra|agreg|sumar|anadir|aniadir|add |also|tambien|queremos (almorzar|cenar|desayunar)|quiero (almorzar|cenar)|we.?d like|queremos comer|adicional)/.test(t);
      if (omit || agre) {
        if (!r) return out(T(i, 'Para modificar comidas necesito que tengas una reserva activa. Te derivo con recepción 🙌', 'To change meals I need an active booking. I will pass you to reception 🙌', 'Para alterar refeições preciso de uma reserva ativa. Vou chamar a recepção 🙌'), [{ tipo: 'derivar_humano', motivo: 'Cambio de comidas sin reserva' }]);
        var nsv = { desayuno: ['el desayuno', 'breakfast', 'o café da manhã'], almuerzo: ['el almuerzo', 'lunch', 'o almoço'], cena: ['la cena', 'dinner', 'o jantar'] }[sv];
        var cuando = fch === h ? T(i, 'de hoy', 'today', 'de hoje') : T(i, 'del ' + FD(fch), 'on ' + FD(fch), 'de ' + FD(fch));
        var incluye = sv === 'desayuno' || r.plan === 'pension_completa' || (r.plan === 'media_pension' && sv === 'cena');
        if (omit && !agre && !incluye) return out(T(i, 'Anotado' + pre + ' 🍽️ Tu plan incluye solo desayuno, así que ' + nsv[0] + ' ' + cuando + ' no estaba reservada y no hay nada que descontar. Si cambian de idea, avísame y la agrego para ' + (r.pax || '') + ' personas.', 'Noted' + pre + ' 🍽️ Your plan is breakfast only, so ' + nsv[1] + ' ' + cuando + ' was not booked and nothing needs to be removed. If you change your mind, tell me and I will add it.', 'Anotado' + pre + ' 🍽️ O plano inclui só café da manhã, então ' + nsv[2] + ' ' + cuando + ' não estava reservado. Se mudarem de ideia, é só avisar.'));
        if (omit && !agre) return out(T(i, 'Listo' + pre + ', ya no contamos ' + nsv[0] + ' ' + cuando + ' para ' + (parsePax(t) || r.pax || '') + ' personas. Cocina ya está avisada 🍽️', 'Done' + pre + ', I removed ' + nsv[1] + ' ' + cuando + '. The kitchen has been notified 🍽️', 'Pronto' + pre + ', removi ' + nsv[2] + ' ' + cuando + '. A cozinha foi avisada 🍽️'), [{ tipo: 'omitir_comida', fecha: fch, servicio: sv }]);
        var px = parsePax(t) || r.pax || 1;
        return out(T(i, 'Perfecto' + pre + ', agregué ' + nsv[0] + ' ' + cuando + ' para ' + px + ' personas. Cocina ya está avisada 🍽️', 'Perfect' + pre + ', I added ' + nsv[1] + ' ' + cuando + ' for ' + px + ' guests. The kitchen has been notified 🍽️', 'Perfeito' + pre + ', adicionei ' + nsv[2] + ' ' + cuando + ' para ' + px + ' pessoas. A cozinha foi avisada 🍽️'), [{ tipo: 'agregar_comida', fecha: fch, servicio: sv, pax: px }]);
      }
      if (/(horario|hora|a que hora|cuando|what time|when|que horas|quando|menu|carta|que hay|que sirven|what.?s)/.test(t)) {
        var mn = menuDe(h);
        if (/menu|carta|que hay|que sirven|what.?s/.test(t) && mn && mn[sv]) return out(T(i, 'Hoy en ' + sv + ': ' + mn[sv].join(', ') + ' 🍲', 'Today for ' + sv + ': ' + mn[sv].join(', ') + ' 🍲', 'Hoje no ' + sv + ': ' + mn[sv].join(', ') + ' 🍲'));
        var hor = { desayuno: '08:00 a 10:00', almuerzo: '13:00 a 15:00', cena: '20:00 a 21:30' }[sv];
        return out(T(i, 'El ' + sv + ' se sirve de ' + hor + ' en el restaurante 🍽️ (horario de referencia; recepción puede ajustarlo).', 'Our ' + sv + ' is served ' + hor.replace(' a ', ' to ') + ' at the restaurant 🍽️', 'O ' + sv + ' é servido das ' + hor.replace(' a ', ' às ') + ' no restaurante 🍽️'));
      }
    }

    // dieta
    if (/(vegetarian|vegan|celiac|celiaco|gluten|lactosa|lactose|alerg|allerg|sin carne|no como carne|no comemos carne)/.test(t)) {
      var dd = /vegan/.test(t) ? 'vegano' : /vegetarian|sin carne|no com\w* carne/.test(t) ? 'vegetariano' : /celiac|gluten/.test(t) ? 'celiaco' : /lactos|lactose/.test(t) ? 'sin_lactosa' : 'vegetariano';
      if (/alerg|allerg/.test(t) && !/vegetarian|vegan|celiac|gluten|lactos/.test(t)) return out(T(i, 'Gracias por avisar' + pre + '. Te derivo con cocina para anotar bien la alergia 🙏', 'Thanks for letting us know' + pre + '. I will pass this to the kitchen to note the allergy properly 🙏', 'Agradecemos o aviso' + pre + '. Vou passar para a cozinha anotar a alergia 🙏'), [{ tipo: 'derivar_humano', motivo: 'Alergia alimentaria' }]);
      return out(T(i, 'Anotado' + pre + ' 🥗 Registré dieta ' + dd.replace('_', ' ') + ' en tu reserva y cocina preparará opciones para ti.', 'Noted' + pre + ' 🥗 I registered a ' + dd.replace('_', ' ') + ' diet on your booking; the kitchen will prepare options for you.', 'Anotado' + pre + ' 🥗 Registrei dieta ' + dd.replace('_', ' ') + ' na sua reserva; a cozinha prepara opções.'), [{ tipo: 'nota_dieta', dieta: dd }]);
    }

    // servicios / amenidades
    var AM = [
      [/tinaja|jacuzzi|hot ?tub|banheira|hidromasaje/, /tinaja/],
      [/sauna/, /sauna/],
      [/quincho|bbq|barbacoa|churrasc|parrilla|asado/, /quincho/],
      [/masaje|massage|masagem/, /masaje/],
      [/kayak|caiaque|kayac/, /kayak/],
      [/bici|bike|bicicleta|cicl/, /bici/],
      [/cabalgata|caballo|horse|cavalo|horseback/, /cabalg/],
      [/pesca|fishing/, /pesca/],
      [/rafting/, /rafting/],
      [/trekking|caminata|hike|hiking|trilha/, /trekking/],
      [/lunch ?box|vianda|picnic|marmita/, /lunch/]
    ];
    var hit = null; AM.forEach(function (x) { if (!hit && x[0].test(t)) hit = x; });
    if (hit) {
      var cands = amenPor(hit[1]);
      var preg = /(cuanto|precio|valor|cost|price|how much|quanto|que incluye|what.?s included|info)/.test(t);
      var hr0 = parseHora(t);
      var quiere = /(reserv|inscrib|agend|quiero|queremos|podemos|puedo|pueden|book|can we|can i|i.?d like|we.?d like|quero|gostaria|posso|usar|use|hoy|esta noche|tonight|manana|tomorrow|hoje|amanha)/.test(t) || !!hr0;
      if (!cands.length) return out(T(i, 'Ese servicio lo coordina recepción; te derivo con una persona 🙌', 'Reception coordinates that service; let me pass you to someone 🙌', 'A recepção coordena esse serviço; vou chamar alguém 🙌'), [{ tipo: 'derivar_humano', motivo: 'Consulta de servicio' }]);
      var fecha = parseFechaServicio(t), hr = hr0, pxReq = parsePax(t) || (r && r.pax) || 2;
      var extra = /(otro|otra|ademas|tambien|another|also|as well|outro|outra|tambem|additional|de nuevo|again|nuevamente)/.test(t);
      // numero explicito (tinaja 2)
      var a0 = cands[0], numM = t.match(new RegExp('(?:' + hit[0].source + ')s?\\s*(?:n(?:umero|o)?\\.?\\s*|#)?(\\d|uno|dos|one|two|um|dois)\\b')), numSel = false;
      if (numM && cands.length > 1) {
        var nv = { uno: '1', one: '1', um: '1', dos: '2', two: '2', dois: '2' }[numM[1]] || numM[1];
        var cn = cands.find(function (a) { return new RegExp('\\b' + nv + '\\b').test(norm(a.nombre)); });
        if (cn) { a0 = cn; numSel = true; }
      }
      if (!numSel && cands.length > 1 && hr) {
        var libreC = cands.find(function (a) { return evaluar(a, fecha, snapBloque(a, fecha, adjObj(a, hr)), pxReq).estado === 'ok'; });
        if (libreC) a0 = libreC;
      }
      var sibs = cands.filter(function (a) { return a.id !== a0.id; });
      var precioTxt = a0.precio ? clp(a0.precio) : null;
      if (preg && !hr) return out(T(i, a0.nombre + ': ' + (precioTxt ? precioTxt + ' ' : '') + '· bloques de ' + (a0.bloqueMin || 60) + ' min · capacidad ' + a0.cap + '. ¿Quieres que te inscriba? Dime día y hora ✨', a0.nombre + ': ' + (precioTxt ? precioTxt + ' ' : '') + '· ' + (a0.bloqueMin || 60) + '-min slots · up to ' + a0.cap + ' guests. Want me to book it? Tell me day and time ✨', a0.nombre + ': ' + (precioTxt ? precioTxt + ' ' : '') + '· blocos de ' + (a0.bloqueMin || 60) + ' min · até ' + a0.cap + ' pessoas. Quer que eu inscreva? Diga dia e hora ✨'));
      if (!r || (!casa && r.checkin > AD(h, 1))) {
        return out(T(i, a0.nombre + ' ' + (a0.emoji || '') + ' lo coordinamos en recepción para huéspedes alojados' + (precioTxt ? ' (' + precioTxt + ')' : '') + '. Cuando tengas tu reserva te inscribo en el horario que quieras 🌿', a0.nombre + ' ' + (a0.emoji || '') + ' is booked at reception for staying guests' + (precioTxt ? ' (' + precioTxt + ')' : '') + '. Once you have a booking I can schedule it for you 🌿', a0.nombre + ' ' + (a0.emoji || '') + ' é agendado na recepção para hóspedes' + (precioTxt ? ' (' + precioTxt + ')' : '') + '. Com reserva, eu agendo para você 🌿'));
      }
      if (quiere) {
        if (!hr) { var ds = dispText(a0, fecha); return out(ds ? T(i, 'Para ' + (fecha === h ? 'hoy' : FD(fecha)) + ' tengo libre ' + a0.nombre + ' a las: ' + ds + '. ¿A cuál hora te inscribo?', a0.nombre + ' is free ' + (fecha === h ? 'today' : FD(fecha)) + ' at: ' + ds + '. Which time works?', a0.nombre + ' livre ' + (fecha === h ? 'hoje' : FD(fecha)) + ' às: ' + ds + '. Qual horário?') : T(i, 'Para ese día ' + a0.nombre + ' ya no tiene horarios libres. ¿Probamos otro día?', a0.nombre + ' has no free slots that day. Try another day?', a0.nombre + ' sem horários livres nesse dia. Outro dia?')); }
        return pedir(a0, sibs, fecha, adjObj(a0, hr), pxReq, { extra: extra });
      }
      return out(T(i, a0.nombre + ' ' + (a0.emoji || '') + (precioTxt ? ' · ' + precioTxt : '') + '. Se inscribe por bloques de ' + (a0.bloqueMin || 60) + ' min. Dime día y hora y te dejo anotado 🌿', a0.nombre + ' ' + (a0.emoji || '') + (precioTxt ? ' · ' + precioTxt : '') + '. ' + (a0.bloqueMin || 60) + '-min blocks. Tell me day and time and I will book it 🌿', a0.nombre + ' ' + (a0.emoji || '') + (precioTxt ? ' · ' + precioTxt : '') + '. Blocos de ' + (a0.bloqueMin || 60) + ' min. Diga dia e hora 🌿'));
    }

    // disponibilidad / precio / reserva
    if (/(disponib|available|availability|disponivel|precio|tarifa|cuanto|cuesta|valor|price|rate|cost|how much|preco|quanto|custa|reserv|book|cotiz|quote|habitacion|room|quarto|chalet|chale|cabana|cabin|noche|night|noite|fin de semana|weekend|alojam|hospedaj|hospedagem|stay|vacan|desayuno|breakfast|cafe da manha)/.test(t)) {
      if (/(desayuno|breakfast|cafe da manha)/.test(t) && /(incluid|include|incluso|inclui)/.test(t)) return out(T(i, 'Sí, el desayuno buffet está incluido en todas las tarifas ☕ El almuerzo y la cena se pueden agregar con media pensión o pensión completa.', 'Yes, the buffet breakfast is included in every rate ☕ Lunch and dinner can be added with half or full board.', 'Sim, o café da manhã buffet está incluso em todas as tarifas ☕ Almoço e jantar podem ser adicionados (meia pensão ou pensão completa).'));
      var fe = parseFechas(texto), pxb = parsePax(t), tipo = /chalet|chale|cabana|cabin/.test(t) ? 'chalet' : /habitacion|room|quarto|suite/.test(t) ? 'habitacion' : null;
      if (!fe) {
        return out(T(i, 'Con gusto' + pre + ' 🌲 ¿Para qué fechas (llegada y salida) y cuántas personas serían? Así te digo qué chalets y habitaciones tengo libres.', 'Happy to help' + pre + ' 🌲 What are your arrival and departure dates and how many guests? I will check free chalets and rooms.', 'Com prazer' + pre + ' 🌲 Quais as datas de chegada e saída e quantas pessoas? Verifico chalés e quartos livres.'));
      }
      var pxx = pxb || 2, prefTipo = tipo || (pxx >= 4 ? 'chalet' : 'habitacion');
      var lc = unidadesLibres(fe.ci, fe.co, 'chalet', pxx).length, lh = unidadesLibres(fe.ci, fe.co, 'habitacion', pxx).length;
      var libresT = prefTipo === 'chalet' ? lc : lh;
      if (!libresT && (lc || lh)) { prefTipo = lc ? 'chalet' : 'habitacion'; }
      var rango = FD(fe.ci) + ' → ' + FD(fe.co) + ' (' + fe.noches + ' ' + T(i, 'noche' + (fe.noches > 1 ? 's' : ''), 'night' + (fe.noches > 1 ? 's' : ''), 'noite' + (fe.noches > 1 ? 's' : '')) + ')';
      if (!lc && !lh) return out(T(i, 'Para ' + rango + ' estamos completos 😔 ¿Quieres que mire fechas cercanas? Dime un rango alternativo.', 'We are fully booked for ' + rango + ' 😔 Want me to check nearby dates?', 'Estamos lotados em ' + rango + ' 😔 Quer que eu veja datas próximas?'));
      var pn = precioRef(prefTipo), tipoNom = T(i, prefTipo === 'chalet' ? 'chalet' : 'habitación', prefTipo === 'chalet' ? 'chalet' : 'room', prefTipo === 'chalet' ? 'chalé' : 'quarto');
      var preTxt = pn ? T(i, ' Tarifa referencial desde ' + clp(pn) + ' por noche (desayuno incluido; recepción confirma el valor final).', ' Reference rate from ' + clp(pn) + ' per night (breakfast included; reception confirms the final price).', ' Tarifa de referência desde ' + clp(pn) + ' por noite (café da manhã incluso; a recepção confirma o valor final).') : T(i, ' El valor exacto te lo confirma recepción.', ' Reception will confirm the exact price.', ' A recepção confirma o valor exato.');
      var asu = fe.supuesto ? T(i, ' (asumí estas fechas; avísame si son otras)', ' (I assumed these dates; tell me if different)', ' (assumi estas datas; avise se forem outras)') : '';
      var base = T(i, 'Para ' + rango + asu + ' tengo ' + lc + ' chalet' + (lc === 1 ? '' : 's') + ' y ' + lh + ' habitaci' + (lh === 1 ? 'ón' : 'ones') + ' libres' + (pxb ? ' para ' + pxb + ' personas' : '') + '.' + preTxt + ' ¿Te dejo una reserva tentativa de ' + tipoNom + '?', 'For ' + rango + asu + ' I have ' + lc + ' chalet' + (lc === 1 ? '' : 's') + ' and ' + lh + ' room' + (lh === 1 ? '' : 's') + ' free' + (pxb ? ' for ' + pxb + ' guests' : '') + '.' + preTxt + ' Shall I hold a ' + tipoNom + ' tentatively?', 'Para ' + rango + asu + ' tenho ' + lc + ' chalé' + (lc === 1 ? '' : 's') + ' e ' + lh + ' quarto' + (lh === 1 ? '' : 's') + ' livres' + (pxb ? ' para ' + pxb + ' pessoas' : '') + '.' + preTxt + ' Deixo uma reserva tentativa de ' + tipoNom + '?');
      return out(base, [], { tipo: 'reserva_tentativa', unidadTipo: prefTipo, checkin: fe.ci, checkout: fe.co, pax: pxx });
    }

    // horarios / info
    if (/(check.?in|llegada|arrival|chegada|hora de ingreso)/.test(t) && !/como llegar|how to get/.test(t)) return out(T(i, 'El check-in es de 15:30 a 22:00 🕞 Si llegas más tarde avísame con tu hora estimada así dejamos todo listo. El pueblo queda a ~20 min en auto.', 'Check-in is 15:30-22:00 🕞 If you arrive later, tell me your ETA so we are ready. The village is ~20 min away.', 'O check-in é das 15:30 às 22:00 🕞 Se chegar mais tarde avise o horário previsto. O povoado fica a ~20 min.'));
    if (/(check.?out|hora de salida|departure|saida)/.test(t)) return out(T(i, 'El check-out es entre las 08:00 y las 11:00. Si necesitas más tiempo, dime y pido un late checkout 🕐', 'Check-out is 08:00-11:00. If you need more time, tell me and I will request a late check-out 🕐', 'O check-out é das 08:00 às 11:00. Se precisar de mais tempo, me avise para pedir late check-out 🕐'));
    if (/(como llegar|como llego|how to get|how do we get|directions|ubicacion|donde (esta|queda)|direccion|location|address|como chegar|onde fica|mapa|map)/.test(t)) return out(T(i, 'Estamos en Sector El Azul s/n, Futaleufú 🏔️ A unos 20 min en auto del pueblo y ~3 km del río. Si vienes sin auto, recepción te ayuda a coordinar transporte.', 'We are at Sector El Azul s/n, Futaleufú 🏔️ About 20 min by car from the village and ~3 km from the river. Reception can help arrange transport.', 'Ficamos no Sector El Azul s/n, Futaleufú 🏔️ A uns 20 min de carro do povoado e ~3 km do rio. A recepção ajuda com transporte.'));
    if (/(wifi|wi-fi|internet|clave|password|contrasena)/.test(t)) return out(T(i, 'El wifi se llama "PeumaLodge" y la clave está en recepción y en tu unidad 📶 Avísame si no te conecta.', 'The wifi is "PeumaLodge"; the password is at reception and in your unit 📶', 'O wifi é "PeumaLodge"; a senha está na recepção e na sua unidade 📶'));
    if (/(menu|carta|que hay (de|para) (comer|cenar|almorzar)|cardapio)/.test(t)) { var mm = menuDe(h); if (mm) { var txm = Object.keys(mm).map(function (k) { return k + ': ' + mm[k].join(', '); }).join(' · '); return out(T(i, 'Menú de hoy 🍲 ' + txm, 'Today\'s menu 🍲 ' + txm, 'Cardápio de hoje 🍲 ' + txm)); } }
    if (/^(hola|buenas|buen dia|buenos dias|buenas tardes|hello|hi\b|hey|ola|oi\b|bom dia|boa tarde|mari mari)/.test(t) && t.length < 40) return out(T(i, 'Mari mari' + pre + ' 🌿 Te habla la asistencia virtual de Peuma Lodge. Puedo ayudarte con disponibilidad, servicios (tinaja, sauna, quincho, actividades), comidas o cualquier cosa de tu estadía. ¿En qué te ayudo?', 'Mari mari' + pre + ' 🌿 This is the virtual assistant of Peuma Lodge. I can help with availability, services (hot tubs, sauna, activities), meals or anything about your stay. How can I help?', 'Mari mari' + pre + ' 🌿 Aqui é a assistência virtual do Peuma Lodge. Posso ajudar com disponibilidade, serviços (banheira, sauna, atividades), refeições ou qualquer coisa da estadia. Como ajudo?'));
    if (/(gracias|thanks|thank you|obrigad|valeu)/.test(t) && t.length < 60) return out(T(i, 'Con mucho gusto' + pre + ' 🌿 Cualquier cosa, aquí estoy.', 'My pleasure' + pre + ' 🌿 I am here if you need anything.', 'Com prazer' + pre + ' 🌿 Qualquer coisa, estou aqui.'));

    return out(T(i, 'Gracias por escribir' + pre + ' 🌿 Esto prefiero que lo vea una persona del equipo; ya le avisé a recepción y te responden lo antes posible.', 'Thanks for your message' + pre + ' 🌿 I would rather have a team member look at this; I have alerted reception and they will reply soon.', 'Agradecemos a mensagem' + pre + ' 🌿 Prefiro que alguém da equipe veja isso; avisei a recepção e respondem em breve.'), [{ tipo: 'derivar_humano', motivo: 'Consulta fuera de alcance de la IA' }]);
  }
  W.iaLocal = iaLocal;

  /* ---------- venta sugerida (upsell) ---------- */
  var VENTA_ORDEN_TARDE = ['tinaja1', 'tinaja2', 'hottub', 'masajes', 'quincho', 'cabalgata', 'kayak', 'trekking', 'bicicletas', 'pesca'];
  var VENTA_ORDEN_DIA = ['masajes', 'kayak', 'cabalgata', 'trekking', 'bicicletas', 'tinaja1', 'tinaja2', 'hottub', 'quincho', 'pesca'];
  function famDe(a) { return /tinaja|hot ?tub/.test(norm(a.id + ' ' + a.nombre)) ? 'tinaja' : a.id; }
  function cuandoTxt(i, fecha) { return fecha === H() ? T(i, 'hoy', 'today', 'hoje') : T(i, 'mañana', 'tomorrow', 'amanhã'); }
  function ofertaVenta(conv, r, textoHuesped) {
    try {
      if (!r || !enCasa(r) || conv.etapa !== 'en_estadia') return null;
      var h = H(), i = conv.idioma || 'es', tx = norm(textoHuesped || ''), hist = conv.ofertasVenta || [], ult = hist.length ? hist[hist.length - 1] : null;
      var ultA = ult ? amenPorId(ult) : null, ultFam = ultA ? famDe(ultA) : null;
      var propiasFam = arr('inscripciones').filter(function (x) { return x.reservaId === r.id && x.estado !== 'cancelada' && x.fecha >= h; }).map(function (x) { var a = amenPorId(x.amenidadId); return a ? famDe(a) : x.amenidadId; });
      var orden = ahoraMin() >= 15 * 60 ? VENTA_ORDEN_TARDE : VENTA_ORDEN_DIA, pick = null;
      orden.forEach(function (id) {
        if (pick) return;
        var a = amenPorId(id); if (!a || !(+a.precio > 0) || !(+a.bloqueMin > 0)) return;
        var fam = famDe(a);
        if (fam === ultFam || propiasFam.indexOf(fam) >= 0) return;
        if (hist.filter(function (x) { return x === a.id; }).length >= 2) return;
        var clave = fam === 'tinaja' ? 'tinaja|hot tub|jacuzzi' : norm(a.nombre).split(' ')[0];
        if (new RegExp(clave).test(tx)) return;
        [h, AD(h, 1)].forEach(function (f) {
          if (pick || f >= r.checkout) return;
          var margen = a.prep ? (+a.prep.minutosAntes || 0) : 30, pref = /^(tinaja|hottub|quincho)/.test(a.id) ? 20 * 60 : a.id === 'masajes' ? 17 * 60 : 11 * 60;
          var libres = W.srvSlots(a, f).filter(function (s) { return s.libre > 0 && !s.pasado && (f !== h || s.min >= ahoraMin() + margen) && (+a.cap || 1) >= 1; });
          libres.sort(function (x, y) { return Math.abs(x.min - pref) - Math.abs(y.min - pref); });
          if (libres[0]) pick = { a: a, fecha: f, hora: libres[0].hora };
        });
      });
      if (!pick) return null;
      var a = pick.a, art = artDe(a, i), pron = /^La /.test(art) ? 'la' : /^Las /.test(art) ? 'las' : /^Los /.test(art) ? 'los' : 'lo', nm = (art ? art.toLowerCase() : '') + a.nombre;
      var px = Math.min(r.pax || 1, +a.cap || 1);
      var det = clp(a.precio) + ', ' + a.bloqueMin + ' min';
      var txt = T(i, 'Por cierto, hay cupo en ' + nm + ' ' + cuandoTxt(i, pick.fecha) + ' a las ' + pick.hora + ' (' + det + '). ¿Te ' + pron + ' reservo? 🌿', 'By the way, ' + a.nombre + ' is free ' + cuandoTxt(i, pick.fecha) + ' at ' + pick.hora + ' (' + det + '). Shall I book it for you? 🌿', 'A propósito, ' + a.nombre + ' está livre ' + cuandoTxt(i, pick.fecha) + ' às ' + pick.hora + ' (' + det + '). Reservo para você? 🌿');
      return { texto: txt, amenidadId: a.id, oferta: { opciones: [{ amenidadId: a.id, fecha: pick.fecha, hora: pick.hora, pax: px }], ts: Date.now(), venta: true } };
    } catch (e) { return null; }
  }
  W.iaOfertaVenta = ofertaVenta;
  function ventasHoy() {
    var tot = 0, n = 0, hoyS = new Date().toDateString();
    arr('inscripciones').forEach(function (x) { if (x.venta && x.monto && x.estado !== 'cancelada' && x.creada && new Date(x.creada).toDateString() === hoyS) { tot += x.monto; n++; } });
    return { total: tot, n: n };
  }
  W.iaVentasHoy = ventasHoy;

  /* ---------- responder ---------- */
  var TIPOS = ['inscribir_servicio', 'reserva_tentativa', 'omitir_comida', 'agregar_comida', 'nota_dieta', 'crear_cacho', 'pedir_insumo', 'late_checkout', 'derivar_humano'];
  W.iaResponder = function (convId, texto, opts) {
    opts = opts || {};
    var conv = convPorId(convId);
    if (!conv) return Promise.resolve({ respuesta: '', acciones: [], motor: 'local' });
    conv.mensajes = conv.mensajes || [];
    var now = new Date();
    conv.mensajes.push({ de: 'huesped', texto: texto, hora: hhmm(now), ts: now.toISOString() });
    if (!opts.leido) conv.noLeidos = (conv.noLeidos || 0) + 1;
    conv.idioma = detectIdioma(texto, conv.idioma);
    save();
    var global = !(DB.config && DB.config.iaActivaGlobal === false);
    if (!conv.iaActiva || !global) {
      notif('admin', 'Mensaje de ' + conv.nombre + ' (asistente en pausa)', '💬', 'inbox');
      return Promise.resolve({ respuesta: null, acciones: [], motor: 'humano' });
    }
    var cuerpo = { mensajes: conv.mensajes.filter(function (m) { return m.de !== 'sistema'; }).slice(-10).map(function (m) { return { rol: m.de === 'huesped' ? 'huesped' : 'ia', texto: m.texto }; }), contexto: contexto(conv) };
    var ctrl = typeof AbortController === 'function' ? new AbortController() : null, to = setTimeout(function () { if (ctrl) ctrl.abort(); }, 25000);
    var vend = conv.ofertaPendiente && conv.ofertaPendiente.venta && texto.length < 30 && (CONF.test(norm(texto)) || NEG.test(norm(texto)));
    var p = (vend ? Promise.resolve({ fallback: true }) : fetch('/api/ia', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo), signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { return r.json(); }).catch(function () { return { fallback: true }; }))
      .then(function (d) { clearTimeout(to); return d; });
    return p.then(function (d) {
      var res;
      if (d && !d.fallback && d.respuesta) {
        var acc = (Array.isArray(d.acciones) ? d.acciones : []).filter(function (a) { return a && TIPOS.indexOf(a.tipo) >= 0; });
        res = { respuesta: String(d.respuesta), acciones: acc, motor: d.motor || 'groq' };
        conv.pendiente = null; conv.ofertaPendiente = null;
      } else {
        res = iaLocal(texto, conv);
      }
      var chips = [], ventas = [], fallos = 0;
      res.acciones.forEach(function (a) {
        var o = W.aplicarAccionIA(a, conv); if (o.label) chips.push({ tipo: a.tipo, label: o.label, ok: o.ok });
        if (!o.ok) fallos++;
        if (o.venta) ventas.push(o.venta);
        if (o.snap && res.motor !== 'local') res.respuesta += ' (' + T(conv.idioma || 'es', 'Te dejé a las ' + o.snap.a + ', que es el bloque más cercano a las ' + o.snap.de + '.', 'I booked ' + o.snap.a + ', the closest slot to ' + o.snap.de + '.', 'Deixei às ' + o.snap.a + ', o bloco mais próximo de ' + o.snap.de + '.') + ')';
        if (!o.ok && o.ev && res.motor !== 'local') { var nd = armarNoDisp(conv, conv.idioma || 'es', o.a, amenPor(/tinaja|sauna/).filter(function (x) { return x.id !== o.a.id && /^(tinaja|sauna)/.test(norm(o.a.nombre)) === /^(tinaja|sauna)/.test(norm(x.nombre)); }), o.fecha, o.obj, o.px, o.ev, reservaDeConv(conv)); res.respuesta = nd.resp; conv.ofertaPendiente = nd.oferta; }
      });
      var n = new Date(), msgIA = { de: 'ia', texto: res.respuesta, hora: hhmm(n), ts: n.toISOString(), acciones: chips, motor: res.motor, derivada: res.acciones.some(function (a) { return a.tipo === 'derivar_humano'; }) };
      if (ventas.length) msgIA.venta = '💰 Venta por WhatsApp: ' + ventas.map(function (v) { return v.nombre + ' · ' + clp(v.monto); }).join(' + ');
      else if (!vend && !fallos && !conv.ofertaPendiente && !conv.pendiente && !res.acciones.some(function (a) { return ['derivar_humano', 'crear_cacho', 'reserva_tentativa'].indexOf(a.tipo) >= 0; }) && !/\$\s?\d/.test(res.respuesta)) {
        var ov = ofertaVenta(conv, reservaDeConv(conv), texto);
        if (ov) { msgIA.texto = res.respuesta + '\n\n' + ov.texto; msgIA.ventaSugerida = true; conv.ofertaPendiente = ov.oferta; conv.ofertasVenta = (conv.ofertasVenta || []).concat([ov.amenidadId]); res.respuesta = msgIA.texto; }
      }
      conv.mensajes.push(msgIA);
      if (conv.etapa === 'consulta' && res.acciones.some(function (a) { return a.tipo === 'reserva_tentativa'; })) conv.etapa = 'cotizado';
      conv.motorUlt = res.motor; UI.motor = res.motor;
      save(); try { emit('ia:accion', { conv: conv, respuesta: res }); } catch (e) { }
      return { respuesta: res.respuesta, acciones: chips, motor: res.motor };
    });
  };

  W.iaConvDeHuesped = function (huespedId, reservaId) {
    var c = arr('conversaciones').find(function (x) { return (huespedId && x.huespedId === huespedId) || (reservaId && x.reservaId === reservaId); });
    if (c) return c;
    var g = huespedId && typeof huespedPorId === 'function' ? huespedPorId(huespedId) : null;
    var nombre = g ? g.nombre : (typeof usuario === 'object' && usuario ? usuario.nombre : 'Huésped');
    c = { id: UID('cv'), huespedId: huespedId || null, reservaId: reservaId || null, nombre: nombre, tel: g ? g.tel : '', idioma: g ? g.idioma : 'es', origen: 'directo', etapa: 'en_estadia', iaActiva: true, noLeidos: 0, mensajes: [] };
    if (!Array.isArray(DB.conversaciones)) DB.conversaciones = [];
    DB.conversaciones.push(c); save(); return c;
  };

  /* ---------- vista inbox ---------- */
  var ETAPAS = { consulta: ['Consulta', 'b-info'], cotizado: ['Cotizado', 'b-warn'], reservado: ['Reservado', 'b-ok'], en_estadia: ['En estadía', 'b-ok'], post_estadia: ['Post-estadía', 'b-muted'] };
  var ORIG = { booking: 'vía Booking', web: 'vía web', instagram: 'vía Instagram', directo: 'directo' };
  function ult(c) { return (c.mensajes || [])[(c.mensajes || []).length - 1] || { texto: '', hora: '' }; }
  function kpis() {
    var cs = arr('conversaciones'), hoyIso = new Date().toISOString().slice(0, 10);
    var ia = 0; cs.forEach(function (c) { (c.mensajes || []).forEach(function (m) { if (m.de === 'ia' && m.ts && m.ts.slice(0, 10) === hoyIso && !m.derivada) ia++; }); });
    return { abiertas: cs.filter(function (c) { return c.etapa !== 'post_estadia'; }).length, ia: ia, derivadas: cs.filter(function (c) { return c.derivada; }).length, embudo: cs.filter(function (c) { return c.etapa === 'consulta' || c.etapa === 'cotizado'; }).length };
  }
  function burbuja(m) {
    var cls = m.de === 'huesped' ? 'ia-in' : 'ia-out' + (m.de === 'ia' ? ' ia-bot' : ' ia-adm');
    var vs = m.ventaSugerida ? '<span class="ia-venta-tag">💰 Venta sugerida</span>' : '';
    var tag = m.de === 'ia' ? '<span class="ia-tag">🤖 IA</span>' + vs : m.de === 'admin' ? '<span class="ia-tag ia-tag-adm">Equipo</span>' : '';
    var chips = (m.acciones || []).map(function (a) { return '<span class="ia-chip' + (a.ok === false ? ' ia-chip-warn' : '') + '">' + E(a.label) + '</span>'; }).join('');
    return '<div class="ia-msg ' + cls + '"><div class="ia-bub">' + tag + '<div class="ia-txt">' + E(m.texto).replace(/\n/g, '<br>') + '</div><div class="ia-hora">' + E(horaRel(m)) + '</div></div>' + (chips ? '<div class="ia-chips">' + chips + '</div>' : '') + (m.venta ? '<div class="ia-sistema">' + E(m.venta) + '</div>' : '') + '</div>';
  }
  function borrador(c) {
    var l = c.mensajes || [], u = null; for (var k = l.length - 1; k >= 0; k--) { if (l[k].de !== 'huesped' && l[k].de !== 'sistema') { u = l[k]; break; } }
    return u ? u.texto : 'Hola ' + (c.nombre || '').split(' ')[0] + ', mari mari 🌿 te escribo del equipo de Peuma Lodge.';
  }
  function vistaInbox() {
    var cs = arr('conversaciones').slice().sort(function (a, b) { return ((ult(b).ts || '') > (ult(a).ts || '')) ? 1 : -1; });
    if (UI.filtro === 'no_leidas') cs = cs.filter(function (c) { return c.noLeidos > 0; });
    else if (UI.filtro === 'derivadas') cs = cs.filter(function (c) { return c.derivada; });
    else if (UI.filtro === 'prospectos') cs = cs.filter(function (c) { return c.etapa === 'consulta' || c.etapa === 'cotizado'; });
    var todas = arr('conversaciones');
    if (!UI.sel || !convPorId(UI.sel)) UI.sel = cs[0] ? cs[0].id : (todas[0] ? todas[0].id : null);
    var c = convPorId(UI.sel), k = kpis();
    var mot = UI.motor || 'local', motTxt = { groq: 'Respuestas con IA avanzada (Groq)', gemini: 'Respuestas con IA avanzada (Gemini)', local: 'Respuestas automáticas con reglas del lodge' }[mot] || mot;
    var lista = cs.map(function (x) {
      var u = ult(x), et = ETAPAS[x.etapa] || ['—', 'b-muted'];
      return '<div class="ia-conv' + (x.id === UI.sel ? ' act' : '') + '" data-conv="' + x.id + '"><div class="ia-av">' + E((x.nombre || '?').slice(0, 1)) + '</div><div class="ia-cmain"><div class="ia-crow"><b>' + E(x.nombre) + '</b><span class="ia-chora">' + E(horaRel(u)) + '</span></div>' +
        '<div class="ia-cprev">' + (u.de === 'ia' ? '🤖 ' : u.de === 'admin' ? '✓ ' : '') + E((u.texto || '').slice(0, 60)) + '</div><div class="ia-cbadges"><span class="badge ' + et[1] + '">' + et[0] + '</span><span class="badge b-muted">' + (ORIG[x.origen] || x.origen) + '</span>' + (x.derivada ? '<span class="badge b-danger">Derivada</span>' : '') + '<span class="ia-dot ' + (x.iaActiva ? 'on' : 'off') + '" title="Asistente ' + (x.iaActiva ? 'activa' : 'en pausa') + '"></span>' + (x.noLeidos ? '<span class="ia-unread">' + x.noLeidos + '</span>' : '') + '</div></div></div>';
    }).join('') || '<div class="empty">Sin conversaciones</div>';
    var chat;
    if (!c) chat = '<div class="empty">Selecciona una conversación</div>';
    else {
      var burb = (c.mensajes || []).map(burbuja).join('');
      var typing = UI.escribiendo === c.id ? '<div class="ia-msg ia-out ia-bot"><div class="ia-bub ia-typing"><span></span><span></span><span></span></div></div>' : '';
      var opts = Object.keys(ETAPAS).map(function (e) { return '<option value="' + e + '"' + (c.etapa === e ? ' selected' : '') + '>' + ETAPAS[e][0] + '</option>'; }).join('');
      chat = '<div class="ia-chead"><div class="ia-av ia-av-lg">' + E((c.nombre || '?').slice(0, 1)) + '</div><div class="ia-hinfo"><b>' + E(c.nombre) + '</b><span class="muted">' + E(c.tel || '') + ' · ' + (ORIG[c.origen] || c.origen) + ' · ' + (c.idioma || 'es').toUpperCase() + '</span></div>' +
        '<div class="ia-hact"><label class="ia-etapa">Etapa <select data-etapa>' + opts + '</select></label><label class="ia-sw" title="Respuesta automática de la asistente"><input type="checkbox" data-iatoggle' + (c.iaActiva ? ' checked' : '') + '><span class="ia-slider"></span><span class="ia-swl">Respuesta automática</span></label>' +
        (c.iaActiva ? '<button class="btn btn-sm btn-ghost" data-tomar>✋ Tomar conversación</button>' : '<button class="btn btn-sm btn-ghost" data-soltar>🤖 Devolver a la asistente</button>') + (typeof btnWA === 'function' ? btnWA(c.tel, borrador(c), 'Continuar en WhatsApp') : '') + '</div></div>' +
        '<div class="ia-body" data-body>' + burb + typing + '</div>' +
        '<div class="ia-comp"><input type="text" data-admin placeholder="Responder como equipo Peuma…"><button class="btn btn-primary btn-sm" data-enviar>Enviar</button></div>' +
        '<div class="ia-sim"><span class="ia-simlabel">🧪 Simular mensaje del huésped</span><input type="text" data-sim placeholder="Ej: ¿podemos usar la tinaja hoy a las 8?"><button class="btn btn-sm" data-simenviar>Simular</button></div>';
    }
    return '<div class="view-head"><div class="vh-txt"><h2>💬 WhatsApp huéspedes</h2><p>Todas las conversaciones en un solo lugar. La asistente responde lo rutinario, avisa al equipo y ofrece servicios con cupo.</p></div><div class="vh-actions"><span class="ia-motor" title="' + E(motTxt) + '">🟢 <b>Asistente activa</b></span><button class="btn btn-primary" data-nuevo>+ Nuevo prospecto desde Booking</button></div></div>' +
      '<div class="grid-4 ia-kpis"><div class="kpi"><div class="kpi-num">' + k.abiertas + '</div><div class="kpi-label">Conversaciones abiertas</div></div><div class="kpi"><div class="kpi-num">' + k.ia + '</div><div class="kpi-label">Resueltas por la asistente hoy</div></div><div class="kpi"><div class="kpi-num">' + k.derivadas + '</div><div class="kpi-label">Pasadas al equipo</div></div><div class="kpi"><div class="kpi-num">' + k.embudo + '</div><div class="kpi-label">Posibles reservas</div></div></div>' +
      '<div class="ia-wrap"><div class="ia-list"><div class="ia-filtros"><div class="tabs">' + [['todas', 'Todas'], ['no_leidas', 'Sin leer'], ['derivadas', 'Derivadas'], ['prospectos', 'Prospectos']].map(function (f) { return '<button class="tab' + (UI.filtro === f[0] ? ' active' : '') + '" data-filtro="' + f[0] + '">' + f[1] + '</button>'; }).join('') + '</div></div><div class="ia-lscroll">' + lista + '</div></div><div class="ia-chat">' + chat + '</div></div>' +
      '<div class="nota-demo">💡 En la versión real, los mensajes llegan a tu WhatsApp de siempre y la asistente contesta lo rutinario.</div>';
  }
  function responder(conv, texto) {
    UI.escribiendo = conv.id;
    var pr = W.iaResponder(conv.id, texto, { leido: true });
    render();
    var espera = new Promise(function (r) { setTimeout(r, 1000); });
    var foco = function () { setTimeout(function () { var i = document.querySelector('[data-sim]'); if (i && window.innerWidth >= 768) i.focus({ preventScroll: true }); }, 0); };
    Promise.all([pr, espera]).then(function () { UI.escribiendo = null; render(); foco(); }, function () { UI.escribiendo = null; render(); foco(); });
  }
  function bindInbox(root) {
    var body = root.querySelector('[data-body]'); if (body) body.scrollTop = body.scrollHeight;
    if (!UI.motorCargado) { UI.motorCargado = true; fetch('/api/ia/estado').then(function (r) { return r.json(); }).then(function (d) { UI.motor = d.motor || 'local'; render(); }).catch(function () { UI.motor = 'local'; }); }
    onE(root, 'click', function (e) {
      var t = e.target.closest('[data-conv],[data-filtro],[data-tomar],[data-soltar],[data-enviar],[data-simenviar],[data-nuevo]'); if (!t) return;
      var conv = convPorId(UI.sel);
      if (t.dataset.conv) { UI.sel = t.dataset.conv; var c2 = convPorId(UI.sel); if (c2) { c2.noLeidos = 0; save(); } render(); }
      else if (t.dataset.filtro) { UI.filtro = t.dataset.filtro; render(); }
      else if (t.hasAttribute('data-tomar') && conv) { conv.iaActiva = false; save(); toast('Tomaste la conversación: la asistente queda en pausa'); render(); }
      else if (t.hasAttribute('data-soltar') && conv) { conv.iaActiva = true; save(); toast('La asistente vuelve a responder esta conversación'); render(); }
      else if (t.hasAttribute('data-enviar') && conv) { var i1 = root.querySelector('[data-admin]'), v = i1.value.trim(); if (!v) return; var n = new Date(); conv.mensajes.push({ de: 'admin', texto: v, hora: hhmm(n), ts: n.toISOString() }); save(); render(); }
      else if (t.hasAttribute('data-simenviar') && conv) { var i2 = root.querySelector('[data-sim]'), v2 = i2.value.trim(); if (!v2) return; responder(conv, v2); }
      else if (t.hasAttribute('data-nuevo')) nuevoProspecto();
    });
    onE(root, 'change', function (e) {
      var conv = convPorId(UI.sel); if (!conv) return;
      if (e.target.matches('[data-etapa]')) { conv.etapa = e.target.value; save(); toast('Etapa: ' + ETAPAS[conv.etapa][0]); render(); }
      else if (e.target.matches('[data-iatoggle]')) { conv.iaActiva = e.target.checked; save(); toast('Asistente ' + (conv.iaActiva ? 'activada' : 'en pausa') + ' en esta conversación'); render(); }
    });
    onE(root, 'keydown', function (e) {
      if (e.key !== 'Enter') return;
      if (e.target.matches('[data-admin]')) root.querySelector('[data-enviar]').click();
      else if (e.target.matches('[data-sim]')) root.querySelector('[data-simenviar]').click();
    });
  }
  var EJ = [['es', 'Hola! Los vi en Booking. ¿Tienen disponibilidad este fin de semana para 2 personas? ¿Cuánto sale?'], ['en', 'Hi! Found you on Booking. Do you have a chalet available this weekend for 4 people? What is the price?'], ['pt', 'Olá! Vi vocês no Booking. Tem disponibilidade neste fim de semana para 2 pessoas? Quanto custa?']];
  function nuevoProspecto() {
    var ej = EJ[Math.floor(Math.random() * EJ.length)];
    modal({
      titulo: 'Nuevo prospecto desde Booking',
      html: '<div class="form-grid"><label>Nombre<input id="iaNpN" value="' + (ej[0] === 'en' ? 'Sarah Miller' : ej[0] === 'pt' ? 'Lucas Andrade' : 'Daniela Fuentes') + '"></label><label>Teléfono<input id="iaNpT" value="+56 9 6000 ' + (1000 + Math.floor(Math.random() * 8999)) + '"></label><label>Idioma<select id="iaNpI"><option value="es"' + (ej[0] === 'es' ? ' selected' : '') + '>Español</option><option value="en"' + (ej[0] === 'en' ? ' selected' : '') + '>English</option><option value="pt"' + (ej[0] === 'pt' ? ' selected' : '') + '>Português</option></select></label><label>Primer mensaje<textarea id="iaNpM" rows="3">' + E(ej[1]) + '</textarea></label></div>',
      acciones: [{ label: 'Cancelar', clase: 'btn-ghost' }, {
        label: 'Crear y responder', clase: 'btn-primary', onClick: function (r) {
          var nom = r.querySelector('#iaNpN').value.trim() || 'Prospecto', msg = r.querySelector('#iaNpM').value.trim(); if (!msg) { toast('Escribe el primer mensaje'); return false; }
          var c = { id: UID('cv'), huespedId: null, nombre: nom, tel: r.querySelector('#iaNpT').value.trim(), idioma: r.querySelector('#iaNpI').value, origen: 'booking', etapa: 'consulta', iaActiva: true, noLeidos: 0, mensajes: [] };
          if (!Array.isArray(DB.conversaciones)) DB.conversaciones = [];
          DB.conversaciones.push(c); UI.sel = c.id; UI.filtro = 'todas'; save(); act('Nuevo prospecto de Booking: ' + nom); responder(c, msg);
        }
      }]
    });
  }
  registrarVista('inbox', { titulo: 'WhatsApp huéspedes', ico: '💬', orden: 20, grupo: 'Huéspedes', visible: function (u) { return puede('inbox_huespedes'); }, render: vistaInbox, bind: bindInbox });

  registrarWidget('ia_wa', {
    orden: 15, visible: function (u) { return puede('inbox_huespedes') || (u && (u.area === 'recepcion' || (u.roles || []).indexOf('recepcion') >= 0)); },
    render: function () {
      var cs = arr('conversaciones'), nl = cs.reduce(function (s, c) { return s + (c.noLeidos || 0); }, 0), ua = null;
      cs.forEach(function (c) { (c.mensajes || []).forEach(function (m) { if (m.de === 'ia' && (m.acciones || []).length && (!ua || (m.ts || '') > (ua.m.ts || ''))) ua = { m: m, c: c }; }); });
      var vh = ventasHoy();
      return '<div class="card ia-widget"><div class="card-head"><h3>💬 WhatsApp</h3></div><p><b>' + nl + '</b> sin leer' + (ua ? ' · última acción de la asistente: ' + E(ua.m.acciones[0].label) + ' <span class="muted">(' + E(ua.c.nombre) + ')</span>' : '') + '</p><p class="ia-ventas">💰 Ventas por WhatsApp hoy: <b>' + clp(vh.total) + '</b>' + (vh.n ? ' <span class="muted">(' + vh.n + (vh.n > 1 ? ' servicios' : ' servicio') + ')</span>' : '') + '</p><button class="btn btn-sm btn-primary" data-irinbox>Abrir bandeja</button></div>';
    },
    bind: function (root) { var b = root.querySelector('[data-irinbox]'); if (b) b.onclick = function () { irA('inbox'); }; }
  });
})();
