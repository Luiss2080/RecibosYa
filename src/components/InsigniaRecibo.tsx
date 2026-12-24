import type { Ionicons } from '@expo/vector-icons';

import { ESTADOS, estadoRecibo } from '../lib/recibo';
import { Insignia } from './ui';

const TONO = { vigente: 'exito', anulado: 'peligro', fuera_cierre: 'aviso' } as const;

/** Estado del recibo en píldora: Vigente, Anulado o Después del cierre. */
export function InsigniaRecibo({ r }: { r: { anulado: number; fuera_cierre?: number | null } }) {
  const e = estadoRecibo(r);
  return <Insignia texto={ESTADOS[e].texto} tono={TONO[e]} icono={ESTADOS[e].icono as keyof typeof Ionicons.glyphMap} />;
}
