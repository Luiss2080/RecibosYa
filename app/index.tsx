import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Image, Pressable, RefreshControl, View } from 'react-native';

import { useSesion } from '../src/auth';
import { FilaRecibo } from '../src/components/FilaRecibo';
import { Text } from '../src/components/Texto';
import { AccesosInicio, DatoChip } from '../src/components/inicio/Piezas';
import { useAvisos } from '../src/components/useAvisos';
import { Aparece, Avatar, Aviso, BotonRedondo, Cargando, ContadorMonto, EncabezadoApp, Hoja, Pantalla, Separador, TituloSeccion, useDialogos } from '../src/components/ui';
import { pendientesDeCierre } from '../src/db/cierres';
import { resumenInicio, ultimosRecibos, type ResumenInicio } from '../src/db/listados';
import { leerNegocio, type Negocio } from '../src/db/negocio';
import type { Recibo } from '../src/db/recibos';
import { vendedorActivo, type Vendedor } from '../src/db/vendedores';
import { textoAvisoDiario } from '../src/lib/avisoDiario';
import { saludo } from '../src/lib/fechas';
import { hoyISO, montoCorto } from '../src/lib/format';
import { useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { programarAvisoDiario } from '../src/ui/notificaciones';
import { usePaleta } from '../src/ui/paleta';
import { usePreferencias } from '../src/ui/preferencias';
import { espacios } from '../src/ui/tokens';

type Datos = { negocio: Negocio; resumen: ResumenInicio; ultimos: Recibo[]; vendedor: Vendedor | null; pendientes: number };

export default function Inicio() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { usuario, salir, puede } = useSesion();
  const { confirmar } = useDialogos();
  const { ocultarMontos, avisoDiario, horaAviso } = usePreferencias();
  const { esTablet } = useDiseno();
  const { sinLeer, cargar: cargarAvisos } = useAvisos();
  const [datos, setDatos] = useState<Datos | null>(null);
  const [error, setError] = useState(false);
  const [refrescando, setRefrescando] = useState(false);
  const [verMontos, setVerMontos] = useState<boolean | null>(null);
  const hoy = hoyISO();
  const oculto = verMontos == null ? ocultarMontos : !verMontos;

  const cargar = useCallback(async () => {
    setError(false);
    try {
      const [negocio, resumen, ultimos, vendedor, pendientes, avisos] = await Promise.all([leerNegocio(db), resumenInicio(db, hoy), ultimosRecibos(db, 6), vendedorActivo(db, hoy), pendientesDeCierre(db, hoy), cargarAvisos()]);
      // El aviso diario se reprograma con lo pendiente de hoy (sin volver a pedir permiso).
      if (avisoDiario) void programarAvisoDiario(horaAviso, textoAvisoDiario(avisos), false);
      setDatos({ negocio, resumen, ultimos, vendedor, pendientes: pendientes.length });
    } catch (e) {
      console.error(e);
      setError(true);
    }
  }, [db, hoy, cargarAvisos, avisoDiario, horaAviso]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  if (!usuario) return null;

  async function confirmarSalida() {
    if (await confirmar({ titulo: 'Cerrar sesión', mensaje: '¿Quieres salir de RecibosYa? Tus datos quedan guardados en el teléfono.', icono: 'log-out-outline', textoAceptar: 'Salir' })) void salir();
  }

  const encabezado = (
    <EncabezadoApp
      titulo={usuario.nombre.split(' ')[0]}
      subtitulo={`${saludo()} · ${usuario.rol === 'vendedor' ? 'Vendedor' : 'Dueño'}`}
      solape={36}
      altoMinimo={150}
      izquierda={
        <Pressable onPress={() => router.push('/ajustes')} accessibilityRole="button" accessibilityLabel={`Perfil de ${usuario.nombre}`} className="rounded-pildora border-[2.5px] border-white/85">
          <Avatar nombre={usuario.nombre} clave={usuario.avatar} tamano={56} />
        </Pressable>
      }
      acciones={
        <>
          <BotonRedondo icono="notifications-outline" etiqueta="Avisos" contador={sinLeer} onPress={() => router.push('/avisos')} />
          <BotonRedondo icono="log-out-outline" etiqueta="Cerrar sesión" onPress={confirmarSalida} />
        </>
      }
    />
  );

  const r = datos?.resumen;
  const vacio = !!datos && !datos.ultimos.length;

  return (
    <Pantalla
      encabezado={encabezado}
      solape={36}
      barra="inicio"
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
      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="No se pudieron leer tus recibos. Intenta de nuevo." icono="alert-circle-outline" accion="Reintentar" iconoAccion="refresh" onAccion={() => void cargar()} />
      ) : !datos || !r ? (
        <Cargando filas={3} />
      ) : (
        <>
          {/* Lo vendido hoy, como el saldo de CrucePass */}
          <Aparece>
            <Hoja relleno={espacios.xl} curva className="gap-m">
              <View className="flex-row items-center gap-m">
                {/* Image en web necesita medidas en style. */}
                <Image source={imagenes.logo} style={{ width: 56, height: 56, borderRadius: 16 }} accessibilityIgnoresInvertColors />
                <View className="flex-1">
                  <Text className="font-extra text-[19px] text-tinta" numberOfLines={1}>
                    {datos.negocio.nombre}
                  </Text>
                  <Text className="text-[14px] text-gris">Vendido hoy con recibos vigentes</Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={oculto ? 'Mostrar montos' : 'Ocultar montos'}
                  onPress={() => setVerMontos(oculto)}
                  hitSlop={8}
                  className="h-11 w-11 items-center justify-center rounded-pildora bg-marca-suave"
                >
                  <Ionicons name={oculto ? 'eye-off' : 'eye'} size={21} color={pal.acento} />
                </Pressable>
              </View>
              <ContadorMonto valor={r.vendidoHoy} oculto={oculto} className="font-extra text-[42px] tracking-[-1px] text-tinta" adjustsFontSizeToFit numberOfLines={1} />
              <View className={esTablet ? 'flex-row gap-s' : 'gap-s'}>
                <View className="flex-1 flex-row gap-s">
                  <DatoChip icono="receipt" etiqueta="Recibos de hoy" valor={String(r.recibosHoy)} />
                  <DatoChip icono="close-circle" etiqueta="Anulados hoy" valor={String(r.anuladosHoy)} alerta={r.anuladosHoy > 0} />
                </View>
                <View className="flex-1 flex-row gap-s">
                  <DatoChip icono="calendar" etiqueta={`Mes (${r.recibosMes})`} valor={oculto ? '•••' : montoCorto(r.vendidoMes)} />
                  <DatoChip icono="lock-open" etiqueta="Por cerrar hoy" valor={String(datos.pendientes)} alerta={datos.pendientes > 0} />
                </View>
              </View>
            </Hoja>
          </Aparece>

          <Aparece indice={1}>
            <Pressable
              onPress={() => router.push('/vendedor')}
              accessibilityRole="button"
              accessibilityLabel={datos.vendedor ? `Vendedor activo: ${datos.vendedor.nombre}. Tocar para cambiar` : 'Elegir vendedor activo'}
              className="flex-row items-center gap-m rounded-tarjeta bg-superficie p-l shadow-tarjeta"
            >
              {datos.vendedor ? <Avatar nombre={datos.vendedor.nombre} tamano={44} /> : <Ionicons name="person-circle-outline" size={44} color={pal.deuda} />}
              <View className="flex-1">
                <Text className="text-[12.5px] text-gris">{datos.vendedor ? 'Cobra en este teléfono' : 'Nadie elegido para cobrar'}</Text>
                <Text className="font-extra text-[16px] text-tinta" numberOfLines={1}>
                  {datos.vendedor ? `${datos.vendedor.nombre} · ${datos.vendedor.recibosHoy} hoy` : 'Elige el vendedor con su PIN'}
                </Text>
              </View>
              <Ionicons name="swap-horizontal" size={22} color={pal.acento} />
            </Pressable>
          </Aparece>

          <Aparece indice={2}>
            <AccesosInicio dueno={puede('ver_reportes')} esTablet={esTablet} />
          </Aparece>

          {vacio ? (
            <Aparece indice={3}>
              <Aviso
                titulo="Todavía no hay recibos"
                mensaje="Emite el primero: cada recibo lleva su número correlativo, su QR de verificación y se comparte en PDF."
                imagen={imagenes.vacios.recibos}
                accion="Emitir recibo"
                iconoAccion="add-circle"
                onAccion={() => router.push('/recibo')}
              />
            </Aparece>
          ) : (
            <Aparece indice={3} className="gap-m">
              <TituloSeccion titulo="Últimos recibos" subtitulo={r.fueraCierre ? `${r.fueraCierre} emitidos después del cierre hoy` : 'Los más recientes primero'} accion="Historial" onAccion={() => router.push('/recibos')} />
              <Hoja relleno={espacios.m}>
                {datos.ultimos.map((x, k) => (
                  <View key={x.id}>
                    {k > 0 ? <Separador /> : null}
                    <FilaRecibo r={x} prefijo={datos.negocio.prefijo} hoy={hoy} oculto={oculto} onPress={() => router.push(`/recibo/${x.id}`)} />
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
