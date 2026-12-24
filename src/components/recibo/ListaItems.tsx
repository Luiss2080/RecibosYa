import { Ionicons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';

import { formatearMonto, montoParaCampo } from '../../lib/format';
import { importeItem, type Item } from '../../lib/recibo';
import { usePaleta } from '../../ui/paleta';
import { Text } from '../Texto';
import { Pulsa, Separador } from '../ui';

type Props = {
  items: Item[];
  /** Sin estos, la lista es solo de lectura (detalle del recibo). */
  onEditar?: (indice: number) => void;
  onQuitar?: (indice: number) => void;
};

/** Ítems del recibo con su importe; tocar uno lo edita. */
export function ListaItems({ items, onEditar, onQuitar }: Props) {
  const pal = usePaleta();
  return (
    <View>
      {items.map((p, i) => (
        <View key={i}>
          {i > 0 ? <Separador /> : null}
          <View className="min-h-[56px] flex-row items-center gap-s">
            <Pulsa
              onPress={onEditar ? () => onEditar(i) : undefined}
              disabled={!onEditar}
              accessibilityLabel={`${p.descripcion}, ${montoParaCampo(p.cantidad)} ${p.unidad ?? ''} por ${formatearMonto(p.precio)}${onEditar ? ', tocar para editar' : ''}`}
              className="flex-1 flex-row items-center gap-m py-s"
            >
              <View className="h-9 min-w-[36px] items-center justify-center rounded-pildora bg-marca-suave px-[8px]">
                <Text className="font-extra text-[13px] text-acento">{montoParaCampo(p.cantidad)}</Text>
              </View>
              <View className="flex-1">
                <Text className="font-negrita text-[14.5px] text-tinta" numberOfLines={2}>
                  {p.descripcion}
                </Text>
                <Text className="text-[12.5px] text-gris">
                  {formatearMonto(p.precio)}
                  {p.unidad && p.unidad !== 'unidad' ? ` por ${p.unidad}` : ' c/u'}
                  {p.producto_id ? ' · frecuente' : ''}
                </Text>
              </View>
              <Text className="font-extra text-[14.5px] text-tinta">{formatearMonto(importeItem(p))}</Text>
            </Pulsa>
            {onQuitar ? (
              <Pressable accessibilityRole="button" accessibilityLabel={`Quitar ${p.descripcion}`} onPress={() => onQuitar(i)} hitSlop={6} className="h-11 w-11 items-center justify-center rounded-pildora bg-peligro-suave">
                <Ionicons name="trash-outline" size={17} color={pal.peligro} />
              </Pressable>
            ) : null}
          </View>
        </View>
      ))}
    </View>
  );
}
