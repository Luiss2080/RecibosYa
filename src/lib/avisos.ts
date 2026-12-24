/** Avisos del negocio (notificaciones dentro de la app): se calculan con los datos, sin servidor. */
import { diferencia } from './cierre';
import { fechaCorta, sumarDias } from './fechas';
import { formatearMonto } from './format';

export type TipoAviso = 'cierre_pendiente' | 'diferencia' | 'fuera_cierre' | 'sin_vendedor';

export type Aviso = {
  /** Cambia si cambia la situación: así un aviso leído vuelve si el caso empeora. */
  clave: string;
  tipo: TipoAviso;
  titulo: string;
  detalle: string;
  /** A dónde lleva al tocarlo. */
  ruta: string;
  /** Más alto = más urgente (para ordenar). */
  peso: number;
};

export type DatosAvisos = {
  /** Vendedores con recibos en el día y sin cierre (hoy y ayer). */
  pendientes: { id: number; nombre: string; recibos: number; total: number; fecha: string }[];
  /** Cierres recientes (últimos 7 días). */
  cierres: { id: number; vendedor_id: number; vendedor: string; fecha: string; esperado: number; entregado: number; fuera: number; montoFuera: number }[];
  hayVendedorActivo: boolean;
  hayVendedores: boolean;
};

export type OpcionesAvisos = { avisarCierre: boolean; avisarDiferencia: boolean; avisarFuera: boolean };

export function generarAvisos(d: DatosAvisos, hoy: string, o: OpcionesAvisos): Aviso[] {
  const avisos: Aviso[] = [];
  const ayer = sumarDias(hoy, -1);
  if (o.avisarCierre) {
    for (const p of d.pendientes) {
      const esHoy = p.fecha === hoy;
      avisos.push({
        clave: `cierre:${p.id}:${p.fecha}:${p.recibos}`,
        tipo: 'cierre_pendiente',
        titulo: esHoy ? `Falta el cierre de hoy de ${p.nombre}` : `${p.nombre} no cerró el ${p.fecha === ayer ? 'día de ayer' : fechaCorta(p.fecha)}`,
        detalle: `${p.recibos} ${p.recibos === 1 ? 'recibo vigente' : 'recibos vigentes'} por ${formatearMonto(p.total)}.`,
        ruta: `/cierre?vendedor=${p.id}&fecha=${p.fecha}`,
        peso: esHoy ? 300 : 400,
      });
    }
  }
  for (const c of d.cierres) {
    const dif = diferencia(c.esperado, c.entregado);
    if (o.avisarDiferencia && dif < -0.004) {
      avisos.push({
        clave: `dif:${c.id}`,
        tipo: 'diferencia',
        titulo: `Faltaron ${formatearMonto(-dif)} en el cierre de ${c.vendedor}`,
        detalle: `Cierre del ${fechaCorta(c.fecha)}: esperado ${formatearMonto(c.esperado)}, entregado ${formatearMonto(c.entregado)}.`,
        ruta: `/cierre?vendedor=${c.vendedor_id}&fecha=${c.fecha}`,
        peso: 250,
      });
    }
    if (o.avisarFuera && c.fuera > 0) {
      avisos.push({
        clave: `fuera:${c.id}:${c.fuera}`,
        tipo: 'fuera_cierre',
        titulo: `${c.fuera} ${c.fuera === 1 ? 'recibo emitido' : 'recibos emitidos'} después del cierre`,
        detalle: `${c.vendedor}, ${fechaCorta(c.fecha)}: ${formatearMonto(c.montoFuera)} que no entraron en el cierre.`,
        ruta: `/cierre?vendedor=${c.vendedor_id}&fecha=${c.fecha}`,
        peso: 200,
      });
    }
  }
  if (d.hayVendedores && !d.hayVendedorActivo) {
    avisos.push({ clave: `sinvendedor:${hoy}`, tipo: 'sin_vendedor', titulo: 'Elige el vendedor que cobra', detalle: 'Sin vendedor activo no se pueden emitir recibos en este teléfono.', ruta: '/vendedor', peso: 500 });
  }
  return avisos.sort((a, b) => b.peso - a.peso);
}
