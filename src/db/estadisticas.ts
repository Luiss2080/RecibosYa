/** Consultas del Resumen del día y del mes: ventas por día y por mes, medios, vendedores y productos. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { inicioMes, sumarDias, sumarMeses } from '../lib/fechas';

export type Punto = { fecha: string; total: number; cantidad: number };
export type Ranking = { clave: string; texto: string; valor: number; cantidad: number; id?: number };

/** Lo vendido cada día de `desde` a `hasta` (con ceros en los días sin ventas). */
export async function serieDias(db: SQLiteDatabase, desde: string, hasta: string): Promise<Punto[]> {
  const filas = await db.getAllAsync<Punto>('SELECT fecha, SUM(total) AS total, COUNT(*) AS cantidad FROM recibos WHERE anulado = 0 AND fecha BETWEEN ? AND ? GROUP BY fecha', desde, hasta);
  const puntos: Punto[] = [];
  for (let f = desde; f <= hasta; f = sumarDias(f, 1)) puntos.push(filas.find((x) => x.fecha === f) ?? { fecha: f, total: 0, cantidad: 0 });
  return puntos;
}

/** Lo vendido en cada uno de los últimos `meses` meses. */
export async function serieMeses(db: SQLiteDatabase, hoy: string, meses: number): Promise<Punto[]> {
  const desde = sumarMeses(inicioMes(hoy), -(meses - 1));
  const filas = await db.getAllAsync<{ mes: string; total: number; cantidad: number }>('SELECT substr(fecha, 1, 7) AS mes, SUM(total) AS total, COUNT(*) AS cantidad FROM recibos WHERE anulado = 0 AND fecha >= ? GROUP BY mes', desde);
  return Array.from({ length: meses }, (_, i) => {
    const mes = sumarMeses(desde, i);
    const f = filas.find((x) => x.mes === mes.slice(0, 7));
    return { fecha: mes, total: f?.total ?? 0, cantidad: f?.cantidad ?? 0 };
  });
}

type Rango = { desde: string; hasta: string };

export function porMedio(db: SQLiteDatabase, r: Rango): Promise<Ranking[]> {
  return db.getAllAsync<Ranking>('SELECT medio AS clave, medio AS texto, SUM(total) AS valor, COUNT(*) AS cantidad FROM recibos WHERE anulado = 0 AND fecha BETWEEN ? AND ? GROUP BY medio ORDER BY valor DESC', r.desde, r.hasta);
}

export function porVendedor(db: SQLiteDatabase, r: Rango): Promise<Ranking[]> {
  return db.getAllAsync<Ranking>(
    `SELECT CAST(COALESCE(r.vendedor_id, 0) AS TEXT) AS clave, COALESCE(v.nombre, r.emisor, 'Sin vendedor') AS texto, r.vendedor_id AS id, SUM(r.total) AS valor, COUNT(*) AS cantidad
     FROM recibos r LEFT JOIN vendedores v ON v.id = r.vendedor_id WHERE r.anulado = 0 AND r.fecha BETWEEN ? AND ? GROUP BY clave ORDER BY valor DESC`,
    r.desde, r.hasta,
  );
}

/** Los productos más vendidos por monto (desde los ítems de recibos vigentes). */
export function topProductos(db: SQLiteDatabase, r: Rango, limite = 5): Promise<Ranking[]> {
  return db.getAllAsync<Ranking>(
    `SELECT lower(i.descripcion) AS clave, MIN(i.descripcion) AS texto, i.producto_id AS id, SUM(ROUND(i.cantidad * i.precio, 2)) AS valor, SUM(i.cantidad) AS cantidad
     FROM items_recibo i JOIN recibos x ON x.id = i.recibo_id WHERE x.anulado = 0 AND x.fecha BETWEEN ? AND ? GROUP BY clave ORDER BY valor DESC LIMIT ?`,
    r.desde, r.hasta, limite,
  );
}

/** Los clientes que más compraron (sin contar «Consumidor final» sin cliente). */
export function topClientes(db: SQLiteDatabase, r: Rango, limite = 5): Promise<Ranking[]> {
  return db.getAllAsync<Ranking>(
    `SELECT CAST(k.id AS TEXT) AS clave, k.nombre AS texto, k.id AS id, SUM(x.total) AS valor, COUNT(*) AS cantidad
     FROM recibos x JOIN clientes k ON k.id = x.cliente_id WHERE x.anulado = 0 AND x.fecha BETWEEN ? AND ? GROUP BY k.id ORDER BY valor DESC LIMIT ?`,
    r.desde, r.hasta, limite,
  );
}

export type Totales = { vendido: number; recibos: number; notas: number; anulados: number; montoAnulado: number; descuentos: number };

export async function totalesRango(db: SQLiteDatabase, r: Rango): Promise<Totales> {
  const f = await db.getFirstAsync<Totales>(
    `SELECT COALESCE(SUM(CASE WHEN anulado = 0 THEN total END), 0) AS vendido,
      COALESCE(SUM(CASE WHEN anulado = 0 AND tipo = 'recibo' THEN 1 ELSE 0 END), 0) AS recibos,
      COALESCE(SUM(CASE WHEN anulado = 0 AND tipo = 'nota' THEN 1 ELSE 0 END), 0) AS notas,
      COALESCE(SUM(CASE WHEN anulado = 1 THEN 1 ELSE 0 END), 0) AS anulados,
      COALESCE(SUM(CASE WHEN anulado = 1 THEN total END), 0) AS montoAnulado,
      COALESCE(SUM(CASE WHEN anulado = 0 THEN descuento END), 0) AS descuentos
     FROM recibos WHERE fecha BETWEEN ? AND ?`,
    r.desde, r.hasta,
  );
  return f ?? { vendido: 0, recibos: 0, notas: 0, anulados: 0, montoAnulado: 0, descuentos: 0 };
}

/** Ventas por hora del día (para ver las horas de más movimiento). */
export function porHora(db: SQLiteDatabase, r: Rango): Promise<{ hora: number; total: number }[]> {
  return db.getAllAsync('SELECT CAST(substr(hora, 1, 2) AS INTEGER) AS hora, SUM(total) AS total FROM recibos WHERE anulado = 0 AND hora IS NOT NULL AND fecha BETWEEN ? AND ? GROUP BY hora ORDER BY hora', r.desde, r.hasta);
}
