/**
 * Reglas del recibo (sin base de datos, con pruebas): totales desde los ítems (RB-05), numeración
 * correlativa (RP-01), token del QR (RP-02), vendedor activo (RP-03), cierre (RP-04) y anulación (RP-05).
 */
import { formatearMonto, leerMonto, redondear } from './format';

export const MENSAJES = {
  rp01: 'Dos recibos nunca comparten número, aunque se anule uno.',
  rp02: 'Un token inexistente no muestra datos de nadie.',
  rp03: 'Un vendedor desactivado no puede emitir.',
  rp04: 'Un recibo emitido después del cierre se marca aparte.',
  rp05: 'No se puede anular sin motivo ni anular dos veces.',
} as const;

export const TIPOS = [
  { valor: 'recibo', texto: 'Recibo', icono: 'receipt' },
  { valor: 'nota', texto: 'Nota de venta', icono: 'document-text' },
] as const;

export type TipoRecibo = (typeof TIPOS)[number]['valor'];
export const textoTipo = (t: string) => TIPOS.find((x) => x.valor === t)?.texto ?? 'Recibo';

export const MEDIOS = [
  { valor: 'efectivo', texto: 'Efectivo', icono: 'cash' },
  { valor: 'qr', texto: 'QR', icono: 'qr-code' },
  { valor: 'transferencia', texto: 'Transferencia', icono: 'swap-horizontal' },
  { valor: 'tarjeta', texto: 'Tarjeta', icono: 'card' },
] as const;

export const textoMedio = (m: string) => MEDIOS.find((x) => x.valor === m)?.texto ?? 'Efectivo';

export type Item = { descripcion: string; cantidad: number; precio: number; unidad?: string | null; producto_id?: number | null };

export type Totales = { subtotal: number; descuento: number; total: number; cantidad: number };

export const importeItem = (i: Pick<Item, 'cantidad' | 'precio'>) => redondear(i.cantidad * i.precio);

/** RB-05: subtotal, descuento en bolivianos (nunca mayor al subtotal) y total, siempre desde los ítems. */
export function calcularTotales(items: Pick<Item, 'cantidad' | 'precio'>[], descuento = 0): Totales {
  const subtotal = redondear(items.reduce((s, i) => s + importeItem(i), 0));
  const d = redondear(Math.min(Math.max(descuento || 0, 0), subtotal));
  const cantidad = redondear(items.reduce((s, i) => s + i.cantidad, 0));
  return { subtotal, descuento: d, total: redondear(subtotal - d), cantidad };
}

export type Producto = { id: number; nombre: string; precio: number; unidad?: string | null };

/** El ítem copia nombre y precio del producto: cambiar el precio después no toca recibos emitidos. */
export function itemDesdeProducto(p: Producto, cantidad = 1): Item {
  return { descripcion: p.nombre, cantidad, precio: p.precio, unidad: p.unidad ?? null, producto_id: p.id };
}

/** Valida lo escrito en un ítem y devuelve el ítem listo o el error del campo. */
export function validarItem(d: { descripcion: string; cantidad: string; precio: string; unidad?: string | null }): { item: Item } | { error: string; campo: 'descripcion' | 'cantidad' | 'precio' } {
  const descripcion = d.descripcion.trim();
  if (!descripcion) return { error: 'Completa este campo', campo: 'descripcion' };
  if (descripcion.length > 120) return { error: 'Usa como máximo 120 caracteres', campo: 'descripcion' };
  const cantidad = leerMonto(d.cantidad);
  if (!Number.isFinite(cantidad) || cantidad <= 0) return { error: 'Escribe una cantidad mayor a cero', campo: 'cantidad' };
  if (cantidad > 100000) return { error: 'La cantidad es demasiado grande', campo: 'cantidad' };
  const precio = leerMonto(d.precio);
  if (!Number.isFinite(precio) || precio < 0) return { error: 'Escribe un precio válido (0 o más)', campo: 'precio' };
  return { item: { descripcion, cantidad: redondear(cantidad), precio: redondear(precio), unidad: d.unidad?.trim() || null } };
}

export type CampoRecibo = 'cliente' | 'concepto' | 'items' | 'descuento' | 'vendedor';

/** RB-01 y RB-02: datos obligatorios del recibo antes de guardar. */
export function validarRecibo(d: { clienteNombre: string; concepto: string; descuento: string; items: Item[] }): { error: string; campo: CampoRecibo } | null {
  if (!d.clienteNombre.trim()) return { error: 'Elige el cliente o escribe «Consumidor final»', campo: 'cliente' };
  if (d.concepto.trim().length > 120) return { error: 'Usa como máximo 120 caracteres', campo: 'concepto' };
  if (!d.items.length) return { error: 'Agrega al menos un producto o servicio', campo: 'items' };
  const desc = d.descuento.trim() ? leerMonto(d.descuento) : 0;
  if (!Number.isFinite(desc) || desc < 0) return { error: 'Escribe un descuento válido (0 o más)', campo: 'descuento' };
  const { subtotal } = calcularTotales(d.items);
  if (redondear(desc) > subtotal) return { error: `El descuento no puede pasar del subtotal (${formatearMonto(subtotal)})`, campo: 'descuento' };
  return null;
}

