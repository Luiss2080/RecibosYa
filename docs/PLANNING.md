# Plan de desarrollo — RecibosYa

Guía para construir la propuesta **fase por fase**. Complementa a [ROADMAP.md](ROADMAP.md) (qué y cuándo), [PROPUESTA.md](PROPUESTA.md) (qué debe hacer la app) y [BACKLOG.md](BACKLOG.md) (issues).

> Recibos verificables con QR y control diario por vendedor.

La base ya está programada: proyecto Expo, SQLite, lista, alta, detalle y formularios (ver [ESTADO.md](ESTADO.md)). Falta probarla en un teléfono.

## Forma de trabajo

1. **Una fase por rama:** `git checkout -b fase-N-nombre`.
2. **Un issue por tarea** (usá los títulos de abajo) y un milestone por fase.
3. **Commits chicos** con prefijo: `feat:`, `fix:`, `test:`, `docs:`, `chore:`.
4. **Pull request al cerrar la fase** con los criterios de salida marcados.
5. **Primero la lógica pura y sus pruebas** (en `src/lib/`), después la pantalla.
6. **Probá en el teléfono** al terminar cada tarea de pantalla.

### Definición de «terminado»
- [ ] `npx tsc --noEmit` y `npm test` sin errores.
- [ ] Funciona en modo avión todo lo que no dependa de un servidor.
- [ ] Estados vacíos, de carga y de error resueltos, con textos en español.
- [ ] Los datos persisten al reiniciar la app.
- [ ] La regla de negocio tiene prueba o verificación manual anotada.
- [ ] CHANGELOG actualizado.

## Calendario sugerido

| Fase | Nombre | Días | Acumulado | Tareas |
|---|---|---|---|---|
| 1 | Completar la base | 4 | 4 | 7 |
| 2 | Núcleo de la propuesta | 10 | 14 | 16 |
| 3 | Diferenciador | 5 | 19 | 10 |
| 4 | Piloto y lanzamiento | 12 | 31 | 8 |

Total: **31 días**. Si una fase se pasa del doble, recortá alcance dentro de la fase en lugar de saltar a la siguiente.

---

## Fase 1 — Completar la base

**Estimación:** 4 días. **Rama sugerida:** `fase-1-completar-la-base`.

**Objetivo:** Dejar lo ya programado verificado en un teléfono y permitir corregir errores de carga.

**Historias que se completan:** ninguna (preparación y entrega).

**Tareas**
- [ ] **F1-T1** Instalar dependencias (npm install) y abrir la app en Expo Go (1 h)
- [ ] **F1-T2** Probar alta, lista y detalle en modo avión y anotar fallas (2 h)
- [ ] **F1-T3** Revisar que la base se cree y migre sola en una instalación limpia (3 h)
- [ ] **F1-T4** Editar registros reutilizando el formulario, con validación (7 h)
- [ ] **F1-T5** Borrar registros con confirmación y borrado de sus datos relacionados (5 h)
- [ ] **F1-T6** Pruebas de las funciones de edición y borrado (4 h)
- [ ] **F1-T7** Actualizar ESTADO.md y CHANGELOG (2 h)

**Criterio de salida**
- [ ] Creo, edito, borro y consulto en modo avión sin errores.
- [ ] Los datos siguen ahí al reiniciar la app.
- [ ] Definición de «terminado» cumplida.

---

## Fase 2 — Núcleo de la propuesta

**Estimación:** 10 días. **Rama sugerida:** `fase-2-nucleo-de-la-propuesta`.

**Objetivo:** Construir lo que el cliente usa cada semana.

**Historias que se completan:** HU-01 (Recibo numerado en PDF), HU-02 (QR de verificación), HU-03 (Usuarios vendedor).

### HU-01 — Recibo numerado en PDF

**Como** dueño del negocio **quiero** recibo numerado en PDF **para** entregar un comprobante ordenado.

- **Datos sugeridos:** `recibos(numero, emisor, total)`
- **Pantalla:** Botón Compartir PDF en el detalle
- **Caso borde:** Dos recibos nunca comparten número, aunque se anule uno

