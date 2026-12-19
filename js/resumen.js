/* Peuma Lodge · Resumen del mes (lo que justifica la mensualidad). Solo admin. */
(function () {
  'use strict';
  var W = window;

  /* Si Pablo define el precio del plan, se muestra "Costo del plan · Retorno: N veces". null = no se muestra. */
  var COSTO_PLAN = null;

  /* Supuestos (visibles en "¿Cómo se calcula?") */
  var VALOR_HORA = 6500;      // CLP por hora de trabajo del equipo
  var MIN_MENSAJE = 3;        // minutos que toma responder un mensaje a mano
  var MIN_CACHO = 20;         // minutos de coordinación por cacho (avisar, seguir, cerrar)
  var MIN_SERVICIO = 10;      // minutos por inscripción tomada a mano (llamadas, anotar, avisar)
  var HRS_ORDEN = 4;          // horas del mes en turnos e inventario hechos solos
  var PCT_VENTA_ATRIB = 0.72; // % de la venta base que llegó por WhatsApp/IA/portal

  /* Base histórica ficticia del mes (determinista; 12 unidades en temporada alta) */
  var BASE = {
    msgIA: 300, msgNoche: 110,
    cachos: 40, cachoHoras: 3.5,
    usos: { tinaja1: 16, tinaja2: 14, sauna: 11, quincho: 6, otros: 7 },
    ventaOtros: 255000,        // hot tub (3) + masajes (4)
    platos: 7, bajoMin: 12, choques: 9,
    semMsg: [52, 68, 81, 64, 35],
    semSrv: [9, 12, 14, 12, 7]
  };
  var PRECIO_DEF = { tinaja1: 25000, tinaja2: 25000, sauna: 0, quincho: 35000 };
  var FILAS = [
    { id: 'tinaja1', nom: 'Tinaja 1', ico: '♨️' },
    { id: 'tinaja2', nom: 'Tinaja 2', ico: '♨️' },
    { id: 'sauna', nom: 'Sauna', ico: '🧖' },
    { id: 'quincho', nom: 'Quincho', ico: '🔥' }
  ];
  var UI = { graf: 'msg' };

  function E(s) { return typeof W.esc === 'function' ? W.esc(s) : String(s == null ? '' : s); }
  function N(x) { x = Number(x); return isFinite(x) ? x : 0; }
  function arr(k) { try { var d = W.DB && W.DB[k]; return Array.isArray(d) ? d : []; } catch (e) { return []; } }
  function esAdm() { try { return typeof W.esAdminU === 'function' ? !!W.esAdminU() : !!(W.usuario && W.usuario.tipo === 'admin'); } catch (e) { return false; } }
  function clp(n) { return typeof W.fmtCLP === 'function' ? W.fmtCLP(N(n)) : '$' + Math.round(N(n)).toLocaleString('es-CL'); }
  function clpCorto(n) {
    n = N(n);
    if (n >= 1000000) return '$' + (Math.round(n / 100000) / 10).toString().replace('.', ',') + ' M';
    return clp(n);
  }
  function hrs(h) { h = N(h); return (Math.round(h * 10) / 10).toString().replace('.', ','); }
  function mesActual() { var f = (typeof W.hoy === 'function' ? W.hoy() : new Date().toISOString().slice(0, 10)); return f.slice(0, 7); }
  function semDe(dia) { return Math.min(4, Math.max(0, Math.floor((N(dia) - 1) / 7))); }
  function tituloMes() {
    var p = mesActual().split('-'), m = (W.MESES || [])[+p[1] - 1] || '';
    return m.charAt(0).toUpperCase() + m.slice(1) + ' ' + p[0];
  }

  function calcular() {
    var ym = mesActual();
    var precio = {}, ams = arr('amenidades');
    ams.forEach(function (a) { if (a && a.id) precio[a.id] = N(a.precio); });
    function pr(id) { return precio[id] != null ? precio[id] : (PRECIO_DEF[id] || 0); }

    var r = {
      msgIA: BASE.msgIA, msgNoche: BASE.msgNoche, cachos: BASE.cachos, cachoH: BASE.cachoHoras * BASE.cachos, cachoN: BASE.cachos,
      usos: { tinaja1: BASE.usos.tinaja1, tinaja2: BASE.usos.tinaja2, sauna: BASE.usos.sauna, quincho: BASE.usos.quincho, otros: BASE.usos.otros },
      ventaOtros: BASE.ventaOtros, ventaAtrib: 0,
      semMsg: BASE.semMsg.slice(), semSrv: BASE.semSrv.slice()
    };
    var otrosIds = ['tinaja1', 'tinaja2', 'sauna', 'quincho'];
    var ventaBase = BASE.usos.tinaja1 * pr('tinaja1') + BASE.usos.tinaja2 * pr('tinaja2') + BASE.usos.sauna * pr('sauna') + BASE.usos.quincho * pr('quincho') + BASE.ventaOtros;
    r.ventaAtrib = ventaBase * PCT_VENTA_ATRIB;

    // Inscripciones reales del mes
    try {
      arr('inscripciones').forEach(function (i) {
        if (!i || i.estado === 'cancelada' || String(i.fecha || '').slice(0, 7) !== ym) return;
        var usos = 1, a = ams.filter(function (x) { return x.id === i.amenidadId; })[0], p = a ? N(a.precio) : 0;
        var monto = p; // precio por uso (reserva del recinto)
        if (otrosIds.indexOf(i.amenidadId) >= 0) r.usos[i.amenidadId] += usos;
        else { r.usos.otros += usos; r.ventaOtros += monto; }
        r.semSrv[semDe(+String(i.fecha).slice(8, 10))] += 1;
        if (i.origen === 'ia' || i.origen === 'huesped') r.ventaAtrib += monto;
      });
    } catch (e) { }

    // Mensajes reales de la IA
    try {
      arr('conversaciones').forEach(function (c) {
        (c && Array.isArray(c.mensajes) ? c.mensajes : []).forEach(function (m) {
          if (!m || m.de !== 'ia' || !m.ts || String(m.ts).slice(0, 7) !== ym) return;
          r.msgIA += 1;
          var d = new Date(m.ts), h = d.getHours();
          if (isFinite(h) && (h >= 22 || h < 8)) r.msgNoche += 1;
          if (isFinite(d.getDate())) r.semMsg[semDe(d.getDate())] += 1;
        });
      });
    } catch (e) { }

    // Cachos cerrados reales
    try {
      arr('cachos').forEach(function (c) {
        if (!c || c.estado !== 'hecho' || String(c.fecha || '').slice(0, 7) !== ym) return;
        r.cachos += 1;
        var tl = Array.isArray(c.timeline) ? c.timeline : [], t0 = tl.length ? Date.parse(tl[0].cuando) : NaN, t1 = tl.length ? Date.parse(tl[tl.length - 1].cuando) : NaN;
        var h = (t1 - t0) / 3600000;
        if (isFinite(h) && h >= 0 && h < 24 * 30) { r.cachoH += h; } else { r.cachoH += BASE.cachoHoras; }
      });
    } catch (e) { }

    r.cachoProm = r.cachos ? r.cachoH / r.cachos : 0;
    r.totalUsos = r.usos.tinaja1 + r.usos.tinaja2 + r.usos.sauna + r.usos.quincho + r.usos.otros;
    r.horas = (r.msgIA * MIN_MENSAJE + r.cachos * MIN_CACHO + r.totalUsos * MIN_SERVICIO) / 60 + HRS_ORDEN;
    r.valorHoras = r.horas * VALOR_HORA;
    r.retorno = r.valorHoras + r.ventaAtrib;
    r.pr = pr;
    r.ventaTotal = r.usos.tinaja1 * pr('tinaja1') + r.usos.tinaja2 * pr('tinaja2') + r.usos.sauna * pr('sauna') + r.usos.quincho * pr('quincho') + r.ventaOtros;
    return r;
  }

  function kpi(ico, num, label, sub) {
    return '<div class="kpi rs-kpi"><div class="rs-ico">' + ico + '</div><div class="kpi-num">' + num + '</div><div class="kpi-label">' + label + '</div><div class="kpi-sub">' + sub + '</div></div>';
  }

  function grafico(r) {
    var datos = UI.graf === 'srv' ? r.semSrv : r.semMsg, max = Math.max.apply(null, datos.concat([1]));
    var barras = datos.map(function (v, i) {
      return '<div class="rs-bar"><span class="rs-bar-n">' + v + '</span><div class="rs-bar-col"><i style="height:' + Math.max(4, Math.round(v / max * 100)) + '%"></i></div><span class="rs-bar-l">Sem ' + (i + 1) + '</span></div>';
    }).join('');
    return '<div class="card"><div class="card-head"><h3>Semana a semana</h3><div class="rs-tabs">' +
      '<button class="btn btn-sm ' + (UI.graf === 'msg' ? '' : 'btn-ghost') + '" data-rs-graf="msg">Mensajes</button>' +
      '<button class="btn btn-sm ' + (UI.graf === 'srv' ? '' : 'btn-ghost') + '" data-rs-graf="srv">Servicios</button></div></div>' +
      '<p class="muted">' + (UI.graf === 'srv' ? 'Servicios vendidos por semana.' : 'Mensajes que respondió la IA por semana.') + '</p><div class="rs-bars">' + barras + '</div></div>';
  }

  function desglose(r) {
    var filas = FILAS.map(function (f) {
      var u = r.usos[f.id], p = r.pr(f.id);
      return '<div class="rs-fila"><div><b>' + f.ico + ' ' + E(f.nom) + '</b><div class="muted">' + u + ' usos × ' + (p ? clp(p) : 'incluido') + '</div></div><b>' + clp(u * p) + '</b></div>';
    }).join('') + '<div class="rs-fila"><div><b>✨ Otras actividades</b><div class="muted">' + r.usos.otros + ' usos · hot tub, masajes y más</div></div><b>' + clp(r.ventaOtros) + '</b></div>' +
      '<div class="rs-fila rs-total"><b>Total vendido en servicios</b><b>' + clp(r.ventaTotal) + '</b></div>';
    return '<div class="card"><div class="card-head"><h3>Qué se vendió</h3></div>' + filas + '</div>';
  }

  function vista() {
    var r = calcular();
    var plan = (COSTO_PLAN != null && N(COSTO_PLAN) > 0)
      ? '<div class="rs-plan">Costo del plan: <b>' + clp(COSTO_PLAN) + '</b> · Retorno: <b>' + (Math.round(r.retorno / N(COSTO_PLAN) * 10) / 10).toString().replace('.', ',') + ' veces</b></div>' : '';
    return '<div class="view-head"><div class="vh-txt"><h2>📈 Resumen del mes</h2><p><b>' + E(tituloMes()) + '</b> · Mes 1 de uso</p></div></div>' +
      '<div class="nota-demo">💡 Cifras de ejemplo: en la versión real salen del uso diario del lodge. Lo que se haga en esta demo (inscripciones, mensajes, cachos) también suma.</div>' +
      '<div class="rs-kpis">' +
      kpi('⏱️', hrs(r.horas) + ' h', 'Horas ahorradas al equipo', 'Valen ' + clp(r.valorHoras) + ' (a ' + clp(VALOR_HORA) + ' la hora)') +
      kpi('💰', clpCorto(r.ventaAtrib), 'Ventas por WhatsApp y portal', 'Servicios que el huésped pidió solo') +
      kpi('💬', String(r.msgIA), 'Mensajes que respondió la IA', r.msgNoche + ' fueron fuera de horario (22:00 a 08:00)') +
      kpi('✅', String(r.cachos), 'Cachos cerrados', 'Se cierran en ' + hrs(r.cachoProm) + ' h en promedio') +
      '</div>' +
      '<div class="card rs-evitado"><div class="card-head"><h3>Lo que no pasó este mes</h3></div><div class="rs-ev-grid">' +
      '<div><b>' + BASE.platos + '</b><span>platos repetidos evitados</span></div>' +
      '<div><b>' + BASE.bajoMin + '</b><span>productos avisados antes de quebrarse</span></div>' +
      '<div><b>' + BASE.choques + '</b><span>choques de horario evitados en tinajas y sauna</span></div>' +
      '<div><b>0</b><span>consultas sin responder</span></div></div></div>' +
      '<div class="grid-2">' + grafico(r) + desglose(r) + '</div>' +
      '<div class="rs-balance"><div class="rs-bal-t">El balance del mes</div><div class="rs-bal-n">La plataforma le devolvió ~' + clpCorto(r.retorno) + ' este mes</div>' +
      '<div class="rs-bal-d">' + clp(r.valorHoras) + ' en horas del equipo + ' + clp(r.ventaAtrib) + ' en ventas que llegaron por WhatsApp, IA y portal.</div>' + plan + '</div>' +
      '<details class="card rs-como"><summary><b>¿Cómo se calcula?</b></summary><ul>' +
      '<li>Cada mensaje que responde la IA ahorra ' + MIN_MENSAJE + ' minutos.</li>' +
      '<li>Cada cacho (aviso, seguimiento y cierre) ahorra ' + MIN_CACHO + ' minutos de coordinación.</li>' +
      '<li>Cada servicio inscrito sin llamadas ni anotar a mano ahorra ' + MIN_SERVICIO + ' minutos.</li>' +
      '<li>Turnos e inventario ordenados solos: ' + HRS_ORDEN + ' horas al mes.</li>' +
      '<li>Una hora del equipo se valora en ' + clp(VALOR_HORA) + '. Es un supuesto, se ajusta a su realidad.</li>' +
      '<li>De las ventas solo contamos las que llegaron por WhatsApp, IA o portal del huésped (' + Math.round(PCT_VENTA_ATRIB * 100) + '% en la base de ejemplo). Lo inscrito en recepción no se cuenta.</li>' +
      '<li>"Lo que no pasó" son avisos y cruces que el sistema detectó a tiempo.</li></ul></details>';
  }

  function bind(root) {
    root.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-rs-graf]') : null;
      if (b) { UI.graf = b.getAttribute('data-rs-graf'); if (typeof W.render === 'function') W.render(); }
    });
  }

  W.registrarVista('resumen', { titulo: 'Resumen del mes', ico: '📈', orden: 1, grupo: 'General', visible: esAdm, render: vista, bind: bind });

  W.registrarWidget('resumen_mini', {
    orden: -30, visible: esAdm,
    render: function () {
      var r = calcular();
      return '<div class="card rs-mini"><div class="card-head"><h3>📈 Resumen del mes</h3></div>' +
        '<p>Este mes la plataforma le ahorró <b>~' + Math.round(r.horas) + ' h</b> y vendió <b>' + clpCorto(r.ventaAtrib) + '</b> en servicios.</p>' +
        '<p class="muted">' + r.msgIA + ' mensajes respondidos por la IA · ' + r.cachos + ' cachos cerrados</p>' +
        '<button class="btn btn-primary" data-rs-ir>Ver resumen del mes</button></div>';
    },
    bind: function (root) { var b = root.querySelector('[data-rs-ir]'); if (b) b.onclick = function () { W.irA('resumen'); }; }
  });
})();
