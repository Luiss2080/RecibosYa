# Backlog de issues — RecibosYa

> Lista para pasar a GitHub Issues. Se crea de una vez con [crear-issues.sh](crear-issues.sh).

## 1. Milestones

| Milestone | Días | Tareas | Horas |
|---|---|---|---|
| Fase 1 — Completar la base | 4 | 7 | 24 |
| Fase 2 — Núcleo de la propuesta | 10 | 16 | 61 |
| Fase 3 — Diferenciador | 5 | 10 | 30 |
| Fase 4 — Piloto y lanzamiento | 12 | 8 | 72 |

Total: **41 tareas**, ~187 horas.

## 2. Etiquetas

| Etiqueta | Uso |
|---|---|
| ui | Pantallas y componentes |
| datos | Tablas, consultas y migraciones |
| lógica | Reglas y cálculos |
| pruebas | Pruebas automáticas y manuales |
| integración | Servidor, cámara, PDF, compartir |
| tarea | Otras tareas |
| bug | Errores |
| mejora | Ideas para 1.1 |

## 3. Issues

### Fase 1 — Completar la base

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F1-T1` | Instalar dependencias (npm install) y abrir la app en Expo Go | — | tarea | Alta | 1 |
| `F1-T2` | Probar alta, lista y detalle en modo avión y anotar fallas | — | pruebas | Alta | 2 |
| `F1-T3` | Revisar que la base se cree y migre sola en una instalación limpia | — | datos | Alta | 3 |
| `F1-T4` | Editar registros reutilizando el formulario, con validación | — | ui | Alta | 7 |
| `F1-T5` | Borrar registros con confirmación y borrado de sus datos relacionados | — | datos | Alta | 5 |
| `F1-T6` | Pruebas de las funciones de edición y borrado | — | pruebas | Media | 4 |
| `F1-T7` | Actualizar ESTADO.md y CHANGELOG | — | tarea | Baja | 2 |

### Fase 2 — Núcleo de la propuesta

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F2-T1` | Recibo numerado en PDF: datos (recibos(numero, emisor, total)) con migración y consultas | HU-01 | datos | Alta | 3.5 |
| `F2-T2` | Recibo numerado en PDF: reglas en src/lib/ con pruebas, incluido el caso «Dos recibos nunca comparten número, aunque se anule uno» | HU-01 | lógica | Alta | 4.5 |
| `F2-T3` | Recibo numerado en PDF: pantalla (Botón Compartir PDF en el detalle) | HU-01 | ui | Alta | 6.5 |
| `F2-T4` | Recibo numerado en PDF: estados vacíos, carga y errores con mensajes en español | HU-01 | ui | Media | 2 |
| `F2-T5` | Recibo numerado en PDF: verificación manual de HU-01 en un teléfono y CHANGELOG | HU-01 | pruebas | Media | 2 |
| `F2-T6` | QR de verificación: datos (recibos(token)) con migración y consultas | HU-02 | datos | Alta | 5 |
| `F2-T7` | QR de verificación: reglas en src/lib/ con pruebas, incluido el caso «Un token inexistente no muestra datos de nadie» | HU-02 | lógica | Alta | 6 |
| `F2-T8` | QR de verificación: pantalla (Página pública de verificación y QR en el PDF) | HU-02 | ui | Alta | 6 |
| `F2-T9` | QR de verificación: servidor (endpoint, permisos, enlace seguro y reintentos sin conexión) | HU-02 | integración | Alta | 3.5 |
| `F2-T10` | QR de verificación: estados vacíos, carga y errores con mensajes en español | HU-02 | ui | Media | 2.5 |
| `F2-T11` | QR de verificación: verificación manual de HU-02 en un teléfono y CHANGELOG | HU-02 | pruebas | Media | 1 |
| `F2-T12` | Usuarios vendedor: datos (vendedores(nombre, pin, activo)) con migración y consultas | HU-03 | datos | Alta | 3.5 |
| `F2-T13` | Usuarios vendedor: reglas en src/lib/ con pruebas, incluido el caso «Un vendedor desactivado no puede emitir» | HU-03 | lógica | Alta | 4.5 |
| `F2-T14` | Usuarios vendedor: pantalla (Selector de vendedor con PIN) | HU-03 | ui | Alta | 6.5 |
| `F2-T15` | Usuarios vendedor: estados vacíos, carga y errores con mensajes en español | HU-03 | ui | Media | 2 |
| `F2-T16` | Usuarios vendedor: verificación manual de HU-03 en un teléfono y CHANGELOG | HU-03 | pruebas | Media | 2 |

