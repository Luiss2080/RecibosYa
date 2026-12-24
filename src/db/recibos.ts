/** Recibos y notas de venta: emitir, editar, anular y consultar (HU-01, HU-02, HU-03, HU-05). */
import type { SQLiteDatabase } from 'expo-sqlite';

import { horaActual, hoyISO } from '../lib/format';
import { calcularTotales, puedeEditar, puedeEmitir, siguienteNumero, validarAnulacion, type Item } from '../lib/recibo';

export type Recibo = {
  id: number;
  numero: number;
  tipo: string;
  cliente_id: number | null;
  cliente: string | null;
  documento: string | null;
  telefono: string | null;
  fecha: string;
  hora: string | null;
  concepto: string | null;
  total: number;
  descuento: number;
  medio: string;
  notas: string | null;
  emisor: string | null;
  vendedor_id: number | null;
  vendedor: string | null;
  token: string;
  anulado: number;
  anulado_en: string | null;
  motivo: string | null;
  anulado_por: string | null;
  fuera_cierre: number;
  creado_en: string | null;
  /** Hay un cierre del vendedor ese día (el recibo ya no se edita). */
  cerrado: number;
  items: number;
};

export type ItemGuardado = Item & { id: number; orden: number };

export const SELECT_RECIBO = `SELECT r.id, r.numero, r.tipo, r.cliente_id, k.nombre AS cliente, k.documento, k.telefono, r.fecha, r.hora,
  r.concepto, r.total, r.descuento, r.medio, r.notas, r.emisor, r.vendedor_id, v.nombre AS vendedor, r.token, r.anulado,
  r.anulado_en, r.motivo, r.anulado_por, r.fuera_cierre, r.creado_en,
  EXISTS (SELECT 1 FROM cierres c WHERE c.vendedor_id = r.vendedor_id AND c.fecha = r.fecha) AS cerrado,
  (SELECT COUNT(*) FROM items_recibo i WHERE i.recibo_id = r.id) AS items
  FROM recibos r LEFT JOIN clientes k ON k.id = r.cliente_id LEFT JOIN vendedores v ON v.id = r.vendedor_id`;

export function obtenerRecibo(db: SQLiteDatabase, id: number): Promise<Recibo | null> {
  return db.getFirstAsync<Recibo>(`${SELECT_RECIBO} WHERE r.id = ?`, id);
}

/** RP-02: busca solo por el token exacto; si no existe devuelve null y no se muestra nada. */
export function obtenerPorToken(db: SQLiteDatabase, token: string): Promise<Recibo | null> {
  if (!/^[a-z0-9]{16,64}$/.test(token)) return Promise.resolve(null);
  return db.getFirstAsync<Recibo>(`${SELECT_RECIBO} WHERE r.token = ?`, token);
}

export function listarItems(db: SQLiteDatabase, id: number): Promise<ItemGuardado[]> {
  return db.getAllAsync<ItemGuardado>('SELECT id, descripcion, cantidad, precio, unidad, producto_id, orden FROM items_recibo WHERE recibo_id = ? ORDER BY orden, id', id);
}

export type DatosRecibo = {
  tipo: string;
  clienteId: number | null;
  concepto: string;
  medio: string;
  descuento: number;
  notas: string | null;
  items: Item[];
};

async function escribirItems(db: SQLiteDatabase, id: number, items: Item[]) {
  await db.runAsync('DELETE FROM items_recibo WHERE recibo_id = ?', id);
  let orden = 0;
  for (const i of items) {
    await db.runAsync(
      'INSERT INTO items_recibo (recibo_id, descripcion, cantidad, precio, unidad, producto_id, orden) VALUES (?, ?, ?, ?, ?, ?, ?)',
      id, i.descripcion.trim(), i.cantidad, i.precio, i.unidad ?? null, i.producto_id ?? null, orden++,
    );
  }
}

/**
 * Emite el recibo en una sola transacción: valida el vendedor (RP-03), toma el número siguiente
 * (RP-01, la columna es UNIQUE), marca aparte si el día del vendedor ya se cerró (RP-04) y guarda
 * el total calculado desde los ítems (RB-05).
 */
