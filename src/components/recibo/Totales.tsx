import { View } from 'react-native';

import { formatearMonto } from '../../lib/format';
import type { Totales as DatosTotales } from '../../lib/recibo';
import { Text } from '../Texto';
import { ContadorMonto } from '../ui';

/** Subtotal, descuento y total del recibo (calculados desde los ítems, RB-05). */
export function Totales({ t, animar }: { t: DatosTotales; animar?: boolean }) {
  const linea = (etiqueta: string, valor: string) => (
    <View className="flex-row justify-between py-[3px]" accessible accessibilityLabel={`${etiqueta}: ${valor}`}>
      <Text className="text-[14px] text-gris">{etiqueta}</Text>
      <Text className="font-negrita text-[14px] text-tinta">{valor}</Text>
    </View>
  );
  return (
    <View className="gap-xs">
      {t.descuento > 0 ? (
        <>
          {linea('Subtotal', formatearMonto(t.subtotal))}
          {linea('Descuento', `-${formatearMonto(t.descuento)}`)}
        </>
      ) : null}
      <View className="mt-xs flex-row items-center justify-between rounded-pildora bg-marca-suave px-l py-m">
        <Text className="font-extra text-[16px] text-tinta">Total</Text>
        {animar ? <ContadorMonto valor={t.total} className="font-extra text-[20px] text-acento" /> : <Text className="font-extra text-[20px] text-acento">{formatearMonto(t.total)}</Text>}
      </View>
    </View>
  );
}
