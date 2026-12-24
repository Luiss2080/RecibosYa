/** Historial de recibos con filtros, búsqueda y paginación, y los números del Inicio. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { hoyISO } from '../lib/format';
import { SELECT_RECIBO, type Recibo } from './recibos';

export type Filtro = 'todos' | 'recibo' | 'nota' | 'vigentes' | 'anulados' | 'fuera_cierre' | 'hoy';
export type Orden = 'recientes' | 'antiguos' | 'monto';

export const FILTROS: { valor: Filtro; texto: string }[] = [
  { valor: 'todos', texto: 'Todos' },
  { valor: 'hoy', texto: 'Hoy' },
  { valor: 'recibo', texto: 'Recibos' },
  { valor: 'nota', texto: 'Notas de venta' },
  { valor: 'vigentes', texto: 'Vigentes' },
  { valor: 'anulados', texto: 'Anulados' },
  { valor: 'fuera_cierre', texto: 'Después del cierre' },
];

function condicion(filtro: Filtro): string {
  switch (filtro) {
    case 'recibo':
      return "tipo = 'recibo'";
    case 'nota':
      return "tipo = 'nota'";
    case 'vigentes':
      return 'anulado = 0';
    case 'anulados':
      return 'anulado = 1';
    case 'fuera_cierre':
      return 'fuera_cierre = 1 AND anulado = 0';
    case 'hoy':
      return 'fecha = ?';
    default:
      return '1 = 1';
  }
}

export type Busqueda = { filtro: Filtro; texto: string; orden: Orden; clienteId?: number; vendedorId?: number; limite: number; desde?: number };

function donde(b: Omit<Busqueda, 'limite' | 'orden'>, hoy: string): { sql: string; args: (string | number | null)[] } {
  const texto = b.texto.trim().toLowerCase();
  const numero = Number(texto.replace(/[^0-9]/g, '')) || -1;
  return {
    sql: `${condicion(b.filtro)} AND (? = '' OR lower(COALESCE(cliente, '')) LIKE ? OR lower(COALESCE(concepto, '')) LIKE ? OR numero = ? OR documento LIKE ?)
      AND (? IS NULL OR cliente_id = ?) AND (? IS NULL OR vendedor_id = ?)`,
    args: [...(b.filtro === 'hoy' ? [hoy] : []), texto, `%${texto}%`, `%${texto}%`, numero, `%${texto}%`, b.clienteId ?? null, b.clienteId ?? null, b.vendedorId ?? null, b.vendedorId ?? null],
  };
}

/** Lista con filtro, búsqueda (cliente, concepto, NIT o número) y orden; pagina en SQL. */
export function buscarRecibos(db: SQLiteDatabase, b: Busqueda, hoy = hoyISO()): Promise<Recibo[]> {
  const orden = b.orden === 'monto' ? 'total DESC, numero DESC' : b.orden === 'antiguos' ? 'numero ASC' : 'numero DESC';
  const w = donde(b, hoy);
  return db.getAllAsync<Recibo>(`SELECT * FROM (${SELECT_RECIBO}) WHERE ${w.sql} ORDER BY ${orden} LIMIT ? OFFSET ?`, ...w.args, b.limite, b.desde ?? 0);
}

/** Cuántos hay y la suma de los vigentes (para «Ver más» y el resumen de la lista). */
export async function contarRecibos(db: SQLiteDatabase, b: Omit<Busqueda, 'limite' | 'orden'>, hoy = hoyISO()): Promise<{ cantidad: number; total: number }> {
  const w = donde(b, hoy);
  const f = await db.getFirstAsync<{ cantidad: number; total: number | null }>(`SELECT COUNT(*) AS cantidad, SUM(CASE WHEN anulado = 0 THEN total ELSE 0 END) AS total FROM (${SELECT_RECIBO}) WHERE ${w.sql}`, ...w.args);
  return { cantidad: f?.cantidad ?? 0, total: f?.total ?? 0 };
}

export const PAGINA = 40;

/** Cuántos recibos hay en cada filtro (para los chips). */
export async function contarPorFiltro(db: SQLiteDatabase, hoy = hoyISO()): Promise<Record<Filtro, number>> {
  const partes = FILTROS.map((f) => `SUM(CASE WHEN ${condicion(f.valor)} THEN 1 ELSE 0 END) AS ${f.valor}`).join(', ');
  const fila = await db.getFirstAsync<Record<Filtro, number | null>>(`SELECT ${partes} FROM recibos`, hoy);
  return Object.fromEntries(FILTROS.map((f) => [f.valor, fila?.[f.valor] ?? 0])) as Record<Filtro, number>;
}

export type ResumenInicio = { vendidoHoy: number; recibosHoy: number; anuladosHoy: number; vendidoMes: number; recibosMes: number; ticketPromedio: number; fueraCierre: number };

/** Números del Inicio: lo vendido hoy y en el mes con recibos vigentes (los anulados no suman). */
export async function resumenInicio(db: SQLiteDatabase, hoy = hoyISO()): Promise<ResumenInicio> {
  const mes = hoy.slice(0, 7);
  const f = await db.getFirstAsync<Omit<ResumenInicio, 'ticketPromedio'>>(
    `SELECT
      COALESCE(SUM(CASE WHEN fecha = ? AND anulado = 0 THEN total END), 0) AS vendidoHoy,
      COALESCE(SUM(CASE WHEN fecha = ? AND anulado = 0 THEN 1 ELSE 0 END), 0) AS recibosHoy,
      COALESCE(SUM(CASE WHEN fecha = ? AND anulado = 1 THEN 1 ELSE 0 END), 0) AS anuladosHoy,
      COALESCE(SUM(CASE WHEN fecha LIKE ? AND anulado = 0 THEN total END), 0) AS vendidoMes,
      COALESCE(SUM(CASE WHEN fecha LIKE ? AND anulado = 0 THEN 1 ELSE 0 END), 0) AS recibosMes,
      COALESCE(SUM(CASE WHEN fecha = ? AND fuera_cierre = 1 AND anulado = 0 THEN 1 ELSE 0 END), 0) AS fueraCierre
     FROM recibos`,
    hoy, hoy, hoy, `${mes}%`, `${mes}%`, hoy,
  );
  const r = f ?? { vendidoHoy: 0, recibosHoy: 0, anuladosHoy: 0, vendidoMes: 0, recibosMes: 0, fueraCierre: 0 };
  return { ...r, ticketPromedio: r.recibosMes ? r.vendidoMes / r.recibosMes : 0 };
}

export function ultimosRecibos(db: SQLiteDatabase, limite = 5): Promise<Recibo[]> {
  return db.getAllAsync<Recibo>(`${SELECT_RECIBO} ORDER BY r.numero DESC LIMIT ?`, limite);
}

/** Filas para el CSV (todas las del filtro, sin paginar). */
export function recibosParaCsv(db: SQLiteDatabase, b: Omit<Busqueda, 'limite' | 'orden'>, hoy = hoyISO()): Promise<Recibo[]> {
  const w = donde(b, hoy);
  return db.getAllAsync<Recibo>(`SELECT * FROM (${SELECT_RECIBO}) WHERE ${w.sql} ORDER BY numero ASC`, ...w.args);
}
