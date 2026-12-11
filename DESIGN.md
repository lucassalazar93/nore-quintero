# Diseño de Nore Quintero

Boutique de repostería y regalos en Medellín. Cálida, editorial, hecha a mano. Este documento fija lo que **no cambia** y las reglas de movimiento, para que cualquier mejora futura (humana o de un agente) conserve la identidad.

## Identidad (no cambia sin aprobación)

| Elemento | Valor |
| --- | --- |
| Vino | `--wine #650d28` (acciones, cinta superior, cierre) |
| Crema | `--cream #fff9ef` (fondo) |
| Oro | `--gold #97702d` (detalles, etiquetas pequeñas) |
| Oscuro / apagado / línea | `--dark #361b22` · `--muted #766568` · `--line #dacbbc` |
| Titulares | Cormorant Garamond 400–500, con la palabra clave en cursiva color vino |
| Texto e interfaz | DM Sans |
| Forma | Arcos: marcos de foto con esquinas superiores muy redondas, botones en píldora, modales de 28–32 px |
| Voz | Cercana, en español, sin lenguaje técnico. «Mi selección», «cotizar», «Del alma al paladar» |

Orden de hojas de estilo, sin reordenar: `base`, `boutique`, `responsive`, `pricing`, `funnel`, `shop`, `motion`, `modal`, `splash`, `season`.

## Temporadas (modo Navidad)

El sitio se viste de temporada solo entre dos fechas y vuelve solo a su versión de siempre. Es una capa encima: mismas fuentes, arcos, píldoras y voz. El sistema completo (referencias, paleta, piezas, reglas y verificación) está en la skill del proyecto `.claude/skills/nore-navidad-lujo/SKILL.md`; aquí, lo esencial.

- **Idea**: una guía de regalos editorial, como el catálogo impreso de una casa de lujo. Terciopelo vino y verde, cinta satinada con moño, esferas colgantes con la foto del producto, índice numerado y copos tono sobre tono casi invisibles.
- **Cuándo**: `<meta name="nore-season" content="navidad 2026-12-01 2026-12-31">` en `index.html`. Un guion en el `<head>` compara con la fecha del visitante, pone `data-season="navidad"` en `<html>` y el verde en la barra del navegador. `?temporada=navidad` o `?temporada=off` lo fuerzan para probar.
- **Textos**: pares `.not-navidad` / `.is-navidad` en `index.html` (cinta superior, entrada, portada, empresas, cierre, asesoría). El moño es un solo símbolo SVG (`#nore-bow`) al inicio del `<body>`.
- **Portada**: el bloque de texto es un panel de terciopelo vino con filete dorado, cinta y moño arriba y el alumbrado (nueve luces cálidas) alrededor del texto. En PC la foto sigue en su arco al lado, con el sello «Feliz Navidad»; en el teléfono la portada es solo el panel para que la guía llegue en la primera pantalla.
- **Colección**: el filtro «✦ Navidad» va primero y es la vista inicial. Arriba, «Elige la ocasión» con tres esferas colgantes (índice): cada una baja a su grupo numerado (01 Para regalar · 02 Para la mesa de Navidad · 03 Para novenas y reuniones). En la guía, la foto de cada tarjeta descansa en un marco de terciopelo verde y vino alternos con filete dorado. Grupos de 6 y 12 para llenar filas en 2 y 3 columnas. Contenido en `content/season.js`.
- **Empresas** en terciopelo verde y **cierre** en vino con cinta y moño. La **entrada** sube un telón de terciopelo.
- **Encargos de Navidad** (modales que invitan a reservar): cena (rollo de carne y cañón de cerdo, se elige uno o los dos), caja navideña y panna cotta italiana en presentación individual (está en el catálogo: el modal enlaza a su ficha). Ningún encargo muestra precio, ni en el modal ni en su tarjeta: «Precio al cotizar». Aparecen solos al quedarse en su grupo de la guía, con reglas que evitan estorbar (nunca al entrar, máximo 2 por visita, separados, ninguno tras escribir por WhatsApp), y siempre desde el grupo «04 Encargos de Navidad» y su esfera. El botón abre WhatsApp con el mensaje del encargo, tras la misma autorización de datos. Es la única excepción a «sin avisos que aparezcan solos» y vale solo en temporada.
- **Paleta**: vino de la casa, verde `#0f3d3a`, champaña `#f5dabf` y oro claro `#e2bf78` sobre oscuro. La crema sigue dominando; entre dos superficies oscuras siempre hay crema.
- **Movimiento**: el alumbrado titila (`opacity`, `scale`) solo con la portada a la vista; las esferas se mecen una vez, amortiguadas, al aparecer y al pasar el ratón. Nada más en bucle. Con movimiento reducido, todo quieto.
- **Honestidad**: sin fechas límite, cupos, contadores ni «más vendido». «Pide con tiempo: Nore te confirma la fecha» es la única nota de tiempo.