### Fase 3 — Diferenciador

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F3-T1` | Cierre diario por vendedor: datos (cierres(vendedor_id, fecha, esperado, entregado)) con migración y consultas | HU-04 | datos | Alta | 3.5 |
| `F3-T2` | Cierre diario por vendedor: reglas en src/lib/ con pruebas, incluido el caso «Un recibo emitido después del cierre se marca aparte» | HU-04 | lógica | Alta | 4.5 |
| `F3-T3` | Cierre diario por vendedor: pantalla (Cierre diario con total y diferencia) | HU-04 | ui | Alta | 6.5 |
| `F3-T4` | Cierre diario por vendedor: estados vacíos, carga y errores con mensajes en español | HU-04 | ui | Media | 2 |
| `F3-T5` | Cierre diario por vendedor: verificación manual de HU-04 en un teléfono y CHANGELOG | HU-04 | pruebas | Media | 2 |
| `F3-T6` | Anulación con motivo: datos (recibos(anulado_en, motivo)) con migración y consultas | HU-05 | datos | Alta | 2.5 |
| `F3-T7` | Anulación con motivo: reglas en src/lib/ con pruebas, incluido el caso «No se puede anular sin motivo ni anular dos veces» | HU-05 | lógica | Alta | 3 |
| `F3-T8` | Anulación con motivo: pantalla (Acción Anular con confirmación) | HU-05 | ui | Alta | 4 |
| `F3-T9` | Anulación con motivo: estados vacíos, carga y errores con mensajes en español | HU-05 | ui | Media | 1 |
| `F3-T10` | Anulación con motivo: verificación manual de HU-05 en un teléfono y CHANGELOG | HU-05 | pruebas | Media | 1 |

### Fase 4 — Piloto y lanzamiento

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F4-T1` | Preparar datos de ejemplo y guía de uso de una página | — | tarea | Media | 4 |
| `F4-T2` | Respaldo y restauración de la base antes de entregar la app a un cliente | — | datos | Alta | 8 |
| `F4-T3` | Generar el APK (configurar EAS o compilación local) | — | tarea | Alta | 6 |
| `F4-T4` | Instalar en 1 a 3 clientes piloto y explicar el uso | — | tarea | Alta | 8 |
| `F4-T5` | Seguimiento semanal durante dos semanas y registro de problemas | — | pruebas | Alta | 20 |
| `F4-T6` | Corregir los errores del piloto | — | tarea | Alta | 18 |
| `F4-T7` | Íconos, nombre, textos y capturas para el README | — | ui | Media | 5 |
| `F4-T8` | Publicar el release v1.0.0 y anotar precio acordado | — | tarea | Alta | 3 |

## 4. Trazabilidad

| Historia | Función | Tareas |
|---|---|---|
| HU-01 | Recibo numerado en PDF | F2-T1, F2-T2, F2-T3, F2-T4, F2-T5 |
| HU-02 | QR de verificación | F2-T6, F2-T7, F2-T8, F2-T9, F2-T10, F2-T11 |
| HU-03 | Usuarios vendedor | F2-T12, F2-T13, F2-T14, F2-T15, F2-T16 |
| HU-04 | Cierre diario por vendedor | F3-T1, F3-T2, F3-T3, F3-T4, F3-T5 |
| HU-05 | Anulación con motivo | F3-T6, F3-T7, F3-T8, F3-T9, F3-T10 |
