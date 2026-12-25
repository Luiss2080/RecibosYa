import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { View } from 'react-native';

import { useSesion } from '../src/auth';
import { FilaCliente } from '../src/components/FilaCliente';
import { normalizar } from '../src/components/recibo/SelectorProductos';
import { Aparece, Aviso, BotonRedondo, Buscador, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, Separador, useDialogos, VerMas, type OpcionChip } from '../src/components/ui';
import { cambiarFavorito, listarClientes, type ClienteResumen } from '../src/db/clientes';
import { formatearMonto, hoyISO } from '../src/lib/format';
import { anchoCelda, useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

const TANDA = 60;
type Filtro = 'todos' | 'favoritos' | 'con_compras' | 'sin_compras';
type Orden = 'nombre' | 'comprado' | 'reciente';

const CUMPLE: Record<Filtro, (c: ClienteResumen) => boolean> = {
  todos: () => true,
  favoritos: (c) => !!c.favorito,
  con_compras: (c) => c.recibos > 0,
  sin_compras: (c) => c.recibos === 0,
};

/** Clientes del negocio: buscador, filtros, orden, favoritos y cuánto compró cada uno. */
export default function Clientes() {
  const db = useSQLiteContext();
  const { puede } = useSesion();
  const { opciones: abrir, toast } = useDialogos();
  const { esTablet, columnas, anchoUtil } = useDiseno();
  const [lista, setLista] = useState<ClienteResumen[] | null>(null);
  const [error, setError] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState<Filtro>('todos');
  const [orden, setOrden] = useState<Orden>('nombre');
  const [cuantos, setCuantos] = useState(TANDA);
  const hoy = hoyISO();

  const cargar = useCallback(async () => {
    try {
      setLista(await listarClientes(db));
      setError(false);
    } catch {
      setError(true);
    }
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  function menu(c: ClienteResumen) {
    abrir(c.nombre, [
      { icono: 'person-outline', texto: 'Ver ficha', onPress: () => router.push(`/cliente/${c.id}`) },
      ...(puede('emitir') ? [{ icono: 'receipt-outline' as const, texto: 'Emitir recibo', onPress: () => router.push(`/recibo?clienteId=${c.id}`) }] : []),
      {
        icono: c.favorito ? 'star-outline' : 'star',
        texto: c.favorito ? 'Quitar de favoritos' : 'Marcar como favorito',
        onPress: () =>
          void cambiarFavorito(db, c.id, !c.favorito).then(async () => {
            await cargar();
            toast({ texto: c.favorito ? 'Quitado de favoritos' : 'Agregado a favoritos', icono: 'star', accion: { texto: 'Deshacer', onPress: () => void cambiarFavorito(db, c.id, !!c.favorito).then(cargar) } });
          }),
      },
    ]);
  }

  const visibles = useMemo(() => {
    const q = normalizar(busqueda.trim());
    const porOrden: Record<Orden, (a: ClienteResumen, b: ClienteResumen) => number> = {
      nombre: (a, b) => b.favorito - a.favorito || a.nombre.localeCompare(b.nombre, 'es'),
      comprado: (a, b) => b.comprado - a.comprado,
      reciente: (a, b) => (b.ultima ?? '').localeCompare(a.ultima ?? ''),
    };
    return (lista ?? []).filter((c) => CUMPLE[filtro](c) && (!q || normalizar(c.nombre).includes(q) || (c.telefono ?? '').includes(q))).sort(porOrden[orden]);
  }, [lista, busqueda, filtro, orden]);

  const [clave, setClave] = useState('');
  if (clave !== `${busqueda}|${filtro}|${orden}`) {
    setClave(`${busqueda}|${filtro}|${orden}`);
    setCuantos(TANDA);
  }
  const mostrados = visibles.slice(0, cuantos);
  const verMas = <VerMas restan={visibles.length - mostrados.length} tanda={TANDA} nombre={['cliente', 'clientes']} onPress={() => setCuantos((n) => n + TANDA)} />;
  const contar = (f: Filtro) => lista?.filter(CUMPLE[f]).length;
  const filtros: OpcionChip<Filtro>[] = [
    { valor: 'todos', texto: 'Todos', contador: contar('todos') },
    { valor: 'favoritos', texto: 'Favoritos', icono: 'star', contador: contar('favoritos') },
    { valor: 'con_compras', texto: 'Con compras', contador: contar('con_compras') },
    { valor: 'sin_compras', texto: 'Sin compras', contador: contar('sin_compras') },
  ];
  const comprado = (lista ?? []).reduce((s, c) => s + c.comprado, 0);

  const encabezado = (
    <EncabezadoApp
      titulo="Clientes"
      subtitulo={lista ? `${lista.length} clientes · compraron ${formatearMonto(comprado)}` : 'Tu agenda de clientes'}
      onAtras={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      acciones={puede('alta_cliente') ? <BotonRedondo icono="person-add" etiqueta="Nuevo cliente" onPress={() => router.push('/cliente')} /> : null}
    />
  );

  const fila = (c: ClienteResumen) => <FilaCliente c={c} hoy={hoy} onMenu={() => menu(c)} />;

  return (
    <Pantalla encabezado={encabezado}>
      {lista && lista.length === 0 ? null : (
        <Aparece>
          <Hoja relleno={espacios.l} className="gap-m">
            <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar por nombre o celular" />
            <Chips opciones={filtros} valor={filtro} onCambiar={setFiltro} etiqueta="Filtrar clientes" deslizable />
            <Chips<Orden>
              etiqueta="Ordenar clientes"
              valor={orden}
              onCambiar={setOrden}
              opciones={[
                { valor: 'nombre', texto: 'A-Z', icono: 'text' },
                { valor: 'comprado', texto: 'Más compran', icono: 'cash' },
                { valor: 'reciente', texto: 'Recientes', icono: 'time' },
              ]}
            />
          </Hoja>
        </Aparece>
      )}
      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="Intenta de nuevo." icono="alert-circle-outline" accion="Reintentar" iconoAccion="refresh" onAccion={() => void cargar()} />
      ) : !lista ? (
        <Cargando />
      ) : lista.length === 0 ? (
        <Aviso titulo="Todavía no hay clientes" mensaje="Agrega a tus clientes con su celular y su NIT o CI para emitirles recibos y mandarlos por WhatsApp." imagen={imagenes.vacios.clientes} accion={puede('alta_cliente') ? 'Agregar cliente' : undefined} iconoAccion="person-add" onAccion={() => router.push('/cliente')} />
      ) : visibles.length === 0 ? (
        <Aviso titulo="Sin resultados" mensaje={busqueda ? `No hay clientes que coincidan con «${busqueda}».` : 'Ningún cliente cumple este filtro.'} imagen={filtro === 'favoritos' ? imagenes.vacios.favoritos : imagenes.vacios.busqueda} />
      ) : esTablet ? (
        <View>
          <View className="flex-row flex-wrap gap-m">
            {mostrados.map((c, i) => (
              <Aparece key={c.id} indice={i % TANDA} style={{ width: anchoCelda(anchoUtil, columnas, 12) }}>
                <Hoja relleno={espacios.m}>{fila(c)}</Hoja>
              </Aparece>
            ))}
          </View>
          {verMas}
        </View>
      ) : (
        <Aparece indice={1}>
          <Hoja relleno={espacios.m}>
            {mostrados.map((c, i) => (
              <View key={c.id}>
                {i > 0 ? <Separador /> : null}
                {fila(c)}
              </View>
            ))}
          </Hoja>
          {verMas}
        </Aparece>
      )}
    </Pantalla>
  );
}
