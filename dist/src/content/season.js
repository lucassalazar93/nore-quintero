// Temporadas: lo que cambia en la colección y en los mensajes mientras dura una fecha especial.
//
// CUÁNDO se activa no está aquí: lo dice <meta name="nore-season"> en index.html (nombre, desde, hasta), porque el
// guion inicial lo necesita antes de pintar la página. Fuera de esas fechas el sitio vuelve solo a su versión de siempre.
// Los textos de la portada, la cinta superior y el cierre están en index.html con la clase `is-navidad`.
//
// Campos:
//   filter    nombre del botón de la guía en los filtros. Mientras dure la temporada es la vista inicial de la colección.
//   status    línea bajo los filtros; {n} se cambia por el número de productos de la guía.
//   groups    la guía por ocasión, en este orden: cada grupo sale con su número, su título y sus productos (ids de
//             products.js). Cada producto va en un solo grupo. Lo que no esté aquí sigue en «Todos» y en su sección.
//             Grupos de 6 o 12 productos llenan filas completas en el teléfono (2 columnas) y en la PC (3).
//             `cover` es el producto cuya foto va dentro de la esfera del grupo (índice de la guía); debe estar en el grupo.
//   kicker    la línea pequeña sobre el índice de la guía (esferas).
//   greeting  el saludo con que abre la asesoría por WhatsApp durante la temporada.
//
// Regla de la casa: la guía son sugerencias de Nore, no «los más vendidos». Nada de fechas límite ni cupos inventados:
// la disponibilidad de cada fecha la confirma Nore al cotizar.
export const seasons = {
  navidad: {
    filter: 'Navidad',
    status: 'Guía de Navidad · {n} ideas para regalar y compartir',
    kicker: 'GUÍA DE NAVIDAD 2026',
    groups: [
      {title: 'Para regalar', cover: 'caja-brunch', items: ['caja-brunch', 'caja-tradicion', 'alfajores', 'brownie', 'celebra-la-vida', 'caja-deluxe']},
      {title: 'Para la mesa de Navidad', cover: 'tortas-1', items: ['vasca', 'tortas-2', 'tortas-1', 'cheesecake', 'pave-klim', 'chocoflan', 'tres-leches', 'tortas-3', 'almohabana', 'panacotas', 'lasana', 'costillas-bbq']},
      {title: 'Para novenas y reuniones', cover: 'amasijos', items: ['amasijos', 'cookies-levain', 'arepa-rellena', 'sandwich-cubano', 'snack-express', 'caja-snack']},
    ],
    greeting: 'Hola, Nore. Estoy buscando algo especial para esta Navidad. ¿Me ayudas a elegir?',
    // Encargos de temporada: preparaciones que no están en la hoja de precios y se reservan por WhatsApp.
    // Cada uno es un modal con su mensaje ya escrito. Aparecen de dos maneras:
    //   - Solos, cuando la persona llega al grupo de la guía indicado en `trigger` ('guia-1', 'guia-2'…) y se queda
    //     un momento. Reglas en domain/promos.js: nunca al entrar, máximo 2 por visita, separados y uno por encargo.
    //   - Siempre, desde el grupo «Encargos de Navidad» al final de la guía y su esfera.
    // Campos: id · trigger · kicker · title (*cursiva*) · text · points (lista corta) · image (en assets/navidad/, con su
    // copia de 560 px en assets/navidad/sm/) · cta · message (lo que llega a WhatsApp). Con `options`, la persona elige
    // una o varias y `message` lleva {items}, que se cambia por las `label` elegidas.
    // `card` es la tarjeta del grupo de encargos: title, text, image (de sm/) y focus opcional.
    // `product` (opcional): id del catálogo cuando el encargo ya está en la hoja; el modal enlaza a su ficha.
    // Ni el modal ni la tarjeta muestran precio: dicen «Precio al cotizar» y lo confirma Nore.
    // Nada de cupos ni fechas límite inventadas.
    specials: 'Encargos de Navidad',
    promos: [
      {
        id: 'cena', trigger: 'guia-2',
        kicker: 'HAZ TU PEDIDO CON ANTICIPACIÓN',
        title: 'Para la cena de *Navidad.*',
        text: 'Dos preparaciones de horno para compartir en familia. Elige una o las dos y Nore te confirma tamaños, precio y fecha de entrega.',
        image: 'rollo-carne.webp',
        options: [
          {name: 'Rollo de carne especial navideño', text: 'Relleno de huevo y verduras, listo para tajar en la mesa.', image: 'rollo-carne.webp', label: 'el Rollo de Carne Especial Navideño'},
          {name: 'Cañón de cerdo al horno', text: 'Pieza entera marinada con especias naturales, horneada lentamente y con salsa de ciruelas.', image: 'canon-cerdo.webp', label: 'el Cañón de Cerdo al Horno'},
        ],
        cta: 'Reservar por WhatsApp',
        message: 'Hola, Nore. Quiero reservar para la cena de Navidad {items}. ¿Me cuentas tamaños, precio y fechas de entrega?',
        card: {title: 'Cena de Navidad', text: 'Rollo de carne especial y cañón de cerdo al horno, por encargo.', image: 'rollo-carne.webp'},
      },
      {
        id: 'caja', trigger: 'guia-1',
        kicker: 'EDICIÓN DE NAVIDAD',
        title: 'Caja *navideña.*',
        text: 'Una caja kraft con moño rojo y tarjeta de la casa, lista para regalar.',
        points: ['Brownies con brillo dorado y con nueces', 'Galleta con mermelada y alfajor en forma de árbol', 'Galletas con chips de chocolate'],
        image: 'caja-navidena.webp',
        cta: 'Reservar mi caja',
        message: 'Hola, Nore. Me encantó la Caja Navideña (brownies, galletas y alfajor de árbol). Quiero reservar para regalar. ¿Me cuentas precio y fechas de entrega?',
        card: {title: 'Caja navideña', text: 'Brownies, galletas y alfajor de árbol en caja con moño.', image: 'caja-navidena.webp'},
      },
      {
        id: 'pannacotta', trigger: 'guia-3', product: 'panacotas',
        kicker: 'PARA NOVENAS Y REUNIONES',
        title: 'Panna cotta *italiana.*',
        text: 'En presentación individual, lista para servir: una por invitado, sin cortar ni repartir.',
        points: ['Postre italiano frío, de textura sedosa', 'Salsa de fruta natural a elegir: frutos rojos, frutos amarillos o duraznos', 'Dinos cuántos invitados y te recomendamos la cantidad'],
        image: 'panna-cotta-individual.webp',
        cta: 'Pedir para mi novena',
        message: 'Hola, Nore. Quiero panna cottas italianas en presentación individual para una novena o reunión de Navidad. ¿Me ayudas con la cantidad para mis invitados y con cuánta anticipación debo pedir?',
        card: {title: 'Panna cotta individual', text: 'Postre italiano en presentación individual, ideal para novenas.', image: 'panna-cotta-individual.webp', focus: '50% 35%'},
      },
    ],
  },
};
