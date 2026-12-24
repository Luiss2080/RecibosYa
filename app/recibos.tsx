import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { useSesion } from '../src/auth';
import { FilaRecibo } from '../src/components/FilaRecibo';
import { Text } from '../src/components/Texto';
import { useNegocio } from '../src/components/useNegocio';
import { usePdf } from '../src/components/usePdf';
import { useWhatsApp } from '../src/components/useWhatsApp';
import { Aparece, Aviso, BotonRedondo, Buscador, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, Separador, useDialogos, VerMas } from '../src/components/ui';
import { buscarRecibos, contarPorFiltro, contarRecibos, FILTROS, PAGINA, recibosParaCsv, type Filtro, type Orden } from '../src/db/listados';
import type { Recibo } from '../src/db/recibos';
import { compartirTexto } from '../src/lib/archivos';
import { csvRecibos } from '../src/lib/documentos';
import { tituloDia } from '../src/lib/fechas';
import { numeroRecibo } from '../src/lib/recibo';
import { formatearMonto, hoyISO } from '../src/lib/format';
import { useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';

const esFiltro = (v: unknown): v is Filtro => FILTROS.some((f) => f.valor === v);

/** Historial: chips por tipo y estado con contador, buscador, orden, agrupado por día, «Ver más» y CSV (HU-04). */
export default function Recibos() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { puede } = useSesion();
  const { opciones, avisar } = useDialogos();
  const { esTablet } = useDiseno();
  const whatsapp = useWhatsApp();
  const pdf = usePdf();
  const prefijo = useNegocio()?.prefijo ?? 'R';
  const param = useLocalSearchParams<{ filtro?: string }>().filtro;
  const hoy = hoyISO();
  const [filtro, setFiltro] = useState<Filtro>(esFiltro(param) ? param : 'todos');
  const [texto, setTexto] = useState('');
  const [buscado, setBuscado] = useState('');
  const [orden, setOrden] = useState<Orden>('recientes');
  const [lista, setLista] = useState<Recibo[] | null>(null);
  const [cuenta, setCuenta] = useState<{ cantidad: number; total: number } | null>(null);
  const [contadores, setContadores] = useState<Record<Filtro, number> | null>(null);
  const [cargandoMas, setCargandoMas] = useState(false);
  const [error, setError] = useState(false);
  const [refrescando, setRefrescando] = useState(false);

  // Espera a que dejes de escribir para buscar.
  useEffect(() => {
    const t = setTimeout(() => setBuscado(texto), 250);
    return () => clearTimeout(t);
  }, [texto]);

  const cargar = useCallback(async () => {
    try {
      const b = { filtro, texto: buscado };
      const [primera, c, n] = await Promise.all([buscarRecibos(db, { ...b, orden, limite: PAGINA }), contarRecibos(db, b), contarPorFiltro(db)]);
      setLista(primera);
      setCuenta(c);
      setContadores(n);
      setError(false);
    } catch (e) {
      console.error(e);
      setError(true);
    }
  }, [db, filtro, buscado, orden]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  async function verMas() {
    if (!lista || cargandoMas) return;
    setCargandoMas(true);
    try {
      const mas = await buscarRecibos(db, { filtro, texto: buscado, orden, limite: PAGINA, desde: lista.length });
      setLista((l) => [...(l ?? []), ...mas]);
    } catch {
      void avisar({ titulo: 'No se pudieron traer más recibos', mensaje: 'Intenta de nuevo.', tipo: 'error' });
    } finally {
      setCargandoMas(false);
    }
  }

  const grupos = useMemo(() => {
    const filas = lista ?? [];
    if (orden === 'monto') return [{ dia: null as string | null, filas }];
    const g: { dia: string | null; filas: Recibo[] }[] = [];
    for (const c of filas) {
      const ultimo = g[g.length - 1];
      if (ultimo && ultimo.dia === c.fecha) ultimo.filas.push(c);
      else g.push({ dia: c.fecha, filas: [c] });
    }
    return g;
  }, [lista, orden]);

  async function compartir() {
    if (!cuenta?.cantidad) return void avisar({ titulo: 'No hay recibos para compartir', tipo: 'info' });
    // El CSV lleva todo lo filtrado, no solo lo que ya se ve en pantalla.
    const todas = await recibosParaCsv(db, { filtro, texto: buscado });
    try {
      await compartirTexto(`recibosya-recibos-${hoy}.csv`, csvRecibos(todas, prefijo), 'text/csv');
    } catch (e) {
      void avisar({ titulo: 'No se pudo compartir', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    }
  }

  function menu(r: Recibo) {
    opciones(`${numeroRecibo(r.numero, prefijo)} · ${r.cliente ?? 'Consumidor final'}`, [
      { icono: 'open-outline', texto: 'Abrir', onPress: () => router.push(`/recibo/${r.id}`) },
      { icono: 'document-text-outline', texto: 'Compartir PDF', onPress: () => void pdf.compartir(r) },
      { icono: 'logo-whatsapp', texto: 'Escribir por WhatsApp', onPress: () => whatsapp.elegir(r) },
      ...(puede('emitir') ? [{ icono: 'copy-outline' as const, texto: 'Emitir uno igual', onPress: () => router.push(`/recibo?duplicar=${r.id}`) }] : []),
      ...(r.cliente_id ? [{ icono: 'person-outline' as const, texto: 'Ver cliente', onPress: () => router.push(`/cliente/${r.cliente_id}`) }] : []),
    ]);
  }

  function menuOrden() {
    opciones('Ordenar', [
      { icono: 'arrow-down', texto: 'Más recientes primero', elegida: orden === 'recientes', onPress: () => setOrden('recientes') },
      { icono: 'arrow-up', texto: 'Más antiguos primero', elegida: orden === 'antiguos', onPress: () => setOrden('antiguos') },
      { icono: 'cash', texto: 'Monto más alto primero', elegida: orden === 'monto', onPress: () => setOrden('monto') },
    ]);
  }

  const encabezado = (
    <EncabezadoApp
      titulo="Recibos"
      subtitulo={cuenta ? (cuenta.cantidad === 1 ? '1 documento' : `${cuenta.cantidad} documentos`) : 'Recibos y notas de venta'}
      onAtras={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      acciones={
        <>
          <BotonRedondo icono="swap-vertical" etiqueta="Ordenar" onPress={menuOrden} />
          {puede('ver_reportes') ? <BotonRedondo icono="share-outline" etiqueta="Compartir como CSV" onPress={() => void compartir()} /> : null}
        </>
      }
    />
  );

  const restan = (cuenta?.cantidad ?? 0) - (lista?.length ?? 0);

  return (
    <Pantalla
      encabezado={encabezado}
      barra="recibos"
      refreshControl={
        <RefreshControl
          refreshing={refrescando}
          onRefresh={async () => {
            setRefrescando(true);
            await cargar();
            setRefrescando(false);
          }}
          tintColor={pal.acento}
        />
      }
    >
      <Aparece>
        <Hoja className="gap-m">
          <Buscador valor={texto} onCambiar={setTexto} placeholder="Buscar cliente, NIT, concepto o número" />
          <Chips<Filtro> etiqueta="Filtrar por tipo y estado" deslizable valor={filtro} onCambiar={setFiltro} opciones={FILTROS.map((f) => ({ ...f, contador: contadores?.[f.valor] }))} />
        </Hoja>
      </Aparece>

      {lista && lista.length > 0 && cuenta ? (
        <Aparece indice={1}>
          <Total etiqueta={`Total vigente de ${cuenta.cantidad} ${cuenta.cantidad === 1 ? 'documento' : 'documentos'}`} valor={cuenta.total} color="text-tinta" />
        </Aparece>
      ) : null}

      {error ? (
        <Aviso titulo="No se pudo leer la lista" mensaje="Toca Reintentar o vuelve a abrir la pantalla." icono="cloud-offline-outline" accion="Reintentar" iconoAccion="refresh" onAccion={() => void cargar()} />
      ) : !lista ? (
        <Cargando filas={6} />
      ) : lista.length === 0 ? (
        <Aviso
          titulo={buscado || filtro !== 'todos' ? 'No hay coincidencias' : 'Todavía no hay recibos'}
          mensaje={buscado || filtro !== 'todos' ? 'Prueba con otro filtro o quita la búsqueda.' : 'Emite el primero con el botón Emitir.'}
          imagen={buscado || filtro !== 'todos' ? imagenes.vacios.busqueda : imagenes.vacios.recibos}
          accion={buscado || filtro !== 'todos' ? undefined : 'Emitir recibo'}
          iconoAccion="add-circle"
          onAccion={() => router.push('/recibo')}
        />
      ) : (
        grupos.map((g, gi) => (
          <Aparece key={(g.dia ?? 'monto') + gi} indice={gi + 2} className="gap-s">
            {g.dia ? (
              <View className="flex-row items-center justify-between px-xs">
                <Text className="font-extra text-[14px] text-tinta">{tituloDia(g.dia, hoy)}</Text>
                <Text className="text-[12.5px] text-gris">{`${g.filas.length} · ${formatearMonto(g.filas.reduce((a, x) => a + (x.anulado ? 0 : x.total), 0))}`}</Text>
              </View>
            ) : null}
            <Hoja relleno={12} className={esTablet ? 'flex-row flex-wrap' : ''}>
              {g.filas.map((c, i) => (
                <View key={c.id} className={esTablet ? 'w-1/2 px-s' : ''}>
                  {i > 0 && !(esTablet && i < 2) ? <Separador /> : null}
                  <FilaRecibo r={c} prefijo={prefijo} hoy={hoy} conFecha={!g.dia} onPress={() => router.push(`/recibo/${c.id}`)} onLongPress={() => menu(c)} />
                </View>
              ))}
            </Hoja>
          </Aparece>
        ))
      )}
      {lista && !error ? <VerMas restan={restan} tanda={PAGINA} nombre={['recibo', 'recibos']} cargando={cargandoMas} onPress={() => void verMas()} /> : null}
      {lista && lista.length > 0 ? <Text className="text-center text-[12.5px] text-gris">Mantén presionado un recibo para ver más opciones.</Text> : null}
    </Pantalla>
  );
}

function Total({ etiqueta, valor, color }: { etiqueta: string; valor: number; color: string }) {
  return (
    <Hoja className="flex-1" relleno={14}>
      <Text className="text-[12.5px] text-gris">{etiqueta}</Text>
      <Text className={`font-extra text-[18px] ${color}`} numberOfLines={1} adjustsFontSizeToFit>
        {formatearMonto(valor)}
      </Text>
    </Hoja>
  );
}
