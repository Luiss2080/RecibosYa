<div align="center">
  <img src="docs/assets/logo.svg" width="96" alt="Logo de RecibosYa" />
  <h1>RecibosYa</h1>
  <p><b>Recibos verificables con QR y control diario por vendedor.</b></p>
  <img src="https://img.shields.io/badge/estado-en%20desarrollo-orange?style=for-the-badge" alt="Estado: en desarrollo" />
  <img src="https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo" alt="Expo" />
  <img src="https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react" alt="React_Native" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite" alt="SQLite" />
  <img src="https://img.shields.io/badge/NativeWind-4-38BDF8?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="NativeWind con Tailwind" />
  <img src="https://img.shields.io/badge/tests-65%20pasan-339933?style=for-the-badge&logo=jest&logoColor=white" alt="65 pruebas con Jest, todas en verde" />
  <img src="https://img.shields.io/badge/CI-GitHub%20Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white" alt="CI con GitHub Actions" />
  <img src="https://img.shields.io/badge/Licencia-MIT-green?style=for-the-badge" alt="Licencia-MIT" />
  <img src="https://img.shields.io/github/last-commit/Luiss2080/RecibosYa" alt="Último commit" />
  <img src="https://img.shields.io/badge/PRs-bienvenidos-brightgreen.svg" alt="PRs bienvenidos" />
  <p>
    <a href="#-inicio-rápido">Inicio rápido</a> ·
    <a href="#-características">Características</a> ·
    <a href="#️-arquitectura">Arquitectura</a> ·
    <a href="#-pruebas">Pruebas</a> ·
    <a href="#-lo-que-todavía-no-existe">Limitaciones</a> ·
    <a href="#-contribuir">Contribuir</a>
  </p>
</div>

