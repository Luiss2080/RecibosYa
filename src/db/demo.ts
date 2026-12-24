import type { SQLiteDatabase } from 'expo-sqlite';

import { calcularEsperado } from '../lib/cierre';
import { CLIENTES_DEMO, PRODUCTOS_SUGERIDOS, recibosDemo, TIENDAS_DEMO, VENDEDORES_DEMO } from '../lib/demo';
import { sumarDias } from '../lib/fechas';
import { hoyISO } from '../lib/format';
import { generarSal } from '../lib/hash';
import { calcularTotales } from '../lib/recibo';
import { hashPin } from '../lib/vendedor';
import { guardarAjuste } from './ajustes';
import { guardarNegocio } from './negocio';

const hora = (i: number) => `${String(8 + (i % 11)).padStart(2, '0')}:${String((i * 17) % 60).padStart(2, '0')}`;

/**
 * Siembra el negocio de demostración: datos del negocio, 26 productos, 8 clientes, 4 vendedores (uno
 * desactivado), unos 100 recibos de los últimos 40 días (recibos y notas, algunos anulados), los
 * cierres de los días pasados (con diferencias) y un recibo emitido después del cierre de ayer.
 */
export async function sembrarDemo(db: SQLiteDatabase, hoy: string = hoyISO()): Promise<void> {
  const ya = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM recibos');
  if ((ya?.n ?? 0) > 0) return;

  await db.withTransactionAsync(async () => {
    await guardarNegocio(db, {
      nombre: TIENDAS_DEMO.demo,
      nit: '4012345019',
      telefono: '+591 712 34500',
      direccion: 'Calle Warnes 145, Santa Cruz',
      logo: null,
      prefijo: 'BR',
      pie: 'Gracias por tu compra. Cambios dentro de los 7 días con este recibo.',
    });
    const productos: number[] = [];
    for (const p of PRODUCTOS_SUGERIDOS) {
      productos.push((await db.runAsync('INSERT INTO productos (nombre, precio, unidad, categoria, favorito) VALUES (?, ?, ?, ?, ?)', p.nombre, p.precio, p.unidad, p.categoria, p.favorito ? 1 : 0)).lastInsertRowId);
    }
    const clientes: number[] = [];
    for (const c of CLIENTES_DEMO) {
      clientes.push((await db.runAsync('INSERT INTO clientes (nombre, documento, telefono, direccion, nota, favorito, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?)', c.nombre, c.documento, c.telefono, c.direccion, c.nota ?? null, c.favorito ? 1 : 0, sumarDias(hoy, -60))).lastInsertRowId);
    }
    const vendedores: number[] = [];
    for (const v of VENDEDORES_DEMO) {
      const sal = generarSal();
      vendedores.push((await db.runAsync('INSERT INTO vendedores (nombre, pin, sal, activo, telefono, creado_en) VALUES (?, ?, ?, ?, ?, ?)', v.nombre, hashPin(v.pin, sal), sal, v.activo ? 1 : 0, v.telefono, `${sumarDias(hoy, -60)}T09:00:00.000Z`)).lastInsertRowId);
    }

    const lista = recibosDemo();
    for (const [i, d] of lista.entries()) {
      const fecha = sumarDias(hoy, -d.hace);
      const items = d.items.map(([k, cantidad]) => ({ descripcion: PRODUCTOS_SUGERIDOS[k].nombre, cantidad, precio: PRODUCTOS_SUGERIDOS[k].precio, unidad: PRODUCTOS_SUGERIDOS[k].unidad, producto_id: productos[k] }));
      const t = calcularTotales(items, d.descuento ?? 0);
      const creado = `${fecha}T${hora(i)}:00.000Z`;
      const vendedor = VENDEDORES_DEMO[d.vendedor];
      const r = await db.runAsync(
        `INSERT INTO recibos (numero, tipo, cliente_id, fecha, hora, concepto, total, descuento, medio, emisor, vendedor_id, token, anulado, anulado_en, motivo, anulado_por, creado_en, actualizado_en)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        i + 1, d.tipo ?? 'recibo', d.cliente != null ? clientes[d.cliente] : null, fecha, hora(i), d.concepto ?? null, t.total, t.descuento, d.medio, vendedor.nombre, vendedores[d.vendedor],
        `demo${String(i + 1).padStart(5, '0')}k${(i * 7919 + 104729).toString(36)}x${(i * 31).toString(36)}`,
        d.anular ? 1 : 0, d.anular ? creado : null, d.anular ?? null, d.anular ? 'Carmen Rojas' : null, creado, creado,
      );
      for (const [orden, it] of items.entries()) {
        await db.runAsync('INSERT INTO items_recibo (recibo_id, descripcion, cantidad, precio, unidad, producto_id, orden) VALUES (?, ?, ?, ?, ?, ?, ?)', r.lastInsertRowId, it.descripcion, it.cantidad, it.precio, it.unidad, it.producto_id, orden);
      }
    }

    // Cierres de los días pasados (no de hoy): diferencias chicas en algunos.
    const dias = await db.getAllAsync<{ vendedor_id: number; fecha: string }>('SELECT DISTINCT vendedor_id, fecha FROM recibos WHERE fecha < ? ORDER BY fecha', hoy);
    for (const [k, d] of dias.entries()) {
      const recibos = await db.getAllAsync<{ total: number; anulado: number; fuera_cierre: number; creado_en: string | null }>('SELECT total, anulado, fuera_cierre, creado_en FROM recibos WHERE vendedor_id = ? AND fecha = ?', d.vendedor_id, d.fecha);
      const c = calcularEsperado(recibos);
      const ajuste = k % 7 === 3 ? -10 : k % 11 === 5 ? 5 : 0;
      await db.runAsync(
        'INSERT INTO cierres (vendedor_id, fecha, esperado, entregado, cantidad, nota, cerrado_en, cerrado_por) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        d.vendedor_id, d.fecha, c.esperado, Math.max(0, c.esperado + ajuste), c.cantidad, ajuste < 0 ? 'Faltó cambio en la caja' : null, `${d.fecha}T23:00:00.000Z`, 'Carmen Rojas',
      );
    }

    // RP-04: un recibo de ayer emitido después del cierre de José.
    const ayer = sumarDias(hoy, -1);
    const n = ((await db.getFirstAsync<{ n: number }>('SELECT MAX(numero) AS n FROM recibos'))?.n ?? 0) + 1;
    const tarde = calcularTotales([{ cantidad: 2, precio: 12 }]);
    const x = await db.runAsync(
      `INSERT INTO recibos (numero, tipo, cliente_id, fecha, hora, total, descuento, medio, emisor, vendedor_id, token, fuera_cierre, creado_en, actualizado_en)
       VALUES (?, 'recibo', ?, ?, '23:20', ?, 0, 'efectivo', ?, ?, ?, 1, ?, ?)`,
      n, clientes[1], ayer, tarde.total, VENDEDORES_DEMO[1].nombre, vendedores[1], `demofuera${n}k2x9m4p7r8t3w6`, `${ayer}T23:20:00.000Z`, `${ayer}T23:20:00.000Z`,
    );
    await db.runAsync('INSERT INTO items_recibo (recibo_id, descripcion, cantidad, precio, unidad, producto_id, orden) VALUES (?, ?, 2, 12, ?, ?, 0)', x.lastInsertRowId, PRODUCTOS_SUGERIDOS[12].nombre, 'unidad', productos[12]);
    if (!(await db.getFirstAsync('SELECT id FROM cierres WHERE vendedor_id = ? AND fecha = ?', vendedores[1], ayer))) {
      await db.runAsync("INSERT INTO cierres (vendedor_id, fecha, esperado, entregado, cantidad, cerrado_en, cerrado_por) VALUES (?, ?, 0, 0, 0, ?, 'Carmen Rojas')", vendedores[1], ayer, `${ayer}T23:00:00.000Z`);
    }

    await guardarAjuste(db, 'vendedor_activo', String(vendedores[0]));
  });
}
