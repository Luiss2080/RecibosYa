/** Clientes del negocio: lista con lo comprado, alta, edición, favoritos y borrado. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { hoyISO } from '../lib/format';

export type Cliente = {
  id: number;
  nombre: string;
  documento: string | null;
  telefono: string | null;
  direccion: string | null;
  nota: string | null;
  favorito: number;
  creado_en: string | null;
};

export type ClienteResumen = Cliente & { recibos: number; comprado: number; ultima: string | null };

const COLUMNAS = 'k.id, k.nombre, k.documento, k.telefono, k.direccion, k.nota, k.favorito, k.creado_en';

const SELECT_RESUMEN = `SELECT ${COLUMNAS},
  COALESCE(SUM(CASE WHEN r.anulado = 0 THEN 1 ELSE 0 END), 0) AS recibos,
  COALESCE(SUM(CASE WHEN r.anulado = 0 THEN r.total ELSE 0 END), 0) AS comprado,
  MAX(r.fecha) AS ultima
  FROM clientes k LEFT JOIN recibos r ON r.cliente_id = k.id`;

/** Clientes con su resumen; filtra por texto (nombre, NIT/CI o teléfono) y solo favoritos si se pide. */
export function listarClientes(db: SQLiteDatabase, f: { texto?: string; favoritos?: boolean; limite?: number; desde?: number } = {}): Promise<ClienteResumen[]> {
  const t = (f.texto ?? '').trim().toLowerCase();
  return db.getAllAsync<ClienteResumen>(
    `${SELECT_RESUMEN} WHERE (? = '' OR lower(k.nombre) LIKE ? OR k.telefono LIKE ? OR k.documento LIKE ?) AND (? = 0 OR k.favorito = 1)
     GROUP BY k.id ORDER BY k.favorito DESC, k.nombre COLLATE NOCASE LIMIT ? OFFSET ?`,
    t, `%${t}%`, `%${t}%`, `%${t}%`, f.favoritos ? 1 : 0, f.limite ?? 1000, f.desde ?? 0,
  );
}

export function resumenCliente(db: SQLiteDatabase, id: number): Promise<ClienteResumen | null> {
  return db.getFirstAsync<ClienteResumen>(`${SELECT_RESUMEN} WHERE k.id = ? GROUP BY k.id`, id);
}

export function obtenerCliente(db: SQLiteDatabase, id: number): Promise<Cliente | null> {
  return db.getFirstAsync<Cliente>(`SELECT ${COLUMNAS} FROM clientes k WHERE k.id = ?`, id);
}

export async function contarClientes(db: SQLiteDatabase): Promise<number> {
  return (await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM clientes'))?.n ?? 0;
}

export type DatosCliente = { nombre: string; documento: string | null; telefono: string | null; direccion: string | null; nota: string | null };

/** Otro cliente con el mismo nombre (para avisar de repetidos). */
export function clienteConNombre(db: SQLiteDatabase, nombre: string, excluir?: number): Promise<Cliente | null> {
  return db.getFirstAsync<Cliente>(`SELECT ${COLUMNAS} FROM clientes k WHERE k.nombre = ? COLLATE NOCASE AND k.id != ?`, nombre.trim(), excluir ?? -1);
}

export async function guardarCliente(db: SQLiteDatabase, d: DatosCliente, id?: number): Promise<number> {
  const valores = [d.nombre.trim(), d.documento?.trim() || null, d.telefono?.trim() || null, d.direccion?.trim() || null, d.nota?.trim() || null] as const;
  if (id != null) {
    await db.runAsync('UPDATE clientes SET nombre = ?, documento = ?, telefono = ?, direccion = ?, nota = ? WHERE id = ?', ...valores, id);
    return id;
  }
  const r = await db.runAsync('INSERT INTO clientes (nombre, documento, telefono, direccion, nota, creado_en) VALUES (?, ?, ?, ?, ?, ?)', ...valores, hoyISO());
  return r.lastInsertRowId;
}

export async function cambiarFavorito(db: SQLiteDatabase, id: number, favorito: boolean): Promise<void> {
  await db.runAsync('UPDATE clientes SET favorito = ? WHERE id = ?', favorito ? 1 : 0, id);
}

/**
 * Borra el cliente. Sus recibos NO se borran (RP-01: la numeración no deja huecos):
 * quedan como «Consumidor final» con su número y total.
 */
export async function borrarCliente(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM clientes WHERE id = ?', id);
}

/**
 * Privacidad: borra los datos de las personas (clientes, avisos leídos y reclamos). Los recibos
 * se conservan sin cliente para no romper la numeración ni los cierres.
 */
export async function vaciarDatos(db: SQLiteDatabase): Promise<void> {
  await db.withTransactionAsync(async () => {
    for (const tabla of ['clientes', 'avisos_leidos', 'reclamos']) await db.runAsync(`DELETE FROM ${tabla}`);
  });
}
