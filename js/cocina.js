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
      // conflictos deliberados para que la demo muestre alertas rojas
      almByDay[3] = almByDay[1];   // mismo almuerzo con 2 días de diferencia
      cenByDay[5] = cenByDay[2];   // misma cena con 3 días de diferencia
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
  function conflictos(f, s, platoId) {
    var res = [];
    if (!platoId) return res;
    var dias = extraDias(), mine = comen(f, s);
    L(D().menu).forEach(function (m) {
      if (m.platoId !== platoId) return;
      if (m.fecha === f && m.servicio === s) return;
      var otras = comen(m.fecha, m.servicio);
      var comunes = mine.filter(function (r) { return otras.some(function (o) { return o.id === r.id; }); });
      var gap = Math.abs(diasEntre(f, m.fecha));
      if (comunes.length) {
        var nombres = comunes.map(nombreRes);
        var corto = nombres.slice(0, 3).join(', ') + (nombres.length > 3 ? ' y ' + (nombres.length - 3) + ' más' : '');
        res.push({ tipo: 'huesped', f2: m.fecha, s2: m.servicio, txt: corto + ' ' + cuando(m.fecha, f) });
      } else if (dias > 0 && gap < dias) {
        res.push({ tipo: 'intervalo', f2: m.fecha, s2: m.servicio, txt: 'Se repite a solo ' + gap + ' día' + (gap === 1 ? '' : 's') + ' (' + nombreDia(m.fecha) + ' ' + fmtFecha(m.fecha, 'corta') + '); mínimo ' + dias });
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

  /* ---------- TAB HOY ---------- */
  function resumenHoy() {
    var f = hoy();
    var c = (typeof comensales === 'function' ? comensales(f) : null) || { desayuno: 0, almuerzo: 0, cena: 0, dietas: {} };
    var activas = reservasDia(f);
    var dietaRows = [];
    activas.forEach(function (r) {
      Object.keys(r.dietas || {}).forEach(function (k) {
        if (r.dietas[k] > 0) dietaRows.push({ nombre: nombreRes(r), dieta: k, n: r.dietas[k] });
      });
    });
    var llegan = L(D().reservas).filter(function (r) { return r.checkin === f && r.estado !== 'cancelada' && r.plan && r.plan !== 'desayuno'; });
    var cambios = [];
    L(D().reservas).forEach(function (r) {
      if (r.estado === 'cancelada') return;
      L(r.omitidas).forEach(function (o) {
        if (o.fecha === f) cambios.push({ ia: !!(o.origen === 'ia' || o.ia || o.por === 'ia'), txt: nombreRes(r) + ' no ' + (o.servicio === 'cena' ? 'cena' : o.servicio === 'almuerzo' ? 'almuerza' : 'desayuna') + ' hoy' });
      });
      L(r.extras).forEach(function (o) {
        if (o.fecha === f) cambios.push({ ia: !!(o.origen === 'ia' || o.ia || o.por === 'ia'), txt: nombreRes(r) + ': +' + (o.pax || 1) + ' ' + (o.servicio || 'comida') + ' extra hoy' });
      });
    });
    var lunch = L(D().inscripciones).filter(function (i) {
      return /lunch/i.test(i.amenidadId || '') && i.estado !== 'cancelada' && (i.fecha === f || i.fecha === addDias(f, 1));
    });
    return { c: c, pax: typeof paxEnCasa === 'function' ? paxEnCasa(f) : 0, dietaRows: dietaRows, llegan: llegan, cambios: cambios, lunch: lunch };
  }

  function textoResumenWA(r) {
    var f = hoy();
    var al = slot(f, 'almuerzo'), ce = slot(f, 'cena');
    var pa = al && platoPorId(al.platoId), pc = ce && platoPorId(ce.platoId);
    var l = [];
    l.push('*Resumen de cocina · ' + fmtFecha(f, 'larga') + '*');
    l.push('Huéspedes en casa: ' + r.pax);
    l.push('Desayunos: ' + r.c.desayuno + ' · Almuerzos: ' + r.c.almuerzo + ' · Cenas: ' + r.c.cena);
    if (pa || pc) l.push('Menú: ' + (pa ? 'Almuerzo ' + pa.nombre : '') + (pa && pc ? ' · ' : '') + (pc ? 'Cena ' + pc.nombre : ''));
    if (r.dietaRows.length) l.push('Dietas: ' + r.dietaRows.map(function (d) { return d.nombre + ' ' + d.n + ' ' + (DIETA_LBL[d.dieta] || d.dieta); }).join('; '));
    if (r.llegan.length) l.push('Llegan hoy y cenan: ' + r.llegan.map(function (x) { return nombreRes(x) + ' (' + x.pax + ')'; }).join('; '));
    if (r.cambios.length) l.push('Cambios: ' + r.cambios.map(function (x) { return x.txt; }).join('; '));
    if (r.lunch.length) l.push('Lunch boxes: ' + r.lunch.reduce(function (a, i) { return a + (i.pax || 1); }, 0));
    return l.join('\n');
  }

  function barras7() {
    var dias = [], max = 1;
    for (var i = 0; i < 7; i++) {
      var f = addDias(hoy(), i);
      var c = (typeof comensales === 'function' ? comensales(f) : null) || { desayuno: 0, almuerzo: 0, cena: 0 };
      dias.push({ f: f, c: c });
      max = Math.max(max, c.desayuno, c.almuerzo, c.cena);
    }
    var h = '<div class="coc-chart">';
    dias.forEach(function (d, i) {
      h += '<div class="coc-chart-col' + (i === 0 ? ' coc-hoy' : '') + '"><div class="coc-bars">';
      [['desayuno', d.c.desayuno], ['almuerzo', d.c.almuerzo], ['cena', d.c.cena]].forEach(function (b) {
        h += '<div class="coc-bar-wrap" title="' + b[0] + ': ' + b[1] + '"><span class="coc-bar-n">' + b[1] + '</span><div class="coc-bar coc-bar-' + b[0] + '" style="height:' + Math.round((b[1] / max) * 100) + '%"></div></div>';
      });
      h += '</div><div class="coc-chart-lbl">' + (i === 0 ? 'Hoy' : esc(nombreDia(d.f).slice(0, 3))) + '<small>' + esc(fmtFecha(d.f, 'corta')) + '</small></div></div>';
    });
    h += '</div><div class="coc-leyenda"><span><i class="coc-bar-desayuno"></i> Desayuno</span><span><i class="coc-bar-almuerzo"></i> Almuerzo</span><span><i class="coc-bar-cena"></i> Cena</span></div>';
    return h;
  }

  function tabHoy() {
    var r = resumenHoy(), f = hoy();
    var dietTot = Object.keys(r.c.dietas || {}).reduce(function (a, k) { return a + (r.c.dietas[k] || 0); }, 0);
    var h = '<div class="coc-kpis">' +
      '<div class="kpi coc-kpi-big"><div class="kpi-num">' + r.pax + '</div><div class="kpi-label">Huéspedes en casa</div><div class="kpi-sub">' + reservasDia(f).length + ' reservas activas</div></div>' +
      '<div class="kpi"><div class="kpi-num">🥐 ' + r.c.desayuno + '</div><div class="kpi-label">Desayunos</div></div>' +
      '<div class="kpi"><div class="kpi-num">🍲 ' + r.c.almuerzo + '</div><div class="kpi-label">Almuerzos</div></div>' +
      '<div class="kpi"><div class="kpi-num">🍷 ' + r.c.cena + '</div><div class="kpi-label">Cenas</div></div>' +
      '<div class="kpi"><div class="kpi-num">🥗 ' + dietTot + '</div><div class="kpi-label">Dietas especiales</div></div></div>';

    // menú de hoy
    h += '<div class="grid-2 coc-gap">';
    h += '<div class="card"><div class="card-head"><h3>Menú de hoy</h3></div>';
    SERVS.forEach(function (s) {
      var m = slot(f, s), p = m && platoPorId(m.platoId), po = m && platoPorId(m.postreId);
      var cf = m ? conflictos(f, s, m.platoId) : [];
      h += '<div class="coc-hoy-menu"><b>' + (s === 'almuerzo' ? '🍲 Almuerzo' : '🍷 Cena') + '</b> · ' + r.c[s] + ' comensales<div>' +
        (p ? esc(p.nombre) + ' ' + aptoChips(p) : '<span class="muted">Sin plato definido</span>') +
        (po ? '<div class="muted">🍮 ' + esc(po.nombre) + '</div>' : '') +
        (cf.length ? '<div class="badge b-danger" title="' + esc(cf.map(function (c) { return c.txt; }).join('\n')) + '">⚠️ Repite plato</div>' : '') + '</div></div>';
    });
    h += '<div class="row"><button class="btn btn-sm" data-act="tab" data-v="menu">Ver menú y rotación →</button></div></div>';

    // dietas
    h += '<div class="card"><div class="card-head"><h3>Dietas especiales hoy</h3></div>';
    if (r.dietaRows.length) {
      h += '<ul class="coc-list">' + r.dietaRows.map(function (d) {
        return '<li>' + (DIETA_ICO[d.dieta] || '🍽️') + ' <b>' + esc(d.nombre) + '</b><span class="muted"> · ' + d.n + ' ' + esc(DIETA_LBL[d.dieta] || d.dieta) + '</span></li>';
      }).join('') + '</ul>';
    } else h += '<div class="empty">Sin dietas especiales hoy.</div>';
    h += '</div></div>';

    h += '<div class="grid-3 coc-gap">';
    h += '<div class="card"><div class="card-head"><h3>Llegadas que cenan hoy</h3></div>';
    if (r.llegan.length) {
      h += '<ul class="coc-list">' + r.llegan.map(function (x) {
        return '<li>🧳 <b>' + esc(nombreRes(x)) + '</b><span class="muted"> · ' + x.pax + ' pax · ' + (x.plan === 'pension_completa' ? 'pensión completa' : 'media pensión') + '</span></li>';
      }).join('') + '</ul>';
    } else h += '<div class="empty">Nadie llega hoy con cena.</div>';
    h += '</div>';

    h += '<div class="card"><div class="card-head"><h3>Cambios del día</h3></div>';
    if (r.cambios.length) {
      h += '<ul class="coc-list">' + r.cambios.map(function (x) { return '<li>' + (x.ia ? '🤖' : '🛎️') + ' ' + esc(x.txt) + (x.ia ? ' <span class="badge b-info">IA</span>' : '') + '</li>'; }).join('') + '</ul>';
    } else h += '<div class="empty">Sin cambios. Cuando la IA o recepción omitan/agreguen comidas, aparecen aquí.</div>';
    h += '</div>';

    h += '<div class="card"><div class="card-head"><h3>🥡 Lunch boxes</h3></div>';
    if (r.lunch.length) {
      h += '<ul class="coc-list">' + r.lunch.map(function (i) {
        var res = typeof reservaPorId === 'function' ? reservaPorId(i.reservaId) : null;
        return '<li><b>' + (i.fecha === f ? 'Hoy' : 'Mañana') + '</b> · ' + (i.pax || 1) + ' box · ' + esc(res ? nombreRes(res) : 'Huésped') + (i.hora ? '<span class="muted"> · sale ' + esc(i.hora) + '</span>' : '') + '</li>';
      }).join('') + '</ul>';
    } else h += '<div class="empty">Sin lunch boxes pedidos.</div>';
    h += '</div></div>';

    h += '<div class="card coc-gap"><div class="card-head"><h3>Pronóstico de comensales · próximos 7 días</h3></div>' + barras7() + '</div>';

    h += '<div class="card coc-gap coc-wa"><div><b>Avisar al equipo de cocina</b><div class="muted">Resumen del día listo para pegar en el grupo de WhatsApp de cocina.</div></div>' +
      btnWA(telCocina(), textoResumenWA(r), 'Enviar resumen al equipo de cocina por WhatsApp') + '</div>';
    return h;
  }

  /* ---------- TAB MENÚ ---------- */
  function celdaHTML(f, s) {
    var m = slot(f, s), p = m && platoPorId(m.platoId), po = m && platoPorId(m.postreId), alt = m && platoPorId(m.altId);
    var n = (typeof comensales === 'function' ? (comensales(f) || {})[s] : 0) || 0;
    if (!p) return '<td class="coc-cell coc-vacio" data-act="celda" data-f="' + f + '" data-s="' + s + '"><div class="muted">＋ Elegir plato</div><div class="coc-cn">' + n + ' comensales</div></td>';
    var cf = conflictos(f, s, m.platoId), need = dietasNecesarias(f, s);
    var falt = dietasFaltantes(p, need).filter(function (k) { return !alt || L(alt.apto).indexOf(k) < 0; });
    var tip = cf.map(function (c) { return c.txt; });
    falt.forEach(function (k) { tip.push('Hay ' + need[k] + ' ' + DIETA_LBL[k] + (need[k] > 1 ? 's' : '') + ': falta alternativa'); });
    var h = '<td class="coc-cell' + (cf.length ? ' coc-conf' : '') + (f < hoy() ? ' coc-pasado' : '') + '" data-act="celda" data-f="' + f + '" data-s="' + s + '"' + (tip.length ? ' title="' + esc(tip.join('\n')) + '"' : '') + '>' +
      '<div class="coc-plato">' + esc(p.nombre) + '</div>' + (po ? '<div class="coc-postre">🍮 ' + esc(po.nombre) + '</div>' : '');
    if (alt) h += '<div class="coc-alt">↪ ' + esc(alt.nombre) + '</div>';
    if (cf.length) h += '<div class="coc-warn">⛔ ' + esc(cf[0].txt) + '</div>';
    falt.forEach(function (k) { h += '<div class="coc-warn coc-warn-d">⚠️ ' + need[k] + ' ' + esc(DIETA_LBL[k]) + (need[k] > 1 ? 's' : '') + ': elige alternativa</div>'; });
    h += '<div class="coc-cn">' + n + ' comensales</div></td>';
    return h;
  }

  function tabMenu() {
    var ini = addDias(hoy(), st.sem * 7), dias = extraDias(), est = estadiaMasLarga();
    var h = '<div class="card coc-regla"><div class="card-head"><h3>🔁 Regla de rotación</h3></div>' +
      '<p><b>Ningún huésped come el mismo plato dos veces durante su estadía.</b> Cada celda se revisa contra las reservas presentes ese día y los demás días donde aparece el plato.</p>' +
      '<div class="coc-regla-row"><div class="chip">🛏️ Estadía más larga en casa: <b>' + est.n + ' noches</b>' + (est.r ? ' (' + esc(nombreRes(est.r)) + ')' : '') + ' → un plato no puede repetirse antes de ' + est.n + ' días para esa reserva</div>' +
      '<label class="coc-extra">Mínimo extra global (días): <input type="number" min="0" max="30" id="coc-dias" value="' + dias + '"></label>' +
      '<button class="btn btn-primary" data-act="sugerir">✨ Sugerir menú automático</button></div></div>';

    h += '<div class="coc-menu-layout"><div class="card"><div class="card-head"><h3>Semana ' + esc(fmtFecha(ini, 'corta')) + ' – ' + esc(fmtFecha(addDias(ini, 6), 'corta')) + '</h3>' +
      '<div class="row"><button class="btn btn-sm btn-ghost" data-act="sem" data-d="-1">←</button><button class="btn btn-sm btn-ghost" data-act="sem" data-d="0">Hoy</button><button class="btn btn-sm btn-ghost" data-act="sem" data-d="1">→</button></div></div>' +
      '<div class="coc-tabla-wrap"><table class="coc-tabla"><thead><tr><th>Día</th><th>🍲 Almuerzo</th><th>🍷 Cena</th></tr></thead><tbody>';
    for (var i = 0; i < 7; i++) {
      var f = addDias(ini, i);
      h += '<tr class="' + (f === hoy() ? 'coc-fila-hoy' : '') + '"><th><b>' + esc(nombreDia(f)) + '</b><small>' + esc(fmtFecha(f, 'corta')) + '</small></th>' + celdaHTML(f, 'almuerzo') + celdaHTML(f, 'cena') + '</tr>';
    }
    h += '</tbody></table></div><div class="coc-leyenda"><span class="coc-lg coc-lg-ok"></span> Sin repetición <span class="coc-lg coc-lg-bad"></span> Conflicto (pasa el mouse para ver quién) <span class="coc-lg coc-lg-d"></span> Falta alternativa de dieta</div></div>';

    // Intervalos
    var hoyF = hoy();
    h += '<div class="card coc-intervalos"><div class="card-head"><h3>Intervalos por plato</h3></div><div class="muted coc-sub">Último servicio y primera fecha en que puede volver a salir.</div><div class="coc-int-scroll"><table class="table"><thead><tr><th>Plato</th><th>Último</th><th>Próximo</th><th>Disponible</th></tr></thead><tbody>';
    platos().filter(function (p) { return p.tipo === 'almuerzo' || p.tipo === 'cena'; }).forEach(function (p) {
      var u = ultimoUso(p.id, hoyF), pr = proximoProg(p.id, hoyF);
      var s = p.tipo === 'cena' ? 'cena' : 'almuerzo';
      var disp = disponibleDesde(p.id, s, hoyF);
      h += '<tr><td>' + esc(p.nombre) + '</td><td>' + (u ? esc(fmtFecha(u, 'corta')) : '<span class="muted">—</span>') + '</td><td>' + (pr ? esc(fmtFecha(pr, 'corta')) : '<span class="muted">—</span>') + '</td><td>' +
        (disp && disp <= hoyF ? '<span class="badge b-ok">Ya</span>' : '<span class="badge b-warn">' + esc(etqDisp(disp)) + '</span>') + '</td></tr>';
    });
    h += '</tbody></table></div></div></div>';
    return h;
  }

  function abrirCelda(f, s) {
    var m = slot(f, s) || {};
    var need = dietasNecesarias(f, s);
    var needTxt = Object.keys(need).map(function (k) { return need[k] + ' ' + DIETA_LBL[k] + (need[k] > 1 ? 's' : ''); }).join(', ');
    var sel = { plato: m.platoId || null };
    var cands = platos().filter(function (p) { return p.tipo === 'almuerzo' || p.tipo === 'cena'; }).map(function (p) {
      var cf = conflictos(f, s, p.id);
      return { p: p, cf: cf, disp: cf.length ? disponibleDesde(p.id, s, f) : null };
    });
    cands.sort(function (a, b) {
      if (!!a.cf.length !== !!b.cf.length) return a.cf.length ? 1 : -1;
      var ta = a.p.tipo === s ? 0 : 1, tb = b.p.tipo === s ? 0 : 1;
      if (ta !== tb) return ta - tb;
      return a.p.nombre.localeCompare(b.p.nombre);
    });
    var html = '<p class="muted">' + esc(nombreDia(f) + ' ' + fmtFecha(f, 'larga')) + ' · ' + (s === 'almuerzo' ? 'Almuerzo' : 'Cena') + ' · ' + comen(f, s).length + ' reservas comen' + '</p>';
    if (needTxt) html += '<div class="coc-aviso">⚠️ Hay ' + esc(needTxt) + ': asegúrate de ofrecer alternativa.</div>';
    html += '<div id="coc-m-list" class="coc-opts">' + cands.map(function (c) {
      var falt = dietasFaltantes(c.p, need);
      var h = '<button type="button" class="coc-opt' + (c.cf.length ? ' coc-opt-bad' : '') + (sel.plato === c.p.id ? ' sel' : '') + '" data-id="' + c.p.id + '">' +
        '<span class="coc-opt-n">' + esc(c.p.nombre) + ' ' + aptoChips(c.p) + '</span>';
      if (c.cf.length) h += '<span class="coc-opt-r">⛔ ' + esc(c.cf[0].txt) + ' · disponible desde ' + esc(etqDisp(c.disp)) + '</span>';
      else h += '<span class="coc-opt-r coc-ok">✔ Disponible</span>';
      if (falt.length) h += '<span class="coc-opt-r coc-opt-d">⚠️ Hay ' + falt.map(function (k) { return need[k] + ' ' + DIETA_LBL[k] + (need[k] > 1 ? 's' : ''); }).join(', ') + ': elige alternativa</span>';
      return h + '</button>';
    }).join('') + '</div>';
    var posts = platos().filter(function (p) { return p.tipo === 'postre'; });
    html += '<div class="form-grid coc-m-form"><label>Postre<select id="coc-m-postre"><option value="">— sin postre —</option>' + posts.map(function (p) { return '<option value="' + p.id + '"' + (m.postreId === p.id ? ' selected' : '') + '>' + esc(p.nombre) + '</option>'; }).join('') + '</select></label>';
    var altC = platos().filter(function (p) { return p.tipo !== 'postre' && Object.keys(need).every(function (k) { return L(p.apto).indexOf(k) >= 0; }); });
    html += '<label>Alternativa para dietas<select id="coc-m-alt"><option value="">— ninguna —</option>' + altC.map(function (p) { return '<option value="' + p.id + '"' + (m.altId === p.id ? ' selected' : '') + '>' + esc(p.nombre) + '</option>'; }).join('') + '</select></label></div>';

    modal({
      titulo: 'Elegir plato', html: html, ancho: 640, acciones: [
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
        var conf = cur ? conflictos(f, s, cur).length : 0;
        if (!cur || conf) {
          var need = dietasNecesarias(f, s);
          var cands = platos().filter(function (p) { return (p.tipo === 'almuerzo' || p.tipo === 'cena') && !conflictos(f, s, p.id).length; });
          cands.sort(function (a, b) {
            var ca = dietasFaltantes(a, need).length ? 1 : 0, cb = dietasFaltantes(b, need).length ? 1 : 0;
            if (ca !== cb) return ca - cb;
            var ta = a.tipo === s ? 0 : 1, tb = b.tipo === s ? 0 : 1;
            if (ta !== tb) return ta - tb;
            return (ultimoUso(a.id, '9999') || '').localeCompare(ultimoUso(b.id, '9999') || '');
          });
          if (cands.length) {
            var x = setSlot(f, s); x.platoId = cands[0].id; fixed++;
            if (dietasFaltantes(cands[0], need).length) {
              var alt = platos().filter(function (p) { return p.tipo !== 'postre' && dietasFaltantes(p, need).length === 0; })[0];
              if (alt) x.altId = alt.id;
            }
          }
        }
        var mm = slot(f, s);
        if (mm && mm.platoId && !mm.postreId && posts.length) mm.postreId = posts[(i + (s === 'cena' ? 3 : 0)) % posts.length].id;
      });
    }
    guardar(); limpiar(); render();
    toast(fixed ? '✨ Menú sugerido: ' + fixed + ' celda' + (fixed === 1 ? '' : 's') + ' corregida' + (fixed === 1 ? '' : 's') + ' o completada' + (fixed === 1 ? '' : 's') : 'Todo el menú ya cumple la regla ✔');
    if (typeof registrarActividad === 'function' && fixed) registrarActividad('🍽️', 'Menú automático: ' + fixed + ' ajustes por rotación de platos');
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
    var tabs = [['hoy', '📋 Hoy'], ['menu', '🔁 Menú y rotación'], ['receta', '📖 Recetario']];
    var h = '<div class="tabs coc-tabs">' + tabs.map(function (t) { return '<button class="tab' + (st.tab === t[0] ? ' active' : '') + '" data-act="tab" data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
    h += st.tab === 'menu' ? tabMenu() : st.tab === 'receta' ? tabReceta() : tabHoy();
    return h;
  }

  function visibleCocina(u) {
    if (!u) return false;
    try { if (typeof puede === 'function' && puede('cocina')) return true; } catch (e) { }
    return u.area === 'cocina' || L(u.roles).indexOf('cocina') >= 0;
  }

  if (typeof registrarVista === 'function') registrarVista('cocina', {
    titulo: 'Cocina', ico: '🍽️', orden: 40, grupo: 'Cocina', visible: visibleCocina,
    render: function (params) {
      if (params && params.tab) st.tab = params.tab;
      return '<div class="view-head"><div class="vh-txt"><h2>Cocina</h2><p>Quién come qué, cuándo, y que nadie repita plato.</p></div></div><div class="coc-wrap">' + cuerpo() + '</div>' +
        '<div class="nota-demo">💡 En la versión real: los comensales salen de las reservas y planes en vivo, y los cambios que hace la IA (ej. “no cenamos hoy”) llegan solos a este panel.</div>';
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
          guardar(); pintar(); toast('Mínimo extra: ' + v + ' días');
        }
      });
    }
  });

  if (typeof registrarWidget === 'function') registrarWidget('cocina_hoy', {
    orden: 20,
    visible: function (u) { return visibleCocina(u) || (u && u.area === 'admin') || (u && u.tipo === 'admin'); },
    render: function () {
      var c = (typeof comensales === 'function' ? comensales(hoy()) : null) || { desayuno: 0, almuerzo: 0, cena: 0, dietas: {} };
      var dt = Object.keys(c.dietas || {}).reduce(function (a, k) { return a + (c.dietas[k] || 0); }, 0);
      return '<div class="card"><div class="card-head"><h3>🍽️ Hoy en cocina</h3></div><div><b>' + c.desayuno + '</b> desayunos · <b>' + c.almuerzo + '</b> almuerzos · <b>' + c.cena + '</b> cenas · <b>' + dt + '</b> dietas</div>' +
        '<div class="row coc-gap"><button class="btn btn-sm" data-ir="cocina">Abrir panel de cocina</button></div></div>';
    },
    bind: function (root) {
      Array.prototype.forEach.call(root.querySelectorAll('[data-ir="cocina"]'), function (b) { b.addEventListener('click', function () { irA('cocina'); }); });
    }
  });
})();
