import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { LARGO_PIN } from '../../lib/vendedor';
import { usePaleta } from '../../ui/paleta';
import { Text } from '../Texto';
import { Pulsa } from '../ui';

const TECLAS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'borrar'] as const;

type Props = { valor: string; onCambiar: (v: string) => void; error?: string };

/** Teclado numérico grande para el PIN de 4 dígitos (se usa con una mano en el mostrador). */
export function TecladoPin({ valor, onCambiar, error }: Props) {
  const pal = usePaleta();
  return (
    <View className="items-center gap-l">
      <View className="flex-row gap-m" accessible accessibilityLabel={`PIN: ${valor.length} de ${LARGO_PIN} números`}>
        {Array.from({ length: LARGO_PIN }, (_, i) => (
          <View key={i} className={`h-[18px] w-[18px] rounded-pildora border-2 ${error ? 'border-peligro' : 'border-marca'} ${i < valor.length ? (error ? 'bg-peligro' : 'bg-marca') : ''}`} />
        ))}
      </View>
      {error ? <Text className="text-[13.5px] text-peligro dark:text-peligro-claro">{error}</Text> : null}
      <View className="w-full max-w-[320px] flex-row flex-wrap justify-between gap-y-m">
        {TECLAS.map((t, i) =>
          t === '' ? (
            <View key={i} className="h-[64px] w-[30%]" />
          ) : (
            <Pulsa
              key={i}
              accessibilityLabel={t === 'borrar' ? 'Borrar un número' : t}
              onPress={() => (t === 'borrar' ? onCambiar(valor.slice(0, -1)) : valor.length < LARGO_PIN && onCambiar(valor + t))}
              className="h-[64px] w-[30%] items-center justify-center rounded-tarjeta bg-fondo"
            >
              {t === 'borrar' ? <Ionicons name="backspace-outline" size={26} color={pal.tinta} /> : <Text className="font-extra text-[24px] text-tinta">{t}</Text>}
            </Pulsa>
          ),
        )}
      </View>
    </View>
  );
}
