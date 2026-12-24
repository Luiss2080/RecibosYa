/** Mensajes de WhatsApp para enviar el recibo, avisar una anulación y agradecer. Sin servidor: se abre wa.me. */
export type DatosMensaje = {
  cliente: string;
  negocio: string;
  numero?: string;
  tipo?: string;
  total?: string;
  fecha?: string;
  enlace?: string;
  codigo?: string;
  motivo?: string;
};

/** Variables que se pueden usar en las plantillas, con su explicación para el editor. */
export const VARIABLES: { clave: keyof DatosMensaje; texto: string }[] = [
  { clave: 'cliente', texto: 'Nombre del cliente' },
  { clave: 'negocio', texto: 'Nombre de tu negocio' },
  { clave: 'numero', texto: 'Número del recibo' },
  { clave: 'tipo', texto: 'Recibo o nota de venta' },
  { clave: 'total', texto: 'Total del recibo' },
  { clave: 'fecha', texto: 'Fecha del recibo' },
  { clave: 'enlace', texto: 'Enlace de verificación (QR)' },
  { clave: 'codigo', texto: 'Código de verificación' },
  { clave: 'motivo', texto: 'Motivo de la anulación' },
];

export type ClavePlantilla = 'envio' | 'anulacion' | 'gracias';

export const PLANTILLAS_INICIALES: { clave: ClavePlantilla; nombre: string; texto: string }[] = [
  {
    clave: 'envio',
    nombre: 'Enviar recibo',
    texto: 'Hola {cliente}, te saluda {negocio}. Te envío tu {tipo} {numero} del {fecha} por {total}. Puedes verificarlo con el código {codigo} o en {enlace}. ¡Gracias por tu compra!',
  },
  {
    clave: 'anulacion',
    nombre: 'Avisar anulación',
    texto: 'Hola {cliente}, en {negocio} anulamos el {tipo} {numero} por {total}. Motivo: {motivo}. Si tienes dudas, escríbenos.',
  },
  {
    clave: 'gracias',
    nombre: 'Agradecer la compra',
    texto: 'Hola {cliente}, gracias por comprar en {negocio}. Tu {tipo} {numero} por {total} quedó registrado. ¡Te esperamos pronto!',
  },
];

/** Reemplaza {variable} por su valor; las variables desconocidas quedan como están. */
export function llenarPlantilla(texto: string, datos: DatosMensaje): string {
  return texto.replace(/\{(\w+)\}/g, (todo, clave: string) => (datos as Record<string, string | undefined>)[clave] ?? todo);
}

/** Variables escritas en la plantilla que la app no conoce (para avisar en el editor). */
export function variablesDesconocidas(texto: string): string[] {
  const conocidas = new Set(VARIABLES.map((v) => v.clave as string));
  return [...new Set([...texto.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).filter((v) => !conocidas.has(v)))];
}

export function validarPlantilla(texto: string): string | null {
  const t = texto.trim();
  if (!t) return 'Completa este campo';
  if (t.length < 15) return 'Escribe un mensaje un poco más largo';
  if (t.length > 600) return 'Usa como máximo 600 caracteres';
  const raras = variablesDesconocidas(t);
  if (raras.length) return `No existe la variable {${raras[0]}}`;
  return null;
}

/**
 * Teléfono para WhatsApp con código de país. Acepta «71234567», «7123-4567», «+591 71234567» o «59171234567».
 * Un número boliviano de 8 cifras (empieza con 6 o 7) recibe el 591. Devuelve null si no sirve.
 */
export function normalizarTelefono(texto: string | null | undefined): string | null {
  if (!texto) return null;
  const cifras = texto.replace(/\D/g, '');
  if (/^[67]\d{7}$/.test(cifras)) return `591${cifras}`;
  if (/^591[67]\d{7}$/.test(cifras)) return cifras;
  if (texto.trim().startsWith('+') && cifras.length >= 10 && cifras.length <= 15) return cifras;
  return null;
}

/** Validación del campo teléfono (opcional). */
export function validarTelefono(texto: string): string | null {
  if (!texto.trim()) return null;
  return normalizarTelefono(texto) ? null : 'Escribe un celular de 8 cifras (ej.: 71234567) o con código de país (+591…)';
}

/** «+591 712 34567» para mostrar. */
export function mostrarTelefono(texto: string | null | undefined): string {
  const n = normalizarTelefono(texto);
  if (!n) return texto ?? '';
  if (n.startsWith('591')) return `+591 ${n.slice(3, 6)} ${n.slice(6)}`;
  return `+${n}`;
}

export function enlaceWhatsApp(telefono: string, mensaje: string): string {
  return `https://wa.me/${telefono}?text=${encodeURIComponent(mensaje)}`;
}

/** Por qué no se puede escribir al cliente (o null si se puede): sin teléfono el botón explica qué falta. */
export function motivoSinWhatsApp(cliente: { nombre: string; telefono: string | null }): string | null {
  if (!cliente.telefono?.trim()) return `Falta el teléfono de ${cliente.nombre}. Agrégalo en «Editar cliente» para escribirle por WhatsApp.`;
  if (!normalizarTelefono(cliente.telefono)) return `El teléfono de ${cliente.nombre} no es válido. Corrígelo en «Editar cliente».`;
  return null;
}