## Movimiento

Una idea rectora: **el sitio se despliega como un regalo**. Una portada ensayada una vez, y después el movimiento solo explica de dónde viene cada cosa o confirma una acción.

### Curvas y tiempos (en `motion.css`)

| Token | Valor | Uso |
| --- | --- | --- |
| `--ease-out` | `cubic-bezier(.23,1,.32,1)` | Entradas y salidas de interfaz |
| `--ease-in-out` | `cubic-bezier(.77,0,.175,1)` | Movimiento dentro de la pantalla (lente de filtros) |
| `--ease-drawer` | `cubic-bezier(.32,.72,0,1)` | Hojas inferiores, panel de selección y foto que viaja al detalle |
| `--ease-hero` | `cubic-bezier(.16,1,.3,1)` | Portada y revelados por scroll |

| Elemento | Duración |
| --- | --- |
| Pulsar un botón (`:active`) | 100–160 ms |
| Modal centrado: entrar / salir | 260–360 ms / 180 ms |
| Hoja inferior y panel lateral: entrar / salir | 500 ms / 300 ms |
| Lente de filtros | 420 ms |
| Foto tarjeta → detalle / vuelta | 480 ms / 380 ms |
| Miniatura a «Mi selección» | 680 ms |
| Pantalla de entrada: sello / salida | 1,5 s / 0,9 s |
| Portada (una vez) y revelados por scroll | 0,9–1,4 s |

### Reglas

1. Solo `transform`, `opacity`, `clip-path` y `filter` acotado. Propiedades individuales (`translate`, `scale`, `rotate`) para no pisar los `transform` de hover.
2. Nada de `ease-in`, `scale(0)` ni `transition: all`. Entradas desde `scale(.95–.97)` con opacidad.
3. El contenido es visible por defecto. Las clases `js`, `motion-ready`, `motion-failed` y `hero-go` las gestionan `index.html` y `motion.js`; si el script falla, a los 3,5 s todo se muestra.
4. Hover solo con `(hover: hover) and (pointer: fine)`. En táctil, la respuesta está en `:active`.
5. `prefers-reduced-motion`: sin vuelos, resortes ni transiciones de vista; el contenido aparece con un fundido. Los modales solo se funden.
6. Los revelados por scroll ocurren una vez y, al terminar, el elemento recupera sus propias transiciones.
7. Lo que se ve a diario no se anima: filtrar, abrir y cerrar con teclado, cambiar cantidades solo dan feedback mínimo.

### Piezas

- **Pantalla de entrada** (`splash.css` y guion en `index.html`): sobre un telón crema, un aro dorado se dibuja alrededor del sello, el sello se enfoca, lo cruza un destello y saltan tres chispas. Al salir, el sello vuela hasta el logo del encabezado y el telón sube con un borde en arco; la portada entra en ese momento. Dura 1,5 s (hasta 3,2 s si la página aún carga), se salta con un toque, no se repite al volver con Atrás y no existe con movimiento reducido ni sin JavaScript. Si el guion fallara, se retira sola a los 4,5 s.
- **Portada**: titular por líneas desde una máscara, foto que se abre como un arco, sello que se estampa. Con ratón, la foto «mira» al cursor y el sello flota.
- **«Todos» por secciones**: cada sección lleva su título (`group-title`) a todo lo ancho y sus tarjetas van en un `div.group` con `display: contents`, así siguen en la misma rejilla y conservan las formas por columna. Sin escalonado de columnas: la rejilla queda alineada, como al filtrar.
- **Filtros**: una lente recortada desliza el color de un botón al siguiente; las tarjetas se reordenan con *View Transitions*.
- **Producto**: la foto de la tarjeta viaja al detalle y vuelve (con `Escape` también). Abrir otro producto desde el detalle cambia el contenido en el sitio.
- **Producto insignia** (`highlight` en el catálogo; hoy, Caja Deluxe): el único elemento con animación continua. Marco dorado con una luz que lo recorre (7 s por vuelta), un destello que cruza la foto cada 6,5 s y tres chispas; en el detalle, destello y chispas. Solo `rotate`, `translate`, `scale` y `opacity`; en la colección se pausa fuera de pantalla (clase `lit`). Con movimiento reducido queda el marco quieto. Es una excepción deliberada a la regla 7 y vale porque es uno solo: `npm run check` falla si hay más de un producto con `highlight`.
- **Selección**: la miniatura vuela al botón «Mi selección», el botón muestra una marca, la barra inferior confirma con el nombre del producto y el total se acomoda con resorte. Al quitar un producto, su fila sale y las demás se deslizan a su lugar.
- **Compartir un producto**: en el detalle, «Compartir» junto a «Guardar». En el teléfono abre el menú del sistema (WhatsApp, Instagram…); en el computador copia el enlace y el botón dice «Enlace copiado». El enlace (`#producto/<id>`) abre ese detalle a quien lo recibe, con la colección detrás; al cerrarlo, la dirección se limpia. Bajo 400 px el botón queda solo con su icono.
- **Visor de fotos** (`presentation/viewer.js`, `#photo-dialog`): en el detalle la foto va recortada; el botón «Ampliar» o un toque sobre la foto la abre completa a pantalla entera sobre fondo oscuro. Pellizco o doble toque para acercar (hasta 4×), arrastrar para recorrerla, deslizar a los lados para cambiar de foto y hacia abajo para cerrar; con ratón, clic o rueda. La pista de uso sale una vez por visita. Se abre encima del detalle, que sigue ahí al cerrar.
- **Fotos**: las que aún no han llegado esperan invisibles y se funden al cargar; el detalle muestra la miniatura mientras llega la foto grande.
- **Hilo de lectura y sección activa en el menú**: constantes y discretos.
- **Móvil**: hojas inferiores que suben desde abajo y se arrastran para cerrar; revelados breves y sin desenfoque.

