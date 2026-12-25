# Imágenes para generar con Codex — RecibosYa

> Objetivo: que RecibosYa tenga el mismo acabado visual que **CrucePass**: logo 3D con escena, cabecera de login con
> escena a la derecha y zona libre a la izquierda, pie de login con ola oscura, cabecera de inicio con curva, curva
> decorativa de las hojas, ilustraciones de bienvenida y de estados vacíos y un catálogo propio (rubros de productos).

## Cómo usar este archivo

1. Cada prompt se pega tal cual en Codex, seguido de las **restricciones comunes** (sección 1).
2. Se genera con el tamaño indicado y se recorta o redimensiona al **tamaño final**.
3. Se guarda con el nombre exacto en `assets/images/<tipo>/` (una subcarpeta por tipo). Cada PNG pesa menos de 500 KB.
4. Se revisa la lista de control del final antes del commit (un commit por imagen: «Imagen: <nombre>»).

## 1. Restricciones comunes (van al final de cada prompt)

```
Restricciones: sin texto, sin letras, sin números, sin logos ni marcas reales (tampoco en bolsas, cajas, botellas,
etiquetas, carteles ni pantallas: todo es genérico con etiquetas lisas de color), sin rostros realistas
identificables, sin marcas de agua, sin el logotipo de ninguna aplicación de mensajería ni de ningún banco. Los
códigos QR se dibujan como un cuadro abstracto de módulos cuadrados, nunca como un código legible. El verde no debe
ser el color dominante (es el de CrucePass y el de «vigente»). Alta definición, bordes limpios.
```

## 2. Concepto visual

El **mostrador de un pequeño negocio** en Bolivia (bazar, librería, ferretería de barrio, puesto de comida) y el
**vendedor en la calle** con su teléfono: un talonario de recibos moderno, un recibo blanco con una franja azul, un
sello circular con check y un cuadro abstracto que sugiere el QR de verificación. Monedas y billetes genéricos sin
números, una calculadora sin teclas marcadas. Luz de mañana limpia. Las personas, si aparecen, son pequeñas, de
espaldas o de perfil, sin rostros.

## 3. Paleta (de `src/theme.ts`)

| Token | Hex | Uso en las imágenes |
|---|---|---|
| `primario` | `#3B82F6` | Azul principal: recibo, talonario, brillos |
| `secundario` | `#1E40AF` | Azul profundo: sombras, inicio del degradado |
| `claro` | `#93C5FD` | Brillos y reflejos |
| `hielo` | `#DBEAFE` | Cielo claro, fondos suaves |
| `oscuro` | `#172554` | Azul noche: olas oscuras y siluetas (equivale al petróleo de CrucePass) |
| `fondo` | `#F1F5F9` | Color al que se funden las curvas inferiores |
| acento cálido | `#F59E0B` | Monedas, sello y pequeños destellos |

## 4. La fórmula CrucePass, adaptada

| Pieza en CrucePass | Medida | Equivalente en RecibosYa |
|---|---|---|
| `logo.png` (bus 3D en cuadrado redondeado, arco verde) | 512×512 | `marca/icon.png`: recibo azul con sello y check, monedas ámbar, arco azul noche |
| `cabecera_login.png` | 841×535 | `cabeceras/cabecera-login.png` (mostrador a la derecha) |
| `pie_login.png` | 841×255 | `cabeceras/pie-login.png` (ola azul noche con siluetas de recibos y bolsas) |
| `cabecera_estudiante.png` | 841×375 | `cabeceras/cabecera-inicio.png` |
| Ola verde en la esquina de las tarjetas | — | `decor/card-curve.png` (ola azul) |
| Ilustraciones de bienvenida y vacíos | — | `bienvenida/*`, `ilustraciones/*` y `vacios/*` |
| Catálogo propio | — | `categorias/*` (9 rubros de productos frecuentes) |

**Diferencia con CrucePass:** las imágenes no llevan texto: `NOMBRE` y `ESLOGAN` de `src/theme.ts` los pone el código.

