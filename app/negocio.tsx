import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Aparece, BotonDegradado, Campo, Cargando, EncabezadoApp, Hoja, Pantalla, Pulsa, TituloSeccion, useDialogos } from '../src/components/ui';
import { guardarNegocio, leerNegocio, type Negocio } from '../src/db/negocio';
import { compartirPdf, elegirLogo, imagenParaPdf } from '../src/lib/archivos';
import { htmlRecibo } from '../src/lib/documentos';
import { codigoCorto, enlaceVerificacion } from '../src/lib/enlace';
import { hoyISO } from '../src/lib/format';
import { trazoQR } from '../src/lib/matrizQR';
import { numeroRecibo, validarPrefijo } from '../src/lib/recibo';
import { mostrarTelefono, validarTelefono } from '../src/lib/mensajes';
import { validarNombre } from '../src/lib/validacion';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { espacios } from '../src/ui/tokens';

/** Datos del negocio para el PDF (F2-T1): nombre, NIT, logo, teléfono, dirección, prefijo de la numeración y pie. */
export default function DatosNegocio() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { avisar, toast } = useDialogos();
  const [n, setN] = useState<Negocio | null>(null);
  const [errores, setErrores] = useState<{ nombre?: string; telefono?: string; prefijo?: string }>({});
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    void leerNegocio(db).then(setN);
  }, [db]);

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/ajustes'));
  const cambiar = (p: Partial<Negocio>) => setN((x) => (x ? { ...x, ...p } : x));

  async function logo() {
    try {
      const uri = await elegirLogo();
      if (uri) cambiar({ logo: uri });
    } catch (e) {
      void avisar({ titulo: 'No se pudo usar la imagen', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    }
  }

  function validar(): boolean {
    if (!n) return false;
    const e = {
      nombre: validarNombre(n.nombre, { minimo: 2, maximo: 60 }) ?? undefined,
      telefono: validarTelefono(n.telefono ?? '') ?? undefined,
      prefijo: validarPrefijo(n.prefijo) ?? undefined,
    };
    setErrores(e);
    return !e.nombre && !e.telefono && !e.prefijo;
  }

  async function guardar() {
    if (!n || !validar()) return;
    setGuardando(true);
    try {
      await guardarNegocio(db, { ...n, prefijo: n.prefijo.trim().toUpperCase() });
      toast({ texto: 'Guardado correctamente.', icono: 'checkmark-circle' });
      volver();
    } catch {
      void avisar({ titulo: 'No se pudo guardar. Intenta de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  /** PDF de muestra con los datos que están en pantalla (sin guardar). */
  async function muestra() {
    if (!n || !validar()) return;
    const hoy = hoyISO();
    const token = 'ejemplodeverificacion0000000000';
    const q = trazoQR(enlaceVerificacion(token));
    const html = htmlRecibo(
      {
        negocio: { ...n, telefono: n.telefono ? mostrarTelefono(n.telefono) : null, prefijo: n.prefijo.trim().toUpperCase() },
        numero: 1,
        tipo: 'recibo',
        fecha: hoy,
        hora: '10:30',
        cliente: { nombre: 'Cliente de ejemplo', documento: null },
        concepto: 'Venta de ejemplo',
        items: [
          { descripcion: 'Producto de ejemplo', cantidad: 2, precio: 15, unidad: 'unidad', producto_id: null },
          { descripcion: 'Otro producto', cantidad: 1, precio: 30, unidad: 'unidad', producto_id: null },
        ],
        descuento: 0,
        medio: 'efectivo',
        vendedor: null,
        notas: null,
        qr: { d: q.d, tamano: q.tamano, codigo: codigoCorto(token), enlace: enlaceVerificacion(token) },
        anulado: null,
      },
      hoy,
      n.logo ? null : await imagenParaPdf(imagenes.marcaPdf),
    );
    await compartirPdf(html, `Vista previa de ${numeroRecibo(1, n.prefijo.trim().toUpperCase() || 'R')}`).catch(() => avisar({ titulo: 'No se pudo generar el PDF', tipo: 'error' }));
  }

  const encabezado = <EncabezadoApp titulo="Mi negocio" subtitulo="Así aparece en tus recibos y notas de venta" onAtras={volver} />;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla encabezado={encabezado} pie={<BotonDegradado texto="Guardar" icono="checkmark" onPress={() => void guardar()} cargando={guardando} deshabilitado={!n} />}>
        {!n ? (
          <Cargando filas={3} />
        ) : (
          <>
            <Aparece>
              <Hoja relleno={espacios.xl} curva className="gap-l">
                <View className="flex-row items-center gap-l">
                  <Pulsa onPress={() => void logo()} accessibilityLabel={n.logo ? 'Cambiar logo' : 'Elegir logo'} className="h-[88px] w-[88px] items-center justify-center overflow-hidden rounded-tarjeta border-[1.5px] border-dashed border-marca bg-marca-suave">
                    {n.logo ? <Image source={{ uri: n.logo }} style={{ width: 84, height: 84 }} resizeMode="contain" accessibilityIgnoresInvertColors /> : <Ionicons name="image-outline" size={30} color={pal.acento} />}
                  </Pulsa>
                  <View className="flex-1 gap-s">
                    <Text className="font-extra text-[15px] text-tinta">Logo</Text>
                    <Text className="text-[12.5px] text-gris">PNG o JPG de hasta 700 KB. Va en la banda del PDF.</Text>
                    {n.logo ? (
                      <Pulsa onPress={() => cambiar({ logo: null })} accessibilityLabel="Quitar logo" className="self-start">
                        <Text className="font-extra text-[13.5px] text-peligro dark:text-peligro-claro">Quitar logo</Text>
                      </Pulsa>
                    ) : null}
                  </View>
                </View>
                <Campo etiqueta="Nombre del negocio" icono="briefcase" placeholder="Ej.: Bazar y Librería Rojas" value={n.nombre} onChangeText={(t) => cambiar({ nombre: t })} error={errores.nombre} maxLength={60} />
                <Campo etiqueta="NIT (opcional)" icono="card-outline" placeholder="Ej.: 1023456019" keyboardType="number-pad" value={n.nit ?? ''} onChangeText={(t) => cambiar({ nit: t || null })} maxLength={20} />
                <Campo etiqueta="Celular o WhatsApp" icono="call" placeholder="Ej.: 71234567" keyboardType="phone-pad" value={n.telefono ?? ''} onChangeText={(t) => cambiar({ telefono: t })} error={errores.telefono} />
                <Campo etiqueta="Dirección (opcional)" icono="location" placeholder="Ej.: Calle Jordán 450" value={n.direccion ?? ''} onChangeText={(t) => cambiar({ direccion: t })} maxLength={120} />
              </Hoja>
            </Aparece>
            <Aparece indice={1}>
              <Hoja relleno={espacios.xl} className="gap-l">
                <TituloSeccion titulo="Numeración y pie" subtitulo="El número correlativo nunca se repite ni se salta" />
                <Campo etiqueta="Prefijo del número" icono="pricetag-outline" placeholder="Ej.: BR" autoCapitalize="characters" maxLength={5} value={n.prefijo} onChangeText={(t) => cambiar({ prefijo: t })} error={errores.prefijo} ayuda={`Así se verá: ${numeroRecibo(12, n.prefijo.trim().toUpperCase() || 'R')}`} />
                <Campo etiqueta="Pie del recibo" icono="document-text" placeholder="Ej.: Gracias por tu compra. No se aceptan devoluciones después de 7 días." value={n.pie ?? ''} onChangeText={(t) => cambiar({ pie: t })} multiline maxLength={300} />
                <BotonDegradado texto="Ver un PDF de muestra" icono="eye-outline" variante="contorno" onPress={() => void muestra()} />
              </Hoja>
            </Aparece>
          </>
        )}
      </Pantalla>
    </KeyboardAvoidingView>
  );
}
