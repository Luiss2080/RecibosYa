/** Vendedores con PIN y el vendedor activo del teléfono (HU-03, RP-03). */
import type { SQLiteDatabase } from 'expo-sqlite';

import { generarSal } from '../lib/hash';
import { hashPin, pinCorrecto } from '../lib/vendedor';
import { borrarAjuste, guardarAjuste, leerAjuste } from './ajustes';

export type Vendedor = { id: number; nombre: string; activo: number; telefono: string | null; creado_en: string; recibosHoy: number; vendidoHoy: number };

const SELECT = `SELECT v.id, v.nombre, v.activo, v.telefono, v.creado_en,
  (SELECT COUNT(*) FROM recibos r WHERE r.vendedor_id = v.id AND r.fecha = ? AND r.anulado = 0) AS recibosHoy,
  COALESCE((SELECT SUM(r.total) FROM recibos r WHERE r.vendedor_id = v.id AND r.fecha = ? AND r.anulado = 0), 0) AS vendidoHoy
  FROM vendedores v`;

export function listarVendedores(db: SQLiteDatabase, hoy: string, soloActivos = false): Promise<Vendedor[]> {
  return db.getAllAsync<Vendedor>(`${SELECT} WHERE (? = 0 OR v.activo = 1) ORDER BY v.activo DESC, v.nombre COLLATE NOCASE`, hoy, hoy, soloActivos ? 1 : 0);
}

export function obtenerVendedor(db: SQLiteDatabase, id: number, hoy: string): Promise<Vendedor | null> {
  return db.getFirstAsync<Vendedor>(`${SELECT} WHERE v.id = ?`, hoy, hoy, id);
}

export function vendedorConNombre(db: SQLiteDatabase, nombre: string, excluir?: number): Promise<{ id: number } | null> {
  return db.getFirstAsync<{ id: number }>('SELECT id FROM vendedores WHERE nombre = ? COLLATE NOCASE AND id != ?', nombre.trim(), excluir ?? -1);
}

export async function crearVendedor(db: SQLiteDatabase, d: { nombre: string; pin: string; telefono: string | null }): Promise<number> {
  const sal = generarSal();
  const r = await db.runAsync('INSERT INTO vendedores (nombre, pin, sal, activo, telefono, creado_en) VALUES (?, ?, ?, 1, ?, ?)', d.nombre.trim(), hashPin(d.pin, sal), sal, d.telefono?.trim() || null, new Date().toISOString());
  return r.lastInsertRowId;
}

export async function editarVendedor(db: SQLiteDatabase, id: number, d: { nombre: string; telefono: string | null; pin?: string | null }): Promise<void> {
  await db.runAsync('UPDATE vendedores SET nombre = ?, telefono = ? WHERE id = ?', d.nombre.trim(), d.telefono?.trim() || null, id);
  if (d.pin) {
    const sal = generarSal();
    await db.runAsync('UPDATE vendedores SET pin = ?, sal = ? WHERE id = ?', hashPin(d.pin, sal), sal, id);
  }
}

/** RP-03: desactivar no borra sus recibos; si era el activo del teléfono, deja de serlo. */
export async function cambiarActivoVendedor(db: SQLiteDatabase, id: number, activo: boolean): Promise<void> {
  await db.runAsync('UPDATE vendedores SET activo = ? WHERE id = ?', activo ? 1 : 0, id);
  if (!activo && (await idVendedorActivo(db)) === id) await borrarAjuste(db, 'vendedor_activo');
}

const CLAVE = 'vendedor_activo';

export async function idVendedorActivo(db: SQLiteDatabase): Promise<number | null> {
  const v = await leerAjuste(db, CLAVE);
  return v ? Number(v) : null;
}

/** El vendedor activo del teléfono, solo si sigue activo (RP-03). */
export async function vendedorActivo(db: SQLiteDatabase, hoy: string): Promise<Vendedor | null> {
  const id = await idVendedorActivo(db);
  if (id == null) return null;
  const v = await obtenerVendedor(db, id, hoy);
  return v?.activo ? v : null;
}

/** Cambia el vendedor activo comprobando su PIN. */
export async function elegirVendedor(db: SQLiteDatabase, id: number, pin: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const v = await db.getFirstAsync<{ pin: string; sal: string; activo: number }>('SELECT pin, sal, activo FROM vendedores WHERE id = ?', id);
  if (!v) return { ok: false, error: 'El vendedor ya no existe.' };
  if (!v.activo) return { ok: false, error: 'Un vendedor desactivado no puede emitir.' };
  if (!pinCorrecto(pin, v)) return { ok: false, error: 'El PIN no es correcto' };
  await guardarAjuste(db, CLAVE, String(id));
  return { ok: true };
}

export async function soltarVendedor(db: SQLiteDatabase): Promise<void> {
  await borrarAjuste(db, CLAVE);
}

export async function contarVendedores(db: SQLiteDatabase): Promise<number> {
  return (await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM vendedores WHERE activo = 1'))?.n ?? 0;
}
