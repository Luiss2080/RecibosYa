import type { Config } from './lib/modelo';

// Formularios y consultas propios de esta app.
export const config: Config = {
  uno: "recibo",
  resumen: {"etiqueta":"Total del recibo","dinero":true,"sql":"SELECT COALESCE(SUM(cantidad*precio),0) AS v FROM items_recibo WHERE recibo_id = ?"},
  campos: [{"etiqueta":"Cliente","tipo":"texto"},{"etiqueta":"Concepto","tipo":"texto?"}],
  insertar: [{"sql":"INSERT INTO clientes (nombre) VALUES (?)","args":[0]},{"sql":"INSERT INTO recibos (numero, cliente_id, fecha, concepto) VALUES ((SELECT COALESCE(MAX(numero),0)+1 FROM recibos), ?, ?, ?)","args":["prev","hoy",1]}],
  listar: "SELECT r.id, 'N.º ' || r.numero || ' · ' || COALESCE(c.nombre,'') AS titulo, r.fecha AS detalle FROM recibos r LEFT JOIN clientes c ON c.id = r.cliente_id ORDER BY r.numero DESC",
  secciones: [{"titulo":"Ítems","campos":[{"etiqueta":"Descripción","tipo":"texto"},{"etiqueta":"Cantidad","tipo":"positivo"},{"etiqueta":"Precio unitario (Bs)","tipo":"positivo"}],"insertar":{"sql":"INSERT INTO items_recibo (recibo_id, descripcion, cantidad, precio) VALUES (?, ?, ?, ?)","args":["id",0,1,2]},"listar":"SELECT id, descripcion AS titulo, cantidad || ' x Bs ' || precio AS detalle FROM items_recibo WHERE recibo_id = ? ORDER BY id"}],
};
