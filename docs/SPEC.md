# Especificación — RecibosYa

> Documento vivo. Si una decisión cambia, se actualiza acá primero y después en el código.

## 1. Resumen

**Propuesta de valor:** Recibos verificables con QR y control diario por vendedor.

**Cliente objetivo:** Negocios con cobradores o vendedores en calle. **Usuario principal:** dueño del negocio.

**Problema (por validar con entrevistas):** hoy se resuelve con cuaderno, planillas o mensajes sueltos, y cuesta:
- Entregar un comprobante ordenado.
- Que el pagador confirme que es auténtico.
- Saber quién cobró cada recibo.
- Cuadrar la plata al final del día.
- Corregir errores sin borrar el rastro.

**Métricas de éxito**
- Cargar un registro nuevo en menos de 1 minuto.
- Encontrar un registro existente en menos de 10 segundos.
- Al menos un cliente del piloto acepta pagar después de dos semanas de uso.

## 2. Alcance

### Ya programado
- Lista principal: ver registros y abrir uno.
- Alta: cargar un registro nuevo con validación.
- Detalle: ver el registro, sus movimientos y el total.

### Incluido en la 1.0
- Editar y borrar registros.
- Recibo numerado en PDF.
- QR de verificación (requiere servidor).
- Usuarios vendedor.
- Cierre diario por vendedor.
- Anulación con motivo.
- Respaldo y restauración de la base.

### Fuera de la 1.0
- Facturación fiscal.
- Cobros o pagos en línea dentro de la app.
- Publicación en App Store.
- Varios negocios en una misma instalación.

## 3. Reglas de negocio

### Generales
- **RB-01** Ningún registro se guarda sin sus campos obligatorios.
- **RB-02** Los montos son números mayores o iguales a cero, en bolivianos.
- **RB-03** Las fechas se guardan en formato ISO y se muestran en formato local.
- **RB-04** Toda acción que borra o anula pide confirmación.
- **RB-05** Los totales y saldos se calculan desde los movimientos; no se escriben a mano.

### De la propuesta
- **RP-01** Dos recibos nunca comparten número, aunque se anule uno.
- **RP-02** Un token inexistente no muestra datos de nadie.
- **RP-03** Un vendedor desactivado no puede emitir.
- **RP-04** Un recibo emitido después del cierre se marca aparte.
- **RP-05** No se puede anular sin motivo ni anular dos veces.

## 4. Historias de usuario y criterios de aceptación

Formato: **Dado** un contexto, **Cuando** el usuario hace algo, **Entonces** pasa algo verificable.

### HU-01 — Recibo numerado en PDF

**Como** dueño del negocio **quiero** recibo numerado en PDF **para** entregar un comprobante ordenado.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [ ] **Flujo principal:** Dado que la app tiene datos cargados, cuando guardo un recibo, entonces recibe el número siguiente y genero su PDF.
- [ ] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-01, entonces la app lo impide o lo avisa: «Dos recibos nunca comparten número, aunque se anule uno».
- [ ] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [ ] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-02 — QR de verificación

**Como** dueño del negocio **quiero** qR de verificación **para** que el pagador confirme que es auténtico.

**Fase:** ver [PLANNING.md](PLANNING.md). **Requiere servidor.**

- [ ] **Flujo principal:** Dado que la app tiene datos cargados, cuando escanean el QR del recibo, entonces ven número, monto, fecha y si está vigente o anulado.
- [ ] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-02, entonces la app lo impide o lo avisa: «Un token inexistente no muestra datos de nadie».
- [ ] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [ ] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-03 — Usuarios vendedor

**Como** dueño del negocio **quiero** usuarios vendedor **para** saber quién cobró cada recibo.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [ ] **Flujo principal:** Dado que la app tiene datos cargados, cuando elijo el vendedor activo y emito, entonces el recibo queda a su nombre.
- [ ] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-03, entonces la app lo impide o lo avisa: «Un vendedor desactivado no puede emitir».
- [ ] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [ ] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-04 — Cierre diario por vendedor

**Como** dueño del negocio **quiero** cierre diario por vendedor **para** cuadrar la plata al final del día.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [ ] **Flujo principal:** Dado que la app tiene datos cargados, cuando abro Cierre y elijo vendedor y fecha, entonces veo la suma de recibos vigentes y la diferencia con lo entregado.
- [ ] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-04, entonces la app lo impide o lo avisa: «Un recibo emitido después del cierre se marca aparte».
- [ ] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [ ] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-05 — Anulación con motivo

**Como** dueño del negocio **quiero** anulación con motivo **para** corregir errores sin borrar el rastro.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [ ] **Flujo principal:** Dado que la app tiene datos cargados, cuando anulo un recibo y escribo el motivo, entonces queda anulado y deja de sumar.
- [ ] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-05, entonces la app lo impide o lo avisa: «No se puede anular sin motivo ni anular dos veces».
- [ ] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [ ] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

