# Modelo de datos — RecibosYa

Base SQLite local (expo-sqlite). La parte 1 describe **las tablas que ya existen en el código**; la parte 2, los **cambios propuestos** para la propuesta.

## Convenciones
- Claves `id INTEGER PRIMARY KEY AUTOINCREMENT`; referencias `<entidad>_id`.
- Fechas como texto ISO 8601. Importes como `REAL`, redondeados a 2 decimales al calcular.
- Las migraciones van en `src/db/schema.ts`: se agrega una al final y **nunca se edita una publicada**.
- Activar `PRAGMA foreign_keys = ON` y usar transacciones cuando se escriben varias tablas.
- Consultas siempre con parámetros, sin concatenar texto del usuario.

## 1. Tablas actuales

### `perfil`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| nombre | TEXT | Texto |
| nit | TEXT | Texto |
| telefono | TEXT | Teléfono con código de país para WhatsApp |
| direccion | TEXT | Texto |
| logo_uri | TEXT | Ruta local del archivo |
| prefijo | TEXT | Texto |

### `clientes`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| nombre | TEXT | Texto |
| documento | TEXT | Texto |
| telefono | TEXT | Teléfono con código de país para WhatsApp |

### `recibos`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| numero | INTEGER | Número |
| cliente_id | INTEGER | Referencia a la tabla relacionada |
| fecha | TEXT | Fecha en formato ISO 8601 |
| concepto | TEXT | Texto |
| total | REAL | Importe en Bs, mayor o igual a 0 |
| anulado | INTEGER | Número |

### `items_recibo`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| recibo_id | INTEGER | Referencia a la tabla relacionada |
| descripcion | TEXT | Texto |
| cantidad | INTEGER | Número |
| precio | REAL | Importe en Bs, mayor o igual a 0 |

## 2. Cambios propuestos

El SQL es una guía. Antes de aplicarlo, comparalo con las tablas actuales: si un concepto ya existe con otro nombre, reutilizalo en lugar de duplicarlo, y definí las referencias y valores por defecto.

### HU-01 Recibo numerado en PDF

Columnas nuevas en `recibos`:

```sql
ALTER TABLE recibos ADD COLUMN emisor TEXT;
```

- `emisor`: texto.

Regla a respetar: Dos recibos nunca comparten número, aunque se anule uno.

### HU-02 QR de verificación

Columnas nuevas en `recibos`:

```sql
ALTER TABLE recibos ADD COLUMN token TEXT;
```

- `token`: identificador aleatorio largo para enlaces.

Regla a respetar: Un token inexistente no muestra datos de nadie.

### HU-03 Usuarios vendedor

Tabla nueva `vendedores`:

```sql
CREATE TABLE vendedores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT,
  pin TEXT,
  activo INTEGER
);
```

- `nombre`: texto.
- `pin`: texto.
- `activo`: número.

Regla a respetar: Un vendedor desactivado no puede emitir.

### HU-04 Cierre diario por vendedor

Tabla nueva `cierres`:

```sql
CREATE TABLE cierres (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vendedor_id INTEGER,
  fecha TEXT,
  esperado REAL,
  entregado REAL
);
```

- `vendedor_id`: referencia a la tabla relacionada.
- `fecha`: fecha en formato iso 8601.
- `esperado`: número.
- `entregado`: número.

Regla a respetar: Un recibo emitido después del cierre se marca aparte.

### HU-05 Anulación con motivo

Columnas nuevas en `recibos`:

```sql
ALTER TABLE recibos ADD COLUMN anulado_en INTEGER;
ALTER TABLE recibos ADD COLUMN motivo TEXT;
```

- `anulado_en`: fecha en formato iso 8601.
- `motivo`: texto.

Regla a respetar: No se puede anular sin motivo ni anular dos veces.

## 3. Integridad y validaciones
- RP-01: Dos recibos nunca comparten número, aunque se anule uno. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-02: Un token inexistente no muestra datos de nadie. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-03: Un vendedor desactivado no puede emitir. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-04: Un recibo emitido después del cierre se marca aparte. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-05: No se puede anular sin motivo ni anular dos veces. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.

## 4. Índices recomendados
- Un índice por cada columna `_id` usada en listados.
- Un índice por las fechas que se filtran.

## 5. Respaldo y privacidad
- Exportar todas las tablas a un archivo con fecha y permitir restaurarlo en una instalación limpia.
- No guardar datos que ninguna pantalla use.
- Borrar un registro borra también sus fotos y archivos.
