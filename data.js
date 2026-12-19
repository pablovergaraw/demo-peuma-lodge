/* Peuma Lodge · demo — datos semilla del CORE (todo inventado, relativo a hoy) */
(function () {
'use strict';
const d = n => addDias(hoy(), n);
const tel = (a, b) => '+56 9 ' + a + ' ' + b;
/* hora estimada de llegada: siempre posterior a la hora actual (media hora redonda) */
const eta = min => { const n = new Date(); let t = Math.ceil((n.getHours() * 60 + n.getMinutes() + min) / 30) * 30; t = Math.min(t, 23 * 60 + 30); return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };
const iso = min => new Date(Date.now() - min * 60000).toISOString();

semilla('lodge', () => ({
  nombre: 'Peuma Lodge', ubicacion: 'Sector El Azul s/n, Futaleufú, Región de Los Lagos',
  wa: '+56 9 8639 3508', email: 'reservas@peumalodge.example', checkin: '15:30–22:00', checkout: '08:00–11:00',
  lema: 'Peuma = sueño, en mapudungun'
}));

semilla('unidades', () => {
  const u = (id, tipo, nombre, cap, camas, vista, aseo, notas) => ({ id, tipo, nombre, cap, camas, vista, aseo, notas: notas || '' });
  return [
    u('ch1', 'chalet', 'Chalet 1', 6, '1 matrimonial + 2 camarotes', 'Bosque nativo', 'ocupada', 'Cocina equipada y terraza'),
    u('ch2', 'chalet', 'Chalet 2', 4, '1 matrimonial + 2 simples', 'Estero', 'ocupada', 'Estufa a leña'),
    u('ch3', 'chalet', 'Chalet 3', 5, '2 matrimoniales + 1 simple', 'Glaciares', 'en_limpieza', 'Vista a glaciares desde la terraza'),
    u('h1', 'habitacion', 'Habitación 1', 2, '1 matrimonial', 'Bosque', 'ocupada'),
    u('h2', 'habitacion', 'Habitación 2', 3, '1 matrimonial + 1 simple', 'Jardín', 'inspeccionada'),
    u('h3', 'habitacion', 'Habitación 3', 2, '1 matrimonial', 'Estero', 'ocupada', 'Balcón'),
    u('h4', 'habitacion', 'Habitación 4', 2, '2 simples', 'Bosque', 'ocupada'),
    u('h5', 'habitacion', 'Habitación 5', 2, '1 matrimonial', 'Glaciares', 'sucia', 'Balcón'),
    u('h6', 'habitacion', 'Habitación 6', 2, '1 matrimonial', 'Jardín', 'lista'),
    u('h7', 'habitacion', 'Habitación 7', 2, '1 matrimonial', 'Bosque', 'ocupada'),
    u('h8', 'habitacion', 'Habitación 8', 3, '1 matrimonial + 1 simple', 'Estero', 'inspeccionada'),
    u('h9', 'habitacion', 'Habitación 9', 2, '1 matrimonial', 'Glaciares', 'lista', 'Patio privado')
  ];
});

semilla('staff', () => {
  const mk = (id, nombre, area, tipo, roles, t, ini, fin, libre, perm) => ({
    id, nombre, iniciales: nombre.split(' ').slice(0, 2).map(x => x[0]).join('').toUpperCase(), area, tipo, roles, tel: t,
    horario: { inicio: ini, fin }, diaLibre: libre, color: AREAS[area].color, permisos: permisosDe(perm)
  });
  const P = k => PLANTILLAS_PERMISOS[k].lista;
  return [
    mk('s1', 'Carolina Soto', 'admin', 'admin', ['admin', 'recepcion'], tel('8123', '4401'), '09:00', '18:00', 5, 'all'),
    mk('s2', 'Matías Alarcón', 'recepcion', 'planta', ['recepcion'], tel('7455', '1290'), '08:00', '16:00', 1, P('recepcion')),
    mk('s3', 'Francisca Oyarzún', 'recepcion', 'planta', ['recepcion', 'limpieza'], tel('9012', '3381'), '14:00', '22:00', 3, P('recepcion')),
    mk('s4', 'Rosa Cárcamo', 'cocina', 'planta', ['cocina'], tel('6620', '7714'), '07:00', '16:00', 2, P('cocina')),
    mk('s5', 'Joaquín Barría', 'cocina', 'planta', ['cocina', 'mantencion'], tel('5588', '2046'), '10:00', '21:00', 4, ['cocina', 'inventario_alimentos', 'cachos_ver_todos', 'turnos_ver']),
    mk('s6', 'Segundo Mancilla', 'mantencion', 'planta', ['mantencion', 'cocina'], tel('4371', '9902'), '08:00', '17:00', 6, P('mantencion')),
    mk('s7', 'Marcela Paillacar', 'lavanderia', 'planta', ['lavanderia', 'limpieza'], tel('3917', '5560'), '09:00', '17:00', 2, P('lavanderia')),
    mk('s8', 'Yaritza Ñancupil', 'limpieza', 'planta', ['limpieza', 'lavanderia'], tel('8240', '6615'), '09:00', '17:00', 0, P('limpieza')),
    mk('s9', 'Gloria Vargas', 'limpieza', 'planta', ['limpieza'], tel('7103', '8827'), '09:00', '17:00', 4, P('limpieza')),
    mk('s10', 'Benjamín Torres', 'recepcion', 'practicante', ['recepcion', 'limpieza'], tel('6934', '1175'), '10:00', '18:00', 3, P('practicante')),
    mk('s11', 'Antonia Rivas', 'cocina', 'practicante', ['cocina', 'mantencion', 'lavanderia'], tel('5812', '4408'), '09:00', '17:00', 1, P('practicante'))
  ];
});

semilla('huespedes', () => {
  const g = (id, nombre, t, pais, idioma, dieta, notas) => ({ id, nombre, tel: t, pais, idioma, dieta: dieta || null, notas: notas || '' });
  return [
    g('g1', 'Andrés Contreras', tel('9345', '1182'), 'Chile', 'es', 'celiaco', 'Viaja con 3 hijos; la menor es celíaca.'),
    g('g2', 'Ethan Walker', tel('5521', '0937'), 'Estados Unidos', 'en', null, 'Vienen por el rafting en el Futaleufú.'),
    g('g3', 'Lucía Fernández', tel('6678', '3340'), 'Argentina', 'es', null, 'Luna de miel.'),
    g('g4', 'Rafael Souza', tel('8801', '2219'), 'Brasil', 'pt', null, ''),
    g('g5', 'Valentina Ibarra', tel('7742', '5086'), 'Chile', 'es', 'vegetariano', ''),
    g('g6', 'Klaus Neumann', tel('4129', '7753'), 'Alemania', 'en', null, 'Pesca con mosca.'),
    g('g7', 'Tomás Herrera', tel('9087', '6624'), 'Chile', 'es', null, 'Avisó llegada tarde.'),
    g('g8', 'Cristóbal Lagos', tel('6153', '9981'), 'Chile', 'es', 'sin_lactosa', 'Grupo de amigos, pesca guiada.'),
    g('g9', 'Sophie Laurent', tel('3306', '4472'), 'Francia', 'en', null, ''),
    g('g10', 'Daniel Pereyra', tel('8473', '1105'), 'Uruguay', 'es', 'vegano', 'Fotógrafo; necesita buen wifi.'),
    g('g11', 'Mariana Costa', tel('7219', '8836'), 'Brasil', 'pt', null, ''),
    g('g12', 'Ignacio Bravo', tel('9560', '2271'), 'Chile', 'es', null, ''),
    g('g13', 'Pamela Soto', tel('5094', '7718'), 'Chile', 'es', null, 'Consultó por WhatsApp; pide cuna.'),
    g('g14', 'Julián Acosta', tel('6481', '3359'), 'Argentina', 'es', null, 'Consultó por WhatsApp.'),
    g('g15', 'Hannah Müller', tel('4017', '6602'), 'Suiza', 'en', null, ''),
    g('g16', 'Felipe Araya', tel('7336', '9014'), 'Chile', 'es', null, ''),
    g('g17', 'Sebastián Valdés', tel('9921', '4408'), 'Chile', 'es', null, 'Organiza el grupo de pesca.'),
    g('g18', 'Carlos Rojas', tel('8830', '1127'), 'Chile', 'es', 'vegetariano', ''),
    g('g19', 'Elena Navarro', tel('7765', '3092'), 'Argentina', 'es', null, ''),
    g('g20', 'Pablo Hidalgo', tel('6642', '8815'), 'Chile', 'es', null, '')
  ];
});

semilla('reservas', () => {
  const U = id => DB.unidades.find(u => u.id === id);
  const r = (id, un, hu, nombreGrupo, pax, ci, co, canal, estado, plan, pagPct, dietas, extra) => {
    const total = calcTotal(U(un), diasEntre(d(ci), d(co)), pax, plan);
    return Object.assign({
      id, unidadId: un, huespedId: hu, nombreGrupo, pax, checkin: d(ci), checkout: d(co), canal, estado, plan, total,
      pagado: Math.round(total * pagPct / 1000) * 1000, dietas: dietas || {}, omitidas: [], extras: [], notas: '', lateCheckout: false
    }, extra || {});
  };
  const base = [
    r('r1', 'ch1', 'g1', 'Familia Contreras', 6, -2, 4, 'directo', 'en_casa', 'pension_completa', 0.5, { celiaco: 1 }, { notas: 'Estadía de 6 noches. Cumpleaños de la hija el sábado: preparar torta sin gluten.' }),
    r('r2', 'ch2', 'g2', 'Walker / Johnson', 2, -1, 3, 'booking', 'en_casa', 'media_pension', 1, {}, { notas: 'Rafting reservado con operador externo.' }),
    r('r3', 'h1', 'g3', 'Fernández / Gómez', 2, -3, 1, 'whatsapp', 'en_casa', 'media_pension', 1, {}, { notas: 'Luna de miel: pétalos y espumante.' }),
    r('r4', 'h2', 'g4', 'Souza / Lima', 2, 1, 3, 'booking', 'confirmada', 'media_pension', 0.3),
    r('r5', 'h3', 'g5', 'Ibarra / Muñoz', 2, -2, 0, 'whatsapp', 'en_casa', 'media_pension', 1, { vegetariano: 1 }, { lateCheckout: true, notas: 'Salen hoy, late checkout hasta las 13:00.' }),
    r('r6', 'h4', 'g6', 'Neumann / Fischer', 2, -4, 0, 'agencia', 'en_casa', 'desayuno', 1),
    r('r7', 'h5', 'g7', 'Herrera / Díaz', 2, 0, 3, 'booking', 'confirmada', 'desayuno', 0.3, { vegetariano: 2 }, { horaLlegada: eta(90) }),
    r('r8', 'ch3', 'g8', 'Amigos Lagos', 4, 0, 4, 'whatsapp', 'confirmada', 'pension_completa', 0.4, { sin_lactosa: 1 }, { horaLlegada: eta(45), notas: 'Pesca con mosca guiada mañana temprano; pedir lunch box.' }),
    r('r9', 'h6', 'g9', 'Laurent', 2, 0, 2, 'directo', 'confirmada', 'media_pension', 0.5, {}, { horaLlegada: eta(180) }),
    r('r10', 'h7', 'g10', 'Pereyra', 1, -1, 5, 'airbnb', 'en_casa', 'desayuno', 1, { vegano: 1 }),
    r('r11', 'h8', 'g11', 'Costa', 3, 1, 4, 'booking', 'confirmada', 'media_pension', 0.3),
    r('r12', 'h9', 'g12', 'Bravo / Reyes', 2, 2, 6, 'directo', 'confirmada', 'pension_completa', 0.5),
    r('r13', 'ch2', 'g13', 'Familia Soto', 4, 7, 10, 'whatsapp', 'pendiente', 'media_pension', 0, {}, { notas: 'Esperando abono para confirmar. Pide cuna.' }),
    r('r14', 'h3', 'g14', 'Acosta / Pérez', 2, 8, 11, 'whatsapp', 'pendiente', 'desayuno', 0, {}, { notas: 'Esperando transferencia.' }),
    r('r15', 'h8', 'g15', 'Müller', 2, -6, -3, 'booking', 'finalizada', 'media_pension', 1),
    r('r16', 'ch3', 'g16', 'Araya', 4, -5, -1, 'directo', 'finalizada', 'pension_completa', 1)
  ];
  return base.concat(futuras(base, r));
});

/* Reservas futuras coherentes con los dias especiales de Turnos (grupo de pesca a +10 dias y Navidad) */
function futuras(base, r) {
  const out = [], todas = () => base.concat(out), ordenadas = DB.unidades.slice().sort((a, b) => a.cap - b.cap);
  const libre = (u, ci, co) => !todas().some(x => x.unidadId === u.id && x.estado !== 'cancelada' && ci < x.checkout && x.checkin < co);
  const poner = (id, hu, nombre, pax, ci, co, canal, plan, dietas, notas) => {
    const u = ordenadas.find(x => x.cap >= pax && libre(x, d(ci), d(co)));
    if (u) out.push(r(id, u.id, hu, nombre, pax, ci, co, canal, 'confirmada', plan, 0.4, dietas, { notas: notas || '' }));
  };
  // Grupo de pesca (12 pax) el dia +10: tres unidades a nombre del organizador
  poner('r17', 'g17', 'Pesca Valdés (grupo)', 6, 10, 13, 'directo', 'pension_completa', {}, 'Grupo de pesca de 12 personas en total (3 unidades). Lunch box cada mañana.');
  poner('r18', 'g17', 'Pesca Valdés (grupo)', 4, 10, 13, 'directo', 'pension_completa', {}, 'Parte del grupo de pesca de 12 personas.');
  poner('r19', 'g17', 'Pesca Valdés (grupo)', 2, 10, 13, 'directo', 'pension_completa', { sin_lactosa: 1 }, 'Parte del grupo de pesca de 12 personas.');
  // Navidad: misma fecha que el dia especial de Turnos (25 de diciembre, o el proximo)
  const hoyF = hoy(), y = new Date().getFullYear(), nav = (y + '-12-25') < hoyF ? (y + 1) + '-12-25' : y + '-12-25';
  const n = Math.max(2, diasEntre(hoyF, nav));
  poner('r20', 'g18', 'Familia Rojas', 3, n - 1, n + 3, 'whatsapp', 'pension_completa', { vegetariano: 1 }, 'Cena de Navidad con la familia.');
  poner('r21', 'g19', 'Navarro / Silva', 2, n - 1, n + 2, 'booking', 'media_pension', {}, '');
  poner('r22', 'g20', 'Familia Hidalgo', 3, n - 2, n + 2, 'directo', 'pension_completa', {}, 'Piden cena de Navidad y tinaja el 25.');
  return out;
}

semilla('amenidades', () => {
  const a = (id, nombre, emoji, cap, bloqueMin, desde, hasta, precio, prep) => ({ id, nombre, emoji, cap, bloqueMin, desde, hasta, precio, prep: prep || null });
  return [
    a('sauna', 'Sauna', '🧖', 6, 60, '10:00', '23:00', 0, { area: 'mantencion', minutosAntes: 60, texto: 'Encender el sauna' }),
    a('tinaja1', 'Tinaja 1', '♨️', 6, 90, '10:00', '23:00', 25000, { area: 'mantencion', minutosAntes: 120, texto: 'Encender fuego de la tinaja 1' }),
    a('tinaja2', 'Tinaja 2', '♨️', 6, 90, '10:00', '23:00', 25000, { area: 'mantencion', minutosAntes: 120, texto: 'Encender fuego de la tinaja 2' }),
    a('hottub', 'Hot tub (cuba)', '♨️', 6, 90, '10:00', '23:00', 25000, { area: 'mantencion', minutosAntes: 90, texto: 'Encender el hot tub' }),
    a('quincho', 'Quincho', '🔥', 10, 180, '12:00', '23:00', 35000, { area: 'mantencion', minutosAntes: 90, texto: 'Preparar quincho y leña' }),
    a('masajes', 'Masajes', '💆', 1, 60, '10:00', '20:00', 45000, { area: 'recepcion', minutosAntes: 30, texto: 'Preparar sala de masajes' }),
    a('kayak', 'Kayak', '🛶', 6, 120, '09:00', '17:00', 25000),
    a('bicicletas', 'Bicicletas', '🚲', 8, 120, '09:00', '18:00', 12000),
    a('cabalgata', 'Cabalgata', '🐴', 6, 180, '09:00', '16:00', 40000),
    a('pesca', 'Pesca con mosca guiada', '🎣', 4, 300, '07:00', '14:00', 90000, { area: 'cocina', minutosAntes: 60, texto: 'Lunch box para pesca' }),
    a('rafting', 'Rafting (operador externo)', '🚣', 8, 240, '09:00', '14:00', 70000, { area: 'recepcion', minutosAntes: 90, texto: 'Coordinar traslado con operador' }),
    a('trekking', 'Trekking guiado', '🥾', 10, 240, '08:00', '14:00', 35000),
    a('lunch_box', 'Lunch box', '🥪', 30, 0, '07:00', '12:00', 9000, { area: 'cocina', minutosAntes: 120, texto: 'Preparar lunch boxes' })
  ];
});

semilla('inscripciones', () => {
  const i = (am, dia, hora, rid, pax, estado, origen, nota) => ({ id: uid('i'), amenidadId: am, fecha: d(dia), hora, reservaId: rid, pax, estado, origen, nota: nota || '' });
  return [
    i('tinaja1', 0, '20:30', 'r1', 4, 'confirmada', 'recepcion'),
    i('tinaja2', 0, '22:00', 'r2', 2, 'confirmada', 'huesped'),
    i('hottub', 0, '17:30', 'r3', 2, 'confirmada', 'recepcion'),
    i('hottub', 0, '22:00', 'r1', 3, 'confirmada', 'huesped'),
    i('sauna', 0, '19:00', 'r3', 2, 'confirmada', 'recepcion', 'Luna de miel'),
    i('masajes', 0, '16:00', 'r10', 1, 'confirmada', 'huesped', 'Descontracturante'),
    i('kayak', 0, '11:00', 'r10', 1, 'confirmada', 'recepcion'),
    i('pesca', 1, '07:00', 'r8', 4, 'confirmada', 'recepcion', 'Pedir lunch box'),
    i('lunch_box', 1, '07:00', 'r8', 4, 'confirmada', 'recepcion'),
    i('rafting', 1, '09:00', 'r2', 2, 'confirmada', 'huesped'),
    i('cabalgata', 1, '15:00', 'r1', 3, 'confirmada', 'ia', 'Pedido por el asistente IA'),
    i('trekking', 1, '08:00', 'r3', 2, 'pendiente', 'ia', 'Espera confirmación de guía'),
    i('quincho', 1, '21:00', 'r1', 6, 'pendiente', 'huesped', 'Celebración cumpleaños')
  ];
});

semilla('proveedores', () => [
  { id: 'p1', nombre: 'Abarrotes Sur Austral (Chaitén)', rubro: 'Abarrotes y bebidas', tel: tel('7003', '4455'), email: 'despacho@surastral.example', diasEntrega: ['lunes', 'jueves'] },
  { id: 'p2', nombre: 'Carnicería El Pionero', rubro: 'Carnes y pescados', tel: tel('7002', '3344'), email: 'ventas@elpionero.example', diasEntrega: ['miércoles', 'sábado'] },
  { id: 'p3', nombre: 'Verduras Don Elías', rubro: 'Verduras y frutas', tel: tel('7001', '2233'), email: 'pedidos@verdurasdonelias.example', diasEntrega: ['martes', 'viernes'] },
  { id: 'p4', nombre: 'Lácteos y Panadería La Lenga', rubro: 'Lácteos y pan', tel: tel('7006', '7788'), email: 'ventas@lalenga.example', diasEntrega: ['martes', 'viernes'] },
  { id: 'p5', nombre: 'Ferretería, Gas y Leña Rodríguez', rubro: 'Ferretería, gas y leña', tel: tel('7004', '5566'), email: 'contacto@lenarodriguez.example', diasEntrega: ['jueves'] },
  { id: 'p6', nombre: 'Patagonia Clean', rubro: 'Aseo, textiles y loza', tel: tel('7005', '6677'), email: 'pedidos@patagoniaclean.example', diasEntrega: ['martes'] }
]);

semilla('notificaciones', () => [
  { id: uid('n'), para: 'admin', texto: 'Dos reservas por WhatsApp esperan confirmación de abono', ico: '💬', vista: 'reservas', cuando: iso(25), leida: false },
  { id: uid('n'), para: 'recepcion', texto: 'Llegan 3 grupos hoy: Chalet 3 a las ' + eta(45) + ', Habitación 5 a las ' + eta(90) + ', Habitación 6 a las ' + eta(180), ico: '🛬', vista: 'reservas', cuando: iso(60), leida: false },
  { id: uid('n'), para: 'limpieza', texto: 'Habitación 5 está sucia y llegan hoy a las ' + eta(90) + ': prioridad', ico: '🧹', vista: 'habitaciones', cuando: iso(45), leida: false },
  { id: uid('n'), para: 'mantencion', texto: 'Encender tinaja 1 antes de las 18:30 (Familia Contreras, 20:30)', ico: '♨️', cuando: iso(90), leida: false },
  { id: uid('n'), para: 'cocina', texto: 'Hoy hay 1 celíaco, 1 vegetariano y 1 vegano en casa', ico: '🥗', cuando: iso(120), leida: false },
  { id: uid('n'), para: 'todos', texto: 'Recordatorio: reunión de equipo el lunes a las 09:00', ico: '📣', cuando: iso(600), leida: true }
]);

semilla('actividad', () => [
  { ico: '🛬', texto: 'Check-in: Familia Contreras → Chalet 1', cuando: iso(2900) },
  { ico: '✅', texto: 'Chalet 3 en limpieza (Yaritza)', cuando: iso(40) },
  { ico: '💬', texto: 'Nueva consulta por WhatsApp: Familia Soto (4 pax, próxima semana)', cuando: iso(180) },
  { ico: '🛫', texto: 'Check-out: Araya dejó Chalet 3', cuando: iso(1500) },
  { ico: '♨️', texto: 'Inscripción: Tinaja 1 hoy 20:30 (Familia Contreras)', cuando: iso(300) },
  { ico: '📦', texto: 'Llegó pedido de verduras (Don Elías)', cuando: iso(1700) }
]);

semilla('config', () => ({ reglaNoRepetir: { dias: 7, modo: 'estadia' }, iaActivaGlobal: true }));
})();