**Tareas**
- [ ] **F2-T1** Datos (recibos(numero, emisor, total)) con migración y consultas (3.5 h)
- [ ] **F2-T2** Reglas en src/lib/ con pruebas, incluido el caso «Dos recibos nunca comparten número, aunque se anule uno» (4.5 h)
- [ ] **F2-T3** Pantalla (Botón Compartir PDF en el detalle) (6.5 h)
- [ ] **F2-T4** Estados vacíos, carga y errores con mensajes en español (2 h)
- [ ] **F2-T5** Verificación manual de HU-01 en un teléfono y CHANGELOG (2 h)

**Pruebas de aceptación manuales**
- [ ] Dado que uso la app, cuando guardo un recibo, entonces recibe el número siguiente y genero su PDF.
- [ ] Caso borde: Dos recibos nunca comparten número, aunque se anule uno.
- [ ] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-02 — QR de verificación

**Como** dueño del negocio **quiero** qR de verificación **para** que el pagador confirme que es auténtico.

- **Datos sugeridos:** `recibos(token)`
- **Pantalla:** Página pública de verificación y QR en el PDF
- **Caso borde:** Un token inexistente no muestra datos de nadie
- **Servidor:** necesario; definir antes de empezar.

**Tareas**
- [ ] **F2-T6** Datos (recibos(token)) con migración y consultas (5 h)
- [ ] **F2-T7** Reglas en src/lib/ con pruebas, incluido el caso «Un token inexistente no muestra datos de nadie» (6 h)
- [ ] **F2-T8** Pantalla (Página pública de verificación y QR en el PDF) (6 h)
- [ ] **F2-T9** Servidor (endpoint, permisos, enlace seguro y reintentos sin conexión) (3.5 h)
- [ ] **F2-T10** Estados vacíos, carga y errores con mensajes en español (2.5 h)
- [ ] **F2-T11** Verificación manual de HU-02 en un teléfono y CHANGELOG (1 h)

**Pruebas de aceptación manuales**
- [ ] Dado que uso la app, cuando escanean el QR del recibo, entonces ven número, monto, fecha y si está vigente o anulado.
- [ ] Caso borde: Un token inexistente no muestra datos de nadie.
- [ ] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-03 — Usuarios vendedor

**Como** dueño del negocio **quiero** usuarios vendedor **para** saber quién cobró cada recibo.

- **Datos sugeridos:** `vendedores(nombre, pin, activo)`
- **Pantalla:** Selector de vendedor con PIN
- **Caso borde:** Un vendedor desactivado no puede emitir

**Tareas**
- [ ] **F2-T12** Datos (vendedores(nombre, pin, activo)) con migración y consultas (3.5 h)
- [ ] **F2-T13** Reglas en src/lib/ con pruebas, incluido el caso «Un vendedor desactivado no puede emitir» (4.5 h)
- [ ] **F2-T14** Pantalla (Selector de vendedor con PIN) (6.5 h)
- [ ] **F2-T15** Estados vacíos, carga y errores con mensajes en español (2 h)
- [ ] **F2-T16** Verificación manual de HU-03 en un teléfono y CHANGELOG (2 h)

**Pruebas de aceptación manuales**
- [ ] Dado que uso la app, cuando elijo el vendedor activo y emito, entonces el recibo queda a su nombre.
- [ ] Caso borde: Un vendedor desactivado no puede emitir.
- [ ] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

**Criterio de salida**
- [ ] HU-01: recibe el número siguiente y genero su PDF.
- [ ] HU-02: ven número, monto, fecha y si está vigente o anulado.
- [ ] HU-03: el recibo queda a su nombre.
- [ ] Definición de «terminado» cumplida.

---

## Fase 3 — Diferenciador

**Estimación:** 5 días. **Rama sugerida:** `fase-3-diferenciador`.

**Objetivo:** Construir lo que justifica pagar por la app.

**Historias que se completan:** HU-04 (Cierre diario por vendedor), HU-05 (Anulación con motivo).

### HU-04 — Cierre diario por vendedor

