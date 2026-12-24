// Cada elemento es una migración. Para cambiar el esquema, agrega uno nuevo al final;
// nunca edites uno ya publicado.
export const MIGRACIONES: string[] = [
  // v1 (publicada con la plantilla base).
  `CREATE TABLE perfil (id INTEGER PRIMARY KEY CHECK (id = 1), nombre TEXT NOT NULL, nit TEXT, telefono TEXT, direccion TEXT, logo_uri TEXT, prefijo TEXT NOT NULL DEFAULT 'R');
CREATE TABLE clientes (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, documento TEXT, telefono TEXT);
CREATE TABLE recibos (id INTEGER PRIMARY KEY AUTOINCREMENT, numero INTEGER NOT NULL UNIQUE, cliente_id INTEGER REFERENCES clientes(id) ON DELETE SET NULL, fecha TEXT NOT NULL, concepto TEXT, total REAL NOT NULL DEFAULT 0, anulado INTEGER NOT NULL DEFAULT 0);
CREATE TABLE items_recibo (id INTEGER PRIMARY KEY AUTOINCREMENT, recibo_id INTEGER NOT NULL REFERENCES recibos(id) ON DELETE CASCADE, descripcion TEXT NOT NULL, cantidad REAL NOT NULL DEFAULT 1, precio REAL NOT NULL DEFAULT 0);`,
  // v2: productos frecuentes, vendedores con PIN (HU-03), cierre diario (HU-04), recibo o nota de
  // venta con emisor (HU-01), token del QR (HU-02), anulación con motivo (HU-05), datos del negocio,
  // mensajes, avisos leídos, reclamos e índices.
  `CREATE TABLE IF NOT EXISTS productos (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, precio REAL NOT NULL DEFAULT 0, unidad TEXT, categoria TEXT NOT NULL DEFAULT 'otros', activo INTEGER NOT NULL DEFAULT 1, favorito INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS vendedores (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, pin TEXT NOT NULL, sal TEXT NOT NULL, activo INTEGER NOT NULL DEFAULT 1, telefono TEXT, creado_en TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS cierres (id INTEGER PRIMARY KEY AUTOINCREMENT, vendedor_id INTEGER NOT NULL REFERENCES vendedores(id) ON DELETE CASCADE, fecha TEXT NOT NULL, esperado REAL NOT NULL, entregado REAL NOT NULL, cantidad INTEGER NOT NULL DEFAULT 0, nota TEXT, cerrado_en TEXT NOT NULL, cerrado_por TEXT);
CREATE TABLE IF NOT EXISTS ajustes (clave TEXT PRIMARY KEY, valor TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS plantillas (id INTEGER PRIMARY KEY AUTOINCREMENT, clave TEXT NOT NULL UNIQUE, nombre TEXT NOT NULL, texto TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS avisos_leidos (clave TEXT PRIMARY KEY, leido_en TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS reclamos (id INTEGER PRIMARY KEY AUTOINCREMENT, tema TEXT NOT NULL, detalle TEXT NOT NULL, estado TEXT NOT NULL DEFAULT 'abierto', creado_en TEXT NOT NULL, actualizado_en TEXT NOT NULL, nota TEXT);
ALTER TABLE perfil ADD COLUMN pie TEXT;
ALTER TABLE clientes ADD COLUMN direccion TEXT;
ALTER TABLE clientes ADD COLUMN nota TEXT;
ALTER TABLE clientes ADD COLUMN favorito INTEGER NOT NULL DEFAULT 0;
ALTER TABLE clientes ADD COLUMN creado_en TEXT;
ALTER TABLE recibos ADD COLUMN tipo TEXT NOT NULL DEFAULT 'recibo';
ALTER TABLE recibos ADD COLUMN hora TEXT;
ALTER TABLE recibos ADD COLUMN emisor TEXT;
ALTER TABLE recibos ADD COLUMN vendedor_id INTEGER REFERENCES vendedores(id) ON DELETE SET NULL;
ALTER TABLE recibos ADD COLUMN medio TEXT NOT NULL DEFAULT 'efectivo';
ALTER TABLE recibos ADD COLUMN descuento REAL NOT NULL DEFAULT 0;
ALTER TABLE recibos ADD COLUMN notas TEXT;
ALTER TABLE recibos ADD COLUMN token TEXT;
ALTER TABLE recibos ADD COLUMN anulado_en TEXT;
ALTER TABLE recibos ADD COLUMN motivo TEXT;
ALTER TABLE recibos ADD COLUMN anulado_por TEXT;
ALTER TABLE recibos ADD COLUMN fuera_cierre INTEGER NOT NULL DEFAULT 0;
ALTER TABLE recibos ADD COLUMN creado_en TEXT;
ALTER TABLE recibos ADD COLUMN actualizado_en TEXT;
ALTER TABLE items_recibo ADD COLUMN producto_id INTEGER REFERENCES productos(id) ON DELETE SET NULL;
ALTER TABLE items_recibo ADD COLUMN unidad TEXT;
ALTER TABLE items_recibo ADD COLUMN orden INTEGER NOT NULL DEFAULT 0;
UPDATE recibos SET token = lower(hex(randomblob(16))) WHERE token IS NULL;
UPDATE recibos SET anulado_en = fecha WHERE anulado = 1 AND anulado_en IS NULL;
CREATE UNIQUE INDEX IF NOT EXISTS idx_recibos_token ON recibos (token);
CREATE UNIQUE INDEX IF NOT EXISTS idx_cierres_vendedor_fecha ON cierres (vendedor_id, fecha);
CREATE INDEX IF NOT EXISTS idx_recibos_fecha ON recibos (fecha, numero);
CREATE INDEX IF NOT EXISTS idx_recibos_cliente ON recibos (cliente_id, fecha);
CREATE INDEX IF NOT EXISTS idx_recibos_vendedor ON recibos (vendedor_id, fecha);
CREATE INDEX IF NOT EXISTS idx_items_recibo ON items_recibo (recibo_id, orden);
CREATE INDEX IF NOT EXISTS idx_items_producto ON items_recibo (producto_id);
CREATE INDEX IF NOT EXISTS idx_productos_categoria ON productos (categoria, nombre);
CREATE INDEX IF NOT EXISTS idx_reclamos_estado ON reclamos (estado, creado_en);`,
];

/** Tablas de datos de un negocio, en orden de inserción (respaldo y restauración). */
export const TABLAS = ['perfil', 'clientes', 'productos', 'vendedores', 'recibos', 'items_recibo', 'cierres', 'ajustes', 'plantillas', 'avisos_leidos', 'reclamos'] as const;

/** Base de cuentas: usuarios con rol y la sesión recordada. */
export const MIGRACIONES_CUENTAS: string[] = [
  `CREATE TABLE usuarios (id INTEGER PRIMARY KEY AUTOINCREMENT, usuario TEXT NOT NULL UNIQUE COLLATE NOCASE, nombre TEXT NOT NULL, rol TEXT NOT NULL, tienda TEXT NOT NULL, sal TEXT NOT NULL, clave_hash TEXT NOT NULL, activo INTEGER NOT NULL DEFAULT 1, creado_en TEXT NOT NULL, avatar TEXT);
CREATE TABLE sesion (clave TEXT PRIMARY KEY, valor TEXT NOT NULL);`,
];
