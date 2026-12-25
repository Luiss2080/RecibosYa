# Auditoría — RecibosYa

Revisión del código al cerrar la versión con estilo CrucePass (azul). Base: CotizaYa, adaptada a
recibos y notas de venta. Estado: **hecho** (ya estaba), **hecho ahora** (se programó en esta
pasada) o **imposible sin teléfono o servidor externo**.

## 1. Hallazgos y correcciones

| # | Hallazgo | Corrección | Dónde |
|---|---|---|---|
| A-01 | La base vieja tenía un solo formulario genérico (`nuevo.tsx`, `detalle/[id].tsx`) sin numeración ni anulación. | Se reemplazó por emitir, detalle, historial, cierre y verificación. | `app/recibo.tsx`, `app/recibo/[id].tsx`, `app/recibos.tsx` |
| A-02 | El número podía repetirse si dos guardados coincidían. | `MAX(numero)+1` dentro de la transacción e índice `UNIQUE`. Nunca se borra un recibo. | `src/db/recibos.ts` `emitirRecibo`, `src/db/schema.ts` v2 |
| A-03 | El total se podía escribir a mano. | El total se calcula de los ítems y el descuento, en la misma transacción. | `src/lib/recibo.ts` `calcularTotales` |
| A-04 | El token se buscaba con `LIKE`. | Se valida con regex y se busca exacto. El código corto exige una sola coincidencia. | `obtenerPorToken`, `obtenerPorCodigo` |
| A-05 | Al borrar un cliente se borraban sus recibos (y quedaban huecos en la numeración). | Los recibos se conservan como «Consumidor final». | `src/db/clientes.ts` |
| A-06 | Se podía anular dos veces si se tocaba rápido. | `UPDATE … WHERE anulado = 0` y validación del motivo (5 a 200 caracteres). | `anularRecibo`, `validarAnulacion` |
| A-07 | Un recibo emitido con el día ya cerrado cambiaba el cierre guardado. | Se marca `fuera_cierre = 1` y se muestra aparte. El esperado se calcula en la transacción del cierre. | `emitirRecibo`, `cerrarDia`, `app/cierre.tsx` |
| A-08 | El PIN del vendedor se guardaba sin cifrar. | Hash SHA-256 con sal propia y rechazo de PIN obvios (1234, 4321, repetidos). | `src/lib/vendedor.ts` |
| A-09 | El `onInit` del `SQLiteProvider` cambiaba en cada render y reabría la base. | `useCallback` estable con dependencias fijas. | `app/_layout.tsx` |
| A-10 | Había textos heredados de CotizaYa (cotización, ayudante, partidas). | Se pasaron al dominio de recibos y vendedores, con tuteo y sin emojis. | todas las pantallas |
| A-11 | Había un carácter roto en un comentario del tema. | Corregido. | `src/theme.ts` |
| A-12 | Faltaba la imagen de un vacío de usuarios. | Se usa la de vendedores. | `app/usuarios.tsx` |

## 2. Cumplimiento de documentos

### SPEC, PLANNING, ROADMAP y PLAN: historias

| Ítem | Estado | Dónde |
|---|---|---|
| HU-01 Recibo numerado en PDF: número siguiente y PDF | hecho ahora | `emitirRecibo`, `src/lib/documentos.ts` `htmlRecibo`, `usePdf` |
| HU-01 caso borde RP-01 (nunca se repite el número, aunque se anule) | hecho ahora | `src/db/__tests__/recibos.test.ts` |
| HU-01 persistencia y validación | hecho ahora | SQLite local; `validarRecibo` en `useFormulario.ts` |
| HU-02 QR de verificación: número, monto, fecha y estado | hecho ahora | `app/verificar/[token].tsx`, `CodigoQR`, QR en el PDF |
| HU-02 caso borde RP-02 (un token inexistente no muestra datos) | hecho ahora | `obtenerPorToken` y su prueba |
| HU-02 escanear con cámara o escribir el código | hecho ahora | `app/verificar/index.tsx` con `expo-camera` y escritura manual |
| HU-02 página pública en internet (F2-T9) | imposible sin servidor externo | Hoy se verifica en el teléfono del negocio. El enlace `recibosya://verificar/<token>` queda listo para un servidor. |
| HU-03 Usuarios vendedor: el recibo queda a su nombre | hecho ahora | `app/vendedor.tsx` (PIN), `vendedor_id` en el recibo |
| HU-03 caso borde RP-03 (desactivado no emite) | hecho ahora | `puedeEmitir`, `emitirRecibo`, prueba |
| HU-03 administración de vendedores | hecho ahora | `app/vendedores.tsx` |
| HU-04 Cierre diario: suma de vigentes y diferencia | hecho ahora | `app/cierre.tsx`, `cerrarDia`, `ContarCaja` |
| HU-04 caso borde RP-04 (lo emitido después va aparte) | hecho ahora | `fuera_cierre`, prueba |
| HU-04 historial de cierres | hecho ahora | `app/cierres.tsx` |
| HU-05 Anulación con motivo: queda anulado y deja de sumar | hecho ahora | `HojaAnular`, `anularRecibo` |
| HU-05 caso borde RP-05 (sin motivo o dos veces) | hecho ahora | `validarAnulacion`, prueba |

