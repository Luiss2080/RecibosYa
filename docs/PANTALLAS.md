# Pantallas — RecibosYa

## Mapa de navegación
```
app/index.tsx  (Lista principal)
├── app/nuevo.tsx  (Alta)
├── app/detalle/[id].tsx  (Detalle)
├── app/recibo-numerado-en-pdf.tsx  (HU-01, propuesta)
├── app/qr-verificacion.tsx  (HU-02, propuesta)
├── app/usuarios-vendedor.tsx  (HU-03, propuesta)
├── app/cierre-diario-vendedor.tsx  (HU-04, propuesta)
└── app/anulacion-motivo.tsx  (HU-05, propuesta)
```
Las rutas marcadas como propuesta son sugeridas; algunas pueden quedar como sección del detalle.

## Elementos comunes
- Encabezado con título y botón volver.
- Botón principal abajo, visible con el teclado cerrado.
- Estado **cargando**, estado **vacío** con la acción para empezar y estado **error** con «Reintentar».
- Confirmación antes de borrar o anular.

## Pantallas ya programadas

### Lista principal — `app/index.tsx`
- **Objetivo:** Ver registros y abrir uno.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

### Alta — `app/nuevo.tsx`
- **Objetivo:** Cargar un registro nuevo con validación.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

### Detalle — `app/detalle/[id].tsx`
- **Objetivo:** Ver el registro, sus movimientos y el total.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

## Pantallas de la propuesta

### HU-01 Recibo numerado en PDF — `app/recibo-numerado-en-pdf.tsx`

**Qué muestra:** Botón Compartir PDF en el detalle.

**Objetivo:** entregar un comprobante ordenado.

```
┌──────────────────────────────┐
│ ← Recibo numerado en PDF     │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** guardo un recibo → recibe el número siguiente y genero su PDF.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Dos recibos nunca comparten número, aunque se anule uno.» |

### HU-02 QR de verificación — `app/qr-verificacion.tsx`

**Qué muestra:** Página pública de verificación y QR en el PDF.

**Objetivo:** que el pagador confirme que es auténtico.

```
┌──────────────────────────────┐
│ ← QR de verificación         │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** escanean el QR del recibo → ven número, monto, fecha y si está vigente o anulado.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Un token inexistente no muestra datos de nadie.» |
| Sin conexión | «Sin conexión. Se enviará cuando vuelva internet.» |

### HU-03 Usuarios vendedor — `app/usuarios-vendedor.tsx`

**Qué muestra:** Selector de vendedor con PIN.

**Objetivo:** saber quién cobró cada recibo.

```
┌──────────────────────────────┐
│ ← Usuarios vendedor          │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** elijo el vendedor activo y emito → el recibo queda a su nombre.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Un vendedor desactivado no puede emitir.» |

### HU-04 Cierre diario por vendedor — `app/cierre-diario-vendedor.tsx`

**Qué muestra:** Cierre diario con total y diferencia.

**Objetivo:** cuadrar la plata al final del día.

```
┌──────────────────────────────┐
│ ← Cierre diario por vendedor │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** abro Cierre y elijo vendedor y fecha → veo la suma de recibos vigentes y la diferencia con lo entregado.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Un recibo emitido después del cierre se marca aparte.» |

### HU-05 Anulación con motivo — `app/anulacion-motivo.tsx`

**Qué muestra:** Acción Anular con confirmación.

**Objetivo:** corregir errores sin borrar el rastro.

```
┌──────────────────────────────┐
│ ← Anulación con motivo       │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** anulo un recibo y escribo el motivo → queda anulado y deja de sumar.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «No se puede anular sin motivo ni anular dos veces.» |

