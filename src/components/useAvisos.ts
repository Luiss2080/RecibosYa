import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import { listarCierres, pendientesDeCierre } from '../db/cierres';
import { avisosLeidos } from '../db/negocioDatos';
import { contarVendedores, vendedorActivo } from '../db/vendedores';
import { generarAvisos, type Aviso } from '../lib/avisos';
import { sumarDias } from '../lib/fechas';
import { hoyISO } from '../lib/format';
import { usePreferencias } from '../ui/preferencias';

export type AvisoConEstado = Aviso & { leido: boolean };

/** Avisos del negocio con su estado de leído, según las preferencias del teléfono. */
export function useAvisos() {
  const db = useSQLiteContext();
  const { avisarCierre, avisarDiferencia, avisarFuera } = usePreferencias();
  const [avisos, setAvisos] = useState<AvisoConEstado[] | null>(null);

  const cargar = useCallback(async () => {
    const hoy = hoyISO();
    const ayer = sumarDias(hoy, -1);
    const [deHoy, deAyer, cierres, activo, vendedores, leidos] = await Promise.all([
      pendientesDeCierre(db, hoy),
      pendientesDeCierre(db, ayer),
      listarCierres(db, { limite: 40 }),
      vendedorActivo(db, hoy),
      contarVendedores(db),
      avisosLeidos(db),
    ]);
    const semana = sumarDias(hoy, -7);
    const r = generarAvisos(
      {
        pendientes: [...deAyer.map((p) => ({ ...p, fecha: ayer })), ...deHoy.map((p) => ({ ...p, fecha: hoy }))],
        cierres: cierres.filter((c) => c.fecha >= semana),
        hayVendedorActivo: !!activo,
        hayVendedores: vendedores > 0,
      },
      hoy,
      { avisarCierre, avisarDiferencia, avisarFuera },
    ).map((a) => ({ ...a, leido: leidos.has(a.clave) }));
    setAvisos(r);
    return r;
  }, [db, avisarCierre, avisarDiferencia, avisarFuera]);

  return { avisos, cargar, sinLeer: (avisos ?? []).filter((a) => !a.leido).length };
}