### BACKLOG y PLANNING: tareas

| Ítem | Estado | Dónde |
|---|---|---|
| F1-T1 Instalar y abrir en Expo Go | imposible sin teléfono | Se probó con `npx expo export` en la web |
| F1-T2 Probar en modo avión en el teléfono | imposible sin teléfono | La app no usa red: todo es SQLite local |
| F1-T3 La base se crea y migra sola | hecho ahora | `src/db/index.ts` `migrar` (v1 y v2 idempotentes) |
| F1-T4 Editar registros con validación | hecho ahora | `app/recibo.tsx?id=` (bloqueado si está anulado o cerrado), cliente, producto, vendedor |
| F1-T5 Borrar con confirmación | hecho ahora | Clientes y productos. Los recibos solo se anulan (RP-01). |
| F1-T6 Pruebas de edición y borrado | hecho ahora | `src/db/__tests__/recibos.test.ts` |
| F1-T7 / F2-T5 / F2-T11 / F2-T16 / F3-T5 / F3-T10 ESTADO y CHANGELOG | hecho ahora | `docs/ESTADO.md`, `CHANGELOG.md` (la verificación en el teléfono no se pudo hacer) |
| F2-T1 / F2-T6 / F2-T12 / F3-T1 / F3-T6 Datos y migración | hecho ahora | `src/db/schema.ts` migración 2 |
| F2-T2 / F2-T7 / F2-T13 / F3-T2 / F3-T7 Reglas con pruebas | hecho ahora | `src/lib/recibo.ts`, `cierre.ts`, `vendedor.ts` y sus pruebas |
| F2-T3 / F2-T8 / F2-T14 / F3-T3 / F3-T8 Pantallas | hecho ahora | ver sección de pantallas |
| F2-T4 / F2-T10 / F2-T15 / F3-T4 / F3-T9 Vacíos, carga y errores | hecho ahora | `Aviso`, `Cargando` e imágenes de vacío en cada pantalla |
| F2-T9 Servidor de verificación | imposible sin servidor externo | — |
| F4-T1 Datos de ejemplo y guía | hecho ahora | `src/db/demo.ts`, `docs/CREDENCIALES.md`, Ayuda en la app |
| F4-T2 Respaldo y restauración | hecho ahora | `app/respaldo.tsx` con `expo-document-picker`, `src/lib/respaldo.ts` |
| F4-T3 APK | imposible en esta pasada | Por regla, nada de Gradle ni APK aquí |
| F4-T4 / F4-T5 / F4-T6 Piloto con clientes | imposible sin teléfono ni clientes | — |
| F4-T7 Íconos, textos y capturas | hecho ahora (íconos provisionales) | `assets/images`, `docs/IMAGENES-CODEX.md` |
| F4-T8 Release v1.0.0 | pendiente del piloto | — |

### PANTALLAS (mapa propuesto → pantalla real)

| Pantalla del documento | Estado | Archivo |
|---|---|---|
| Lista principal | hecho ahora | `app/index.tsx` (Inicio) y `app/recibos.tsx` (historial) |
| Alta | hecho ahora | `app/recibo.tsx` |
| Detalle | hecho ahora | `app/recibo/[id].tsx` |
| HU-01 Recibo numerado en PDF | hecho ahora | `app/recibo/[id].tsx` → «Compartir PDF» |
| HU-02 QR de verificación | hecho ahora | `app/verificar/index.tsx`, `app/verificar/[token].tsx` |
| HU-03 Usuarios vendedor | hecho ahora | `app/vendedor.tsx`, `app/vendedores.tsx`, `app/usuarios.tsx` |
| HU-04 Cierre diario | hecho ahora | `app/cierre.tsx`, `app/cierres.tsx` |
| HU-05 Anulación | hecho ahora | hoja `HojaAnular` en el detalle |
| Extras de la variación (frecuentes, clientes, resumen) | hecho ahora | `app/productos.tsx`, `app/clientes.tsx`, `app/resumen.tsx` |

