import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';

import { TextoError } from '../src/components/TextoError';
import { Text } from '../src/components/Texto';
import { EditorItem } from '../src/components/recibo/EditorItem';
import { ListaItems } from '../src/components/recibo/ListaItems';
import { SelectorCliente } from '../src/components/recibo/SelectorCliente';
import { SelectorProductos } from '../src/components/recibo/SelectorProductos';
import { Totales } from '../src/components/recibo/Totales';
import { useFormularioRecibo } from '../src/components/recibo/useFormulario';
import { Aparece, Avatar, Aviso, BotonDegradado, Campo, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, Pulsa, TituloSeccion, useDialogos } from '../src/components/ui';
import { MEDIOS, TIPOS, type TipoRecibo } from '../src/lib/recibo';
import { useDiseno } from '../src/ui/diseno';
import { usePaleta } from '../src/ui/paleta';
import { espacios } from '../src/ui/tokens';

/** Emitir un recibo o nota de venta (HU-01, HU-03), editarlo (F1-T4) o duplicarlo. */
export default function ReciboFormulario() {
  const pal = usePaleta();
  const { avisar, confirmar, toast } = useDialogos();
  const { esTablet } = useDiseno();
  const p = useLocalSearchParams<{ id?: string; duplicar?: string; clienteId?: string; tipo?: string }>();
  const id = p.id ? Number(p.id) : undefined;
  const f = useFormularioRecibo(id, p.duplicar ? Number(p.duplicar) : undefined, p.clienteId ? Number(p.clienteId) : undefined, p.tipo === 'nota' ? 'nota' : 'recibo');
  const [hoja, setHoja] = useState<'cliente' | 'productos' | 'item' | null>(null);
  const [editando, setEditando] = useState<number | null>(null);
  const [guardando, setGuardando] = useState(false);
  const elegidos = useMemo(() => {
    const m = new Map<number, number>();
    for (const i of f.items) if (i.producto_id) m.set(i.producto_id, (m.get(i.producto_id) ?? 0) + i.cantidad);
    return m;
  }, [f.items]);

  // Al volver del selector de vendedor se relee el vendedor activo.
  const { cargarVendedor } = f;
  useFocusEffect(
    useCallback(() => {
      void cargarVendedor();
    }, [cargarVendedor]),
  );

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/recibos'));

  async function guardar() {
    setGuardando(true);
    try {
      const nuevo = await f.guardar();
      if (nuevo == null) return;
      toast({ texto: id != null ? 'Guardado correctamente.' : 'Recibo emitido con su número', icono: 'checkmark-circle' });
      if (id != null) volver();
      else router.replace(`/recibo/${nuevo}?nuevo=1`);
    } catch (e) {
      console.error(e);
      void avisar({ titulo: 'No se pudo guardar. Intenta de nuevo.', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  async function quitar(i: number) {
    if (await confirmar({ titulo: '¿Quitar el ítem?', mensaje: f.items[i]?.descripcion, icono: 'trash-outline', textoAceptar: 'Quitar', peligro: true })) f.quitarItem(i);
  }

  const titulo = id != null ? 'Editar recibo' : p.duplicar ? 'Duplicar recibo' : 'Emitir';
  const encabezado = <EncabezadoApp titulo={titulo} subtitulo={f.tipo === 'nota' ? 'Nota de venta con número correlativo' : 'Recibo con número correlativo'} onAtras={volver} />;

  const hojaVendedor =
    id == null ? (
      <Aparece>
        <Pulsa
          onPress={() => router.push('/vendedor')}
          accessibilityLabel={f.vendedor ? `Cobra ${f.vendedor.nombre}. Tocar para cambiar de vendedor` : 'Elegir el vendedor que cobra'}
          className={`flex-row items-center gap-m rounded-tarjeta border-[1.5px] bg-superficie p-l shadow-tarjeta ${f.errores.vendedor ? 'border-peligro' : 'border-transparent'}`}
        >
          {f.vendedor ? <Avatar nombre={f.vendedor.nombre} tamano={44} /> : <Ionicons name="person-circle-outline" size={44} color={pal.deuda} />}
          <View className="flex-1">
            <Text className="text-[12.5px] text-gris">Cobra</Text>
            <Text className="font-extra text-[16px] text-tinta">{f.vendedor?.nombre ?? 'Elige el vendedor con su PIN'}</Text>
          </View>
          <Ionicons name="swap-horizontal" size={22} color={pal.acento} />
        </Pulsa>
        {f.errores.vendedor ? <TextoError texto={f.errores.vendedor} /> : null}
      </Aparece>
    ) : null;

  const hojaCliente = (
    <Aparece indice={1}>
      <Hoja relleno={espacios.xl} className="gap-l">
        <TituloSeccion titulo="Documento y cliente" subtitulo="Lo que verá el cliente en el PDF" />
        <Chips<TipoRecibo> etiqueta="Tipo de documento" valor={f.tipo} onCambiar={f.setTipo} opciones={TIPOS.map((t) => ({ valor: t.valor, texto: t.texto, icono: t.icono }))} />
        <View className="gap-[6px]">
          <Text className="ml-[4px] font-negrita text-[13px] text-tinta">Cliente</Text>
          <Pulsa
            onPress={() => setHoja('cliente')}
            accessibilityLabel={`Cliente: ${f.clienteNombre}. Tocar para cambiar`}
            className={`min-h-[58px] flex-row items-center gap-m rounded-pildora border-[1.5px] bg-fondo px-[10px] ${f.errores.cliente ? 'border-peligro' : 'border-linea'}`}
          >
            <Avatar nombre={f.clienteNombre} tamano={40} />
            <Text className="flex-1 font-extra text-[15px] text-tinta" numberOfLines={1}>
              {f.clienteNombre}
            </Text>
            <Ionicons name="chevron-down" size={20} color={pal.gris} />
          </Pulsa>
          {f.errores.cliente ? <TextoError texto={f.errores.cliente} /> : null}
        </View>
        <View className="gap-s">
          <Text className="ml-[4px] font-negrita text-[13px] text-tinta">Medio de pago</Text>
          <Chips<string> etiqueta="Medio de pago" valor={f.medio} onCambiar={f.setMedio} opciones={MEDIOS.map((m) => ({ valor: m.valor, texto: m.texto, icono: m.icono }))} />
        </View>
        <Campo etiqueta="Concepto (opcional)" icono="chatbox-ellipses-outline" placeholder="Ej.: Útiles escolares de diciembre" value={f.concepto} onChangeText={f.setConcepto} error={f.errores.concepto} maxLength={120} />
      </Hoja>
    </Aparece>
  );

  const hojaItems = (
    <Aparece indice={2}>
      <Hoja relleno={espacios.xl} curva className="gap-l">
        <TituloSeccion titulo="Productos y servicios" subtitulo={f.items.length ? `${f.items.length} ${f.items.length === 1 ? 'ítem' : 'ítems'}` : 'Toca un frecuente o escribe a mano'} />
        {f.items.length ? (
          <ListaItems
            items={f.items}
            onEditar={(i) => {
              setEditando(i);
              setHoja('item');
            }}
            onQuitar={(i) => void quitar(i)}
          />
        ) : (
          <Text className="text-[14px] text-gris">Agrega lo que vendes: elige de tus productos frecuentes o escribe el ítem.</Text>
        )}
        {f.errores.items ? <TextoError texto={f.errores.items} /> : null}
        <View className="flex-row flex-wrap gap-s">
          <BotonDegradado texto="Frecuentes" icono="star-outline" variante="contorno" className="min-w-[150px] flex-1" onPress={() => setHoja('productos')} />
          <BotonDegradado
            texto="A mano"
            icono="create-outline"
            variante="contorno"
            className="min-w-[150px] flex-1"
            onPress={() => {
              setEditando(null);
              setHoja('item');
            }}
          />
        </View>
        <Campo etiqueta="Descuento (opcional)" icono="pricetags-outline" placeholder="0" keyboardType="decimal-pad" sufijo="Bs" value={f.descuento} onChangeText={f.setDescuento} error={f.errores.descuento} />
        <Totales t={f.totales} animar />
        <Campo etiqueta="Notas (opcional)" icono="document-text-outline" placeholder="Ej.: Entrega el lunes" value={f.notas} onChangeText={f.setNotas} multiline maxLength={300} />
      </Hoja>
    </Aparece>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla
        encabezado={encabezado}
        pie={f.bloqueado ? undefined : <BotonDegradado texto={id != null ? 'Guardar cambios' : `Emitir ${f.tipo === 'nota' ? 'nota de venta' : 'recibo'}`} icono="checkmark" onPress={() => void guardar()} cargando={guardando} deshabilitado={f.cargando} />}
      >
        {f.cargando ? (
          <Cargando filas={4} />
        ) : f.bloqueado ? (
          <Aviso titulo="No se puede editar" mensaje={f.bloqueado} icono="lock-closed-outline" accion="Volver" iconoAccion="arrow-back" onAccion={volver} />
        ) : (
          <View className={esTablet ? 'flex-row items-start gap-l' : 'gap-l'}>
            <View className={`gap-l ${esTablet ? 'flex-1' : ''}`}>
              {hojaVendedor}
              {hojaCliente}
            </View>
            <View className={`gap-l ${esTablet ? 'flex-1' : ''}`}>{hojaItems}</View>
          </View>
        )}
      </Pantalla>

      <SelectorCliente
        visible={hoja === 'cliente'}
        clientes={f.clientes}
        elegido={f.clienteId}
        onCreado={f.cargarClientes}
        onElegir={(cid, nombre) => {
          f.elegirCliente(cid, nombre);
          setHoja(null);
        }}
        onCerrar={() => setHoja(null)}
      />
      <SelectorProductos
        visible={hoja === 'productos'}
        productos={f.productos}
        elegidos={elegidos}
        onElegir={(prod) => {
          f.agregarProducto(prod);
          toast({ texto: `${prod.nombre} agregado`, icono: 'add-circle' });
        }}
        onCerrar={() => setHoja(null)}
      />
      {hoja === 'item' ? (
        <EditorItem
          key={editando ?? 'nuevo'}
          visible
          inicial={editando != null ? f.items[editando] : null}
          onGuardar={(it) => {
            f.guardarItem(it, editando);
            setHoja(null);
          }}
          onCerrar={() => setHoja(null)}
        />
      ) : null}
    </KeyboardAvoidingView>
  );
}
