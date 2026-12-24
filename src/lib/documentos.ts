/** HTML del recibo o la nota de venta en PDF (HU-01) y CSV del historial. Sin dependencias nativas: se prueba en Jest. */
import { fechaCorta } from './fechas';
import { formatearMonto } from './format';
import { calcularTotales, importeItem, numeroRecibo, textoMedio, textoTipo, type Item } from './recibo';

export const escapar = (t: string) => t.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const ESTILO = `
  body { font-family: -apple-system, 'Segoe UI', Roboto, sans-serif; color: #0f172a; margin: 0; padding: 28px; position: relative; }
  .banda { display: flex; align-items: center; gap: 16px; background: linear-gradient(90deg, #1e40af, #3b82f6); color: #fff; border-radius: 18px; padding: 18px 22px; }
  .banda img { width: 64px; height: 64px; object-fit: contain; border-radius: 14px; background: #fff; }
  .banda h1 { margin: 0; font-size: 22px; } .banda p { margin: 4px 0 0; opacity: .92; font-size: 13px; }
  .marca { width: 100%; height: 60px; object-fit: cover; object-position: right; margin-top: 8px; }
  .titulo { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 18px; }
  .titulo h2 { margin: 0; font-size: 20px; } .numero { font-size: 22px; font-weight: 800; color: #1e40af; }
  h3 { font-size: 14px; border-left: 4px solid #3b82f6; padding-left: 8px; margin: 18px 0 8px; }
  .dos { display: flex; gap: 24px; } .dos > div { flex: 1; font-size: 13px; line-height: 1.5; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th { text-align: left; color: #64748b; font-weight: 600; border-bottom: 1px solid #e2e8f0; padding: 6px 4px; }
  td { border-bottom: 1px solid #f1f5f9; padding: 7px 4px; } td.n, th.n { text-align: right; }
  .linea { display: flex; justify-content: space-between; font-size: 13px; padding: 4px 18px; }
  .total { display: flex; justify-content: space-between; background: #dbeafe; border-radius: 999px; padding: 10px 18px; margin-top: 8px; font-weight: 800; font-size: 16px; }
  .verifica { display: flex; gap: 16px; align-items: center; margin-top: 22px; border: 1px dashed #93c5fd; border-radius: 18px; padding: 12px 16px; font-size: 12px; color: #334155; }
  .verifica svg { width: 96px; height: 96px; flex: none; } .codigo { font-family: monospace; font-size: 14px; font-weight: 700; color: #1e40af; }
  .nota { font-size: 12px; color: #334155; white-space: pre-line; }
  .sello { position: absolute; top: 210px; right: 40px; transform: rotate(-14deg); border: 4px solid #dc2626; color: #dc2626; border-radius: 14px; padding: 6px 18px; font-size: 30px; font-weight: 900; opacity: .85; }
  .anulado { margin-top: 12px; background: #fee2e2; color: #991b1b; border-radius: 14px; padding: 10px 14px; font-size: 13px; }
  .pie { margin-top: 26px; color: #64748b; font-size: 11px; text-align: center; }
`;

export type DatosNegocio = { nombre: string; nit: string | null; telefono: string | null; direccion: string | null; logo: string | null; prefijo: string; pie: string | null };

export type DatosPdfRecibo = {
  negocio: DatosNegocio;
  numero: number;
  tipo: string;
  fecha: string;
  hora: string | null;
  cliente: { nombre: string; documento: string | null } | null;
  concepto: string | null;
  items: Item[];
  descuento: number;
  medio: string;
  vendedor: string | null;
  notas: string | null;
  /** Trazo SVG del QR (de matrizQR) y el código para escribir a mano. */
  qr: { d: string; tamano: number; codigo: string; enlace: string };
  anulado: { en: string; motivo: string } | null;
};

function banda(n: DatosNegocio, marca: string | null): string {
  const logo = n.logo ? `<img src="${escapar(n.logo)}" alt="Logo">` : '';
  const datos = [n.nit ? `NIT ${n.nit}` : null, n.telefono, n.direccion].filter(Boolean).map((t) => escapar(t!)).join(' · ');
  return `<div class="banda">${logo}<div><h1>${escapar(n.nombre)}</h1><p>${datos}</p></div></div>${!n.logo && marca ? `<img class="marca" src="${escapar(marca)}" alt="">` : ''}`;
}

/** SVG del QR: un camino con un cuadrado por módulo y margen de 2 módulos. */
export function svgQR(d: string, tamano: number): string {
  const lado = tamano + 4;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 ${lado} ${lado}" shape-rendering="crispEdges"><rect x="-2" y="-2" width="${lado}" height="${lado}" fill="#fff"/><path d="${d}" fill="#0f172a"/></svg>`;
}