### PRUEBAS

| Caso | Estado | Dónde |
|---|---|---|
| CB-01..CB-05 | hecho (lógica) / imposible sin teléfono (manual) | migración en memoria y `recibos.test.ts` |
| CP-01a..b, CP-02a..b, CP-03a..b, CP-04a..b, CP-05a..b | hecho ahora | `src/db/__tests__/recibos.test.ts`, `src/lib/__tests__/recibo.test.ts`, `cierre.test.ts` |
| CP-xxc (cerrar y abrir) | hecho (SQLite persistente) | — |
| CP-xxd (modo avión) | hecho: no hay llamadas de red | — |
| Denegar permisos | hecho ahora: sin permiso de cámara se ofrece escribir el código | `app/verificar/index.tsx` |
| 1.000 registros, actualización de versión, Android real | imposible sin teléfono | Las listas paginan en SQL (`PAGINA = 40`) |

### Requisitos de la guía CrucePass

| Ítem | Estado | Dónde |
|---|---|---|
| Tema claro, oscuro y del sistema; tamaño de letra | hecho | `app/preferencias.tsx` |
| Acceso rápido de prueba (solo `__DEV__`) y redes con íconos reales | hecho | `app/login.tsx`, `src/components/Redes.tsx` |
| Diálogos propios (sin `Alert.alert`) | hecho | `useDialogos` |
| Límite de intentos en el acceso | hecho | `src/auth.tsx` |
| Respaldo con selector de archivos | hecho | `app/respaldo.tsx` |
| Responsive en celular y tablet | hecho ahora | columnas en tablet en emitir, detalle, cierre e historial |
| Archivos de 300 líneas como máximo | hecho | verificado al cerrar |
| Imágenes de Codex | provisional | Codex sin cuota hasta el 26/12. Ver `docs/IMAGENES-CODEX.md`. |

## Revisión final BRIEF7

Recorrido en celular (412×915) y tablet (820×1180), claro y oscuro, con Carmen (dueña), José (vendedor) y Diego
(negocio vacío). Los tres turnos de Expo estaban ocupados, así que se usó `expo export --dev` (con rutas síncronas
solo para la exportación) servido en el puerto 8098. No hubo errores de la app en la consola.

| Hallazgo | Gravedad | Corrección |
|---|---|---|
| Gráfico del Resumen: con `colorA="transparent"` el degradado seguía empezando en naranja y dejaba un trozo de barra; la barra quedaba corrida a la derecha | media | `BarrasDobles` acepta `sencilla`: solo dibuja la serie b, centrada |
| Cierre: «1 recibos vigentes» | media | singular y plural |
| Avatares con violeta, rosa y verde azulado (colores de otras apps) | media | tonos azules y ámbar de la marca |
| Login en tablet: la foto de cabecera se cortaba con un borde duro y el pie no llegaba al final de la pantalla | media | degradado al fondo cuando la foto se recorta y el pie queda pegado abajo |
| Login en oscuro: la parte clara del pie se veía como un bloque gris | media | degradado al fondo oscuro sobre la parte alta del pie |
| Detalle del recibo: el título «Verificación» quedaba centrado | baja | alineado a la izquierda como las demás tarjetas |

Comprobado en pantalla: los títulos de las listas del cierre quedan dentro de su tarjeta en tablet; el gráfico del
Resumen muestra una sola barra por día, sin la barra vacía. Acciones reales: crear, editar y borrar un producto;
crear un cliente; emitir un recibo (BR-000107); exportar el respaldo (descarga `recibosya-respaldo-AAAA-MM-DD.json`).
José no entra a Vendedores ni a Resumen (solo la dueña). Diego ve los estados vacíos ilustrados.

Pendiente: las imágenes siguen siendo las provisionales prestadas de otras apps hasta que Codex tenga cupo
(ver `docs/IMAGENES-CODEX.md`).
