import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Aparece, BotonDegradado, Campo, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, TituloSeccion, useDialogos } from '../src/components/ui';
import { borrarProducto, guardarProducto, obtenerProducto, productoConNombre, type Producto } from '../src/db/productos';
import { montoParaCampo } from '../src/lib/format';
import { validarMonto, validarNombre } from '../src/lib/validacion';
import { CATEGORIAS, UNIDADES } from '../src/ui/categorias';
import { imagenCategoria } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

const AVISO_PRECIO = 'Cambiar el precio no modifica los recibos ya emitidos.';

/** Alta y edición de un producto frecuente. Cambiar el precio no toca recibos emitidos. */
export default function ProductoFormulario() {
  const db = useSQLiteContext();
  const { avisar, confirmar } = useDialogos();
  const params = useLocalSearchParams<{ id?: string }>();
  const id = params.id ? Number(params.id) : undefined;
  const [original, setOriginal] = useState<Producto | null>(null);
  const [cargando, setCargando] = useState(id != null);
  const [nombre, setNombre] = useState('');
  const [precio, setPrecio] = useState('');
  const [unidad, setUnidad] = useState<string>('unidad');
  const [categoria, setCategoria] = useState<string>('abarrotes');
  const [errores, setErrores] = useState<{ nombre?: string; precio?: string }>({});
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (id == null) return;
    void obtenerProducto(db, id).then((i) => {
      setOriginal(i);
      if (i) {
        setNombre(i.nombre);
        setPrecio(montoParaCampo(i.precio));
        setUnidad(i.unidad ?? 'unidad');
        setCategoria(i.categoria);
      }
      setCargando(false);
    });
  }, [db, id]);

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/productos'));

  async function guardar() {
    const e: typeof errores = {};
    const eN = validarNombre(nombre, { minimo: 2, maximo: 80 });
    if (eN) e.nombre = eN;
    const rP = validarMonto(precio, { maximo: 1000000 });
    if ('error' in rP) e.precio = rP.error;
    if (!eN && (await productoConNombre(db, nombre, id))) e.nombre = 'Ya hay un producto con ese nombre';
    setErrores(e);
    if (Object.keys(e).length || 'error' in rP) return;
    setGuardando(true);
    try {
      await guardarProducto(db, { nombre, precio: rP.valor, unidad, categoria }, id);
      if (original && original.precio !== rP.valor && original.usos) await avisar({ titulo: 'Precio actualizado', mensaje: AVISO_PRECIO, tipo: 'exito' });
      volver();
    } catch {
      void avisar({ titulo: 'No se pudo guardar. Intenta de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  async function borrar() {
    if (!original) return;
    const ok = await confirmar({
      titulo: `¿Borrar «${original.nombre}»?`,
      mensaje: `¿Seguro que quieres borrarlo? Esta acción no se puede deshacer.${original.usos ? ' Los recibos que lo usan conservan su detalle y precio.' : ''}`,
      icono: 'trash-outline',
      textoAceptar: 'Borrar',
      peligro: true,
    });
    if (!ok) return;
    await borrarProducto(db, original.id);
    volver();
  }

  const encabezado = <EncabezadoApp titulo={id != null ? 'Editar producto' : 'Nuevo producto'} subtitulo="Aparece en Frecuentes al emitir" onAtras={volver} />;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla encabezado={encabezado} pie={<BotonDegradado texto={id != null ? 'Guardar cambios' : 'Guardar producto'} icono="checkmark" onPress={() => void guardar()} cargando={guardando} deshabilitado={cargando} />}>
        {cargando ? (
          <Cargando filas={3} />
        ) : (
          <>
            <Aparece>
              <Hoja relleno={espacios.xl} curva className="gap-l">
                <View className="h-[96px] w-[96px] items-center justify-center self-center rounded-tarjeta bg-marca-suave">
                  <Image source={imagenCategoria(categoria)} style={{ width: 84, height: 84 }} accessibilityIgnoresInvertColors />
                </View>
                <Campo etiqueta="Nombre" icono="pricetag" placeholder="Ej.: Cuaderno de 100 hojas" value={nombre} onChangeText={setNombre} error={errores.nombre} maxLength={80} />
                <Campo etiqueta="Precio" icono="cash-outline" placeholder="0" keyboardType="decimal-pad" sufijo="Bs" value={precio} onChangeText={setPrecio} error={errores.precio} ayuda={original?.usos ? AVISO_PRECIO : undefined} />
              </Hoja>
            </Aparece>
            <Aparece indice={1}>
              <Hoja relleno={espacios.xl} className="gap-m">
                <TituloSeccion titulo="Unidad y categoría" />
                <Text className="ml-[4px] text-[13px] font-negrita text-tinta">Se cobra por</Text>
                <Chips<string> etiqueta="Unidad" deslizable valor={unidad} onCambiar={setUnidad} opciones={UNIDADES.map((u) => ({ valor: u, texto: u }))} />
                <Text className="ml-[4px] text-[13px] font-negrita text-tinta">Categoría</Text>
                <Chips<string> etiqueta="Categoría" valor={categoria} onCambiar={setCategoria} opciones={CATEGORIAS.map((c) => ({ valor: c.valor as string, texto: c.texto, icono: c.icono }))} />
              </Hoja>
            </Aparece>
            {original ? (
              <Aparece indice={2}>
                <BotonDegradado texto="Borrar producto" icono="trash-outline" variante="peligro" onPress={() => void borrar()} />
              </Aparece>
            ) : null}
          </>
        )}
      </Pantalla>
    </KeyboardAvoidingView>
  );
}
