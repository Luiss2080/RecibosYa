/** Reglas de los vendedores con PIN (HU-03), sin base de datos. */
import { hashClave } from './hash';

export const LARGO_PIN = 4;

/** PIN de 4 dígitos, sin repetir el mismo número ni secuencias obvias. */
export function validarPin(pin: string): string | null {
  if (!pin) return 'Escribe el PIN';
  if (!/^\d{4}$/.test(pin)) return 'El PIN tiene 4 números';
  if (/^(\d)\1{3}$/.test(pin) || pin === '1234' || pin === '4321') return 'Usa un PIN menos obvio';
  return null;
}

export function validarNombreVendedor(nombre: string): string | null {
  const n = nombre.trim();
  if (!n) return 'Completa este campo';
  if (n.length < 3) return 'Usa al menos 3 caracteres';
  if (n.length > 40) return 'Usa como máximo 40 caracteres';
  return null;
}

export const hashPin = (pin: string, sal: string) => hashClave(`pin:${pin}`, sal);

export const pinCorrecto = (pin: string, v: { pin: string; sal: string }) => hashPin(pin, v.sal) === v.pin;