**Como** dueño del negocio **quiero** cierre diario por vendedor **para** cuadrar la plata al final del día.

- **Datos sugeridos:** `cierres(vendedor_id, fecha, esperado, entregado)`
- **Pantalla:** Cierre diario con total y diferencia
- **Caso borde:** Un recibo emitido después del cierre se marca aparte

**Tareas**
- [ ] **F3-T1** Datos (cierres(vendedor_id, fecha, esperado, entregado)) con migración y consultas (3.5 h)
- [ ] **F3-T2** Reglas en src/lib/ con pruebas, incluido el caso «Un recibo emitido después del cierre se marca aparte» (4.5 h)
- [ ] **F3-T3** Pantalla (Cierre diario con total y diferencia) (6.5 h)
- [ ] **F3-T4** Estados vacíos, carga y errores con mensajes en español (2 h)
- [ ] **F3-T5** Verificación manual de HU-04 en un teléfono y CHANGELOG (2 h)

**Pruebas de aceptación manuales**
- [ ] Dado que uso la app, cuando abro Cierre y elijo vendedor y fecha, entonces veo la suma de recibos vigentes y la diferencia con lo entregado.
- [ ] Caso borde: Un recibo emitido después del cierre se marca aparte.
- [ ] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-05 — Anulación con motivo

**Como** dueño del negocio **quiero** anulación con motivo **para** corregir errores sin borrar el rastro.

- **Datos sugeridos:** `recibos(anulado_en, motivo)`
- **Pantalla:** Acción Anular con confirmación
- **Caso borde:** No se puede anular sin motivo ni anular dos veces

**Tareas**
- [ ] **F3-T6** Datos (recibos(anulado_en, motivo)) con migración y consultas (2.5 h)
- [ ] **F3-T7** Reglas en src/lib/ con pruebas, incluido el caso «No se puede anular sin motivo ni anular dos veces» (3 h)
- [ ] **F3-T8** Pantalla (Acción Anular con confirmación) (4 h)
- [ ] **F3-T9** Estados vacíos, carga y errores con mensajes en español (1 h)
- [ ] **F3-T10** Verificación manual de HU-05 en un teléfono y CHANGELOG (1 h)

**Pruebas de aceptación manuales**
- [ ] Dado que uso la app, cuando anulo un recibo y escribo el motivo, entonces queda anulado y deja de sumar.
- [ ] Caso borde: No se puede anular sin motivo ni anular dos veces.
- [ ] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

**Criterio de salida**
- [ ] HU-04: veo la suma de recibos vigentes y la diferencia con lo entregado.
- [ ] HU-05: queda anulado y deja de sumar.
- [ ] Definición de «terminado» cumplida.

---

## Fase 4 — Piloto y lanzamiento

**Estimación:** 12 días. **Rama sugerida:** `fase-4-piloto-y-lanzamiento`.

**Objetivo:** Validar con clientes reales y publicar la versión 1.0.0.

**Historias que se completan:** ninguna (preparación y entrega).

**Tareas**
- [ ] **F4-T1** Preparar datos de ejemplo y guía de uso de una página (4 h)
- [ ] **F4-T2** Respaldo y restauración de la base antes de entregar la app a un cliente (8 h)
- [ ] **F4-T3** Generar el APK (configurar EAS o compilación local) (6 h)
- [ ] **F4-T4** Instalar en 1 a 3 clientes piloto y explicar el uso (8 h)
- [ ] **F4-T5** Seguimiento semanal durante dos semanas y registro de problemas (20 h)
- [ ] **F4-T6** Corregir los errores del piloto (18 h)
- [ ] **F4-T7** Íconos, nombre, textos y capturas para el README (5 h)
- [ ] **F4-T8** Publicar el release v1.0.0 y anotar precio acordado (3 h)

**Criterio de salida**
- [ ] El APK instala y funciona en un teléfono limpio.
- [ ] Al menos un cliente usó la app dos semanas y dijo cuánto pagaría.
- [ ] Definición de «terminado» cumplida.

---

