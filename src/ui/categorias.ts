import type { Ionicons } from '@expo/vector-icons';

/** Rubros de los productos frecuentes (la imagen de cada uno se toma de src/ui/imagenes.ts). */
export const CATEGORIAS = [
  { valor: 'abarrotes', texto: 'Abarrotes', icono: 'basket' },
  { valor: 'bebidas', texto: 'Bebidas', icono: 'beer' },
  { valor: 'comida', texto: 'Comida', icono: 'fast-food' },
  { valor: 'libreria', texto: 'Librería', icono: 'book' },
  { valor: 'ferreteria', texto: 'Ferretería', icono: 'hammer' },
  { valor: 'ropa', texto: 'Ropa', icono: 'shirt' },
  { valor: 'belleza', texto: 'Belleza', icono: 'sparkles' },
  { valor: 'servicios', texto: 'Servicios', icono: 'construct' },
  { valor: 'otros', texto: 'Otros', icono: 'cube' },
] as const satisfies readonly { valor: string; texto: string; icono: keyof typeof Ionicons.glyphMap }[];

export type Categoria = (typeof CATEGORIAS)[number]['valor'];

export const nombreCategoria = (valor: string) => CATEGORIAS.find((c) => c.valor === valor)?.texto ?? 'Otros';
export const esCategoria = (valor: string): valor is Categoria => CATEGORIAS.some((c) => c.valor === valor);

/** Unidades frecuentes para productos e ítems. */
export const UNIDADES = ['unidad', 'kg', 'litro', 'paquete', 'caja', 'docena', 'metro', 'hora', 'servicio'] as const;
