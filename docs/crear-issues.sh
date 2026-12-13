#!/usr/bin/env bash
# Crea los issues del plan de RecibosYa. Ejecutar una sola vez dentro del repo.
set -e
gh issue create --title "[F1-T1] Probar la base en un teléfono" --body "Fase 1: Completar la base. Criterio: Creo y consulto registros en modo avión sin errores. Ver docs/PLANNING.md."
gh issue create --title "[F1-T2] Editar y borrar registros" --body "Fase 1: Completar la base. Criterio: Corrijo o elimino un registro, con confirmación antes de borrar. Ver docs/PLANNING.md."
gh issue create --title "[F2-T1] Recibo numerado en PDF" --body "Fase 2: Núcleo de la propuesta. Criterio: Cada recibo tiene número correlativo sin repetidos. Ver docs/PLANNING.md."
gh issue create --title "[F2-T2] QR de verificación" --body "Fase 2: Núcleo de la propuesta. Criterio: Al escanear el QR se confirma número, monto y estado. Ver docs/PLANNING.md."
gh issue create --title "[F2-T3] Usuarios vendedor" --body "Fase 2: Núcleo de la propuesta. Criterio: Cada recibo queda asociado a quien lo emitió. Ver docs/PLANNING.md."
gh issue create --title "[F3-T1] Cierre diario por vendedor" --body "Fase 3: Diferenciador. Criterio: El cierre suma exactamente los recibos vigentes del día. Ver docs/PLANNING.md."
gh issue create --title "[F3-T2] Anulación con motivo" --body "Fase 3: Diferenciador. Criterio: Un recibo anulado no suma y conserva motivo y fecha. Ver docs/PLANNING.md."
gh issue create --title "[F4-T1] Piloto con 1 a 3 clientes" --body "Fase 4: Piloto y lanzamiento. Criterio: Usan la app dos semanas y anoto qué falta. Ver docs/PLANNING.md."
gh issue create --title "[F4-T2] APK y release v1.0.0" --body "Fase 4: Piloto y lanzamiento. Criterio: El APK instala y funciona en un teléfono limpio. Ver docs/PLANNING.md."