---

## 5. Marca

### 5.1 Ícono de la app — `marca/icon.png`

- **Generación:** 1024×1024 · **Final:** 1024×1024 · **Fondo:** opaco
- **Uso:** `app.json` (`icon`), logo del login, del Inicio y del PDF.

```
Ícono de aplicación móvil para "RecibosYa", una app de recibos y notas de venta para pequeños negocios. Estilo
ilustración 3D semirrealista, brillante y limpio, como un ícono premium de iOS/Android.

Composición: cuadrado con esquinas muy redondeadas (radio ~22%) que ocupa todo el lienzo. En primer plano y centrado,
un recibo de papel blanco con el borde inferior dentado, una franja azul #3B82F6 arriba, renglones lisos (sin texto),
un cuadro pequeño abstracto de módulos (sugiere un QR) y un sello circular azul con una marca de verificación gruesa.
Delante, dos monedas ámbar #F59E0B apiladas. Reflejos #93C5FD.

Fondo del cuadrado: degradado diagonal de azul profundo #1E40AF (abajo a la izquierda) a azul #3B82F6 (arriba a la
derecha), con un brillo suave arriba. Un arco grueso azul noche #172554 con un filo brillante azul claro recorre el
borde inferior izquierdo y sube por la derecha, como el arco del logo de CrucePass.

Se tiene que entender a 48 px: el recibo con el sello es lo principal; las monedas son acompañamiento.
```

### 5.2 Primer plano del ícono adaptable (Android) — `marca/adaptive-icon.png`

- **Generación:** 1024×1024 · **Final:** 1024×1024 · **Fondo:** transparente

```
El mismo símbolo del ícono de RecibosYa: un recibo blanco con borde dentado, franja azul #3B82F6, renglones lisos y un
sello circular azul con check, con dos monedas ámbar #F59E0B delante, estilo 3D semirrealista brillante. Fondo
completamente transparente (PNG con canal alfa): sin cuadrado ni degradado. El símbolo centrado ocupa como máximo el
60% central del lienzo (zona segura de Android).
```

### 5.3 Pantalla de carga — `marca/splash.png`

- **Generación:** 1024×1536 · **Final:** 1284×2778 · **Fondo:** opaco (fondo `#2563EB` en `app.json`)

```
Pantalla de carga vertical para la app móvil "RecibosYa". Fondo en degradado vertical de azul profundo #1E40AF
(abajo) a azul #3B82F6 (arriba), con ondas curvas muy sutiles y un brillo claro en el centro. En el centro exacto, el
ícono de la app: un cuadrado redondeado con un recibo blanco con sello azul y check y dos monedas ámbar, estilo 3D
brillante, con un halo de luz #DBEAFE detrás. En el tercio inferior, la silueta muy tenue de un mostrador con bolsas
y cajas genéricas en un azul más oscuro que el fondo, y una línea curva fina azul noche #172554 de lado a lado.
```

### 5.4 Favicon (web) — `marca/favicon.png`

No se genera: se deriva del ícono (48×48).

### 5.5 Marca del PDF — `marca/pdf-marca.png`

- **Generación:** 1536×1024 · **Final:** 1200×300 · **Fondo:** transparente
- **Uso:** encabezado del recibo en PDF cuando el negocio no cargó su logo.

```
Franja decorativa horizontal muy ancha para el encabezado de un recibo impreso o en PDF. Estilo vectorial limpio y
sobrio. A la izquierda, espacio libre. En la mitad derecha, ondas curvas suaves que entran desde el borde derecho:
una azul #3B82F6, una azul profundo #1E40AF con transparencia y una línea fina azul noche #172554. Detrás de las
ondas, el contorno lineal muy tenue de un recibo con borde dentado y una moneda en #DBEAFE. Fondo completamente
transparente. Debe verse bien impreso en blanco y negro.
```

---

## 6. Cabeceras

### 6.1 Cabecera del login — `cabeceras/cabecera-login.png`

