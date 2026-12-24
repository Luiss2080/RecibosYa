import { NOMBRE_ROL, puede, validarClave, validarUsuario } from '../roles';
import { validarMonto, validarNombre } from '../validacion';

describe('formularios', () => {
  it('nombre obligatorio', () => {
    expect(validarNombre('')).toBe('Completa este campo');
    expect(validarNombre('A')).toBe('Usa al menos 2 caracteres');
    expect(validarNombre('Ana Rojas')).toBeNull();
  });

  it('monto mayor a cero (RB-02)', () => {
    expect(validarMonto('')).toEqual({ error: 'Completa este campo' });
    expect(validarMonto('0')).toEqual({ error: 'El monto tiene que ser mayor a cero' });
    expect(validarMonto('x')).toEqual({ error: 'Escribe un número, por ejemplo 25,50' });
    expect(validarMonto('25,5')).toEqual({ valor: 25.5 });
  });
});

describe('roles', () => {
  it('el dueño hace todo; el vendedor emite y agrega clientes', () => {
    expect(puede('dueno', 'anular')).toBe(true);
    expect(puede('dueno', 'vendedores')).toBe(true);
    expect(puede('vendedor', 'emitir')).toBe(true);
    expect(puede('vendedor', 'alta_cliente')).toBe(true);
    expect(puede('vendedor', 'anular')).toBe(false);
    expect(puede('vendedor', 'cerrar_dia')).toBe(false);
    expect(puede('vendedor', 'ver_reportes')).toBe(false);
    expect(puede(null, 'emitir')).toBe(false);
    expect(NOMBRE_ROL.vendedor).toBe('Vendedor');
  });

  it('usuario y contraseña', () => {
    expect(validarUsuario('ro')).toBe('Usa al menos 3 caracteres');
    expect(validarUsuario('doña rosa')).toMatch(/Solo letras/);
    expect(validarUsuario('rosa')).toBeNull();
    expect(validarClave('123')).toBe('Usa al menos 6 caracteres');
    expect(validarClave('cotiza123')).toBeNull();
  });
});
