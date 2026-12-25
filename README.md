<div align="center">
  <img src="docs/assets/logo.svg" width="96" alt="Logo de RecibosYa" />
  <h1>RecibosYa</h1>
  <p><b>Recibos verificables con QR y control diario por vendedor.</b></p>
  <img src="https://img.shields.io/badge/estado-en%20desarrollo-orange?style=for-the-badge" alt="Estado: en desarrollo" />
  <img src="https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo" alt="Expo" />
  <img src="https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react" alt="React_Native" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite" alt="SQLite" />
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

**RecibosYa** es una app móvil para Android e iOS que funciona sin conexión: los datos quedan en el teléfono.

**Para:** Negocios con cobradores o vendedores en calle · **Estado:** en desarrollo (base programada y ejecutada en versión web, sin probar en teléfono)

## 🎬 Vista rápida

<table>
  <tr>
    <td align="center" valign="top" width="33%"><a href="docs/screenshots/inicio.png"><img src="docs/screenshots/inicio.png" width="100%" alt="Inicio de RecibosYa con lo vendido hoy" /></a><br /><sub>Inicio</sub></td>
    <td align="center" valign="top" width="33%"><a href="docs/screenshots/nuevo.png"><img src="docs/screenshots/nuevo.png" width="100%" alt="Formulario para emitir un recibo" /></a><br /><sub>Emitir</sub></td>
    <td align="center" valign="top" width="33%"><a href="docs/screenshots/detalle.png"><img src="docs/screenshots/detalle.png" width="100%" alt="Detalle de un recibo con su QR de verificación" /></a><br /><sub>Detalle con QR</sub></td>
  </tr>
</table>

Capturas de la app ejecutada en su versión web, a tamaño de teléfono y con datos de ejemplo. En Android o iOS puede verse con pequeñas diferencias.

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
| Respaldo | Archivo JSON para guardar y restaurar |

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
npm test
npx tsc --noEmit
```

## 🔒 Seguridad

- Los datos se guardan solo en el dispositivo, en una base SQLite local. No hay servidor, cuentas ni sincronización.
- La app no pide contraseña: quien tenga el teléfono desbloqueado puede ver los registros.
- No hay copia de seguridad: si se borra la app o se pierde el teléfono, se pierden los datos.
- Los problemas de seguridad se informan según la [política de seguridad](SECURITY.md).

## 🚧 Lo que todavía no existe

- La página pública de verificación en internet: hoy se verifica en el teléfono del negocio (requiere servidor).
- Imágenes definitivas: las actuales son provisionales hasta generarlas con Codex.
- Prueba en un teléfono real y APK: hasta ahora se ejecutó en la versión web.

### 🗺️ Roadmap

1. Completar la base (4 días)
2. Núcleo de la propuesta (10 días)
3. Diferenciador (5 días)
4. Piloto y lanzamiento (12 días)

📋 [Propuesta](docs/PROPUESTA.md) · [Especificación base](docs/SPEC.md) · [Plan](docs/PLAN.md) · [Planning](docs/PLANNING.md) · [Roadmap](docs/ROADMAP.md) · [Backlog](docs/BACKLOG.md) · [Estado del código](docs/ESTADO.md)

## 🤝 Contribuir

Leé la [guía de contribución](CONTRIBUTING.md) y el [código de conducta](CODE_OF_CONDUCT.md). Seguridad: [SECURITY.md](SECURITY.md). Ayuda: [SUPPORT.md](SUPPORT.md).

## 📄 Licencia

Licencia MIT. Ver [LICENSE](LICENSE).

<div align="center">
  <sub>Hecho por Luiss2080 · Recibos verificables con QR y control diario por vendedor</sub>
</div>
