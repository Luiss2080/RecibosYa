import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BarraRanking, BarrasDobles, Cargando, Chips, ContadorMonto, EncabezadoApp, Hoja, IconoMarca, Pantalla, Pulsa, TituloSeccion } from '../src/components/ui';
import { resumenCierresMes } from '../src/db/cierres';
import { porMedio, porVendedor, serieDias, serieMeses, topProductos, totalesRango, type Punto, type Ranking, type Totales } from '../src/db/estadisticas';
import { inicioMes, mesCorto, nombreMes, sumarDias } from '../src/lib/fechas';
import { formatearMonto, hoyISO } from '../src/lib/format';
import { textoMedio } from '../src/lib/recibo';
import { colores } from '../src/theme';
import { anchoCelda, useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';

type Modo = 'dia' | 'mes';
type Datos = { totales: Totales; serie: Punto[]; medios: Ranking[]; vendedores: Ranking[]; productos: Ranking[]; difCierres: number; cierres: number };

/** Resumen del día y del mes (HU-04, F4): lo vendido, anulados, medios de pago, vendedores y productos. */
export default function Resumen() {
  const db = useSQLiteContext();
  const { esTablet, anchoUtil } = useDiseno();
  const [modo, setModo] = useState<Modo>('dia');
  const [datos, setDatos] = useState<Datos | null>(null);
  const hoy = hoyISO();

  const cargar = useCallback(async () => {
    const r = modo === 'dia' ? { desde: hoy, hasta: hoy } : { desde: inicioMes(hoy), hasta: hoy };
    const [totales, serie, medios, vendedores, productos, c] = await Promise.all([
      totalesRango(db, r),
      modo === 'dia' ? serieDias(db, sumarDias(hoy, -6), hoy) : serieMeses(db, hoy, 6),
      porMedio(db, r),
      porVendedor(db, r),
      topProductos(db, r),
      resumenCierresMes(db, hoy.slice(0, 7)),
    ]);
    setDatos({ totales, serie, medios, vendedores, productos, difCierres: c.diferencia, cierres: c.cierres });
  }, [db, modo, hoy]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const ancho = anchoCelda(anchoUtil, esTablet ? 4 : 2, 12);
  const mitad = esTablet ? anchoCelda(anchoUtil, 2) : undefined;
  const t = datos?.totales;
  const vacio = t && t.vendido === 0 && t.anulados === 0 && datos.serie.every((p) => !p.total);

  const ranking = (titulo: string, subtitulo: string, filas: Ranking[], texto: (r: Ranking) => string, ruta?: (r: Ranking) => string) => (
    <Hoja className="gap-m">
      <TituloSeccion titulo={titulo} subtitulo={subtitulo} />
      {filas.length === 0 ? (
        <Text className="text-[14px] text-gris">Sin ventas en el período.</Text>
      ) : (
        filas.map((r, i) => (
          <Pulsa key={r.clave} disabled={!ruta} onPress={() => ruta && router.push(ruta(r) as never)} accessibilityLabel={`${texto(r)}: ${formatearMonto(r.valor)}`} className="gap-[6px]">
            <View className="flex-row justify-between gap-m">
              <Text className="flex-1 font-negrita text-[14px] text-tinta" numberOfLines={1}>
                {texto(r)}
              </Text>
              <Text className="font-extra text-[14px] text-tinta">{formatearMonto(r.valor)}</Text>
            </View>
            <BarraRanking fraccion={r.valor / (filas[0].valor || 1)} retraso={i * 80} color={i === 0 ? colores.primario : colores.claro} />
          </Pulsa>
        ))
      )}
    </Hoja>
  );

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Resumen" subtitulo={modo === 'dia' ? 'Lo vendido hoy' : `Lo vendido en ${nombreMes(hoy)}`} onAtras={() => (router.canGoBack() ? router.back() : router.replace('/'))} />}>
      <Aparece>
        <Hoja relleno={12}>
          <Chips<Modo> etiqueta="Período" valor={modo} onCambiar={setModo} opciones={[{ valor: 'dia', texto: 'Hoy', icono: 'today' }, { valor: 'mes', texto: 'Este mes', icono: 'calendar' }]} />
        </Hoja>
      </Aparece>
      {!datos || !t ? (
        <Cargando filas={4} />
      ) : vacio ? (
        <Aviso titulo="Todavía no hay ventas" mensaje="Cuando emitas recibos, aquí verás lo vendido por día y por mes." imagen={imagenes.vacios.reporte} accion="Emitir recibo" iconoAccion="add-circle" onAccion={() => router.push('/recibo')} />
      ) : (
        <>
          <View className="flex-row flex-wrap gap-m">
            {(
              [
                ['cash', 'Vendido (vigentes)', t.vendido, false],
                ['receipt', `${t.recibos} recibos · ${t.notas} notas`, null, true],
                ['close-circle', `${t.anulados} anulados (no suman)`, t.montoAnulado, false],
                ['lock-closed', `Diferencia de ${datos.cierres} cierres del mes`, datos.difCierres, true],
              ] as const
            ).map(([icono, etiqueta, valor, oscuro], i) => (
              <Aparece key={icono} indice={i} style={{ width: ancho }}>
                <Hoja className="gap-s" relleno={14}>
                  <IconoMarca icono={icono} tamano={40} variante={oscuro ? 'oscuro' : 'marca'} />
                  {valor != null ? <ContadorMonto valor={valor} className="font-extra text-[18px] text-tinta" numberOfLines={1} adjustsFontSizeToFit /> : <Text className="font-extra text-[18px] text-tinta">{t.recibos + t.notas}</Text>}
                  <Text className="text-[12.5px] text-gris" numberOfLines={2}>
                    {etiqueta}
                  </Text>
                </Hoja>
              </Aparece>
            ))}
          </View>

          <Aparece indice={2}>
            <Hoja className="gap-m">
              <TituloSeccion titulo={modo === 'dia' ? 'Últimos 7 días' : 'Últimos 6 meses'} subtitulo="Solo recibos vigentes" />
              <BarrasDobles
                datos={datos.serie.map((p) => ({ etiqueta: modo === 'dia' ? p.fecha.slice(8) : mesCorto(p.fecha), a: 0, b: p.total, resaltada: modo === 'dia' ? p.fecha === hoy : p.fecha.slice(0, 7) === hoy.slice(0, 7) }))}
                colorA={colores.claro}
                colorB={colores.primario}
                describir={(d) => `${d.etiqueta}: ${formatearMonto(d.b)}`}
                alto={esTablet ? 200 : 150}
              />
            </Hoja>
          </Aparece>

          <View className={esTablet ? 'flex-row flex-wrap gap-l' : 'gap-l'}>
            <Aparece indice={3} style={mitad ? { width: mitad } : undefined}>
              {ranking('Por vendedor', 'Quién vendió más', datos.vendedores, (r) => r.texto, (r) => `/cierre?vendedor=${r.id}`)}
            </Aparece>
            <Aparece indice={4} style={mitad ? { width: mitad } : undefined}>
              {ranking('Medios de pago', 'Cómo te pagaron', datos.medios, (r) => `${textoMedio(r.texto)} (${r.cantidad})`)}
            </Aparece>
            <Aparece indice={5} style={mitad ? { width: mitad } : undefined}>
              {ranking('Productos más vendidos', 'Por monto', datos.productos, (r) => r.texto)}
            </Aparece>
          </View>
        </>
      )}
    </Pantalla>
  );
}
