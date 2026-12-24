import { calcularTotales, estadoRecibo, generarToken, huecosNumeracion, itemDesdeProducto, leerToken, numeroRecibo, puedeEditar, puedeEmitir, siguienteNumero, validarAnulacion, validarItem, validarPrefijo, validarRecibo } from '../recibo';

describe('reglas del recibo', () => {
  it('RB-05: el total sale de los ítems y el descuento no pasa del subtotal', () => {
    const items = [{ cantidad: 3, precio: 12 }, { cantidad: 0.5, precio: 10 }];
    expect(calcularTotales(items, 2)).toEqual({ subtotal: 41, descuento: 2, total: 39, cantidad: 3.5 });
    expect(calcularTotales(items, 100).total).toBe(0);
  });

  it('RP-01: el número siguiente cuenta los anulados y no deja huecos', () => {
    expect(siguienteNumero(null)).toBe(1);
    expect(siguienteNumero(41)).toBe(42);
    expect(huecosNumeracion([1, 2, 4, 5])).toEqual([3]);
    expect(huecosNumeracion([3, 1, 2])).toEqual([]);
    expect(numeroRecibo(12, 'br')).toBe('BR-000012');
  });

  it('valida el prefijo, los ítems y el recibo', () => {
    expect(validarPrefijo('R 1')).not.toBeNull();
    expect(validarPrefijo('NV')).toBeNull();
    expect(validarItem({ descripcion: '', cantidad: '1', precio: '2' })).toMatchObject({ campo: 'descripcion' });
    expect(validarItem({ descripcion: 'Agua', cantidad: '0', precio: '2' })).toMatchObject({ campo: 'cantidad' });
    expect(validarItem({ descripcion: 'Agua', cantidad: '2', precio: '6,5' })).toEqual({ item: { descripcion: 'Agua', cantidad: 2, precio: 6.5, unidad: null } });
    const item = itemDesdeProducto({ id: 4, nombre: 'Salteña', precio: 7 }, 2);
    expect(validarRecibo({ clienteNombre: '', concepto: '', descuento: '', items: [item] })).toMatchObject({ campo: 'cliente' });
    expect(validarRecibo({ clienteNombre: 'Ana', concepto: '', descuento: '', items: [] })).toMatchObject({ campo: 'items' });
    expect(validarRecibo({ clienteNombre: 'Ana', concepto: '', descuento: '20', items: [item] })).toMatchObject({ campo: 'descuento' });
    expect(validarRecibo({ clienteNombre: 'Ana', concepto: '', descuento: '4', items: [item] })).toBeNull();
  });

  it('RP-02: el token es largo y se lee del enlace o del código', () => {
    const t = generarToken((n) => Uint8Array.from({ length: n }, (_, i) => i * 7));
    expect(t).toHaveLength(32);
    expect(leerToken(`recibosya://verificar/${t}`)).toBe(t);
    expect(leerToken(t.toUpperCase())).toBe(t);
    expect(leerToken('hola')).toBeNull();
  });

  it('RP-03: solo emite un vendedor activo', () => {
    expect(puedeEmitir(null).ok).toBe(false);
    expect(puedeEmitir({ activo: 0 })).toEqual({ ok: false, motivo: 'Un vendedor desactivado no puede emitir.' });
    expect(puedeEmitir({ activo: 1 }).ok).toBe(true);
  });

  it('RP-05: no se anula sin motivo ni dos veces', () => {
    expect(validarAnulacion({ anulado: 0 }, '')).toMatch(/motivo/);
    expect(validarAnulacion({ anulado: 1 }, 'Error en el monto')).toMatch(/ya está anulado/);
    expect(validarAnulacion({ anulado: 0 }, 'Error en el monto')).toBeNull();
  });

  it('estado visible y edición', () => {
    expect(estadoRecibo({ anulado: 1, fuera_cierre: 1 })).toBe('anulado');
    expect(estadoRecibo({ anulado: 0, fuera_cierre: 1 })).toBe('fuera_cierre');
    expect(puedeEditar({ anulado: 0, cerrado: true })).toMatch(/cerró/);
    expect(puedeEditar({ anulado: 0, cerrado: false })).toBeNull();
  });
});
