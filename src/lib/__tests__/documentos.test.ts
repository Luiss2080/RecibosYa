import { csvRecibos, escapar, htmlRecibo, type DatosPdfRecibo } from '../documentos';
import { trazoQR } from '../matrizQR';

const negocio = { nombre: 'Bazar <Rojas>', nit: '401', telefono: '+591 71234567', direccion: null, logo: null, prefijo: 'BR', pie: 'Gracias' };

const base: DatosPdfRecibo = {
  negocio,
  numero: 7,
  tipo: 'nota',
  fecha: '2026-12-24',
  hora: '10:30',
  cliente: { nombre: 'Ana', documento: '123' },
  concepto: null,
  items: [{ descripcion: 'Cuaderno', cantidad: 2, precio: 12 }],
  descuento: 4,
  medio: 'qr',
  vendedor: 'José',
  notas: null,
  qr: { ...trazoQR('recibosya://verificar/abc'), codigo: 'ABCD-EFGH', enlace: 'recibosya://verificar/abc' },
  anulado: null,
};

describe('PDF del recibo', () => {
  it('lleva número con prefijo, total, QR y escapa el HTML', () => {
    const h = htmlRecibo(base, '2026-12-24');
    expect(h).toContain('BR-000007');
    expect(h).toContain('Nota de venta');
    expect(h).toContain('Bs 20,00');
    expect(h).toContain('<svg');
    expect(h).toContain('Bazar &lt;Rojas&gt;');
    expect(h).not.toContain('ANULADO');
  });
  it('un recibo anulado lleva el sello y el motivo', () => {
    const h = htmlRecibo({ ...base, anulado: { en: '2026-12-24', motivo: 'Error' } }, '2026-12-24');
    expect(h).toContain('ANULADO');
    expect(h).toContain('Motivo: Error');
  });
  it('CSV con punto y coma y estado', () => {
    const c = csvRecibos([{ numero: 1, tipo: 'recibo', fecha: '2026-12-24', hora: null, cliente: null, documento: null, vendedor: 'Ana', medio: 'efectivo', total: 10.5, anulado: 1, motivo: 'x;y' }], 'R');
    expect(c).toContain('R-000001;Recibo;24/12/2026;;Consumidor final;;Ana;Efectivo;10,50;Anulado;"x;y"');
    expect(escapar('"a"')).toBe('&quot;a&quot;');
  });
});
