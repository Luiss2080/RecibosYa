# Estado del código

## Ya funciona (probado en la versión web)
- Emitir recibos y notas de venta con número correlativo sin saltos, productos frecuentes, cliente o «Consumidor final», descuento y medio de pago: `app/recibo.tsx`.
- Detalle con QR de verificación, PDF con logo, WhatsApp, emitir uno igual, editar y anular con motivo: `app/recibo/[id].tsx`.
- Historial con filtros, búsqueda, agrupado por día y CSV: `app/recibos.tsx`.
- Verificar con la cámara o escribiendo el código: `app/verificar/`.
- Vendedores con PIN y elección de quién cobra: `app/vendedor.tsx`, `app/vendedores.tsx`.
- Cierre del día por vendedor con conteo de billetes, más el historial: `app/cierre.tsx`, `app/cierres.tsx`.
- Resumen del día y del mes, productos, clientes, avisos, preferencias, respaldo, usuarios y datos del negocio.

## Siguiente (ver [PLAN.md](PLAN.md))
- [x] Editar y borrar registros
- [x] Recibo numerado en PDF
- [x] QR de verificación (en el teléfono del negocio; falta la página pública en un servidor)
- [x] Usuarios vendedor
- [x] Cierre diario por vendedor
- [x] Anulación con motivo
- [ ] Probar en un teléfono Android real
- [ ] Reemplazar las imágenes provisionales por las de Codex

## Cómo empezar
```bash
npm install
npm run web   # puerto 8098
```
Cuentas de prueba: [CREDENCIALES.md](CREDENCIALES.md).
