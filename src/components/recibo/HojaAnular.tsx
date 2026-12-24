import { useState } from 'react';
import { View } from 'react-native';

import { MENSAJES, MOTIVOS_ANULACION, validarAnulacion } from '../../lib/recibo';
import { BotonDegradado, Campo, Chips, HojaApp } from '../ui';

type Props = { visible: boolean; numero: string; onAnular: (motivo: string) => Promise<void>; onCerrar: () => void };

/** HU-05: anular con motivo (frecuente o escrito); el recibo no se borra. */
export function HojaAnular({ visible, numero, onAnular, onCerrar }: Props) {
  const [motivo, setMotivo] = useState('');
  const [error, setError] = useState<string>();
  const [guardando, setGuardando] = useState(false);

  async function anular() {
    const e = validarAnulacion({ anulado: 0 }, motivo);
    if (e) return setError(e);
    setGuardando(true);
    try {
      await onAnular(motivo.trim());
      setMotivo('');
    } catch (x) {
      setError(x instanceof Error ? x.message : 'No se pudo anular. Intenta de nuevo.');
    } finally {
      setGuardando(false);
    }
  }

  return (
    <HojaApp visible={visible} titulo={`Anular ${numero}`} subtitulo={MENSAJES.rp05} onCerrar={onCerrar}>
      <View className="gap-m pt-m">
        <Chips<string> etiqueta="Motivos frecuentes" valor={(MOTIVOS_ANULACION as readonly string[]).includes(motivo) ? motivo : null} onCambiar={(m) => { setMotivo(m); setError(undefined); }} opciones={MOTIVOS_ANULACION.map((m) => ({ valor: m, texto: m }))} />
        <Campo etiqueta="Motivo" icono="create-outline" placeholder="Explica por qué se anula" value={motivo} onChangeText={(t) => { setMotivo(t); setError(undefined); }} error={error} multiline maxLength={200} />
        <BotonDegradado texto="Anular recibo" icono="close-circle" variante="peligro" onPress={() => void anular()} cargando={guardando} />
        <BotonDegradado texto="Cancelar" variante="contorno" onPress={onCerrar} />
      </View>
    </HojaApp>
  );
}