- **Generación:** 1536×1024 · **Final:** 1536×977 (proporción 841:535) · **Fondo:** opaco

```
Ilustración de cabecera horizontal para el inicio de sesión de una app de recibos para pequeños negocios, estilo
fotografía semirrealista muy pulida, como un render publicitario.

Mitad derecha: el mostrador luminoso de un bazar de barrio: estantes con frascos, cajas y bolsas genéricas de colores
lisos, una balanza, una caja registradora antigua sin marcas y, sobre el mostrador, un teléfono mostrando un recibo
azul y un talonario de recibos con franja azul #3B82F6 y monedas ámbar #F59E0B. Luz de mañana por una ventana.

Mitad izquierda: casi vacía. Pared clara en degradado de #DBEAFE a blanco, con la silueta muy tenue de estantes al
fondo. Esta zona queda reservada para el logo, el nombre y el eslogan: no debe haber objetos ahí.

Parte inferior (25% de la altura): una curva diagonal amplia blanca #FFFFFF que sube de izquierda a derecha y tapa la
base de la escena. Sobre el borde de la curva, una franja fina azul #3B82F6 y otra azul profundo #1E40AF, con brillo.
```

### 6.2 Pie del login — `cabeceras/pie-login.png`

- **Generación:** 1536×1024 · **Final:** 1536×466 (proporción 841:255) · **Fondo:** opaco

```
Banda decorativa horizontal para el pie de una pantalla móvil, estilo gráfico vectorial pulido con volumen suave.
Arriba de la banda: color #F1F5F9 liso. Desde la izquierda nace una ola amplia que baja y llena la parte inferior con
un degradado de azul noche #172554 (abajo a la izquierda) a azul profundo #1E40AF (derecha). Sobre el borde superior
de la ola, dos líneas curvas finas y brillantes: una azul #3B82F6 y otra azul claro #93C5FD. Dentro de la ola, a la
derecha, la silueta muy tenue de recibos con borde dentado, una bolsa de compras y monedas en azul claro al 20% de
opacidad. En el centro de la zona oscura, un espacio liso y despejado. Proporción final muy panorámica (3,3:1).
```

### 6.3 Cabecera de Inicio y de las secciones — `cabeceras/cabecera-inicio.png`

- **Generación:** 1536×1024 · **Final:** 1536×685 (proporción 841:375) · **Fondo:** opaco

```
Banner horizontal para la cabecera de la pantalla principal de una app de recibos para pequeños negocios, estilo
fotografía semirrealista muy pulida. Lado derecho (40% del ancho): vista lateral de un mostrador de madera con un
teléfono mostrando un recibo azul, un talonario con franja azul, una calculadora genérica y monedas ámbar. Luz cálida
suave. Lado izquierdo y centro (60%): fondo amplio y limpio en degradado de azul profundo #1E40AF (arriba a la
izquierda) a azul #3B82F6 hacia la derecha, sin objetos, para el saludo en blanco y dos botones redondos oscuros.
Borde inferior: una curva suave en #F1F5F9 que sube hacia la derecha, con una línea fina azul claro #93C5FD encima.
```

### 6.4 Curva decorativa de las hojas — `decor/card-curve.png`

- **Generación:** 1536×1024 · **Final:** 1000×400 · **Fondo:** transparente

```
Elemento decorativo vectorial: una ola suave que entra desde la esquina inferior derecha y sube en curva hacia la
izquierda, ocupando el cuarto inferior derecho del lienzo. Degradado de azul #3B82F6 a azul claro #93C5FD, con borde
superior brillante y una segunda ola más fina y transparente detrás. El resto del lienzo completamente transparente.
```

---

## 7. Ilustraciones (800×500, fondo transparente)

```
Ilustración horizontal para una app de recibos y notas de venta para pequeños negocios, estilo 3D suave de ícono,
fondo completamente transparente (PNG con alfa). Paleta estricta: azul #3B82F6, azul profundo #1E40AF, azul claro
#93C5FD, hielo #DBEAFE, azul noche #172554 para detalles y ámbar #F59E0B solo en monedas y sellos. Composición
centrada con margen del 10%.

Escena: {ESCENA}
```

