# Plan de pruebas — RecibosYa

## Estrategia
| Nivel | Qué cubre | Cómo |
|---|---|---|
| Unitarias | Reglas y cálculos de `src/lib/` | `npm test` |
| Tipos | Todo el proyecto | `npx tsc --noEmit` |
| Datos | Migraciones y consultas | Instalación limpia y actualización sobre datos existentes |
| Manuales | Flujos en teléfono | Casos de abajo |
| Piloto | Uso real | Dos semanas con clientes |

Las pruebas unitarias actuales cubren la validación de formularios. Cada regla nueva suma la suya.

## Casos de la base
| ID | Pasos | Resultado esperado |
|---|---|---|
| CB-01 | Instalar y abrir por primera vez | Se crea la base y se ve la lista vacía |
| CB-02 | Guardar con un campo obligatorio vacío | Avisa qué falta y no guarda |
| CB-03 | Crear un registro y reiniciar la app | El registro sigue |
| CB-04 | Repetir CB-03 en modo avión | Funciona igual |
| CB-05 | Abrir el detalle y agregar un movimiento | El total se actualiza |

## Casos de la propuesta

### HU-01 Recibo numerado en PDF

**Pruebas unitarias sugeridas**
- Caso correcto: recibe el número siguiente y genero su PDF.
- Caso borde: Dos recibos nunca comparten número, aunque se anule uno.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-01a | Con datos cargados, guardo un recibo | Recibe el número siguiente y genero su PDF |
| CP-01b | Forzar el caso borde | Dos recibos nunca comparten número, aunque se anule uno |
| CP-01c | Cerrar y abrir la app después de CP-01a | El resultado se conserva |
| CP-01d | Repetir en modo avión | Funciona igual |

### HU-02 QR de verificación

**Pruebas unitarias sugeridas**
- Caso correcto: ven número, monto, fecha y si está vigente o anulado.
- Caso borde: Un token inexistente no muestra datos de nadie.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-02a | Con datos cargados, escanean el QR del recibo | Ven número, monto, fecha y si está vigente o anulado |
| CP-02b | Forzar el caso borde | Un token inexistente no muestra datos de nadie |
| CP-02c | Cerrar y abrir la app después de CP-02a | El resultado se conserva |
| CP-02d | Repetir sin conexión y reconectar | No se pierde ni se duplica nada |

### HU-03 Usuarios vendedor

**Pruebas unitarias sugeridas**
- Caso correcto: el recibo queda a su nombre.
- Caso borde: Un vendedor desactivado no puede emitir.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-03a | Con datos cargados, elijo el vendedor activo y emito | El recibo queda a su nombre |
| CP-03b | Forzar el caso borde | Un vendedor desactivado no puede emitir |
| CP-03c | Cerrar y abrir la app después de CP-03a | El resultado se conserva |
| CP-03d | Repetir en modo avión | Funciona igual |

### HU-04 Cierre diario por vendedor

**Pruebas unitarias sugeridas**
- Caso correcto: veo la suma de recibos vigentes y la diferencia con lo entregado.
- Caso borde: Un recibo emitido después del cierre se marca aparte.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-04a | Con datos cargados, abro Cierre y elijo vendedor y fecha | Veo la suma de recibos vigentes y la diferencia con lo entregado |
| CP-04b | Forzar el caso borde | Un recibo emitido después del cierre se marca aparte |
| CP-04c | Cerrar y abrir la app después de CP-04a | El resultado se conserva |
| CP-04d | Repetir en modo avión | Funciona igual |

### HU-05 Anulación con motivo

**Pruebas unitarias sugeridas**
- Caso correcto: queda anulado y deja de sumar.
- Caso borde: No se puede anular sin motivo ni anular dos veces.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-05a | Con datos cargados, anulo un recibo y escribo el motivo | Queda anulado y deja de sumar |
| CP-05b | Forzar el caso borde | No se puede anular sin motivo ni anular dos veces |
| CP-05c | Cerrar y abrir la app después de CP-05a | El resultado se conserva |
| CP-05d | Repetir en modo avión | Funciona igual |

## Permisos y errores
- [ ] Denegar cada permiso y comprobar que hay alternativa o explicación.
- [ ] Llenar 1.000 registros y revisar que las listas sigan fluidas.
- [ ] Actualizar desde la versión anterior sin perder datos.

## Lista antes de publicar
- [ ] Todos los casos en verde en un teléfono Android real.
- [ ] Respaldo y restauración probados.
- [ ] Textos revisados.

## Registro de ejecución
| Fecha | Versión | Teléfono | Casos fallidos | Notas |
|---|---|---|---|---|
| | | | | |
