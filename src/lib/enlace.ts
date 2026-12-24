/** Enlace de verificación del recibo (HU-02): abre `verificar/<token>` en la app o en la vista web. */
import * as Linking from 'expo-linking';

export const RUTA_VERIFICAR = 'verificar';

export function enlaceVerificacion(token: string): string {
  return Linking.createURL(`/${RUTA_VERIFICAR}/${token}`);
}

/** Código corto para leer en voz alta o escribir: los primeros 12 caracteres del token en grupos de 4. */
export const codigoCorto = (token: string) => (token.slice(0, 12).match(/.{1,4}/g) ?? []).join('-').toUpperCase();
