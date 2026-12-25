/**
 * Inventario central de imágenes. Las pantallas piden las imágenes por nombre desde aquí,
 * así un cambio de archivo se hace en un solo lugar. Organización en assets/images/:
 * marca/ (ícono, splash, PDF), cabeceras/, decor/, ilustraciones/, bienvenida/, vacios/ y categorias/ (rubros).
 */
import type { ImageSourcePropType } from 'react-native';

import type { Categoria } from './categorias';

export const imagenes = {
  logo: require('../../assets/images/marca/icon.png'),
  marcaPdf: require('../../assets/images/marca/pdf-marca.png'),
  cabeceraLogin: require('../../assets/images/cabeceras/cabecera-login.png'),
  pieLogin: require('../../assets/images/cabeceras/pie-login.png'),
  cabeceraInicio: require('../../assets/images/cabeceras/cabecera-inicio.png'),
  curva: require('../../assets/images/decor/card-curve.png'),
  vacios: {
    recibos: require('../../assets/images/vacios/vacio-recibos.png'),
    clientes: require('../../assets/images/vacios/vacio-clientes.png'),
    productos: require('../../assets/images/vacios/vacio-productos.png'),
    busqueda: require('../../assets/images/vacios/vacio-busqueda.png'),
    vendedores: require('../../assets/images/vacios/vacio-vendedores.png'),
    cierres: require('../../assets/images/vacios/vacio-cierres.png'),
    reporte: require('../../assets/images/vacios/vacio-reporte.png'),
    avisos: require('../../assets/images/vacios/vacio-avisos.png'),
    favoritos: require('../../assets/images/vacios/vacio-favoritos.png'),
    ayuda: require('../../assets/images/vacios/vacio-ayuda.png'),
    verificacion: require('../../assets/images/vacios/vacio-verificacion.png'),
  },
  bienvenida: {
    emite: require('../../assets/images/bienvenida/bienvenida-emite.png'),
    verifica: require('../../assets/images/bienvenida/bienvenida-verifica.png'),
    cierra: require('../../assets/images/bienvenida/bienvenida-cierra.png'),
  },
  ilustraciones: {
    bienvenida: require('../../assets/images/ilustraciones/bienvenida-negocio.png'),
    pdf: require('../../assets/images/ilustraciones/pdf-recibo.png'),
    verificacion: require('../../assets/images/ilustraciones/verificacion-qr.png'),
    cierre: require('../../assets/images/ilustraciones/cierre-caja.png'),
    respaldo: require('../../assets/images/ilustraciones/respaldo.png'),
    anulado: require('../../assets/images/ilustraciones/recibo-anulado.png'),
  },
} as const;

/** Rubros de productos: una ilustración por rubro. */
const CATEGORIAS: Record<Categoria, ImageSourcePropType> = {
  abarrotes: require('../../assets/images/categorias/abarrotes.png'),
  bebidas: require('../../assets/images/categorias/bebidas.png'),
  comida: require('../../assets/images/categorias/comida.png'),
  libreria: require('../../assets/images/categorias/libreria.png'),
  ferreteria: require('../../assets/images/categorias/ferreteria.png'),
  ropa: require('../../assets/images/categorias/ropa.png'),
  belleza: require('../../assets/images/categorias/belleza.png'),
  servicios: require('../../assets/images/categorias/servicios.png'),
  otros: require('../../assets/images/categorias/otros.png'),
};

export const imagenCategoria = (categoria: string): ImageSourcePropType => CATEGORIAS[categoria as Categoria] ?? CATEGORIAS.otros;

/** Proporciones (ancho ÷ alto) de las cabeceras. */
export const proporciones = { cabeceraLogin: 1536 / 977, cabeceraInicio: 1536 / 685, pieLogin: 1536 / 466 } as const;
