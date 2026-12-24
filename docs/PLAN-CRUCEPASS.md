# Plan CrucePass — RecibosYa

Recibos y notas de venta en PDF para pequeños negocios, sin conexión, con la fórmula visual de CrucePass y el color
de marca azul de RecibosYa (`#3B82F6` / `#1E40AF`). Stack: Expo SDK 58 + expo-router + expo-sqlite + NativeWind.

## Fórmula visual
Cabecera con imagen y degradado, hoja blanca montada encima, radios 24/18/999, sombras suaves, títulos de sección
con barra de color, campos en píldora con ícono, botones con degradado, diálogos y hojas inferiores propias, estados
vacíos con ilustración, animaciones Aparece/Pulsa que respetan «reducir movimiento», tema claro/oscuro/sistema,
tamaño de letra ajustable y diseño responsive (celular 412×915, tablet 820×1180).

## Roles
- **Dueño del negocio**: todo (recibos, anular, cierres, vendedores, productos, negocio, resumen, cuentas, respaldo).
- **Vendedor** (cuenta de acceso): emite recibos, ve el historial, clientes y su cierre; no anula ni administra.
- **Vendedor activo** del teléfono (HU-03): se elige con PIN; cada recibo queda a su nombre.

## Pantallas
| Ruta | Pantalla | Docs |
|---|---|---|
| `login`, `registro`, `bienvenida` | Acceso con acceso rápido de prueba y redes, registro de negocio, bienvenida de 3 pasos | BRIEF |
| `index` | Inicio: vendido hoy, recibos del día, anulados, vendedor activo, accesos, últimos recibos | — |
| `recibos` | Historial con chips, buscador, agrupado por fecha, CSV | F1, HU-01 |
| `recibo` | Nuevo recibo o nota de venta (y editar): cliente, productos frecuentes, ítems, descuento, medio de pago | HU-01, F1-T4 |
| `recibo/[id]` | Detalle: número, QR, ítems, total, PDF, WhatsApp, anular con motivo, duplicar | HU-01, HU-02, HU-05 |
| `verificar/[token]` | Página de verificación: número, monto, fecha, vigente o anulado; token inexistente sin datos | HU-02 |
| `verificar` | Verificar un recibo escaneando el QR o escribiendo el código | HU-02 |
| `vendedor` | Selector de vendedor activo con PIN | HU-03 |
| `vendedores` | Alta, edición, PIN y activar/desactivar vendedores | HU-03 |
| `cierre` | Cierre diario por vendedor y fecha: esperado, entregado, diferencia, recibos fuera de cierre aparte | HU-04 |
| `cierres` | Historial de cierres | HU-04 |
| `clientes`, `cliente`, `cliente/[id]` | Clientes con favoritos, alta/edición/borrado y sus recibos | F1-T4, F1-T5 |
| `productos`, `producto` | Productos frecuentes por rubro con imagen, alta/edición/borrado | Variación |
| `resumen` | Resumen del día y del mes con gráficos (por día, medio, vendedor, productos) | Variación |
| `negocio` | Mi negocio: nombre, NIT, teléfono, dirección, logo, prefijo y pie del recibo | HU-01 |
| `plantillas` | Mensajes de WhatsApp | Variación |
| `usuarios` | Cuentas de acceso (dueño y vendedores) | HU-03 |
| `respaldo` | Exportar y restaurar la base | F4-T2 |
| `avisos`, `ayuda`, `reclamos`, `acerca`, `preferencias`, `ajustes` | Avisos, preguntas frecuentes, soporte, versión, preferencias y cuenta | BRIEF4 |

## Reglas
RP-01 numeración correlativa única sin huecos (los recibos no se borran: se anulan) · RP-02 token largo aleatorio y
página sin datos si no existe · RP-03 vendedor desactivado no emite · RP-04 recibo emitido después del cierre se marca
aparte · RP-05 anular exige motivo y no se anula dos veces · RB-01..05 validaciones, montos ≥ 0, fechas ISO,
confirmaciones y totales calculados desde los ítems.
