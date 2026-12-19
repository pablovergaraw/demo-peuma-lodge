/* Peuma Lodge demo · INVENTARIO (cocina, comedor, ropa de cama, aseo, leña/gas, mantención) + pedidos a proveedores */
(function () {
  'use strict';

  function D() { return (typeof DB !== 'undefined' && DB) ? DB : {}; }
  function L(x) { return Array.isArray(x) ? x : []; }

  var CATS = {
    alimentos: { label: 'Alimentos', ico: '🥩' }, bebidas: { label: 'Bebidas', ico: '🍷' },
    loza: { label: 'Loza', ico: '🍽️' }, cubiertos: { label: 'Cubiertos', ico: '🍴' }, cristaleria: { label: 'Cristalería', ico: '🥂' },
    lavanderia: { label: 'Insumos de lavandería', ico: '🧺' }, ropa_cama: { label: 'Ropa de cama', ico: '🛏️' }, toallas: { label: 'Toallas', ico: '🧖' },
    amenities: { label: 'Amenities', ico: '🧴' }, aseo: { label: 'Aseo', ico: '🧽' },
    lena_gas: { label: 'Leña y gas', ico: '🪵' }, herramientas: { label: 'Herramientas', ico: '🛠️' }, mantencion: { label: 'Mantención', ico: '🔧' }
  };
  var TABS = [
    { k: 'cocina', label: '🍳 Cocina', cats: ['alimentos', 'bebidas'] },
    { k: 'comedor', label: '🍽️ Comedor', cats: ['loza', 'cubiertos', 'cristaleria'] },
    { k: 'ropa', label: '🛏️ Ropa blanca y lavandería', cats: ['ropa_cama', 'toallas', 'lavanderia'] },
    { k: 'aseo', label: '🧴 Aseo y amenities', cats: ['aseo', 'amenities'] },
    { k: 'lena', label: '🪵 Leña y gas', cats: ['lena_gas'] },
    { k: 'mant', label: '🔧 Mantención y herramientas', cats: ['mantencion', 'herramientas'] },
    { k: 'pedidos', label: '📦 Pedidos a proveedores', cats: null }
  ];
  var DEF_UBIC = { lavanderia: 'Lavandería', alimentos: 'Bodega cocina', bebidas: 'Bodega de vinos', loza: 'Comedor', cubiertos: 'Comedor', cristaleria: 'Comedor', ropa_cama: 'Lavandería', toallas: 'Lavandería', amenities: 'Bodega aseo', aseo: 'Bodega aseo', lena_gas: 'Leñera', mantencion: 'Bodega mantención', herramientas: 'Bodega mantención' };
  var DEF_PROV = { lavanderia: 'p6', alimentos: 'p1', bebidas: 'p1', loza: 'p6', cubiertos: 'p6', cristaleria: 'p6', ropa_cama: 'p6', toallas: 'p6', amenities: 'p6', aseo: 'p6', lena_gas: 'p5', mantencion: 'p5', herramientas: 'p5' };

  /* ---------- SEMILLA ---------- */
  function I(id, nombre, cat, unidad, stock, minimo, ubic, prov, costo, extra) {
    var o = { id: id, nombre: nombre, categoria: cat, unidad: unidad, stock: stock, minimo: minimo, ubicacion: ubic, proveedorId: prov, costoUnit: costo };
    if (extra) Object.keys(extra).forEach(function (k) { o[k] = extra[k]; });
    return o;
  }
  function inventarioSeed() {
    var BC = 'Bodega cocina', CF = 'Cámara de frío', BV = 'Bodega de vinos', CO = 'Comedor', LA = 'Lavandería', BA = 'Bodega aseo', LE = 'Leñera', BM = 'Bodega mantención';
    return [
      // alimentos
      I('i_cordero', 'Cordero (cuarto)', 'alimentos', 'kg', 18, 15, CF, 'p2', 9800),
      I('i_trucha', 'Trucha fresca', 'alimentos', 'kg', 6, 8, CF, 'p2', 8900),
      I('i_pollo', 'Pollo', 'alimentos', 'kg', 20, 12, CF, 'p2', 3900),
      I('i_vacuno', 'Vacuno (cortes varios)', 'alimentos', 'kg', 14, 12, CF, 'p2', 8500),
      I('i_cerdo', 'Costillar de cerdo', 'alimentos', 'kg', 10, 6, CF, 'p2', 5600),
      I('i_papa', 'Papas', 'alimentos', 'kg', 60, 40, BC, 'p3', 700),
      I('i_cebolla', 'Cebollas', 'alimentos', 'kg', 25, 15, BC, 'p3', 900),
      I('i_tomate', 'Tomates', 'alimentos', 'kg', 7, 10, BC, 'p3', 1800),
      I('i_zanahoria', 'Zanahorias', 'alimentos', 'kg', 14, 8, BC, 'p3', 800),
      I('i_zapallo', 'Zapallo', 'alimentos', 'kg', 18, 8, BC, 'p3', 650),
      I('i_choclo', 'Choclo', 'alimentos', 'kg', 12, 10, CF, 'p3', 1500),
      I('i_lechuga', 'Lechuga', 'alimentos', 'unid', 14, 12, CF, 'p3', 900),
      I('i_hongos', 'Hongos (digüeñes/champiñón)', 'alimentos', 'kg', 5, 4, CF, 'p3', 12000),
      I('i_manzana', 'Manzanas', 'alimentos', 'kg', 9, 6, BC, 'p3', 1300),
      I('i_pera', 'Peras', 'alimentos', 'kg', 8, 5, BC, 'p3', 1400),
      I('i_palta', 'Paltas', 'alimentos', 'kg', 4, 4, BC, 'p3', 5500),
      I('i_murta', 'Murta (congelada)', 'alimentos', 'kg', 3, 2, CF, 'p3', 9000),
      I('i_arroz', 'Arroz grado 1', 'alimentos', 'kg', 25, 15, BC, 'p1', 1300),
      I('i_harina', 'Harina', 'alimentos', 'kg', 30, 20, BC, 'p1', 900),
      I('i_azucar', 'Azúcar', 'alimentos', 'kg', 20, 10, BC, 'p1', 1100),
      I('i_aceite', 'Aceite', 'alimentos', 'lt', 12, 8, BC, 'p1', 2600),
      I('i_sal', 'Sal', 'alimentos', 'kg', 8, 3, BC, 'p1', 500),
      I('i_pastaseca', 'Pasta seca', 'alimentos', 'kg', 12, 8, BC, 'p1', 1500),
      I('i_porotos', 'Porotos', 'alimentos', 'kg', 9, 6, BC, 'p1', 2400),
      I('i_lentejas', 'Lentejas', 'alimentos', 'kg', 7, 5, BC, 'p1', 2200),
      I('i_garbanzos', 'Garbanzos', 'alimentos', 'kg', 5, 4, BC, 'p1', 2500),
      I('i_quinoa', 'Quínoa', 'alimentos', 'kg', 4, 3, BC, 'p1', 6500),
      I('i_avena', 'Avena', 'alimentos', 'kg', 6, 3, BC, 'p1', 1800),
      I('i_merken', 'Merkén', 'alimentos', 'kg', 2, 1.5, BC, 'p1', 18000),
      I('i_cafe', 'Café en grano', 'alimentos', 'kg', 4, 3, BC, 'p1', 11000),
      I('i_te', 'Té e infusiones', 'alimentos', 'caja', 10, 6, BC, 'p1', 3200),
      I('i_pan', 'Pan amasado', 'alimentos', 'kg', 15, 10, BC, 'p4', 2800),
      I('i_manjar', 'Manjar', 'alimentos', 'kg', 4, 2, BC, 'p4', 4500),
      I('i_mermelada', 'Mermelada (rosa mosqueta/ruibarbo)', 'alimentos', 'pote', 10, 8, BC, 'p4', 3500),
      I('i_huevo', 'Huevos', 'alimentos', 'unid', 90, 120, CF, 'p4', 250),
      I('i_leche', 'Leche', 'alimentos', 'lt', 36, 30, CF, 'p4', 1100),
      I('i_queso', 'Queso (mantecoso/ricotta)', 'alimentos', 'kg', 6, 5, CF, 'p4', 8200),
      I('i_mantequilla', 'Mantequilla', 'alimentos', 'kg', 4, 3, CF, 'p4', 7800),
      I('i_crema', 'Crema', 'alimentos', 'lt', 5, 4, CF, 'p4', 3900),
      I('i_yogurt', 'Yogurt', 'alimentos', 'unid', 20, 20, CF, 'p4', 650),
      // bebidas
      I('i_vino_tinto', 'Vino tinto reserva', 'bebidas', 'botella', 24, 20, BV, 'p1', 6500),
      I('i_vino_blanco', 'Vino blanco', 'bebidas', 'botella', 12, 12, BV, 'p1', 6200),
      I('i_cerveza', 'Cerveza artesanal', 'bebidas', 'botella', 48, 36, BV, 'p1', 1900),
      I('i_agua', 'Agua mineral 500 ml', 'bebidas', 'unid', 60, 48, BV, 'p1', 600),
      I('i_jugo', 'Jugo natural (concentrado)', 'bebidas', 'lt', 15, 10, BC, 'p1', 2400),
      I('i_bebida', 'Bebidas en lata', 'bebidas', 'unid', 24, 24, BV, 'p1', 800),
      I('i_pisco', 'Pisco', 'bebidas', 'botella', 8, 6, BV, 'p1', 9500),
      I('i_espumante', 'Espumante', 'bebidas', 'botella', 5, 4, BV, 'p1', 8900),
      // loza
      I('i_plato_fondo', 'Plato de fondo', 'loza', 'unid', 48, 40, CO, 'p6', 3800, { quebrados: 3 }),
      I('i_plato_postre', 'Plato de postre', 'loza', 'unid', 44, 40, CO, 'p6', 2900, { quebrados: 2 }),
      I('i_bowl', 'Bowl / plato hondo', 'loza', 'unid', 30, 24, CO, 'p6', 3200, { quebrados: 1 }),
      I('i_taza', 'Taza con plato', 'loza', 'unid', 36, 30, CO, 'p6', 3500, { quebrados: 4 }),
      I('i_fuente', 'Fuente de servir', 'loza', 'unid', 10, 8, CO, 'p6', 9800, { quebrados: 0 }),
      // cubiertos
      I('i_tenedor', 'Tenedor', 'cubiertos', 'unid', 60, 50, CO, 'p6', 1200, { quebrados: 0 }),
      I('i_cuchillo', 'Cuchillo mesa', 'cubiertos', 'unid', 55, 50, CO, 'p6', 1300, { quebrados: 1 }),
      I('i_cuchara', 'Cuchara', 'cubiertos', 'unid', 58, 50, CO, 'p6', 1200, { quebrados: 0 }),
      I('i_cucharita', 'Cucharita de postre', 'cubiertos', 'unid', 52, 50, CO, 'p6', 900, { quebrados: 2 }),
      I('i_cuchillo_carne', 'Cuchillo de carne', 'cubiertos', 'unid', 36, 30, CO, 'p6', 2200, { quebrados: 0 }),
      // cristalería
      I('i_copa_vino', 'Copa de vino', 'cristaleria', 'unid', 40, 36, CO, 'p6', 2800, { quebrados: 5 }),
      I('i_vaso', 'Vaso agua/jugo', 'cristaleria', 'unid', 50, 40, CO, 'p6', 1500, { quebrados: 3 }),
      I('i_copa_champana', 'Copa de espumante', 'cristaleria', 'unid', 14, 12, CO, 'p6', 2600, { quebrados: 1 }),
      I('i_jarro', 'Jarro de agua', 'cristaleria', 'unid', 8, 6, CO, 'p6', 4500, { quebrados: 0 }),
      // ropa de cama
      I('i_sabana_2p', 'Sábanas 2 plazas', 'ropa_cama', 'juego', 30, 24, LA, 'p6', 18000, { enUso: 12, enLavado: 6 }),
      I('i_sabana_1p', 'Sábanas 1 plaza', 'ropa_cama', 'juego', 20, 18, LA, 'p6', 14000, { enUso: 8, enLavado: 4 }),
      I('i_pluma', 'Plumón / duvet', 'ropa_cama', 'unid', 26, 20, LA, 'p6', 35000, { enUso: 12, enLavado: 2 }),
      I('i_funda_alm', 'Fundas de almohada', 'ropa_cama', 'unid', 60, 48, LA, 'p6', 4500, { enUso: 24, enLavado: 8 }),
      I('i_frazada', 'Frazada de lana', 'ropa_cama', 'unid', 14, 12, LA, 'p6', 22000, { enUso: 10, enLavado: 0 }),
      // toallas
      I('i_toalla_cuerpo', 'Toalla de cuerpo', 'toallas', 'unid', 70, 50, LA, 'p6', 9500, { enUso: 28, enLavado: 10 }),
      I('i_toalla_mano', 'Toalla de mano', 'toallas', 'unid', 50, 40, LA, 'p6', 4500, { enUso: 22, enLavado: 6 }),
      I('i_toalla_piso', 'Alfombra de baño', 'toallas', 'unid', 24, 20, LA, 'p6', 5200, { enUso: 12, enLavado: 3 }),
      I('i_toalla_tinaja', 'Toallas de tinaja y sauna', 'toallas', 'unid', 14, 24, LA, 'p6', 11000, { enUso: 8, enLavado: 9 }),
      I('i_bata', 'Bata de baño', 'toallas', 'unid', 18, 14, LA, 'p6', 21000, { enUso: 6, enLavado: 2 }),
      // amenities
      I('i_shampoo', 'Shampoo 30 ml', 'amenities', 'unid', 40, 30, BA, 'p6', 450),
      I('i_acond', 'Acondicionador 30 ml', 'amenities', 'unid', 34, 30, BA, 'p6', 450),
      I('i_jabon', 'Jabón artesanal', 'amenities', 'unid', 80, 60, BA, 'p6', 700),
      I('i_kit_dental', 'Kit dental', 'amenities', 'unid', 30, 25, BA, 'p6', 600),
      I('i_pap_hig', 'Papel higiénico', 'amenities', 'rollo', 120, 100, BA, 'p6', 280),
      // insumos de lavandería
      I('i_det_ropa', 'Detergente de ropa', 'lavanderia', 'kg', 22, 10, LA, 'p6', 2900),
      I('i_suavizante', 'Suavizante', 'lavanderia', 'lt', 14, 8, LA, 'p6', 2100),
      I('i_quitamanchas', 'Quitamanchas', 'lavanderia', 'lt', 6, 3, LA, 'p6', 3800),
      I('i_cloro_lav', 'Cloro para ropa blanca', 'lavanderia', 'lt', 12, 6, LA, 'p6', 1200),
      I('i_bolsa_lav', 'Bolsas de lavandería', 'lavanderia', 'paquete', 8, 4, LA, 'p6', 3200),
      // aseo
      I('i_cloro', 'Cloro', 'aseo', 'lt', 8, 4, BA, 'p6', 1200),
      I('i_det_pisos', 'Limpiador de pisos', 'aseo', 'lt', 7, 6, BA, 'p6', 1800),
      I('i_lavaloza', 'Lavalozas', 'aseo', 'lt', 6, 4, BA, 'p6', 1700),
      I('i_bolsas', 'Bolsas de basura', 'aseo', 'paquete', 9, 8, BA, 'p6', 2400),
      // leña y gas
      I('i_lena', 'Leña seca', 'lena_gas', 'm³', 18, 10, LE, 'p5', 45000),
      I('i_gas45', 'Gas licuado 45 kg', 'lena_gas', 'cilindro', 5, 4, LE, 'p5', 98000),
      I('i_gas15', 'Gas licuado 15 kg', 'lena_gas', 'cilindro', 4, 3, LE, 'p5', 24000),
      I('i_carbon', 'Carbón', 'lena_gas', 'saco', 5, 3, LE, 'p5', 6500),
      // mantención
      I('i_ampolla', 'Ampolletas LED', 'mantencion', 'unid', 25, 15, BM, 'p5', 2200),
      I('i_pilas', 'Pilas AA/AAA', 'mantencion', 'unid', 24, 20, BM, 'p5', 700),
      I('i_bencina', 'Bencina (motosierra/desmalezadora)', 'mantencion', 'lt', 12, 15, BM, 'p5', 1500),
      I('i_aceite_mot', 'Aceite 2 tiempos', 'mantencion', 'lt', 3, 2, BM, 'p5', 6500),
      I('i_clavos', 'Clavos y tornillos (surtido)', 'mantencion', 'caja', 6, 4, BM, 'p5', 5500),
      I('i_pintura', 'Pintura exterior (madera)', 'mantencion', 'galón', 4, 3, BM, 'p5', 24000),
      I('i_motosierra', 'Motosierra', 'herramientas', 'unid', 1, 1, BM, 'p5', 480000),
      I('i_desmalezadora', 'Desmalezadora', 'herramientas', 'unid', 1, 1, BM, 'p5', 320000),
      I('i_rep_bomba', 'Repuestos de bomba de agua', 'herramientas', 'kit', 2, 2, BM, 'p5', 38000),
      I('i_cadena', 'Cadenas de motosierra (repuesto)', 'herramientas', 'unid', 3, 3, BM, 'p5', 28000),
      I('i_hacha', 'Hachas y cuñas', 'herramientas', 'unid', 3, 2, BM, 'p5', 22000),
      I('i_caja_herr', 'Caja de herramientas', 'herramientas', 'unid', 2, 1, BM, 'p5', 65000),
      I('i_escalera', 'Escalera 3 m', 'herramientas', 'unid', 2, 1, BM, 'p5', 54000),
      I('i_fusibles', 'Fusibles y enchufes', 'herramientas', 'caja', 3, 2, BM, 'p5', 9500)
    ];
  }

  if (typeof semilla === 'function') {
    semilla('inventario', inventarioSeed);
    semilla('pedidoBorrador', function () { return []; });
    semilla('pedidos', function () {
      return [
        { id: 'ped1', provId: 'p2', fecha: addDias(hoy(), -1), entrega: addDias(hoy(), 1), estado: 'enviado', items: [{ invId: 'i_trucha', cant: 10 }, { invId: 'i_cordero', cant: 6 }] },
        { id: 'ped2', provId: 'p3', fecha: addDias(hoy(), -6), entrega: addDias(hoy(), -4), recibidoEl: addDias(hoy(), -4), estado: 'recibido', items: [{ invId: 'i_papa', cant: 40 }, { invId: 'i_cebolla', cant: 15 }] }
      ];
    });
  }

  /* ---------- Utilidades ---------- */
  var st = { tab: 'cocina', q: '', cant: {}, foco: false };
  function inv() { return L(D().inventario); }
  function itemPorId(id) { return inv().filter(function (i) { return i.id === id; })[0] || null; }
  function puedeGeneral() { try { return typeof puede === 'function' && puede('inventario_general'); } catch (e) { return false; } }
  function puedeAlim() { try { return typeof puede === 'function' && puede('inventario_alimentos'); } catch (e) { return false; } }
  function puedePedir() { try { return typeof puede === 'function' && puede('pedidos_proveedores'); } catch (e) { return false; } }
  function usr(u) { return u || (typeof window !== 'undefined' && window.usuario) || (typeof W !== 'undefined' && W.usuario) || null; }
  function areasDe(u) {
    u = usr(u); if (!u) return [];
    if (typeof rolesDe === 'function') { try { return L(rolesDe(u)); } catch (e) { } }
    if (u.tipo === 'admin' || u.area === 'admin') return ['admin'];
    var r = L(u.roles).slice(); if (u.area && r.indexOf(u.area) < 0) r.push(u.area); return r;
  }
  function esAdm(u) { u = usr(u); return !!u && (u.tipo === 'admin' || u.area === 'admin' || areasDe(u).indexOf('admin') >= 0); }
  var CATS_AREA = { cocina: ['alimentos', 'bebidas'], lavanderia: ['ropa_cama', 'toallas', 'lavanderia'], mantencion: ['herramientas', 'mantencion'] };
  function areasPerfil(u) { return areasDe(u).filter(function (a) { return CATS_AREA[a]; }); }
  function catsPermitidas(u) {
    if (esAdm(u)) return Object.keys(CATS);
    var ap = areasPerfil(u), out = [];
    ap.forEach(function (a) { CATS_AREA[a].forEach(function (c) { if (out.indexOf(c) < 0) out.push(c); }); });
    if (out.length) return out;
    return puedeGeneral() ? Object.keys(CATS) : (puedeAlim() ? ['alimentos', 'bebidas'] : []);
  }
  function asegurarHerr() {
    if (!Array.isArray(D().inventario)) return;
    ['herramientas', 'lavanderia'].forEach(function (c) {
      if (D().inventario.some(function (i) { return i.categoria === c; })) return;
      inventarioSeed().filter(function (i) { return i.categoria === c; }).forEach(function (i) { DB.inventario = DB.inventario.filter(function (x) { return x.id !== i.id; }); DB.inventario.push(i); });
    });
  }
  function itemsPermitidos() { var c = catsPermitidas(); return inv().filter(function (i) { return c.indexOf(i.categoria) >= 0; }); }
  function tabsVisibles() {
    return TABS.filter(function (t) { return esAdm() || puedeGeneral() || t.k === 'cocina' || t.k === 'pedidos'; });
  }
  function norm(s) { return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function nn(n) { return (Math.round((+n || 0) * 100) / 100).toLocaleString('es-CL', { maximumFractionDigits: 2 }); }
  function estado(i) {
    if ((i.stock || 0) <= 0) return { k: 'agotado', txt: 'Agotado', cls: 'b-danger' };
    if ((i.stock || 0) < (i.minimo || 0)) return { k: 'bajo', txt: 'Bajo mínimo', cls: 'b-warn' };
    return { k: 'ok', txt: 'OK', cls: 'b-ok' };
  }
  function bajoMin(i) { return (i.stock || 0) < (i.minimo || 0); }
  function provPorId(id) { return L(D().proveedores).filter(function (p) { return p.id === id; })[0] || null; }
  function provNombre(id) { var p = provPorId(id); return p ? p.nombre : 'Sin proveedor'; }
  function proximaEntrega(prov) {
    var dias = L(prov && prov.diasEntrega).map(norm);
    if (dias.length) for (var i = 1; i <= 14; i++) { var f = addDias(hoy(), i); if (dias.indexOf(norm(nombreDia(f))) >= 0) return f; }
    return addDias(hoy(), 2);
  }
  function cantSugerida(i) {
    if (st.cant[i.id] != null) return st.cant[i.id];
    var base = Math.max(1, Math.ceil((i.minimo || 0) * 2 - (i.stock || 0)));
    var b = L(D().pedidoBorrador).filter(function (x) { return x.invId === i.id; })[0];
    return b ? Math.max(base, Math.ceil(b.cant)) : base;
  }
  function log(ico, txt) { if (typeof registrarActividad === 'function') registrarActividad(ico, txt); }
  function cambio() { guardar(); }

  /* ---------- KPIs ---------- */
  function kpis(items) {
    var bajo = items.filter(bajoMin).length;
    var valor = items.reduce(function (a, i) { return a + (i.stock || 0) * (i.costoUnit || 0); }, 0);
    var quiebres = items.reduce(function (a, i) { return a + (i.quebrados || 0); }, 0);
    var enCurso = L(D().pedidos).filter(function (p) { return p.estado === 'enviado'; }).length;
    return '<div class="grid-4 inv-kpis">' +
      '<div class="kpi' + (bajo ? ' inv-kpi-alerta' : '') + '"><div class="kpi-num">' + bajo + '</div><div class="kpi-label">Ítems bajo mínimo</div></div>' +
      '<div class="kpi"><div class="kpi-num">' + esc(fmtCLP(valor)) + '</div><div class="kpi-label">Valor total en bodega</div></div>' +
      '<div class="kpi"><div class="kpi-num">' + quiebres + '</div><div class="kpi-label">Piezas de loza rotas este mes</div></div>' +
      '<div class="kpi"><div class="kpi-num">' + enCurso + '</div><div class="kpi-label">Pedidos en camino</div></div></div>';
  }

  /* ---------- Tabla ---------- */
  function filtrar(cats) {
    var q = norm(st.q);
    return itemsPermitidos().filter(function (i) { return cats.indexOf(i.categoria) >= 0 && (!q || norm(i.nombre).indexOf(q) >= 0 || norm(i.ubicacion).indexOf(q) >= 0); });
  }
  function buscador() {
    return '<div class="row inv-toolbar"><input type="search" id="inv-q" class="inv-q" placeholder="🔎 Buscar ítem o ubicación…" value="' + esc(st.q) + '"></div>';
  }
  function stockCtl(i) {
    return '<div class="inv-stk"><button class="btn btn-sm btn-ghost" data-act="stk" data-id="' + i.id + '" data-d="-1">−</button><input type="number" step="any" class="inv-num" data-id="' + i.id + '" value="' + (i.stock || 0) + '"><button class="btn btn-sm btn-ghost" data-act="stk" data-id="' + i.id + '" data-d="1">+</button></div>';
  }
  function tablaItems(items, extra) {
    if (!items.length) return '<div class="empty">No hay ítems que coincidan.</div>';
    var h = '<div class="card inv-card"><table class="table inv-table"><thead><tr><th>Ítem</th><th>Ubicación</th><th>Stock</th><th>Mínimo</th><th>Estado</th><th>Proveedor</th><th>Valor</th>' + (extra ? '<th></th>' : '') + '</tr></thead><tbody>';
    items.forEach(function (i) {
      var e = estado(i);
      h += '<tr class="inv-' + e.k + '"><td><b>' + esc(i.nombre) + '</b><div class="muted">' + (CATS[i.categoria] ? CATS[i.categoria].ico + ' ' + CATS[i.categoria].label : '') + ' · ' + esc(i.unidad) + '</div></td>' +
        '<td>' + esc(i.ubicacion || '—') + '</td><td>' + stockCtl(i) + '</td><td>' + nn(i.minimo) + '</td>' +
        '<td><span class="badge ' + e.cls + '">' + e.txt + '</span></td><td class="muted">' + esc(provNombre(i.proveedorId)) + '</td><td>' + esc(fmtCLP((i.stock || 0) * (i.costoUnit || 0))) + '</td>' +
        (extra ? '<td>' + extra(i) + '</td>' : '') + '</tr>';
    });
    return h + '</tbody></table></div>';
  }

  function vistaTabla(tab) {
    var items = filtrar(tab.cats);
    if (tab.k === 'comedor') {
      return buscador() + tablaItems(items, function (i) {
        return '<button class="btn btn-sm" data-act="quiebre" data-id="' + i.id + '">💥 Registrar quiebre</button>' + (i.quebrados ? '<div class="muted">' + i.quebrados + ' este mes</div>' : '');
      });
    }
    return buscador() + tablaItems(items);
  }

  function vistaRopa() {
    var items = filtrar(['ropa_cama', 'toallas']), ins = filtrar(['lavanderia']);
    var h = '<div class="grid-3 inv-ropa">';
    if (!items.length && !ins.length) return '<div class="empty">No hay ítems que coincidan.</div>';
    items.forEach(function (i) {
      var u = i.enUso || 0, w = i.enLavado || 0, c = i.stock || 0, tot = Math.max(1, c + u + w), e = estado(i);
      h += '<div class="card inv-ciclo ' + (e.k !== 'ok' ? 'inv-ciclo-' + e.k : '') + '"><div class="card-head"><h4>' + esc(i.nombre) + '</h4><span class="badge ' + e.cls + '">' + e.txt + '</span></div>' +
        '<div class="inv-cbar"><i class="inv-c-limpia" style="width:' + (c / tot * 100) + '%"></i><i class="inv-c-uso" style="width:' + (u / tot * 100) + '%"></i><i class="inv-c-lav" style="width:' + (w / tot * 100) + '%"></i></div>' +
        '<div class="inv-cnums"><div><b>' + c + '</b><small>Limpias</small></div><div><b>' + u + '</b><small>En uso</small></div><div><b>' + w + '</b><small>En lavado</small></div></div>' +
        '<div class="muted">Mínimo limpias: ' + nn(i.minimo) + '</div>' +
        '<div class="row inv-ciclo-btns"><input type="number" min="1" value="5" class="inv-n" id="n_' + i.id + '"><button class="btn btn-sm" data-act="ciclo" data-m="uso" data-id="' + i.id + '" title="Limpias → en uso">A habitaciones</button>' +
        '<button class="btn btn-sm" data-act="ciclo" data-m="lavar" data-id="' + i.id + '">Mandar a lavado</button><button class="btn btn-sm btn-primary" data-act="ciclo" data-m="volver" data-id="' + i.id + '">Volvió de lavado</button></div></div>';
    });
    h += '</div>';
    if (ins.length) h += '<h3 class="inv-sub">Insumos de lavandería</h3>' + listaSimple(ins, false);
    return h;
  }

  /* ---------- Pedidos ---------- */
  function listaPedido(prov, rows) {
    var entrega = proximaEntrega(prov);
    var txt = 'Hola ' + (prov ? prov.nombre : '') + ', desde Peuma Lodge (Futaleufú) les pedimos para el ' + nombreDia(entrega) + ' ' + fmtFecha(entrega, 'larga') + ':\n' +
      rows.map(function (r) { return '- ' + nn(r.cant) + ' ' + r.i.unidad + ' ' + r.i.nombre; }).join('\n') + '\nMuchas gracias. ¿Nos confirman?';
    return { texto: txt, entrega: entrega };
  }
  function vistaPedidos() {
    var cats = catsPermitidas();
    var borr = L(D().pedidoBorrador);
    var cand = itemsPermitidos().filter(function (i) { return bajoMin(i) || borr.some(function (b) { return b.invId === i.id; }); });
    var grupos = {};
    cand.forEach(function (i) { var k = i.proveedorId || 'sin'; (grupos[k] = grupos[k] || []).push(i); });
    var h = '';
    if (!puedePedir() && !esAdm()) h += '<div class="coc-aviso inv-aviso">Puedes ver las listas, pero no marcarlas como enviadas.</div>';
    var keys = Object.keys(grupos);
    if (!keys.length) h += '<div class="empty">🎉 Nada bajo mínimo: no hay nada que pedir por ahora.</div>';
    h += '<div class="grid-2 inv-prov">';
    keys.forEach(function (k) {
      var prov = provPorId(k), rows = grupos[k].map(function (i) { return { i: i, cant: cantSugerida(i) }; });
      var info = listaPedido(prov, rows), total = rows.reduce(function (a, r) { return a + r.cant * (r.i.costoUnit || 0); }, 0);
      var mail = prov && prov.email ? 'mailto:' + prov.email + '?subject=' + encodeURIComponent('Pedido Peuma Lodge · ' + fmtFecha(info.entrega, 'corta')) + '&body=' + encodeURIComponent(info.texto) : '';
      h += '<div class="card inv-pcard"><div class="card-head"><h3>' + esc(prov ? prov.nombre : 'Sin proveedor') + '</h3><span class="badge b-info">' + esc(prov ? prov.rubro || '' : '') + '</span></div>' +
        '<div class="muted">Entrega estimada: <b>' + esc(nombreDia(info.entrega) + ' ' + fmtFecha(info.entrega, 'corta')) + '</b>' + (prov && prov.diasEntrega ? ' (reparte ' + esc(L(prov.diasEntrega).join(' y ')) + ')' : '') + '</div>' +
        '<div class="inv-plist">' + rows.map(function (r) { return '<div class="inv-prow"><div><b>' + esc(r.i.nombre) + '</b><div class="muted">' + nn(r.i.stock) + ' / ' + nn(r.i.minimo) + ' ' + esc(r.i.unidad) + '</div></div><div class="inv-pcant"><input type="number" min="0" step="any" class="inv-num inv-cant" data-id="' + r.i.id + '" value="' + r.cant + '"> <small>' + esc(r.i.unidad) + '</small></div></div>'; }).join('') + '</div>' +
        '<div class="row"><b>Total estimado: ' + esc(fmtCLP(total)) + '</b><span class="spacer"></span></div>' +
        '<div class="row inv-pbtns">' + (prov ? btnWA(prov.tel, info.texto, 'Enviar por WhatsApp') : '') + (mail ? '<a class="btn" href="' + mail + '">✉️ Correo</a>' : '') +
        '<button class="btn btn-primary" data-act="enviado" data-k="' + k + '"' + (puedePedir() || esAdm() ? '' : ' disabled') + '>Marcar como enviado</button></div></div>';
    });
    h += '</div>';

    var peds = L(D().pedidos).filter(function (p) { return L(p.items).every(function (x) { var it = itemPorId(x.invId); return !it || cats.indexOf(it.categoria) >= 0; }); }).slice().sort(function (a, b) { return (b.fecha || '').localeCompare(a.fecha || ''); });
    h += '<div class="card inv-hist"><div class="card-head"><h3>Pedidos en curso e historial</h3></div>';
    if (!peds.length) h += '<div class="empty">Aún no hay pedidos registrados.</div>';
    else h += '<div class="inv-plist">' + peds.map(function (p) {
      return '<div class="inv-prow"><div><b>' + esc(provNombre(p.provId)) + '</b> <span class="badge ' + (p.estado === 'recibido' ? 'b-ok' : 'b-info') + '">' + (p.estado === 'recibido' ? 'Recibido' : 'Enviado') + '</span>' +
        '<div class="muted">' + L(p.items).map(function (x) { var it = itemPorId(x.invId); return nn(x.cant) + ' ' + (it ? it.unidad + ' ' + esc(it.nombre) : x.invId); }).join(', ') + '</div><div class="muted">Entrega ' + esc(fmtFecha(p.entrega, 'corta')) + '</div></div>' +
        (p.estado === 'enviado' ? '<button class="btn btn-sm btn-primary" data-act="recibir" data-id="' + p.id + '">Recibir</button>' : '') + '</div>';
    }).join('') + '</div>';
    return h + '</div>';
  }

  /* ---------- Planilla ---------- */
  function csvCampo(v) { v = String(v == null ? '' : v); return /[;"\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function exportarCSV() {
    var rows = [['nombre', 'categoria', 'stock', 'minimo', 'unidad', 'ubicacion', 'proveedor', 'costoUnit']];
    itemsPermitidos().forEach(function (i) { rows.push([i.nombre, i.categoria, i.stock, i.minimo, i.unidad, i.ubicacion, provNombre(i.proveedorId), i.costoUnit]); });
    var csv = '\uFEFF' + rows.map(function (r) { return r.map(csvCampo).join(';'); }).join('\r\n');
    var blob = new Blob([csv], { type: 'text/csv;charset=utf-8' }), url = URL.createObjectURL(blob);
    var a = document.createElement('a'); a.href = url; a.download = 'inventario-peuma-' + hoy() + '.csv';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    toast('Planilla exportada (' + (rows.length - 1) + ' ítems) · ábrela en Excel o Google Sheets');
  }
  function catDesdeTexto(t) {
    var n = norm(t); if (!n) return null;
    var keys = Object.keys(CATS);
    for (var i = 0; i < keys.length; i++) if (norm(keys[i]) === n || norm(CATS[keys[i]].label) === n) return keys[i];
    if (/ropa|sabana|cama/.test(n)) return 'ropa_cama';
    if (/toalla/.test(n)) return 'toallas';
    if (/cristal|copa|vaso/.test(n)) return 'cristaleria';
    if (/cubiert/.test(n)) return 'cubiertos';
    if (/loza|plato/.test(n)) return 'loza';
    if (/bebid|vino|licor/.test(n)) return 'bebidas';
    if (/alim|comida|abarrot|carne|verdura/.test(n)) return 'alimentos';
    if (/lena|gas|carbon/.test(n)) return 'lena_gas';
    if (/mant|herram/.test(n)) return 'mantencion';
    if (/amenit/.test(n)) return 'amenities';
    if (/aseo|limpie/.test(n)) return 'aseo';
    return null;
  }
  function parseNum(s) { if (s == null || s === '') return NaN; s = String(s).trim(); if (/^\d+,\d+$/.test(s)) s = s.replace(',', '.'); return parseFloat(s); }
  function parsear(txt) {
    var lines = String(txt || '').split(/\r?\n/).filter(function (l) { return l.trim(); }), out = [], permit = catsPermitidas();
    lines.forEach(function (line, idx) {
      var sep = line.indexOf('\t') >= 0 ? '\t' : (line.indexOf(';') >= 0 ? ';' : ',');
      var c = line.split(sep).map(function (x) { return x.trim().replace(/^"|"$/g, ''); });
      if (idx === 0 && isNaN(parseNum(c[2]))) return; // encabezado
      var nombre = c[0], stock = parseNum(c[2]), min = parseNum(c[3]), unidad = c[4];
      var ex = inv().filter(function (i) { return norm(i.nombre) === norm(nombre); })[0] || null;
      var cat = catDesdeTexto(c[1]) || (ex && ex.categoria) || null;
      var r = { nombre: nombre, cat: cat, stock: stock, min: min, unidad: unidad, ex: ex };
      if (!nombre) r.tipo = 'error', r.msg = 'Falta el nombre';
      else if (isNaN(stock)) r.tipo = 'error', r.msg = 'Stock no es un número';
      else if (!cat) r.tipo = 'error', r.msg = 'Categoría no reconocida';
      else if (permit.indexOf(cat) < 0) r.tipo = 'error', r.msg = 'Sin permiso para esa categoría';
      else if (!ex) r.tipo = 'nuevo';
      else {
        var ch = [];
        if (ex.stock !== stock) ch.push('stock ' + nn(ex.stock) + ' → ' + nn(stock));
        if (!isNaN(min) && ex.minimo !== min) ch.push('mínimo ' + nn(ex.minimo) + ' → ' + nn(min));
        if (unidad && unidad !== ex.unidad) ch.push('unidad ' + ex.unidad + ' → ' + unidad);
        r.tipo = ch.length ? 'actualiza' : 'igual'; r.msg = ch.join(', ') || 'Sin cambios';
      }
      out.push(r);
    });
    return out;
  }
  function previewImport(txt) {
    var rows = parsear(txt);
    if (!rows.length) return '<div class="empty">Pega filas para ver la vista previa.</div>';
    var c = { nuevo: 0, actualiza: 0, igual: 0, error: 0 }; rows.forEach(function (r) { c[r.tipo]++; });
    var map = { nuevo: ['Nuevo', 'b-ok'], actualiza: ['Actualiza', 'b-info'], igual: ['Igual', 'b-muted'], error: ['Error', 'b-danger'] };
    return '<div class="row inv-impres"><span class="badge b-ok">' + c.nuevo + ' nuevos</span><span class="badge b-info">' + c.actualiza + ' actualizados</span><span class="badge b-muted">' + c.igual + ' sin cambios</span>' + (c.error ? '<span class="badge b-danger">' + c.error + ' con error</span>' : '') + '</div>' +
      '<div class="inv-prevscroll"><table class="table"><thead><tr><th>Ítem</th><th>Acción</th><th>Detalle</th></tr></thead><tbody>' + rows.map(function (r) {
        var m = map[r.tipo];
        return '<tr><td>' + esc(r.nombre || '—') + '</td><td><span class="badge ' + m[1] + '">' + m[0] + '</span></td><td class="muted">' + esc(r.tipo === 'nuevo' ? (CATS[r.cat] ? CATS[r.cat].label : '') + ' · stock ' + nn(r.stock) : r.msg) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }
  function aplicarImport(txt) {
    var rows = parsear(txt), n = 0, u = 0;
    rows.forEach(function (r) {
      if (r.tipo === 'nuevo') {
        DB.inventario.push({ id: uid('i'), nombre: r.nombre, categoria: r.cat, unidad: r.unidad || 'unid', stock: r.stock, minimo: isNaN(r.min) ? 0 : r.min, ubicacion: DEF_UBIC[r.cat], proveedorId: DEF_PROV[r.cat], costoUnit: 0 });
        n++;
      } else if (r.tipo === 'actualiza') {
        r.ex.stock = r.stock; if (!isNaN(r.min)) r.ex.minimo = r.min; if (r.unidad) r.ex.unidad = r.unidad; u++;
      }
    });
    cambio(); log('📊', 'Inventario importado desde planilla: ' + n + ' nuevos, ' + u + ' actualizados');
    return { n: n, u: u };
  }
  function modalImport(repintar) {
    var ej = 'nombre;categoria;stock;minimo;unidad\nPapas;alimentos;45;40;kg\nTrucha fresca;alimentos;14;8;kg\nCopa de vino;cristaleria;38;36;unid\nSalsa de ají;alimentos;6;3;frasco';
    modal({
      titulo: 'Importar desde planilla', ancho: 680,
      html: '<p class="muted">Copia las filas desde Excel o Google Sheets y pégalas aquí. Columnas: <b>nombre; categoría; stock; mínimo; unidad</b> (separadas por tabulación, “;” o “,”).</p>' +
        '<textarea id="inv-imp" class="inv-imp" rows="6" placeholder="Papas&#9;alimentos&#9;45&#9;40&#9;kg"></textarea>' +
        '<div class="row"><button type="button" class="btn btn-sm btn-ghost" id="inv-imp-ej">Cargar ejemplo</button></div><div id="inv-imp-prev">' + previewImport('') + '</div>' +
        '<div class="nota-demo">💡 En la versión real: sincronización continua con su Google Sheet (sin copiar y pegar).</div>',
      acciones: [{ label: 'Cancelar', clase: 'btn-ghost' }, { label: 'Aplicar cambios', clase: 'btn-primary', onClick: function () {
        var ta = document.getElementById('inv-imp'); var txt = ta ? ta.value : '';
        var rows = parsear(txt).filter(function (r) { return r.tipo === 'nuevo' || r.tipo === 'actualiza'; });
        if (!rows.length) { toast('No hay cambios que aplicar'); return false; }
        var r = aplicarImport(txt); repintar(); toast('Planilla importada: ' + r.n + ' nuevos, ' + r.u + ' actualizados ✔');
      } }]
    });
    (function esp(n) {
      var ta = document.getElementById('inv-imp');
      if (!ta) { if (n < 15) setTimeout(function () { esp(n + 1); }, 40); return; }
      var prev = document.getElementById('inv-imp-prev');
      ta.addEventListener('input', function () { prev.innerHTML = previewImport(ta.value); });
      document.getElementById('inv-imp-ej').addEventListener('click', function () { ta.value = ej; prev.innerHTML = previewImport(ej); });
    })(0);
  }

  /* ---------- Acciones ---------- */
  function setStock(id, v) {
    var i = itemPorId(id); if (!i) return;
    i.stock = Math.max(0, Math.round(v * 100) / 100);
    cambio();
  }
  function modalQuiebre(id, repintar) {
    var i = itemPorId(id); if (!i) return;
    modal({
      titulo: 'Registrar quiebre · ' + i.nombre, ancho: 380,
      html: '<div class="form-grid"><label>Cantidad quebrada<input type="number" id="inv-qb" min="1" value="1"></label><label>Motivo<select id="inv-qm"><option>Se cayó al lavar</option><option>Se cayó en servicio</option><option>Desgaste</option><option>Huésped</option></select></label></div>',
      acciones: [{ label: 'Cancelar', clase: 'btn-ghost' }, { label: 'Registrar', clase: 'btn-danger', onClick: function () {
        var q = parseInt(document.getElementById('inv-qb').value, 10) || 0;
        if (q < 1) { toast('Indica una cantidad'); return false; }
        q = Math.min(q, i.stock || 0); if (q < 1) { toast('No queda stock de este ítem'); return false; }
        i.stock -= q; i.quebrados = (i.quebrados || 0) + q; cambio();
        log('💥', q + ' ' + i.nombre + ' quebrado(s) · ' + document.getElementById('inv-qm').value);
        repintar(); toast('Quiebre registrado: ' + q + ' × ' + i.nombre);
      } }]
    });
  }
  function ciclo(id, m, repintar) {
    var i = itemPorId(id); if (!i) return;
    var el = document.getElementById('n_' + id), q = Math.max(1, parseInt(el && el.value, 10) || 1);
    i.enUso = i.enUso || 0; i.enLavado = i.enLavado || 0;
    if (m === 'uso') { q = Math.min(q, i.stock || 0); if (!q) return toast('No hay limpias disponibles'); i.stock -= q; i.enUso += q; log('🛏️', q + ' × ' + i.nombre + ' pasan a habitaciones'); }
    else if (m === 'lavar') { q = Math.min(q, i.enUso); if (!q) return toast('No hay ítems en uso para mandar a lavado'); i.enUso -= q; i.enLavado += q; log('🧺', q + ' × ' + i.nombre + ' enviados a lavandería'); if (typeof notificar === 'function') notificar({ para: 'lavanderia', texto: q + ' × ' + i.nombre + ' para lavar', ico: '🧺', vista: 'inventario' }); }
    else { q = Math.min(q, i.enLavado); if (!q) return toast('No hay nada en lavado'); i.enLavado -= q; i.stock += q; log('✅', q + ' × ' + i.nombre + ' volvieron de lavado'); }
    cambio(); repintar();
    toast(m === 'lavar' ? q + ' enviados a lavado 🧺' : m === 'uso' ? q + ' pasan a habitaciones' : q + ' vuelven limpios ✔');
  }
  function marcarEnviado(k, repintar) {
    if (!puedePedir() && !esAdm()) return toast('No tienes permiso para enviar pedidos');
    var cats = catsPermitidas(), borr = L(D().pedidoBorrador);
    var items = itemsPermitidos().filter(function (i) { return (i.proveedorId || 'sin') === k && (bajoMin(i) || borr.some(function (b) { return b.invId === i.id; })); });
    if (!items.length) return;
    var prov = provPorId(k);
    if (!Array.isArray(D().pedidos)) DB.pedidos = [];
    DB.pedidos.push({ id: uid('ped'), provId: k, fecha: hoy(), entrega: proximaEntrega(prov), estado: 'enviado', items: items.map(function (i) { return { invId: i.id, cant: cantSugerida(i) }; }) });
    if (Array.isArray(DB.pedidoBorrador)) DB.pedidoBorrador = DB.pedidoBorrador.filter(function (b) { return !items.some(function (i) { return i.id === b.invId; }); });
    items.forEach(function (i) { delete st.cant[i.id]; });
    cambio(); log('📦', 'Pedido enviado a ' + (prov ? prov.nombre : 'proveedor') + ' (' + items.length + ' ítems)');
    repintar(); toast('Pedido registrado como enviado a ' + (prov ? prov.nombre : 'proveedor') + '. (En la versión real se envía solo.)');
  }
  function recibirPedido(id, repintar) {
    var p = L(D().pedidos).filter(function (x) { return x.id === id; })[0]; if (!p || p.estado === 'recibido') return;
    L(p.items).forEach(function (x) { var i = itemPorId(x.invId); if (i) i.stock = Math.round(((i.stock || 0) + x.cant) * 100) / 100; });
    p.estado = 'recibido'; p.recibidoEl = hoy(); cambio();
    log('✅', 'Pedido recibido de ' + provNombre(p.provId) + ': stock actualizado');
    repintar(); toast('Pedido recibido: stock actualizado ✔');
  }

  /* ---------- Vista ---------- */
  function tituloVista() {
    if (esAdm()) return 'Inventario';
    var a = areasPerfil();
    if (a.length === 1) return a[0] === 'lavanderia' ? 'Ropa blanca' : a[0] === 'mantencion' ? 'Herramientas' : 'Inventario';
    return 'Inventario';
  }
  function modoVista() {
    if (esAdm()) return 'admin';
    var a = areasPerfil();
    if (a.indexOf('cocina') >= 0) return 'cocina';
    if (a.indexOf('mantencion') >= 0) return 'mantencion';
    if (a.indexOf('lavanderia') >= 0) return 'lavanderia';
    return 'admin';
  }
  function listaSimple(items, conAviso) {
    if (!items.length) return '<div class="empty">No hay ítems que coincidan.</div>';
    return '<div class="inv-lista">' + items.map(function (i) {
      var e = estado(i);
      return '<div class="inv-row inv-' + e.k + '"><div class="inv-row-n"><b>' + esc(i.nombre) + '</b><div class="muted">mín. ' + nn(i.minimo) + ' ' + esc(i.unidad) + (e.k !== 'ok' ? ' · <span class="inv-flag">' + e.txt + '</span>' : '') + '</div></div>' +
        (conAviso ? '<div class="inv-row-s"><b>' + nn(i.stock) + '</b> <small>' + esc(i.unidad) + '</small></div>' +
          (i.avisado === hoy() ? '<span class="badge b-ok">Avisado ✓</span>' : '<button class="btn btn-sm" data-act="avisar" data-id="' + i.id + '">Avisar que falta</button>') : stockCtl(i)) + '</div>';
    }).join('') + '</div>';
  }
  function avisarFalta(id, repintar) {
    var i = itemPorId(id); if (!i) return;
    i.avisado = hoy(); cambio();
    log('🔔', 'Mantención avisa que falta: ' + i.nombre);
    if (typeof notificar === 'function') notificar({ para: 'admin', texto: 'Falta ' + i.nombre + ' (quedan ' + nn(i.stock) + ' ' + i.unidad + ')', ico: '🔧', vista: 'inventario' });
    repintar(); toast('Aviso enviado ✔');
  }
  function cuerpo() {
    asegurarHerr();
    var modo = modoVista(), titulo = tituloVista(), h = '';
    if (modo === 'admin') {
      var tabs = tabsVisibles();
      if (!tabs.some(function (t) { return t.k === st.tab; })) st.tab = tabs[0] ? tabs[0].k : 'cocina';
      var cur = tabs.filter(function (t) { return t.k === st.tab; })[0] || TABS[0];
      h = '<div class="view-head"><div class="vh-txt"><h2>' + titulo + '</h2></div><div class="vh-actions"><button class="btn" data-act="export">⬇️ Exportar CSV</button><button class="btn" data-act="import">⬆️ Importar</button></div></div>' +
        kpis(itemsPermitidos()) + '<div class="tabs inv-tabs">' + tabs.map(function (t) { return '<button class="tab' + (t.k === st.tab ? ' active' : '') + '" data-act="tab" data-v="' + t.k + '">' + t.label + '</button>'; }).join('') + '</div>';
      h += cur.k === 'pedidos' ? vistaPedidos() : cur.k === 'ropa' ? vistaRopa() : vistaTabla(cur);
      return h;
    }
    h = '<div class="view-head"><div class="vh-txt"><h2>' + titulo + '</h2></div></div>';
    if (modo === 'cocina') {
      if (st.tab !== 'pedidos') st.tab = 'cocina';
      h += '<div class="tabs inv-tabs"><button class="tab' + (st.tab === 'cocina' ? ' active' : '') + '" data-act="tab" data-v="cocina">Alimentos</button><button class="tab' + (st.tab === 'pedidos' ? ' active' : '') + '" data-act="tab" data-v="pedidos">Pedidos</button></div>';
      h += st.tab === 'pedidos' ? vistaPedidos() : buscador() + listaSimple(filtrar(['alimentos', 'bebidas']), false);
    } else if (modo === 'mantencion') {
      h += buscador() + listaSimple(filtrar(['herramientas', 'mantencion']), true);
    } else {
      h += vistaRopa();
    }
    return h;
  }

  if (typeof registrarVista === 'function') registrarVista('inventario', {
    titulo: 'Inventario', ico: '📦', orden: 30, grupo: 'Operación',
    visible: function () { return catsPermitidas().length > 0; },
    render: function (params) {
      if (params && params.tab) st.tab = params.tab;
      return '<div class="inv-wrap">' + cuerpo() + '</div>';
    },
    bind: function (root) {
      var wrap = root.querySelector('.inv-wrap'); if (!wrap) return;
      function pintar() { wrap.innerHTML = cuerpo(); }
      function pintarFoco() {
        pintar();
        var q = wrap.querySelector('#inv-q');
        if (q && st.foco) { q.focus(); var n = q.value.length; try { q.setSelectionRange(n, n); } catch (e) { } }
      }
      wrap.addEventListener('click', function (e) {
        var el = e.target.closest('[data-act]'); if (!el) return;
        var a = el.getAttribute('data-act'), id = el.getAttribute('data-id');
        st.foco = false;
        if (a === 'tab') { st.tab = el.getAttribute('data-v'); pintar(); }
        else if (a === 'stk') { var i = itemPorId(id); if (i) { setStock(id, (i.stock || 0) + parseFloat(el.getAttribute('data-d'))); pintar(); } }
        else if (a === 'quiebre') modalQuiebre(id, pintar);
        else if (a === 'ciclo') ciclo(id, el.getAttribute('data-m'), pintar);
        else if (a === 'avisar') avisarFalta(id, pintar);
        else if (a === 'enviado') marcarEnviado(el.getAttribute('data-k'), pintar);
        else if (a === 'recibir') recibirPedido(id, pintar);
        else if (a === 'export') exportarCSV();
        else if (a === 'import') modalImport(pintar);
      });
      wrap.addEventListener('input', function (e) {
        if (e.target && e.target.id === 'inv-q') { st.q = e.target.value; st.foco = true; pintarFoco(); }
      });
      wrap.addEventListener('change', function (e) {
        var t = e.target; if (!t) return;
        if (t.classList.contains('inv-cant')) { st.cant[t.getAttribute('data-id')] = Math.max(0, parseFloat(t.value) || 0); pintar(); }
        else if (t.classList.contains('inv-num') && !t.classList.contains('inv-cant') && t.getAttribute('data-id') && !/^n_/.test(t.id)) { setStock(t.getAttribute('data-id'), parseFloat(t.value) || 0); pintar(); }
      });
    }
  });

  /* ---------- Widgets ---------- */
  function irInv(root, tab) {
    Array.prototype.forEach.call(root.querySelectorAll('[data-ir="inventario"]'), function (b) { b.addEventListener('click', function () { irA('inventario', tab ? { tab: tab } : undefined); }); });
  }
  if (typeof registrarWidget === 'function') registrarWidget('inventario_bajo', {
    orden: 30,
    visible: function (u) { if (!u || u.rol === 'huesped') return false; return catsPermitidas(u).length > 0; },
    render: function () {
      var bajos = itemsPermitidos().filter(bajoMin);
      var h = '<div class="card"><div class="card-head"><h3>📦 Se está acabando</h3></div>';
      if (!bajos.length) h += '<div class="muted">Todo en orden.</div>';
      else h += '<ul class="inv-w-ul">' + bajos.slice(0, 4).map(function (i) { return '<li><span>' + esc(i.nombre) + '</span><b>' + nn(i.stock) + ' / ' + nn(i.minimo) + ' ' + esc(i.unidad) + '</b></li>'; }).join('') + '</ul>' + (bajos.length > 4 ? '<div class="muted">y ' + (bajos.length - 4) + ' más</div>' : '');
      return h + '<div class="row inv-w-btn"><button class="btn btn-sm" data-ir="inventario">Ver inventario</button></div></div>';
    },
    bind: function (root) { irInv(root, modoVista() === 'cocina' ? 'pedidos' : null); }
  });

  if (typeof registrarWidget === 'function') registrarWidget('lav_hoy', {
    orden: 20,
    visible: function (u) { return !!u && u.rol !== 'huesped' && areasDe(u).some(function (a) { return a === 'lavanderia' || a === 'admin'; }); },
    render: function () {
      var f = hoy();
      var sal = L(D().reservas).filter(function (r) { return r.checkout === f && r.estado !== 'cancelada'; });
      var un = sal.map(function (r) { var u = typeof unidadPorId === 'function' ? unidadPorId(r.unidadId) : null; return u ? u.nombre : r.unidadId; }).filter(Boolean);
      var bajos = inv().filter(function (i) { return (i.categoria === 'ropa_cama' || i.categoria === 'toallas' || i.categoria === 'lavanderia') && bajoMin(i); });
      var peds = L(D().cachos).filter(function (c) { return c.area === 'lavanderia' && c.estado !== 'hecho'; });
      var h = '<div class="card"><div class="card-head"><h3>🧺 Hoy en lavandería</h3></div>' +
        '<div class="inv-w-l"><b>' + sal.length + '</b> salida' + (sal.length === 1 ? '' : 's') + (un.length ? ' → cambiar sábanas en: <b>' + esc(un.join(', ')) + '</b>' : '') + '</div>';
      if (bajos.length) h += '<div class="inv-w-l">Poco stock: ' + bajos.slice(0, 3).map(function (i) { return esc(i.nombre); }).join(', ') + (bajos.length > 3 ? '…' : '') + '</div>';
      if (peds.length) h += '<div class="inv-w-l">Pedidos pendientes: ' + peds.slice(0, 3).map(function (c) { return esc(c.titulo); }).join(' · ') + '</div>';
      return h + '<div class="row inv-w-btn"><button class="btn btn-sm" data-ir="inventario">Ver ropa blanca</button></div></div>';
    },
    bind: function (root) { irInv(root); }
  });
})();
