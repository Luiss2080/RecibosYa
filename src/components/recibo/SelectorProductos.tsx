import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Image, View } from 'react-native';

import type { Producto } from '../../db/productos';
import { formatearMonto } from '../../lib/format';
import { CATEGORIAS } from '../../ui/categorias';
import { imagenCategoria } from '../../ui/imagenes';
import { usePaleta } from '../../ui/paleta';
import { Text } from '../Texto';
import { Buscador, Chips, HojaApp, Pulsa, Separador, type OpcionChip } from '../ui';

/** Minúsculas y sin tildes, para buscar. */
export const normalizar = (t: string) =>
  t
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

type Props = { visible: boolean; productos: Producto[]; elegidos: Map<number, number>; onElegir: (p: Producto) => void; onCerrar: () => void };

/** Hoja de productos frecuentes dentro del recibo: favoritos y más usados primero; tocar suma uno. */
export function SelectorProductos({ visible, productos, elegidos, onElegir, onCerrar }: Props) {
  const pal = usePaleta();
  const [buscar, setBuscar] = useState('');
  const [rubro, setRubro] = useState('todos');

  const filtrados = useMemo(() => {
    const q = normalizar(buscar.trim());
    return productos.filter((p) => (rubro === 'todos' || (rubro === 'favoritos' ? !!p.favorito : p.categoria === rubro)) && (!q || normalizar(p.nombre).includes(q)));
  }, [productos, rubro, buscar]);

  const rubros: OpcionChip<string>[] = [
    { valor: 'todos', texto: 'Todos' },
    { valor: 'favoritos', texto: 'Favoritos', icono: 'star' },
    ...CATEGORIAS.filter((c) => productos.some((p) => p.categoria === c.valor)).map((c) => ({ valor: c.valor as string, texto: c.texto })),
  ];

  return (
    <HojaApp visible={visible} titulo="Productos frecuentes" subtitulo="Toca para sumar uno; ajusta la cantidad después" onCerrar={onCerrar}>
      <View className="gap-m pt-m">
        <Buscador valor={buscar} onCambiar={setBuscar} placeholder="Buscar producto" />
        <Chips<string> etiqueta="Rubro" deslizable valor={rubro} onCambiar={setRubro} opciones={rubros} />
        {productos.length === 0 ? <Text className="text-[13.5px] text-gris">Todavía no tienes productos frecuentes. Escribe el ítem a mano o cárgalos desde «Productos».</Text> : null}
        {productos.length > 0 && filtrados.length === 0 ? <Text className="text-[13.5px] text-gris">No hay productos con ese nombre.</Text> : null}
        <View>
          {filtrados.map((p, k) => {
            const veces = elegidos.get(p.id);
            return (
              <View key={p.id}>
                {k > 0 ? <Separador /> : null}
                <Pulsa onPress={() => onElegir(p)} accessibilityLabel={`Agregar ${p.nombre}, ${formatearMonto(p.precio)} por ${p.unidad ?? 'unidad'}`} className="min-h-[60px] flex-row items-center gap-m py-s">
                  <View className="h-11 w-11 items-center justify-center overflow-hidden rounded-icono bg-marca-suave">
                    <Image source={imagenCategoria(p.categoria)} style={{ width: 40, height: 40 }} accessibilityIgnoresInvertColors />
                  </View>
                  <View className="flex-1">
                    <Text className="font-negrita text-[14.5px] text-tinta" numberOfLines={2}>
                      {p.nombre}
                    </Text>
                    <Text className="text-[12.5px] text-gris">
                      {formatearMonto(p.precio)} por {p.unidad ?? 'unidad'}
                      {p.usos ? ` · ${p.usos} ${p.usos === 1 ? 'venta' : 'ventas'}` : ''}
                    </Text>
                  </View>
                  {p.favorito ? <Ionicons name="star" size={16} color={pal.aviso} /> : null}
                  {veces ? (
                    <View className="h-[24px] min-w-[24px] items-center justify-center rounded-pildora bg-marca-secundario px-[6px]">
                      <Text className="font-extra text-[12px] text-white">{veces}</Text>
                    </View>
                  ) : (
                    <Ionicons name="add-circle" size={26} color={pal.acento} />
                  )}
                </Pulsa>
              </View>
            );
          })}
        </View>
      </View>
    </HojaApp>
  );
}
