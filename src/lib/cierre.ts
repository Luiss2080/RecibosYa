/** Reglas del cierre diario por vendedor (HU-04, RP-04), sin base de datos. */
import { leerMonto, redondear } from './format';

export type ReciboCierre = { total: number; anulado: number; fuera_cierre: number; creado_en: string | null };

export type CalculoCierre = { esperado: number; cantidad: number; anulados: number; montoAnulado: number };

/** Suma solo los recibos vigentes que entran al cierre (los anulados y los de después del cierre no). */
export function calcularEsperado(recibos: ReciboCierre[]): CalculoCierre {
  const vigentes = recibos.filter((r) => !r.anulado && !r.fuera_cierre);
  const anulados = recibos.filter((r) => r.anulado);
  return {
    esperado: redondear(vigentes.reduce((s, r) => s + r.total, 0)),
    cantidad: vigentes.length,
    anulados: anulados.length,
    montoAnulado: redondear(anulados.reduce((s, r) => s + r.total, 0)),
  };
}

/** Diferencia = entregado − esperado (positivo: sobra; negativo: falta). */
export const diferencia = (esperado: number, entregado: number) => redondear(entregado - esperado);

export function textoDiferencia(dif: number): { texto: string; tono: 'exito' | 'deuda' | 'marca' } {
  if (Math.abs(dif) < 0.005) return { texto: 'Cuadra exacto', tono: 'exito' };
  return dif > 0 ? { texto: 'Sobra', tono: 'marca' } : { texto: 'Falta', tono: 'deuda' };
}

/** Lo entregado por el vendedor: obligatorio, 0 o más. */
export function validarEntregado(texto: string): { monto: number } | { error: string } {
  if (!texto.trim()) return { error: 'Escribe cuánto entregó el vendedor' };
  const monto = leerMonto(texto);
  if (!Number.isFinite(monto) || monto < 0) return { error: 'Escribe un monto válido (0 o más)' };
  return { monto: redondear(monto) };
}

/** RP-04: un recibo del mismo vendedor y día emitido cuando ya hay cierre queda fuera del cierre. */
export const quedaFueraDeCierre = (hayCierre: boolean) => hayCierre;

/** Billetes y monedas de Bolivia para contar la caja. */
export const DENOMINACIONES = [200, 100, 50, 20, 10, 5, 2, 1, 0.5] as const;

/** Total contado desde la cantidad de billetes y monedas. */
export function totalContado(conteo: Record<string, string>): number {
  return redondear(DENOMINACIONES.reduce((s, d) => s + d * (Number(conteo[String(d)]) || 0), 0));
}
