import { Ionicons } from '@expo/vector-icons';
import { useCameraPermissions } from 'expo-camera';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useRef, useState } from 'react';
import { Image, View } from 'react-native';

import { Visor } from '../../src/components/escaner/Visor';
import { Text } from '../../src/components/Texto';
import { Aparece, BotonDegradado, Campo, EncabezadoApp, Hoja, Pantalla, TituloSeccion } from '../../src/components/ui';
import { obtenerPorCodigo } from '../../src/db/recibos';
import { leerToken } from '../../src/lib/recibo';
import { imagenes } from '../../src/ui/imagenes';
import { usePaleta } from '../../src/ui/paleta';
import { espacios } from '../../src/ui/tokens';

/** HU-02: verificar un recibo escaneando su QR o escribiendo el código o el enlace. */
export default function Verificar() {
  const db = useSQLiteContext();
  const pal = usePaleta();
  const [permiso, pedirPermiso] = useCameraPermissions();
  const [camara, setCamara] = useState(false);
  const [texto, setTexto] = useState('');
  const [error, setError] = useState<string>();
  const leido = useRef(false);

  async function verificar(valor: string) {
    const token = leerToken(valor);
    if (token) return router.push(`/verificar/${token}`);
    const r = await obtenerPorCodigo(db, valor);
    if (r) return router.push(`/verificar/${r.token}`);
    // Un código con forma válida pero inexistente va a la página que no muestra datos de nadie.
    if (valor.replace(/[^a-z0-9]/gi, '').length === 12) return router.push('/verificar/codigoinexistente0000');
    setError('Escribe el código de 12 caracteres (ej.: ABCD-EFGH-JKLM) o pega el enlace del recibo');
  }

  async function abrirCamara() {
    const p = permiso?.granted ? permiso : await pedirPermiso();
    if (!p.granted) {
      setError('Sin permiso de cámara: escribe el código que aparece debajo del QR.');
      return;
    }
    leido.current = false;
    setCamara(true);
  }

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Verificar recibo" subtitulo="Con el QR o el código" onAtras={() => (router.canGoBack() ? router.back() : router.replace('/'))} />}>
      <Aparece>
        <Hoja relleno={espacios.xl} curva className="gap-l">
          <View className="flex-row items-center gap-m">
            <Image source={imagenes.ilustraciones.verificacion} style={{ width: 112, height: 70 }} resizeMode="contain" accessibilityIgnoresInvertColors />
            <Text className="flex-1 text-[14px] text-gris">Escanea el QR impreso en el recibo o escribe su código para ver si es auténtico y si está vigente.</Text>
          </View>
          {camara ? (
            <View className="h-[300px] overflow-hidden rounded-tarjeta">
              <Visor
                activo
                linterna={false}
                lado={220}
                onLeer={(t) => {
                  if (leido.current) return;
                  leido.current = true;
                  setCamara(false);
                  void verificar(t);
                }}
              />
            </View>
          ) : null}
          <BotonDegradado texto={camara ? 'Cerrar la cámara' : 'Escanear QR'} icono={camara ? 'close' : 'scan'} variante={camara ? 'contorno' : 'marca'} onPress={() => (camara ? setCamara(false) : void abrirCamara())} />
        </Hoja>
      </Aparece>
      <Aparece indice={1}>
        <Hoja relleno={espacios.xl} className="gap-m">
          <TituloSeccion titulo="Escribir el código" subtitulo="Está debajo del QR en el PDF" />
          <Campo etiqueta="Código o enlace" icono="key-outline" placeholder="ABCD-EFGH-JKLM" autoCapitalize="characters" value={texto} onChangeText={(t) => { setTexto(t); setError(undefined); }} error={error} onSubmitEditing={() => void verificar(texto)} />
          <BotonDegradado texto="Verificar" icono="shield-checkmark" deshabilitado={!texto.trim()} onPress={() => void verificar(texto)} />
          <View className="flex-row items-center gap-s">
            <Ionicons name="lock-closed" size={15} color={pal.gris} />
            <Text className="flex-1 text-[12.5px] text-gris">Un código que no existe no muestra datos de nadie.</Text>
          </View>
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}
