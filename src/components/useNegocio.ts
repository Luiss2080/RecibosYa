import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import { leerNegocio, type Negocio } from '../db/negocio';

/** Datos del negocio (prefijo de la numeración, nombre…), releídos al volver a la pantalla. */
export function useNegocio(): Negocio | null {
  const db = useSQLiteContext();
  const [n, setN] = useState<Negocio | null>(null);
  useFocusEffect(
    useCallback(() => {
      leerNegocio(db).then(setN).catch(() => undefined);
    }, [db]),
  );
  return n;
}
