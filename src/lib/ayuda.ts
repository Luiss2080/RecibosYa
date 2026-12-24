/** Preguntas frecuentes de la ayuda, agrupadas por tema. */
export type Pregunta = { pregunta: string; respuesta: string };
export type TemaAyuda = { clave: string; titulo: string; icono: 'receipt' | 'qr-code' | 'people' | 'lock-closed' | 'cloud-download' | 'close-circle'; preguntas: Pregunta[] };

export const AYUDA: TemaAyuda[] = [
  {
    clave: 'emitir',
    titulo: 'Emitir recibos',
    icono: 'receipt',
    preguntas: [
      { pregunta: '¿Cómo emito un recibo?', respuesta: 'Toca «Emitir» en la barra de abajo, elige recibo o nota de venta, el cliente (o «Consumidor final») y agrega los productos frecuentes con un toque o escribe cada ítem a mano. El total se calcula solo y el recibo recibe el número siguiente.' },
      { pregunta: '¿Puede repetirse un número?', respuesta: 'No. Dos recibos nunca comparten número, aunque se anule uno. Los recibos no se borran: se anulan con motivo, así la numeración queda correlativa y sin huecos.' },
      { pregunta: '¿Cómo mando el PDF por WhatsApp?', respuesta: 'En el detalle del recibo toca «Compartir PDF» para mandar el archivo con tu logo y el QR, o «WhatsApp» para abrir el chat del cliente con el mensaje listo.' },
      { pregunta: '¿Si cambio el precio de un producto se cambian mis recibos?', respuesta: 'No. Cada ítem guarda su propia copia del nombre y el precio: los recibos emitidos no cambian.' },
      { pregunta: '¿Puedo corregir un recibo?', respuesta: 'Sí, el dueño puede editarlo mientras esté vigente y el día de su vendedor no se haya cerrado. Después del cierre hay que anularlo y emitir uno nuevo.' },
    ],
  },
  {
    clave: 'verificar',
    titulo: 'Verificación con QR',
    icono: 'qr-code',
    preguntas: [
      { pregunta: '¿Para qué sirve el QR del recibo?', respuesta: 'Para que quien pagó confirme que el recibo es auténtico: al escanearlo ve el número, el monto, la fecha y si está vigente o anulado.' },
      { pregunta: '¿Qué pasa si el código no existe?', respuesta: 'La página dice que el código no corresponde a ningún recibo y no muestra datos de nadie. Un token inexistente no muestra datos de nadie.' },
      { pregunta: '¿Funciona sin internet?', respuesta: 'Sí, dentro de este teléfono: en «Verificar» puedes escanear el QR o escribir el código. La verificación desde el teléfono del cliente necesita publicar un servidor, que todavía no está activo.' },
    ],
  },
  {
    clave: 'vendedores',
    titulo: 'Vendedores y PIN',
    icono: 'people',
    preguntas: [
      { pregunta: '¿Cómo sé quién cobró cada recibo?', respuesta: 'Cada recibo queda a nombre del vendedor activo del teléfono. Para cambiarlo toca el chip del vendedor en el Inicio y escribe su PIN de 4 números.' },
      { pregunta: '¿Qué pasa si desactivo a un vendedor?', respuesta: 'Sus recibos siguen ahí, pero ya no puede emitir: un vendedor desactivado no puede emitir. Si era el activo del teléfono, hay que elegir otro.' },
      { pregunta: 'Olvidé el PIN', respuesta: 'El dueño puede ponerle un PIN nuevo desde «Vendedores».' },
    ],
  },
  {
    clave: 'cierre',
    titulo: 'Cierre del día',
    icono: 'lock-closed',
    preguntas: [
      { pregunta: '¿Cómo cuadro la plata del día?', respuesta: 'Abre «Cierre», elige vendedor y fecha: ves la suma de los recibos vigentes. Escribe lo que entregó (o cuenta billetes y monedas) y la app te muestra si sobra o falta.' },
      { pregunta: '¿Y si emito un recibo después del cierre?', respuesta: 'Se guarda igual, pero se marca aparte como «Después del cierre» y no cambia el cierre ya guardado.' },
    ],
  },
  {
    clave: 'anular',
    titulo: 'Anular',
    icono: 'close-circle',
    preguntas: [
      { pregunta: '¿Cómo anulo un recibo?', respuesta: 'En el detalle toca «Anular», escribe el motivo y confirma. Queda anulado, deja de sumar en el día y en el cierre, y el rastro queda guardado con la fecha y quién lo anuló.' },
      { pregunta: '¿Puedo anularlo dos veces o sin motivo?', respuesta: 'No. No se puede anular sin motivo ni anular dos veces.' },
    ],
  },
  {
    clave: 'datos',
    titulo: 'Tus datos',
    icono: 'cloud-download',
    preguntas: [
      { pregunta: '¿Necesito internet?', respuesta: 'No. Todo se guarda en este teléfono. Solo necesitas internet para mandar mensajes por WhatsApp o compartir archivos.' },
      { pregunta: '¿Cómo no pierdo mis recibos si cambio de teléfono?', respuesta: 'En Cuenta, «Respaldo de datos», guarda un archivo cada semana y mándalo a tu correo o a la nube. En el teléfono nuevo lo restauras desde la misma pantalla.' },
    ],
  },
];

/** Busca en preguntas y respuestas sin importar tildes ni mayúsculas. */
export function buscarAyuda(texto: string, temas: TemaAyuda[] = AYUDA): TemaAyuda[] {
  const limpio = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const q = limpio(texto.trim());
  if (!q) return temas;
  return temas.map((t) => ({ ...t, preguntas: t.preguntas.filter((p) => limpio(p.pregunta + ' ' + p.respuesta).includes(q)) })).filter((t) => t.preguntas.length);
}
