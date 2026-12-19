/* Peuma Lodge demo · COCINA (panel del día, menú con rotación, recetario) */
(function () {
  'use strict';

  function D() { return (typeof DB !== 'undefined' && DB) ? DB : {}; }
  function L(x) { return Array.isArray(x) ? x : []; }
  var SERVS = ['almuerzo', 'cena'];
  var DIETA_LBL = { vegetariano: 'vegetariano', vegano: 'vegano', celiaco: 'celíaco', sin_lactosa: 'sin lactosa' };
  var DIETA_ICO = { vegetariano: '🥗', vegano: '🌱', celiaco: '🌾', sin_lactosa: '🥛' };
  var TIPO_LBL = { 'desayuno-especial': 'Desayuno especial', almuerzo: 'Almuerzo', cena: 'Cena', postre: 'Postre' };

  /* ---------- SEMILLA: platos ---------- */
  // [id, nombre, tipo, apto, ingredientes "invId:cantPorPax,..."]
  var PLATOS_RAW = [
    ['p_d1', 'Huevos al merkén con pan amasado', 'desayuno-especial', 'vegetariano', 'i_huevo:2,i_pan:0.08,i_merken:0.004,i_mantequilla:0.01'],
    ['p_d2', 'Panqueques con manjar y murta', 'desayuno-especial', 'vegetariano', 'i_harina:0.06,i_huevo:1,i_leche:0.1,i_manjar:0.04,i_murta:0.03'],
    ['p_d3', 'Tostadas con palta y huevo pochado', 'desayuno-especial', 'vegetariano', 'i_pan:0.1,i_palta:0.1,i_huevo:1'],
    ['p_d4', 'Porridge de avena con manzana y canela', 'desayuno-especial', 'vegetariano,vegano,sin_lactosa', 'i_avena:0.05,i_manzana:0.1'],

    ['p_a1', 'Cordero al palo con papas rústicas', 'almuerzo', 'celiaco,sin_lactosa', 'i_cordero:0.35,i_papa:0.25,i_sal:0.005,i_aceite:0.02'],
    ['p_a2', 'Trucha del Futaleufú a la mantequilla con puré rústico', 'almuerzo', 'celiaco', 'i_trucha:0.25,i_mantequilla:0.03,i_papa:0.25,i_leche:0.05'],
    ['p_a3', 'Cazuela de vacuno con choclo y zapallo', 'almuerzo', 'celiaco,sin_lactosa', 'i_vacuno:0.2,i_papa:0.15,i_choclo:0.15,i_zapallo:0.1,i_arroz:0.03,i_zanahoria:0.05'],
    ['p_a4', 'Pastel de choclo', 'almuerzo', '', 'i_choclo:0.3,i_vacuno:0.12,i_pollo:0.08,i_cebolla:0.1,i_huevo:0.5,i_leche:0.05'],
    ['p_a5', 'Charquicán vegetariano con huevo frito', 'almuerzo', 'vegetariano,sin_lactosa', 'i_papa:0.25,i_zapallo:0.1,i_zanahoria:0.08,i_choclo:0.08,i_cebolla:0.05,i_huevo:1'],
    ['p_a6', 'Risotto de hongos digüeñes', 'almuerzo', 'vegetariano,celiaco', 'i_arroz:0.09,i_hongos:0.1,i_cebolla:0.05,i_queso:0.03,i_mantequilla:0.02'],
    ['p_a7', 'Pollo arvejado con arroz graneado', 'almuerzo', 'sin_lactosa', 'i_pollo:0.3,i_arroz:0.08,i_zanahoria:0.05,i_cebolla:0.05'],
    ['p_a8', 'Lentejas del lodge con arroz', 'almuerzo', 'vegetariano,vegano,celiaco,sin_lactosa', 'i_lentejas:0.08,i_arroz:0.06,i_zanahoria:0.05,i_zapallo:0.08,i_cebolla:0.05'],
    ['p_a9', 'Ravioles de ricotta con salsa pomodoro', 'almuerzo', 'vegetariano', 'i_pastaseca:0.12,i_queso:0.06,i_tomate:0.15,i_cebolla:0.03'],
    ['p_a10', 'Costillar de cerdo ahumado con puré de zapallo', 'almuerzo', 'celiaco,sin_lactosa', 'i_cerdo:0.35,i_zapallo:0.2,i_papa:0.1'],
    ['p_a11', 'Ensalada patagónica con quínoa y queso', 'almuerzo', 'vegetariano,celiaco', 'i_quinoa:0.07,i_lechuga:0.3,i_tomate:0.1,i_queso:0.05,i_palta:0.1'],
    ['p_a12', 'Porotos granados con choclo y zapallo', 'almuerzo', 'vegetariano,vegano,celiaco,sin_lactosa', 'i_porotos:0.08,i_choclo:0.15,i_zapallo:0.12,i_cebolla:0.05'],
    ['p_a13', 'Empanadas de pino al horno con ensalada chilena', 'almuerzo', '', 'i_harina:0.12,i_vacuno:0.1,i_cebolla:0.12,i_huevo:0.5,i_tomate:0.1'],

    ['p_c1', 'Asado de tira con ensalada chilena', 'cena', 'celiaco,sin_lactosa', 'i_vacuno:0.35,i_tomate:0.12,i_cebolla:0.06,i_papa:0.1'],
    ['p_c2', 'Trucha ahumada con ensalada tibia de papas', 'cena', 'celiaco,sin_lactosa', 'i_trucha:0.2,i_papa:0.2,i_lechuga:0.1'],
    ['p_c3', 'Crema de zapallo con crutones', 'cena', 'vegetariano', 'i_zapallo:0.3,i_crema:0.05,i_pan:0.04,i_cebolla:0.05'],
    ['p_c4', 'Lomo vetado con salsa de merkén y papas doradas', 'cena', 'celiaco', 'i_vacuno:0.3,i_merken:0.004,i_papa:0.25,i_crema:0.04'],
    ['p_c5', 'Tallarines con salsa de hongos', 'cena', 'vegetariano,vegano', 'i_pastaseca:0.12,i_hongos:0.1,i_cebolla:0.05,i_aceite:0.02'],
    ['p_c6', 'Pollo al horno con hierbas y verduras asadas', 'cena', 'celiaco,sin_lactosa', 'i_pollo:0.35,i_zanahoria:0.1,i_papa:0.15,i_zapallo:0.1'],
    ['p_c7', 'Cazuela de ave campesina', 'cena', 'celiaco,sin_lactosa', 'i_pollo:0.3,i_papa:0.15,i_zapallo:0.1,i_arroz:0.03,i_choclo:0.1'],
    ['p_c8', 'Pizza de masa madre con queso y hongos', 'cena', 'vegetariano', 'i_harina:0.15,i_queso:0.1,i_hongos:0.06,i_tomate:0.08'],
    ['p_c9', 'Curry de verduras y garbanzos con arroz', 'cena', 'vegetariano,vegano,celiaco,sin_lactosa', 'i_garbanzos:0.07,i_arroz:0.08,i_zapallo:0.1,i_tomate:0.08,i_cebolla:0.05'],
    ['p_c10', 'Estofado de cordero patagónico con papas', 'cena', 'celiaco,sin_lactosa', 'i_cordero:0.3,i_papa:0.2,i_zanahoria:0.08,i_cebolla:0.08'],
    ['p_c11', 'Humitas caseras con ensalada', 'cena', 'vegetariano,celiaco', 'i_choclo:0.4,i_cebolla:0.05,i_mantequilla:0.02,i_lechuga:0.1'],
    ['p_c12', 'Pastel de papas gratinado', 'cena', '', 'i_papa:0.3,i_vacuno:0.15,i_cebolla:0.08,i_queso:0.05,i_leche:0.08'],
    ['p_c13', 'Trucha al horno con puré de zapallo', 'cena', 'celiaco,sin_lactosa', 'i_trucha:0.25,i_zapallo:0.2,i_aceite:0.02'],

    ['p_p1', 'Kuchen de murta', 'postre', 'vegetariano', 'i_harina:0.06,i_murta:0.05,i_azucar:0.04,i_huevo:0.5,i_mantequilla:0.03'],
    ['p_p2', 'Sopaipillas pasadas con chancaca', 'postre', 'vegetariano,vegano,sin_lactosa', 'i_zapallo:0.1,i_harina:0.08,i_azucar:0.04,i_aceite:0.03'],
    ['p_p3', 'Leche asada', 'postre', 'vegetariano,celiaco', 'i_leche:0.15,i_huevo:1,i_azucar:0.04'],
    ['p_p4', 'Peras al vino tinto', 'postre', 'vegetariano,vegano,celiaco,sin_lactosa', 'i_pera:0.2,i_azucar:0.03'],
    ['p_p5', 'Mousse de chocolate', 'postre', 'vegetariano,celiaco', 'i_crema:0.08,i_huevo:1,i_azucar:0.03'],
    ['p_p6', 'Arroz con leche', 'postre', 'vegetariano,celiaco', 'i_arroz:0.04,i_leche:0.15,i_azucar:0.03']
  ];

  function platosSeed() {
    return PLATOS_RAW.map(function (p) {
      return {
        id: p[0], nombre: p[1], tipo: p[2],
        apto: p[3] ? p[3].split(',') : [],
        ingredientes: p[4].split(',').map(function (s) { var a = s.split(':'); return { invId: a[0], cant: parseFloat(a[1]) }; })
      };
    });
  }

  if (typeof semilla === 'function') {
    semilla('platos', platosSeed);

    semilla('menu', function () {
      var al = PLATOS_RAW.filter(function (p) { return p[2] === 'almuerzo'; }).map(function (p) { return p[0]; });
      var ce = PLATOS_RAW.filter(function (p) { return p[2] === 'cena'; }).map(function (p) { return p[0]; });
      var po = PLATOS_RAW.filter(function (p) { return p[2] === 'postre'; }).map(function (p) { return p[0]; });
      var out = [], almByDay = {}, cenByDay = {};
      for (var i = -6; i <= 7; i++) {
        var idx = i + 6;
        almByDay[i] = al[idx % al.length];
        cenByDay[i] = ce[(idx + 4) % ce.length];
      }
      // UN solo conflicto deliberado para mostrar la detección: mismo almuerzo con 2 días de diferencia
      almByDay[3] = almByDay[1];
      for (var j = -6; j <= 7; j++) {
        var f = addDias(hoy(), j);
        out.push({ fecha: f, servicio: 'almuerzo', platoId: almByDay[j], postreId: po[(j + 6) % po.length] });
        out.push({ fecha: f, servicio: 'cena', platoId: cenByDay[j], postreId: po[(j + 9) % po.length] });
      }
      return out;
    });
  }

  /* ---------- Utilidades ---------- */
  var cache = {};
  function limpiar() { cache = {}; }
  function platos() { return L(D().platos); }
  function platoPorId(id) { return platos().filter(function (p) { return p.id === id; })[0] || null; }
  function invPorId(id) { return L(D().inventario).filter(function (i) { return i.id === id; })[0] || null; }
  function num(n) { return (Math.round(n * 100) / 100).toLocaleString('es-CL', { maximumFractionDigits: 2 }); }
  function extraDias() {
    var c = D().config && D().config.reglaNoRepetir;
    var d = c && typeof c.dias === 'number' ? c.dias : 7;
    return d;
  }
  function nombreRes(r) {
    var g = (typeof huespedPorId === 'function' && r.huespedId) ? huespedPorId(r.huespedId) : null;
    var u = (typeof unidadPorId === 'function' && r.unidadId) ? unidadPorId(r.unidadId) : null;
    var n = r.nombreGrupo || (g && g.nombre) || 'Huésped';
    return n + (u ? ' (' + u.nombre + ')' : '');
  }
  function reservasDia(f) { return typeof reservasActivas === 'function' ? L(reservasActivas(f)) : []; }

  // reservas que comen en (fecha, servicio)
  function comen(f, s) {
    var k = f + '|' + s;
    if (cache[k]) return cache[k];
    var out = reservasDia(f).filter(function (r) {
      var plan = r.plan || 'desayuno';
      var ok = s === 'almuerzo' ? plan === 'pension_completa' : (plan === 'media_pension' || plan === 'pension_completa');
      if (!ok) return false;
      return !L(r.omitidas).some(function (o) { return o.fecha === f && o.servicio === s; });
    });
    cache[k] = out; return out;
  }
  function slot(f, s) { return L(D().menu).filter(function (m) { return m.fecha === f && m.servicio === s; })[0] || null; }
  function setSlot(f, s) {
    var m = slot(f, s);
    if (!m) { if (!Array.isArray(D().menu)) DB.menu = []; m = { fecha: f, servicio: s }; DB.menu.push(m); }
    return m;
  }
  function cuando(f2, f) {
    var d = nombreDia(f2) + ' ' + fmtFecha(f2, 'corta');
    return f2 < f ? 'ya lo comió el ' + d : 'lo comerá el ' + d;
  }

  // Conflictos de un plato candidato en (f,s)
  function conflictos(f, s, platoId, soloPrevios) {
    var res = [];
    if (!platoId) return res;
    var dias = extraDias(), mine = comen(f, s);
    L(D().menu).forEach(function (m) {
      if (m.platoId !== platoId) return;
      if (m.fecha === f && m.servicio === s) return;
      if (soloPrevios && (m.fecha > f || (m.fecha === f && m.servicio > s))) return;
      var otras = comen(m.fecha, m.servicio);
      var comunes = mine.filter(function (r) { return otras.some(function (o) { return o.id === r.id; }); });
      var gap = Math.abs(diasEntre(f, m.fecha));
      if (comunes.length) {
        var nombres = comunes.map(function (r) { return r.nombreGrupo || nombreRes(r); });
        var corto = nombres.slice(0, 2).join(', ') + (nombres.length > 2 ? ' y ' + (nombres.length - 2) + ' más' : '');
        res.push({ tipo: 'huesped', f2: m.fecha, s2: m.servicio, txt: 'Se repite: ' + (m.fecha < f ? 'lo comió ' : 'lo comerá ') + corto + ' el ' + nombreDia(m.fecha).toLowerCase() });
      } else if (dias > 0 && gap < dias) {
        res.push({ tipo: 'intervalo', f2: m.fecha, s2: m.servicio, txt: 'Se repite: ' + (m.fecha < f ? 'salió' : 'sale') + ' el ' + nombreDia(m.fecha).toLowerCase() + ' (mínimo ' + dias + ' días)' });
      }
    });
    return res;
  }
  function dietasNecesarias(f, s) {
    var o = {};
    comen(f, s).forEach(function (r) {
      Object.keys(r.dietas || {}).forEach(function (k) { if (r.dietas[k] > 0) o[k] = (o[k] || 0) + r.dietas[k]; });
    });
    return o;
  }
  function dietasFaltantes(plato, need) {
    return Object.keys(need).filter(function (k) { return !plato || L(plato.apto).indexOf(k) < 0; });
  }
  var CARNES = ['i_cordero', 'i_trucha', 'i_pollo', 'i_vacuno', 'i_cerdo'];
  function llevaCarne(p) { return !!p && L(p.ingredientes).some(function (i) { return CARNES.indexOf(i.invId) >= 0; }); }
  function txtFalta(k, n) { return n + ' ' + DIETA_LBL[k] + (n > 1 && k !== 'sin_lactosa' ? 's' : ''); }
  // alternativa que cubre todas las dietas pedidas (rota según el día para no repetir siempre la misma)
  function elegirAlt(f, s, falt, rot) {
    var c = platos().filter(function (p) { return (p.tipo === 'almuerzo' || p.tipo === 'cena') && falt.every(function (k) { return L(p.apto).indexOf(k) >= 0; }); });
    c.sort(function (a, b) { var ta = a.tipo === s ? 0 : 1, tb = b.tipo === s ? 0 : 1; return ta - tb || a.id.localeCompare(b.id); });
    var mism = c.filter(function (p) { return p.tipo === s; });
    if (mism.length) c = mism;
    return c.length ? c[rot % c.length] : null;
  }
  function ultimoUso(platoId, antesDe) {
    var u = '';
    L(D().menu).forEach(function (m) { if (m.platoId === platoId && m.fecha <= antesDe && m.fecha > u) u = m.fecha; });
    return u;
  }
  function proximoProg(platoId, desde) {
    var u = '';
    L(D().menu).forEach(function (m) { if (m.platoId === platoId && m.fecha >= desde && (!u || m.fecha < u)) u = m.fecha; });
    return u;
  }
  function disponibleDesde(platoId, s, desde) {
    for (var i = 0; i < 60; i++) {
      var f = addDias(desde, i);
      if (!conflictos(f, s, platoId).length) return f;
    }
    return null;
  }
  function etqDisp(f) {
    if (!f) return 'sin fecha próxima';
    if (f <= hoy()) return 'ya disponible';
    return nombreDia(f) + ' ' + fmtFecha(f, 'corta');
  }
  function aptoChips(p) {
    return L(p.apto).map(function (a) { return '<span class="coc-diet" title="' + esc(DIETA_LBL[a] || a) + '">' + (DIETA_ICO[a] || '') + '</span>'; }).join('');
  }
  function estadiaMasLarga() {
    var best = { n: 0, r: null };
    L(D().reservas).forEach(function (r) {
      if (r.estado === 'cancelada' || r.checkout < hoy()) return;
      var n = diasEntre(r.checkin, r.checkout);
      if (Math.abs(n) > best.n) best = { n: Math.abs(n), r: r };
    });
    return best;
  }
  function esperar(id, cb, n) {
    n = n || 0;
    var el = document.getElementById(id);
    if (el) return cb(el);
    if (n < 15) setTimeout(function () { esperar(id, cb, n + 1); }, 40);
  }
  function telCocina() {
    var s = typeof staffPorId === 'function' ? staffPorId('s4') : null;
    return (s && s.tel) || '+56 9 8639 3508';
  }

  /* ---------- Estado de la vista ---------- */
  var st = { tab: 'hoy', sem: 0, filtroR: 'todos' };

  function nombreCorto(r) {
    var g = (typeof huespedPorId === 'function' && r.huespedId) ? huespedPorId(r.huespedId) : null;
    return r.nombreGrupo || (g && g.nombre) || 'Huésped';
  }
  function diaCorto(f) { return nombreDia(f).slice(0, 3).toLowerCase() + ' ' + fmtFecha(f, 'corta'); }

  /* ---------- TAB HOY ---------- */
  function dietasServicio(f, s) {
    var out = [];
    comen(f, s).forEach(function (r) {
      Object.keys(r.dietas || {}).forEach(function (k) {
        if (r.dietas[k] > 0) out.push({ nombre: nombreCorto(r), dieta: k, n: r.dietas[k] });
      });
    });
    return out;
  }
  function cambiosHoy(f) {
    var cambios = [];
    L(D().reservas).forEach(function (r) {
      if (r.estado === 'cancelada') return;
      L(r.omitidas).forEach(function (o) {
        if (o.fecha === f) cambios.push(nombreCorto(r) + ' no ' + (o.servicio === 'cena' ? 'cena' : o.servicio === 'almuerzo' ? 'almuerza' : 'desayuna') + ' hoy');
      });
      L(r.extras).forEach(function (o) {
        if (o.fecha === f) cambios.push(nombreCorto(r) + ': +' + (o.pax || 1) + ' ' + (o.servicio || 'comida') + ' extra');
      });
    });
    return cambios;
  }
  function lunchHoy(f) {
    return L(D().inscripciones).filter(function (i) {
      return /lunch/i.test(i.amenidadId || '') && i.estado !== 'cancelada' && (i.fecha === f || i.fecha === addDias(f, 1));
    });
  }

  function textoResumenWA() {
    var f = hoy(), c = (typeof comensales === 'function' ? comensales(f) : null) || { desayuno: 0, almuerzo: 0, cena: 0 };
    var l = ['*Cocina · ' + fmtFecha(f, 'larga') + '*', 'Desayunos: ' + c.desayuno + ' · Almuerzos: ' + c.almuerzo + ' · Cenas: ' + c.cena];
    SERVS.forEach(function (s) {
      var m = slot(f, s), p = m && platoPorId(m.platoId);
      if (p) l.push((s === 'almuerzo' ? 'Almuerzo: ' : 'Cena: ') + p.nombre);
      var d = dietasServicio(f, s);
      if (d.length) l.push('Dietas ' + s + ': ' + d.map(function (x) { return x.nombre + ' ' + x.n + ' ' + (DIETA_LBL[x.dieta] || x.dieta); }).join('; '));
    });
    return l.join('\n');
  }

  function bloqueServicio(f, s, n) {
    var m = slot(f, s), p = m && platoPorId(m.platoId), po = m && platoPorId(m.postreId), alt = m && platoPorId(m.altId);
    var ds = dietasServicio(f, s), cf = m ? conflictos(f, s, m.platoId, true) : [];
    var h = '<div class="card coc-srv"><div class="coc-srv-top"><b>' + (s === 'almuerzo' ? '🍲 Almuerzo' : '🍷 Cena') + '</b><span class="coc-srv-n">' + n + '<small> comen</small></span></div>' +
      '<div class="coc-srv-plato' + (cf.length ? ' coc-mal' : '') + '">' + (p ? esc(p.nombre) : '<span class="muted">Sin plato definido</span>') + '</div>';
    if (po) h += '<div class="muted">Postre: ' + esc(po.nombre) + '</div>';
    if (cf.length) h += '<div class="coc-warn">' + esc(cf[0].txt) + '</div>';
    if (ds.length) {
      h += '<div class="coc-dietas"><div class="coc-dietas-t">Dieta especial</div>' + ds.map(function (d) {
        var ok = p && L(p.apto).indexOf(d.dieta) >= 0, okAlt = alt && L(alt.apto).indexOf(d.dieta) >= 0;
        return '<div class="coc-dieta"><span>' + (DIETA_ICO[d.dieta] || '🍽️') + ' <b>' + esc(d.nombre) + '</b> · ' + d.n + ' ' + esc(DIETA_LBL[d.dieta] || d.dieta) + '</span>' +
          (ok ? '<span class="coc-si">el plato sirve</span>' : okAlt ? '<span class="coc-si">' + esc(alt.nombre) + '</span>' : '<span class="coc-no">falta alternativa</span>') + '</div>';
      }).join('') + '</div>';
    }
    return h + '</div>';
  }

  function tabHoy() {
    var f = hoy(), c = (typeof comensales === 'function' ? comensales(f) : null) || { desayuno: 0, almuerzo: 0, cena: 0 };
    var h = '<div class="coc-des">🥐 <b>' + c.desayuno + '</b> desayunos hoy</div>';
    SERVS.forEach(function (s) { h += bloqueServicio(f, s, c[s] || 0); });
    var cam = cambiosHoy(f), lunch = lunchHoy(f);
    if (cam.length) h += '<div class="card"><div class="card-head"><h3>Cambios de hoy</h3></div><ul class="coc-list">' + cam.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
    if (lunch.length) {
      h += '<div class="card"><div class="card-head"><h3>🥡 Lunch boxes</h3></div><ul class="coc-list">' + lunch.map(function (i) {
        var res = typeof reservaPorId === 'function' ? reservaPorId(i.reservaId) : null;
        return '<li><b>' + (i.fecha === f ? 'Hoy' : 'Mañana') + '</b> · ' + (i.pax || 1) + ' · ' + esc(res ? nombreCorto(res) : 'Huésped') + (i.hora ? '<span class="muted"> · ' + esc(i.hora) + '</span>' : '') + '</li>';
      }).join('') + '</ul></div>';
    }
    h += '<div class="coc-wa">' + btnWA(telCocina(), textoResumenWA(), 'Enviar resumen por WhatsApp') + '</div>';
    return h;
  }

  /* ---------- TAB MENÚ ---------- */
  function filaServicio(f, s) {
    var m = slot(f, s), p = m && platoPorId(m.platoId);
    var etq = s === 'almuerzo' ? '🍲 Almuerzo' : '🍷 Cena';
    if (!p) return '<div class="coc-fila"><div class="coc-fila-s">' + etq + '</div><div class="coc-fila-p muted">Sin plato</div><button class="btn btn-sm" data-act="celda" data-f="' + f + '" data-s="' + s + '">Elegir plato</button></div>';
    var cf = conflictos(f, s, m.platoId, true), need = dietasNecesarias(f, s);
    var alt = platoPorId(m.altId);
    var falt = dietasFaltantes(p, need).filter(function (k) { return !alt || L(alt.apto).indexOf(k) < 0; });
    var h = '<div class="coc-fila' + (cf.length ? ' coc-fila-mal' : '') + '"><div class="coc-fila-s">' + etq + '</div>' +
      '<div class="coc-fila-p' + (cf.length ? ' coc-mal' : '') + '">' + esc(p.nombre) + (cf.length ? '' : ' <span class="coc-check">✓</span>') + '</div>';
    if (cf.length) h += '<div class="coc-warn">' + esc(cf[0].txt) + '</div>';
    if (falt.length) h += '<div class="coc-warn coc-warn-d">Falta opción ' + falt.map(function (k) { return esc(DIETA_LBL[k]); }).join(', ') + '</div>';
    if (cf.length) h += '<button class="btn btn-sm btn-primary" data-act="celda" data-f="' + f + '" data-s="' + s + '">Cambiar plato</button>';
    else h += '<button class="btn btn-sm btn-ghost" data-act="celda" data-f="' + f + '" data-s="' + s + '">Cambiar</button>';
    return h + '</div>';
  }

  function tabMenu() {
    var ini = addDias(hoy(), st.sem * 7), dias = extraDias(), hoyF = hoy();
    var opts = [0, 3, 5, 7, 10, 14, 21];
    if (opts.indexOf(dias) < 0) { opts.push(dias); opts.sort(function (a, b) { return a - b; }); }
    var h = '<div class="card coc-regla"><div class="coc-regla-t">Un plato no se repite en <select id="coc-dias" class="coc-sel">' +
      opts.map(function (n) { return '<option value="' + n + '"' + (n === dias ? ' selected' : '') + '>' + n + '</option>'; }).join('') +
      '</select> días ni dentro de la estadía de un mismo huésped.</div></div>';

    h += '<div class="coc-semnav"><button class="btn btn-sm btn-ghost" data-act="sem" data-d="-1">←</button><b>' + (st.sem === 0 ? 'Esta semana' : esc(fmtFecha(ini, 'corta') + ' – ' + fmtFecha(addDias(ini, 6), 'corta'))) + '</b>' +
      '<button class="btn btn-sm btn-ghost" data-act="sem" data-d="1">→</button></div>';
    for (var i = 0; i < 7; i++) {
      var f = addDias(ini, i);
      h += '<div class="card coc-dia' + (f === hoyF ? ' coc-dia-hoy' : '') + (f < hoyF ? ' coc-pasado' : '') + '"><div class="coc-dia-t">' + esc(nombreDia(f)) + ' <small>' + esc(fmtFecha(f, 'corta')) + (f === hoyF ? ' · hoy' : '') + '</small></div>' +
        filaServicio(f, 'almuerzo') + filaServicio(f, 'cena') + '</div>';
    }
    h += '<div class="coc-wa"><button class="btn btn-primary" data-act="sugerir">✨ Sugerir menú automático</button></div>';

    // platos en descanso (lenguaje simple)
    var rows = [], libres = 0;
    platos().filter(function (p) { return p.tipo === 'almuerzo' || p.tipo === 'cena'; }).forEach(function (p) {
      var disp = disponibleDesde(p.id, p.tipo === 'cena' ? 'cena' : 'almuerzo', hoyF);
      if (disp && disp <= hoyF) { libres++; return; }
      var ult = ultimoUso(p.id, hoyF), prox = proximoProg(p.id, addDias(hoyF, 1)), d = ult ? Math.abs(diasEntre(ult, hoyF)) : -1;
      var a1 = prox ? 'Está en el menú del ' + fmtFecha(prox, 'corta') : d === 0 ? 'Se sirve hoy' : d > 0 ? 'Se sirvió hace ' + d + ' día' + (d === 1 ? '' : 's') : 'Salió hace poco';
      rows.push({ p: p, disp: disp, txt: prox ? a1 : a1 + (disp ? ' · se puede repetir desde el ' + fmtFecha(disp, 'corta') : '') });
    });
    rows.sort(function (a, b) { return (a.disp || '9999').localeCompare(b.disp || '9999') || a.p.nombre.localeCompare(b.p.nombre); });
    if (rows.length) h += '<div class="card coc-semaforo"><div class="card-head"><h3>Platos en descanso</h3></div><div class="muted">Los otros ' + libres + ' platos se pueden usar hoy.</div><ul class="coc-list">' + rows.slice(0, 8).map(function (r) {
      return '<li class="coc-sem-li"><b>' + esc(r.p.nombre) + '</b><span class="muted">' + esc(r.txt) + '</span></li>';
    }).join('') + '</ul></div>';
    return h;
  }

  function abrirCelda(f, s) {
    var m = slot(f, s) || {};
    var need = dietasNecesarias(f, s);
    var needTxt = Object.keys(need).map(function (k) { return txtFalta(k, need[k]); }).join(', ');
    var sel = { plato: m.platoId || null };
    var cands = platos().filter(function (p) { return p.tipo === 'almuerzo' || p.tipo === 'cena'; }).map(function (p) {
      var cf = conflictos(f, s, p.id);
      return { p: p, cf: cf, disp: cf.length ? disponibleDesde(p.id, s, f) : null };
    });
    cands = cands.filter(function (c) { return !c.cf.length || sel.plato === c.p.id; });
    cands.sort(function (a, b) {
      if (!!a.cf.length !== !!b.cf.length) return a.cf.length ? 1 : -1;
      var ta = a.p.tipo === s ? 0 : 1, tb = b.p.tipo === s ? 0 : 1;
      if (ta !== tb) return ta - tb;
      return a.p.nombre.localeCompare(b.p.nombre);
    });
    var html = '<p class="muted">' + esc(nombreDia(f) + ' ' + fmtFecha(f, 'larga')) + ' · ' + (s === 'almuerzo' ? 'Almuerzo' : 'Cena') + '</p>';
    if (needTxt) html += '<div class="coc-aviso">⚠️ Hay ' + esc(needTxt) + ': asegúrate de ofrecer alternativa.</div>';
    html += '<div id="coc-m-list" class="coc-opts">' + cands.map(function (c) {
      var falt = dietasFaltantes(c.p, need);
      var h = '<button type="button" class="coc-opt' + (c.cf.length ? ' coc-opt-bad' : '') + (sel.plato === c.p.id ? ' sel' : '') + '" data-id="' + c.p.id + '">' +
        '<span class="coc-opt-n">' + esc(c.p.nombre) + ' ' + aptoChips(c.p) + '</span>';
      if (c.cf.length) h += '<span class="coc-opt-r">⛔ ' + esc(c.cf[0].txt) + '</span>';
      else h += '<span class="coc-opt-r coc-ok">✔ Disponible</span>';
      if (falt.length) h += '<span class="coc-opt-r coc-opt-d">⚠️ ' + ((need.vegano || need.vegetariano) && llevaCarne(c.p) ? 'Lleva carne. ' : '') + 'Hay ' + falt.map(function (k) { return txtFalta(k, need[k]); }).join(', ') + ': elige alternativa</span>';
      return h + '</button>';
    }).join('') + '</div>';
    var posts = platos().filter(function (p) { return p.tipo === 'postre'; });
    html += '<div class="form-grid coc-m-form"><label>Postre<select id="coc-m-postre"><option value="">— sin postre —</option>' + posts.map(function (p) { return '<option value="' + p.id + '"' + (m.postreId === p.id ? ' selected' : '') + '>' + esc(p.nombre) + '</option>'; }).join('') + '</select></label>';
    var altC = platos().filter(function (p) { return p.tipo !== 'postre' && Object.keys(need).every(function (k) { return L(p.apto).indexOf(k) >= 0; }); });
    html += '<label>Alternativa para dietas<select id="coc-m-alt"><option value="">— ninguna —</option>' + altC.map(function (p) { return '<option value="' + p.id + '"' + (m.altId === p.id ? ' selected' : '') + '>' + esc(p.nombre) + '</option>'; }).join('') + '</select></label></div>';

    modal({
      titulo: 'Cambiar plato', html: html, ancho: 640, acciones: [
        { label: 'Quitar plato', clase: 'btn-ghost', onClick: function () { var x = slot(f, s); if (x) { x.platoId = null; x.altId = null; guardar(); } limpiar(); render(); toast('Plato quitado'); } },
        { label: 'Guardar', clase: 'btn-primary', onClick: function () {
          if (!sel.plato) { toast('Elige un plato de la lista'); return false; }
          var x = setSlot(f, s);
          x.platoId = sel.plato;
          var po = document.getElementById('coc-m-postre'), al = document.getElementById('coc-m-alt');
          x.postreId = po && po.value ? po.value : null;
          x.altId = al && al.value ? al.value : null;
          guardar(); limpiar(); render();
          var cf = conflictos(f, s, sel.plato);
          toast(cf.length ? '⚠️ Guardado, pero repite plato: ' + cf[0].txt : 'Menú actualizado ✔');
        } }
      ]
    });
    esperar('coc-m-list', function (list) {
      list.addEventListener('click', function (e) {
        var b = e.target.closest('.coc-opt'); if (!b) return;
        sel.plato = b.getAttribute('data-id');
        Array.prototype.forEach.call(list.querySelectorAll('.coc-opt'), function (x) { x.classList.remove('sel'); });
        b.classList.add('sel');
      });
    });
  }

  function sugerir() {
    var ini = hoy(), fixed = 0, posts = platos().filter(function (p) { return p.tipo === 'postre'; });
    for (var i = 0; i < 14; i++) {
      var f = addDias(ini, i);
      SERVS.forEach(function (s) {
        var m = slot(f, s), cur = m && m.platoId;
        var conf = cur ? conflictos(f, s, cur).length : 0, need = dietasNecesarias(f, s);
        if (!cur || conf) {
          var cands = platos().filter(function (p) { return (p.tipo === 'almuerzo' || p.tipo === 'cena') && !conflictos(f, s, p.id).length; });
          cands.sort(function (a, b) {
            var ca = dietasFaltantes(a, need).length ? 1 : 0, cb = dietasFaltantes(b, need).length ? 1 : 0;
            if (ca !== cb) return ca - cb;
            var ta = a.tipo === s ? 0 : 1, tb = b.tipo === s ? 0 : 1;
            if (ta !== tb) return ta - tb;
            return (ultimoUso(a.id, '9999') || '').localeCompare(ultimoUso(b.id, '9999') || '');
          });
          if (cands.length) { var x = setSlot(f, s); x.platoId = cands[0].id; x.altId = null; fixed++; }
        }
        // dietas: si el plato no sirve a todos, dejar una alternativa que sí
        var mm = slot(f, s), pl = mm && platoPorId(mm.platoId);
        if (pl) {
          var alt = platoPorId(mm.altId);
          var falt = dietasFaltantes(pl, need).filter(function (k) { return !alt || L(alt.apto).indexOf(k) < 0; });
          if (falt.length) {
            var todas = dietasFaltantes(pl, need);
            var na = elegirAlt(f, s, todas, i);
            if (na) { mm.altId = na.id; fixed++; }
          }
        }
        if (mm && mm.platoId && !mm.postreId && posts.length) mm.postreId = posts[(i + (s === 'cena' ? 3 : 0)) % posts.length].id;
      });
    }
    guardar(); limpiar(); render();
    toast(fixed ? '✨ Menú listo: ' + fixed + ' ajuste' + (fixed === 1 ? '' : 's') + ' (sin repetir platos y con opción para cada dieta)' : 'Todo el menú ya está bien ✔');
    if (typeof registrarActividad === 'function' && fixed) registrarActividad('🍽️', 'Menú automático: ' + fixed + ' ajustes por rotación de platos y dietas');
  }

  /* ---------- TAB RECETARIO ---------- */
  function tabReceta() {
    var tipos = ['todos', 'desayuno-especial', 'almuerzo', 'cena', 'postre'];
    var h = '<div class="row coc-recetas-top"><div class="tabs coc-sub-tabs">' + tipos.map(function (t) {
      return '<button class="tab' + (st.filtroR === t ? ' active' : '') + '" data-act="filtroR" data-v="' + t + '">' + (t === 'todos' ? 'Todos' : TIPO_LBL[t]) + '</button>';
    }).join('') + '</div><span class="spacer"></span><button class="btn btn-primary" data-act="calc-dia">🧮 Calcular para hoy</button></div><div class="grid-3 coc-recetas">';
    platos().filter(function (p) { return st.filtroR === 'todos' || p.tipo === st.filtroR; }).forEach(function (p) {
      h += '<div class="card coc-receta"><div class="card-head"><h4>' + esc(p.nombre) + '</h4></div><div class="row"><span class="badge b-info">' + esc(TIPO_LBL[p.tipo] || p.tipo) + '</span> ' + aptoChips(p) + '</div>' +
        '<ul class="coc-ing">' + L(p.ingredientes).map(function (i) {
          var it = invPorId(i.invId);
          return '<li><span>' + esc(it ? it.nombre : i.invId) + '</span><b>' + num(i.cant) + ' ' + esc(it ? it.unidad : '') + '</b></li>';
        }).join('') + '</ul><div class="muted coc-sub">por persona</div>' +
        '<button class="btn btn-sm" data-act="calc-plato" data-id="' + p.id + '">Calcular cantidades</button></div>';
    });
    return h + '</div>';
  }

  function necesidades(items) {
    var tot = {};
    items.forEach(function (x) {
      L(x.plato && x.plato.ingredientes).forEach(function (i) { tot[i.invId] = (tot[i.invId] || 0) + i.cant * x.pax; });
    });
    return Object.keys(tot).map(function (id) {
      var it = invPorId(id), need = tot[id], stock = it ? it.stock || 0 : 0;
      return { invId: id, it: it, need: need, stock: stock, falta: Math.max(0, need - stock) };
    });
  }
  function modalCalculo(titulo, items, intro) {
    var rows = necesidades(items);
    var faltan = rows.filter(function (r) { return r.falta > 0.0001; });
    var html = '<p class="muted">' + esc(intro) + '</p>';
    if (!rows.length) html += '<div class="empty">No hay platos para calcular.</div>';
    else {
      html += '<table class="table"><thead><tr><th>Ingrediente</th><th>Necesario</th><th>En stock</th><th>Faltante</th></tr></thead><tbody>' +
        rows.map(function (r) {
          var u = r.it ? r.it.unidad : '';
          return '<tr class="' + (r.falta > 0.0001 ? 'coc-falta' : '') + '"><td>' + esc(r.it ? r.it.nombre : r.invId) + '</td><td>' + num(r.need) + ' ' + esc(u) + '</td><td>' + num(r.stock) + '</td><td>' + (r.falta > 0.0001 ? '<span class="badge b-danger">' + num(r.falta) + ' ' + esc(u) + '</span>' : '<span class="badge b-ok">OK</span>') + '</td></tr>';
        }).join('') + '</tbody></table>';
      html += faltan.length ? '<div class="coc-aviso">⚠️ ' + faltan.length + ' ingrediente' + (faltan.length === 1 ? '' : 's') + ' con stock insuficiente.</div>' : '<div class="coc-ok-box">✔ Hay stock suficiente de todo.</div>';
    }
    var acciones = [{ label: 'Cerrar', clase: 'btn-ghost' }];
    if (faltan.length) acciones.push({ label: 'Agregar faltantes al pedido', clase: 'btn-primary', onClick: function () {
      if (!Array.isArray(D().pedidoBorrador)) DB.pedidoBorrador = [];
      faltan.forEach(function (r) {
        var ex = DB.pedidoBorrador.filter(function (b) { return b.invId === r.invId; })[0];
        var c = Math.ceil(r.falta * 10) / 10;
        if (ex) ex.cant = Math.max(ex.cant, c); else DB.pedidoBorrador.push({ invId: r.invId, cant: c });
      });
      guardar();
      if (typeof registrarActividad === 'function') registrarActividad('📝', 'Cocina agregó ' + faltan.length + ' faltantes al pedido a proveedores');
      toast('Agregado al pedido. Revísalo en Inventario → Pedidos a proveedores.');
    } });
    modal({ titulo: titulo, html: html, ancho: 640, acciones: acciones });
  }
  function calcDia() {
    var f = hoy(), c = (typeof comensales === 'function' ? comensales(f) : null) || { almuerzo: 0, cena: 0 }, items = [], det = [];
    SERVS.forEach(function (s) {
      var m = slot(f, s), p = m && platoPorId(m.platoId), po = m && platoPorId(m.postreId);
      if (p) { items.push({ plato: p, pax: c[s] || 0 }); det.push(s + ': ' + p.nombre + ' × ' + (c[s] || 0)); }
      if (po) items.push({ plato: po, pax: c[s] || 0 });
    });
    modalCalculo('Calcular para hoy', items, items.length ? det.join(' · ') : 'No hay menú definido para hoy.');
  }
  function calcPlato(id) {
    var p = platoPorId(id); if (!p) return;
    var c = (typeof comensales === 'function' ? comensales(hoy()) : null) || { almuerzo: 0, cena: 0 };
    var base = p.tipo === 'cena' ? c.cena : c.almuerzo;
    modal({
      titulo: p.nombre, ancho: 380, html: '<div class="form-grid"><label>¿Para cuántas personas?<input type="number" id="coc-pax" min="1" value="' + (base || 10) + '"></label></div><p class="muted">Hoy hay ' + (base || 0) + ' comensales para este servicio.</p>',
      acciones: [{ label: 'Cancelar', clase: 'btn-ghost' }, { label: 'Calcular', clase: 'btn-primary', onClick: function () {
        var pax = parseInt((document.getElementById('coc-pax') || {}).value, 10) || 1;
        setTimeout(function () { modalCalculo(p.nombre + ' × ' + pax, [{ plato: p, pax: pax }], 'Cantidades para ' + pax + ' personas.'); }, 80);
      } }]
    });
  }

  /* ---------- Vista ---------- */
  function cuerpo() {
    limpiar();
    var tabs = [['hoy', 'Hoy'], ['menu', 'Menú'], ['receta', 'Recetario']];
    var h = '<div class="tabs coc-tabs">' + tabs.map(function (t) { return '<button class="tab' + (st.tab === t[0] ? ' active' : '') + '" data-act="tab" data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
    h += st.tab === 'menu' ? tabMenu() : st.tab === 'receta' ? tabReceta() : tabHoy();
    return h;
  }

  function usr(u) { return u || (typeof window !== 'undefined' && window.usuario) || (typeof W !== 'undefined' && W.usuario) || null; }
  function tieneAreaU(u, a) {
    u = usr(u); if (!u) return false;
    if (u.tipo === 'admin' || u.area === 'admin') return true;
    if (typeof rolesDe === 'function') { var r = rolesDe(u); return L(r).indexOf('admin') >= 0 || L(r).indexOf(a) >= 0; }
    return u.area === a || L(u.roles).indexOf(a) >= 0;
  }
  function visibleCocina(u) {
    u = usr(u); if (!u) return false;
    if (tieneAreaU(u, 'cocina')) return true;
    try { if (typeof puede === 'function' && puede('cocina')) return true; } catch (e) { }
    return false;
  }

  if (typeof registrarVista === 'function') registrarVista('cocina', {
    titulo: 'Cocina', ico: '🍽️', orden: 40, grupo: 'Cocina', visible: visibleCocina,
    render: function (params) {
      if (params && params.tab) st.tab = params.tab;
      return '<div class="view-head"><div class="vh-txt"><h2>Cocina</h2></div></div><div class="coc-wrap">' + cuerpo() + '</div>';
    },
    bind: function (root) {
      var wrap = root.querySelector('.coc-wrap'); if (!wrap) return;
      function pintar() { wrap.innerHTML = cuerpo(); }
      wrap.addEventListener('click', function (e) {
        var el = e.target.closest('[data-act]'); if (!el) return;
        var a = el.getAttribute('data-act');
        if (a === 'tab') { st.tab = el.getAttribute('data-v'); pintar(); }
        else if (a === 'filtroR') { st.filtroR = el.getAttribute('data-v'); pintar(); }
        else if (a === 'sem') { var d = parseInt(el.getAttribute('data-d'), 10); st.sem = d === 0 ? 0 : st.sem + d; pintar(); }
        else if (a === 'celda') abrirCelda(el.getAttribute('data-f'), el.getAttribute('data-s'));
        else if (a === 'sugerir') sugerir();
        else if (a === 'calc-dia') calcDia();
        else if (a === 'calc-plato') calcPlato(el.getAttribute('data-id'));
      });
      wrap.addEventListener('change', function (e) {
        if (e.target && e.target.id === 'coc-dias') {
          var v = Math.max(0, Math.min(30, parseInt(e.target.value, 10) || 0));
          if (!D().config) DB.config = {};
          if (!DB.config.reglaNoRepetir) DB.config.reglaNoRepetir = { dias: 7, modo: 'estadia' };
          DB.config.reglaNoRepetir.dias = v;
          guardar(); pintar(); toast('Regla: ' + v + ' días');
        }
      });
    }
  });

  if (typeof registrarWidget === 'function') registrarWidget('cocina_hoy', {
    orden: 20,
    visible: function (u) { return visibleCocina(u); },
    render: function () {
      var f = hoy();
      var c = (typeof comensales === 'function' ? comensales(f) : null) || { desayuno: 0, almuerzo: 0, cena: 0 };
      var h = '<div class="card coc-w"><div class="card-head"><h3>🍽️ Hoy en cocina</h3></div><div class="coc-w-n">🥐 <b>' + c.desayuno + '</b> · 🍲 <b>' + c.almuerzo + '</b> · 🍷 <b>' + c.cena + '</b></div>';
      var dd = dietasServicio(f, 'almuerzo').concat(dietasServicio(f, 'cena')), vistos = {}, uniq = [];
      dd.forEach(function (d) { var k = d.nombre + d.dieta; if (!vistos[k]) { vistos[k] = 1; uniq.push(d); } });
      if (uniq.length) h += '<div class="coc-w-d">🥗 ' + uniq.slice(0, 3).map(function (d) { return esc(d.nombre) + ' (' + esc(DIETA_LBL[d.dieta] || d.dieta) + ')'; }).join(', ') + (uniq.length > 3 ? ' +' + (uniq.length - 3) : '') + '</div>';
      SERVS.forEach(function (s) {
        var m = slot(f, s), p = m && platoPorId(m.platoId);
        h += '<div class="coc-w-p"><span class="muted">' + (s === 'almuerzo' ? 'Almuerzo' : 'Cena') + '</span> ' + (p ? esc(p.nombre) : '<span class="muted">sin plato</span>') + '</div>';
      });
      return h + '<div class="row coc-gap"><button class="btn btn-sm" data-ir="cocina">Abrir cocina</button></div></div>';
    },
    bind: function (root) {
      Array.prototype.forEach.call(root.querySelectorAll('[data-ir="cocina"]'), function (b) { b.addEventListener('click', function () { irA('cocina'); }); });
    }
  });
})();