| Archivo | Escena |
|---|---|
| `ilustraciones/bienvenida-negocio.png` | Un pequeño mostrador con un toldo azul, una bolsa de compras y un talonario de recibos con franja azul. Uso: registro de un negocio nuevo. |
| `ilustraciones/pdf-recibo.png` | Una hoja de recibo con borde dentado, franja azul arriba, renglones lisos y un sello con check, saliendo de un teléfono con una flecha de compartir. Uso: Mi negocio y PDF. |
| `ilustraciones/verificacion-qr.png` | Un teléfono con un cuadro abstracto de módulos en pantalla y un escudo azul con check grande al lado. Uso: verificar un recibo. |
| `ilustraciones/cierre-caja.png` | Una caja de dinero metálica azul abierta con billetes lisos y monedas ámbar, una hoja con renglones y un reloj pequeño. Uso: cierre diario. |
| `ilustraciones/respaldo.png` | Una carpeta azul con recibos entrando en una nube con una flecha y un escudo con check. Uso: respaldo. |
| `ilustraciones/recibo-anulado.png` | Un recibo con borde dentado cruzado por una cinta diagonal roja suave y un lápiz al lado (sin texto). Uso: recibo anulado. |

## 8. Estados vacíos (600×600, fondo transparente)

```
Ilustración de estado vacío para una app móvil de recibos para pequeños negocios, estilo 3D suave de ícono, amigable
y simple, que se lea a 140 px. Fondo completamente transparente (PNG con alfa). Paleta estricta: azul #3B82F6, azul
profundo #1E40AF, azul claro #93C5FD, hielo #DBEAFE, azul noche #172554 y ámbar #F59E0B solo en detalles.
Composición centrada con 12% de margen.

Escena: {ESCENA}
```

| Archivo | Escena |
|---|---|
| `vacios/vacio-recibos.png` | Un talonario de recibos con la hoja de arriba en blanco, un bolígrafo ámbar y un signo «+» suave. |
| `vacios/vacio-clientes.png` | Una agenda abierta con páginas en blanco y siluetas redondeadas de dos personas (sin rostros) con un signo «+». |
| `vacios/vacio-productos.png` | Un estante vacío con una etiqueta de precio en blanco colgando y una caja abierta. |
| `vacios/vacio-busqueda.png` | Una lupa azul sobre un recibo con un signo de pregunta suave. |
| `vacios/vacio-vendedores.png` | Un gafete azul con la silueta de una persona, un candado pequeño con teclado de PIN y un signo «+». |
| `vacios/vacio-cierres.png` | Una caja de dinero cerrada con un candado y una hoja de calendario. |
| `vacios/vacio-reporte.png` | Un gráfico de barras vacío con un recibo enrollado y una hoja de calendario. |
| `vacios/vacio-avisos.png` | Una campanita azul tranquila con un check pequeño y estrellitas suaves. |
| `vacios/vacio-favoritos.png` | Una estrella azul grande sobre una bolsa de compras, con un signo «+» suave. |
| `vacios/vacio-ayuda.png` | Un globo de chat azul con un signo de pregunta suave y un recibo pequeño al lado. |
| `vacios/vacio-verificacion.png` | Un escudo azul con un signo de pregunta y un cuadro abstracto de módulos tachado suavemente: el código no existe. |

## 9. Catálogo: rubros de productos (400×400, fondo transparente)

```
Ícono de rubro para el catálogo de productos frecuentes de un pequeño negocio, estilo 3D suave brillante, como una
familia de íconos coherente: objetos agrupados sobre un disco azul muy claro #DBEAFE con sombra suave. Todo es
genérico, sin texto ni marcas. Fondo completamente transparente fuera del disco. Composición centrada con 10% de margen.

Rubro: {RUBRO}
```