export async function emitirRecibo(db: SQLiteDatabase, d: DatosRecibo, vendedorId: number | null, token: string, ahora = new Date()): Promise<number> {
  let id = 0;
  await db.withTransactionAsync(async () => {
    const v = vendedorId != null ? await db.getFirstAsync<{ nombre: string; activo: number }>('SELECT nombre, activo FROM vendedores WHERE id = ?', vendedorId) : null;
    const permiso = puedeEmitir(v);
    if (!permiso.ok) throw new Error(permiso.motivo);
    const fecha = hoyISO(ahora);
    const mayor = await db.getFirstAsync<{ n: number | null }>('SELECT MAX(numero) AS n FROM recibos');
    const cierre = await db.getFirstAsync<{ id: number }>('SELECT id FROM cierres WHERE vendedor_id = ? AND fecha = ?', vendedorId, fecha);
    const t = calcularTotales(d.items, d.descuento);
    const r = await db.runAsync(
      `INSERT INTO recibos (numero, tipo, cliente_id, fecha, hora, concepto, total, descuento, medio, notas, emisor, vendedor_id, token, fuera_cierre, creado_en, actualizado_en)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      siguienteNumero(mayor?.n), d.tipo, d.clienteId, fecha, horaActual(ahora), d.concepto.trim() || null, t.total, t.descuento, d.medio,
      d.notas, v!.nombre, vendedorId, token, cierre ? 1 : 0, ahora.toISOString(), ahora.toISOString(),
    );
    id = r.lastInsertRowId;
    await escribirItems(db, id, d.items);
  });
  return id;
}

/** Corrige un recibo vigente de un día sin cerrar; el número, la fecha y el vendedor no cambian. */
export async function editarRecibo(db: SQLiteDatabase, id: number, d: DatosRecibo): Promise<void> {
  await db.withTransactionAsync(async () => {
    const actual = await obtenerRecibo(db, id);
    if (!actual) throw new Error('El recibo ya no existe.');
    const bloqueo = puedeEditar({ anulado: actual.anulado, cerrado: !!actual.cerrado });
    if (bloqueo) throw new Error(bloqueo);
    const t = calcularTotales(d.items, d.descuento);
    await db.runAsync(
      'UPDATE recibos SET tipo = ?, cliente_id = ?, concepto = ?, total = ?, descuento = ?, medio = ?, notas = ?, actualizado_en = ? WHERE id = ?',
      d.tipo, d.clienteId, d.concepto.trim() || null, t.total, t.descuento, d.medio, d.notas, new Date().toISOString(), id,
    );
    await escribirItems(db, id, d.items);
  });
}

/** RP-05: anula con motivo, sin borrar; la condición `anulado = 0` impide anular dos veces. */
export async function anularRecibo(db: SQLiteDatabase, id: number, motivo: string, usuario: string | null): Promise<void> {
  await db.withTransactionAsync(async () => {
    const r = await db.getFirstAsync<{ anulado: number }>('SELECT anulado FROM recibos WHERE id = ?', id);
    const error = validarAnulacion(r, motivo);
    if (error) throw new Error(error);
    const x = await db.runAsync('UPDATE recibos SET anulado = 1, anulado_en = ?, motivo = ?, anulado_por = ?, actualizado_en = ? WHERE id = ? AND anulado = 0', new Date().toISOString(), motivo.trim(), usuario, new Date().toISOString(), id);
    if (x.changes === 0) throw new Error('Este recibo ya está anulado.');
  });
}

/** Datos para emitir uno igual (duplicar): mismos ítems, cliente y medio. */
export async function datosParaDuplicar(db: SQLiteDatabase, id: number): Promise<DatosRecibo | null> {
  const r = await obtenerRecibo(db, id);
  if (!r) return null;
  const items = await listarItems(db, id);
  return { tipo: r.tipo, clienteId: r.cliente_id, concepto: r.concepto ?? '', medio: r.medio, descuento: r.descuento, notas: r.notas, items: items.map(({ descripcion, cantidad, precio, unidad, producto_id }) => ({ descripcion, cantidad, precio, unidad, producto_id })) };
}

/** Todos los números emitidos (para comprobar que no hay huecos). */
export async function numerosEmitidos(db: SQLiteDatabase): Promise<number[]> {
  return (await db.getAllAsync<{ numero: number }>('SELECT numero FROM recibos ORDER BY numero')).map((f) => f.numero);
}

/** Busca por el código corto (12 caracteres del token, sin guiones); null si no hay exactamente uno. */
export async function obtenerPorCodigo(db: SQLiteDatabase, codigo: string): Promise<Recibo | null> {
  const c = codigo.replace(/[^a-z0-9]/gi, '').toLowerCase();
  if (c.length !== 12) return null;
  const filas = await db.getAllAsync<Recibo>(`${SELECT_RECIBO} WHERE substr(r.token, 1, 12) = ? LIMIT 2`, c);
  return filas.length === 1 ? filas[0] : null;
}
