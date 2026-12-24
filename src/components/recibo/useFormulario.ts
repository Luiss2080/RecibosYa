import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';

import { listarClientes, type ClienteResumen } from '../../db/clientes';
import { listarProductos, type Producto } from '../../db/productos';
import { datosParaDuplicar, editarRecibo, emitirRecibo, listarItems, obtenerRecibo } from '../../db/recibos';
import { vendedorActivo, type Vendedor } from '../../db/vendedores';
import { hoyISO, leerMonto, montoParaCampo, redondear } from '../../lib/format';
import { bytesAleatorios } from '../../lib/hash';
import { calcularTotales, generarToken, itemDesdeProducto, puedeEditar, puedeEmitir, validarRecibo, type CampoRecibo, type Item, type TipoRecibo } from '../../lib/recibo';
import { CONSUMIDOR_FINAL } from './SelectorCliente';

export type ErroresRecibo = Partial<Record<CampoRecibo, string>>;

/** Estado y reglas del formulario de recibo (emitir, editar o duplicar), separado de la pantalla. */
export function useFormularioRecibo(id: number | undefined, duplicar: number | undefined, clienteInicial: number | undefined, tipoInicial: TipoRecibo) {
  const db = useSQLiteContext();
  const [cargando, setCargando] = useState(true);
  const [bloqueado, setBloqueado] = useState<string | null>(null);
  const [clientes, setClientes] = useState<ClienteResumen[]>([]);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [vendedor, setVendedor] = useState<Vendedor | null>(null);
  const [tipo, setTipo] = useState<TipoRecibo>(tipoInicial);
  const [clienteId, setClienteId] = useState<number | null>(clienteInicial ?? null);
  const [clienteNombre, setClienteNombre] = useState(CONSUMIDOR_FINAL);
  const [concepto, setConcepto] = useState('');
  const [medio, setMedio] = useState('efectivo');
  const [descuento, setDescuento] = useState('');
  const [notas, setNotas] = useState('');
  const [items, setItems] = useState<Item[]>([]);
  const [errores, setErrores] = useState<ErroresRecibo>({});

  const cargarClientes = useCallback(async () => setClientes(await listarClientes(db)), [db]);
  const cargarVendedor = useCallback(async () => setVendedor(await vendedorActivo(db, hoyISO())), [db]);

  useEffect(() => {
    (async () => {
      const [lista, prods] = await Promise.all([listarClientes(db), listarProductos(db, { orden: 'usos' })]);
      setClientes(lista);
      setProductos(prods);
      await cargarVendedor();
      if (clienteInicial) setClienteNombre(lista.find((c) => c.id === clienteInicial)?.nombre ?? CONSUMIDOR_FINAL);
      const base = id ?? duplicar;
      if (base != null) {
        const r = await obtenerRecibo(db, base);
        if (!r) setBloqueado('El recibo ya no existe.');
        else {
          if (id != null) setBloqueado(puedeEditar({ anulado: r.anulado, cerrado: !!r.cerrado }));
          const d = id != null ? { tipo: r.tipo, clienteId: r.cliente_id, concepto: r.concepto ?? '', medio: r.medio, descuento: r.descuento, notas: r.notas, items: await listarItems(db, base) } : await datosParaDuplicar(db, base);
          if (d) {
            setTipo(d.tipo === 'nota' ? 'nota' : 'recibo');
            setClienteId(d.clienteId);
            setClienteNombre(r.cliente ?? CONSUMIDOR_FINAL);
            setConcepto(d.concepto);
            setMedio(d.medio);
            setDescuento(d.descuento ? montoParaCampo(d.descuento) : '');
            setNotas(d.notas ?? '');
            setItems(d.items.map(({ descripcion, cantidad, precio, unidad, producto_id }) => ({ descripcion, cantidad, precio, unidad, producto_id })));
          }
        }
      }
      setCargando(false);
    })().catch((e) => {
      console.error(e);
      setBloqueado('No se pudo leer el recibo. Intenta de nuevo.');
      setCargando(false);
    });
  }, [db, id, duplicar, clienteInicial, cargarVendedor]);

  /** Suma 1 al ítem que ya vino de ese producto o agrega una copia nueva. */
  function agregarProducto(p: Producto) {
    setItems((ps) => {
      const i = ps.findIndex((x) => x.producto_id === p.id && x.precio === p.precio);
      if (i < 0) return [...ps, itemDesdeProducto(p)];
      return ps.map((x, k) => (k === i ? { ...x, cantidad: redondear(x.cantidad + 1) } : x));
    });
    setErrores((e) => ({ ...e, items: undefined }));
  }

  function guardarItem(it: Item, indice: number | null) {
    setItems((ps) => (indice == null ? [...ps, it] : ps.map((x, k) => (k === indice ? it : x))));
    setErrores((e) => ({ ...e, items: undefined }));
  }

  const quitarItem = (indice: number) => setItems((ps) => ps.filter((_, k) => k !== indice));
  const montoDescuento = descuento.trim() ? leerMonto(descuento) : 0;
  const totales = calcularTotales(items, Number.isFinite(montoDescuento) ? montoDescuento : 0);

  /** Valida y guarda; devuelve el id o null si hay errores. */
  async function guardar(): Promise<number | null> {
    const e = validarRecibo({ clienteNombre, concepto, descuento, items });
    if (e) {
      setErrores({ [e.campo]: e.error });
      return null;
    }
    const datos = { tipo, clienteId, concepto, medio, descuento: redondear(montoDescuento || 0), notas: notas.trim() || null, items };
    if (id != null) {
      await editarRecibo(db, id, datos);
      return id;
    }
    const permiso = puedeEmitir(vendedor);
    if (!permiso.ok) {
      setErrores({ vendedor: permiso.motivo });
      return null;
    }
    setErrores({});
    return emitirRecibo(db, datos, vendedor!.id, generarToken(bytesAleatorios));
  }

  return {
    cargando, bloqueado, clientes, productos, vendedor, cargarClientes, cargarVendedor,
    tipo, setTipo, clienteId, clienteNombre,
    elegirCliente: (cid: number | null, nombre: string) => { setClienteId(cid); setClienteNombre(nombre); setErrores((e) => ({ ...e, cliente: undefined })); },
    concepto, setConcepto, medio, setMedio, descuento, setDescuento, notas, setNotas,
    items, agregarProducto, guardarItem, quitarItem, totales, errores, guardar,
  };
}
