import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BotonDegradado, BotonRedondo, Campo, Cargando, EncabezadoApp, Hoja, HojaApp, Insignia, OpcionHoja, Pantalla, Separador, useDialogos } from '../src/components/ui';
import { cambiarActivoVendedor, crearVendedor, editarVendedor, listarVendedores, vendedorConNombre, type Vendedor } from '../src/db/vendedores';
import { formatearMonto, hoyISO } from '../src/lib/format';
import { MENSAJES } from '../src/lib/recibo';
import { validarNombreVendedor, validarPin } from '../src/lib/vendedor';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

type Form = { id?: number; nombre: string; telefono: string; pin: string };

/** HU-03: el dueño registra vendedores con PIN, los edita y los desactiva sin borrar sus recibos (RP-03). */
export default function Vendedores() {
  const db = useSQLiteContext();
  const { opciones, confirmar, toast } = useDialogos();
  const hoy = hoyISO();
  const [lista, setLista] = useState<Vendedor[] | null>(null);
  const [form, setForm] = useState<Form | null>(null);
  const [errores, setErrores] = useState<Partial<Form>>({});
  const [guardando, setGuardando] = useState(false);

  const cargar = useCallback(async () => setLista(await listarVendedores(db, hoy)), [db, hoy]);
  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  async function guardar() {
    if (!form) return;
    const e: Partial<Form> = {};
    const eN = validarNombreVendedor(form.nombre);
    if (eN) e.nombre = eN;
    else if (await vendedorConNombre(db, form.nombre, form.id)) e.nombre = 'Ya hay un vendedor con ese nombre';
    // Al editar, el PIN vacío deja el que tenía.
    const eP = form.id && !form.pin ? null : validarPin(form.pin);
    if (eP) e.pin = eP;
    setErrores(e);
    if (Object.keys(e).length) return;
    setGuardando(true);
    try {
      const datos = { nombre: form.nombre.trim(), telefono: form.telefono.trim() || null };
      if (form.id) await editarVendedor(db, form.id, { ...datos, pin: form.pin || null });
      else await crearVendedor(db, { ...datos, pin: form.pin });
      toast({ texto: form.id ? 'Guardado correctamente.' : `${datos.nombre} ya puede cobrar con su PIN`, icono: 'checkmark-circle' });
      setForm(null);
      await cargar();
    } finally {
      setGuardando(false);
    }
  }

  async function alternar(v: Vendedor) {
    const desactivar = !!v.activo;
    const ok = await confirmar({
      titulo: desactivar ? `¿Desactivar a ${v.nombre}?` : `¿Activar a ${v.nombre}?`,
      mensaje: desactivar ? `${MENSAJES.rp03} Sus recibos y cierres se conservan.` : 'Podrá volver a cobrar con su PIN.',
      icono: desactivar ? 'person-remove-outline' : 'person-add-outline',
      textoAceptar: desactivar ? 'Desactivar' : 'Activar',
      peligro: desactivar,
    });
    if (!ok) return;
    await cambiarActivoVendedor(db, v.id, !desactivar);
    await cargar();
  }

  function menu(v: Vendedor) {
    opciones(v.nombre, [
      { icono: 'create-outline', texto: 'Editar nombre, teléfono o PIN', onPress: () => { setErrores({}); setForm({ id: v.id, nombre: v.nombre, telefono: v.telefono ?? '', pin: '' }); } },
      { icono: 'receipt-outline', texto: 'Ver sus cierres', onPress: () => router.push(`/cierres?vendedor=${v.id}`) },
      { icono: v.activo ? 'person-remove-outline' : 'person-add-outline', texto: v.activo ? 'Desactivar' : 'Activar', peligro: !!v.activo, onPress: () => void alternar(v) },
    ]);
  }

  const nuevo = () => {
    setErrores({});
    setForm({ nombre: '', telefono: '', pin: '' });
  };

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo="Vendedores"
          subtitulo="Quienes cobran, cada uno con su PIN"
          onAtras={() => (router.canGoBack() ? router.back() : router.replace('/ajustes'))}
          acciones={<BotonRedondo icono="person-add" etiqueta="Nuevo vendedor" onPress={nuevo} />}
        />
      }
    >
      {!lista ? (
        <Cargando filas={3} />
      ) : lista.length === 0 ? (
        <Aviso titulo="Todavía no hay vendedores" mensaje="Registra a quienes cobran: cada recibo queda a nombre de quien lo emitió y el cierre del día se hace por vendedor." imagen={imagenes.vacios.vendedores} accion="Registrar vendedor" iconoAccion="person-add" onAccion={nuevo} />
      ) : (
        <Aparece>
          <Hoja relleno={espacios.m}>
            {lista.map((v, i) => (
              <View key={v.id}>
                {i > 0 ? <Separador /> : null}
                <OpcionHoja
                  icono="person-circle"
                  texto={v.nombre}
                  detalle={v.activo ? `${v.recibosHoy} hoy · ${formatearMonto(v.vendidoHoy)}${v.telefono ? ` · ${v.telefono}` : ''}` : 'No puede emitir recibos'}
                  derecha={v.activo ? undefined : <Insignia texto="Desactivado" tono="neutro" />}
                  onPress={() => menu(v)}
                />
              </View>
            ))}
          </Hoja>
          <Text className="mt-m text-center text-[12.5px] text-gris">Toca un vendedor para editarlo o desactivarlo.</Text>
        </Aparece>
      )}

      <HojaApp visible={!!form} titulo={form?.id ? 'Editar vendedor' : 'Nuevo vendedor'} subtitulo="El PIN tiene 4 números y no se muestra después" onCerrar={() => setForm(null)}>
        {form ? (
          <View className="gap-m pt-m">
            <Campo etiqueta="Nombre" icono="person-outline" placeholder="Ej.: Ana Quispe" value={form.nombre} onChangeText={(t) => setForm({ ...form, nombre: t })} error={errores.nombre} maxLength={40} />
            <Campo etiqueta="Teléfono (opcional)" icono="call-outline" placeholder="Ej.: 71234567" keyboardType="phone-pad" value={form.telefono} onChangeText={(t) => setForm({ ...form, telefono: t })} maxLength={15} />
            <Campo
              etiqueta={form.id ? 'PIN nuevo (opcional)' : 'PIN'}
              icono="keypad-outline"
              placeholder="4 números"
              keyboardType="number-pad"
              secreto
              maxLength={4}
              value={form.pin}
              onChangeText={(t) => setForm({ ...form, pin: t.replace(/\D/g, '') })}
              error={errores.pin}
              ayuda={form.id ? 'Déjalo vacío para mantener el PIN actual' : 'Evita 1234 o el mismo número repetido'}
            />
            <BotonDegradado texto="Guardar" icono="checkmark" onPress={() => void guardar()} cargando={guardando} />
          </View>
        ) : null}
      </HojaApp>
    </Pantalla>
  );
}
