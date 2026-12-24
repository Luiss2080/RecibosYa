import { enlaceWhatsApp, llenarPlantilla, motivoSinWhatsApp, mostrarTelefono, normalizarTelefono, PLANTILLAS_INICIALES, validarPlantilla, validarTelefono, variablesDesconocidas } from '../mensajes';

describe('mensajes de WhatsApp', () => {
  it('llena la plantilla de envío con los datos del recibo', () => {
    const envio = PLANTILLAS_INICIALES.find((p) => p.clave === 'envio')!.texto;
    const t = llenarPlantilla(envio, { cliente: 'Marcela', negocio: 'Bazar Rojas', numero: 'BR-000012', tipo: 'recibo', total: 'Bs 54,00', fecha: '24/12/2026', codigo: 'abc', enlace: 'recibosya://verificar/abc' });
    expect(t).toContain('Hola Marcela');
    expect(t).toContain('BR-000012');
    expect(t).not.toContain('{');
  });

  it('detecta variables mal escritas', () => {
    expect(variablesDesconocidas('Hola {cliente} {totl}')).toEqual(['totl']);
    expect(validarPlantilla('')).not.toBeNull();
    expect(validarPlantilla('Hola {cliente}, el total es {totl}')).toMatch(/totl/);
    expect(validarPlantilla('Hola {cliente}, te escribe {negocio}')).toBeNull();
  });

  it('normaliza y valida el celular boliviano', () => {
    expect(normalizarTelefono('712 345 67')).toBe('59171234567');
    expect(normalizarTelefono('+591 71234567')).toBe('59171234567');
    expect(normalizarTelefono('')).toBeNull();
    expect(validarTelefono('123')).not.toBeNull();
    expect(validarTelefono('')).toBeNull();
    expect(mostrarTelefono('59171234567')).toBe('+591 712 34567');
  });

  it('arma el enlace wa.me y explica cuando falta el teléfono', () => {
    expect(enlaceWhatsApp('59171234567', 'Hola y chau')).toBe('https://wa.me/59171234567?text=Hola%20y%20chau');
    expect(motivoSinWhatsApp({ nombre: 'Ana', telefono: null })).toMatch(/Ana/);
    expect(motivoSinWhatsApp({ nombre: 'Ana', telefono: '71234567' })).toBeNull();
  });
});
