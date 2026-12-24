/** Cuentas y datos de demostración (ficticios, sin marcas reales). */
import type { Ionicons } from '@expo/vector-icons';

import type { Rol } from './roles';

export type CuentaDemoDatos = {
  usuario: string;
  clave: string;
  nombre: string;
  rol: Rol;
  tienda: string;
  /** Texto corto del chip de acceso rápido. */
  etiqueta: string;
  detalle: string;
  icono: keyof typeof Ionicons.glyphMap;
};

export const CLAVE_DEMO = 'recibo123';

export const CUENTAS_DEMO: CuentaDemoDatos[] = [
  { usuario: 'carmen', clave: CLAVE_DEMO, nombre: 'Carmen Rojas', rol: 'dueno', tienda: 'demo', etiqueta: 'Carmen', detalle: 'Dueña', icono: 'storefront' },
  { usuario: 'jose', clave: CLAVE_DEMO, nombre: 'José Mamani', rol: 'vendedor', tienda: 'demo', etiqueta: 'José', detalle: 'Vendedor', icono: 'person' },
  { usuario: 'diego', clave: CLAVE_DEMO, nombre: 'Diego Salvatierra', rol: 'dueno', tienda: 'vacia', etiqueta: 'Diego', detalle: 'Negocio vacío', icono: 'sparkles' },
];

/** Nombre de cada negocio de demostración. */
export const TIENDAS_DEMO: Record<string, string> = { demo: 'Bazar y Librería Rojas', vacia: 'Comedor El Buen Sabor' };

/** Vendedores del negocio de demostración, con su PIN (solo para probar). */
export const VENDEDORES_DEMO = [
  { nombre: 'Carmen Rojas', pin: '2580', telefono: '71234500', activo: true },
  { nombre: 'José Mamani', pin: '1357', telefono: '71234520', activo: true },
  { nombre: 'Ana Gutiérrez', pin: '2468', telefono: '71234521', activo: true },
  { nombre: 'Luis Herrera', pin: '9753', telefono: null, activo: false },
] as const;

export type ProductoDemo = { nombre: string; categoria: string; unidad: string; precio: number; favorito?: boolean };

/** Productos sugeridos: también se ofrecen a un negocio nuevo para empezar rápido. */
export const PRODUCTOS_SUGERIDOS: ProductoDemo[] = [
  { nombre: 'Cuaderno espiral 100 hojas', categoria: 'libreria', unidad: 'unidad', precio: 12, favorito: true },
  { nombre: 'Bolígrafo azul', categoria: 'libreria', unidad: 'unidad', precio: 2.5, favorito: true },
  { nombre: 'Lápiz negro', categoria: 'libreria', unidad: 'unidad', precio: 1.5 },
  { nombre: 'Hojas tamaño carta (paquete)', categoria: 'libreria', unidad: 'paquete', precio: 38 },
  { nombre: 'Fotocopia', categoria: 'servicios', unidad: 'unidad', precio: 0.3, favorito: true },
  { nombre: 'Impresión a color', categoria: 'servicios', unidad: 'unidad', precio: 2 },
  { nombre: 'Anillado', categoria: 'servicios', unidad: 'servicio', precio: 8 },
  { nombre: 'Arroz (1 kg)', categoria: 'abarrotes', unidad: 'kg', precio: 9 },
  { nombre: 'Azúcar (1 kg)', categoria: 'abarrotes', unidad: 'kg', precio: 7.5 },
  { nombre: 'Fideo (paquete 400 g)', categoria: 'abarrotes', unidad: 'paquete', precio: 6 },
  { nombre: 'Aceite (1 litro)', categoria: 'abarrotes', unidad: 'litro', precio: 14 },
  { nombre: 'Agua sin gas 2 litros', categoria: 'bebidas', unidad: 'unidad', precio: 6, favorito: true },
  { nombre: 'Refresco 2 litros', categoria: 'bebidas', unidad: 'unidad', precio: 12 },
  { nombre: 'Jugo natural', categoria: 'bebidas', unidad: 'unidad', precio: 8 },
  { nombre: 'Salteña', categoria: 'comida', unidad: 'unidad', precio: 7, favorito: true },
  { nombre: 'Almuerzo completo', categoria: 'comida', unidad: 'unidad', precio: 20 },
  { nombre: 'Sándwich de pollo', categoria: 'comida', unidad: 'unidad', precio: 12 },
  { nombre: 'Cinta adhesiva', categoria: 'ferreteria', unidad: 'unidad', precio: 5 },
  { nombre: 'Pilas AA (par)', categoria: 'ferreteria', unidad: 'paquete', precio: 10 },
  { nombre: 'Foco LED 9 W', categoria: 'ferreteria', unidad: 'unidad', precio: 15 },
  { nombre: 'Polera básica', categoria: 'ropa', unidad: 'unidad', precio: 45 },
  { nombre: 'Medias (par)', categoria: 'ropa', unidad: 'unidad', precio: 10 },
  { nombre: 'Crema humectante', categoria: 'belleza', unidad: 'unidad', precio: 25 },
  { nombre: 'Cepillo de cabello', categoria: 'belleza', unidad: 'unidad', precio: 18 },
  { nombre: 'Bolsa de regalo', categoria: 'otros', unidad: 'unidad', precio: 4 },
  { nombre: 'Tarjeta de cumpleaños', categoria: 'otros', unidad: 'unidad', precio: 6 },
];

