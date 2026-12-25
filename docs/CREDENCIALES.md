# Cuentas de prueba (solo en desarrollo)

Se crean solas en modo desarrollo y aparecen en «Acceso rápido de prueba» del login.

| Usuario | Rol | Negocio | Contraseña |
|---|---|---|---|
| `carmen` | Dueña | Bazar y Librería Rojas (con datos de ejemplo) | `recibo123` |
| `jose` | Vendedor | Bazar y Librería Rojas | `recibo123` |
| `diego` | Dueño | Comedor El Buen Sabor (vacío) | `recibo123` |

## PIN de los vendedores (pantalla «¿Quién cobra?»)

| Vendedor | PIN | Estado |
|---|---|---|
| Carmen | 2580 | Activa (es la vendedora activa al empezar) |
| José | 1357 | Activo (tiene un recibo emitido después del cierre de ayer) |
| Ana | 2468 | Activa |
| Luis | 9753 | Desactivado: no puede emitir (RP-03) |

Web local: `npm run web` en el puerto **8098**.
