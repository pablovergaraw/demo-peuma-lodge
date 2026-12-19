/* Plan de mantención — todo lo que hay en el lodge, cada cuánto se revisa, quién lo hizo y cuándo */
(function () {
  'use strict';

  var st = { tab: 'mes', q: '', tipo: '', estado: '', hTipo: '', hItem: '', hPor: '' };
  var TIPOS = { equipo: '⚙️ Equipo', lugar: '🏡 Lugar', tarea: '📋 Tarea' };

  function lista() { if (typeof DB === 'undefined') return []; if (!DB.mantencion) DB.mantencion = []; return DB.mantencion; }
  function sp(id) { try { return staffPorId(id) || null; } catch (e) { return null; } }
  function buscar(id) { return lista().filter(function (m) { return m.id === id; })[0]; }
  function pd(f) { return new Date(f + 'T12:00:00'); }
  function ymd(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function dif(a, b) { return Math.round((pd(b) - pd(a)) / 86400000); }
  function finMes(f, mas) { var d = pd(f); return ymd(new Date(d.getFullYear(), d.getMonth() + (mas || 0) + 1, 0)); }
  function puedeG() { try { return !!puede('mantencion_gestionar'); } catch (e) { return false; } }
  function veCostos() { try { return !!(puede('finanzas_ver') || puede('mantencion_gestionar')); } catch (e) { return false; } }
  function ahora() { return new Date().toISOString(); }
  function miId() { return (typeof usuario !== 'undefined' && usuario) ? usuario.id : null; }

  function proxima(m) { var u = m.ultima && m.ultima.fecha; return u ? addDias(u, m.cadaDias || 30) : hoy(); }
  function estadoDe(m) {
    var p = proxima(m), h = hoy();
    if (p < h) return 'atrasada';
    if (p <= finMes(h, 0)) return 'mes';
    if (p <= finMes(h, 1)) return 'proximo';
    return 'aldia';
  }
  var ESTADO_UI = {
    atrasada: { l: 'Atrasada', c: 'b-danger' }, mes: { l: 'Vence este mes', c: 'b-warn' },
    proximo: { l: 'Próximo mes', c: 'b-info' }, aldia: { l: 'Al día', c: 'b-ok' }
  };
  function badgeEstado(m) {
    var e = estadoDe(m), u = ESTADO_UI[e], d = dif(hoy(), proxima(m));
    var txt = e === 'atrasada' ? 'Atrasada ' + Math.abs(d) + ' d' : (d === 0 ? 'Hoy' : (e === 'aldia' ? 'Al día' : 'En ' + d + ' d'));
    return '<span class="badge ' + u.c + '">' + txt + '</span>';
  }
  function cadaTxt(n) {
    if (n % 365 === 0) return n / 365 === 1 ? 'Cada año' : 'Cada ' + n / 365 + ' años';
    if (n % 30 === 0 && n >= 30) return 'Cada ' + n / 30 + (n === 30 ? ' mes' : ' meses');
    if (n % 7 === 0) return n === 7 ? 'Cada semana' : 'Cada ' + n / 7 + ' semanas';
    return 'Cada ' + n + ' días';
  }
  function nombrePor(x) { var s = sp(x); return s ? s.nombre : (x || '—'); }

  /* ---------- Semilla ---------- */
  semilla('mantencion', function () {
    var n = 0;
    var chalets = ((typeof DB !== 'undefined' && DB.unidades) || []).filter(function (u) { return u.tipo === 'chalet'; }).map(function (u) { return u.nombre; });
    ['Chalet 1', 'Chalet 2', 'Chalet 3'].forEach(function (x, i) { if (!chalets[i]) chalets[i] = x; });
    var PRV = {
      gas: { nombre: 'Gasfitería Patagonia (Don Hugo)', tel: '+56 9 7421 3380' },
      elec: { nombre: 'Electricidad Futaleufú', tel: '+56 9 6655 1204' },
      madera: { nombre: 'Carpintería El Ulmo', tel: '+56 9 8190 4472' },
      ext: { nombre: 'Extintores Sur Chile', tel: '+56 9 5530 7712' },
      fosa: { nombre: 'Limpiafosas Palena', tel: '+56 9 9012 6648' },
      moto: { nombre: 'Taller Mecánico Don Lalo', tel: '+56 9 7788 2210' },
      sat: { nombre: 'Soporte Internet Patagonia', tel: '+56 9 4412 9087' },
      frio: { nombre: 'Refrigeración Austral', tel: '+56 9 6234 5501' }
    };
    function mk(nombre, tipo, ub, cada, ago, por, com, costo, prv, notas) {
      n++;
      var fecha = addDias(hoy(), -ago);
      var reg = function (f, p, c, k, t) { return { fecha: f, porId: p, porNombre: nombrePor(p), comentario: c, costo: k, proveedor: '', tipo: t || 'preventiva' }; };
      var ult = { fecha: fecha, porId: por, porNombre: nombrePor(por), comentario: com, costo: costo || 0, proveedor: prv ? prv.nombre : '' };
      var hist = [Object.assign({ tipo: 'preventiva' }, ult)];
      hist.push(reg(addDias(fecha, -cada), por === 's6' ? 's6' : por, 'Mantención anterior sin novedades.', Math.round((costo || 0) * 0.9), 'preventiva'));
      if (n % 3 === 0) hist.push(reg(addDias(fecha, -Math.round(cada / 2)), 's6', 'Se reparó una filtración menor.', 15000, 'arreglo'));
      hist.sort(function (a, b) { return a.fecha < b.fecha ? 1 : -1; });
      return { id: 'm' + n, nombre: nombre, tipo: tipo, ubicacion: ub, cadaDias: cada, ultima: ult, historial: hist, proveedorHabitual: prv || null, notas: notas || '' };
    }
    var out = [];
    chalets.slice(0, 3).forEach(function (c, i) {
      out.push(mk('Termo / caldera ' + c, 'equipo', c, 365, [330, 200, 90][i], 's6', ['Cambio de ánodo y limpieza de sarro.', 'Revisión general, todo OK.', 'Revisión de válvula de seguridad.'][i], 45000, PRV.gas, 'Agua caliente a leña/gas. Si no calienta, avisar de inmediato.'));
    });
    out.push(mk('Estufas a combustión lenta (cañones)', 'equipo', 'Chalets y habitaciones', 90, 105, 's6', 'Se deshollinó la mitad; faltan los chalets.', 60000, PRV.elec, 'Deshollinar antes del invierno. Riesgo de incendio si se posterga.'));
    out.push(mk('Estufa del comedor', 'equipo', 'Comedor', 90, 40, 's6', 'Limpieza de cañón y cambio de empaquetadura.', 25000, null));
    out.push(mk('Tinaja 1 · lijado y sellado de madera', 'lugar', 'Tinajas', 180, 150, 's11', 'Lijado y 2 manos de sellador marino.', 80000, PRV.madera));
    out.push(mk('Tinaja 1 · cambio de agua y limpieza', 'tarea', 'Tinajas', 7, 3, 's11', 'Cambio completo, cloro y enjuague.', 0, null));
    out.push(mk('Tinaja 2 · lijado y sellado de madera', 'lugar', 'Tinajas', 180, 20, 's6', 'Sellado completo por tabla suelta.', 90000, PRV.madera));
    out.push(mk('Tinaja 2 · cambio de agua y limpieza', 'tarea', 'Tinajas', 7, 9, 's11', 'Cambio de agua. Se vio algo de óxido en la llave.', 0, null));
    out.push(mk('Sauna · piedras y estufa', 'equipo', 'Sauna', 120, 100, 's6', 'Cambio de piedras agrietadas.', 38000, null));
    out.push(mk('Quincho · parrilla y campana', 'lugar', 'Quincho', 30, 25, 's6', 'Limpieza profunda de parrilla y cenicero.', 0, null));
    out.push(mk('Generador eléctrico de respaldo', 'equipo', 'Bodega técnica', 90, 60, 's6', 'Prueba en vacío 20 min, cambio de aceite.', 32000, PRV.elec, 'Probar siempre antes de temporada de tormentas.'));
    out.push(mk('Bomba y estanque de agua', 'equipo', 'Estanque de agua', 180, 175, 's6', 'Limpieza de estanque y revisión de presostato.', 55000, PRV.gas, 'La bomba parte con ruido: vigilar.'));
    out.push(mk('Filtros de agua potable', 'equipo', 'Cocina y estanque', 90, 80, 's6', 'Cambio de cartuchos de sedimentos.', 42000, PRV.gas));
    out.push(mk('Fosa séptica · vaciado', 'lugar', 'Costado norte', 365, 300, 's6', 'Vaciado y revisión de cámara.', 220000, PRV.fosa));
    out.push(mk('Extintores · recarga anual', 'equipo', 'Todo el lodge', 365, 330, 's1', 'Recarga y nueva etiqueta.', 120000, PRV.ext, 'Hay 14 extintores. Revisar fecha de cada etiqueta.'));
    out.push(mk('Detectores de humo', 'equipo', 'Chalets y habitaciones', 180, 100, 's6', 'Cambio de pilas y prueba con humo.', 18000, null));
    out.push(mk('Techos y canaletas', 'lugar', 'Todas las techumbres', 180, 160, 's6', 'Limpieza de canaletas y sellado de 3 tornillos.', 70000, PRV.madera, 'Después del otoño juntan mucha hoja de lenga.'));
    out.push(mk('Motosierra y desbrozadora', 'equipo', 'Bodega técnica', 60, 50, 's6', 'Afilado, filtro de aire y mezcla nueva.', 12000, PRV.moto));
    out.push(mk('Camioneta del lodge (mantención por km)', 'equipo', 'Estacionamiento', 180, 150, 's1', 'Cambio de aceite, filtros y revisión de frenos.', 135000, PRV.moto, 'Usada para traslados desde Futaleufú.'));
    out.push(mk('Kayaks y chalecos salvavidas', 'equipo', 'Bodega de actividades', 90, 50, 's10', 'Revisión de cascos, remos y chalecos.', 15000, null));
    out.push(mk('Bicicletas', 'equipo', 'Bodega de actividades', 120, 80, 's11', 'Frenos, cadenas y presión de neumáticos.', 28000, null));
    out.push(mk('Lavadora y secadora industrial', 'equipo', 'Lavandería', 90, 82, 's7', 'Limpieza de filtros de pelusa y desagüe.', 20000, PRV.elec));
    out.push(mk('Campana y cocina industrial', 'equipo', 'Cocina', 90, 70, 's4', 'Desengrasado de filtros de campana.', 35000, PRV.gas));
    out.push(mk('Cámaras de frío', 'equipo', 'Cocina', 180, 120, 's4', 'Revisión de sellos y temperatura.', 40000, PRV.frio));
    out.push(mk('Sendero y puentes de madera', 'lugar', 'Sendero al río', 60, 50, 's6', 'Se reforzó baranda del puente chico.', 30000, PRV.madera, 'Revisar tras lluvias fuertes.'));
    out.push(mk('Wifi y antena satelital', 'equipo', 'Recepción y techo', 180, 90, 's3', 'Reorientación de antena y cambio de repetidor.', 50000, PRV.sat, 'Reclamos de wifi lento en habitaciones del fondo.'));
    return out;
  });

  /* ---------- Cálculos ---------- */
  function conEstado() {
    return lista().map(function (m) { return { m: m, e: estadoDe(m), p: proxima(m) }; });
  }
  function resumen() {
    var l = conEstado(), h = hoy();
    return {
      atrasadas: l.filter(function (x) { return x.e === 'atrasada'; }).length,
      semana: l.filter(function (x) { return x.e !== 'atrasada' && dif(h, x.p) <= 7; }).length,
      total: l.length
    };
  }

  /* ---------- Vista ---------- */
  function filaMini(x) {
    var m = x.m;
    return '<div class="man-mini" data-ficha="' + esc(m.id) + '"><div class="man-mini-main"><b>' + esc(m.nombre) + '</b><div class="muted">📍 ' + esc(m.ubicacion || '—') + ' · ' + esc(cadaTxt(m.cadaDias)) + '</div></div>' +
      '<div class="man-mini-r">' + badgeEstado(m) + '<div class="muted">' + esc(fmtFecha(x.p, 'corta')) + '</div></div></div>';
  }
  function tabMes() {
    var l = conEstado(), r = resumen();
    var g = function (e) { return l.filter(function (x) { return x.e === e; }).sort(function (a, b) { return a.p < b.p ? -1 : 1; }); };
    var cols = [['atrasada', '🔴 Atrasadas'], ['mes', '🟠 Vencen este mes'], ['proximo', '🔵 Próximo mes']];
    var h = '<div class="grid-4 man-kpis"><div class="kpi"><div class="kpi-num">' + r.atrasadas + '</div><div class="kpi-label">Atrasadas</div></div>' +
      '<div class="kpi"><div class="kpi-num">' + r.semana + '</div><div class="kpi-label">Vencen en los próximos 7 días</div></div>' +
      '<div class="kpi"><div class="kpi-num">' + g('mes').length + '</div><div class="kpi-label">Vencen este mes</div></div>' +
      '<div class="kpi"><div class="kpi-num">' + r.total + '</div><div class="kpi-label">Ítems en el plan</div></div></div>';
    h += '<div class="man-cols">' + cols.map(function (c) {
      var it = g(c[0]);
      return '<div class="card man-col man-col-' + c[0] + '"><div class="card-head">' + c[1] + ' <span class="badge b-muted">' + it.length + '</span></div>' + (it.length ? it.map(filaMini).join('') : '<div class="empty">Nada por aquí 🎉</div>') + '</div>';
    }).join('') + '</div>';
    return h;
  }
  function tabInventario() {
    var l = conEstado().filter(function (x) {
      if (st.tipo && x.m.tipo !== st.tipo) return false;
      if (st.estado && x.e !== st.estado) return false;
      if (st.q) { var q = st.q.toLowerCase(); if ((x.m.nombre + ' ' + x.m.ubicacion).toLowerCase().indexOf(q) < 0) return false; }
      return true;
    }).sort(function (a, b) { return a.p < b.p ? -1 : 1; });
    var h = '<div class="card man-filtros"><div class="row"><input type="search" id="manQ" placeholder="🔎 Buscar equipo o lugar…" value="' + esc(st.q) + '">' +
      '<select data-mf="tipo"><option value="">Todos los tipos</option>' + Object.keys(TIPOS).map(function (k) { return '<option value="' + k + '"' + (st.tipo === k ? ' selected' : '') + '>' + TIPOS[k] + '</option>'; }).join('') + '</select>' +
      '<select data-mf="estado"><option value="">Todos los estados</option>' + Object.keys(ESTADO_UI).map(function (k) { return '<option value="' + k + '"' + (st.estado === k ? ' selected' : '') + '>' + ESTADO_UI[k].l + '</option>'; }).join('') + '</select>' +
      '<span class="spacer"></span>' + (puedeG() ? '<button class="btn btn-primary" data-ma="nuevo">＋ Agregar ítem</button>' : '') + '</div></div>';
    h += '<div class="card" style="overflow-x:auto"><table class="table man-table"><thead><tr><th>Nombre</th><th>Tipo</th><th>Ubicación</th><th>Frecuencia</th><th>Última vez</th><th>Próxima</th><th>Estado</th></tr></thead><tbody>' +
      (l.length ? l.map(function (x) {
        var m = x.m, u = m.ultima || {};
        return '<tr class="man-tr" data-ficha="' + esc(m.id) + '"><td><b>' + esc(m.nombre) + '</b></td><td>' + esc(TIPOS[m.tipo] || m.tipo) + '</td><td>' + esc(m.ubicacion || '') + '</td><td>' + esc(cadaTxt(m.cadaDias)) + '</td><td>' + esc(fmtFecha(u.fecha, 'corta')) + '<div class="muted">' + esc(u.porNombre || '') + '</div></td><td>' + esc(fmtFecha(x.p, 'corta')) + '</td><td>' + badgeEstado(m) + '</td></tr>';
      }).join('') : '<tr><td colspan="7"><div class="empty">Sin resultados</div></td></tr>') + '</tbody></table></div>';
    return h;
  }
  function tabHistorial() {
    var reg = [];
    lista().forEach(function (m) { (m.historial || []).forEach(function (r) { reg.push({ m: m, r: r }); }); });
    reg = reg.filter(function (x) {
      if (st.hTipo && x.r.tipo !== st.hTipo) return false;
      if (st.hItem && x.m.id !== st.hItem) return false;
      if (st.hPor && x.r.porId !== st.hPor) return false;
      return true;
    }).sort(function (a, b) { return a.r.fecha < b.r.fecha ? 1 : -1; });
    var total = reg.reduce(function (s, x) { return s + (+x.r.costo || 0); }, 0);
    var personas = {};
    lista().forEach(function (m) { (m.historial || []).forEach(function (r) { if (r.porId) personas[r.porId] = r.porNombre || nombrePor(r.porId); }); });
    var h = '<div class="card man-filtros"><div class="row">' +
      '<select data-mf="hTipo"><option value="">Preventivas y arreglos</option><option value="preventiva"' + (st.hTipo === 'preventiva' ? ' selected' : '') + '>Preventivas</option><option value="arreglo"' + (st.hTipo === 'arreglo' ? ' selected' : '') + '>Arreglos</option></select>' +
      '<select data-mf="hItem"><option value="">Todos los ítems</option>' + lista().map(function (m) { return '<option value="' + esc(m.id) + '"' + (st.hItem === m.id ? ' selected' : '') + '>' + esc(m.nombre) + '</option>'; }).join('') + '</select>' +
      '<select data-mf="hPor"><option value="">Quien lo hizo</option>' + Object.keys(personas).map(function (k) { return '<option value="' + esc(k) + '"' + (st.hPor === k ? ' selected' : '') + '>' + esc(personas[k]) + '</option>'; }).join('') + '</select>' +
      '<span class="spacer"></span>' + (veCostos() ? '<span class="badge b-info man-total">Total costos: ' + esc(fmtCLP(total)) + '</span>' : '') + '</div></div>';
    h += '<div class="card" style="overflow-x:auto"><table class="table"><thead><tr><th>Fecha</th><th>Ítem</th><th>Tipo</th><th>Quién</th><th>Comentario</th>' + (veCostos() ? '<th>Costo</th>' : '') + '</tr></thead><tbody>' +
      (reg.length ? reg.map(function (x) {
        return '<tr class="man-tr" data-ficha="' + esc(x.m.id) + '"><td>' + esc(fmtFecha(x.r.fecha, 'corta')) + '</td><td>' + esc(x.m.nombre) + '</td><td>' + (x.r.tipo === 'arreglo' ? '<span class="badge b-warn">Arreglo</span>' : '<span class="badge b-ok">Preventiva</span>') + '</td><td>' + esc(x.r.porNombre || '') + (x.r.proveedor ? '<div class="muted">' + esc(x.r.proveedor) + '</div>' : '') + '</td><td>' + esc(x.r.comentario || '') + '</td>' + (veCostos() ? '<td>' + (x.r.costo ? esc(fmtCLP(x.r.costo)) : '—') + '</td>' : '') + '</tr>';
      }).join('') : '<tr><td colspan="6"><div class="empty">Sin registros</div></td></tr>') + '</tbody></table></div>';
    return h;
  }
  var impState = { texto: '', filas: null };
  var EJEMPLO = 'Nombre\tTipo\tUbicación\tCada (días)\tÚltima vez\tProveedor\nGrupo electrógeno chico\tequipo\tBodega\t90\t2026-10-02\tElectricidad Futaleufú\nBaranda mirador\tlugar\tMirador glaciar\t120\t15/08/2026\t\nRevisión botiquines\ttarea\tTodo el lodge\t60\t01/11/2026\t';
  function parseFechaImp(s) {
    s = (s || '').trim();
    var m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (m) return m[1] + '-' + m[2].padStart(2, '0') + '-' + m[3].padStart(2, '0');
    m = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})$/);
    if (m) { var y = m[3].length === 2 ? '20' + m[3] : m[3]; return y + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0'); }
    return null;
  }
  function parsear(txt) {
    var lines = txt.split(/\r?\n/).filter(function (l) { return l.trim(); });
    if (lines.length && /nombre/i.test(lines[0]) && /(cada|tipo)/i.test(lines[0])) lines.shift();
    return lines.map(function (l) {
      var c = l.split(/\t|;/);
      var tipo = (c[1] || 'equipo').trim().toLowerCase(); if (!TIPOS[tipo]) tipo = 'equipo';
      var cada = parseInt(c[3], 10), f = parseFechaImp(c[4]);
      var errs = [];
      if (!(c[0] || '').trim()) errs.push('falta nombre');
      if (!cada || cada < 1) errs.push('frecuencia inválida');
      if (!f) errs.push('fecha inválida');
      return { nombre: (c[0] || '').trim(), tipo: tipo, ubicacion: (c[2] || '').trim(), cadaDias: cada, fecha: f, proveedor: (c[5] || '').trim(), err: errs.join(', ') };
    });
  }
  function tabImportar() {
    var h = '<div class="card man-imp"><div class="card-head">📥 Importar desde tu planilla (Excel / Google Sheets)</div>' +
      '<p class="muted">Copia las filas de tu planilla y pégalas aquí. Columnas: <b>Nombre · Tipo (equipo/lugar/tarea) · Ubicación · Cada (días) · Última vez · Proveedor</b>.</p>' +
      '<textarea id="manImp" rows="7" placeholder="Pega aquí desde Excel…">' + esc(impState.texto) + '</textarea>' +
      '<div class="row"><button class="btn btn-primary" data-ma="imp_prev">Ver vista previa</button><button class="btn btn-ghost" data-ma="imp_ej">Cargar ejemplo</button></div>';
    if (impState.filas) {
      var ok = impState.filas.filter(function (f) { return !f.err; }).length;
      h += '<h4>Vista previa · ' + ok + ' de ' + impState.filas.length + ' filas válidas</h4><div style="overflow-x:auto"><table class="table"><thead><tr><th>Nombre</th><th>Tipo</th><th>Ubicación</th><th>Cada</th><th>Última</th><th>Proveedor</th><th></th></tr></thead><tbody>' +
        impState.filas.map(function (f) { return '<tr><td>' + esc(f.nombre) + '</td><td>' + esc(f.tipo) + '</td><td>' + esc(f.ubicacion) + '</td><td>' + esc(f.cadaDias || '') + '</td><td>' + esc(f.fecha || '') + '</td><td>' + esc(f.proveedor) + '</td><td>' + (f.err ? '<span class="badge b-danger">' + esc(f.err) + '</span>' : '<span class="badge b-ok">OK</span>') + '</td></tr>'; }).join('') + '</tbody></table></div>' +
        (puedeG() ? '<button class="btn btn-primary" data-ma="imp_ok"' + (ok ? '' : ' disabled') + '>Importar ' + ok + ' ítems</button>' : '<div class="muted">Solo quien gestiona la mantención puede confirmar la importación.</div>');
    }
    h += '<div class="nota-demo">💡 En la versión real: conexión directa con Google Sheets, para que la planilla del equipo y la plataforma estén siempre sincronizadas.</div></div>';
    return h;
  }

  function esAdm() { if (typeof esAdminU === 'function') { try { return !!esAdminU(); } catch (e) {} } return typeof usuario !== 'undefined' && !!usuario && usuario.tipo === 'admin'; }
  function pendientes() {
    var h = hoy();
    return conEstado().filter(function (x) { return x.e === 'atrasada' || dif(h, x.p) <= 7; }).sort(function (a, b) { return a.p < b.p ? -1 : 1; });
  }
  function hecho(id) {
    var m = buscar(id); if (!m) return;
    var reg = { fecha: hoy(), porId: miId(), porNombre: nombrePor(miId()), comentario: '', costo: 0, proveedor: '', tipo: 'preventiva' };
    (m.historial = m.historial || []).unshift(reg);
    m.ultima = { fecha: reg.fecha, porId: reg.porId, porNombre: reg.porNombre, comentario: '', costo: 0, proveedor: '' };
    guardar(); registrarActividad('🛠️', reg.porNombre + ' hizo: ' + m.nombre);
    toast('Hecho ✓ · próxima ' + fmtFecha(proxima(m), 'corta'));
  }
  function filaSimple(x) {
    var d = dif(hoy(), x.p), atr = x.e === 'atrasada';
    return '<div class="card man-s' + (atr ? ' man-s-atr' : '') + '"><div class="man-s-main"><b>' + esc(x.m.nombre) + '</b>' + (x.m.ubicacion ? '<div class="muted">📍 ' + esc(x.m.ubicacion) + '</div>' : '') +
      '<div class="' + (atr ? 'man-s-late' : 'muted') + '">' + (atr ? 'Atrasado ' + Math.abs(d) + ' d' : d <= 0 ? 'Toca hoy' : 'Toca ' + nombreDia(x.p) + ' ' + fmtFecha(x.p, 'corta')) + '</div></div>' +
      '<button class="btn btn-primary man-s-btn" data-mh="' + esc(x.m.id) + '">Hecho ✓</button></div>';
  }
  function vistaSimple() {
    var l = pendientes(), at = l.filter(function (x) { return x.e === 'atrasada'; }), se = l.filter(function (x) { return x.e !== 'atrasada'; });
    return '<div class="man-root"><div class="view-head"><div class="vh-txt"><h2>🛠️ Mantención</h2></div></div>' +
      (at.length ? '<h3 class="man-s-h">Atrasado</h3>' + at.map(filaSimple).join('') : '') +
      '<h3 class="man-s-h">Próximos 7 días</h3>' + (se.length ? se.map(filaSimple).join('') : '<div class="empty">Nada para los próximos 7 días 🌿</div>') + '</div>';
  }
  function renderVista() {
    if (!esAdm()) return vistaSimple();
    var tabs = [['mes', '📆 Este mes'], ['inv', '🗂️ Inventario'], ['hist', '🕘 Historial'], ['imp', '📥 Importar planilla']];
    var h = '<div class="view-head"><div class="vh-txt"><h2>🛠️ Mantención</h2><p>Todo lo que hay en el lodge, cada cuánto se revisa, quién lo hizo y cuándo.</p></div></div>';
    h += '<div class="tabs">' + tabs.map(function (t) { return '<button class="tab' + (st.tab === t[0] ? ' active' : '') + '" data-mt="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
    h += st.tab === 'inv' ? tabInventario() : st.tab === 'hist' ? tabHistorial() : st.tab === 'imp' ? tabImportar() : tabMes();
    return '<div class="man-root">' + h + '</div>';
  }
  function bindVista(root) {
    root.addEventListener('click', function (e) {
      var mh = e.target.closest('[data-mh]'); if (mh) { hecho(mh.getAttribute('data-mh')); render(); return; }
      var t = e.target.closest('[data-mt]'); if (t) { st.tab = t.getAttribute('data-mt'); render(); return; }
      var a = e.target.closest('[data-ma]');
      if (a) {
        var k = a.getAttribute('data-ma');
        if (k === 'nuevo') editarItem(null);
        else if (k === 'imp_ej') { impState.texto = EJEMPLO; impState.filas = parsear(EJEMPLO); render(); }
        else if (k === 'imp_prev') { var ta = document.getElementById('manImp'); impState.texto = ta ? ta.value : ''; impState.filas = parsear(impState.texto); render(); }
        else if (k === 'imp_ok') {
          var n = 0;
          (impState.filas || []).forEach(function (f) {
            if (f.err) return;
            var u = { fecha: f.fecha, porId: null, porNombre: 'Importado', comentario: 'Importado desde planilla', costo: 0, proveedor: f.proveedor };
            lista().push({ id: uid('m'), nombre: f.nombre, tipo: f.tipo, ubicacion: f.ubicacion, cadaDias: f.cadaDias, ultima: u, historial: [Object.assign({ tipo: 'preventiva' }, u)], proveedorHabitual: f.proveedor ? { nombre: f.proveedor, tel: '' } : null, notas: '' });
            n++;
          });
          guardar(); registrarActividad('📥', 'Se importaron ' + n + ' ítems de mantención desde planilla');
          impState = { texto: '', filas: null }; st.tab = 'inv'; toast('📥 ' + n + ' ítems importados'); render();
        }
        return;
      }
      var f = e.target.closest('[data-ficha]'); if (f) abrirFicha(f.getAttribute('data-ficha'));
    });
    root.addEventListener('change', function (e) {
      var k = e.target.getAttribute && e.target.getAttribute('data-mf'); if (!k) return;
      st[k] = e.target.value; render();
    });
    var q = root.querySelector('#manQ');
    if (q) q.addEventListener('input', function () {
      st.q = q.value; var pos = q.selectionStart; render();
      var q2 = document.getElementById('manQ'); if (q2) { q2.focus(); try { q2.setSelectionRange(pos, pos); } catch (x) {} }
    });
  }

  registrarVista('mantencion', {
    titulo: 'Mantención', ico: '🛠️', orden: 20, grupo: 'Operación',
    visible: function (u) { try { return !!puede('mantencion_ver'); } catch (e) { return false; } },
    render: renderVista, bind: bindVista
  });

  /* ---------- Ficha ---------- */
  function abrirFicha(id) {
    var wid = 'manFicha_' + id;
    modal({ titulo: '🛠️ Ficha del ítem', html: '<div class="man-ficha" id="' + wid + '"></div>', ancho: 680, acciones: [{ label: 'Cerrar', clase: 'btn-ghost' }] });
    setTimeout(pintar, 0);
    function pintar() {
      var r = document.getElementById(wid); if (!r) return;
      var m = buscar(id); if (!m) return;
      var u = m.ultima || {}, p = proxima(m), g = puedeG();
      var h = '<div class="man-f-head"><h3>' + esc(m.nombre) + '</h3><div class="row">' + badgeEstado(m) + '<span class="badge b-muted">' + esc(TIPOS[m.tipo] || m.tipo) + '</span><span class="badge b-muted">📍 ' + esc(m.ubicacion || '—') + '</span></div></div>';
      h += '<div class="grid-3 man-f-datos"><div class="card man-dato"><div class="muted">Frecuencia</div><b>' + esc(cadaTxt(m.cadaDias)) + '</b></div>' +
        '<div class="card man-dato"><div class="muted">Última vez</div><b>' + esc(fmtFecha(u.fecha, 'larga')) + '</b><div class="muted">' + esc(u.porNombre || '') + '</div></div>' +
        '<div class="card man-dato"><div class="muted">Próxima</div><b>' + esc(fmtFecha(p, 'larga')) + '</b><div class="muted">' + esc(u.fecha ? fmtFecha(u.fecha, 'corta') + ' + ' + m.cadaDias + ' d' : '') + '</div></div></div>';
      if (m.notas) h += '<p class="man-notas">📝 ' + esc(m.notas) + '</p>';
      if (m.proveedorHabitual) h += '<p>🔧 Técnico habitual: <b>' + esc(m.proveedorHabitual.nombre) + '</b> ' + esc(m.proveedorHabitual.tel || '') + '</p>';
      h += '<div class="row man-acc">';
      if (g) h += '<button class="btn btn-primary" data-mf2="registrar">✔ Registrar mantención / arreglo</button>';
      if (m.proveedorHabitual && m.proveedorHabitual.tel) h += btnWA(m.proveedorHabitual.tel, 'Hola, te escribimos de Peuma Lodge (Futaleufú). Necesitamos coordinar: ' + m.nombre + ' (' + (m.ubicacion || '') + '). ¿Cuándo podrías venir? Gracias.', 'Avisar técnico');
      h += '<button class="btn" data-mf2="cacho">🪓 Crear cacho</button>';
      if (g) h += '<button class="btn btn-ghost" data-mf2="editar">✏️ Editar</button>';
      h += '</div><h4>Historial</h4><ul class="man-tl">' + ((m.historial || []).length ? m.historial.slice().sort(function (a, b) { return a.fecha < b.fecha ? 1 : -1; }).map(function (x) {
        return '<li><span class="man-tl-dot ' + (x.tipo === 'arreglo' ? 'arr' : '') + '"></span><b>' + esc(fmtFecha(x.fecha, 'corta')) + '</b> · ' + (x.tipo === 'arreglo' ? 'Arreglo' : 'Preventiva') + ' · ' + esc(x.porNombre || '') + (x.proveedor ? ' (' + esc(x.proveedor) + ')' : '') + (veCostos() && x.costo ? ' · ' + esc(fmtCLP(x.costo)) : '') + '<div class="muted">' + esc(x.comentario || '') + '</div></li>';
      }).join('') : '<li class="muted">Sin registros todavía.</li>') + '</ul>';
      r.innerHTML = h;
    }
    document.addEventListener('click', del);
    function del(ev) {
      var r = document.getElementById(wid); if (!r) { document.removeEventListener('click', del); return; }
      if (!r.contains(ev.target)) return;
      var b = ev.target.closest('[data-mf2]'); if (!b) return;
      var k = b.getAttribute('data-mf2'), m = buscar(id); if (!m) return;
      if (k === 'registrar') registrarMant(m, function () { pintar(); try { render(); } catch (e) {} });
      else if (k === 'editar') { cerrarModal(); editarItem(m); }
      else if (k === 'cacho') {
        if (typeof crearCacho === 'function') {
          var c = crearCacho({ titulo: 'Mantención: ' + m.nombre, descripcion: 'Toca ' + (m.tipo === 'tarea' ? 'realizar' : 'revisar') + ' según el plan (' + cadaTxt(m.cadaDias).toLowerCase() + '). ' + (m.notas || ''), area: 'mantencion', tipo: 'tarea', prioridad: estadoDe(m) === 'atrasada' ? 'alta' : 'media', ubicacion: m.ubicacion, asignadoA: ['s6'], vence: proxima(m) < hoy() ? hoy() : proxima(m) });
          registrarActividad('🪓', 'Cacho creado desde el plan de mantención: ' + m.nombre);
          toast('🪓 Cacho creado y asignado a mantención'); void c;
        } else toast('El módulo de cachos no está disponible');
      }
    }
  }

  function registrarMant(m, despues) {
    var staffOpts = ((typeof DB !== 'undefined' && DB.staff) || []).map(function (s) { return '<option value="' + esc(s.id) + '"' + (s.id === 's6' ? ' selected' : '') + '>' + esc(s.nombre) + '</option>'; }).join('');
    var html = '<div class="form-grid" id="manReg"><label>Tipo<select id="mrTipo"><option value="preventiva">Mantención preventiva</option><option value="arreglo">Arreglo</option></select></label>' +
      '<label>Fecha<input type="date" id="mrFecha" value="' + hoy() + '"></label>' +
      '<label>¿Quién lo hizo?<select id="mrQuien">' + staffOpts + '<option value="__ext">Técnico externo…</option></select></label>' +
      '<label id="mrExtW" style="display:none">Nombre del externo<input id="mrExt" value="' + esc(m.proveedorHabitual ? m.proveedorHabitual.nombre : '') + '"></label>' +
      '<label>Costo (CLP)<input type="number" id="mrCosto" min="0" step="1000" value="0"></label>' +
      '<label>Comentario<textarea id="mrCom" rows="3" placeholder="Qué se hizo, qué se vio, qué queda pendiente"></textarea></label>' +
      '<button type="button" class="btn btn-ghost" id="mrFoto">📷 Adjuntar foto (demo)</button></div>';
    modal({
      titulo: 'Registrar: ' + m.nombre, html: html, ancho: 520, acciones: [
        { label: 'Cancelar', clase: 'btn-ghost' },
        {
          label: 'Guardar registro', clase: 'btn-primary', onClick: function () {
            var g = function (i) { var e = document.getElementById(i); return e ? e.value : ''; };
            var quien = g('mrQuien'), ext = quien === '__ext';
            var reg = { fecha: g('mrFecha') || hoy(), porId: ext ? null : quien, porNombre: ext ? (g('mrExt') || 'Externo') : nombrePor(quien), comentario: g('mrCom'), costo: +g('mrCosto') || 0, proveedor: ext ? (g('mrExt') || 'Externo') : '', tipo: g('mrTipo') };
            m.historial = m.historial || []; m.historial.unshift(reg);
            if (!m.ultima || reg.fecha >= m.ultima.fecha) m.ultima = { fecha: reg.fecha, porId: reg.porId, porNombre: reg.porNombre, comentario: reg.comentario, costo: reg.costo, proveedor: reg.proveedor };
            guardar();
            registrarActividad('🛠️', reg.porNombre + ' registró ' + (reg.tipo === 'arreglo' ? 'arreglo' : 'mantención') + ': ' + m.nombre + ' · próxima ' + fmtFecha(proxima(m), 'corta'));
            toast('✅ Registrado. Próxima: ' + fmtFecha(proxima(m), 'corta'));
            if (typeof despues === 'function') setTimeout(despues, 0);
          }
        }
      ]
    });
    setTimeout(function () {
      var q = document.getElementById('mrQuien'); if (!q) return;
      q.addEventListener('change', function () { document.getElementById('mrExtW').style.display = q.value === '__ext' ? '' : 'none'; });
      var f = document.getElementById('mrFoto'); if (f) f.addEventListener('click', function () { f.textContent = '🖼️ Foto adjunta (demo)'; });
    }, 0);
  }

  function editarItem(m) {
    var nuevo = !m; m = m || { nombre: '', tipo: 'equipo', ubicacion: '', cadaDias: 90, proveedorHabitual: null, notas: '' };
    var html = '<div class="form-grid"><label>Nombre<input id="meNom" value="' + esc(m.nombre) + '"></label>' +
      '<label>Tipo<select id="meTipo">' + Object.keys(TIPOS).map(function (k) { return '<option value="' + k + '"' + (m.tipo === k ? ' selected' : '') + '>' + TIPOS[k] + '</option>'; }).join('') + '</select></label>' +
      '<label>Ubicación<input id="meUb" value="' + esc(m.ubicacion) + '"></label>' +
      '<label>Cada cuántos días<input type="number" id="meCada" min="1" value="' + esc(m.cadaDias) + '"></label>' +
      (nuevo ? '<label>Última vez que se hizo<input type="date" id="meUlt" value="' + addDias(hoy(), -30) + '"></label>' : '') +
      '<label>Técnico / proveedor habitual<input id="mePrv" value="' + esc(m.proveedorHabitual ? m.proveedorHabitual.nombre : '') + '"></label>' +
      '<label>WhatsApp del proveedor<input id="meTel" placeholder="+56 9 ..." value="' + esc(m.proveedorHabitual ? m.proveedorHabitual.tel : '') + '"></label>' +
      '<label>Notas<textarea id="meNotas" rows="2">' + esc(m.notas || '') + '</textarea></label></div>';
    modal({
      titulo: nuevo ? 'Agregar ítem al plan' : 'Editar ítem', html: html, ancho: 520, acciones: [
        { label: 'Cancelar', clase: 'btn-ghost' },
        {
          label: 'Guardar', clase: 'btn-primary', onClick: function () {
            var g = function (i) { var e = document.getElementById(i); return e ? e.value.trim() : ''; };
            if (!g('meNom')) { toast('Ponle un nombre'); return false; }
            m.nombre = g('meNom'); m.tipo = g('meTipo'); m.ubicacion = g('meUb'); m.cadaDias = Math.max(1, parseInt(g('meCada'), 10) || 30); m.notas = g('meNotas');
            m.proveedorHabitual = g('mePrv') ? { nombre: g('mePrv'), tel: g('meTel') } : null;
            if (nuevo) {
              var f = g('meUlt') || hoy();
              m.id = uid('m'); m.ultima = { fecha: f, porId: null, porNombre: 'Sin registro', comentario: 'Fecha inicial', costo: 0, proveedor: '' }; m.historial = [];
              lista().push(m);
            }
            guardar(); toast(nuevo ? '＋ Ítem agregado' : 'Cambios guardados'); setTimeout(function () { render(); }, 0);
          }
        }
      ]
    });
  }

  /* ---------- Widget ---------- */
  registrarWidget('mantencion', {
    orden: 30,
    visible: function (u) { try { return !!puede('mantencion_ver'); } catch (e) { return false; } },
    render: function () {
      var r = resumen();
      var ln = [];
      if (r.atrasadas) ln.push('<p><b>' + r.atrasadas + '</b> atrasadas</p>');
      if (r.semana) ln.push('<p><b>' + r.semana + '</b> vencen en los próximos 7 días</p>');
      if (!ln.length) ln.push('<p class="muted">Todo al día 🌿</p>');
      return '<div class="card man-widget"><div class="card-head">🛠️ Mantención</div>' + ln.join('') + '<button class="btn btn-sm btn-primary" data-wman="ir">Ver</button></div>';
    },
    bind: function (root) { root.addEventListener('click', function (e) { if (e.target.closest('[data-wman]')) irA('mantencion'); }); }
  });

  window.mantencionResumen = resumen;
})();