| Archivo | Rubro |
|---|---|
| `categorias/abarrotes.png` | Abarrotes: una bolsa de arroz lisa, un paquete de fideos y una botella de aceite sin etiqueta. |
| `categorias/bebidas.png` | Bebidas: botellas y latas de colores lisos sin etiqueta y un vaso con hielo. |
| `categorias/comida.png` | Comida: un plato con salteñas genéricas, un sándwich y una taza humeante. |
| `categorias/libreria.png` | Librería: cuadernos de colores, lápices, una regla y un borrador. |
| `categorias/ferreteria.png` | Ferretería: un martillo, tornillos, un rollo de cinta y una llave inglesa. |
| `categorias/ropa.png` | Ropa: una polera doblada, una gorra y un par de calcetines de colores lisos. |
| `categorias/belleza.png` | Belleza: un frasco de crema, un cepillo y un esmalte de uñas sin etiqueta. |
| `categorias/servicios.png` | Servicios: una llave inglesa cruzada con un destornillador y un reloj pequeño. |
| `categorias/otros.png` | Otros: una caja de cartón azul cerrada con una etiqueta en blanco. |

## 10. Bienvenida de 3 pasos (800×800, fondo transparente, plantilla de la sección 7)

| Archivo | Escena |
|---|---|
| `bienvenida/bienvenida-emite.png` | Un teléfono azul con un recibo en pantalla, monedas ámbar y una bolsa de compras. Uso: paso 1, emite recibos numerados. |
| `bienvenida/bienvenida-verifica.png` | Un recibo con un cuadro abstracto de módulos y una lupa con un escudo con check. Uso: paso 2, el cliente lo verifica. |
| `bienvenida/bienvenida-cierra.png` | Una caja de dinero con billetes lisos, una hoja con renglones y un check grande. Uso: paso 3, cierra el día por vendedor. |

---

## Lista de control al recibir las imágenes

- [ ] Colores de la paleta (azul, azul profundo, hielo y azul noche), sin verde dominante.
- [ ] Sin texto, logos reales ni marcas de agua (revisar bolsas, botellas, cajas y pantallas).
- [ ] Zonas libres despejadas (izquierda de las cabeceras, centro del pie).
- [ ] Los PNG transparentes tienen alfa real; esquinas negras redondeadas → se rellenan.
- [ ] Cada archivo pesa menos de 500 KB.
- [ ] Un commit por imagen («Imagen: <nombre>»).

## Inventario

**Estado (25/12/2026): las 38 imágenes son propias de RecibosYa, dibujadas (no de Codex).** Codex respondió, pero sin
su herramienta de imágenes, así que con autorización del usuario se dibujaron como ilustraciones vectoriales SVG
(planas, con degradados suaves, sombras y volumen, en la paleta azul de la sección 3, sin texto ni marcas) y se
convirtieron a PNG con resvg, con la medida final de cada sección y transparencia real donde corresponde. Ya no queda
ninguna imagen prestada de otras apps. Un commit por imagen («Imagen: <nombre>»).

| Grupo | Origen | Contenido |
|---|---|---|
| `marca/` (icon, adaptive-icon, splash, favicon, pdf-marca) | Dibujada | Recibo con franja azul, QR abstracto, sello con check y monedas ámbar; arco azul noche |
| `cabeceras/` | Dibujada | Mostrador de bazar con estantes, teléfono con recibo, talonario, caja y monedas; ola azul noche en el pie |
| `decor/card-curve` | Dibujada | Ola azul |
| `ilustraciones/` (6) | Dibujada | Negocio con toldo, PDF compartido, verificación QR con escudo, caja abierta, respaldo en la nube, recibo anulado |
| `vacios/` (11) | Dibujada | Una escena propia por estado vacío, con insignias «+», «?» y check |
| `categorias/` (9) | Dibujada | Rubros sobre disco azul hielo |
| `bienvenida/` (3) | Dibujada | Emite, verifica y cierra |

Cuando Codex vuelva a tener su herramienta de imágenes, se pueden regenerar con los prompts de arriba en las mismas
rutas (sin tocar código).