/** RP-01: el siguiente número es el mayor existente + 1 (los anulados también cuentan). */
export const siguienteNumero = (mayor: number | null | undefined) => (mayor ?? 0) + 1;

/** Números faltantes entre el primero y el último (con recibos que no se borran, debe quedar vacío). */
export function huecosNumeracion(numeros: number[]): number[] {
  if (!numeros.length) return [];
  const orden = [...new Set(numeros)].sort((a, b) => a - b);
  const faltan: number[] = [];
  for (let n = orden[0]; n <= orden[orden.length - 1]; n++) if (!orden.includes(n)) faltan.push(n);
  return faltan;
}

/** R-000123: prefijo del negocio y número con ceros. */
export function numeroRecibo(n: number | null | undefined, prefijo = 'R'): string {
  const p = (prefijo || 'R').trim().toUpperCase();
  return `${p}-${String(n ?? 0).padStart(6, '0')}`;
}

/** Prefijo de la numeración: de 1 a 5 letras o números. */
export function validarPrefijo(prefijo: string): string | null {
  const p = prefijo.trim();
  if (!p) return 'Completa este campo';
  if (!/^[a-z0-9]{1,5}$/i.test(p)) return 'Usa de 1 a 5 letras o números, sin espacios';
  return null;
}

const ALFABETO = 'abcdefghijkmnpqrstuvwxyz23456789';
export const LARGO_TOKEN = 32;

/** RP-02: token largo para el QR (32 caracteres, ~160 bits). */
export function generarToken(aleatorio: (n: number) => Uint8Array): string {
  return Array.from(aleatorio(LARGO_TOKEN), (b) => ALFABETO[b % ALFABETO.length]).join('');
}

/** Saca el token de lo que se leyó en el QR (enlace completo o el código solo); null si no tiene forma de token. */
export function leerToken(texto: string): string | null {
  const t = texto.trim();
  const m = t.match(/verificar\/([a-z0-9]+)/i);
  const token = (m ? m[1] : t).toLowerCase();
  return /^[a-z0-9]{16,64}$/.test(token) ? token : null;
}

export type EstadoRecibo = 'vigente' | 'anulado' | 'fuera_cierre';

/** Estado que se muestra: anulado gana; si no, fuera de cierre o vigente. */
export function estadoRecibo(r: { anulado: number; fuera_cierre?: number | null }): EstadoRecibo {
  if (r.anulado) return 'anulado';
  if (r.fuera_cierre) return 'fuera_cierre';
  return 'vigente';
}

export const ESTADOS: Record<EstadoRecibo, { texto: string; icono: string }> = {
  vigente: { texto: 'Vigente', icono: 'checkmark-circle' },
  anulado: { texto: 'Anulado', icono: 'close-circle' },
  fuera_cierre: { texto: 'Después del cierre', icono: 'time' },
};

/** RP-03: solo emite un vendedor elegido y activo. */
export function puedeEmitir(v: { activo: number } | null | undefined): { ok: true } | { ok: false; motivo: string } {
  if (!v) return { ok: false, motivo: 'Elige el vendedor que cobra antes de emitir.' };
  if (!v.activo) return { ok: false, motivo: MENSAJES.rp03 };
  return { ok: true };
}

/** RP-05: motivo obligatorio (de 5 a 200 caracteres) y no se anula un recibo ya anulado. */
export function validarAnulacion(r: { anulado: number } | null, motivo: string): string | null {
  if (!r) return 'El recibo ya no existe.';
  if (r.anulado) return `${MENSAJES.rp05} Este recibo ya está anulado.`;
  const m = motivo.trim();
  if (!m) return `${MENSAJES.rp05} Escribe el motivo.`;
  if (m.length < 5) return 'Explica el motivo con al menos 5 caracteres';
  if (m.length > 200) return 'Usa como máximo 200 caracteres';
  return null;
}

/** Motivos frecuentes para anular con un toque. */
export const MOTIVOS_ANULACION = ['Error en el monto', 'Cliente equivocado', 'Venta devuelta', 'Recibo duplicado'] as const;

/** Un recibo solo se edita si está vigente y su día todavía no se cerró. */
export function puedeEditar(r: { anulado: number; cerrado: boolean }): string | null {
  if (r.anulado) return 'Un recibo anulado no se puede editar.';
  if (r.cerrado) return 'El día de este recibo ya se cerró: anúlalo y emite uno nuevo si hay un error.';
  return null;
}