## Lanzamiento (v1.0.0)
- [ ] Revisar todas las historias de [PROPUESTA.md](PROPUESTA.md) y marcar sus criterios.
- [ ] Capturas de pantalla para el README.
- [ ] Revisar textos, íconos y nombre en `app.json`.
- [ ] Probar el APK en un teléfono limpio, sin Expo Go.
- [ ] Publicar el release con el APK.
- [ ] Pasar las ideas pendientes a issues para la versión 1.1.

## Plantilla de issue
```
Título: [F2-T1] <tarea>
Fase: N — <nombre>
Historia: HU-XX
Criterios:
- [ ] ...
Notas técnicas: ...
```

## Cronograma día por día (fases 1 a 3)

Jornadas de 6 horas efectivas. Si un día se atrasa, mové la tarea al siguiente, no la saltees.

### Fase 1 — Completar la base
- **Día 1:** `F1-T1` Instalar dependencias (npm install) y abrir la app en Expo Go (1 h); `F1-T2` Probar alta, lista y detalle en modo avión y anotar fallas (2 h); `F1-T3` Revisar que la base se cree y migre sola en una instalación limpia (3 h).
- **Día 2:** `F1-T4` Editar registros reutilizando el formulario, con validación (6 h).
- **Día 3:** `F1-T4` Editar registros reutilizando el formulario, con validación (1 h); `F1-T5` Borrar registros con confirmación y borrado de sus datos relacionados (5 h).
- **Día 4:** `F1-T6` Pruebas de las funciones de edición y borrado (4 h); `F1-T7` Actualizar ESTADO.md y CHANGELOG (2 h).

### Fase 2 — Núcleo de la propuesta
- **Día 5:** `F2-T1` Recibo numerado en PDF: datos (recibos(numero, emisor, total)) con migración y consultas (3.5 h); `F2-T2` Recibo numerado en PDF: reglas en src/lib/ con pruebas, incluido el caso «Dos recibos nunca comparten número, aunque se anule uno» (2.5 h).
- **Día 6:** `F2-T2` Recibo numerado en PDF: reglas en src/lib/ con pruebas, incluido el caso «Dos recibos nunca comparten número, aunque se anule uno» (2 h); `F2-T3` Recibo numerado en PDF: pantalla (Botón Compartir PDF en el detalle) (4 h).
- **Día 7:** `F2-T3` Recibo numerado en PDF: pantalla (Botón Compartir PDF en el detalle) (2.5 h); `F2-T4` Recibo numerado en PDF: estados vacíos, carga y errores con mensajes en español (2 h); `F2-T5` Recibo numerado en PDF: verificación manual de HU-01 en un teléfono y CHANGELOG (1.5 h).
- **Día 8:** `F2-T5` Recibo numerado en PDF: verificación manual de HU-01 en un teléfono y CHANGELOG (0.5 h); `F2-T6` QR de verificación: datos (recibos(token)) con migración y consultas (5 h); `F2-T7` QR de verificación: reglas en src/lib/ con pruebas, incluido el caso «Un token inexistente no muestra datos de nadie» (0.5 h).
- **Día 9:** `F2-T7` QR de verificación: reglas en src/lib/ con pruebas, incluido el caso «Un token inexistente no muestra datos de nadie» (5.5 h); `F2-T8` QR de verificación: pantalla (Página pública de verificación y QR en el PDF) (0.5 h).
- **Día 10:** `F2-T8` QR de verificación: pantalla (Página pública de verificación y QR en el PDF) (5.5 h); `F2-T9` QR de verificación: servidor (endpoint, permisos, enlace seguro y reintentos sin conexión) (0.5 h).
- **Día 11:** `F2-T9` QR de verificación: servidor (endpoint, permisos, enlace seguro y reintentos sin conexión) (3 h); `F2-T10` QR de verificación: estados vacíos, carga y errores con mensajes en español (2.5 h); `F2-T11` QR de verificación: verificación manual de HU-02 en un teléfono y CHANGELOG (0.5 h).
- **Día 12:** `F2-T11` QR de verificación: verificación manual de HU-02 en un teléfono y CHANGELOG (0.5 h); `F2-T12` Usuarios vendedor: datos (vendedores(nombre, pin, activo)) con migración y consultas (3.5 h); `F2-T13` Usuarios vendedor: reglas en src/lib/ con pruebas, incluido el caso «Un vendedor desactivado no puede emitir» (2 h).
- **Día 13:** `F2-T13` Usuarios vendedor: reglas en src/lib/ con pruebas, incluido el caso «Un vendedor desactivado no puede emitir» (2.5 h); `F2-T14` Usuarios vendedor: pantalla (Selector de vendedor con PIN) (3.5 h).
- **Día 14:** `F2-T14` Usuarios vendedor: pantalla (Selector de vendedor con PIN) (3 h); `F2-T15` Usuarios vendedor: estados vacíos, carga y errores con mensajes en español (2 h); `F2-T16` Usuarios vendedor: verificación manual de HU-03 en un teléfono y CHANGELOG (1 h).
- **Día 15:** `F2-T16` Usuarios vendedor: verificación manual de HU-03 en un teléfono y CHANGELOG (1 h); `F3-T1` Cierre diario por vendedor: datos (cierres(vendedor_id, fecha, esperado, entregado)) con migración y consultas (3.5 h); `F3-T2` Cierre diario por vendedor: reglas en src/lib/ con pruebas, incluido el caso «Un recibo emitido después del cierre se marca aparte» (1.5 h).

