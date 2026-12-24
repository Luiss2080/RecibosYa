/** Cierre diario por vendedor (HU-04, RP-04). */
import type { SQLiteDatabase } from 'expo-sqlite';

import { calcularEsperado, diferencia } from '../lib/cierre';
import { SELECT_RECIBO, type Recibo } from './recibos';

export type Cierre = { id: number; vendedor_id: number; vendedor: string; fecha: string; esperado: number; entregado: number; cantidad: number; nota: string | null; cerrado_en: string; cerrado_por: string | null; fuera: number; montoFuera: number };

const SELECT = `SELECT c.id, c.vendedor_id, v.nombre AS vendedor, c.fecha, c.esperado, c.entregado, c.cantidad, c.nota, c.cerrado_en, c.cerrado_por,
  (SELECT COUNT(*) FROM recibos r WHERE r.vendedor_id = c.vendedor_id AND r.fecha = c.fecha AND r.fuera_cierre = 1 AND r.anulado = 0) AS fuera,
  COALESCE((SELECT SUM(r.total) FROM recibos r WHERE r.vendedor_id = c.vendedor_id AND r.fecha = c.fecha AND r.fuera_cierre = 1 AND r.anulado = 0), 0) AS montoFuera
  FROM cierres c JOIN vendedores v ON v.id = c.vendedor_id`;

export function obtenerCierre(db: SQLiteDatabase, vendedorId: number, fecha: string): Promise<Cierre | null> {
  return db.getFirstAsync<Cierre>(`${SELECT} WHERE c.vendedor_id = ? AND c.fecha = ?`, vendedorId, fecha);
}

export function listarCierres(db: SQLiteDatabase, f: { vendedorId?: number | null; limite?: number } = {}): Promise<Cierre[]> {
  return db.getAllAsync<Cierre>(`${SELECT} WHERE (? IS NULL OR c.vendedor_id = ?) ORDER BY c.fecha DESC, v.nombre LIMIT ?`, f.vendedorId ?? null, f.vendedorId ?? null, f.limite ?? 200);
}

/** Recibos del vendedor en el día, del más nuevo al más viejo. */
export function recibosDelDia(db: SQLiteDatabase, vendedorId: number, fecha: string): Promise<Recibo[]> {
  return db.getAllAsync<Recibo>(`${SELECT_RECIBO} WHERE r.vendedor_id = ? AND r.fecha = ? ORDER BY r.numero DESC`, vendedorId, fecha);
}

/**
 * Guarda el cierre: el esperado se calcula en la transacción con los recibos vigentes del día
 * (no se escribe a mano). Un vendedor tiene un solo cierre por día (índice único).
 */
export async function cerrarDia(db: SQLiteDatabase, d: { vendedorId: number; fecha: string; entregado: number; nota: string | null; usuario: string | null }): Promise<number> {
  let id = 0;
  await db.withTransactionAsync(async () => {
    const ya = await db.getFirstAsync<{ id: number }>('SELECT id FROM cierres WHERE vendedor_id = ? AND fecha = ?', d.vendedorId, d.fecha);
    if (ya) throw new Error('Este día ya está cerrado para este vendedor.');
    const recibos = await db.getAllAsync<{ total: number; anulado: number; fuera_cierre: number; creado_en: string | null }>('SELECT total, anulado, fuera_cierre, creado_en FROM recibos WHERE vendedor_id = ? AND fecha = ?', d.vendedorId, d.fecha);
    const c = calcularEsperado(recibos);
    const r = await db.runAsync(
      'INSERT INTO cierres (vendedor_id, fecha, esperado, entregado, cantidad, nota, cerrado_en, cerrado_por) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      d.vendedorId, d.fecha, c.esperado, d.entregado, c.cantidad, d.nota?.trim() || null, new Date().toISOString(), d.usuario,
    );
    id = r.lastInsertRowId;
  });
  return id;
}

/** Diferencia total de los cierres de un mes (para el resumen). */
export async function resumenCierresMes(db: SQLiteDatabase, mes: string): Promise<{ cierres: number; diferencia: number }> {
  const f = await db.getFirstAsync<{ n: number; e: number | null; g: number | null }>('SELECT COUNT(*) AS n, SUM(esperado) AS e, SUM(entregado) AS g FROM cierres WHERE fecha LIKE ?', `${mes}%`);
  return { cierres: f?.n ?? 0, diferencia: diferencia(f?.e ?? 0, f?.g ?? 0) };
}

/** Vendedores activos con recibos en el día y sin cierre (para los avisos). */
export function pendientesDeCierre(db: SQLiteDatabase, fecha: string): Promise<{ id: number; nombre: string; recibos: number; total: number }[]> {
  return db.getAllAsync(
    `SELECT v.id, v.nombre, COUNT(r.id) AS recibos, COALESCE(SUM(r.total), 0) AS total FROM vendedores v JOIN recibos r ON r.vendedor_id = v.id AND r.fecha = ? AND r.anulado = 0
     WHERE NOT EXISTS (SELECT 1 FROM cierres c WHERE c.vendedor_id = v.id AND c.fecha = ?) GROUP BY v.id ORDER BY v.nombre`,
    fecha, fecha,
  );
}
