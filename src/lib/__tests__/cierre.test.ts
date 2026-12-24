import { calcularEsperado, diferencia, textoDiferencia, totalContado, validarEntregado } from '../cierre';
import { pinCorrecto, hashPin, validarPin } from '../vendedor';

describe('cierre diario', () => {
  it('suma solo los vigentes que entran al cierre (RP-04, HU-05)', () => {
    const c = calcularEsperado([
      { total: 50, anulado: 0, fuera_cierre: 0, creado_en: null },
      { total: 20, anulado: 1, fuera_cierre: 0, creado_en: null },
      { total: 15, anulado: 0, fuera_cierre: 1, creado_en: null },
    ]);
    expect(c).toEqual({ esperado: 50, cantidad: 1, anulados: 1, montoAnulado: 20 });
  });

  it('calcula y explica la diferencia', () => {
    expect(diferencia(100, 90)).toBe(-10);
    expect(textoDiferencia(-10).texto).toBe('Falta');
    expect(textoDiferencia(0).texto).toBe('Cuadra exacto');
    expect(textoDiferencia(5).texto).toBe('Sobra');
  });

  it('valida lo entregado y cuenta billetes', () => {
    expect(validarEntregado('')).toHaveProperty('error');
    expect(validarEntregado('120,5')).toEqual({ monto: 120.5 });
    expect(totalContado({ '100': '1', '20': '2', '0.5': '3' })).toBe(141.5);
  });
});

describe('PIN del vendedor', () => {
  it('valida el formato y lo compara con hash y sal', () => {
    expect(validarPin('12')).not.toBeNull();
    expect(validarPin('1111')).not.toBeNull();
    expect(validarPin('2580')).toBeNull();
    const v = { pin: hashPin('2580', 'sal1'), sal: 'sal1' };
    expect(pinCorrecto('2580', v)).toBe(true);
    expect(pinCorrecto('0852', v)).toBe(false);
  });
});