export type ClienteDemo = { nombre: string; documento: string | null; telefono: string | null; direccion: string | null; nota?: string; favorito?: boolean };

export const CLIENTES_DEMO: ClienteDemo[] = [
  { nombre: 'María Fernanda Rojas', documento: '6543210', telefono: '71234501', direccion: 'Calle Los Tajibos 12', favorito: true },
  { nombre: 'Juan Carlos Quispe', documento: '4567891', telefono: '71234502', direccion: 'Av. Principal esquina 4', nota: 'Compra útiles cada mes' },
  { nombre: 'Unidad Educativa San Andrés', documento: '1023456027', telefono: '71234503', direccion: 'Calle Sucre 230', favorito: true },
  { nombre: 'Elena Vargas', documento: null, telefono: '71234504', direccion: 'Pasaje Las Flores 8' },
  { nombre: 'Pedro Gutiérrez', documento: '3456789', telefono: null, direccion: 'Frente a la cancha', nota: 'Pedirle su celular' },
  { nombre: 'Oficina Contable Paz', documento: '2034567018', telefono: '71234506', direccion: 'Av. Busch 455', favorito: true },
  { nombre: 'Rosa Elena Mendoza', documento: '7890123', telefono: '71234507', direccion: 'Barrio Equipetrol, calle 9' },
  { nombre: 'Wilfredo Mamani', documento: null, telefono: '71234508', direccion: null },
];

/** Recibo de demostración: días atrás, cliente (o null = consumidor final), ítems [producto, cantidad], vendedor y medio. */
export type ReciboDemo = {
  hace: number;
  cliente: number | null;
  items: [number, number][];
  vendedor: number;
  medio: 'efectivo' | 'qr' | 'transferencia' | 'tarjeta';
  tipo?: 'recibo' | 'nota';
  descuento?: number;
  anular?: string;
  concepto?: string;
};

/** Genera los recibos de los últimos 40 días con una semilla fija: los datos salen siempre iguales. */
export function recibosDemo(): ReciboDemo[] {
  const r = aleatorio(20261224);
  const medios = ['efectivo', 'efectivo', 'efectivo', 'qr', 'qr', 'transferencia', 'tarjeta'] as const;
  const lista: ReciboDemo[] = [];
  for (let hace = 40; hace >= 0; hace--) {
    const cuantos = hace === 0 ? 5 : 1 + Math.floor(r() * 4);
    for (let k = 0; k < cuantos; k++) {
      const items: [number, number][] = [];
      const n = 1 + Math.floor(r() * 3);
      for (let j = 0; j < n; j++) items.push([Math.floor(r() * PRODUCTOS_SUGERIDOS.length), 1 + Math.floor(r() * 4)]);
      lista.push({
        hace,
        cliente: r() < 0.65 ? Math.floor(r() * CLIENTES_DEMO.length) : null,
        items,
        vendedor: Math.floor(r() * 3),
        medio: medios[Math.floor(r() * medios.length)],
        tipo: r() < 0.3 ? 'nota' : 'recibo',
        descuento: r() < 0.1 ? 2 : 0,
        anular: r() < 0.05 ? 'Error en el monto' : undefined,
      });
    }
  }
  return lista;
}

/** Generador pseudoaleatorio con semilla. */
export function aleatorio(semilla: number): () => number {
  let s = semilla >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}
