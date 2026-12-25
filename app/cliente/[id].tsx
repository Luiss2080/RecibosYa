import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Linking, View } from 'react-native';

import { useSesion } from '../../src/auth';
import { FilaRecibo } from '../../src/components/FilaRecibo';
import { Text } from '../../src/components/Texto';
import { useNegocio } from '../../src/components/useNegocio';
import { Aparece, Avatar, Aviso, BotonRedondo, Cargando, Chips, EncabezadoApp, FilaDato, Hoja, IconoMarca, Pantalla, Pulsa, Separador, TituloSeccion, useDialogos } from '../../src/components/ui';
import { cambiarFavorito, resumenCliente, type ClienteResumen } from '../../src/db/clientes';
import { buscarRecibos } from '../../src/db/listados';
import type { Recibo } from '../../src/db/recibos';
import { fechaCorta } from '../../src/lib/fechas';
import { formatearMonto, hoyISO } from '../../src/lib/format';
import { mostrarTelefono, normalizarTelefono } from '../../src/lib/mensajes';
import { colores } from '../../src/theme';
import { imagenes } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';

type Filtro = 'todos' | 'vigentes' | 'anulados';
const CUMPLE: Record<Filtro, (x: Recibo) => boolean> = {
  todos: () => true,
  vigentes: (x) => !x.anulado,
  anulados: (x) => !!x.anulado,
};

