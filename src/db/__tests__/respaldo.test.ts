import { crearRespaldo, leerRespaldo, MENSAJE_ARCHIVO_INVALIDO, restaurarRespaldo, resumenRespaldo } from '../../lib/respaldo';
import { guardarCliente, listarClientes } from '../clientes';
import { baseEnMemoria } from '../pruebas/memoria';
import { emitirRecibo, listarItems, obtenerRecibo } from '../recibos';
import { crearVendedor } from '../vendedores';

const items = [{ descripcion: 'Cuaderno', cantidad: 3, precio: 12 }];

describe('respaldo y restauración', () => {
  it('lo respaldado vuelve igual en una base limpia', async () => {
    const db = baseEnMemoria();
    const cliente = await guardarCliente(db, { nombre: 'Rosa', documento: '123', telefono: '71234567', direccion: null, nota: null });
    const v = await crearVendedor(db, { nombre: 'Ana', pin: '2468', telefono: null });
    const id = await emitirRecibo(db, { tipo: 'recibo', clienteId: cliente, concepto: '', medio: 'efectivo', descuento: 0, notas: null, items }, v, 'tokenderespaldo123456');

    const r = leerRespaldo(JSON.stringify(await crearRespaldo(db, 'demo')));
    expect(resumenRespaldo(r)).toMatchObject({ clientes: 1, recibos: 1, vendedores: 1 });

    const limpia = baseEnMemoria();
    await restaurarRespaldo(limpia, r);
    expect((await listarClientes(limpia)).map((c) => c.nombre)).toEqual(['Rosa']);
    expect(await listarItems(limpia, id)).toHaveLength(1);
    expect((await obtenerRecibo(limpia, id))?.total).toBe(36);
  });

  it('rechaza archivos que no son respaldos', () => {
    expect(() => leerRespaldo('no es json')).toThrow(MENSAJE_ARCHIVO_INVALIDO);
    expect(() => leerRespaldo(JSON.stringify({ formato: 'otra-app', tablas: {} }))).toThrow(MENSAJE_ARCHIVO_INVALIDO);
    expect(() => leerRespaldo(JSON.stringify({ formato: 'recibosya-respaldo', version: 99, tablas: {} }))).toThrow(/versión más nueva/);
  });
});