## 5. Pantallas y navegación
- `app/index.tsx` — Lista principal.
- `app/nuevo.tsx` — Alta.
- `app/detalle/[id].tsx` — Detalle.
- HU-01: Botón Compartir PDF en el detalle.
- HU-02: Página pública de verificación y QR en el PDF.
- HU-03: Selector de vendedor con PIN.
- HU-04: Cierre diario con total y diferencia.
- HU-05: Acción Anular con confirmación.

Detalle en [PANTALLAS.md](PANTALLAS.md).

## 6. Modelo de datos
Tablas actuales: `perfil`, `clientes`, `recibos`, `items_recibo`. Cambios previstos y SQL en [DATOS.md](DATOS.md).

## 7. Casos borde a contemplar
- Base vacía en el primer uso.
- Nombres repetidos, textos muy largos y caracteres especiales.
- Permiso de cámara, ubicación o avisos denegado.
- La app se cierra en medio de un guardado.
- Cambio de fecha o zona horaria del teléfono.
- Dos recibos nunca comparten número, aunque se anule uno.
- Un token inexistente no muestra datos de nadie.
- Un vendedor desactivado no puede emitir.
- Un recibo emitido después del cierre se marca aparte.
- No se puede anular sin motivo ni anular dos veces.

## 8. Requisitos no funcionales
- Uso sin conexión en todo lo que no dependa de un servidor.
- Textos en español.
- Listas fluidas con 1.000 registros.
- Botones táctiles de al menos 44 puntos y buen contraste.
- Datos personales mínimos y borrables.

### Capacidades que usa
| Módulo | Para qué |
|---|---|
| expo-sqlite | Datos locales |
| expo-print | Generar PDF |
| expo-sharing | Compartir archivos |
| expo-camera | Fotos y lectura de códigos |
| react-native-svg | Captura de firma |

## 9. Riesgos y mitigaciones
| Riesgo | Mitigación |
|---|---|
| El problema no es lo bastante importante | Entrevistar antes de construir |
| Cargar datos a mano cansa | Medir el tiempo de carga en el piloto |
| Se pierde o daña el teléfono | Respaldo y restauración |
| Permiso denegado | Alternativa manual en cada función |
| Costo y caídas del servidor | La app sigue registrando sin conexión y reintenta |

## 10. Criterios para lanzar la 1.0.0
- [ ] Todas las historias aceptadas.
- [ ] `npx tsc --noEmit` y `npm test` sin errores.
- [ ] APK probado en un teléfono limpio y en modo avión.
- [ ] Respaldo y restauración probados.
- [ ] Piloto de dos semanas sin errores que impidan trabajar.

## 11. Glosario
- **perfil**: tabla con nombre, nit, telefono, direccion, logo uri, prefijo.
- **clientes**: tabla con nombre, documento, telefono.
- **recibos**: tabla con numero, cliente id, fecha, concepto, total, anulado.
- **items_recibo**: tabla con recibo id, descripcion, cantidad, precio.

## 12. Mensajes estándar
| Situación | Mensaje |
|---|---|
| Guardado | Guardado correctamente. |
| Error al guardar | No se pudo guardar. Intentá de nuevo. |
| Campo vacío | Completá este campo. |
| Lista vacía | Todavía no hay registros. |
| Confirmar borrado | ¿Seguro que querés borrarlo? Esta acción no se puede deshacer. |
| RP-01 | Dos recibos nunca comparten número, aunque se anule uno. |
| RP-02 | Un token inexistente no muestra datos de nadie. |
| RP-03 | Un vendedor desactivado no puede emitir. |
| RP-04 | Un recibo emitido después del cierre se marca aparte. |
| RP-05 | No se puede anular sin motivo ni anular dos veces. |

## 13. Trazabilidad
| Historia | Regla | Pantalla | Datos |
|---|---|---|---|
| HU-01 | RP-01 | Botón Compartir PDF en el detalle | recibos(numero, emisor, total) |
| HU-02 | RP-02 | Página pública de verificación y QR en el PDF | recibos(token) |
| HU-03 | RP-03 | Selector de vendedor con PIN | vendedores(nombre, pin, activo) |
| HU-04 | RP-04 | Cierre diario con total y diferencia | cierres(vendedor_id, fecha, esperado, entregado) |
| HU-05 | RP-05 | Acción Anular con confirmación | recibos(anulado_en, motivo) |

## 14. Documentos relacionados
[PROPUESTA.md](PROPUESTA.md) · [PLANNING.md](PLANNING.md) · [ROADMAP.md](ROADMAP.md) · [BACKLOG.md](BACKLOG.md) · [DATOS.md](DATOS.md) · [PANTALLAS.md](PANTALLAS.md) · [PRUEBAS.md](PRUEBAS.md) · [ARQUITECTURA.md](ARQUITECTURA.md)
