import { cerrarDia, obtenerCierre } from '../cierres';
import { contarRecibos, resumenInicio } from '../listados';
import { baseEnMemoria } from '../pruebas/memoria';
import { anularRecibo, editarRecibo, emitirRecibo, numerosEmitidos, obtenerPorToken, obtenerRecibo } from '../recibos';
import { cambiarActivoVendedor, crearVendedor, elegirVendedor, vendedorActivo } from '../vendedores';
import { huecosNumeracion } from '../../lib/recibo';

const datos = (total: number) => ({ tipo: 'recibo', clienteId: null, concepto: '', medio: 'efectivo', descuento: 0, notas: null, items: [{ descripcion: 'Venta', cantidad: 1, precio: total }] });
const ahora = new Date(2026, 11, 24, 10, 0);
const hoy = '2026-12-24';
let n = 0;
const token = () => `tokendeprueba${String(++n).padStart(8, '0')}`;

describe('recibos en la base', () => {
  it('RP-01 y HU-05: numera sin huecos, anula con motivo y deja de sumar', async () => {
    const db = baseEnMemoria();
    const v = await crearVendedor(db, { nombre: 'Ana', pin: '2468', telefono: null });
    const a = await emitirRecibo(db, datos(10), v, token(), ahora);
    const b = await emitirRecibo(db, datos(20), v, token(), ahora);
    await anularRecibo(db, a, 'Error en el monto', 'Carmen');
    await expect(anularRecibo(db, a, 'Otra vez', 'Carmen')).rejects.toThrow(/ya está anulado/);
    await expect(anularRecibo(db, b, '', 'Carmen')).rejects.toThrow(/motivo/);
    const c = await emitirRecibo(db, datos(30), v, token(), ahora);
    expect((await obtenerRecibo(db, c))?.numero).toBe(3);
    expect(huecosNumeracion(await numerosEmitidos(db))).toEqual([]);
    expect((await resumenInicio(db, hoy)).vendidoHoy).toBe(50);
    expect((await contarRecibos(db, { filtro: 'anulados', texto: '' }, hoy)).cantidad).toBe(1);
  });

  it('RP-03: un vendedor desactivado no puede emitir ni elegirse', async () => {
    const db = baseEnMemoria();
    const v = await crearVendedor(db, { nombre: 'Luis', pin: '9753', telefono: null });
    expect(await elegirVendedor(db, v, '0000')).toEqual({ ok: false, error: 'El PIN no es correcto' });
    expect((await elegirVendedor(db, v, '9753')).ok).toBe(true);
    expect((await vendedorActivo(db, hoy))?.nombre).toBe('Luis');
    await cambiarActivoVendedor(db, v, false);
    expect(await vendedorActivo(db, hoy)).toBeNull();
    await expect(emitirRecibo(db, datos(10), v, token(), ahora)).rejects.toThrow('Un vendedor desactivado no puede emitir.');
    await expect(emitirRecibo(db, datos(10), null, token(), ahora)).rejects.toThrow(/Elige el vendedor/);
  });

  it('HU-04 y RP-04: el cierre suma los vigentes y lo de después queda aparte', async () => {
    const db = baseEnMemoria();
    const v = await crearVendedor(db, { nombre: 'José', pin: '1357', telefono: null });
    await emitirRecibo(db, datos(40), v, token(), ahora);
    const anulado = await emitirRecibo(db, datos(5), v, token(), ahora);
    await anularRecibo(db, anulado, 'Venta devuelta', null);
    await cerrarDia(db, { vendedorId: v, fecha: hoy, entregado: 35, nota: null, usuario: 'Carmen' });
    await expect(cerrarDia(db, { vendedorId: v, fecha: hoy, entregado: 35, nota: null, usuario: 'Carmen' })).rejects.toThrow(/ya está cerrado/);
    const tarde = await emitirRecibo(db, datos(12), v, token(), ahora);
    expect((await obtenerRecibo(db, tarde))?.fuera_cierre).toBe(1);
    const c = await obtenerCierre(db, v, hoy);
    expect(c).toMatchObject({ esperado: 40, entregado: 35, cantidad: 1, fuera: 1, montoFuera: 12 });
    await expect(editarRecibo(db, tarde, datos(1))).rejects.toThrow(/cerró/);
  });

  it('RP-02: un token inexistente no devuelve datos', async () => {
    const db = baseEnMemoria();
    const v = await crearVendedor(db, { nombre: 'Ana', pin: '2468', telefono: null });
    const t = token();
    await emitirRecibo(db, datos(10), v, t, ahora);
    expect((await obtenerPorToken(db, t))?.total).toBe(10);
    expect(await obtenerPorToken(db, 'noexisteestetoken1234')).toBeNull();
    expect(await obtenerPorToken(db, "x' OR 1=1 --")).toBeNull();
  });
});
