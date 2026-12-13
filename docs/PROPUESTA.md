# RecibosYa: propuesta comercial

**Propuesta de valor:** Recibos verificables con QR y control diario por vendedor.

**Cliente objetivo:** Negocios con cobradores o vendedores en calle.

Este documento define las funciones que se van a construir. [SPEC.md](SPEC.md) conserva las reglas de la versión base; si algo se contradice, vale lo que dice aquí.

## Funciones y criterios de aceptación

### P-01 Recibo numerado en PDF
- [ ] Cada recibo tiene número correlativo sin repetidos.

### P-02 QR de verificación
- [ ] Al escanear el QR se confirma número, monto y estado.
- Requiere servidor.

### P-03 Usuarios vendedor
- [ ] Cada recibo queda asociado a quien lo emitió.

### P-04 Cierre diario por vendedor
- [ ] El cierre suma exactamente los recibos vigentes del día.

### P-05 Anulación con motivo
- [ ] Un recibo anulado no suma y conserva motivo y fecha.

## Servidor
Necesitan un servidor, todavía por definir: QR de verificación. Antes de empezarlas, decidí el servidor y anotá la decisión en PROPUESTA.md.

## Privacidad
Guardar solo los datos necesarios, pedir consentimiento antes de usar datos de terceros y permitir borrarlos.

## Por validar
Que negocios con cobradores o vendedores en calle tengan este problema y paguen por resolverlo.