**RecibosYa** es una app móvil (Expo + React Native, Android e iOS) para negocios con cobradores o vendedores en calle. Funciona **sin conexión**: todo se guarda en una base SQLite en el teléfono. Emite recibos y notas de venta con número correlativo, PDF con logo y QR de verificación que se comparte por WhatsApp, y cuadra la caja al cierre de cada día. Hay dos roles: el **dueño** administra todo y el **vendedor** emite y ve su cierre. **No** es todavía una app publicada: se ejecutó y probó en su versión web y hay un APK de prueba, pero falta probarla en un teléfono real (ver [limitaciones](#-lo-que-todavía-no-existe)).

**Para:** negocios con cobradores o vendedores en calle · **Estado:** en desarrollo

## 🎬 Vista rápida

<p align="center">
  <img src="docs/screenshots/inicio.png" width="85%" alt="Inicio de RecibosYa con el saludo a la dueña, lo vendido hoy en Bs, recibos del día, anulados, acumulado del mes, recibos por cerrar y accesos a Emitir, Verificar y Cierre" />
</p>

<sub>Capturas reales de la app ejecutada en su versión web (`npm run web`, Chromium headless, 390×844 a doble densidad) con los datos de demostración del modo desarrollo. En Android o iOS puede verse con pequeñas diferencias.</sub>

| Emitir un recibo | Detalle con QR y PDF |
|---|---|
| <img src="docs/screenshots/nuevo.png" alt="Formulario para emitir un recibo o nota de venta con cliente, medio de pago y concepto" /> | <img src="docs/screenshots/detalle.png" alt="Detalle de la nota de venta BR-000104 con monto en Bs, cliente, vendedor, medio de pago, ítems y botones para compartir el PDF y WhatsApp" /> |
| **Cierre del día** | **Resumen del día y del mes** |
| <img src="docs/screenshots/cierre.png" alt="Cierre del día por vendedor con lo esperado, el monto entregado y el botón para contar billetes y monedas" /> | <img src="docs/screenshots/resumen.png" alt="Resumen con lo vendido, cantidad de recibos y notas, anulados, diferencia de cierres y gráfico de los últimos 7 días" /> |
| **Clientes y sus compras** | **Verificar con QR o código** |
| <img src="docs/screenshots/clientes.png" alt="Lista de clientes con buscador, filtros, favoritos y el total comprado por cada uno en Bs" /> | <img src="docs/screenshots/verificar.png" alt="Pantalla para verificar un recibo escaneando su QR o escribiendo el código" /> |

**Otras pantallas (390×844)**

| Historial de recibos | Productos frecuentes | Respaldo de datos |
|---|---|---|
| <img src="docs/screenshots/movil-recibos.png" width="260" alt="Historial con 106 documentos, buscador, filtros por día y tipo, total vigente y recibos agrupados por fecha" /> | <img src="docs/screenshots/movil-productos.png" width="260" alt="Lista de 26 productos frecuentes con categorías, unidad, veces usado y precio en Bs" /> | <img src="docs/screenshots/movil-respaldo.png" width="260" alt="Respaldo de datos con los botones para guardar y restaurar un archivo y la lista de lo que incluye" /> |

Flujo principal:

```text
Elegir quién cobra (PIN) → Emitir → Compartir PDF o WhatsApp → Verificar con QR → Cierre del día
```

## ✨ Características

| Característica | Detalle |
|---|---|
| Recibos y notas de venta | Número correlativo sin saltos, con prefijo propio (por ejemplo BR-000012) |
| Productos frecuentes y clientes | Favoritos, categorías, NIT o CI y «Consumidor final» |
| PDF con logo y QR | Se comparte por WhatsApp con plantillas editables |
| Verificación | Con la cámara o escribiendo un código de 12 caracteres |
| Vendedores con PIN | Cada recibo queda a nombre de quien cobró; un vendedor desactivado no emite |
| Cierre del día | Esperado contra entregado, conteo de billetes y lo emitido después del cierre aparte |
| Anulación con motivo | Nunca se borra un recibo: queda anulado, con sello en el PDF, y deja de sumar |
| Resumen | Día y mes, por vendedor, medio de pago y producto |
| Historial | Búsqueda, filtros, agrupado por día y exportación a CSV |
| Clientes y productos | Altas, favoritos y total comprado por cliente; productos frecuentes por categoría |
| Roles y usuarios | Dueño y vendedor con permisos distintos; registro de un negocio nuevo y cuentas de vendedor |
| Avisos, mensajes y ayuda | Avisos del día, plantillas de WhatsApp editables, preguntas frecuentes, reclamos y sugerencias |
| Preferencias | Tema claro, oscuro o del sistema, tamaño de texto y menos animaciones |
| Respaldo | Archivo JSON para guardar y restaurar (no incluye usuarios ni contraseñas) |

### Reglas que aplica la app

- RP-01: dos recibos nunca comparten número, aunque se anule uno.
- RP-02: un código inexistente no muestra datos de nadie.
- RP-03: un vendedor desactivado no puede emitir.
- RP-04: un recibo emitido después del cierre se marca aparte.
- RP-05: no se puede anular sin motivo ni anular dos veces.
- Los datos se guardan solo en el teléfono. Cuentas de prueba en [CREDENCIALES](docs/CREDENCIALES.md).

## 🏗️ Arquitectura

```mermaid
flowchart LR
    P["Pantallas<br/>app/ (Expo Router)"] --> C["Componentes y reglas<br/>src/components y src/lib"]
    C --> D["Consultas<br/>src/db"]
    D --> S[("SQLite<br/>en el dispositivo")]
```

| Capa | Tecnología |
|---|---|
| App | React Native + Expo (TypeScript) |
| Navegación | Expo Router |
| Datos | SQLite local (expo-sqlite) |
| Pruebas | Jest |

<details>
<summary>Estructura de carpetas</summary>

```text
RecibosYa/
├── app/        # Pantallas y rutas
├── src/        # Base de datos, componentes y lógica
├── docs/       # Propuesta, planes y estado
└── .github/    # CI y plantillas
```

</details>

## 🚀 Inicio rápido

| Requisito | Versión |
|---|---|
| Node.js | 20 o superior |
| Teléfono o emulador | Expo Go, o un emulador de Android o iOS |
| Versión web (opcional) | `npm run web` (puerto 8098) |

1. Clona el repositorio e instala las dependencias.
   ```bash
   git clone https://github.com/Luiss2080/RecibosYa.git
   cd RecibosYa
   npm install
   ```
2. Levanta la app.
   ```bash
   npx expo start
   ```
3. Escanea el código QR con Expo Go, o abre un emulador desde la misma terminal.

## 🧪 Pruebas

```bash
npm test            # Jest (jest-expo)
npm run typecheck   # tsc --noEmit
npm run lint        # expo lint
```

Última ejecución: **65 pruebas en 17 suites, todas pasan**; `tsc --noEmit` y `expo lint` sin errores.

## 🔒 Seguridad

- Los datos se guardan solo en el dispositivo, en una base SQLite local. No hay servidor, cuentas ni sincronización.
- La app no pide contraseña: quien tenga el teléfono desbloqueado puede ver los registros.
- La copia de seguridad es manual: guarda un archivo desde «Respaldo de datos». Si no lo haces y se borra la app o se pierde el teléfono, se pierden los datos.
- Los problemas de seguridad se informan según la [política de seguridad](SECURITY.md).

## 🚧 Lo que todavía no existe

- La página pública de verificación en internet: hoy se verifica en el teléfono del negocio (requiere servidor).
- Imágenes definitivas: las actuales son provisionales (ver [inventario](docs/IMAGENES-CODEX.md)).
- Prueba en un teléfono real: hasta ahora se ejecutó en la versión web; el APK de prueba (`npm run build:apk`, requiere EAS) no se ha comprobado en un dispositivo.

### 🗺️ Roadmap

1. Completar la base (4 días)
2. Núcleo de la propuesta (10 días)
3. Diferenciador (5 días)
4. Piloto y lanzamiento (12 días)

📋 [Propuesta](docs/PROPUESTA.md) · [Especificación base](docs/SPEC.md) · [Plan](docs/PLAN.md) · [Planning](docs/PLANNING.md) · [Roadmap](docs/ROADMAP.md) · [Backlog](docs/BACKLOG.md) · [Estado del código](docs/ESTADO.md)

## 🤝 Contribuir

Lee la [guía de contribución](CONTRIBUTING.md) y el [código de conducta](CODE_OF_CONDUCT.md). Seguridad: [SECURITY.md](SECURITY.md). Ayuda: [SUPPORT.md](SUPPORT.md).

## 📄 Licencia

Licencia MIT. Ver [LICENSE](LICENSE).

<div align="center">
  <sub>Hecho por Luiss2080 · Recibos verificables con QR y control diario por vendedor</sub>
</div>
