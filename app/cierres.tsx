import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Aparece, Aviso, Cargando, Chips, EncabezadoApp, Hoja, OpcionHoja, Pantalla, Separador } from '../src/components/ui';
import { listarCierres, type Cierre } from '../src/db/cierres';
import { listarVendedores, type Vendedor } from '../src/db/vendedores';
import { diferencia, textoDiferencia } from '../src/lib/cierre';
import { fechaCorta } from '../src/lib/fechas';
import { formatearMonto, hoyISO } from '../src/lib/format';
import { useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { espacios } from '../src/ui/tokens';

/** Historial de cierres por vendedor con su diferencia (HU-04). */
export default function Cierres() {
  const db = useSQLiteContext();
  const pal = usePaleta();
  const { esTablet } = useDiseno();
  const param = useLocalSearchParams<{ vendedor?: string }>().vendedor;
  const [vendedor, setVendedor] = useState<number>(param ? Number(param) : 0);
  const [vendedores, setVendedores] = useState<Vendedor[]>([]);
  const [lista, setLista] = useState<Cierre[] | null>(null);

  useFocusEffect(
    useCallback(() => {
      void Promise.all([listarCierres(db, { vendedorId: vendedor || null }), listarVendedores(db, hoyISO())]).then(([c, v]) => {
        setLista(c);
        setVendedores(v);
      });
    }, [db, vendedor]),
  );

  const totalDif = (lista ?? []).reduce((s, c) => s + diferencia(c.esperado, c.entregado), 0);

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Cierres" subtitulo="Historial de cierres por vendedor" onAtras={() => (router.canGoBack() ? router.back() : router.replace('/cierre'))} />}>
      <Aparece>
        <Hoja className="gap-m">
          <Chips<number> etiqueta="Vendedor" deslizable valor={vendedor} onCambiar={setVendedor} opciones={[{ valor: 0, texto: 'Todos' }, ...vendedores.map((v) => ({ valor: v.id, texto: v.nombre }))]} />
          {lista?.length ? (
            <Text className="text-[13px] text-gris">
              {lista.length} {lista.length === 1 ? 'cierre' : 'cierres'} · diferencia acumulada {totalDif < 0 ? '−' : ''}
              {formatearMonto(Math.abs(totalDif))}
            </Text>
          ) : null}
        </Hoja>
      </Aparece>
      {!lista ? (
        <Cargando filas={5} />
      ) : lista.length === 0 ? (
        <Aviso titulo="Todavía no hay cierres" mensaje="Al terminar el día, cierra la caja de cada vendedor desde la pestaña Cierre." imagen={imagenes.vacios.cierres} accion="Ir al cierre" iconoAccion="lock-closed" onAccion={() => router.push('/cierre')} />
      ) : (
        <Aparece indice={1}>
          <Hoja relleno={espacios.m} className={esTablet ? 'flex-row flex-wrap' : ''}>
            {lista.map((c, i) => {
              const dif = diferencia(c.esperado, c.entregado);
              const t = textoDiferencia(dif);
              return (
                <View key={c.id} className={esTablet ? 'w-1/2 px-s' : ''}>
                  {i > 0 && !(esTablet && i < 2) ? <Separador /> : null}
                  <OpcionHoja
                    icono="lock-closed"
                    texto={`${c.vendedor} · ${fechaCorta(c.fecha)}`}
                    detalle={`Esperado ${formatearMonto(c.esperado)} · entregado ${formatearMonto(c.entregado)}${c.fuera ? ` · ${c.fuera} después del cierre` : ''}`}
                    derecha={
                      <Text className="font-extra text-[14px]" style={{ color: t.tono === 'deuda' ? pal.peligro : t.tono === 'exito' ? pal.exito : pal.acento }}>
                        {t.tono === 'exito' ? 'Cuadra' : `${dif < 0 ? '−' : '+'}${formatearMonto(Math.abs(dif))}`}
                      </Text>
                    }
                    onPress={() => router.push(`/cierre?vendedor=${c.vendedor_id}&fecha=${c.fecha}`)}
                  />
                </View>
              );
            })}
          </Hoja>
        </Aparece>
      )}
    </Pantalla>
  );
}