### Fase 3 — Diferenciador
- **Día 16:** `F3-T2` Cierre diario por vendedor: reglas en src/lib/ con pruebas, incluido el caso «Un recibo emitido después del cierre se marca aparte» (3 h); `F3-T3` Cierre diario por vendedor: pantalla (Cierre diario con total y diferencia) (3 h).
- **Día 17:** `F3-T3` Cierre diario por vendedor: pantalla (Cierre diario con total y diferencia) (3.5 h); `F3-T4` Cierre diario por vendedor: estados vacíos, carga y errores con mensajes en español (2 h); `F3-T5` Cierre diario por vendedor: verificación manual de HU-04 en un teléfono y CHANGELOG (0.5 h).
- **Día 18:** `F3-T5` Cierre diario por vendedor: verificación manual de HU-04 en un teléfono y CHANGELOG (1.5 h); `F3-T6` Anulación con motivo: datos (recibos(anulado_en, motivo)) con migración y consultas (2.5 h); `F3-T7` Anulación con motivo: reglas en src/lib/ con pruebas, incluido el caso «No se puede anular sin motivo ni anular dos veces» (2 h).
- **Día 19:** `F3-T7` Anulación con motivo: reglas en src/lib/ con pruebas, incluido el caso «No se puede anular sin motivo ni anular dos veces» (1 h); `F3-T8` Anulación con motivo: pantalla (Acción Anular con confirmación) (4 h); `F3-T9` Anulación con motivo: estados vacíos, carga y errores con mensajes en español (1 h).
- **Día 20:** `F3-T10` Anulación con motivo: verificación manual de HU-05 en un teléfono y CHANGELOG (1 h).

### Fase 4 — Piloto y lanzamiento
- **Primeros 3 días:** datos de ejemplo, respaldo y APK.
- **Dos semanas de piloto:** instalar, acompañar una vez por semana y anotar problemas.
- **Últimos días:** corregir, preparar capturas y publicar.

## Rutina diaria
1. Releé la tarea del día en [BACKLOG.md](BACKLOG.md) y su historia en [PROPUESTA.md](PROPUESTA.md).
2. Escribí primero la prueba de la lógica, después el código.
3. Probá en el teléfono antes del commit.
4. Cerrá con un commit, el issue marcado y una línea en el CHANGELOG.

## Qué hacer si te trabás
- Más de 2 horas sin avanzar: reducí al caso mínimo y anotá lo que quedó fuera como issue `mejora`.
- Duda de alcance: [PROPUESTA.md](PROPUESTA.md); si no está, no entra en la 1.0.
- Duda de reglas de la versión base: [SPEC.md](SPEC.md).
