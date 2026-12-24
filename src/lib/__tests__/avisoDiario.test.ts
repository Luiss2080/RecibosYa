import { leerHoraAviso, textoAvisoDiario } from '../avisoDiario';

describe('aviso diario', () => {
  it('sin pendientes invita a emitir', () => {
    expect(textoAvisoDiario([]).titulo).toBe('Todo al día');
  });
  it('resume lo pendiente sin nombres de clientes', () => {
    const t = textoAvisoDiario([{ tipo: 'cierre_pendiente' }, { tipo: 'cierre_pendiente' }, { tipo: 'diferencia' }, { tipo: 'fuera_cierre' }]);
    expect(t.titulo).toBe('Para hoy');
    expect(t.cuerpo).toBe('Tienes 2 cierres pendientes, 1 cierre con faltante y 1 con recibos después del cierre. Toca para ver los avisos.');
  });
  it('la hora guardada se valida', () => {
    expect(leerHoraAviso('8')).toBe(8);
    expect(leerHoraAviso('3')).toBe(19);
    expect(leerHoraAviso(undefined)).toBe(19);
  });
});
