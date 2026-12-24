import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Image, View } from 'react-native';

import { Text } from '../../src/components/Texto';
import { Aparece, Aviso, BotonDegradado, Cargando, EncabezadoApp, FilaDato, Hoja, Pantalla } from '../../src/components/ui';
import { leerNegocio, type Negocio } from '../../src/db/negocio';
import { obtenerPorToken, type Recibo } from '../../src/db/recibos';
import { fechaCorta } from '../../src/lib/fechas';
import { formatearMonto } from '../../src/lib/format';
import { MENSAJES, numeroRecibo, textoTipo } from '../../src/lib/recibo';
import { imagenes } from '../../src/ui/imagenes';
import { usePaleta } from '../../src/ui/paleta';
import { espacios } from '../../src/ui/tokens';

/**
 * Página de verificación (HU-02): muestra solo número, monto, fecha, negocio y si está vigente o
 * anulado; no muestra datos del cliente. Un token inexistente no muestra datos de nadie (RP-02).
 */
export default function Verificacion() {
  const db = useSQLiteContext();
  const pal = usePaleta();
  const { token } = useLocalSearchParams<{ token: string }>();
  const [r, setR] = useState<Recibo | null | undefined>(undefined);
  const [negocio, setNegocio] = useState<Negocio | null>(null);

  useEffect(() => {
    (async () => {
      const [rec, n] = await Promise.all([obtenerPorToken(db, String(token ?? '').toLowerCase()), leerNegocio(db)]);
      setR(rec);
      setNegocio(n);
    })().catch(() => setR(null));
  }, [db, token]);

  const salir = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const encabezado = <EncabezadoApp titulo="Verificación" subtitulo="Comprueba si el recibo es auténtico" onAtras={salir} />;

  if (r === undefined) return <Pantalla encabezado={encabezado}><Cargando filas={3} /></Pantalla>;
  if (!r)
    return (
      <Pantalla encabezado={encabezado}>
        <Aviso titulo="Código no válido" mensaje={`Este código no corresponde a ningún recibo. ${MENSAJES.rp02}`} imagen={imagenes.vacios.verificacion} accion="Verificar otro" iconoAccion="qr-code" onAccion={() => router.replace('/verificar')} />
      </Pantalla>
    );

  const vigente = !r.anulado;
  const color = vigente ? pal.exito : pal.peligro;
  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <Hoja relleno={espacios.xl} curva className="items-center gap-m">
          <View className={`h-[84px] w-[84px] items-center justify-center rounded-pildora ${vigente ? 'bg-exito-suave' : 'bg-peligro-suave'}`}>
            <Ionicons name={vigente ? 'shield-checkmark' : 'close-circle'} size={46} color={color} />
          </View>
          <Text className="text-center font-extra text-[24px] text-tinta">{vigente ? 'Recibo auténtico y vigente' : 'Recibo anulado'}</Text>
          <Text className="text-center text-[14.5px] text-gris">
            {vigente ? `Emitido por ${negocio?.nombre ?? 'el negocio'}.` : `Este documento fue anulado el ${fechaCorta(r.anulado_en ?? r.fecha)} y no tiene validez.`}
          </Text>
        </Hoja>
      </Aparece>
      <Aparece indice={1}>
        <Hoja relleno={espacios.xl} className="gap-xs">
          <FilaDato etiqueta="Documento" valor={textoTipo(r.tipo)} />
          <FilaDato etiqueta="Número" valor={numeroRecibo(r.numero, negocio?.prefijo)} destacado />
          <FilaDato etiqueta="Monto" valor={formatearMonto(r.total)} destacado />
          <FilaDato etiqueta="Fecha" valor={`${fechaCorta(r.fecha)}${r.hora ? ` · ${r.hora}` : ''}`} />
          <FilaDato etiqueta="Estado" valor={vigente ? 'Vigente' : 'Anulado'} color={color} separador={false} />
        </Hoja>
      </Aparece>
      <Aparece indice={2}>
        <View className="flex-row items-center gap-m px-s">
          <Image source={imagenes.ilustraciones.verificacion} style={{ width: 88, height: 55 }} resizeMode="contain" accessibilityIgnoresInvertColors />
          <Text className="flex-1 text-[12.5px] text-gris">Por privacidad, esta página no muestra el nombre ni los datos de quien pagó.</Text>
        </View>
      </Aparece>
      <BotonDegradado texto="Verificar otro recibo" icono="qr-code" variante="contorno" onPress={() => router.replace('/verificar')} />
    </Pantalla>
  );
}
