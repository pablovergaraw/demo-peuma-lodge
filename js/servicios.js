/* Peuma Lodge · Servicios y actividades (grilla de inscripciones + preparaciones) */
(function () {
  'use strict';
  var UI = { dia: 0 };
  function onE(r, ev, fn) { r['on' + ev] = fn; }
  function E(s) { return typeof esc === 'function' ? esc(s) : String(s == null ? '' : s); }
  function arr(k) { return Array.isArray(DB && DB[k]) ? DB[k] : []; }
  function H() { return hoy(); }
  function mins(h) { var p = String(h || '0:0').split(':'); return (+p[0]) * 60 + (+p[1] || 0); }
  function hstr(m) { return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + (m % 60)).slice(-2); }
  function unidadNom(id) { var u = typeof unidadPorId === 'function' ? unidadPorId(id) : null; return u ? u.nombre : '—'; }
  function esRecep(u) { return !!u && (u.area === 'recepcion' || (u.roles || []).indexOf('recepcion') >= 0); }
  function esMant(u) { return !!u && (u.area === 'mantencion' || (u.roles || []).indexOf('mantencion') >= 0); }
  function soloLectura() { return !(puede('servicios_gestionar') || esRecep(usuario)); }
  function fechaSel() { return addDias(H(), UI.dia); }
  var OR = { ia: '🤖', recepcion: '🛎️', huesped: '📱' };
  function reservaNom(rid) { var r = rid && typeof reservaPorId === 'function' ? reservaPorId(rid) : null; return r ? unidadNom(r.unidadId) : 'Sin reserva'; }

  function prepList(fecha) {
    var out = [];
    arr('inscripciones').forEach(function (i) {
      if (i.fecha !== fecha || i.estado === 'cancelada') return;
      var a = arr('amenidades').find(function (x) { return x.id === i.amenidadId; });
      if (!a || !a.prep) return;
      var hp = hstr(Math.max(0, mins(i.hora) - (+a.prep.minutosAntes || 0)));
      var c = typeof srvCachoDeInscripcion === 'function' ? srvCachoDeInscripcion(i.id) : null;
      var asig = c && c.asignadoA && c.asignadoA[0] ? c.asignadoA[0] : null;
      var s = asig && typeof staffPorId === 'function' ? staffPorId(typeof asig === 'object' ? asig.id : asig) : null;
      out.push({ i: i, a: a, hp: hp, c: c, s: s });
    });
    return out.sort(function (x, y) { return x.hp < y.hp ? -1 : 1; });
  }

  function prepHTML(fecha) {
    var l = prepList(fecha);
    if (!l.length) return '<div class="empty">Nada que preparar este día ✨</div>';
    return l.map(function (p) {
      var est = p.c ? (p.c.estado || 'pendiente') : 'sin cacho';
      var ok = /hecho|cerrad|resuelt|complet/.test(est);
      return '<div class="srv-prep"><div class="srv-prep-h"><b>' + E(p.hp) + '</b></div><div class="srv-prep-b"><div><b>' + E(p.a.prep.texto || 'Preparar') + '</b> · ' + E(p.a.nombre) + ' para las ' + E(p.i.hora) + '</div><div class="muted">' + E(reservaNom(p.i.reservaId)) + ' · ' + (p.i.pax || 1) + ' pax</div><div class="row">' +
        '<span class="badge ' + (ok ? 'b-ok' : p.s ? 'b-info' : 'b-warn') + '">' + (ok ? 'Listo' : p.s ? 'Asignado a ' + E(p.s.nombre.split(' ')[0]) : 'Sin asignar') + '</span>' + (p.s && p.s.tel && typeof btnWA === 'function' ? btnWA(p.s.tel, 'Hola ' + p.s.nombre.split(' ')[0] + ', recuerda: ' + (p.a.prep.texto || 'preparar') + ' ' + p.a.nombre + ' para las ' + p.i.hora, 'Avisar') : '') + '</div></div></div>';
    }).join('');
  }

  function esAdm() { if (typeof esAdminU === 'function') { try { return !!esAdminU(); } catch (e) {} } return !!usuario && usuario.tipo === 'admin'; }
  function tRol(a) { if (typeof tieneRol === 'function') { try { return !!tieneRol(a); } catch (e) {} } return a === 'recepcion' ? esRecep(usuario) : esMant(usuario); }
  function soloMant() { return !esAdm() && !tRol('recepcion') && !puede('servicios_gestionar'); }
  function prepMant(fecha) { return prepList(fecha).filter(function (p) { return p.a.prep.area === 'mantencion'; }); }
  function prepDetalle(p) {
    var r = p.i.reservaId && typeof reservaPorId === 'function' ? reservaPorId(p.i.reservaId) : null;
    return 'para las ' + E(p.i.hora) + ' (' + E(reservaNom(p.i.reservaId)) + ', ' + (p.i.pax || 1) + ' pax)';
  }
  function prepFila(p, compacto) {
    var ok = !!p.i.prepHecha;
    return '<div class="' + (compacto ? 'srv-wrow' : 'card srv-enc' + (ok ? ' srv-ok' : '')) + '"><div class="' + (compacto ? 'srv-wt' : 'srv-enc-main') + '">🔥 <b>' + E(p.hp) + '</b> ' + E(p.a.prep.texto || 'Preparar ' + p.a.nombre) + '<div class="muted">→ ' + prepDetalle(p) + '</div></div>' +
      (ok ? '<span class="badge b-ok">Listo</span>' : '<button class="btn btn-primary ' + (compacto ? 'btn-sm' : 'srv-enc-btn') + '" data-listo="' + E(p.i.id) + '">Listo ✓</button>') + '</div>';
  }
  function vistaEncendidos() {
    var h = '<div class="view-head"><div class="vh-txt"><h2>🔥 Encendidos y preparaciones</h2></div></div>';
    [0, 1].forEach(function (d) {
      var l = prepMant(addDias(H(), d));
      h += '<h3 class="srv-enc-h">' + (d === 0 ? 'Hoy' : 'Mañana') + ' · ' + fmtFecha(addDias(H(), d), 'corta') + '</h3>' + (l.length ? l.map(function (p) { return prepFila(p); }).join('') : '<div class="empty">Nada que preparar ✨</div>');
    });
    return h;
  }
  function marcarListo(id) {
    var i = arr('inscripciones').find(function (x) { return x.id === id; }); if (!i) return;
    var a = arr('amenidades').find(function (x) { return x.id === i.amenidadId; }) || { nombre: i.amenidadId };
    i.prepHecha = true; i.prepHechaPor = usuario && usuario.id; guardar();
    notificar({ para: 'recepcion', texto: (a.prep && a.prep.texto || 'Preparación') + ' listo (' + a.nombre + ' ' + i.hora + ')', ico: '🔥', vista: 'servicios' });
    toast('Listo ✓ · recepción avisada');
  }

  function vistaServicios() {
    if (soloMant()) return vistaEncendidos();
    var f = fechaSel(), ro = soloLectura(), ams = arr('amenidades');
    var tabs = [0, 1, 2].map(function (d) { var ff = addDias(H(), d); return '<button class="tab' + (UI.dia === d ? ' active' : '') + '" data-dia="' + d + '">' + (d === 0 ? 'Hoy' : d === 1 ? 'Mañana' : nombreDia(ff)) + ' · ' + fmtFecha(ff, 'corta') + '</button>'; }).join('');
    var filas = ams.map(function (a) {
      var sl = srvSlots(a, f);
      var celdas = sl.map(function (s, idx) {
        var sig = sl[idx + 1], fin = sig ? sig.min : s.min + (a.bloqueMin || 60);
        var propios = s.inscs.filter(function (i) { var m = mins(i.hora); return m >= s.min && m < fin; });
        if (propios.length) {
          var items = propios.map(function (i) { return '<div class="srv-ins' + (i.estado === 'pendiente' ? ' pend' : '') + '" data-ver="' + i.id + '" title="' + E(i.hora) + ' · ' + (a.bloqueMin || 60) + ' min">' + (OR[i.origen] || '🛎️') + ' ' + '<b>' + E(i.hora) + '</b> ' + E(reservaNom(i.reservaId)) + ' · ' + (i.pax || 1) + 'p' + (i.estado === 'pendiente' ? ' ⏳' : '') + '</div>'; }).join('');
          var lleno = s.libre <= 0;
          return '<div class="srv-cell ' + (lleno ? 'full' : 'part') + (s.pasado ? ' past' : '') + '"><div class="srv-h">' + s.hora + '</div>' + items + (!lleno && !ro && !s.pasado ? '<button class="srv-add mini" data-add="' + a.id + '|' + s.hora + '">+ ' + s.libre + ' lugares</button>' : '') + '</div>';
        }
        return '<div class="srv-cell free' + (s.pasado ? ' past' : '') + '">' + '<div class="srv-h">' + s.hora + '</div>' + (ro || s.pasado ? '<span class="muted">' + (s.pasado ? 'ya pasó' : 'libre') + '</span>' : '<button class="srv-add" data-add="' + a.id + '|' + s.hora + '">+ Inscribir</button>') + '</div>';
      }).join('');
      return '<div class="card srv-row"><div class="srv-row-h"><span class="srv-emo">' + E(a.emoji || '✨') + '</span><div><b>' + E(a.nombre) + '</b><div class="muted">' + (a.precio ? fmtCLP(a.precio) + ' · ' : '') + 'cap. ' + a.cap + ' · bloques ' + (a.bloqueMin || 60) + ' min' + (a.prep ? ' · 🔥 prep ' + Math.round((a.prep.minutosAntes || 0) / 60 * 10) / 10 + ' h antes' : '') + '</div></div></div><div class="srv-slots">' + (celdas || '<span class="muted">Sin horarios</span>') + '</div></div>';
    }).join('') || '<div class="empty">No hay amenidades configuradas</div>';
    return '<div class="view-head"><div class="vh-txt"><h2>♨️ Servicios y actividades</h2><p>Inscripciones por horario. Lo que pide la IA o el huésped aparece aquí al instante' + (ro ? ' · modo solo lectura (preparación)' : '') + '.</p></div></div>' +
      '<div class="tabs srv-tabs">' + tabs + '</div><div class="srv-layout"><div class="srv-main">' + filas + '</div><div class="srv-side"><div class="card"><div class="card-head"><h3>🔥 Preparaciones pendientes</h3></div>' + prepHTML(f) + (arr('cachos').length ? '<button class="btn btn-sm btn-ghost" data-cachos>Ver en Cachos</button>' : '') + '</div>' +
      '<div class="nota-demo">💡 En la versión real: al inscribir una tinaja o sauna, Mantención recibe sola el aviso con la hora para encender.</div></div></div>';
  }

  function modalInscribir(amenId, hora) {
    var a = arr('amenidades').find(function (x) { return x.id === amenId; }), f = fechaSel();
    var sl = srvSlots(a, f).find(function (s) { return s.hora === hora; }) || { libre: a.cap };
    var rs = typeof reservasActivas === 'function' ? reservasActivas(f) : arr('reservas').filter(function (r) { return r.estado !== 'cancelada' && r.checkin <= f && f < r.checkout; });
    if (!rs.length) { toast('No hay huéspedes en casa ese día'); return; }
    var opts = rs.map(function (r) { return '<option value="' + r.id + '" data-pax="' + (r.pax || 1) + '">' + E(unidadNom(r.unidadId)) + ' · ' + E(r.nombreGrupo || '') + ' (' + (r.pax || 1) + ' pax)</option>'; }).join('');
    modal({
      titulo: E(a.emoji || '') + ' Inscribir en ' + a.nombre + ' · ' + hora + ' · ' + fmtFecha(f, 'corta'),
      html: '<div class="form-grid"><label>Huésped (en casa)<select id="srvR">' + opts + '</select></label><label>Personas (quedan ' + sl.libre + ' lugares)<input id="srvP" type="number" min="1" max="' + sl.libre + '" value="' + Math.min(sl.libre, rs[0].pax || 1) + '"></label><label>Nota<textarea id="srvN" rows="2" placeholder="Ej: aniversario, llevar champaña"></textarea></label></div>' + (a.prep ? '<p class="muted">Se avisará a Mantención para que lo deje listo.</p>' : ''),
      acciones: [{ label: 'Cancelar', clase: 'btn-ghost' }, {
        label: 'Inscribir', clase: 'btn-primary', onClick: function (r) {
          var px = +r.querySelector('#srvP').value || 0, cur = srvSlots(a, f).find(function (s) { return s.hora === hora; });
          if (px < 1) { toast('Indica las personas'); return false; }
          if (cur && px > cur.libre) { toast('Capacidad excedida: solo quedan ' + cur.libre + ' lugares'); return false; }
          if (!srvCrearInscripcion({ amenidadId: a.id, fecha: f, hora: hora, reservaId: r.querySelector('#srvR').value, pax: px, origen: 'recepcion', estado: 'confirmada', nota: r.querySelector('#srvN').value })) { toast('Ese horario se cruza con otra inscripción'); return false; }
          registrarActividad('🛎️', 'Recepción inscribió ' + a.nombre + ' ' + hora + ' (' + reservaNom(r.querySelector('#srvR').value) + ')');
          toast('Inscrito ✓' + (a.prep ? ' · cacho enviado a Mantención' : '')); render();
        }
      }]
    });
  }

  function modalVer(id) {
    var i = arr('inscripciones').find(function (x) { return x.id === id; }); if (!i) return;
    var a = arr('amenidades').find(function (x) { return x.id === i.amenidadId; }) || { nombre: i.amenidadId }, ro = soloLectura();
    var r = i.reservaId && typeof reservaPorId === 'function' ? reservaPorId(i.reservaId) : null;
    var g = r && typeof huespedPorId === 'function' ? huespedPorId(r.huespedId) : null;
    var c = typeof srvCachoDeInscripcion === 'function' ? srvCachoDeInscripcion(i.id) : null;
    var acc = [{ label: 'Cerrar', clase: 'btn-ghost' }];
    if (!ro && i.estado === 'pendiente') acc.push({ label: 'Confirmar', clase: 'btn-primary', onClick: function () { i.estado = 'confirmada'; if (a.prep && typeof srvCrearCachoPrep === 'function') srvCrearCachoPrep(i, a, r); guardar(); notificar({ para: 'admin', texto: 'Recepción confirmó ' + a.nombre + ' ' + i.hora, ico: '✅', vista: 'servicios' }); toast('Inscripción confirmada'); render(); } });
    if (!ro) acc.push({ label: 'Cancelar inscripción', clase: 'btn-danger', onClick: function () { i.estado = 'cancelada'; if (c && c.estado === 'pendiente') DB.cachos = DB.cachos.filter(function (x) { return x.id !== c.id; }); guardar(); registrarActividad('🛎️', 'Se canceló ' + a.nombre + ' ' + i.hora + ' (' + reservaNom(i.reservaId) + ')'); toast('Inscripción cancelada'); render(); } });
    modal({
      titulo: E(a.nombre) + ' · ' + i.hora,
      html: '<p><b>' + E(reservaNom(i.reservaId)) + '</b> · ' + E((r && r.nombreGrupo) || '') + '</p><p>' + (i.pax || 1) + ' personas · ' + fmtFecha(i.fecha, 'larga') + ' · origen ' + (OR[i.origen] || '') + ' ' + E(i.origen) + ' · <span class="badge ' + (i.estado === 'confirmada' ? 'b-ok' : 'b-warn') + '">' + E(i.estado) + '</span></p>' + (i.nota ? '<p class="muted">Nota: ' + E(i.nota) + '</p>' : '') + (c ? '<p>🔥 Preparación: ' + E(c.titulo) + ' · ' + E(c.estado || '') + '</p>' : '') + (g && typeof btnWA === 'function' ? '<p>' + btnWA(g.tel, 'Hola ' + g.nombre.split(' ')[0] + ', te confirmo tu ' + a.nombre + ' a las ' + i.hora + ' 🌿', 'Escribir al huésped') + '</p>' : ''),
      acciones: acc
    });
  }

  function bind(root) {
    onE(root, 'click', function (e) {
      var lb = e.target.closest('[data-listo]'); if (lb) { marcarListo(lb.getAttribute('data-listo')); render(); return; }
      var t = e.target.closest('[data-dia],[data-add],[data-ver],[data-cachos]'); if (!t) return;
      if (t.dataset.dia != null && t.hasAttribute('data-dia')) { UI.dia = +t.dataset.dia; render(); }
      else if (t.dataset.add) { var p = t.dataset.add.split('|'); modalInscribir(p[0], p[1]); }
      else if (t.dataset.ver) modalVer(t.dataset.ver);
      else if (t.hasAttribute('data-cachos')) { try { irA('cachos'); } catch (er) { toast('Vista Cachos no disponible'); } }
    });
  }

  registrarVista('servicios', { titulo: 'Servicios y actividades', ico: '♨️', orden: 25, grupo: 'Huéspedes', visible: function (u) { return puede('servicios_gestionar') || esRecep(u) || esMant(u); }, render: vistaServicios, bind: bind });

  registrarWidget('srv_prep', {
    orden: 12, visible: function (u) { return esMant(u) || puede('mantencion_ver'); },
    render: function () {
      var l = prepMant(H()).filter(function (p) { return !p.i.prepHecha; }).slice(0, 5);
      return '<div class="card"><div class="card-head"><h3>🔥 Por encender hoy</h3></div>' + (l.length ? l.map(function (p) { return prepFila(p, true); }).join('') : '<div class="muted">Nada por preparar 🌿</div>') + '<button class="btn btn-sm btn-ghost" data-irsrv>Ver todo</button></div>';
    },
    bind: function (root) {
      root.addEventListener('click', function (e) {
        var lb = e.target.closest('[data-listo]'); if (lb) { marcarListo(lb.getAttribute('data-listo')); render(); return; }
        if (e.target.closest('[data-irsrv]')) irA('servicios');
      });
    }
  });

  registrarWidget('srv_hoy', {
    orden: 14, visible: function (u) { return esRecep(u) || puede('servicios_gestionar') || esAdm(); },
    render: function () {
      var l = arr('inscripciones').filter(function (i) { return i.fecha === H() && i.estado !== 'cancelada'; }).sort(function (a, b) { return a.hora < b.hora ? -1 : 1; });
      var ms = l.slice(0, 6).map(function (i) {
        var a = arr('amenidades').find(function (x) { return x.id === i.amenidadId; }) || { nombre: i.amenidadId, emoji: '✨' };
        return '<div class="srv-hoy-l"><b>' + E(i.hora) + '</b> ' + E(a.emoji || '') + ' ' + E(a.nombre) + ' <span class="muted">· ' + E(reservaNom(i.reservaId)) + ' · ' + (i.pax || 1) + 'p</span></div>';
      }).join('');
      return '<div class="card"><div class="card-head"><h3>♨️ Servicios de hoy</h3></div>' + (ms || '<div class="muted">Sin inscripciones hoy</div>') + (l.length > 6 ? '<div class="muted">+' + (l.length - 6) + ' más</div>' : '') + '<button class="btn btn-sm btn-ghost" data-irsrv>Ver servicios</button></div>';
    },
    bind: function (root) { var b = root.querySelector('[data-irsrv]'); if (b) b.onclick = function () { irA('servicios'); }; }
  });
})();
