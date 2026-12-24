import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';

import { useSesion } from '../src/auth';
import { Text } from '../src/components/Texto';
import { TecladoPin } from '../src/components/vendedor/TecladoPin';
import { Aparece, Avatar, Aviso, BotonDegradado, Cargando, EncabezadoApp, Hoja, OpcionHoja, Pantalla, Separador, TituloSeccion, useDialogos } from '../src/components/ui';
import { elegirVendedor, idVendedorActivo, listarVendedores, soltarVendedor, type Vendedor } from '../src/db/vendedores';
import { formatearMonto, hoyISO } from '../src/lib/format';
import { LARGO_PIN } from '../src/lib/vendedor';
import { useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

/** HU-03: quién cobra en este teléfono. Cada vendedor entra con su PIN; un desactivado no aparece (RP-03). */
export default function ElegirVendedor() {
  const db = useSQLiteContext();
  const { puede } = useSesion();
  const { toast } = useDialogos();
  const { esTablet } = useDiseno();
  const hoy = hoyISO();
  const [lista, setLista] = useState<Vendedor[] | null>(null);
  const [activo, setActivo] = useState<number | null>(null);
  const [elegido, setElegido] = useState<Vendedor | null>(null);
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string>();

  useFocusEffect(
    useCallback(() => {
      void Promise.all([listarVendedores(db, hoy, true), idVendedorActivo(db)]).then(([l, a]) => {
        setLista(l);
        setActivo(a);
      });
    }, [db, hoy]),
  );

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/'));

  // Al completar los 4 números se comprueba solo.
  useEffect(() => {
    if (!elegido || pin.length < LARGO_PIN) return;
    void elegirVendedor(db, elegido.id, pin).then((r) => {
      if (r.ok) {
        toast({ texto: `Ahora cobra ${elegido.nombre}`, icono: 'person-circle' });
        if (router.canGoBack()) router.back();
        else router.replace('/');
      } else {
        setError(r.error);
        setPin('');
      }
    });
  }, [db, elegido, pin, toast]);

  async function soltar() {
    await soltarVendedor(db);
    setActivo(null);
    toast({ texto: 'Nadie cobra en este teléfono', icono: 'log-out' });
  }

  const encabezado = <EncabezadoApp titulo="¿Quién cobra?" subtitulo="Elige tu nombre y escribe tu PIN" onAtras={elegido ? () => { setElegido(null); setPin(''); setError(undefined); } : volver} />;

  return (
    <Pantalla encabezado={encabezado}>
      {!lista ? (
        <Cargando filas={3} />
      ) : lista.length === 0 ? (
        <Aviso
          titulo="Todavía no hay vendedores"
          mensaje="Registra a quienes cobran en el negocio, cada uno con su PIN de 4 números."
          imagen={imagenes.vacios.vendedores}
          accion={puede('vendedores') ? 'Registrar vendedores' : undefined}
          iconoAccion="person-add"
          onAccion={() => router.replace('/vendedores')}
        />
      ) : elegido ? (
        <Aparece>
          <Hoja relleno={espacios.xl} curva className={`items-center gap-l ${esTablet ? 'mx-auto w-[460px]' : ''}`}>
            <Avatar nombre={elegido.nombre} tamano={72} />
            <View className="items-center">
              <Text className="font-extra text-[20px] text-tinta">{elegido.nombre}</Text>
              <Text className="text-[13.5px] text-gris">Escribe tu PIN de {LARGO_PIN} números</Text>
            </View>
            <TecladoPin valor={pin} onCambiar={(v) => { setPin(v); setError(undefined); }} error={error} />
          </Hoja>
        </Aparece>
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.m}>
              {lista.map((v, i) => (
                <View key={v.id}>
                  {i > 0 ? <Separador /> : null}
                  <OpcionHoja
                    icono="person-circle"
                    texto={v.nombre}
                    detalle={`${v.recibosHoy} ${v.recibosHoy === 1 ? 'recibo' : 'recibos'} hoy · ${formatearMonto(v.vendidoHoy)}`}
                    elegida={v.id === activo}
                    onPress={() => setElegido(v)}
                  />
                </View>
              ))}
            </Hoja>
          </Aparece>
          <Aparece indice={1} className="gap-m">
            <TituloSeccion titulo="Cambio de turno" subtitulo="Al terminar, suelta el teléfono para que nadie emita a tu nombre" />
            <View className="flex-row flex-wrap gap-s">
              {activo != null ? <BotonDegradado texto="Soltar el teléfono" icono="log-out-outline" variante="contorno" className="min-w-[150px] flex-1" onPress={() => void soltar()} /> : null}
              {puede('vendedores') ? <BotonDegradado texto="Administrar vendedores" icono="people-outline" variante="contorno" className="min-w-[150px] flex-1" onPress={() => router.push('/vendedores')} /> : null}
            </View>
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}
