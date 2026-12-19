/* Turnos y días libres — matriz semanal, cobertura vs demanda, propuesta automática, practicantes multi-rol */
(function () {
  'use strict';

  var DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  var DIAS3 = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  var AREAS_T = ['recepcion', 'cocina', 'limpieza', 'mantencion', 'lavanderia'];
  var AREA_INFO = {
    recepcion: { label: 'Recepción', ico: '🛎️' }, cocina: { label: 'Cocina', ico: '🍳' }, limpieza: { label: 'Limpieza', ico: '🧹' },
    mantencion: { label: 'Mantención', ico: '🛠️' }, lavanderia: { label: 'Lavandería', ico: '🧺' }
  };
  var st = { tab: 'sem', off: 0, log: {}, nf: '', nn: '', ne: { cocina: 0, limpieza: 0 } };

  function ai(a) { try { if (typeof AREAS !== 'undefined' && AREAS && AREAS[a]) return AREAS[a]; } catch (e) {} return AREA_INFO[a] || { label: a, ico: '📌' }; }
  function pd(f) { return new Date(f + 'T12:00:00'); }
  function ymd(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function dowOf(f) { return (pd(f).getDay() + 6) % 7; }
  function lunesDe(f) { return addDias(f, -dowOf(f)); }
  function gestor() { try { return !!puede('turnos_gestionar'); } catch (e) { return false; } }
  function equipo() { return ((typeof DB !== 'undefined' && DB.staff) || []).filter(function (s) { return s.tipo !== 'admin'; }); }
  function miId() { return (typeof usuario !== 'undefined' && usuario) ? usuario.id : null; }
  function primerNombre(s) { return String(s.nombre || '').split(' ')[0]; }
  function pax(f) { try { return typeof paxEnCasa === 'function' ? (paxEnCasa(f) || 0) : 0; } catch (e) { return 0; } }
  function tw() { if (!DB.turnosSemana) DB.turnosSemana = {}; return DB.turnosSemana; }
  function esPract(s) { return s.tipo === 'practicante'; }
  function rolesDe(s) { return (s.roles && s.roles.length) ? s.roles : [s.area]; }

  function nextDate(m, d) {
    var y = pd(hoy()).getFullYear(), f = y + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0');
    return f < hoy() ? (y + 1) + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0') : f;
  }

  /* ---------- Semillas ---------- */
  semilla('demanda', function () {
    return {
      cocina: [2, 2, 2, 2, 3, 3, 3], limpieza: [2, 2, 2, 2, 3, 3, 2], recepcion: [1, 1, 1, 1, 2, 2, 1],
      mantencion: [1, 1, 1, 1, 1, 1, 1], lavanderia: [1, 1, 1, 1, 1, 1, 1]
    };
  });
  semilla('diasEspeciales', function () {
    return [
      { fecha: addDias(hoy(), 5), nombre: 'Grupo de pesca (12 pax)', extra: { cocina: 1, limpieza: 1 } },
      { fecha: nextDate(12, 24), nombre: 'Nochebuena', extra: { cocina: 1 } },
      { fecha: nextDate(12, 25), nombre: 'Navidad', extra: { cocina: 1, limpieza: 1 } },
      { fecha: nextDate(12, 31), nombre: 'Año Nuevo (cena de gala)', extra: { cocina: 1, limpieza: 1, recepcion: 1 } },
      { fecha: nextDate(1, 1), nombre: 'Año Nuevo · check-outs', extra: { limpieza: 1, lavanderia: 1 } }
    ];
  });
  semilla('turnosSemana', function () { return {}; });

  /* ---------- Modelo ---------- */
  function libreDe(s, ws) {
    var w = tw()[ws]; var o = w && w[s.id];
    if (o && Object.prototype.hasOwnProperty.call(o, 'libre')) return o.libre;
    return typeof s.diaLibre === 'number' ? s.diaLibre : null;
  }
  function rolDe(s, ws, d) {
    if (!esPract(s)) return s.area;
    var w = tw()[ws]; var o = w && w[s.id];
    var r = o && o.roles && o.roles[d];
    return (r && rolesDe(s).indexOf(r) >= 0) ? r : rolesDe(s)[0];
  }
  function setLibre(s, ws, d) { var w = tw(); w[ws] = w[ws] || {}; w[ws][s.id] = w[ws][s.id] || {}; w[ws][s.id].libre = d; }
  function setRol(s, ws, d, a) { var w = tw(); w[ws] = w[ws] || {}; w[ws][s.id] = w[ws][s.id] || {}; w[ws][s.id].roles = w[ws][s.id].roles || {}; w[ws][s.id].roles[d] = a; }

  window.turnoLibre = function (staffId, fecha) {
    var s = ((DB.staff || []).filter(function (x) { return x.id === staffId; }))[0]; if (!s) return false;
    return libreDe(s, lunesDe(fecha)) === dowOf(fecha);
  };

  function demanda(area, f) {
    var base = ((DB.demanda || {})[area] || [])[dowOf(f)] || 0, razones = [], n = base;
    (DB.diasEspeciales || []).forEach(function (e) {
      if (e.fecha === f && e.extra && e.extra[area]) { n += e.extra[area]; razones.push('+' + e.extra[area] + ' por ' + e.nombre); }
    });
    var p = pax(f);
    if (p > 20 && (area === 'limpieza' || area === 'cocina')) { n += 1; razones.push('+1 porque hay ' + p + ' personas en casa (más de 20)'); }
    return { n: n, base: base, razones: razones };
  }
  function diaInfo(ws, d) {
    var f = addDias(ws, d), cov = {}, trab = [], libres = [];
    AREAS_T.forEach(function (a) { cov[a] = 0; });
    equipo().forEach(function (s) {
      if (libreDe(s, ws) === d) { libres.push(s); return; }
      trab.push(s); var r = rolDe(s, ws, d); cov[r] = (cov[r] || 0) + 1;
    });
    var dem = {}; AREAS_T.forEach(function (a) { dem[a] = demanda(a, f); });
    return { f: f, cov: cov, dem: dem, trab: trab, libres: libres };
  }
  function nivel(cov, dem) { return cov < dem ? 'falta' : (cov === dem ? 'justo' : 'ok'); }

  /* ---------- Propuesta automática ---------- */
  function proponer(ws) {
    var log = [], team = equipo();
    var planta = team.filter(function (s) { return !esPract(s); }), practs = team.filter(esPract);
    var cov = {}, dem = {}, libresArea = {};
    AREAS_T.forEach(function (a) { cov[a] = [0, 0, 0, 0, 0, 0, 0]; dem[a] = []; libresArea[a] = [0, 0, 0, 0, 0, 0, 0]; });
    for (var d = 0; d < 7; d++) AREAS_T.forEach(function (a) { dem[a][d] = demanda(a, addDias(ws, d)).n; });
    planta.forEach(function (s) { for (var d2 = 0; d2 < 7; d2++) cov[s.area][d2]++; });
    // practicantes: contados al final
    var w = tw(); w[ws] = {};
    var pref = function (s) { var p = s.prefLibre; return Array.isArray(p) ? p : (typeof p === 'number' ? [p] : []); };
    // planta: primero quienes tienen preferencia, luego las áreas con menos gente
    var orden = planta.slice().sort(function (a, b) {
      var pa = pref(a).length ? 0 : 1, pb = pref(b).length ? 0 : 1; if (pa !== pb) return pa - pb;
      var ca = planta.filter(function (x) { return x.area === a.area; }).length, cb = planta.filter(function (x) { return x.area === b.area; }).length;
      return ca - cb;
    });
    var totDemDia = function (d3) { var t = 0; AREAS_T.forEach(function (a) { t += dem[a][d3]; }); return t; };
    orden.forEach(function (s) {
      var a = s.area, mejor = -1, mejorSlack = -99, motivo = '', cands = [];
      for (var d4 = 0; d4 < 7; d4++) { if (libresArea[a][d4] < 2) cands.push(d4); }
      if (!cands.length) cands = [0, 1, 2, 3, 4, 5, 6];
      var slack = function (d5) { return cov[a][d5] - 1 - dem[a][d5]; };
      var pf = pref(s).filter(function (x) { return cands.indexOf(x) >= 0 && slack(x) >= 0; });
      if (pf.length) { mejor = pf.sort(function (x, y) { return slack(y) - slack(x); })[0]; motivo = 'respeta su preferencia y no deja a ' + ai(a).label + ' corta'; }
      else {
        cands.forEach(function (d6) {
          var sl = slack(d6) * 10 - totDemDia(d6) * 0.1; // mayor holgura, y entre iguales el día más liviano
          if (sl > mejorSlack) { mejorSlack = sl; mejor = d6; }
        });
        motivo = slack(mejor) >= 0 ? 'día de menor demanda en ' + ai(a).label + (dem[a][mejor] <= 1 ? '' : ' (queda con holgura)') : 'no hay un día sin déficit; se eligió el menos malo (lo cubre un practicante)';
        if (pref(s).length) motivo += ' (su preferencia dejaba ' + ai(a).label + ' sin gente)';
      }
      setLibre(s, ws, mejor); cov[a][mejor]--; libresArea[a][mejor]++;
      log.push('✅ ' + primerNombre(s) + ' libre el ' + DIAS[mejor].toLowerCase() + ': ' + motivo + '.');
    });
    // practicantes: día libre donde hay más holgura total, luego rol por día según déficit
    practs.forEach(function (s) {
      var rs = rolesDe(s), mejor = 0, mejorV = -999;
      for (var d7 = 0; d7 < 7; d7++) {
        var v = 0; AREAS_T.forEach(function (a) { v += Math.min(cov[a][d7] - dem[a][d7], 2); });
        if (v > mejorV) { mejorV = v; mejor = d7; }
      }
      setLibre(s, ws, mejor);
      var cubre = [];
      for (var d8 = 0; d8 < 7; d8++) {
        if (d8 === mejor) continue;
        var rr = rs[0], peor = 999;
        rs.forEach(function (a) { var sl = cov[a][d8] - dem[a][d8]; if (sl < peor) { peor = sl; rr = a; } });
        setRol(s, ws, d8, rr); cov[rr][d8]++;
        if (peor < 0) cubre.push(DIAS3[d8] + ' → ' + ai(rr).label);
      }
      log.push('🎓 ' + primerNombre(s) + ' (practicante) libre el ' + DIAS[mejor].toLowerCase() + ': semana con más holgura general.' + (cubre.length ? ' Cubre déficits: ' + cubre.join(', ') + '.' : ''));
    });
    var faltas = [];
    for (var d9 = 0; d9 < 7; d9++) AREAS_T.forEach(function (a) { if (cov[a][d9] < dem[a][d9]) faltas.push(ai(a).label + ' el ' + DIAS[d9].toLowerCase() + ' (faltan ' + (dem[a][d9] - cov[a][d9]) + ')'); });
    log.push(faltas.length ? '⚠️ Quedan déficits: ' + faltas.join('; ') + '. Habría que pedir refuerzo o subir un practicante más.' : '🎉 Todas las áreas quedan cubiertas toda la semana.');
    guardar();
    return log;
  }

  /* ---------- UI ---------- */
  function semanaActual() { return addDias(lunesDe(hoy()), st.off * 7); }
  function tituloSemana(ws) { return 'Semana del ' + fmtFecha(ws, 'corta') + ' al ' + fmtFecha(addDias(ws, 6), 'corta'); }

  function celda(s, ws, d) {
    var libre = libreDe(s, ws) === d, f = addDias(ws, d), hoyC = f === hoy();
    if (libre) return '<td class="tur-c tur-libre' + (hoyC ? ' tur-hoy' : '') + '" data-s="' + esc(s.id) + '" data-d="' + d + '">LIBRE</td>';
    var r = rolDe(s, ws, d), a = ai(r), h = s.horario || {};
    var hor = (h.inicio || '') + (h.fin ? '–' + h.fin : '');
    return '<td class="tur-c tur-trab tur-a-' + esc(r) + (hoyC ? ' tur-hoy' : '') + '" data-s="' + esc(s.id) + '" data-d="' + d + '"><div class="tur-ar">' + a.ico + ' ' + esc(a.label) + '</div><div class="tur-hor">' + esc(hor) + '</div></td>';
  }
  function textoTurno(s, ws) {
    var l = [];
    for (var d = 0; d < 7; d++) l.push(DIAS3[d] + ' ' + fmtFecha(addDias(ws, d), 'corta') + ': ' + (libreDe(s, ws) === d ? 'libre' : ai(rolDe(s, ws, d)).label + ' ' + ((s.horario || {}).inicio || '') + '-' + ((s.horario || {}).fin || '')));
    return 'Hola ' + primerNombre(s) + ', tu turno de la ' + tituloSemana(ws).toLowerCase() + ':\n' + l.join('\n') + '\n¡Gracias!';
  }

  function tabSemana() {
    var ws = semanaActual(), g = gestor(), team = equipo();
    var h = '<div class="card tur-bar"><div class="row"><button class="btn btn-sm" data-ta="prev">‹</button><b>' + esc(tituloSemana(ws)) + '</b><button class="btn btn-sm" data-ta="next">›</button>' +
      '<button class="btn btn-sm btn-ghost" data-ta="hoy">Esta semana</button><button class="btn btn-sm btn-ghost" data-ta="sig">Próxima semana</button><span class="spacer"></span>' +
      (g ? '<button class="btn btn-primary" data-ta="auto">✨ Proponer días libres automáticamente</button>' : '') + '</div></div>';
    if (st.log[ws]) h += '<div class="card tur-log"><div class="card-head">🧠 Así lo pensé <button class="btn btn-sm btn-ghost" data-ta="cerrarlog">cerrar</button></div><ul>' + st.log[ws].map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul></div>';
    h += '<div class="card tur-mat-w"><table class="tur-mat"><thead><tr><th>Persona</th>' + DIAS.map(function (n, d) { var f = addDias(ws, d); return '<th class="' + (f === hoy() ? 'tur-hoy-h' : '') + '">' + DIAS3[d] + '<div class="muted">' + esc(fmtFecha(f, 'corta')) + '</div></th>'; }).join('') + '<th></th></tr></thead><tbody>';
    team.forEach(function (s) {
      var nlibres = libreDe(s, ws) === null ? 0 : 1;
      h += '<tr class="' + (s.id === miId() ? 'tur-yo' : '') + '"><th class="tur-persona"><span class="avatar-sm" style="background:' + esc(s.color || '#5E5F61') + '">' + esc(s.iniciales || '') + '</span> <div><b>' + esc(s.nombre) + '</b><div class="muted">' + (esPract(s) ? '🎓 Practicante · ' + rolesDe(s).map(function (r) { return ai(r).ico; }).join('') : esc(ai(s.area).label)) + (nlibres ? '' : ' · <span class="tur-warn">sin libre</span>') + '</div></div></th>';
      for (var d = 0; d < 7; d++) h += celda(s, ws, d);
      h += '<td>' + (s.tel ? btnWA(s.tel, textoTurno(s, ws), '📲') : '') + '</td></tr>';
    });
    // cobertura
    h += '</tbody><tfoot><tr class="tur-sep"><th colspan="9">Cobertura vs demanda (quienes trabajan / personas necesarias)</th></tr>';
    var infos = []; for (var dd = 0; dd < 7; dd++) infos.push(diaInfo(ws, dd));
    AREAS_T.forEach(function (a) {
      h += '<tr><th class="tur-persona">' + ai(a).ico + ' ' + esc(ai(a).label) + '</th>';
      infos.forEach(function (inf) {
        var c = inf.cov[a] || 0, dm = inf.dem[a], nv = nivel(c, dm.n);
        h += '<td class="tur-cov tur-' + nv + '" title="' + esc(dm.razones.join(' · ') || 'Demanda base del día') + '">' + c + ' / ' + dm.n + (dm.razones.length ? ' *' : '') + '</td>';
      });
      h += '<td></td></tr>';
    });
    h += '</tfoot></table></div>';
    var rz = [];
    infos.forEach(function (inf, d) { AREAS_T.forEach(function (a) { inf.dem[a].razones.forEach(function (r) { rz.push(DIAS[d] + ' · ' + ai(a).label + ': ' + r); }); }); });
    if (rz.length) h += '<div class="card tur-razon"><div class="card-head">* ¿Por qué cambia la demanda?</div><ul>' + rz.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul></div>';
    h += '<div class="tur-leyenda"><span class="tur-cov tur-ok">Sobra gente</span><span class="tur-cov tur-justo">Justo</span><span class="tur-cov tur-falta">Falta gente</span></div>';
    h += '<div class="nota-demo">💡 En la versión real: cada persona ve su turno en su teléfono y recibe aviso por WhatsApp cuando cambia. Aquí el botón 📲 abre el mensaje listo.' + (g ? ' Haz clic en una celda para cambiar el día libre o el rol del practicante.' : '') + '</div>';
    return h;
  }

  function tabDemanda() {
    var g = gestor(), D = DB.demanda || {};
    var h = '<div class="card"><div class="card-head">👥 Demanda base: personas necesarias por área y día</div><div style="overflow-x:auto"><table class="table tur-dem"><thead><tr><th>Área</th>' + DIAS3.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr></thead><tbody>';
    AREAS_T.forEach(function (a) {
      h += '<tr><th>' + ai(a).ico + ' ' + esc(ai(a).label) + '</th>';
      for (var d = 0; d < 7; d++) {
        var v = (D[a] || [])[d] || 0;
        h += '<td class="tur-dcell">' + (g ? '<button class="btn btn-sm" data-td="' + a + ':' + d + ':-1">−</button>' : '') + '<b>' + v + '</b>' + (g ? '<button class="btn btn-sm" data-td="' + a + ':' + d + ':1">＋</button>' : '') + '</td>';
      }
      h += '</tr>';
    });
    h += '</tbody></table></div><p class="muted">Regla automática: si hay más de 20 personas en casa, se suma +1 en cocina y limpieza ese día.</p></div>';
    h += '<div class="card"><div class="card-head">🎉 Días especiales (necesitan más ayuda)</div>';
    var esp = (DB.diasEspeciales || []).slice().sort(function (a, b) { return a.fecha < b.fecha ? -1 : 1; });
    h += esp.length ? '<table class="table"><thead><tr><th>Fecha</th><th>Qué pasa</th><th>Gente extra</th><th></th></tr></thead><tbody>' + esp.map(function (e, i) {
      return '<tr><td>' + esc(fmtFecha(e.fecha, 'corta')) + ' <span class="muted">' + DIAS3[dowOf(e.fecha)] + '</span></td><td>' + esc(e.nombre) + '</td><td>' + Object.keys(e.extra || {}).map(function (k) { return '<span class="badge b-info">' + ai(k).ico + ' +' + e.extra[k] + '</span>'; }).join(' ') + '</td><td>' + (g ? '<button class="btn btn-sm btn-ghost" data-te="' + DB.diasEspeciales.indexOf(e) + '">Quitar</button>' : '') + '</td></tr>';
    }).join('') + '</tbody></table>' : '<div class="empty">Sin días especiales.</div>';
    if (g) {
      h += '<div class="form-grid tur-add"><label>Fecha<input type="date" id="turEF" value="' + addDias(hoy(), 7) + '"></label><label>Nombre<input id="turEN" placeholder="Ej: Grupo de rafting 14 pax"></label>' +
        '<div class="row">' + AREAS_T.map(function (a) { return '<label class="tur-ex">' + ai(a).ico + ' +<input type="number" min="0" max="5" value="0" data-ex="' + a + '"></label>'; }).join('') + '</div>' +
        '<button class="btn btn-primary" data-te="add">＋ Agregar día especial</button></div>';
    }
    h += '</div>';
    if (g) {
      h += '<div class="card"><div class="card-head">❤️ Preferencia de día libre (opcional)</div><div class="tur-prefs">' + equipo().map(function (s) {
        var p = Array.isArray(s.prefLibre) ? s.prefLibre[0] : s.prefLibre;
        return '<label>' + esc(primerNombre(s)) + '<select data-tp="' + esc(s.id) + '"><option value="">Sin preferencia</option>' + DIAS.map(function (n, d) { return '<option value="' + d + '"' + (p === d ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label>';
      }).join('') + '</div></div>';
    }
    return h;
  }

  function tabPract() {
    var g = gestor(), ps = equipo().filter(esPract);
    var h = '<div class="card"><div class="card-head">🎓 Practicantes: pueden cubrir más de un rol</div><p class="muted">Marca en qué áreas puede ayudar cada practicante. Al proponer turnos, se les asigna cada día donde más falta hace.</p>';
    h += ps.length ? ps.map(function (s) {
      return '<div class="tur-pr"><div class="tur-pr-n"><span class="avatar-sm" style="background:' + esc(s.color || '#5E5F61') + '">' + esc(s.iniciales || '') + '</span> <b>' + esc(s.nombre) + '</b></div><div class="tur-chips">' + AREAS_T.map(function (a) {
        var on = rolesDe(s).indexOf(a) >= 0;
        return '<button class="chip tur-chip' + (on ? ' on' : '') + '" ' + (g ? 'data-tr="' + esc(s.id) + ':' + a + '"' : 'disabled') + '>' + ai(a).ico + ' ' + esc(ai(a).label) + (on ? ' ✓' : '') + '</button>';
      }).join('') + '</div></div>';
    }).join('') : '<div class="empty">No hay practicantes en el equipo.</div>';
    return h + '</div>';
  }

  function esAdm() { if (typeof esAdminU === 'function') { try { return !!esAdminU(); } catch (e) {} } return !!usuario && usuario.tipo === 'admin'; }
  function miHorario() {
    var s = ((DB.staff || []).filter(function (x) { return x.id === miId(); }))[0];
    if (!s) return '<div class="tur-root"><div class="view-head"><div class="vh-txt"><h2>📅 Mi horario</h2></div></div><div class="empty">Sin horario asignado</div></div>';
    var ws = lunesDe(hoy()), lib = libreDe(s, ws), h = s.horario || {}, hor = h.inicio ? h.inicio + '–' + (h.fin || '') : '';
    var prox = null;
    for (var d = dowOf(hoy()); d < 7; d++) if (lib === d) { prox = addDias(ws, d); break; }
    if (!prox) { var l2 = libreDe(s, addDias(ws, 7)); if (typeof l2 === 'number') prox = addDias(ws, 7 + l2); }
    var out = '<div class="tur-root"><div class="view-head"><div class="vh-txt"><h2>📅 Mi horario</h2></div></div>';
    if (prox) out += '<div class="card tur-m-prox">🌿 Tu próximo día libre: <b>' + DIAS[dowOf(prox)] + ' ' + esc(fmtFecha(prox, 'corta')) + '</b></div>';
    out += '<div class="tur-m-lista">';
    for (var i = 0; i < 7; i++) {
      var f = addDias(ws, i), libre = lib === i;
      out += '<div class="card tur-m-fila' + (f === hoy() ? ' tur-m-hoy' : '') + (libre ? ' tur-m-libre' : '') + '"><b>' + DIAS[i] + '</b> <span class="muted">' + esc(fmtFecha(f, 'corta')) + '</span><span class="tur-m-h">' + (libre ? 'Libre 🌿' : esc(hor || 'Turno normal')) + '</span></div>';
    }
    return out + '</div></div>';
  }

  function renderVista() {
    if (!gestor() && !esAdm()) return miHorario();
    var tabs = [['sem', '📅 Semana'], ['dem', '📊 Demanda y días especiales'], ['pra', '🎓 Practicantes']];
    var h = '<div class="view-head"><div class="vh-txt"><h2>📅 Turnos y días libres</h2><p>Cada persona tiene 1 día libre por semana; el sistema cuida que nunca falte gente donde más se necesita.</p></div></div>';
    h += '<div class="tabs">' + tabs.map(function (t) { return '<button class="tab' + (st.tab === t[0] ? ' active' : '') + '" data-tt="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
    h += st.tab === 'dem' ? tabDemanda() : st.tab === 'pra' ? tabPract() : tabSemana();
    return '<div class="tur-root">' + h + '</div>';
  }

  function bindVista(root) {
    root.addEventListener('click', function (e) {
      var t = e.target.closest('[data-tt]'); if (t) { st.tab = t.getAttribute('data-tt'); render(); return; }
      var a = e.target.closest('[data-ta]');
      if (a) {
        var k = a.getAttribute('data-ta'), ws = semanaActual();
        if (k === 'prev') st.off--; else if (k === 'next') st.off++; else if (k === 'hoy') st.off = 0; else if (k === 'sig') st.off = 1;
        else if (k === 'cerrarlog') delete st.log[ws];
        else if (k === 'auto') {
          st.log[ws] = proponer(ws); registrarActividad('📅', 'Se propusieron los días libres de la ' + tituloSemana(ws).toLowerCase());
          toast('✨ Propuesta lista: revisa el razonamiento');
        }
        render(); return;
      }
      var td = e.target.closest('[data-td]');
      if (td && gestor()) { var p = td.getAttribute('data-td').split(':'); DB.demanda = DB.demanda || {}; DB.demanda[p[0]] = DB.demanda[p[0]] || [1, 1, 1, 1, 1, 1, 1]; DB.demanda[p[0]][+p[1]] = Math.max(0, (DB.demanda[p[0]][+p[1]] || 0) + (+p[2])); guardar(); render(); return; }
      var te = e.target.closest('[data-te]');
      if (te && gestor()) {
        var v = te.getAttribute('data-te');
        if (v === 'add') {
          var f = (document.getElementById('turEF') || {}).value, n = ((document.getElementById('turEN') || {}).value || '').trim();
          if (!f || !n) { toast('Falta la fecha o el nombre'); return; }
          var ex = {}; root.querySelectorAll('[data-ex]').forEach(function (i) { var x = parseInt(i.value, 10) || 0; if (x > 0) ex[i.getAttribute('data-ex')] = x; });
          DB.diasEspeciales = DB.diasEspeciales || []; DB.diasEspeciales.push({ fecha: f, nombre: n, extra: ex }); guardar();
          registrarActividad('🎉', 'Día especial agregado: ' + n + ' (' + fmtFecha(f, 'corta') + ')'); toast('🎉 Día especial agregado');
        } else { DB.diasEspeciales.splice(+v, 1); guardar(); toast('Día especial quitado'); }
        render(); return;
      }
      var tr = e.target.closest('[data-tr]');
      if (tr && gestor()) {
        var q = tr.getAttribute('data-tr').split(':'), s = equipo().filter(function (x) { return x.id === q[0]; })[0]; if (!s) return;
        var rs = rolesDe(s).slice(), i = rs.indexOf(q[1]);
        if (i >= 0) { if (rs.length === 1) { toast('Debe poder cubrir al menos un rol'); return; } rs.splice(i, 1); } else rs.push(q[1]);
        s.roles = rs; guardar(); toast(primerNombre(s) + ' ahora cubre: ' + rs.map(function (r) { return ai(r).label; }).join(', ')); render(); return;
      }
      var c = e.target.closest('.tur-c');
      if (c && gestor()) { editarCelda(c.getAttribute('data-s'), +c.getAttribute('data-d')); }
    });
    root.addEventListener('change', function (e) {
      var id = e.target.getAttribute && e.target.getAttribute('data-tp');
      if (id) { var s = equipo().filter(function (x) { return x.id === id; })[0]; if (s) { s.prefLibre = e.target.value === '' ? null : parseInt(e.target.value, 10); guardar(); toast('Preferencia guardada'); } }
    });
  }

  function editarCelda(sid, d) {
    var s = equipo().filter(function (x) { return x.id === sid; })[0]; if (!s) return;
    var ws = semanaActual(), f = addDias(ws, d), actual = libreDe(s, ws), esLibre = actual === d;
    var wid = 'turCelda';
    var html = '<div id="' + wid + '"><p>' + esc(s.nombre) + ' · <b>' + DIAS[d] + ' ' + esc(fmtFecha(f, 'corta')) + '</b></p>';
    if (esLibre) html += '<p>Este es su día libre de la semana. Cada persona debe tener exactamente 1: para cambiarlo, haz clic en el día que quieres dejar libre.</p>';
    else {
      html += '<p>' + (actual === null ? 'Aún no tiene día libre esta semana.' : 'Hoy su libre es el <b>' + DIAS[actual].toLowerCase() + '</b>; si lo mueves aquí, se libera ese día.') + '</p>';
      var mismo = equipo().filter(function (x) { return x.id !== s.id && x.area === s.area && libreDe(x, ws) === d; }).length;
      if (mismo >= 2) html += '<p class="tur-warn">⚠️ Ya hay ' + mismo + ' personas de ' + esc(ai(s.area).label) + ' libres ese día.</p>';
      var inf = diaInfo(ws, d), r = rolDe(s, ws, d);
      if (inf.cov[r] - 1 < inf.dem[r].n) html += '<p class="tur-warn">⚠️ Si queda libre, ' + esc(ai(r).label) + ' quedará con ' + (inf.cov[r] - 1) + ' de ' + inf.dem[r].n + ' personas.</p>';
      html += '<button class="btn btn-primary" data-tc="libre">🏖️ Dejar libre el ' + DIAS[d].toLowerCase() + '</button>';
    }
    if (esPract(s) && !esLibre) {
      html += '<h4>Rol que cubre este día</h4><div class="tur-chips">' + rolesDe(s).map(function (a) { return '<button class="chip tur-chip' + (rolDe(s, ws, d) === a ? ' on' : '') + '" data-tc="rol:' + a + '">' + ai(a).ico + ' ' + esc(ai(a).label) + '</button>'; }).join('') + '</div>';
    }
    html += '</div>';
    modal({ titulo: 'Turno · ' + primerNombre(s), html: html, ancho: 440, acciones: [{ label: 'Cerrar', clase: 'btn-ghost' }] });
    function del(ev) {
      var r = document.getElementById(wid); if (!r) { document.removeEventListener('click', del); return; }
      if (!r.contains(ev.target)) return;
      var b = ev.target.closest('[data-tc]'); if (!b) return;
      var k = b.getAttribute('data-tc');
      if (k === 'libre') {
        setLibre(s, ws, d); guardar(); toast('🏖️ ' + primerNombre(s) + ' libre el ' + DIAS[d].toLowerCase() + (actual !== null && actual !== d ? ' (antes: ' + DIAS[actual].toLowerCase() + ')' : ''));
        notificar({ para: s.id, texto: 'Tu día libre de la ' + tituloSemana(ws).toLowerCase() + ' es el ' + DIAS[d].toLowerCase(), ico: '🏖️', vista: 'turnos' });
        registrarActividad('📅', primerNombre(s) + ' quedó libre el ' + DIAS[d].toLowerCase());
        document.removeEventListener('click', del); cerrarModal(); render();
      } else if (k.indexOf('rol:') === 0) {
        setRol(s, ws, d, k.slice(4)); guardar(); toast(primerNombre(s) + ' cubre ' + ai(k.slice(4)).label + ' el ' + DIAS[d].toLowerCase());
        document.removeEventListener('click', del); cerrarModal(); render();
      }
    }
    document.addEventListener('click', del);
  }

  registrarVista('turnos', {
    titulo: 'Turnos y días libres', ico: '📅', orden: 10, grupo: 'Equipo',
    visible: function (u) { try { return !!puede('turnos_ver'); } catch (e) { return false; } },
    render: renderVista, bind: bindVista
  });

  /* ---------- Widget ---------- */
  registrarWidget('turnos', {
    orden: 40,
    visible: function (u) { return !!u && u.rol !== 'huesped' && u.tipo === 'admin'; },
    render: function () {
      var ws = lunesDe(hoy()), d = dowOf(hoy()), inf = diaInfo(ws, d);
      var faltan = AREAS_T.filter(function (a) { return inf.cov[a] < inf.dem[a].n; }).map(function (a) { return (inf.dem[a].n - inf.cov[a]) + ' en ' + ai(a).label; });
      return '<div class="card tur-widget"><div class="card-head">📅 Turnos de hoy</div><p>Hoy trabajan <b>' + inf.trab.length + '</b> · libres: ' + (inf.libres.length ? inf.libres.map(function (s) { return esc(primerNombre(s)); }).join(', ') : 'nadie') + '</p>' +
        (faltan.length ? '<p class="tur-warn">⚠️ Faltan ' + esc(faltan.join(', ')) + '</p>' : '<p class="tur-okk">✅ Todas las áreas cubiertas</p>') + '<button class="btn btn-sm btn-primary" data-wtur="ir">Ver turnos</button></div>';
    },
    bind: function (root) { root.addEventListener('click', function (e) { if (e.target.closest('[data-wtur]')) irA('turnos'); }); }
  });
})();
