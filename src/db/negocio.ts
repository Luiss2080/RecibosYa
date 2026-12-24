/** Mi negocio (tabla perfil): nombre, NIT, teléfono, dirección, logo, prefijo y pie del recibo (HU-01). */
import type { SQLiteDatabase } from 'expo-sqlite';

export type Negocio = { nombre: string; nit: string | null; telefono: string | null; direccion: string | null; logo: string | null; prefijo: string; pie: string | null };

export const PIE_DEFECTO = 'Gracias por tu compra.';

export async function leerNegocio(db: SQLiteDatabase): Promise<Negocio> {
  const f = await db.getFirstAsync<{ nombre: string; nit: string | null; telefono: string | null; direccion: string | null; logo_uri: string | null; prefijo: string; pie: string | null }>(
    'SELECT nombre, nit, telefono, direccion, logo_uri, prefijo, pie FROM perfil WHERE id = 1',
  );
  return {
    nombre: f?.nombre?.trim() || 'Mi negocio',
    nit: f?.nit ?? null,
    telefono: f?.telefono ?? null,
    direccion: f?.direccion ?? null,
    logo: f?.logo_uri ?? null,
    prefijo: f?.prefijo || 'R',
    pie: f ? f.pie : PIE_DEFECTO,
  };
}

/** Hay una sola fila (id = 1): se crea o se actualiza. */
export async function guardarNegocio(db: SQLiteDatabase, n: Negocio): Promise<void> {
  await db.runAsync(
    `INSERT INTO perfil (id, nombre, nit, telefono, direccion, logo_uri, prefijo, pie) VALUES (1, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET nombre = excluded.nombre, nit = excluded.nit, telefono = excluded.telefono, direccion = excluded.direccion,
       logo_uri = excluded.logo_uri, prefijo = excluded.prefijo, pie = excluded.pie`,
    n.nombre.trim(), n.nit?.trim() || null, n.telefono?.trim() || null, n.direccion?.trim() || null, n.logo, n.prefijo.trim().toUpperCase() || 'R', n.pie?.trim() || null,
  );
}

export async function nombreNegocio(db: SQLiteDatabase): Promise<string> {
  return (await leerNegocio(db)).nombre;
}

/** Guarda solo el nombre (al registrar un negocio nuevo). */
export async function guardarNombreNegocio(db: SQLiteDatabase, nombre: string): Promise<void> {
  const n = await leerNegocio(db);
  await guardarNegocio(db, { ...n, nombre, pie: n.pie ?? PIE_DEFECTO });
}

export async function tieneNegocio(db: SQLiteDatabase): Promise<boolean> {
  return !!(await db.getFirstAsync<{ id: number }>('SELECT id FROM perfil WHERE id = 1'));
}
