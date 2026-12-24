import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { View } from 'react-native';

import { Text } from '../src/components/Texto';
import { normalizar } from '../src/components/recibo/SelectorProductos';
import { Aparece, Aviso, BotonDegradado, BotonRedondo, Buscador, Cargando, Chips, EncabezadoApp, Hoja, OpcionHoja, Pantalla, Separador, useDialogos } from '../src/components/ui';
import { cambiarActivoProducto, cambiarFavoritoProducto, cargarProductosSugeridos, listarProductos, type Producto } from '../src/db/productos';
import { formatearMonto } from '../src/lib/format';
import { CATEGORIAS, nombreCategoria } from '../src/ui/categorias';
import { useDiseno } from '../src/ui/diseno';
import { imagenCategoria, imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

/** Productos frecuentes (F1-T3): con precio y categoría, para emitir con un toque. */
export default function Productos() {
  const db = useSQLiteContext();
  const { avisar, opciones, toast } = useDialogos();
  const { esTablet } = useDiseno();
  const [lista, setLista] = useState<Producto[] | null>(null);
  const [buscar, setBuscar] = useState('');
  const [rubro, setRubro] = useState('todos');
  const [verPausados, setVerPausados] = useState(false);

  const cargar = useCallback(async () => setLista(await listarProductos(db, { inactivos: true })), [db]);
  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const visibles = useMemo(() => {
    const q = normalizar(buscar.trim());
    return (lista ?? []).filter((i) => (verPausados ? !i.activo : !!i.activo) && (rubro === 'todos' || i.categoria === rubro) && (!q || normalizar(i.nombre).includes(q)));
  }, [lista, buscar, rubro, verPausados]);

  async function sugerido() {
    const n = await cargarProductosSugeridos(db);
    await cargar();
    void avisar({ titulo: 'Productos cargados', mensaje: `Se agregaron ${n} productos de ejemplo. Ajusta los precios a los tuyos.`, tipo: 'exito' });
  }

  function menu(i: Producto) {
    opciones(i.nombre, [
      { icono: 'create-outline', texto: 'Editar', onPress: () => router.push(`/producto?id=${i.id}`) },
      { icono: i.favorito ? 'star' : 'star-outline', texto: i.favorito ? 'Quitar de favoritos' : 'Marcar como favorito', onPress: () => void cambiarFavoritoProducto(db, i.id, !i.favorito).then(cargar) },
      {
        icono: i.activo ? 'pause-circle-outline' : 'play-circle-outline',
        texto: i.activo ? 'Pausar (no aparece al emitir)' : 'Volver a usar',
        onPress: () =>
          void cambiarActivoProducto(db, i.id, !i.activo).then(async () => {
            await cargar();
            toast({ texto: i.activo ? 'Producto pausado' : 'Producto activo', icono: 'pricetag', accion: { texto: 'Deshacer', onPress: () => void cambiarActivoProducto(db, i.id, !!i.activo).then(cargar) } });
          }),
      },
    ]);
  }

  const activos = (lista ?? []).filter((i) => i.activo);
  const pausados = (lista ?? []).length - activos.length;
  const encabezado = (
    <EncabezadoApp
      titulo="Productos frecuentes"
      subtitulo={lista ? `${activos.length} productos para emitir rápido` : 'Con precio y categoría'}
      onAtras={() => (router.canGoBack() ? router.back() : router.replace('/ajustes'))}
      acciones={<BotonRedondo icono="add" etiqueta="Nuevo producto" onPress={() => router.push('/producto')} />}
    />
  );

  return (
    <Pantalla encabezado={encabezado}>
      {!lista ? (
        <Cargando />
      ) : lista.length === 0 ? (
        <>
          <Aviso titulo="Todavía no hay productos" mensaje="Guarda lo que más vendes para agregarlo al recibo con un toque. Puedes empezar con productos de ejemplo." imagen={imagenes.vacios.productos} accion="Cargar productos de ejemplo" iconoAccion="sparkles" onAccion={() => void sugerido()} />
          <BotonDegradado texto="Agregar un producto" icono="add" variante="contorno" onPress={() => router.push('/producto')} />
        </>
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.l} className="gap-m">
              <Buscador valor={buscar} onCambiar={setBuscar} placeholder="Buscar producto" />
              <Chips<string>
                etiqueta="Filtrar por categoría"
                deslizable
                valor={rubro}
                onCambiar={setRubro}
                opciones={[{ valor: 'todos', texto: 'Todos', contador: activos.length }, ...CATEGORIAS.filter((c) => lista.some((i) => i.categoria === c.valor)).map((c) => ({ valor: c.valor as string, texto: c.texto, contador: activos.filter((i) => i.categoria === c.valor).length }))]}
              />
              {pausados ? <Chips<string> etiqueta="Ver pausados" valor={verPausados ? 'si' : 'no'} onCambiar={(v) => setVerPausados(v === 'si')} opciones={[{ valor: 'no', texto: 'En uso' }, { valor: 'si', texto: 'Pausados', contador: pausados }]} /> : null}
              <Text className="text-[12.5px] text-gris">Cambiar un precio no modifica los recibos ya emitidos.</Text>
            </Hoja>
          </Aparece>
          {visibles.length === 0 ? (
            <Aviso titulo="Sin resultados" mensaje="No hay productos con ese nombre o en esa categoría." imagen={imagenes.vacios.busqueda} />
          ) : (
            <Aparece indice={1}>
              <Hoja relleno={espacios.m} className={esTablet ? 'flex-row flex-wrap' : ''}>
                {visibles.map((i, k) => (
                  <View key={i.id} className={esTablet ? 'w-1/2 px-s' : ''}>
                    {k > 0 && !(esTablet && k < 2) ? <Separador /> : null}
                    <OpcionHoja
                      icono={i.favorito ? "star" : "pricetag"}
                      imagen={imagenCategoria(i.categoria)}
                      texto={i.nombre}
                      detalle={`${i.favorito ? 'Favorito · ' : ''}${nombreCategoria(i.categoria)} · por ${i.unidad ?? 'unidad'}${i.usos ? ` · usado ${i.usos} ${i.usos === 1 ? 'vez' : 'veces'}` : ''}`}
                      derecha={<Text className="font-extra text-[15px] text-acento">{formatearMonto(i.precio)}</Text>}
                      onPress={() => menu(i)}
                    />
                  </View>
                ))}
              </Hoja>
            </Aparece>
          )}
        </>
      )}
    </Pantalla>
  );
}
