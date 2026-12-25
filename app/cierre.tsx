import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';

import { useSesion } from '../src/auth';
import { ContarCaja } from '../src/components/cierre/ContarCaja';
import { FilaRecibo } from '../src/components/FilaRecibo';
import { Text } from '../src/components/Texto';
import { useNegocio } from '../src/components/useNegocio';
import { Aparece, Aviso, BotonDegradado, BotonRedondo, Campo, Cargando, Chips, EncabezadoApp, FilaDato, Hoja, Insignia, Pantalla, SelectorFecha, Separador, TituloSeccion, useDialogos } from '../src/components/ui';
import { cerrarDia, obtenerCierre, recibosDelDia, type Cierre } from '../src/db/cierres';
import type { Recibo } from '../src/db/recibos';
import { listarVendedores, type Vendedor } from '../src/db/vendedores';
import { calcularEsperado, diferencia, textoDiferencia, validarEntregado } from '../src/lib/cierre';
import { fechaCorta } from '../src/lib/fechas';
import { formatearMonto, hoyISO, montoParaCampo } from '../src/lib/format';
import { MENSAJES } from '../src/lib/recibo';
import { useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { espacios } from '../src/ui/tokens';

/** HU-04: cierre del día por vendedor; esperado contra entregado. Lo emitido después va aparte (RP-04). */
export default function CierreDia() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { usuario, puede } = useSesion();
  const { confirmar, avisar, toast } = useDialogos();
  const { esTablet } = useDiseno();
  const prefijo = useNegocio()?.prefijo ?? 'R';
  const p = useLocalSearchParams<{ vendedor?: string; fecha?: string }>();
  const hoy = hoyISO();
  const [fecha, setFecha] = useState(p.fecha ?? hoy);
  const [vendedores, setVendedores] = useState<Vendedor[] | null>(null);
  const [vendedorId, setVendedorId] = useState<number | null>(p.vendedor ? Number(p.vendedor) : null);
  const [recibos, setRecibos] = useState<Recibo[]>([]);
  const [cierre, setCierre] = useState<Cierre | null>(null);
  const [entregado, setEntregado] = useState('');
  const [nota, setNota] = useState('');
  const [error, setError] = useState<string>();
  const [contar, setContar] = useState(false);
  const [guardando, setGuardando] = useState(false);

  const cargar = useCallback(async () => {
    const lista = await listarVendedores(db, fecha);
    setVendedores(lista);
    const id = vendedorId ?? lista.find((v) => v.activo)?.id ?? null;
    if (id !== vendedorId) setVendedorId(id);
    if (id == null) return;
    const [rs, c] = await Promise.all([recibosDelDia(db, id, fecha), obtenerCierre(db, id, fecha)]);
    setRecibos(rs);
    setCierre(c);
  }, [db, fecha, vendedorId]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const calculo = calcularEsperado(recibos);
  const fuera = recibos.filter((r) => r.fuera_cierre && !r.anulado);
  const dentro = recibos.filter((r) => !r.fuera_cierre);
  const ent = validarEntregado(entregado);
  const vistaDif = cierre ? diferencia(cierre.esperado, cierre.entregado) : 'monto' in ent ? diferencia(calculo.esperado, ent.monto) : null;
  const vendedor = vendedores?.find((v) => v.id === vendedorId);

  async function cerrar() {
    if (!vendedorId || !vendedor) return;
    if ('error' in ent) return setError(ent.error);
    const dif = diferencia(calculo.esperado, ent.monto);
    const ok = await confirmar({
      titulo: `¿Cerrar el día de ${vendedor.nombre}?`,
      mensaje: `Esperado ${formatearMonto(calculo.esperado)}, entregado ${formatearMonto(ent.monto)}. ${textoDiferencia(dif).texto}${Math.abs(dif) >= 0.005 ? ` ${formatearMonto(Math.abs(dif))}` : ''}. Después no se puede editar.`,
      icono: 'lock-closed-outline',
      textoAceptar: 'Cerrar día',
    });
    if (!ok) return;
    setGuardando(true);
    try {
      await cerrarDia(db, { vendedorId, fecha, entregado: ent.monto, nota: nota || null, usuario: usuario?.nombre ?? null });
      toast({ texto: 'Día cerrado', icono: 'lock-closed' });
      setEntregado('');
      setNota('');
      await cargar();
    } catch (e) {
      void avisar({ titulo: 'No se pudo cerrar', mensaje: e instanceof Error ? e.message : 'Intenta de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  const encabezado = (
    <EncabezadoApp
      titulo="Cierre del día"
      subtitulo="Lo que se vendió contra lo que se entrega"
      onAtras={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      acciones={<BotonRedondo icono="time-outline" etiqueta="Historial de cierres" onPress={() => router.push('/cierres')} />}
    />
  );

  if (!vendedores) return <Pantalla encabezado={encabezado} barra="cierre"><Cargando filas={3} /></Pantalla>;

  const eleccion = (
    <Aparece>
      <Hoja relleno={espacios.xl} curva className="gap-m">
        <Chips<number> etiqueta="Vendedor" deslizable valor={vendedorId} onCambiar={setVendedorId} opciones={vendedores.map((v) => ({ valor: v.id, texto: v.nombre, icono: 'person-circle' as const }))} />
        <SelectorFecha etiqueta="Día" valor={fecha} onCambiar={(f) => f && setFecha(f)} />
      </Hoja>
    </Aparece>
  );

  const cantidad = cierre?.cantidad ?? calculo.cantidad;
  const resumen = (
    <Aparece indice={1}>
      <Hoja relleno={espacios.xl} className="gap-s">
        <View className="flex-row items-center justify-between">
          <TituloSeccion titulo={cierre ? 'Día cerrado' : 'Por cerrar'} subtitulo={`${vendedor?.nombre ?? ''} · ${fechaCorta(fecha)}`} />
          {cierre ? <Insignia texto="Cerrado" tono="exito" icono="lock-closed" /> : null}
        </View>
        <FilaDato etiqueta={`Esperado (${cantidad} ${cantidad === 1 ? 'recibo vigente' : 'recibos vigentes'})`} valor={formatearMonto(cierre?.esperado ?? calculo.esperado)} destacado />
        {calculo.anulados ? <FilaDato etiqueta={`Anulados (${calculo.anulados}, no suman)`} valor={formatearMonto(calculo.montoAnulado)} /> : null}
        {cierre ? <FilaDato etiqueta="Entregado" valor={formatearMonto(cierre.entregado)} destacado /> : null}
        {vistaDif != null ? <FilaDato etiqueta={textoDiferencia(vistaDif).texto} valor={formatearMonto(Math.abs(vistaDif))} color={textoDiferencia(vistaDif).tono === 'deuda' ? pal.peligro : textoDiferencia(vistaDif).tono === 'exito' ? pal.exito : undefined} separador={!!cierre?.nota} /> : null}
        {cierre?.nota ? <FilaDato etiqueta="Nota" valor={cierre.nota} separador={false} /> : null}
        {cierre ? <Text className="text-[12.5px] text-gris">Cerrado por {cierre.cerrado_por ?? 'el negocio'} · no se puede editar.</Text> : null}
      </Hoja>
    </Aparece>
  );

  const formulario =
    !cierre && puede('cerrar_dia') && dentro.length ? (
      <Aparece indice={2}>
        <Hoja relleno={espacios.xl} className="gap-m">
          <Campo etiqueta="Entregado" icono="cash-outline" placeholder={montoParaCampo(calculo.esperado)} keyboardType="decimal-pad" sufijo="Bs" value={entregado} onChangeText={(t) => { setEntregado(t); setError(undefined); }} error={error} />
          <BotonDegradado texto="Contar billetes y monedas" icono="calculator-outline" variante="contorno" onPress={() => setContar(true)} />
          <Campo etiqueta="Nota (opcional)" icono="document-text-outline" placeholder="Ej.: Faltan 5 Bs de cambio" value={nota} onChangeText={setNota} maxLength={200} />
          <BotonDegradado texto="Cerrar día" icono="lock-closed" onPress={() => void cerrar()} cargando={guardando} />
        </Hoja>
      </Aparece>
    ) : null;

  const lista = (titulo: string, subtitulo: string, filas: Recibo[], indice: number) =>
    filas.length ? (
      <Aparece indice={indice}>
        <Hoja relleno={espacios.m} className="gap-s">
          <View className="px-s pt-s">
            <TituloSeccion titulo={titulo} subtitulo={subtitulo} />
          </View>
          {filas.map((r, i) => (
            <View key={r.id}>
              {i > 0 ? <Separador /> : null}
              <FilaRecibo r={r} prefijo={prefijo} hoy={hoy} conFecha={false} onPress={() => router.push(`/recibo/${r.id}`)} />
            </View>
          ))}
        </Hoja>
      </Aparece>
    ) : null;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla encabezado={encabezado} barra="cierre">
        {vendedores.length === 0 ? (
          <Aviso titulo="Sin vendedores" mensaje="El cierre se hace por vendedor. Registra al menos uno." imagen={imagenes.vacios.vendedores} accion={puede('vendedores') ? 'Registrar vendedor' : undefined} iconoAccion="person-add" onAccion={() => router.push('/vendedores')} />
        ) : (
          <View className={esTablet ? 'flex-row items-start gap-l' : 'gap-l'}>
            <View className={`gap-l ${esTablet ? 'flex-1' : ''}`}>
              {eleccion}
              {recibos.length === 0 ? <Aviso titulo="Sin recibos ese día" mensaje="No hay nada que cerrar para este vendedor en la fecha elegida." imagen={imagenes.vacios.cierres} /> : resumen}
              {formulario}
            </View>
            <View className={`gap-l ${esTablet ? 'flex-1' : ''}`}>
              {lista('Emitidos después del cierre', `${MENSAJES.rp04} No cambian el cierre guardado.`, fuera, 3)}
              {lista('Recibos del día', `${dentro.length} en el cierre`, dentro, 4)}
            </View>
          </View>
        )}
      </Pantalla>
      <ContarCaja visible={contar} onCerrar={() => setContar(false)} onUsar={(t) => { setEntregado(montoParaCampo(t)); setContar(false); }} />
    </KeyboardAvoidingView>
  );
}