## Modales (`modal.css`)

Los seis diálogos comparten una estructura: `dialog.modal > .modal-bar` (fija, con el botón de cerrar) `+ .modal-body` (lo único que se desplaza) `+ .modal-foot` (fija, opcional, para la acción principal). Nada pasa por debajo del botón de cerrar: al desplazar, la barra se vuelve opaca.

| Presentación | Dónde | Detalle |
| --- | --- | --- |
| Hoja inferior | ≤ 760 px, todos | Sube desde abajo, la barra es el agarre (arrastrar para cerrar), sin desenfoque de fondo para mantener 60 fps |
| Tarjeta centrada | ≥ 761 px | Personalizar, asesoría, textos legales y preferencias |
| Detalle en dos columnas | ≥ 960 px o pantalla apaisada | Foto fija en su arco a la izquierda; a la derecha se elige y se desplaza |
| Panel lateral | ≥ 761 px, «Mi selección» | Entra desde la derecha a todo el alto; título arriba, total y «Preparar mi cotización» siempre abajo |

Reglas: el foco entra al diálogo (no al botón de cerrar) y vuelve a quien lo abrió; `Escape` y un toque en el fondo cierran; de un modal a otro el fondo no parpadea; **no hay avisos flotantes**: la barra de selección confirma lo agregado y una región oculta lo anuncia a lectores de pantalla.

## Experiencia y embudo (móvil primero)

La mayor parte de las visitas llega desde el teléfono, así que el flujo se diseña para una mano y una decisión a la vez:

