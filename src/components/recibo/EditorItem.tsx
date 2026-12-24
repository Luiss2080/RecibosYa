import { useState } from 'react';
import { View } from 'react-native';

import { formatearMonto, leerMonto, montoParaCampo } from '../../lib/format';
import { importeItem, validarItem, type Item } from '../../lib/recibo';
import { UNIDADES } from '../../ui/categorias';
import { Text } from '../Texto';
import { BotonDegradado, Campo, Chips, HojaApp } from '../ui';

type Props = { inicial: Item | null; visible: boolean; onGuardar: (i: Item) => void; onCerrar: () => void };

type Errores = Partial<Record<'descripcion' | 'cantidad' | 'precio', string>>;

/** Hoja para escribir o ajustar un ítem. Si vino de un producto frecuente, el cambio no toca el producto. */
export function EditorItem({ inicial, visible, onGuardar, onCerrar }: Props) {
  const [descripcion, setDescripcion] = useState(inicial?.descripcion ?? '');
  const [cantidad, setCantidad] = useState(inicial ? montoParaCampo(inicial.cantidad) : '1');
  const [unidad, setUnidad] = useState(inicial?.unidad ?? 'unidad');
  const [precio, setPrecio] = useState(inicial ? montoParaCampo(inicial.precio) : '');
  const [errores, setErrores] = useState<Errores>({});

  function guardar() {
    const r = validarItem({ descripcion, cantidad, precio, unidad });
    if ('error' in r) return setErrores({ [r.campo]: r.error });
    onGuardar({ ...r.item, producto_id: inicial?.producto_id ?? null });
  }

  const vista = importeItem({ cantidad: leerMonto(cantidad) || 0, precio: leerMonto(precio) || 0 });
  const sumar = (d: number) => setCantidad((c) => montoParaCampo(Math.max(1, (leerMonto(c) || 0) + d)));

  return (
    <HojaApp visible={visible} titulo={inicial ? 'Editar ítem' : 'Ítem a mano'} subtitulo={inicial?.producto_id ? 'Cambiarlo aquí no cambia el producto frecuente' : 'Producto o servicio'} onCerrar={onCerrar}>
      <View className="gap-m pt-m">
        <Campo etiqueta="Descripción" icono="create-outline" placeholder="Ej.: Fotocopias a color" value={descripcion} onChangeText={setDescripcion} error={errores.descripcion} maxLength={120} />
        <View className="flex-row items-end gap-s">
          <BotonDegradado texto="" icono="remove" variante="contorno" etiqueta="Restar uno" className="w-[56px]" onPress={() => sumar(-1)} />
          <View className="flex-1">
            <Campo etiqueta="Cantidad" icono="layers-outline" placeholder="1" keyboardType="decimal-pad" value={cantidad} onChangeText={setCantidad} error={errores.cantidad} />
          </View>
          <BotonDegradado texto="" icono="add" variante="contorno" etiqueta="Sumar uno" className="w-[56px]" onPress={() => sumar(1)} />
        </View>
        <Campo etiqueta="Precio unitario" icono="pricetag-outline" placeholder="Ej.: 12" keyboardType="decimal-pad" sufijo="Bs" value={precio} onChangeText={setPrecio} error={errores.precio} />
        <Text className="ml-[4px] text-[13px] font-negrita text-tinta">Unidad</Text>
        <Chips<string> etiqueta="Unidad" deslizable valor={unidad} onCambiar={setUnidad} opciones={UNIDADES.map((u) => ({ valor: u, texto: u }))} />
        <Text className="text-center text-[14px] text-gris">
          Importe: <Text className="font-extra text-tinta">{formatearMonto(vista)}</Text>
        </Text>
        <BotonDegradado texto={inicial ? 'Guardar cambios' : 'Agregar ítem'} icono="checkmark" onPress={guardar} />
      </View>
    </HojaApp>
  );
}
