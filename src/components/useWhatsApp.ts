import { useSQLiteContext } from 'expo-sqlite';
import { useCallback } from 'react';
import { Linking } from 'react-native';

import { leerNegocio } from '../db/negocio';
import { textoPlantilla } from '../db/negocioDatos';
import type { Recibo } from '../db/recibos';
import { codigoCorto, enlaceVerificacion } from '../lib/enlace';
import { fechaCorta } from '../lib/fechas';
import { formatearMonto } from '../lib/format';
import { enlaceWhatsApp, llenarPlantilla, motivoSinWhatsApp, normalizarTelefono, type ClavePlantilla } from '../lib/mensajes';
import { numeroRecibo, textoTipo } from '../lib/recibo';
import { useDialogos } from './ui';

/** Escribir al cliente por WhatsApp con la plantilla llena; si falta el teléfono explica qué falta. */
export function useWhatsApp() {
  const db = useSQLiteContext();
  const { avisar, opciones } = useDialogos();

  const enviar = useCallback(
    async (r: Recibo, clave: ClavePlantilla) => {
      const nombre = r.cliente ?? 'Consumidor final';
      if (!r.cliente_id) {
        void avisar({ titulo: 'Sin cliente', mensaje: 'Este recibo es de un consumidor final sin teléfono. Comparte el PDF para enviarlo.', icono: 'call-outline', textoAceptar: 'Entendido' });
        return;
      }
      const motivo = motivoSinWhatsApp({ nombre, telefono: r.telefono });
      if (motivo) {
        void avisar({ titulo: r.telefono ? 'Teléfono no válido' : 'Falta el teléfono', mensaje: motivo, icono: 'call-outline', textoAceptar: 'Entendido' });
        return;
      }
      const negocio = await leerNegocio(db);
      const texto = llenarPlantilla(await textoPlantilla(db, clave), {
        cliente: nombre.split(' ')[0],
        negocio: negocio.nombre,
        numero: numeroRecibo(r.numero, negocio.prefijo),
        tipo: textoTipo(r.tipo).toLowerCase(),
        total: formatearMonto(r.total),
        fecha: fechaCorta(r.fecha),
        enlace: enlaceVerificacion(r.token),
        codigo: codigoCorto(r.token),
        motivo: r.motivo ?? '',
      });
      try {
        await Linking.openURL(enlaceWhatsApp(normalizarTelefono(r.telefono)!, texto));
      } catch {
        void avisar({ titulo: 'No se pudo abrir WhatsApp', mensaje: 'Revisa que esté instalado en el teléfono.', tipo: 'error' });
      }
    },
    [db, avisar],
  );

  /** Deja elegir el mensaje: enviar el recibo, agradecer o avisar la anulación. */
  const elegir = useCallback(
    (r: Recibo) =>
      opciones(
        `Escribir a ${(r.cliente ?? 'Consumidor final').split(' ')[0]}`,
        r.anulado
          ? [{ icono: 'close-circle-outline', texto: 'Avisar la anulación', detalle: r.motivo ?? undefined, onPress: () => void enviar(r, 'anulacion') }]
          : [
              { icono: 'paper-plane-outline', texto: 'Enviar el recibo', detalle: `${formatearMonto(r.total)} con código de verificación`, onPress: () => void enviar(r, 'envio') },
              { icono: 'heart-outline', texto: 'Agradecer la compra', detalle: 'Mensaje corto de agradecimiento', onPress: () => void enviar(r, 'gracias') },
            ],
        'Se abre WhatsApp con el mensaje listo para enviar',
      ),
    [opciones, enviar],
  );

  return { enviar, elegir };
}
