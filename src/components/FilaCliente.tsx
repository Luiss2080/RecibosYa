import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { View } from 'react-native';

import type { ClienteResumen } from '../db/clientes';
import { diasEntre, hace } from '../lib/fechas';
import { formatearMonto } from '../lib/format';
import { mostrarTelefono } from '../lib/mensajes';
import { usePaleta } from '../ui/paleta';
import { Text } from './Texto';
import { Avatar, Pulsa } from './ui';

/** Un cliente en la lista: recibos, NIT/CI, última compra y lo comprado. */
export function FilaCliente({ c, hoy, onMenu }: { c: ClienteResumen; hoy: string; onMenu?: () => void }) {
  const pal = usePaleta();
  const detalle = c.recibos
    ? `${c.recibos} ${c.recibos === 1 ? 'compra' : 'compras'}${c.ultima ? ` · última ${hace(diasEntre(c.ultima, hoy))}` : ''}`
    : [c.documento ? `NIT/CI ${c.documento}` : null, c.telefono ? mostrarTelefono(c.telefono) : null].filter(Boolean).join(' · ') || 'Sin compras';
  return (
    <Pulsa
      onPress={() => router.push(`/cliente/${c.id}`)}
      onLongPress={onMenu}
      accessibilityHint={onMenu ? 'Mantén presionado para ver más opciones' : undefined}
      accessibilityLabel={`${c.nombre}${c.comprado > 0 ? `, compró ${formatearMonto(c.comprado)}` : ''}`}
      className="min-h-[64px] flex-row items-center gap-m py-m"
    >
      <Avatar nombre={c.nombre} />
      <View className="flex-1 gap-[3px]">
        <View className="flex-row items-center gap-s">
          <Text className="shrink font-extra text-[15.5px] text-tinta" numberOfLines={1}>
            {c.nombre}
          </Text>
          {c.favorito ? <Ionicons name="star" size={15} color={pal.aviso} accessibilityLabel="Favorito" /> : null}
        </View>
        <Text className="text-[12.5px] text-gris" numberOfLines={1}>
          {detalle}
        </Text>
      </View>
      {c.comprado > 0 ? (
        <View className="items-end">
          <Text className="font-extra text-[15px] text-tinta">{formatearMonto(c.comprado)}</Text>
          <Text className="text-[11.5px] text-gris">comprado</Text>
        </View>
      ) : null}
    </Pulsa>
  );
}
