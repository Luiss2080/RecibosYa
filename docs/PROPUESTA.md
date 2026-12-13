# Especificación de la propuesta — RecibosYa

> Documento vivo. [SPEC.md](SPEC.md) conserva las reglas de la versión base; si algo se contradice, vale lo que dice aquí.

## 1. Resumen
**Propuesta de valor:** Recibos verificables con QR y control diario por vendedor.

**Cliente objetivo:** Negocios con cobradores o vendedores en calle. **Usuario principal:** dueño del negocio.

**Problema (por validar):** hoy no pueden entregar un comprobante ordenado; ni que el pagador confirme que es auténtico; ni saber quién cobró cada recibo, o lo hacen a mano.

## 2. Alcance
### Incluido
- Recibo numerado en PDF
- QR de verificación (requiere servidor)
- Usuarios vendedor
- Cierre diario por vendedor
- Anulación con motivo

### Fuera de la 1.0
- Facturación fiscal.
- Cobros dentro de la app.
- Publicación en App Store.

## 3. Reglas de negocio
- **RP-01** Dos recibos nunca comparten número, aunque se anule uno.
- **RP-02** Un token inexistente no muestra datos de nadie.
- **RP-03** Un vendedor desactivado no puede emitir.
- **RP-04** Un recibo emitido después del cierre se marca aparte.
- **RP-05** No se puede anular sin motivo ni anular dos veces.

## 4. Historias de usuario y criterios de aceptación

### HU-01 — Recibo numerado en PDF
**Como** dueño del negocio **quiero** recibo numerado en PDF **para** entregar un comprobante ordenado.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 3 días.

- [ ] Dado que uso la app, cuando guardo un recibo, entonces recibe el número siguiente y genero su PDF.
- [ ] Caso borde: Dos recibos nunca comparten número, aunque se anule uno.

### HU-02 — QR de verificación
**Como** dueño del negocio **quiero** qR de verificación **para** que el pagador confirme que es auténtico.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 4 días.

- [ ] Dado que uso la app, cuando escanean el QR del recibo, entonces ven número, monto, fecha y si está vigente o anulado.
- [ ] Caso borde: Un token inexistente no muestra datos de nadie.

### HU-03 — Usuarios vendedor
**Como** dueño del negocio **quiero** usuarios vendedor **para** saber quién cobró cada recibo.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 3 días.

- [ ] Dado que uso la app, cuando elijo el vendedor activo y emito, entonces el recibo queda a su nombre.
- [ ] Caso borde: Un vendedor desactivado no puede emitir.

### HU-04 — Cierre diario por vendedor
**Como** dueño del negocio **quiero** cierre diario por vendedor **para** cuadrar la plata al final del día.

**Fase:** 3 — Diferenciador. **Estimación:** 3 días.

- [ ] Dado que uso la app, cuando abro Cierre y elijo vendedor y fecha, entonces veo la suma de recibos vigentes y la diferencia con lo entregado.
- [ ] Caso borde: Un recibo emitido después del cierre se marca aparte.

### HU-05 — Anulación con motivo
**Como** dueño del negocio **quiero** anulación con motivo **para** corregir errores sin borrar el rastro.

**Fase:** 3 — Diferenciador. **Estimación:** 2 días.

- [ ] Dado que uso la app, cuando anulo un recibo y escribo el motivo, entonces queda anulado y deja de sumar.
- [ ] Caso borde: No se puede anular sin motivo ni anular dos veces.

## 5. Pantallas
| Historia | Pantalla |
|---|---|
| HU-01 | Botón Compartir PDF en el detalle |
| HU-02 | Página pública de verificación y QR en el PDF |
| HU-03 | Selector de vendedor con PIN |
| HU-04 | Cierre diario con total y diferencia |
| HU-05 | Acción Anular con confirmación |

## 6. Datos sugeridos
Se agregan como migraciones nuevas sobre `src/db/schema.ts`; revisá las tablas existentes antes de crear otra con el mismo nombre.

| Historia | Tablas y campos |
|---|---|
| HU-01 | `recibos(numero, emisor, total)` |
| HU-02 | `recibos(token)` |
| HU-03 | `vendedores(nombre, pin, activo)` |
| HU-04 | `cierres(vendedor_id, fecha, esperado, entregado)` |
| HU-05 | `recibos(anulado_en, motivo)` |

## 7. Requisitos no funcionales
- Uso sin conexión en todo lo que no dependa de un servidor.
- Textos en español y montos en bolivianos.
- Acciones destructivas con confirmación.
- Listas fluidas con al menos 1.000 registros.

## 8. Servidor
- QR de verificación: ven número, monto, fecha y si está vigente o anulado.

Todavía no está elegido; anotá aquí la decisión antes de la fase que lo use.

## 9. Privacidad
Guardar solo los datos necesarios, pedir consentimiento antes de usar datos de terceros y permitir borrarlos.

## 10. Riesgos
| Riesgo | Mitigación |
|---|---|
| La función no resuelve un problema real | Entrevistar a 5 clientes antes de la fase 2 |
| El cliente no quiere cargar datos a mano | Medir el tiempo de carga en el piloto y simplificar formularios |
| Se pierden los datos si se daña el teléfono | Respaldo y restauración antes del piloto |
| El servidor agrega costo y mantenimiento | Validar la app sin conexión primero y elegir un plan gratuito para el piloto |
| Un enlace compartido expone datos | Tokens largos, con vencimiento y sin datos de terceros |

## 11. Criterios para lanzar
- [ ] Todas las historias aceptadas.
- [ ] Respaldo y restauración probados.
- [ ] Piloto de dos semanas sin errores que impidan trabajar.
