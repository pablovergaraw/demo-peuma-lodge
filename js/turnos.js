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
  var st = { tab: 'sem', off: null, moff: null, prop: null, nf: '', nn: '', ne: { cocina: 0, limpieza: 0 } };
  var OV = null; // propuesta en vista previa (solo mientras se dibuja la grilla)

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
      cocina: [2, 2, 2, 2, 2, 3, 2], limpieza: [2, 2, 2, 2, 2, 3, 2], recepcion: [1, 1, 1, 1, 2, 2, 1],
      mantencion: [1, 1, 1, 1, 1, 1, 1], lavanderia: [1, 1, 1, 1, 1, 1, 1]
    };
  });
  semilla('diasEspeciales', function () {
    return [
      { fecha: addDias(hoy(), 10), nombre: 'Grupo de pesca (12 pax)', extra: { cocina: 1 } },
      { fecha: nextDate(12, 24), nombre: 'Nochebuena', extra: { recepcion: 1 } },
      { fecha: nextDate(12, 25), nombre: 'Navidad', extra: { cocina: 1, limpieza: 1 } },
      { fecha: nextDate(12, 31), nombre: 'Año Nuevo (cena de gala)', extra: { cocina: 1, limpieza: 1, recepcion: 1 } },
      { fecha: nextDate(1, 1), nombre: 'Año Nuevo · check-outs', extra: { limpieza: 1, lavanderia: 1 } }
    ];
  });
  semilla('turnosSemana', function () { return {}; });

  /* ---------- Modelo ---------- */
  function libreReal(s, ws) {
    var w = tw()[ws]; var o = w && w[s.id];
    if (o && Object.prototype.hasOwnProperty.call(o, 'libre')) return o.libre;
    return typeof s.diaLibre === 'number' ? s.diaLibre : null;
  }
  function libreDe(s, ws) {
    if (OV && OV.ws === ws && typeof OV.libre[s.id] === 'number') return OV.libre[s.id];
    return libreReal(s, ws);
  }
  function rolDe(s, ws, d) {
    if (!esPract(s)) return s.area;
    if (OV && OV.ws === ws && OV.roles[s.id] && OV.roles[s.id][d] && rolesDe(s).indexOf(OV.roles[s.id][d]) >= 0) return OV.roles[s.id][d];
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
    if (p > 25 && (area === 'limpieza' || area === 'cocina')) { n += 1; razones.push('+1 porque hay ' + p + ' personas en casa (más de 25)'); }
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

  /* ---------- Propuesta automática (vista previa; no guarda nada hasta "Aplicar") ---------- */
  function proponer(ws) {
    var team = equipo(), hd = hoy();
    var planta = team.filter(function (s) { return !esPract(s); }), practs = team.filter(esPract);
    var dem = {}, esp = [], tot = [];
    AREAS_T.forEach(function (a) { dem[a] = []; });
    for (var d = 0; d < 7; d++) {
      var f = addDias(ws, d), t = 0, ee = [];
      AREAS_T.forEach(function (a) { var n = demanda(a, f).n; dem[a][d] = n; t += n; });
      (DB.diasEspeciales || []).forEach(function (e) { if (e.fecha === f) ee.push(e.nombre); });
      tot[d] = t; esp[d] = ee;
    }
    var primero = 0; while (primero < 7 && addDias(ws, primero) < hd) primero++; // primer día que aún no pasó
    var pref = function (s) { var p = s.prefLibre; return Array.isArray(p) ? p : (typeof p === 'number' ? [p] : []); };
    var fijo = {}; // quien ya tuvo su libre en un día pasado de esta semana lo conserva
    team.forEach(function (s) { var l = libreDe(s, ws); if (typeof l === 'number' && l < primero) fijo[s.id] = l; });
    var libres = team.filter(function (s) { return fijo[s.id] === undefined; });
    var dias = []; for (var k = primero; k < 7; k++) dias.push(k);
    if (!dias.length) return null;

    // Cobertura de un día dado quién libra; los practicantes que trabajan toman el rol donde más falta
    function evaluarDia(d, free) {
      var cov = {}; AREAS_T.forEach(function (a) { cov[a] = 0; });
      var n = 0, trabP = [];
      planta.forEach(function (s) { if (free[s.id] === d) n++; else cov[s.area]++; });
      practs.forEach(function (s) { if (free[s.id] === d) n++; else trabP.push(s); });
      var mejor = null, elegido = [];
      (function rec(i, acc, score) {
        if (i === trabP.length) {
          var c2 = {}, def = 0; AREAS_T.forEach(function (a) { c2[a] = cov[a]; });
          acc.forEach(function (r) { c2[r]++; });
          AREAS_T.forEach(function (a) { def += Math.max(0, dem[a][d] - c2[a]); });
          var sc = def * 100 + score;
          if (!mejor || sc < mejor.sc) { mejor = { sc: sc, def: def, roles: acc.slice(), c2: c2 }; }
          return;
        }
        var rs = rolesDe(trabP[i]);
        rs.forEach(function (r, j) { acc.push(r); rec(i + 1, acc, score + j); acc.pop(); });
      })(0, [], 0);
      return { n: n, def: mejor ? mejor.def : 0, roles: mejor ? mejor.roles : [], trabP: trabP, cov: mejor ? mejor.c2 : cov };
    }
    function costo(free) {
      var c = 0, deficit = 0, rolesDia = [];
      for (var d1 = 0; d1 < 7; d1++) {
        var r = evaluarDia(d1, free);
        deficit += r.def; rolesDia[d1] = r;
        c += r.def * 1000;
        if (r.n > 2) c += (r.n - 2) * 300;
        c += r.n * r.n * 4;
        c += r.n * tot[d1] * 0.5;
        if (esp[d1].length) c += r.n * 400;
      }
      team.forEach(function (s) { var p = pref(s); if (p.length && p.indexOf(free[s.id]) < 0) c += 25; });
      return { c: c, deficit: deficit, rolesDia: rolesDia };
    }
    var seed = 12345; function rnd(n) { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed % n; }
    var best = null;
    for (var rs = 0; rs < 40; rs++) {
      var free = {}; for (var id in fijo) free[id] = fijo[id];
      libres.forEach(function (s) { var p = pref(s).filter(function (x) { return dias.indexOf(x) >= 0; }); free[s.id] = (rs === 0 && p.length) ? p[0] : dias[rnd(dias.length)]; });
      var cur = costo(free).c, mejoro = true, pasos = 0;
      while (mejoro && pasos++ < 30) {
        mejoro = false;
        libres.forEach(function (s) {
          var orig = free[s.id], bd = orig, bc = cur;
          dias.forEach(function (dd) { if (dd === orig) return; free[s.id] = dd; var cc = costo(free).c; if (cc < bc - 1e-9) { bc = cc; bd = dd; } });
          free[s.id] = bd; if (bd !== orig) { cur = bc; mejoro = true; }
        });
      }
      if (!best || cur < best.c) { best = { c: cur, free: JSON.parse(JSON.stringify(free)) }; }
    }
    var fin = costo(best.free), libre = best.free, roles = {};
    practs.forEach(function (s) {
      roles[s.id] = {};
      for (var d2 = 0; d2 < 7; d2++) {
        if (libre[s.id] === d2) continue;
        var ev = fin.rolesDia[d2], idx = ev.trabP.indexOf(s);
        if (idx >= 0) roles[s.id][d2] = ev.roles[idx];
      }
    });

    // Explicación en lenguaje simple
    var log = [], lineas = [];
    team.forEach(function (s) {
      var d3 = libre[s.id], ev = fin.rolesDia[d3], motivo;
      var p = pref(s);
      if (fijo[s.id] !== undefined) motivo = 'ya tuvo su libre esta semana';
      else if (p.length && p.indexOf(d3) >= 0) motivo = 'es el día que prefería';
      else if (esPract(s)) motivo = 'es el día con más gente disponible';
      else motivo = ai(s.area).label + ' queda cubierta' + (ev.cov[s.area] >= dem[s.area][d3] + 1 ? ' con holgura' : '');
      lineas.push(primerNombre(s) + ': libre el ' + DIAS[d3].toLowerCase() + ' (' + motivo + ').');
    });
    practs.forEach(function (s) {
      var cub = [];
      for (var d4 = 0; d4 < 7; d4++) {
        var r4 = roles[s.id][d4]; if (!r4 || r4 === rolesDe(s)[0]) continue;
        cub.push(DIAS3[d4] + ' en ' + ai(r4).label);
      }
      if (cub.length) lineas.push(primerNombre(s) + ' (practicante) cubre: ' + cub.join(', ') + '.');
    });
    var faltas = [];
    for (var d5 = 0; d5 < 7; d5++) {
      var ev5 = fin.rolesDia[d5];
      AREAS_T.forEach(function (a) { var fl = dem[a][d5] - ev5.cov[a]; if (fl > 0) faltas.push(ai(a).label + ' el ' + DIAS[d5].toLowerCase() + (fl > 1 ? ' (faltan ' + fl + ')' : ' (falta 1)')); });
    }
    var espUsados = []; for (var d6 = 0; d6 < 7; d6++) if (esp[d6].length) espUsados.push(DIAS[d6].toLowerCase() + ' (' + esp[d6][0] + ')');
    if (!faltas.length) log.push('Todos tienen su día libre y ninguna área queda descubierta.');
    else log.push('Todos tienen su día libre. Para dejar la semana más pareja, conviene un refuerzo: ' + faltas.join('; ') + '.');
    if (espUsados.length) log.push('Nadie queda libre en días de más trabajo: ' + espUsados.join(', ') + '.');
    log = log.concat(lineas);
    return { ws: ws, libre: libre, roles: roles, log: log, deficits: faltas.length };
  }

  function aplicarPropuesta(p) {
    var w = tw(); w[p.ws] = {};
    equipo().forEach(function (s) {
      if (typeof p.libre[s.id] !== 'number') return;
      var o = { libre: p.libre[s.id] };
      if (p.roles[s.id]) { o.roles = {}; for (var d in p.roles[s.id]) o.roles[d] = p.roles[s.id][d]; }
      w[p.ws][s.id] = o;
    });
    guardar();
    registrarActividad('📅', 'Se aplicaron los días libres de la ' + tituloSemana(p.ws).toLowerCase());
    equipo().forEach(function (s) {
      if (typeof p.libre[s.id] !== 'number') return;
      try { notificar({ para: s.id, texto: 'Tu día libre de la ' + tituloSemana(p.ws).toLowerCase() + ' es el ' + DIAS[p.libre[s.id]].toLowerCase(), ico: '🏖️', vista: 'turnos' }); } catch (e) {}
    });
  }

  /* ---------- UI ---------- */
  function offDefecto() { return (7 - dowOf(hoy())) < 3 ? 1 : 0; } // si quedan menos de 3 días, se abre la semana siguiente
  function semanaActual() { if (st.off === null) st.off = offDefecto(); return addDias(lunesDe(hoy()), st.off * 7); }
  function tituloSemana(ws) { return 'Semana del ' + fmtFecha(ws, 'corta') + ' al ' + fmtFecha(addDias(ws, 6), 'corta'); }

  function celda(s, ws, d) {
    var libre = libreDe(s, ws) === d, f = addDias(ws, d), hoyC = f === hoy(), pas = f < hoy();
    var cambia = false;
    if (OV && OV.ws === ws) { var ov = OV; OV = null; var rolR = rolDe(s, ws, d); OV = ov; cambia = !pas && (libre || (rolDe(s, ws, d) !== rolR)); }
    var xc = (cambia ? ' tur-prop' : '') + (pas ? ' tur-pasado' : '');
    if (libre) return '<td class="tur-c tur-libre' + xc + (hoyC ? ' tur-hoy' : '') + '" data-s="' + esc(s.id) + '" data-d="' + d + '">LIBRE</td>';
    var r = rolDe(s, ws, d), a = ai(r), h = s.horario || {};
    var hor = (h.inicio || '') + (h.fin ? '–' + h.fin : '');
    return '<td class="tur-c tur-trab tur-a-' + esc(r) + xc + (hoyC ? ' tur-hoy' : '') + '" data-s="' + esc(s.id) + '" data-d="' + d + '"><div class="tur-ar">' + a.ico + ' ' + esc(a.label) + '</div><div class="tur-hor">' + esc(hor) + '</div></td>';
  }
  function textoTurno(s, ws) {
    var l = [];
    for (var d = 0; d < 7; d++) l.push(DIAS3[d] + ' ' + fmtFecha(addDias(ws, d), 'corta') + ': ' + (libreDe(s, ws) === d ? 'libre' : ai(rolDe(s, ws, d)).label + ' ' + ((s.horario || {}).inicio || '') + '-' + ((s.horario || {}).fin || '')));
    return 'Hola ' + primerNombre(s) + ', tu turno de la ' + tituloSemana(ws).toLowerCase() + ':\n' + l.join('\n') + '\n¡Gracias!';
  }

  function tabSemana() {
    var ws = semanaActual(); OV = (st.prop && st.prop.ws === ws) ? st.prop : null;
    try { return tabSemanaInt(ws); } finally { OV = null; }
  }
  function tabSemanaInt(ws) {
    var g = gestor(), team = equipo(), prev = !!OV, pasada = addDias(ws, 6) < hoy();
    var h = '<div class="card tur-bar"><div class="row"><button class="btn btn-sm" data-ta="prev" aria-label="Semana anterior">‹</button><b>' + esc(tituloSemana(ws)) + '</b><button class="btn btn-sm" data-ta="next" aria-label="Semana siguiente">›</button>' +
      '<button class="btn btn-sm btn-ghost" data-ta="hoy">Esta semana</button><button class="btn btn-sm btn-ghost" data-ta="sig">Próxima semana</button><span class="spacer"></span>' +
      (g && !prev && !pasada ? '<button class="btn btn-primary" data-ta="auto">✨ Proponer días libres automáticamente</button>' : '') + '</div></div>';
    if (prev) {
      h += '<div class="card tur-prev"><div class="card-head">✨ Propuesta lista: todavía no se guarda</div><p class="tur-prev-msg">' + esc(OV.log[0] || '') + '</p>' +
        (OV.log[1] ? '<p class="muted">' + esc(OV.log[1]) + '</p>' : '') +
        '<div class="row tur-prev-acc"><button class="btn btn-primary" data-ta="aplicar">✔ Aplicar propuesta</button><button class="btn btn-ghost" data-ta="descartar">Descartar</button></div>' +
        '<details class="tur-det"><summary>Ver el detalle de cada persona</summary><ul>' + OV.log.slice(2).map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul></details>' +
        '<div class="muted">Las celdas con borde punteado son los cambios. Tú decides si se aplican.</div></div>';
    }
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
    h += (g ? '<p class="muted tur-tip">Toca una celda para cambiar un día libre o el rol de un practicante.</p>' : '') + '<div class="tur-leyenda"><span class="tur-cov tur-ok">Sobra gente</span><span class="tur-cov tur-justo">Justo</span><span class="tur-cov tur-falta">Falta gente</span></div>';
    h += '<div class="nota-demo">💡 En la versión real: cada persona ve su turno en su teléfono y recibe aviso por WhatsApp cuando cambia.</div>';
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
    h += '</tbody></table></div><p class="muted">Regla automática: si hay más de 25 personas en casa, se suma +1 en cocina y limpieza ese día.</p></div>';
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
    var head = '<div class="view-head"><div class="vh-txt"><h2>📅 Mi horario</h2></div></div>';
    if (!s) return '<div class="tur-root">' + head + '<div class="empty">Todavía no tienes horario asignado.</div></div>';
    if (st.moff === null) st.moff = offDefecto();
    var ws = addDias(lunesDe(hoy()), st.moff * 7), lib = libreReal(s, ws), h = s.horario || {};
    var hor = h.inicio ? h.inicio + '–' + (h.fin || '') : '';
    // próximo día libre desde hoy (esta semana o la siguiente)
    var prox = null, w0 = lunesDe(hoy());
    for (var k = 0; k < 2 && !prox; k++) {
      var wk = addDias(w0, k * 7), l = libreReal(s, wk);
      if (typeof l === 'number' && addDias(wk, l) >= hoy()) prox = addDias(wk, l);
    }
    var out = '<div class="tur-root">' + head;
    out += '<div class="card tur-m-bar"><div class="row"><b>' + esc(tituloSemana(ws)) + '</b><span class="spacer"></span>' +
      '<button class="btn btn-sm' + (st.moff === 0 ? '' : ' btn-ghost') + '" data-ta="mhoy">Esta semana</button><button class="btn btn-sm' + (st.moff === 1 ? '' : ' btn-ghost') + '" data-ta="msig">Próxima</button></div></div>';
    if (prox) out += '<div class="card tur-m-prox">🌿 Tu próximo día libre: <b>' + DIAS[dowOf(prox)] + ' ' + esc(fmtFecha(prox, 'corta')) + '</b></div>';
    out += '<div class="tur-m-lista">';
    for (var i = 0; i < 7; i++) {
      var f = addDias(ws, i), libre = lib === i, pas = f < hoy(), txt;
      if (libre) txt = 'Libre 🌿';
      else {
        var a = ai(rolDe(s, ws, i));
        txt = (esPract(s) ? esc(a.ico + ' ' + a.label) + (hor ? ' · ' : '') : '') + esc(hor || (esPract(s) ? '' : 'Turno normal'));
      }
      out += '<div class="card tur-m-fila' + (f === hoy() ? ' tur-m-hoy' : '') + (libre ? ' tur-m-libre' : '') + (pas ? ' tur-pasado' : '') + '"><div><b>' + DIAS[i] + '</b> <span class="muted">' + esc(fmtFecha(f, 'corta')) + (f === hoy() ? ' · hoy' : '') + '</span></div><span class="tur-m-h">' + txt + '</span></div>';
    }
    return out + '</div></div>';
  }

  function renderVista() {
    if (!esAdm()) return miHorario();
    var tabs = [['sem', '📅 Semana'], ['dem', '📊 Demanda y días especiales'], ['pra', '🎓 Practicantes']];
    var h = '<div class="view-head"><div class="vh-txt"><h2>📅 Turnos y días libres</h2><p>Cada persona tiene 1 día libre por semana y ninguna área se queda sin gente.</p></div></div>';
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
        else if (k === 'auto') {
          var pp = proponer(ws);
          if (!pp) toast('Esa semana ya pasó'); else { st.prop = pp; toast('✨ Propuesta lista: revísala y aplícala si te gusta'); }
        }
        else if (k === 'descartar') { st.prop = null; toast('Propuesta descartada'); }
        else if (k === 'aplicar') {
          if (st.prop && st.prop.ws === ws) { aplicarPropuesta(st.prop); st.prop = null; toast('✅ Días libres aplicados'); }
        }
        else if (k === 'mhoy') st.moff = 0; else if (k === 'msig') st.moff = 1;
        render(); return;
      }
      var td = e.target.closest('[data-td]');
      if (td && gestor()) { var p = td.getAttribute('data-td').split(':'); DB.demanda = DB.demanda || {}; DB.demanda[p[0]] = DB.demanda[p[0]] || [1, 1, 1, 1, 1, 1, 1]; DB.demanda[p[0]][+p[1]] = Math.max(0, (DB.demanda[p[0]][+p[1]] || 0) + (+p[2])); st.prop = null; guardar(); render(); return; }
      var te = e.target.closest('[data-te]');
      if (te && gestor()) {
        var v = te.getAttribute('data-te');
        if (v === 'add') {
          var f = (document.getElementById('turEF') || {}).value, n = ((document.getElementById('turEN') || {}).value || '').trim();
          if (!f || !n) { toast('Falta la fecha o el nombre'); return; }
          var ex = {}; root.querySelectorAll('[data-ex]').forEach(function (i) { var x = parseInt(i.value, 10) || 0; if (x > 0) ex[i.getAttribute('data-ex')] = x; });
          DB.diasEspeciales = DB.diasEspeciales || []; DB.diasEspeciales.push({ fecha: f, nombre: n, extra: ex }); st.prop = null; guardar();
          registrarActividad('🎉', 'Día especial agregado: ' + n + ' (' + fmtFecha(f, 'corta') + ')'); toast('🎉 Día especial agregado');
        } else { DB.diasEspeciales.splice(+v, 1); st.prop = null; guardar(); toast('Día especial quitado'); }
        render(); return;
      }
      var tr = e.target.closest('[data-tr]');
      if (tr && gestor()) {
        var q = tr.getAttribute('data-tr').split(':'), s = equipo().filter(function (x) { return x.id === q[0]; })[0]; if (!s) return;
        var rs = rolesDe(s).slice(), i = rs.indexOf(q[1]);
        if (i >= 0) { if (rs.length === 1) { toast('Debe poder cubrir al menos un rol'); return; } rs.splice(i, 1); } else rs.push(q[1]);
        s.roles = rs; st.prop = null; guardar(); toast(primerNombre(s) + ' ahora cubre: ' + rs.map(function (r) { return ai(r).label; }).join(', ')); render(); return;
      }
      var c = e.target.closest('.tur-c');
      if (c && gestor()) { if (st.prop && st.prop.ws === semanaActual()) { toast('Aplica o descarta la propuesta antes de editar'); return; } editarCelda(c.getAttribute('data-s'), +c.getAttribute('data-d')); }
    });
    root.addEventListener('change', function (e) {
      var id = e.target.getAttribute && e.target.getAttribute('data-tp');
      if (id) { var s = equipo().filter(function (x) { return x.id === id; })[0]; if (s) { s.prefLibre = e.target.value === '' ? null : parseInt(e.target.value, 10); st.prop = null; guardar(); toast('Preferencia guardada'); } }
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
