// SPDX-License-Identifier: GPL-3.0-or-later
// Contenido del recorrido. Cada frase se comprobó en la página de `fuente`.
export interface Vista { centro: [number, number]; zoom: number; rumbo: number; inclinacion: number }
export interface Parada {
  titulo: string; frase: string; fuente: string
  vista: Vista
  /** Ajustes para pantallas chicas; sin ellos, la cámara sólo se aleja un poco. */
  telefono?: Partial<Vista>
  /** Altura del sol en grados y si es por la tarde: de ahí sale la hora. */
  sol: number; tarde: boolean
}

export const PARADAS: Parada[] = [
  {
    titulo: 'Macroplaza y Faro del Comercio',
    frase: 'El Faro mide 69.8 metros y se construyó para los cien años de la Cámara de Comercio de Monterrey.',
    fuente: 'https://mvsnoticias.com/nuevo-leon/2024/1/26/faro-del-comercio-el-icono-que-ilumina-el-cielo-de-monterrey-624035.html',
    vista: { centro: [-100.3090, 25.6656], zoom: 17.5, rumbo: 126, inclinacion: 76 }, sol: 25, tarde: false,
  },
  {
    titulo: 'Catedral y Barrio Antiguo',
    frase: 'Ángel Zárraga pintó los murales de la Catedral en los años cuarenta.',
    fuente: 'https://publicaciones.ucuenca.edu.ec/ojs/index.php/tsantsa/article/view/1736',
    vista: { centro: [-100.3093, 25.6657], zoom: 18, rumbo: 72, inclinacion: 74 }, sol: 32, tarde: false,
  },
  {
    titulo: 'Paseo Santa Lucía',
    frase: 'El canal se abrió en 2007, casi donde corría el agua de los antiguos manantiales de Santa Lucía.',
    fuente: 'https://portal.amelica.org/ameli/journal/787/7874987003/7874987003.pdf',
    vista: { centro: [-100.3046, 25.6709], zoom: 17.8, rumbo: 74, inclinacion: 73 }, sol: 40, tarde: false,
  },
  {
    titulo: 'Horno 3 y Parque Fundidora',
    frase: 'La Fundidora nació en 1900 y apagó sus altos hornos en 1986; hoy es un parque público.',
    fuente: 'https://www.parquefundidora.org/historia',
    vista: { centro: [-100.2830, 25.6763], zoom: 17.6, rumbo: 152, inclinacion: 79 }, sol: 40, tarde: true,
  },
  {
    titulo: 'Estadio BBVA',
    frase: 'Su techo baja hacia el sur para enmarcar el Cerro de la Silla desde la tribuna norte.',
    fuente: 'https://populous.com/article/how-estadio-bbva-captures-the-spirit-of-monterrey',
    vista: { centro: [-100.24446, 25.6688], zoom: 16.5, rumbo: 160, inclinacion: 78 }, sol: 33, tarde: true,
  },
  {
    titulo: 'Cerro de la Silla',
    frase: 'Este cerro, símbolo de Nuevo León, es Monumento Natural protegido por decreto desde 1991.',
    fuente: 'https://sidof.segob.gob.mx/notas/docFuente/4717328',
    vista: { centro: [-100.2680, 25.6545], zoom: 14.4, rumbo: 122, inclinacion: 78.5 }, telefono: { zoom: 13.6, rumbo: 124 }, sol: 25, tarde: true,
  },
  {
    titulo: 'Valle Oriente y Torre KOI',
    frase: 'La Torre KOI mide 279 metros y rebasa en altura al cerro de la Loma Larga.',
    fuente: 'https://www.milenio.com/politica/supera-altura-torre-koi-cerro-loma-larga',
    vista: { centro: [-100.3220, 25.6422], zoom: 16.2, rumbo: 172, inclinacion: 80 }, sol: 14, tarde: true,
  },
  {
    titulo: 'Sierra Madre y Chipinque',
    frase: 'Esta sierra es parte del Parque Nacional Cumbres de Monterrey, donde vive el oso negro.',
    fuente: 'https://sidof.segob.gob.mx/notas/docFuente/5676308',
    vista: { centro: [-100.3400, 25.6300], zoom: 14.4, rumbo: 206, inclinacion: 80.5 }, sol: 5, tarde: true,
  },
  {
    titulo: 'Puente de la Unidad',
    frase: 'Una torre inclinada 60 grados y 13 juegos de tirantes sostienen el puente sobre el río Santa Catarina.',
    fuente: 'https://www.systra.com/ibt/project/puente-de-la-unidad-monterrey-mexico/',
    vista: { centro: [-100.3802, 25.6678], zoom: 16.9, rumbo: 64, inclinacion: 78 }, sol: 2, tarde: true,
  },
  {
    titulo: 'Cerro del Obispado',
    frase: 'Su palacio, del siglo XVIII, sirvió de fortaleza militar y abrió como museo en 1956.',
    fuente: 'https://revistas.inah.gob.mx/index.php/gacetamuseos/article/view/2359',
    vista: { centro: [-100.3427, 25.6729], zoom: 16.5, rumbo: 118, inclinacion: 78.5 },
    telefono: { centro: [-100.3425, 25.6732], zoom: 16.2, rumbo: 135 },
    sol: -5, tarde: true,
  },
]
