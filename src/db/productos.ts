/** Productos frecuentes por rubro: se agregan al recibo con un toque. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { PRODUCTOS_SUGERIDOS } from '../lib/demo';

export type Producto = { id: number; nombre: string; precio: number; unidad: string | null; categoria: string; activo: number; favorito: number; usos: number };

const SELECT = `SELECT p.id, p.nombre, p.precio, p.unidad, p.categoria, p.activo, p.favorito,
  (SELECT COUNT(*) FROM items_recibo i WHERE i.producto_id = p.id) AS usos FROM productos p`;

export type FiltroProductos = { texto?: string; categoria?: string | null; inactivos?: boolean; orden?: 'nombre' | 'usos' };

/** Lista con búsqueda y rubro; los favoritos y los más usados primero si se pide. */
export function listarProductos(db: SQLiteDatabase, f: FiltroProductos = {}): Promise<Producto[]> {
  const t = (f.texto ?? '').trim().toLowerCase();
  const orden = f.orden === 'usos' ? 'p.favorito DESC, usos DESC, p.nombre COLLATE NOCASE' : 'p.activo DESC, p.categoria, p.nombre COLLATE NOCASE';
  return db.getAllAsync<Producto>(
    `${SELECT} WHERE (? = '' OR lower(p.nombre) LIKE ?) AND (? IS NULL OR p.categoria = ?) AND (? = 1 OR p.activo = 1) ORDER BY ${orden}`,
    t, `%${t}%`, f.categoria ?? null, f.categoria ?? null, f.inactivos ? 1 : 0,
  );
}

export function obtenerProducto(db: SQLiteDatabase, id: number): Promise<Producto | null> {
  return db.getFirstAsync<Producto>(`${SELECT} WHERE p.id = ?`, id);
}

export type DatosProducto = { nombre: string; precio: number; unidad: string | null; categoria: string };

export function productoConNombre(db: SQLiteDatabase, nombre: string, excluir?: number): Promise<{ id: number } | null> {
  return db.getFirstAsync<{ id: number }>('SELECT id FROM productos WHERE nombre = ? COLLATE NOCASE AND id != ?', nombre.trim(), excluir ?? -1);
}

/** Cambiar el precio aquí no altera recibos ya emitidos: cada ítem guarda su propia copia. */
export async function guardarProducto(db: SQLiteDatabase, d: DatosProducto, id?: number): Promise<number> {
  const v = [d.nombre.trim(), d.precio, d.unidad?.trim() || null, d.categoria] as const;
  if (id != null) {
    await db.runAsync('UPDATE productos SET nombre = ?, precio = ?, unidad = ?, categoria = ? WHERE id = ?', ...v, id);
    return id;
  }
  return (await db.runAsync('INSERT INTO productos (nombre, precio, unidad, categoria) VALUES (?, ?, ?, ?)', ...v)).lastInsertRowId;
}

export async function cambiarActivoProducto(db: SQLiteDatabase, id: number, activo: boolean): Promise<void> {
  await db.runAsync('UPDATE productos SET activo = ? WHERE id = ?', activo ? 1 : 0, id);
}

export async function cambiarFavoritoProducto(db: SQLiteDatabase, id: number, favorito: boolean): Promise<void> {
  await db.runAsync('UPDATE productos SET favorito = ? WHERE id = ?', favorito ? 1 : 0, id);
}

/** Borra el producto; los recibos que lo usaban conservan su copia (producto_id pasa a NULL). */
export async function borrarProducto(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM productos WHERE id = ?', id);
}

export async function contarProductos(db: SQLiteDatabase): Promise<number> {
  return (await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM productos WHERE activo = 1'))?.n ?? 0;
}

/** Carga los productos sugeridos (para un negocio nuevo); salta los nombres que ya existen. */
export async function cargarProductosSugeridos(db: SQLiteDatabase): Promise<number> {
  let n = 0;
  await db.withTransactionAsync(async () => {
    for (const p of PRODUCTOS_SUGERIDOS) {
      if (await productoConNombre(db, p.nombre)) continue;
      await db.runAsync('INSERT INTO productos (nombre, precio, unidad, categoria) VALUES (?, ?, ?, ?)', p.nombre, p.precio, p.unidad, p.categoria);
      n++;
    }
  });
  return n;
}