/** Ficha del cliente: lo que compró, cuántos recibos tiene y todos sus recibos y notas de venta. */
export default function FichaCliente() {
  const db = useSQLiteContext();
  const { puede } = useSesion();
  const { avisar, toast } = useDialogos();
  const prefijo = useNegocio()?.prefijo ?? 'R';
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const [cliente, setCliente] = useState<ClienteResumen | null | undefined>(undefined);
  const [recibos, setRecibos] = useState<Recibo[]>([]);
  const [filtro, setFiltro] = useState<Filtro>('todos');
  const hoy = hoyISO();

  const cargar = useCallback(async () => {
    const [c, lista] = await Promise.all([resumenCliente(db, id), buscarRecibos(db, { filtro: 'todos', texto: '', orden: 'recientes', clienteId: id, limite: 500 })]);
    setCliente(c);
    setRecibos(lista);
  }, [db, id]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/clientes'));
  if (cliente === undefined) {
    return (
      <Pantalla encabezado={<EncabezadoApp titulo="Cliente" onAtras={volver} />}>
        <Cargando />
      </Pantalla>
    );
  }
  if (cliente === null) {
    return (
      <Pantalla encabezado={<EncabezadoApp titulo="Cliente" onAtras={volver} />}>
        <Aviso titulo="No se encontró el cliente" mensaje="Puede que se haya borrado." imagen={imagenes.vacios.busqueda} accion="Ver clientes" onAccion={() => router.replace('/clientes')} />
      </Pantalla>
    );
  }

  const c = cliente;
  const telefono = normalizarTelefono(c.telefono);
  const abrir = (url: string) => {
    if (!telefono) return void avisar({ titulo: 'Falta el teléfono', mensaje: `Agrega el celular de ${c.nombre} en «Editar cliente».`, icono: 'call-outline', textoAceptar: 'Entendido' });
    void Linking.openURL(url);
  };

  async function alternarFavorito() {
    const nuevo = !c.favorito;
    await cambiarFavorito(db, c.id, nuevo);
    await cargar();
    toast({ texto: nuevo ? `${c.nombre.split(' ')[0]} está en tus favoritos` : 'Quitado de favoritos', icono: nuevo ? 'star' : 'star-outline', accion: { texto: 'Deshacer', onPress: () => void cambiarFavorito(db, c.id, !nuevo).then(cargar) } });
  }

  const visibles = recibos.filter(CUMPLE[filtro]);
  const anulados = recibos.filter(CUMPLE.anulados).length;

  const encabezado = (
    <EncabezadoApp
      titulo={c.nombre}
      subtitulo={c.telefono ? mostrarTelefono(c.telefono) : 'Sin teléfono'}
      onAtras={volver}
      acciones={
        <>
          <BotonRedondo icono={c.favorito ? 'star' : 'star-outline'} etiqueta={c.favorito ? 'Quitar de favoritos' : 'Marcar como favorito'} onPress={() => void alternarFavorito()} />
          {puede('editar_cliente') ? <BotonRedondo icono="create-outline" etiqueta="Editar cliente" onPress={() => router.push({ pathname: '/cliente', params: { id: String(c.id) } })} /> : null}
        </>
      }
    />
  );

  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <Hoja relleno={espacios.xl} curva className="gap-m">
          <View className="flex-row items-center gap-m">
            <Avatar nombre={c.nombre} tamano={56} />
            <View className="flex-1">
              <Text className="text-[14px] text-gris">Compró en total (vigentes)</Text>
              <Text className="font-extra text-[34px] tracking-[-1px] text-tinta" numberOfLines={1} adjustsFontSizeToFit>
                {formatearMonto(c.comprado)}
              </Text>
            </View>
          </View>
          <View className="flex-row gap-s">
            <Cifra valor={String(c.recibos)} texto="Recibos vigentes" />
            <Cifra valor={String(anulados)} texto="Anulados" />
            <Cifra valor={c.recibos ? formatearMonto(c.comprado / c.recibos) : '—'} texto="Ticket promedio" />
          </View>
        </Hoja>
      </Aparece>

      <Aparece indice={1} className="flex-row gap-s">
        {puede('emitir') ? <Accion icono="receipt" texto="Emitir" onPress={() => router.push(`/recibo?clienteId=${c.id}`)} /> : null}
        <Accion icono="logo-whatsapp" texto="WhatsApp" aviso={!telefono} onPress={() => abrir(`https://wa.me/${telefono}`)} />
        <Accion icono="call" texto="Llamar" aviso={!telefono} onPress={() => abrir(`tel:+${telefono}`)} />
      </Aparece>

      <Aparece indice={2} className="gap-m">
        <TituloSeccion titulo="Recibos" subtitulo={`${recibos.length} en total`} />
        <Chips<Filtro>
          etiqueta="Filtrar recibos del cliente"
          deslizable
          valor={filtro}
          onCambiar={setFiltro}
          opciones={[
            { valor: 'todos', texto: 'Todos', contador: recibos.length },
            { valor: 'vigentes', texto: 'Vigentes', contador: recibos.length - anulados },
            { valor: 'anulados', texto: 'Anulados', contador: anulados },
          ]}
        />
        {visibles.length === 0 ? (
          <Aviso
            titulo={recibos.length ? 'Nada con este filtro' : 'Todavía no hay recibos'}
            mensaje={recibos.length ? undefined : 'Emite el primer recibo para este cliente.'}
            imagen={imagenes.vacios.recibos}
            accion={recibos.length || !puede('emitir') ? undefined : 'Emitir recibo'}
            iconoAccion="add-circle"
            onAccion={() => router.push(`/recibo?clienteId=${c.id}`)}
          />
        ) : (
          <Hoja relleno={espacios.m}>
            {visibles.map((x, i) => (
              <View key={x.id}>
                {i > 0 ? <Separador /> : null}
                <FilaRecibo r={x} prefijo={prefijo} hoy={hoy} onPress={() => router.push(`/recibo/${x.id}`)} />
              </View>
            ))}
          </Hoja>
        )}
      </Aparece>

      <Aparece indice={3}>
        <Hoja relleno={espacios.l}>
          <TituloSeccion titulo="Datos" />
          <FilaDato etiqueta="NIT o CI" valor={c.documento || '—'} />
          <FilaDato etiqueta="Dirección" valor={c.direccion || '—'} />
          <FilaDato etiqueta="Última compra" valor={c.ultima ? fechaCorta(c.ultima) : '—'} />
          <FilaDato etiqueta="Cliente desde" valor={c.creado_en ? fechaCorta(c.creado_en) : '—'} separador={!!c.nota} />
          {c.nota ? <FilaDato etiqueta="Nota" valor={c.nota} separador={false} /> : null}
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}

function Cifra({ valor, texto }: { valor: string; texto: string }) {
  return (
    <View className="flex-1 items-center rounded-campo bg-fondo px-s py-m" accessible accessibilityLabel={`${texto}: ${valor}`}>
      <Text className="font-extra text-[19px] text-acento">{valor}</Text>
      <Text className="text-center text-[11.5px] text-gris">{texto}</Text>
    </View>
  );
}

function Accion({ icono, texto, onPress, aviso }: { icono: keyof typeof Ionicons.glyphMap; texto: string; onPress: () => void; aviso?: boolean }) {
  return (
    <Pulsa onPress={onPress} accessibilityLabel={texto} className="flex-1 items-center gap-[6px] rounded-boton bg-superficie py-m shadow-tarjeta">
      <View>
        <IconoMarca icono={icono} tamano={46} />
        {aviso ? (
          <View className="absolute -right-[4px] -top-[4px] h-[18px] w-[18px] items-center justify-center rounded-[9px] border-[2px] border-superficie bg-aviso">
            <Ionicons name="alert" size={11} color={colores.blanco} />
          </View>
        ) : null}
      </View>
      <Text className="font-extra text-[13px] text-tinta">{texto}</Text>
    </Pulsa>
  );
}