export function htmlRecibo(d: DatosPdfRecibo, generado: string, marca: string | null = null): string {
  const t = calcularTotales(d.items, d.descuento);
  const num = numeroRecibo(d.numero, d.negocio.prefijo);
  const filas = d.items
    .map((i) => `<tr><td>${escapar(i.descripcion)}</td><td class="n">${String(i.cantidad).replace('.', ',')}${i.unidad ? ` ${escapar(i.unidad)}` : ''}</td><td class="n">${formatearMonto(i.precio)}</td><td class="n">${formatearMonto(importeItem(i))}</td></tr>`)
    .join('');
  const cuerpo = `
    ${banda(d.negocio, marca)}
    ${d.anulado ? '<div class="sello">ANULADO</div>' : ''}
    <div class="titulo"><h2>${escapar(textoTipo(d.tipo))}</h2><span class="numero">N.º ${num}</span></div>
    <div class="dos"><div><h3>Cliente</h3><strong>${escapar(d.cliente?.nombre ?? 'Consumidor final')}</strong>${d.cliente?.documento ? `<br>NIT/CI ${escapar(d.cliente.documento)}` : ''}</div>
    <div><h3>Datos</h3>Fecha: <strong>${fechaCorta(d.fecha)}${d.hora ? ` ${escapar(d.hora)}` : ''}</strong><br>Pago: ${escapar(textoMedio(d.medio))}${d.vendedor ? `<br>Atendió: ${escapar(d.vendedor)}` : ''}</div></div>
    ${d.concepto ? `<h3>Concepto</h3><p class="nota">${escapar(d.concepto)}</p>` : ''}
    <h3>Detalle</h3>
    <table><tr><th>Descripción</th><th class="n">Cantidad</th><th class="n">Precio</th><th class="n">Importe</th></tr>${filas}</table>
    ${t.descuento > 0 ? `<div class="linea"><span>Subtotal</span><span>${formatearMonto(t.subtotal)}</span></div><div class="linea"><span>Descuento</span><span>-${formatearMonto(t.descuento)}</span></div>` : ''}
    <div class="total"><span>Total</span><span>${formatearMonto(t.total)}</span></div>
    ${d.notas ? `<h3>Notas</h3><p class="nota">${escapar(d.notas)}</p>` : ''}
    ${d.anulado ? `<div class="anulado">Anulado el ${fechaCorta(d.anulado.en)}. Motivo: ${escapar(d.anulado.motivo)}. Este documento no tiene validez.</div>` : ''}
    <div class="verifica">${svgQR(d.qr.d, d.qr.tamano)}<div>Escanea el código para verificar que este documento es auténtico y si está vigente.<br>Código: <span class="codigo">${escapar(d.qr.codigo)}</span></div></div>
    ${d.negocio.pie ? `<p class="pie">${escapar(d.negocio.pie)}</p>` : ''}`;
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>${escapar(`${textoTipo(d.tipo)} ${num}`)}</title><style>${ESTILO}</style></head><body>${cuerpo}<p class="pie">Generado con RecibosYa el ${fechaCorta(generado)}. Documento sin valor fiscal.</p></body></html>`;
}

const celda = (v: string | number) => {
  const t = String(v);
  return /[";\r\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
};

export type FilaCsv = { numero: number; tipo: string; fecha: string; hora: string | null; cliente: string | null; documento: string | null; vendedor: string | null; medio: string; total: number; anulado: number; motivo: string | null };

/** CSV con punto y coma (Excel en español) y decimales con coma. */
export function csvRecibos(filas: FilaCsv[], prefijo = 'R'): string {
  const num = (n: number) => n.toFixed(2).replace('.', ',');
  const lineas = [['Número', 'Tipo', 'Fecha', 'Hora', 'Cliente', 'NIT/CI', 'Vendedor', 'Medio', 'Total', 'Estado', 'Motivo'].join(';')];
  for (const f of filas) {
    lineas.push([numeroRecibo(f.numero, prefijo), textoTipo(f.tipo), fechaCorta(f.fecha), f.hora ?? '', f.cliente ?? 'Consumidor final', f.documento ?? '', f.vendedor ?? '', textoMedio(f.medio), num(f.total), f.anulado ? 'Anulado' : 'Vigente', f.motivo ?? ''].map(celda).join(';'));
  }
  return '\uFEFF' + lineas.join('\r\n');
}