1. **Portada corta**: titular, una frase y un botón. El primer producto asoma en la primera pantalla (antes: a las 8 pantallas).
2. **Colección**: sin título ni avisos encima; filtros fijos bajo el encabezado y rejilla de 2 columnas (3 en tabletas) con miniaturas livianas. Cada tarjeta dice solo nombre, «Desde $» y un botón; toda la tarjeta abre el detalle.
3. **Hoja inferior** (móvil) o detalle en dos columnas (PC): foto, precio «Desde», «¿Para cuántas personas?», cada tamaño con su precio y botón «Agregar», precio por porción, «Va muy bien con…» y «Pregúntale a Nore». Se cierra arrastrando hacia abajo.
4. **Barra de selección**: aparece al agregar, confirma lo agregado y lleva al resumen (hoja en móvil, panel lateral en PC) con miniaturas, complementos, garantías («No pagas nada aquí») y el total con el botón de cotizar siempre visibles.
5. **Entrega** («¿Cómo lo recibes?»): «Lo recojo» o «A domicilio». Pide solo lo necesario: nombre y fecha siempre; dirección y barrio si es domicilio; indicaciones, teléfono de quien recibe, correo y hora son opcionales. El correo usa `autocomplete="email"`: el navegador ofrece el guardado en el dispositivo o en la cuenta (la página no puede leerlo por su cuenta). Se puede saltar («Prefiero coordinar la entrega por WhatsApp»). Los datos viven en memoria y solo entran al mensaje.
6. **Mensaje por WhatsApp**: cercano y ordenado por bloques (pedido, total y personas, entrega, pregunta final que pide solo lo que falta). En el teléfono cada dato lleva un icono; en el computador va sin iconos. Los botones de motivo añaden una línea «Motivo:» y nunca reemplazan un mensaje ya armado. El consentimiento y el botón de enviar quedan siempre a la vista.
7. **Gracias y volver a empezar**: al abrir WhatsApp, el pedido se limpia (selección, entrega, motivo) y queda una pantalla de agradecimiento que la persona encuentra al volver, con «Hacer otro pedido». La página no puede saber si el mensaje se envió: por eso el texto no lo afirma y ofrece «Recuperar mi pedido», que devuelve todo tal como estaba (se conserva solo en memoria).
8. **Favoritos**: un corazón en cada tarjeta y en el detalle; filtro «Favoritos» en la colección y enlace en el menú. Se guardan solo en el dispositivo (`nore-favorites-v1`), sin datos personales. El corazón es un SVG: los caracteres de corazón se vuelven emoji en iPhone.
9. **Empresas y eventos**: un camino aparte del pedido personal, con el mismo nombre y el mismo botón («Cotizar para mi empresa») en todas partes.
   - *Dónde se entra*: enlace «Empresas» en el menú; sección propia «¿Es para tu empresa?» con lo que se cotiza por cantidad; y un aviso idéntico en cada punto donde alguien puede dudar: la sección de la colección que también se cotiza por cantidad, la ficha de esos productos, «Mi selección» (lleva lo ya elegido) y la asesoría («Es para mi empresa»).
   - *Dónde no aparece*: en productos de uso personal (un brownie, una torta). Lo decide `prompt` en `content/funnel.js`.
   - *La solicitud*, en tres bloques. Qué: cantidad aproximada por servicio y, al escribirla, las opciones reales del catálogo. Cuándo y dónde: fecha, hora, lugar, frecuencia y forma de servicio. A quién: empresa, contacto, correo, presupuesto y detalles. Obligatorio solo lo imprescindible. El formulario guía con órdenes cortas justo donde hay que actuar, porque la gente no lee instrucciones largas: «Primero la cantidad» → el servicio se resalta y marca su aro; «Ahora elige el producto» → su punto late hasta que se elige uno o «Que Nore me recomiende» (una decisión explícita, nunca un vacío). El pie dice siempre qué falta o «Listo. Vas a cotizar: …», y el botón lleva a lo que falte. El presupuesto se escribe en pesos con puntos de miles. Incluye la salida contraria: «¿Es un antojo o un regalo personal? Elige en la colección».
10. **Apoyo, después de decidir**: «Pedir es sencillo» (3 tarjetas), «Del horno a tu mesa» (tarjetas que se deslizan; en escritorio con ratón, capítulos que avanzan con el scroll), pedidos personalizados, historia y ubicación.

Reglas: una acción principal por pantalla; nada secuestra el scroll en móvil; objetivos táctiles de 44 px; sin cinta en movimiento; **sin flechas en el teléfono** (los botones llevan solo su texto, centrado) y, en tabletas y PC, flechas dibujadas con CSS (`.ar`), nunca los caracteres U+2197 o U+21A9, que el iPhone convierte en emoji; las fotos de la rejilla usan miniaturas (`dist/assets/sm/`) y el detalle, la foto completa.

Reglas de honestidad: nada de escasez inventada, contadores, «los más vendidos» sin datos ni opiniones falsas. Si algún día se muestra urgencia, sale del calendario real; la prueba social, de opiniones reales cargadas en `content/funnel.js`.

## Formularios y permisos: que nada falle en silencio

- **Datos que faltan**: sin globos del navegador. Cada campo se marca en su sitio y dice qué hacer («Elige la fecha del evento.»), la pantalla va al primero y la marca se va al escribir (`presentation/forms.js`). Lo no obligatorio lleva la etiqueta «Opcional».
- **Autorización de datos**: si se intenta enviar sin marcarla, la casilla se resalta, se sacude y aparece «Marca la casilla de arriba para autorizar y poder enviar tu mensaje.» No se abre WhatsApp hasta marcarla.
- **Permiso del mapa de Google**: se pide donde está el mapa, no al entrar. El aviso flotante que salía al abrir la página tapaba la colección en el teléfono; el mapa no carga nada de Google hasta que la persona toca «Sí, mostrar el mapa» en su recuadro, y la elección se cambia en «Configurar preferencias». El aviso (`#cookie-banner`) sigue en el HTML, sin mostrarse. Siempre una pregunta directa, nunca títulos vagos ni términos técnicos.
- **Dinero**: siempre en pesos colombianos con puntos de miles ($25.000), también mientras la persona escribe.

## Dependencias

Ninguna de ejecución, salvo la capa opcional de resortes: Motion 14.0.0 (`dist/vendor/`, MIT), cargada tras la carga de la página y solo sin «reducir movimiento».

## Pendientes conocidos

- El sitio es solo claro; no hay tema oscuro.
- Imágenes de producto marcadas como ilustrativas hasta contar con fotografías reales.
