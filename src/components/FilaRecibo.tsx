import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import type { Recibo } from '../db/recibos';
import { fechaAmigable } from '../lib/fechas';
import { formatearMonto } from '../lib/format';
import { numeroRecibo, textoMedio } from '../lib/recibo';
import { usePaleta } from '../ui/paleta';
import { InsigniaRecibo } from './InsigniaRecibo';
import { Text } from './Texto';
import { Pulsa } from './ui';

type Props = { r: Recibo; prefijo: string; hoy: string; oculto?: boolean; onPress: () => void; onLongPress?: () => void; conFecha?: boolean };

/** Un recibo en las listas: número, cliente, vendedor, medio, total y estado. */
export function FilaRecibo({ r, prefijo, hoy, oculto, onPress, onLongPress, conFecha = true }: Props) {
  const pal = usePaleta();
  const anulado = !!r.anulado;
  const num = numeroRecibo(r.numero, prefijo);
  const detalle = [conFecha ? `${fechaAmigable(r.fecha, hoy)} ${r.hora ?? ''}`.trim() : r.hora, r.vendedor ?? r.emisor, textoMedio(r.medio)].filter(Boolean).join(' · ');
  return (
    <Pulsa
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityHint={onLongPress ? 'Mantén presionado para ver más opciones' : undefined}
      accessibilityLabel={`${r.tipo === 'nota' ? 'Nota de venta' : 'Recibo'} ${num}, ${r.cliente ?? 'Consumidor final'}, ${oculto ? 'monto oculto' : formatearMonto(r.total)}${anulado ? ', anulado' : ''}`}
      className="min-h-[64px] flex-row items-center gap-m py-s"
    >
      <View className={`h-11 w-11 items-center justify-center rounded-icono ${anulado ? 'bg-peligro-suave' : 'bg-marca-suave'}`}>
        <Ionicons name={r.tipo === 'nota' ? 'document-text' : 'receipt'} size={20} color={anulado ? pal.peligro : pal.acento} />
      </View>
      <View className="flex-1 gap-[2px]">
        <View className="flex-row items-center gap-s">
          <Text className="font-extra text-[13px] text-acento">{num}</Text>
          {anulado || r.fuera_cierre ? <InsigniaRecibo r={r} /> : null}
        </View>
        <Text className="font-extra text-[15px] text-tinta" numberOfLines={1}>
          {r.cliente ?? 'Consumidor final'}
        </Text>
        <Text className="text-[12.5px] text-gris" numberOfLines={1}>
          {detalle}
        </Text>
      </View>
      <Text className={`font-extra text-[15.5px] ${anulado ? 'text-gris line-through' : 'text-tinta'}`}>{oculto ? '•••' : formatearMonto(r.total)}</Text>
    </Pulsa>
  );
}
