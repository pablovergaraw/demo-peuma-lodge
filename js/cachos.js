/* Cachos — tickets + tareas combinadas (reportes de cualquiera, gestión de admins, asignación a cualquier área) */
(function () {
  'use strict';

  var ESTADOS = [
    { k: 'pendiente', label: 'Pendiente', ico: '📥' },
    { k: 'asignado', label: 'Asignado', ico: '👤' },
    { k: 'en_proceso', label: 'En proceso', ico: '🔧' },
    { k: 'en_revision', label: 'En revisión', ico: '🔍' },
    { k: 'hecho', label: 'Hecho', ico: '✅' }
  ];
  var PRIOS = { baja: 'Baja', media: 'Media', alta: 'Alta', urgente: 'Urgente' };
  var PRIO_CLASE = { baja: 'b-muted', media: 'b-info', alta: 'b-warn', urgente: 'b-danger' };
  var AREAS_FALLBACK = {
    recepcion: { label: 'Recepción', ico: '🛎️' }, cocina: { label: 'Cocina', ico: '🍳' },
    mantencion: { label: 'Mantención', ico: '🛠️' }, lavanderia: { label: 'Lavandería', ico: '🧺' },
    limpieza: { label: 'Limpieza', ico: '🧹' }, admin: { label: 'Administración', ico: '📋' }
  };
  var LUGARES_COMUNES = ['Quincho', 'Tinajas', 'Sauna', 'Leñera', 'Sendero al río', 'Cocina', 'Lavandería', 'Estacionamiento', 'Recepción', 'Comedor'];
  var PERIODO = { diaria: 1, semanal: 7, mensual: 30 };

  var st = { tab: null, area: '', prio: '', persona: '', tipo: '', rec: false };

  function areas() { return (typeof AREAS !== 'undefined' && AREAS) ? AREAS : AREAS_FALLBACK; }
  function areaInfo(a) { return areas()[a] || AREAS_FALLBACK[a] || { label: a || '—', ico: '📌' }; }
  function lista() { if (typeof DB === 'undefined') return []; if (!DB.cachos) DB.cachos = []; return DB.cachos; }
  function staffLista() { return (typeof DB !== 'undefined' && DB.staff) || []; }
  function sp(id) { try { return staffPorId(id) || null; } catch (e) { return null; } }
  function nombrePor(x) {
    if (!x) return '—';
    if (x === 'ia') return 'Concierge IA';
    var s = sp(x); return s ? s.nombre : String(x);
  }
  function ahora() { return new Date().toISOString(); }
  function horasAtras(h) { return new Date(Date.now() - h * 3600000).toISOString(); }
  function esGestor() { try { return !!puede('cachos_gestionar'); } catch (e) { return false; } }
  function esStaff() { return typeof usuario !== 'undefined' && usuario && usuario.rol !== 'huesped'; }
  function miId() { return (typeof usuario !== 'undefined' && usuario) ? usuario.id : null; }
  function buscar(id) { return lista().filter(function (c) { return c.id === id; })[0]; }
  function libreHoy(sid) {
    var f = hoy();
    if (typeof turnoLibre === 'function') { try { return !!turnoLibre(sid, f); } catch (e) {} }
    var s = sp(sid); if (!s) return false;
    var d = new Date(f + 'T12:00:00').getDay(); d = (d + 6) % 7;
    return s.diaLibre === d;
  }
  /* Persona de planta del área que hoy no está libre (para sugerir asignación) */
  function deTurno(area) {
    var l = staffLista().filter(function (s) { return s.tipo === 'planta' && s.area === area && !libreHoy(s.id); });
    return l[0] || null;
  }
  function avatar(sid) {
    var s = sp(sid); if (!s) return '';
    return '<span class="avatar-sm" title="' + esc(s.nombre) + '" style="background:' + esc(s.color || '#5E5F61') + '">' + esc(s.iniciales || s.nombre.slice(0, 2)) + '</span>';
  }
  function fmtCuando(iso) {
    if (!iso) return '';
    var d = new Date(iso); if (isNaN(d)) return String(iso);
    var f = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    return fmtFecha(f, 'corta') + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }
  function norm(c) {
    c.asignadoA = c.asignadoA || []; c.timeline = c.timeline || []; c.comentarios = c.comentarios || [];
    c.fotos = c.fotos || []; return c;
  }

  /* ---------- API pública ---------- */
  window.crearCacho = function (o) {
    o = o || {};
    var rep = o.reportadoPor || (esStaff() ? { id: miId(), nombre: usuario.nombre } : { id: 'ia', nombre: 'Concierge IA' });
    var asignados = o.asignadoA || [];
    var c = {
      id: uid('c'), titulo: o.titulo || 'Cacho sin título', descripcion: o.descripcion || '', area: o.area || 'mantencion',
      tipo: o.tipo || 'reporte', prioridad: o.prioridad || 'media', estado: asignados.length ? 'asignado' : 'pendiente',
      ubicacion: o.ubicacion || '', reportadoPor: rep, asignadoA: asignados, fecha: hoy(), vence: o.vence || null,
      recurrencia: o.recurrencia || null, fotos: o.fotos || [],
      timeline: [{ hito: 'Reportado por ' + rep.nombre, cuando: ahora(), por: rep.id }], comentarios: []
    };
    lista().unshift(c);
    guardar();
    var sug = (!asignados.length && c.area === 'mantencion') ? deTurno('mantencion') : null;
    notificar({ para: 'admin', texto: 'Nuevo cacho (' + areaInfo(c.area).label + '): ' + c.titulo + (sug ? '. Sugerido: ' + sug.nombre.split(' ')[0] + ' (de turno)' : ''), ico: '🪓', vista: 'cachos' });
    asignados.forEach(function (sid) { notificar({ para: sid, texto: 'Te asignaron un cacho: ' + c.titulo, ico: '🪓', vista: 'cachos' }); });
    return c;
  };

  /* ---------- Semilla ---------- */
  semilla('cachos', function () {
    var n = 0;
    function nm(id) { var s = sp(id); return s ? s.nombre : id; }
    function mk(o) {
      n++;
      var rep = o.rep || ['s2'];
      var repNombre = rep[1] || (rep[0] === 'ia' ? 'Concierge IA' : nm(rep[0]));
      var tl = [{ hito: 'Reportado por ' + repNombre, cuando: horasAtras(o.hrs || 5), por: rep[0] }];
      var est = o.est || 'pendiente';
      var idx = ['pendiente', 'asignado', 'en_proceso', 'en_revision', 'hecho'].indexOf(est);
      var as = o.as || [];
      if (idx >= 1 && as.length) tl.push({ hito: 'Asignado a ' + as.map(nm).join(', '), cuando: horasAtras((o.hrs || 5) - 1), por: 's1' });
      if (idx >= 2) tl.push({ hito: 'Empezó el trabajo', cuando: horasAtras(Math.max(1, (o.hrs || 5) - 2)), por: as[0] || 's6' });
      if (idx >= 3) tl.push({ hito: 'Enviado a revisión', cuando: horasAtras(Math.max(1, (o.hrs || 5) - 3)), por: as[0] || 's6' });
      if (idx >= 4) tl.push({ hito: 'Aprobado y cerrado', cuando: horasAtras(1), por: 's1' });
      return {
        id: 'c' + n, titulo: o.t, descripcion: o.d || '', area: o.area, tipo: o.tipo || 'tarea', prioridad: o.pr || 'media',
        estado: est, ubicacion: o.ub || '', reportadoPor: { id: rep[0], nombre: repNombre }, asignadoA: as,
        fecha: addDias(hoy(), -(o.ago || 0)), vence: o.ven === undefined ? null : addDias(hoy(), o.ven), recurrencia: o.rec || null,
        fotos: o.fotos || [], timeline: tl,
        comentarios: (o.com || []).map(function (c, i) { return { por: c[0], texto: c[1], cuando: horasAtras(Math.max(1, (o.hrs || 5) - 1 - i)) }; })
      };
    }
    return [
      mk({ t: 'Desmalezar el sendero al río', d: 'Está cerrándose con zarzamora, los huéspedes del rafting se enredan.', area: 'mantencion', ub: 'Sendero al río', pr: 'media', est: 'en_proceso', as: ['s6'], ven: 1, rec: 'mensual', hrs: 30, ago: 1, com: [['s6', 'Llevo la desbrozadora, hoy hago la mitad.']] }),
      mk({ t: 'Sacar la basura al punto de acopio', d: 'Camión pasa los martes y viernes. Ojo con los zorros.', area: 'mantencion', ub: 'Estacionamiento', pr: 'media', est: 'asignado', as: ['s6'], ven: 0, rec: 'diaria', hrs: 8 }),
      mk({ t: 'Ordenar y picar leña para las tinajas', d: 'Reponer la leñera: llegó el camión con 6 m³ sin ordenar.', area: 'mantencion', ub: 'Leñera', pr: 'alta', est: 'en_proceso', as: ['s6', 's11'], ven: 2, rec: 'semanal', hrs: 20, ago: 1 }),
      mk({ t: 'Limpiar canaletas del Chalet 3', d: 'Hojas de lenga tapando el desagüe, rebalsa con lluvia.', area: 'mantencion', ub: 'Chalet 3', pr: 'media', est: 'pendiente', ven: 5, rec: 'mensual', hrs: 40, ago: 2 }),
      mk({ t: 'Revisar bomba de agua del estanque', d: 'Hace un ruido raro al arrancar, partió ayer en la tarde.', area: 'mantencion', tipo: 'reporte', ub: 'Estanque de agua', pr: 'alta', est: 'asignado', as: ['s6'], ven: 1, rep: ['s9'], hrs: 14, ago: 1 }),
      mk({ t: 'Cortar el pasto del acceso y quincho', area: 'mantencion', ub: 'Quincho', pr: 'baja', est: 'pendiente', ven: 4, rec: 'semanal', hrs: 60, ago: 2 }),
      mk({ t: 'Gotera en el cielo del baño', d: 'Gotea cuando llueve fuerte, cerca del extractor.', area: 'mantencion', tipo: 'reporte', ub: 'Habitación 4', pr: 'alta', est: 'pendiente', rep: ['s8'], hrs: 6 }),
      mk({ t: 'Ampolleta quemada en la Habitación 1', d: 'La del velador izquierdo, el huésped ya la avisó.', area: 'mantencion', tipo: 'reporte', ub: 'Habitación 1', pr: 'baja', est: 'en_revision', as: ['s6'], rep: ['s3'], hrs: 26, ago: 1 }),
      mk({ t: 'Ducha sin presión', d: 'Se queja el huésped: sale un hilito de agua tibia.', area: 'mantencion', tipo: 'reporte', ub: 'Chalet 2', pr: 'urgente', est: 'en_proceso', as: ['s6'], rep: ['g1', 'Huésped · Chalet 2'], hrs: 3, com: [['s6', 'Voy para allá, creo que es el aireador o el filtro.']] }),
      mk({ t: 'Wifi lento en habitaciones del fondo', d: 'Reclamo recurrente en reseñas. Revisar repetidor.', area: 'mantencion', tipo: 'reporte', ub: 'Pasillo habitaciones 7-9', pr: 'media', est: 'pendiente', rep: ['ia', 'Concierge IA'], hrs: 22, ago: 1 }),
      mk({ t: 'Preparar Habitación 2 para llegada', d: 'Grupo llega hoy 15:30. Falta tender y dejar bienvenida.', area: 'limpieza', ub: 'Habitación 2', pr: 'alta', est: 'asignado', as: ['s9'], ven: 0, rep: ['s1'], hrs: 4, com: [['s9', 'Ok, la preparo apenas termine el check-out de las 11.']] }),
      mk({ t: 'Lavar platos del turno noche (sábado)', d: 'Hay cena grande y cocina queda corta de manos.', area: 'cocina', ub: 'Cocina', pr: 'media', est: 'asignado', as: ['s5'], ven: 1, rep: ['s4'], hrs: 10 }),
      mk({ t: 'Apoyo de lavandería con aseo de chalets', d: 'Recepción y lavandería ayudan con el aseo de salida de chalets.', area: 'limpieza', ub: 'Chalets', pr: 'media', est: 'en_proceso', as: ['s7'], ven: 0, rep: ['s8'], hrs: 9 }),
      mk({ t: 'Encender la tinaja 1 a las 18:30', d: 'Inscripción de hoy 20:30. Encender con 2 h de anticipación.', area: 'mantencion', ub: 'Tinajas', pr: 'alta', est: 'asignado', as: ['s6'], ven: 0, rec: 'diaria', rep: ['ia', 'Concierge IA'], hrs: 7 }),
      mk({ t: 'Reponer toallas en Chalet 3', d: 'Huésped pidió toallas extra por el Concierge IA.', area: 'lavanderia', ub: 'Chalet 3', pr: 'media', est: 'pendiente', ven: 0, rep: ['ia', 'Concierge IA'], hrs: 2 }),
      mk({ t: 'Revisar extintores del comedor', d: 'Verificar presión y fecha de carga.', area: 'mantencion', ub: 'Comedor', pr: 'baja', est: 'hecho', as: ['s6'], rep: ['s1'], hrs: 70, ago: 3 }),
      mk({ t: 'Pulir y sellar baranda del puente', d: 'Madera astillada, un huésped se hizo una astilla.', area: 'mantencion', tipo: 'reporte', ub: 'Sendero al río', pr: 'alta', est: 'en_revision', as: ['s6', 's11'], rep: ['g2', 'Huésped · Habitación 4'], hrs: 48, ago: 2 }),
      mk({ t: 'Limpiar cámara de frío', d: 'Descongelar y sanitizar. Pasar productos a la otra cámara.', area: 'cocina', ub: 'Cocina', pr: 'media', est: 'pendiente', ven: 3, rec: 'mensual', rep: ['s4'], hrs: 30, ago: 1 }),
      mk({ t: 'Cambiar agua de tinaja 2', d: 'Cambio y limpieza de borde, cada 3 días.', area: 'mantencion', ub: 'Tinajas', pr: 'media', est: 'hecho', as: ['s11'], rec: 'semanal', rep: ['s6'], hrs: 50, ago: 2 }),
      mk({ t: 'Imprimir la carta con nuevos platos', area: 'recepcion', ub: 'Recepción', pr: 'baja', est: 'asignado', as: ['s3'], ven: 2, rep: ['s4'], hrs: 12 }),
      mk({ t: 'Mancha en alfombra del living del Chalet 2', area: 'limpieza', tipo: 'reporte', ub: 'Chalet 2', pr: 'media', est: 'en_proceso', as: ['s9'], rep: ['s3'], hrs: 5 }),
      mk({ t: 'Barrer terraza y guardar sillas', area: 'limpieza', ub: 'Quincho', pr: 'baja', est: 'pendiente', ven: 1, rec: 'diaria', rep: ['s8'], hrs: 4 })
    ];
  });

  /* ---------- Transiciones ---------- */
  function hito(c, texto, por) { c.timeline.push({ hito: texto, cuando: ahora(), por: por || miId() || 'ia' }); }

  function siguienteRecurrente(c) {
    var p = PERIODO[c.recurrencia]; if (!p) return null;
    var base = c.vence || hoy();
    var nv = addDias(base, p); if (nv < hoy()) nv = addDias(hoy(), p);
    var n = norm({
      id: uid('c'), titulo: c.titulo, descripcion: c.descripcion, area: c.area, tipo: c.tipo, prioridad: c.prioridad,
      estado: c.asignadoA && c.asignadoA.length ? 'asignado' : 'pendiente', ubicacion: c.ubicacion,
      reportadoPor: c.reportadoPor, asignadoA: (c.asignadoA || []).slice(), fecha: hoy(), vence: nv,
      recurrencia: c.recurrencia, fotos: [], timeline: [{ hito: 'Creado automáticamente (cacho recurrente)', cuando: ahora(), por: 'ia' }], comentarios: []
    });
    lista().unshift(n);
    return n;
  }

  function cambiar(id, nuevo, opts) {
    opts = opts || {};
    var c = buscar(id); if (!c) return false;
    norm(c);
    if (c.estado === nuevo) return false;
    if (nuevo === 'asignado' && !c.asignadoA.length) { abrirDetalle(id, true); toast('Elige a quién se lo asignas primero'); return false; }
    if (['en_proceso', 'en_revision'].indexOf(nuevo) >= 0 && !c.asignadoA.length && esStaff() && !esGestor()) c.asignadoA = [miId()];
    var viejo = c.estado;
    c.estado = nuevo;
    var txt = {
      pendiente: 'Devuelto a pendiente', asignado: 'Asignado a ' + c.asignadoA.map(nombrePor).join(', '),
      en_proceso: viejo === 'en_revision' ? 'Devuelto a proceso' + (opts.motivo ? ': ' + opts.motivo : '') : 'Empezó el trabajo',
      en_revision: 'Enviado a revisión', hecho: 'Aprobado y cerrado'
    }[nuevo];
    hito(c, txt);
    if (opts.motivo && viejo === 'en_revision' && nuevo === 'en_proceso') {
      c.comentarios.push({ por: miId() || 's1', texto: 'Rechazado: ' + opts.motivo, cuando: ahora() });
      c.asignadoA.forEach(function (sid) { notificar({ para: sid, texto: 'Te devolvieron el cacho "' + c.titulo + '": ' + opts.motivo, ico: '↩️', vista: 'cachos' }); });
    }
    if (nuevo === 'en_revision') {
      notificar({ para: 'admin', texto: 'Para revisar: "' + c.titulo + '" (' + c.asignadoA.map(nombrePor).join(', ') + ')', ico: '🔍', vista: 'cachos' });
      registrarActividad('🔍', nombrePor(miId()) + ' dejó en revisión: ' + c.titulo);
    }
    if (nuevo === 'en_proceso' && viejo !== 'en_revision') registrarActividad('🔧', nombrePor(miId()) + ' empezó: ' + c.titulo);
    if (nuevo === 'hecho') {
      registrarActividad('✅', 'Cacho resuelto: ' + c.titulo);
      c.asignadoA.forEach(function (sid) { if (sid !== miId()) notificar({ para: sid, texto: 'Aprobaron tu cacho "' + c.titulo + '". ¡Gracias!', ico: '✅', vista: 'cachos' }); });
      if (c.recurrencia) {
        var nx = siguienteRecurrente(c);
        if (nx) toast('🔁 Listo. Próximo "' + c.titulo + '" programado para ' + fmtFecha(nx.vence, 'corta'));
      } else toast('✅ Cacho cerrado');
    }
    guardar();
    return true;
  }

  function asignar(id, ids) {
    var c = buscar(id); if (!c) return; norm(c);
    var nuevos = ids.filter(function (x) { return c.asignadoA.indexOf(x) < 0; });
    c.asignadoA = ids.slice();
    if (ids.length) {
      hito(c, 'Asignado a ' + ids.map(nombrePor).join(', '));
      if (c.estado === 'pendiente') c.estado = 'asignado';
      nuevos.forEach(function (sid) { notificar({ para: sid, texto: 'Te asignaron un cacho: ' + c.titulo, ico: '🪓', vista: 'cachos' }); });
      registrarActividad('👤', 'Cacho "' + c.titulo + '" asignado a ' + ids.map(nombrePor).join(', '));
    } else if (c.estado === 'asignado') { c.estado = 'pendiente'; hito(c, 'Se quitó la asignación'); }
    guardar();
  }

  /* ---------- Filtros / helpers de vista ---------- */
  function misCachos() { var m = miId(); return lista().filter(function (c) { return (c.asignadoA || []).indexOf(m) >= 0 && c.estado !== 'hecho'; }); }
  function reportadosPorMi() { var m = miId(); return lista().filter(function (c) { return c.reportadoPor && c.reportadoPor.id === m; }); }
  function filtrados() {
    return lista().filter(function (c) {
      if (st.area && c.area !== st.area) return false;
      if (st.prio && c.prioridad !== st.prio) return false;
      if (st.tipo && c.tipo !== st.tipo) return false;
      if (st.rec && !c.recurrencia) return false;
      if (st.persona && (c.asignadoA || []).indexOf(st.persona) < 0) return false;
      return true;
    });
  }
  /* Urgentes arriba (el más nuevo primero); después por fecha de vencimiento (sin fecha al final) y por prioridad */
  function ordenPrio(a, b) {
    var o = { urgente: 0, alta: 1, media: 2, baja: 3 };
    var ua = a.prioridad === 'urgente', ub = b.prioridad === 'urgente';
    if (ua !== ub) return ua ? -1 : 1;
    var L = lista();
    if (ua && ub) return L.indexOf(a) - L.indexOf(b);
    var va = a.vence || '9999-12-31', vb = b.vence || '9999-12-31';
    if (va !== vb) return va < vb ? -1 : 1;
    var pa = o[a.prioridad] === undefined ? 2 : o[a.prioridad], pb = o[b.prioridad] === undefined ? 2 : o[b.prioridad];
    return pa - pb || L.indexOf(a) - L.indexOf(b);
  }
  function ordenLista(a, b) {
    var da = a.estado === 'hecho', db = b.estado === 'hecho';
    if (da !== db) return da ? 1 : -1;
    return ordenPrio(a, b);
  }
  function tarjeta(c, grande) {
    norm(c);
    var vencida = c.vence && c.vence < hoy() && c.estado !== 'hecho';
    var a = areaInfo(c.area);
    var h = '<div class="kcard cac-card' + (grande ? ' cac-card-big' : '') + ' cac-p-' + esc(c.prioridad) + '" data-id="' + esc(c.id) + '" draggable="' + (esGestor() && !grande ? 'true' : 'false') + '">';
    h += '<div class="cac-card-top"><span class="badge ' + (PRIO_CLASE[c.prioridad] || 'b-muted') + '">' + esc(PRIOS[c.prioridad] || c.prioridad) + '</span>';
    h += '<span class="cac-tipo" title="' + (c.tipo === 'reporte' ? 'Reporte' : 'Tarea') + '">' + (c.tipo === 'reporte' ? '⚠️' : '📝') + '</span>';
    if (c.recurrencia) h += '<span class="cac-rec" title="Se repite ' + esc(c.recurrencia) + '">🔁</span>';
    h += '<span class="spacer"></span><span class="cac-area" title="' + esc(a.label) + '">' + a.ico + '</span></div>';
    h += '<div class="cac-titulo">' + esc(c.titulo) + '</div>';
    if (c.ubicacion) h += '<div class="cac-meta muted">📍 ' + esc(c.ubicacion) + '</div>';
    h += '<div class="cac-foot"><span class="cac-avs">' + (c.asignadoA.length ? c.asignadoA.map(avatar).join('') : '<span class="muted cac-sinasig">Sin asignar</span>') + '</span>';
    if (c.vence) h += '<span class="cac-vence' + (vencida ? ' cac-vencida' : '') + '">⏰ ' + esc(fmtFecha(c.vence, 'corta')) + '</span>';
    h += '</div></div>';
    return h;
  }

  /* ---------- Vista ---------- */
  function intro() {
    return '<p class="cac-intro">Cacho = cualquier problema o tarea pendiente del lodge. Cualquiera lo reporta; se asigna y no se olvida.</p>';
  }
  function leyenda() {
    return '<div class="cac-leyenda muted"><span>⚠️ reporte (algo está malo)</span><span>📝 tarea</span><span>🔁 se repite</span><span>⏰ fecha límite</span></div>';
  }
  function tabsDisponibles() {
    if (esGestor()) return [['tablero', '📋 Tablero'], ['mios', '🙋 Mis cachos'], ['reportados', '📣 Reportados por mí']];
    var t = [['mios', '🙋 Mis cachos']];
    var ver = false; try { ver = puede('cachos_ver_todos'); } catch (e) {}
    if (ver) t.push(['todos', '👀 Todos']);
    t.push(['reportados', '📣 Reportados por mí']);
    return t;
  }
  function accionRapida(c) {
    if (c.estado === 'asignado') return '<button class="btn btn-primary cac-big" data-act="empezar" data-id="' + esc(c.id) + '">▶ Empezar</button>';
    if (c.estado === 'en_proceso') return '<button class="btn btn-primary cac-big" data-act="listo" data-id="' + esc(c.id) + '">✔ Listo, revisar</button>';
    if (c.estado === 'en_revision') return '<span class="badge b-info">🔍 En revisión</span>';
    if (c.estado === 'pendiente') return '<button class="btn cac-big" data-act="empezar" data-id="' + esc(c.id) + '">▶ Empezar</button>';
    return '<span class="badge b-ok">✅ Hecho</span>';
  }
  function vistaMios() {
    var l = misCachos().sort(ordenPrio);
    if (!l.length) return '<div class="empty">🎉 No tienes cachos asignados ahora. ¡Buen trabajo!</div>';
    return '<div class="cac-lista">' + l.map(function (c) {
      return '<div class="cac-fila card" data-id="' + esc(c.id) + '"><div class="cac-fila-main" data-open="' + esc(c.id) + '">' + tarjeta(c, true) + '</div><div class="cac-fila-act">' + accionRapida(c) + '</div></div>';
    }).join('') + '</div>';
  }
  function vistaLista(l) {
    if (!l.length) return '<div class="empty">Nada por aquí todavía.</div>';
    l = l.slice().sort(ordenLista);
    return '<div class="card"><table class="table"><thead><tr><th>Cacho</th><th>Área</th><th>Prioridad</th><th>Estado</th><th>Asignado a</th></tr></thead><tbody>' + l.map(function (c) {
      norm(c); var e = ESTADOS.filter(function (x) { return x.k === c.estado; })[0] || ESTADOS[0];
      return '<tr class="cac-tr" data-open="' + esc(c.id) + '"><td>' + (c.recurrencia ? '🔁 ' : '') + esc(c.titulo) + '<div class="muted">' + esc(c.ubicacion || '') + '</div></td><td>' + areaInfo(c.area).ico + ' ' + esc(areaInfo(c.area).label) + '</td><td><span class="badge ' + (PRIO_CLASE[c.prioridad] || '') + '">' + esc(PRIOS[c.prioridad] || '') + '</span></td><td>' + e.ico + ' ' + esc(e.label) + '</td><td>' + (c.asignadoA.map(nombrePor).join(', ') || '<span class="muted">—</span>') + '</td></tr>';
    }).join('') + '</tbody></table></div>';
  }
  function vistaTablero() {
    var l = filtrados();
    var all = lista();
    var sinAsig = all.filter(function (c) { return c.estado === 'pendiente'; }).length;
    var urg = all.filter(function (c) { return c.prioridad === 'urgente' && c.estado !== 'hecho'; }).length;
    var rev = all.filter(function (c) { return c.estado === 'en_revision'; }).length;
    var venc = all.filter(function (c) { return c.vence && c.vence < hoy() && c.estado !== 'hecho'; }).length;
    var h = '<div class="grid-4 cac-kpis">' +
      '<div class="kpi"><div class="kpi-num">' + sinAsig + '</div><div class="kpi-label">Sin asignar</div></div>' +
      '<div class="kpi"><div class="kpi-num">' + urg + '</div><div class="kpi-label">Urgentes</div></div>' +
      '<div class="kpi"><div class="kpi-num">' + rev + '</div><div class="kpi-label">Por revisar</div></div>' +
      '<div class="kpi"><div class="kpi-num">' + venc + '</div><div class="kpi-label">Vencidos</div></div></div>';
    var ar = areas();
    h += '<div class="cac-filtros card"><div class="row">' +
      '<select data-f="area"><option value="">Todas las áreas</option>' + Object.keys(ar).map(function (k) { return '<option value="' + k + '"' + (st.area === k ? ' selected' : '') + '>' + esc(ar[k].label) + '</option>'; }).join('') + '</select>' +
      '<select data-f="prio"><option value="">Toda prioridad</option>' + Object.keys(PRIOS).map(function (k) { return '<option value="' + k + '"' + (st.prio === k ? ' selected' : '') + '>' + PRIOS[k] + '</option>'; }).join('') + '</select>' +
      '<select data-f="persona"><option value="">Toda persona</option>' + staffLista().map(function (s) { return '<option value="' + s.id + '"' + (st.persona === s.id ? ' selected' : '') + '>' + esc(s.nombre) + '</option>'; }).join('') + '</select>' +
      '<select data-f="tipo"><option value="">Reportes y tareas</option><option value="reporte"' + (st.tipo === 'reporte' ? ' selected' : '') + '>Solo reportes</option><option value="tarea"' + (st.tipo === 'tarea' ? ' selected' : '') + '>Solo tareas</option></select>' +
      '<label class="cac-chk"><input type="checkbox" data-f="rec"' + (st.rec ? ' checked' : '') + '> 🔁 Solo recurrentes</label>' +
      '</div></div>';
    h += '<div class="kanban cac-kanban">' + ESTADOS.map(function (e) {
      var cs = l.filter(function (c) { return c.estado === e.k; }).sort(ordenPrio);
      return '<div class="kcol cac-col" data-estado="' + e.k + '"><div class="cac-col-head">' + e.ico + ' ' + e.label + ' <span class="badge b-muted">' + cs.length + '</span></div><div class="cac-col-body">' +
        (cs.length ? cs.map(function (c) { return tarjeta(c); }).join('') : '<div class="muted cac-vacio">—</div>') + '</div></div>';
    }).join('') + '</div>';
    h += '<div class="nota-demo">💡 En la versión real: al asignar un cacho, la persona recibe aviso por la app y por WhatsApp.</div>';
    return h;
  }

  /* ---------- Vista simple (no gestores) ---------- */
  function misAreas() {
    var u = (typeof usuario !== 'undefined') ? usuario : null; if (!u) return [];
    if (typeof rolesDe === 'function') { try { return rolesDe(u) || []; } catch (e) {} }
    return [u.area].concat(u.roles || []).filter(Boolean);
  }
  function deMiArea(c) { var a = misAreas(); return a.indexOf(c.area) >= 0; }
  function misCachosSimple() {
    var m = miId();
    return lista().filter(function (c) {
      if (c.estado === 'hecho') return false;
      var as = c.asignadoA || [];
      return as.indexOf(m) >= 0 || (!as.length && deMiArea(c));
    }).sort(ordenPrio);
  }
  function filaSimple(c) {
    norm(c);
    var venc = c.vence && c.vence < hoy();
    var btn = c.estado === 'en_revision' ? '<span class="badge b-info">🔍 En revisión</span>'
      : c.estado === 'en_proceso' ? '<button class="btn btn-primary cac-big" data-act="listo" data-id="' + esc(c.id) + '">Listo ✓</button>'
        : '<button class="btn btn-primary cac-big" data-act="empezar" data-id="' + esc(c.id) + '">Empezar</button>';
    return '<div class="cac-s card cac-p-' + esc(c.prioridad) + '"><div class="cac-s-main" data-open="' + esc(c.id) + '">' +
      '<div class="cac-s-top"><span class="badge ' + (PRIO_CLASE[c.prioridad] || 'b-muted') + '">' + esc(PRIOS[c.prioridad] || c.prioridad) + '</span>' + (c.recurrencia ? '<span>🔁</span>' : '') + (venc ? '<span class="cac-vencida">⏰ atrasado</span>' : (c.vence ? '<span class="muted">⏰ ' + esc(fmtFecha(c.vence, 'corta')) + '</span>' : '')) + '</div>' +
      '<div class="cac-titulo">' + esc(c.titulo) + '</div>' + (c.ubicacion ? '<div class="muted">📍 ' + esc(c.ubicacion) + '</div>' : '') + '</div>' + btn + '</div>';
  }
  function vistaSimple() {
    var l = misCachosSimple();
    return '<div class="cac-root"><div class="view-head"><div class="vh-txt"><h2>🪓 Mis cachos</h2></div></div>' + intro() +
      '<button class="btn cac-big cac-rep" data-act="reportar">＋ Reportar algo</button>' +
      (l.length ? '<div class="cac-s-lista">' + l.map(filaSimple).join('') + '</div>' : '<div class="empty">🎉 No tienes cachos pendientes</div>') + leyenda() + '</div>';
  }
  function modalReportar() {
    var ar = misAreas()[0]; if (!ar || ar === 'admin') ar = 'mantencion';
    var ub = ((typeof DB !== 'undefined' && DB.unidades) || []).map(function (x) { return x.nombre; }).concat(LUGARES_COMUNES);
    var foto = false;
    modal({
      titulo: '＋ Reportar algo',
      html: '<div class="form-grid"><label>¿Qué pasa?<input id="crT" placeholder="Ej: Se corta el agua caliente"></label>' +
        '<label>¿Dónde?<select id="crU"><option value="">Elegir…</option>' + ub.map(function (u) { return '<option>' + esc(u) + '</option>'; }).join('') + '</select></label>' +
        '<label>Prioridad<select id="crP"><option value="baja">Baja</option><option value="media" selected>Media</option><option value="alta">Alta</option><option value="urgente">Urgente</option></select></label>' +
        '<button type="button" class="btn btn-ghost" id="crF">📷 Adjuntar foto</button></div>',
      acciones: [{ label: 'Cancelar', clase: 'btn-ghost' }, {
        label: 'Enviar', clase: 'btn-primary', onClick: function (r) {
          var t = r.querySelector('#crT').value.trim(); if (!t) { toast('Ponle un título'); return false; }
          var c = crearCacho({ titulo: t, area: ar, tipo: 'reporte', prioridad: r.querySelector('#crP').value, ubicacion: r.querySelector('#crU').value, fotos: foto ? ['demo'] : [] });
          registrarActividad('🪓', c.reportadoPor.nombre + ' reportó: ' + c.titulo);
          toast('Enviado ✓'); render();
        }
      }]
    });
    setTimeout(function () { var b = document.getElementById('crF'); if (b) b.onclick = function () { foto = !foto; b.textContent = foto ? '🖼️ Foto adjunta (demo)' : '📷 Adjuntar foto'; }; }, 0);
  }

  function renderVista() {
    if (!esGestor()) return vistaSimple();
    var tabs = tabsDisponibles();
    if (!st.tab || !tabs.some(function (t) { return t[0] === st.tab; })) st.tab = tabs[0][0];
    var h = '<div class="view-head"><div class="vh-txt"><h2>🪓 Cachos</h2></div>' +
      '<div class="vh-actions"><button class="btn btn-primary cac-big" data-act="nuevo">＋ Reportar un cacho</button></div></div>';
    h += intro() + '<div class="tabs">' + tabs.map(function (t) { return '<button class="tab' + (st.tab === t[0] ? ' active' : '') + '" data-tab="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
    if (st.tab === 'tablero') h += vistaTablero();
    else if (st.tab === 'mios') h += vistaMios();
    else if (st.tab === 'todos') h += vistaLista(lista());
    else h += vistaLista(reportadosPorMi());
    return '<div class="cac-root">' + h + leyenda() + '</div>';
  }

  function bindVista(root) {
    root.addEventListener('click', function (e) {
      var t = e.target.closest('[data-tab]'); if (t) { st.tab = t.getAttribute('data-tab'); render(); return; }
      var a = e.target.closest('[data-act]');
      if (a) {
        var act = a.getAttribute('data-act'), id = a.getAttribute('data-id');
        if (act === 'nuevo') { abrirWizard(); return; }
        if (act === 'reportar') { modalReportar(); return; }
        if (act === 'empezar') { if (cambiar(id, 'en_proceso')) { toast('▶ ¡A darle!'); } render(); return; }
        if (act === 'listo') { if (cambiar(id, 'en_revision')) toast('🔍 Enviado a revisión'); render(); return; }
      }
      var o = e.target.closest('[data-open]'); if (o) { abrirDetalle(o.getAttribute('data-open')); return; }
      var k = e.target.closest('.kcard'); if (k) abrirDetalle(k.getAttribute('data-id'));
    });
    root.addEventListener('change', function (e) {
      var f = e.target.getAttribute && e.target.getAttribute('data-f'); if (!f) return;
      st[f] = f === 'rec' ? e.target.checked : e.target.value; render();
    });
    // Drag & drop
    var dragId = null;
    root.addEventListener('dragstart', function (e) {
      var k = e.target.closest && e.target.closest('.kcard'); if (!k || !esGestor()) return;
      dragId = k.getAttribute('data-id'); k.classList.add('cac-dragging');
      try { e.dataTransfer.setData('text/plain', dragId); e.dataTransfer.effectAllowed = 'move'; } catch (x) {}
    });
    root.addEventListener('dragend', function (e) { var k = e.target.closest && e.target.closest('.kcard'); if (k) k.classList.remove('cac-dragging'); root.querySelectorAll('.cac-over').forEach(function (x) { x.classList.remove('cac-over'); }); });
    root.addEventListener('dragover', function (e) { var c = e.target.closest && e.target.closest('.cac-col'); if (c && dragId) { e.preventDefault(); c.classList.add('cac-over'); } });
    root.addEventListener('dragleave', function (e) { var c = e.target.closest && e.target.closest('.cac-col'); if (c && !c.contains(e.relatedTarget)) c.classList.remove('cac-over'); });
    root.addEventListener('drop', function (e) {
      var c = e.target.closest && e.target.closest('.cac-col'); if (!c || !dragId) return;
      e.preventDefault();
      var id = dragId; dragId = null;
      var ok = cambiar(id, c.getAttribute('data-estado'));
      if (ok) toast('Movido a ' + (ESTADOS.filter(function (x) { return x.k === c.getAttribute('data-estado'); })[0] || {}).label);
      render();
    });
  }

  registrarVista('cachos', {
    titulo: 'Cachos', ico: '🪓', orden: 10, grupo: 'Operación',
    visible: function (u) { return !!u && u.rol !== 'huesped'; },
    render: renderVista, bind: bindVista
  });

  /* ---------- Detalle ---------- */
  function abrirDetalle(id, abrirAsignar) {
    var c0 = buscar(id); if (!c0) return;
    var local = { asig: !!abrirAsignar, rechazar: false, sel: null };
    var wid = 'cacDet_' + id;
    modal({ titulo: '🪓 Cacho', html: '<div class="cac-det" id="' + wid + '"></div>', ancho: 680, acciones: [{ label: 'Cerrar', clase: 'btn-ghost' }] });
    setTimeout(function () { pintar(); }, 0);

    function el() { return document.getElementById(wid); }
    function pintar() {
      var root = el(); if (!root) return;
      var c = buscar(id); if (!c) { cerrarModal(); return; }
      norm(c);
      var g = esGestor();
      var a = areaInfo(c.area);
      var estIdx = ESTADOS.map(function (e) { return e.k; }).indexOf(c.estado);
      var soyAsig = c.asignadoA.indexOf(miId()) >= 0;
      var h = '<div class="cac-det-head"><h3>' + esc(c.titulo) + '</h3><div class="row">' +
        '<span class="badge ' + (PRIO_CLASE[c.prioridad] || '') + '">' + esc(PRIOS[c.prioridad]) + '</span>' +
        '<span class="badge b-muted">' + a.ico + ' ' + esc(a.label) + '</span>' +
        '<span class="badge b-info">' + (c.tipo === 'reporte' ? '⚠️ Reporte' : '📝 Tarea') + '</span>' +
        (c.recurrencia ? '<span class="badge b-ok">🔁 ' + esc(c.recurrencia) + '</span>' : '') + '</div></div>';
      h += '<div class="cac-steps">' + ESTADOS.map(function (e, i) { return '<span class="cac-step' + (i < estIdx ? ' done' : '') + (i === estIdx ? ' now' : '') + '">' + e.ico + ' ' + e.label + '</span>'; }).join('') + '</div>';
      if (c.descripcion) h += '<p class="cac-desc">' + esc(c.descripcion) + '</p>';
      h += '<div class="cac-datos"><div>📍 <b>' + esc(c.ubicacion || 'Sin ubicación') + '</b></div><div>🙋 Reportó: <b>' + esc(c.reportadoPor ? c.reportadoPor.nombre : '—') + '</b></div>' +
        '<div>📅 ' + esc(fmtFecha(c.fecha, 'corta')) + '</div><div>⏰ ' + (c.vence ? esc(fmtFecha(c.vence, 'corta')) : 'Sin fecha límite') + '</div></div>';
      h += '<div class="cac-fotos">' + (c.fotos.length ? c.fotos.map(function () { return '<span class="cac-foto">🖼️</span>'; }).join('') : '<span class="muted">📷 Sin fotos adjuntas</span>') + '</div>';
      h += '<div class="cac-asig"><b>Asignado a:</b> ' + (c.asignadoA.length ? c.asignadoA.map(function (s) { return avatar(s) + ' ' + esc(nombrePor(s)); }).join(' &nbsp; ') : '<span class="muted">nadie todavía</span>') + '</div>';

      // Acciones de estado
      h += '<div class="row cac-acc">';
      if (c.estado === 'pendiente' || c.estado === 'asignado') h += '<button class="btn btn-primary" data-d="empezar">▶ Empezar</button>';
      if (c.estado === 'en_proceso' && (soyAsig || g)) h += '<button class="btn btn-primary" data-d="listo">✔ Listo, revisar</button>';
      if (g && c.estado === 'en_revision') h += '<button class="btn btn-primary" data-d="aprobar">✅ Aprobar y cerrar</button><button class="btn btn-danger" data-d="rechazar">↩ Rechazar con motivo</button>';
      if (g && c.estado === 'hecho') h += '<button class="btn btn-ghost" data-d="reabrir">Reabrir</button>';
      if (g) h += '<button class="btn btn-ghost" data-d="asignar">👤 ' + (local.asig ? 'Ocultar asignación' : 'Asignar') + '</button>';
      c.asignadoA.forEach(function (sid) {
        var s = sp(sid); if (s && s.tel) h += btnWA(s.tel, 'Hola ' + s.nombre.split(' ')[0] + ', te asigné el cacho: ' + c.titulo + (c.ubicacion ? ' (' + c.ubicacion + ')' : '') + (c.vence ? '. Para el ' + fmtFecha(c.vence, 'corta') : '') + '. ¡Gracias!', 'Avisar a ' + s.nombre.split(' ')[0]);
      });
      h += '</div>';

      if (local.rechazar) h += '<div class="card cac-rech"><label>Motivo del rechazo<textarea id="' + wid + '_mot" rows="2" placeholder="Ej: falta terminar el borde derecho"></textarea></label><div class="row"><button class="btn btn-danger btn-sm" data-d="rechazar_ok">Devolver a proceso</button><button class="btn btn-ghost btn-sm" data-d="rechazar_no">Cancelar</button></div></div>';

      if (g && local.asig) {
        if (!local.sel) { local.sel = c.asignadoA.slice(); var dt = (!local.sel.length && c.area === 'mantencion') ? deTurno('mantencion') : null; if (dt) local.sel.push(dt.id); }
        var cand = staffLista().filter(function (s) { return s.tipo !== 'admin'; }).sort(function (x, y) {
          var px = (x.area === c.area || (x.roles || []).indexOf(c.area) >= 0) ? 0 : 1, py = (y.area === c.area || (y.roles || []).indexOf(c.area) >= 0) ? 0 : 1;
          return px - py;
        });
        h += '<div class="card cac-asigbox"><b>¿Quién se encarga?</b> <span class="muted">Se puede cruzar áreas: te sugerimos a quienes cubren ' + esc(a.label) + '.</span><div class="cac-cands">' +
          cand.map(function (s) {
            var sug = s.area === c.area || (s.roles || []).indexOf(c.area) >= 0, libre = libreHoy(s.id);
            return '<label class="cac-cand' + (libre ? ' cac-libre' : '') + '"><input type="checkbox" data-pick="' + s.id + '"' + (local.sel.indexOf(s.id) >= 0 ? ' checked' : '') + '> ' + avatar(s.id) + ' <span>' + esc(s.nombre) + '</span> <span class="muted">' + esc(areaInfo(s.area).label) + '</span>' +
              (sug ? ' <span class="badge b-ok">' + (!c.asignadoA.length && c.area === 'mantencion' && deTurno('mantencion') && deTurno('mantencion').id === s.id ? 'de turno hoy' : 'sugerido') + '</span>' : '') + (libre ? ' <span class="badge b-muted">libre hoy</span>' : '') + '</label>';
          }).join('') + '</div><div class="row"><button class="btn btn-primary btn-sm" data-d="guardar_asig">Guardar asignación</button></div></div>';
      }

      if (g) {
        h += '<div class="row cac-rec-set"><label>🔁 Repetir: <select data-d="rec"><option value="">No se repite</option>' + ['diaria', 'semanal', 'mensual'].map(function (r) { return '<option value="' + r + '"' + (c.recurrencia === r ? ' selected' : '') + '>' + r.charAt(0).toUpperCase() + r.slice(1) + '</option>'; }).join('') + '</select></label>' +
          '<label>Prioridad: <select data-d="prio">' + Object.keys(PRIOS).map(function (p) { return '<option value="' + p + '"' + (c.prioridad === p ? ' selected' : '') + '>' + PRIOS[p] + '</option>'; }).join('') + '</select></label></div>';
      }

      h += '<h4>Historia</h4><ul class="cac-tl">' + c.timeline.map(function (t) { return '<li><span class="cac-tl-dot"></span><b>' + esc(t.hito) + '</b><span class="muted"> · ' + esc(nombrePor(t.por)) + ' · ' + esc(fmtCuando(t.cuando)) + '</span></li>'; }).join('') + '</ul>';
      h += '<h4>Comentarios</h4><div class="cac-coms">' + (c.comentarios.length ? c.comentarios.map(function (m) { return '<div class="cac-com"><b>' + esc(nombrePor(m.por)) + '</b> <span class="muted">' + esc(fmtCuando(m.cuando)) + '</span><div>' + esc(m.texto) + '</div></div>'; }).join('') : '<div class="muted">Sin comentarios aún.</div>') + '</div>';
      h += '<div class="row cac-newcom"><input type="text" id="' + wid + '_com" placeholder="Escribe un comentario…" style="flex:1"><button class="btn btn-sm" data-d="comentar">Enviar</button></div>';
      root.innerHTML = h;
    }

    document.addEventListener('click', delegado);
    function delegado(ev) {
      var root = el();
      if (!root) { document.removeEventListener('click', delegado); return; }
      if (!root.contains(ev.target)) return;
      var b = ev.target.closest('[data-d]'); if (!b || b.tagName === 'SELECT') return;
      var d = b.getAttribute('data-d');
      var c = buscar(id); if (!c) return;
      if (d === 'empezar') { cambiar(id, 'en_proceso'); toast('▶ ¡A darle!'); }
      else if (d === 'listo') { cambiar(id, 'en_revision'); toast('🔍 Enviado a revisión'); }
      else if (d === 'aprobar') cambiar(id, 'hecho');
      else if (d === 'reabrir') { cambiar(id, 'pendiente'); }
      else if (d === 'rechazar') { local.rechazar = true; }
      else if (d === 'rechazar_no') { local.rechazar = false; }
      else if (d === 'rechazar_ok') {
        var m = document.getElementById(wid + '_mot'); var mot = m && m.value.trim();
        if (!mot) { toast('Cuéntale por qué lo devuelves'); return; }
        cambiar(id, 'en_proceso', { motivo: mot }); local.rechazar = false; toast('↩ Devuelto a proceso');
      }
      else if (d === 'asignar') { local.asig = !local.asig; local.sel = null; }
      else if (d === 'guardar_asig') {
        var ids = Array.prototype.map.call(root.querySelectorAll('[data-pick]:checked'), function (x) { return x.getAttribute('data-pick'); });
        asignar(id, ids); local.asig = false; local.sel = null; toast(ids.length ? '👤 Asignado' : 'Sin asignar');
      }
      else if (d === 'comentar') {
        var i = document.getElementById(wid + '_com'); var tx = i && i.value.trim(); if (!tx) return;
        norm(c); c.comentarios.push({ por: miId() || 'ia', texto: tx, cuando: ahora() }); guardar();
        c.asignadoA.forEach(function (sid) { if (sid !== miId()) notificar({ para: sid, texto: nombrePor(miId()) + ' comentó en "' + c.titulo + '"', ico: '💬', vista: 'cachos' }); });
      }
      pintar(); refrescar();
    }
    document.addEventListener('change', function ch(ev) {
      var root = el(); if (!root) { document.removeEventListener('change', ch); return; }
      if (!root.contains(ev.target)) return;
      var d = ev.target.getAttribute && ev.target.getAttribute('data-d');
      var c = buscar(id); if (!c) return;
      if (d === 'rec') { c.recurrencia = ev.target.value || null; hito(c, c.recurrencia ? 'Ahora se repite ' + c.recurrencia : 'Dejó de repetirse'); guardar(); toast(c.recurrencia ? '🔁 Se repetirá ' + c.recurrencia : 'Ya no se repite'); pintar(); refrescar(); }
      if (d === 'prio') { c.prioridad = ev.target.value; hito(c, 'Prioridad: ' + PRIOS[c.prioridad]); guardar(); pintar(); refrescar(); }
    });
    function refrescar() { try { render(); } catch (e) {} }
  }

  /* ---------- Wizard "Reportar un cacho" ---------- */
  function abrirWizard(pre) {
    var w = { paso: 1, area: (pre && pre.area) || '', tipo: (pre && pre.tipo) || 'reporte', titulo: '', desc: '', ub: '', prio: 'media', foto: false };
    var wid = 'cacWiz';
    modal({ titulo: '＋ Reportar un cacho', html: '<div class="cac-wiz" id="' + wid + '"></div>', ancho: 560, acciones: [] });
    setTimeout(pintar, 0);
    function el() { return document.getElementById(wid); }
    function ubicaciones() {
      var u = ((typeof DB !== 'undefined' && DB.unidades) || []).map(function (x) { return x.nombre; });
      return u.concat(LUGARES_COMUNES);
    }
    function leer() {
      var r = el(); if (!r) return;
      var t = r.querySelector('[name=titulo]'); if (t) w.titulo = t.value;
      var d = r.querySelector('[name=desc]'); if (d) w.desc = d.value;
      var u = r.querySelector('[name=ub]'); if (u) w.ub = u.value;
      var p = r.querySelector('[name=prio]'); if (p) w.prio = p.value;
    }
    function pintar() {
      var r = el(); if (!r) return;
      var ar = areas();
      var h = '<div class="cac-wiz-steps">' + [1, 2, 3].map(function (n) { return '<span class="' + (w.paso === n ? 'on' : (w.paso > n ? 'done' : '')) + '">' + n + '</span>'; }).join('<i></i>') + '</div>';
      if (w.paso === 1) {
        h += '<h4>¿De qué área es?</h4><div class="cac-tiles">' + ['mantencion', 'cocina', 'limpieza', 'lavanderia', 'recepcion'].map(function (k) {
          return '<button type="button" class="cac-tile' + (w.area === k ? ' on' : '') + '" data-area="' + k + '"><span>' + (ar[k] || areaInfo(k)).ico + '</span>' + esc((ar[k] || areaInfo(k)).label) + '</button>';
        }).join('') + '</div><h4>¿Qué tipo es?</h4><div class="cac-tiles cac-tiles2">' +
          '<button type="button" class="cac-tile' + (w.tipo === 'reporte' ? ' on' : '') + '" data-tipo="reporte"><span>⚠️</span>Algo está malo (reporte)</button>' +
          '<button type="button" class="cac-tile' + (w.tipo === 'tarea' ? ' on' : '') + '" data-tipo="tarea"><span>📝</span>Hay que hacer algo (tarea)</button></div>';
        h += '<div class="row cac-wiz-nav"><span class="spacer"></span><button class="btn btn-primary" data-w="sig"' + (w.area ? '' : ' disabled') + '>Siguiente →</button></div>';
      } else if (w.paso === 2) {
        h += '<div class="form-grid"><label>¿Qué pasa? (título)<input name="titulo" value="' + esc(w.titulo) + '" placeholder="Ej: Se corta el agua caliente"></label>' +
          '<label>Detalle<textarea name="desc" rows="3" placeholder="Cuéntanos un poco más">' + esc(w.desc) + '</textarea></label>' +
          '<label>Ubicación<select name="ub"><option value="">Elegir…</option>' + ubicaciones().map(function (u) { return '<option' + (w.ub === u ? ' selected' : '') + '>' + esc(u) + '</option>'; }).join('') + '</select></label>' +
          '<label>Prioridad<select name="prio">' + Object.keys(PRIOS).map(function (p) { return '<option value="' + p + '"' + (w.prio === p ? ' selected' : '') + '>' + PRIOS[p] + '</option>'; }).join('') + '</select></label></div>' +
          '<button type="button" class="btn btn-ghost cac-foto-btn" data-w="foto">' + (w.foto ? '🖼️ Foto adjunta (demo)' : '📷 Adjuntar foto') + '</button>';
        h += '<div class="row cac-wiz-nav"><button class="btn btn-ghost" data-w="atras">← Atrás</button><span class="spacer"></span><button class="btn btn-primary" data-w="sig">Siguiente →</button></div>';
      } else {
        var a = areaInfo(w.area);
        h += '<h4>Revisa y confirma</h4><div class="card cac-resumen"><b>' + esc(w.titulo || '(sin título)') + '</b><div class="muted">' + esc(w.desc || '') + '</div>' +
          '<div class="row"><span class="badge b-muted">' + a.ico + ' ' + esc(a.label) + '</span><span class="badge b-info">' + (w.tipo === 'reporte' ? '⚠️ Reporte' : '📝 Tarea') + '</span><span class="badge ' + PRIO_CLASE[w.prio] + '">' + PRIOS[w.prio] + '</span>' + (w.ub ? '<span class="badge b-muted">📍 ' + esc(w.ub) + '</span>' : '') + (w.foto ? '<span class="badge b-muted">🖼️ foto</span>' : '') + '</div></div>' +
          (w.area === 'mantencion' && deTurno('mantencion') ? '<p class="muted">Sugerencia: ' + esc(deTurno('mantencion').nombre.split(' ')[0]) + ' está de turno hoy en Mantención.</p>' : '') + '<p class="muted">Los administradores reciben aviso y lo asignan.</p>';
        h += '<div class="row cac-wiz-nav"><button class="btn btn-ghost" data-w="atras">← Atrás</button><span class="spacer"></span><button class="btn btn-primary" data-w="ok">✔ Enviar cacho</button></div>';
      }
      r.innerHTML = h;
    }
    document.addEventListener('click', delegado);
    function delegado(ev) {
      var r = el(); if (!r) { document.removeEventListener('click', delegado); return; }
      if (!r.contains(ev.target)) return;
      var b = ev.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-area')) { w.area = b.getAttribute('data-area'); pintar(); return; }
      if (b.hasAttribute('data-tipo')) { w.tipo = b.getAttribute('data-tipo'); pintar(); return; }
      var a = b.getAttribute('data-w'); if (!a) return;
      leer();
      if (a === 'foto') { w.foto = !w.foto; pintar(); return; }
      if (a === 'atras') { w.paso--; pintar(); return; }
      if (a === 'sig') {
        if (w.paso === 2 && !w.titulo.trim()) { toast('Ponle un título al cacho'); return; }
        w.paso++; pintar(); return;
      }
      if (a === 'ok') {
        var c = crearCacho({ titulo: w.titulo.trim(), descripcion: w.desc.trim(), area: w.area, tipo: w.tipo, prioridad: w.prio, ubicacion: w.ub, fotos: w.foto ? ['demo'] : [] });
        registrarActividad('🪓', c.reportadoPor.nombre + ' reportó: ' + c.titulo);
        cerrarModal(); toast('🪓 Cacho enviado a los admins'); render();
      }
    }
  }

  /* ---------- Widget Inicio ---------- */
  registrarWidget('cachos', {
    orden: 20,
    visible: function (u) { return !!u && u.rol !== 'huesped'; },
    render: function () {
      if (esGestor()) {
        var l = lista(), sin = l.filter(function (c) { return c.estado === 'pendiente'; }).length;
        var urg = l.filter(function (c) { return c.prioridad === 'urgente' && c.estado !== 'hecho'; }).length;
        var rev = l.filter(function (c) { return c.estado === 'en_revision'; }).length;
        return '<div class="card cac-widget"><div class="card-head">🪓 Cachos</div><p><b>' + sin + '</b> pendientes sin asignar · <b>' + urg + '</b> urgentes' + (rev ? ' · <b>' + rev + '</b> por revisar' : '') + '</p>' +
          '<button class="btn btn-sm btn-primary" data-wcac="ir">Ver tablero</button> <button class="btn btn-sm" data-wcac="nuevo">＋ Reportar</button></div>';
      }
      var m = misCachosSimple().slice(0, 4);
      return '<div class="card cac-widget"><div class="card-head">🪓 Tus cachos</div>' +
        (m.length ? m.map(function (c) { return '<div class="cac-wrow"><span class="cac-wt" data-wcac="open" data-id="' + esc(c.id) + '">' + (c.recurrencia ? '🔁 ' : '') + esc(c.titulo) + '</span>' + (c.estado === 'asignado' || c.estado === 'pendiente' ? '<button class="btn btn-sm btn-primary" data-wcac="empezar" data-id="' + esc(c.id) + '">Empezar</button>' : c.estado === 'en_proceso' ? '<button class="btn btn-sm btn-primary" data-wcac="listo" data-id="' + esc(c.id) + '">Listo ✓</button>' : '<span class="badge b-info">revisión</span>') + '</div>'; }).join('') : '<div class="muted">Sin cachos asignados 🎉</div>') +
        '<div class="row cac-wfoot"><button class="btn btn-sm" data-wcac="ir">Ver todos</button> <button class="btn btn-sm" data-wcac="rep">＋ Reportar</button></div></div>';
    },
    bind: function (root) {
      root.addEventListener('click', function (e) {
        var b = e.target.closest('[data-wcac]'); if (!b) return;
        var a = b.getAttribute('data-wcac'), id = b.getAttribute('data-id');
        if (a === 'ir') irA('cachos');
        else if (a === 'nuevo') abrirWizard();
        else if (a === 'rep') modalReportar();
        else if (a === 'open') abrirDetalle(id);
        else if (a === 'empezar') { cambiar(id, 'en_proceso'); toast('▶ ¡A darle!'); render(); }
        else if (a === 'listo') { cambiar(id, 'en_revision'); toast('🔍 Enviado a revisión'); render(); }
      });
    }
  });

  window.cachosAbrirWizard = abrirWizard;
  window.cachosAbrirDetalle = abrirDetalle;
})();
