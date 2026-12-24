import { useSQLiteContext } from 'expo-sqlite';
import { useCallback } from 'react';

import { leerNegocio } from '../db/negocio';
import { listarItems, type Recibo } from '../db/recibos';
import { compartirPdf, imagenParaPdf } from '../lib/archivos';
import { htmlRecibo } from '../lib/documentos';
import { codigoCorto, enlaceVerificacion } from '../lib/enlace';
import { hoyISO } from '../lib/format';
import { trazoQR } from '../lib/matrizQR';
import { mostrarTelefono } from '../lib/mensajes';
import { numeroRecibo, textoTipo } from '../lib/recibo';
import { imagenes } from '../ui/imagenes';
import { useDialogos } from './ui';

/** HU-01 y HU-02: genera y comparte el PDF del recibo con los datos del negocio, el logo y el QR. */
export function usePdf() {
  const db = useSQLiteContext();
  const { avisar } = useDialogos();

  const compartir = useCallback(
    async (r: Recibo) => {
      try {
        const [n, items] = await Promise.all([leerNegocio(db), listarItems(db, r.id)]);
        const marca = n.logo ? null : await imagenParaPdf(imagenes.marcaPdf);
        const enlace = enlaceVerificacion(r.token);
        const html = htmlRecibo(
          {
            negocio: { ...n, telefono: n.telefono ? mostrarTelefono(n.telefono) : null },
            numero: r.numero,
            tipo: r.tipo,
            fecha: r.fecha,
            hora: r.hora,
            cliente: r.cliente ? { nombre: r.cliente, documento: r.documento } : null,
            concepto: r.concepto,
            items,
            descuento: r.descuento,
            medio: r.medio,
            vendedor: r.vendedor ?? r.emisor,
            notas: r.notas,
            qr: { ...trazoQR(enlace), codigo: codigoCorto(r.token), enlace },
            anulado: r.anulado ? { en: (r.anulado_en ?? r.fecha).slice(0, 10), motivo: r.motivo ?? '' } : null,
          },
          hoyISO(),
          marca,
        );
        await compartirPdf(html, `${textoTipo(r.tipo)} ${numeroRecibo(r.numero, n.prefijo)}`);
      } catch (e) {
        void avisar({ titulo: 'No se pudo generar el PDF', mensaje: e instanceof Error ? e.message : 'Intenta de nuevo.', tipo: 'error' });
      }
    },
    [db, avisar],
  );

  return { compartir };
}
