import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { formatearMonto } from '../../lib/format';
import { DENOMINACIONES, totalContado } from '../../lib/cierre';
import { usePaleta } from '../../ui/paleta';
import { Text } from '../Texto';
import { BotonDegradado, HojaApp } from '../ui';

type Props = { visible: boolean; onUsar: (total: number) => void; onCerrar: () => void };

/** Cuenta billetes y monedas para llenar «Entregado» sin calcular a mano. */
export function ContarCaja({ visible, onUsar, onCerrar }: Props) {
  const pal = usePaleta();
  const [conteo, setConteo] = useState<Record<string, string>>({});
  const total = totalContado(conteo);
  return (
    <HojaApp visible={visible} titulo="Contar la caja" subtitulo="Escribe cuántos billetes y monedas hay" onCerrar={onCerrar}>
      <View className="flex-row flex-wrap justify-between gap-y-s pt-m">
        {DENOMINACIONES.map((d) => (
          <View key={d} className="w-[48%] flex-row items-center gap-s rounded-pildora bg-fondo px-m py-[6px]">
            <Text className="w-[64px] font-extra text-[14.5px] text-tinta">{d < 1 ? '50 ctv' : `${d} Bs`}</Text>
            <TextInput
              accessibilityLabel={`Cantidad de ${d < 1 ? 'monedas de 50 centavos' : `${d} bolivianos`}`}
              keyboardType="number-pad"
              placeholder="0"
              placeholderTextColor={pal.gris}
              value={conteo[String(d)] ?? ''}
              onChangeText={(t) => setConteo((c) => ({ ...c, [String(d)]: t.replace(/\D/g, '').slice(0, 4) }))}
              className="h-[40px] flex-1 text-right font-negrita text-[16px] text-tinta"
            />
          </View>
        ))}
      </View>
      <View className="mt-m flex-row items-center justify-between">
        <Text className="text-[14px] text-gris">Total contado</Text>
        <Text className="font-extra text-[22px] text-acento">{formatearMonto(total)}</Text>
      </View>
      <BotonDegradado texto="Usar este total" icono="checkmark" className="mt-m" onPress={() => onUsar(total)} />
    </HojaApp>
  );
}
