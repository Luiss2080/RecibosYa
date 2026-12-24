import type { Aviso } from './avisos';

/** Horas posibles para el aviso diario local. */
export const HORAS_AVISO = [8, 13, 19] as const;
export type HoraAviso = (typeof HORAS_AVISO)[number];

/** Texto del aviso diario según lo pendiente (sin nombres: se ve en la pantalla bloqueada). */
export function textoAvisoDiario(avisos: Pick<Aviso, 'tipo'>[]): { titulo: string; cuerpo: string } {
  const contar = (t: Aviso['tipo']) => avisos.filter((a) => a.tipo === t).length;
  const cierres = contar('cierre_pendiente');
  const faltas = contar('diferencia');
  const fuera = contar('fuera_cierre');
  const partes: string[] = [];
  if (cierres) partes.push(`${cierres} ${cierres === 1 ? 'cierre pendiente' : 'cierres pendientes'}`);
  if (faltas) partes.push(`${faltas} ${faltas === 1 ? 'cierre con faltante' : 'cierres con faltante'}`);
  if (fuera) partes.push(`${fuera} con recibos después del cierre`);
  if (!partes.length) return { titulo: 'Todo al día', cuerpo: 'Abre RecibosYa para emitir los recibos de hoy.' };
  const lista = partes.length > 1 ? `${partes.slice(0, -1).join(', ')} y ${partes[partes.length - 1]}` : partes[0];
  return { titulo: 'Para hoy', cuerpo: `Tienes ${lista}. Toca para ver los avisos.` };
}

/** Lee la hora guardada; cualquier otro valor vuelve a las 19. */
export function leerHoraAviso(texto: string | undefined): HoraAviso {
  const n = Number(texto);
  return (HORAS_AVISO as readonly number[]).includes(n) ? (n as HoraAviso) : 19;
}
