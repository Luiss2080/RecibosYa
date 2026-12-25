import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Image, View } from 'react-native';

import { useSesion } from '../../src/auth';
import { InsigniaRecibo } from '../../src/components/InsigniaRecibo';
import { Text } from '../../src/components/Texto';
import { CodigoQR } from '../../src/components/recibo/CodigoQR';
import { HojaAnular } from '../../src/components/recibo/HojaAnular';
import { ListaItems } from '../../src/components/recibo/ListaItems';
import { Totales } from '../../src/components/recibo/Totales';
import { useNegocio } from '../../src/components/useNegocio';
import { usePdf } from '../../src/components/usePdf';
import { useWhatsApp } from '../../src/components/useWhatsApp';
import { Aparece, Aviso, BotonDegradado, BotonRedondo, Cargando, EncabezadoApp, FilaDato, Hoja, Pantalla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { anularRecibo, listarItems, obtenerRecibo, type ItemGuardado, type Recibo } from '../../src/db/recibos';
import { codigoCorto, enlaceVerificacion } from '../../src/lib/enlace';
import { fechaCorta } from '../../src/lib/fechas';
import { formatearMonto } from '../../src/lib/format';
import { calcularTotales, MENSAJES, numeroRecibo, puedeEditar, textoMedio, textoTipo } from '../../src/lib/recibo';
import { useDiseno } from '../../src/ui/diseno';
import { imagenes } from '../../src/ui/imagenes';
import { usePaleta } from '../../src/ui/paleta';
import { espacios } from '../../src/ui/tokens';

/** Detalle del recibo: número, QR de verificación, ítems, PDF, WhatsApp y anulación (HU-01, HU-02, HU-05). */
export default function DetalleRecibo() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { usuario, puede } = useSesion();
  const { opciones, confirmar, toast } = useDialogos();
  const { esTablet } = useDiseno();
  const negocio = useNegocio();
  const pdf = usePdf();
  const whatsapp = useWhatsApp();
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const [r, setR] = useState<Recibo | null>(null);
  const [items, setItems] = useState<ItemGuardado[]>([]);
  const [estado, setEstado] = useState<'cargando' | 'listo' | 'no_existe' | 'error'>('cargando');
  const [anulando, setAnulando] = useState(false);

  const cargar = useCallback(async () => {
    try {
      const [rec, its] = await Promise.all([obtenerRecibo(db, id), listarItems(db, id)]);
      setR(rec);
      setItems(its);
      setEstado(rec ? 'listo' : 'no_existe');
    } catch (e) {
      console.error(e);
      setEstado('error');
    }
  }, [db, id]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/recibos'));
  const prefijo = negocio?.prefijo ?? 'R';
  const num = r ? numeroRecibo(r.numero, prefijo) : '';
  const editable = r && puede('editar_recibo') && !puedeEditar({ anulado: r.anulado, cerrado: !!r.cerrado });

  async function pedirAnular() {
    if (!r) return;
    if (await confirmar({ titulo: `¿Anular ${num}?`, mensaje: 'Queda guardado con su número y deja de sumar en el día y en el cierre. No se puede deshacer.', icono: 'close-circle-outline', textoAceptar: 'Sí, anular', peligro: true })) setAnulando(true);
  }

  async function copiarCodigo() {
    if (!r) return;
    await Clipboard.setStringAsync(enlaceVerificacion(r.token));
    toast({ texto: 'Enlace de verificación copiado', icono: 'copy' });
  }

  function menu() {
    if (!r) return;
    opciones(num, [
      ...(editable ? [{ icono: 'create-outline' as const, texto: 'Editar', onPress: () => router.push(`/recibo?id=${r.id}`) }] : []),
      ...(puede('emitir') ? [{ icono: 'copy-outline' as const, texto: 'Emitir uno igual', detalle: 'Con número nuevo y fecha de hoy', onPress: () => router.push(`/recibo?duplicar=${r.id}`) }] : []),
      { icono: 'document-text-outline', texto: 'Compartir PDF', onPress: () => void pdf.compartir(r) },
      { icono: 'logo-whatsapp', texto: 'Escribir por WhatsApp', onPress: () => whatsapp.elegir(r) },
      { icono: 'qr-code-outline', texto: 'Ver la página de verificación', onPress: () => router.push(`/verificar/${r.token}`) },
      { icono: 'link-outline', texto: 'Copiar enlace de verificación', onPress: () => void copiarCodigo() },
      ...(!r.anulado && puede('anular') ? [{ icono: 'close-circle-outline' as const, texto: 'Anular con motivo', peligro: true, onPress: () => void pedirAnular() }] : []),
    ]);
  }

  const encabezado = (
    <EncabezadoApp
      titulo={r ? num : 'Recibo'}
      subtitulo={r ? `${textoTipo(r.tipo)} · ${r.cliente ?? 'Consumidor final'}` : undefined}
      onAtras={volver}
      acciones={r ? <BotonRedondo icono="ellipsis-horizontal" etiqueta="Más opciones" onPress={menu} /> : null}
    />
  );

  if (estado === 'cargando') return <Pantalla encabezado={encabezado}><Cargando filas={4} /></Pantalla>;
  if (estado !== 'listo' || !r)
    return (
      <Pantalla encabezado={encabezado}>
        <Aviso titulo={estado === 'error' ? 'No se pudo cargar' : 'El recibo no existe'} mensaje={estado === 'error' ? 'Intenta de nuevo.' : 'Puede que se haya restaurado un respaldo.'} imagen={imagenes.vacios.busqueda} accion={estado === 'error' ? 'Reintentar' : 'Volver'} iconoAccion={estado === 'error' ? 'refresh' : 'arrow-back'} onAccion={estado === 'error' ? () => void cargar() : volver} />
      </Pantalla>
    );

  const t = calcularTotales(items, r.descuento);

  const resumen = (
    <Aparece>
      <Hoja relleno={espacios.xl} curva className="gap-m">
        <View className="flex-row items-center justify-between gap-m">
          <View className="flex-1">
            <Text className="text-[13px] text-gris">{textoTipo(r.tipo)} N.º</Text>
            <Text className="font-extra text-[26px] tracking-[-0.5px] text-acento">{num}</Text>
          </View>
          <InsigniaRecibo r={r} />
        </View>
        <Text className={`font-extra text-[38px] tracking-[-1px] ${r.anulado ? 'text-gris line-through' : 'text-tinta'}`}>{formatearMonto(t.total)}</Text>
        <FilaDato etiqueta="Fecha" valor={`${fechaCorta(r.fecha)}${r.hora ? ` · ${r.hora}` : ''}`} />
        <FilaDato etiqueta="Cliente" valor={`${r.cliente ?? 'Consumidor final'}${r.documento ? ` · NIT/CI ${r.documento}` : ''}`} />
        <FilaDato etiqueta="Cobró" valor={r.vendedor ?? r.emisor ?? 'Sin vendedor'} />
        <FilaDato etiqueta="Medio de pago" valor={textoMedio(r.medio)} separador={!!r.concepto} />
        {r.concepto ? <FilaDato etiqueta="Concepto" valor={r.concepto} separador={false} /> : null}
        {r.fuera_cierre && !r.anulado ? <Aviso titulo="Emitido después del cierre" mensaje={`${MENSAJES.rp04} No cambió el cierre ya guardado de ese día.`} icono="time-outline" /> : null}
      </Hoja>
    </Aparece>
  );

  const anulado = r.anulado ? (
    <Aparece indice={1}>
      <Hoja relleno={espacios.xl} className="flex-row items-center gap-m border-[1.5px] border-peligro">
        <Image source={imagenes.ilustraciones.anulado} style={{ width: 96, height: 60 }} resizeMode="contain" accessibilityIgnoresInvertColors />
        <View className="flex-1 gap-[2px]">
          <Text className="font-extra text-[15px] text-peligro dark:text-peligro-claro">Anulado el {fechaCorta(r.anulado_en ?? r.fecha)}</Text>
          <Text className="text-[13.5px] text-tinta">Motivo: {r.motivo}</Text>
          {r.anulado_por ? <Text className="text-[12.5px] text-gris">Lo anuló {r.anulado_por}</Text> : null}
        </View>
      </Hoja>
    </Aparece>
  ) : null;

  const detalle = (
    <Aparece indice={2}>
      <Hoja relleno={espacios.xl} className="gap-m">
        <TituloSeccion titulo="Detalle" subtitulo={`${items.length} ${items.length === 1 ? 'ítem' : 'ítems'}`} />
        <ListaItems items={items} />
        <Totales t={t} />
        {r.notas ? <Text className="text-[13.5px] text-gris">Notas: {r.notas}</Text> : null}
      </Hoja>
    </Aparece>
  );

  const verificacion = (
    <Aparece indice={3}>
      <Hoja relleno={espacios.xl} className="items-center gap-m">
        <View className="self-stretch">
          <TituloSeccion titulo="Verificación" subtitulo="El cliente escanea y ve si es auténtico" />
        </View>
        <CodigoQR valor={enlaceVerificacion(r.token)} tamano={esTablet ? 220 : 180} etiqueta={`Código QR de verificación de ${num}`} />
        <View className="flex-row items-center gap-s rounded-pildora bg-marca-suave px-l py-s">
          <Ionicons name="shield-checkmark" size={18} color={pal.acento} />
          <Text className="font-extra text-[15px] tracking-[1px] text-acento">{codigoCorto(r.token)}</Text>
        </View>
        <BotonDegradado texto="Ver página de verificación" icono="open-outline" variante="contorno" className="self-stretch" onPress={() => router.push(`/verificar/${r.token}`)} />
      </Hoja>
    </Aparece>
  );

  return (
    <Pantalla
      encabezado={encabezado}
      pie={
        <View className="flex-row gap-s">
          <BotonDegradado texto="Compartir PDF" icono="share-social" className="flex-1" onPress={() => void pdf.compartir(r)} />
          <BotonDegradado texto="WhatsApp" icono="logo-whatsapp" variante="contorno" className="flex-1" onPress={() => whatsapp.elegir(r)} />
        </View>
      }
    >
      <View className={esTablet ? 'flex-row items-start gap-l' : 'gap-l'}>
        <View className={`gap-l ${esTablet ? 'flex-1' : ''}`}>
          {resumen}
          {anulado}
          {detalle}
        </View>
        <View className={`gap-l ${esTablet ? 'w-[300px]' : ''}`}>
          {verificacion}
          {!r.anulado && puede('anular') ? <BotonDegradado texto="Anular con motivo" icono="close-circle-outline" variante="contorno" onPress={() => void pedirAnular()} /> : null}
        </View>
      </View>
      <HojaAnular
        visible={anulando}
        numero={num}
        onCerrar={() => setAnulando(false)}
        onAnular={async (motivo) => {
          await anularRecibo(db, r.id, motivo, usuario?.nombre ?? null);
          setAnulando(false);
          toast({ texto: `${num} anulado`, icono: 'close-circle' });
          await cargar();
        }}
      />
    </Pantalla>
  );
}
