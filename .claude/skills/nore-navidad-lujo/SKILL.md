---
name: nore-navidad-lujo
description: Sistema de diseño de temporada navideña de lujo para Nore Quintero (repostería, sitio estático en dist/). Úsala cuando pidan "modo Navidad", "más navideño", "temporada", "guía de regalos", "lookbook", "que se vea de miles de dólares" en este proyecto, o al encender, alargar, apagar o rediseñar la temporada. Define paleta bordó-verde-champaña, terciopelo, cinta y moño, esferas colgantes, fichas de la guía, reglas de honestidad y cómo verificar en móvil y PC.
---

# Navidad de lujo — Nore Quintero

Convierte el sitio en una **guía de regalos de Navidad editorial** (como un lookbook impreso de una casa de lujo) **sin perder la identidad**: crema, vino, oro, Cormorant Garamond + DM Sans, arcos, píldoras. La Navidad es una capa encima que se enciende y se apaga sola por fechas.

Lee antes `DESIGN.md` (identidad, movimiento, modales, honestidad). Esta skill no reemplaza esas reglas: las extiende para la temporada.

## 1. Lenguaje visual (de las referencias aprobadas por Lucas)

Referencias: un lookbook «Christmas Gift Guide» de perfumería (portada de terciopelo bordó con cinta horizontal y moño centrado, páginas crema con fichas de producto sobre fondos verde y bordó alternos, esferas de Navidad colgando de un hilo con la foto del producto dentro, índice numerado «01 · 02 · 03», copos de nieve tono sobre tono casi invisibles) y una paleta de tres colores: bordó `#6C151E`, verde `#0F3D3A`, crema `#F5DABF`.

Traducción a Nore:

| Pieza del lookbook | En Nore |
| --- | --- |
| Portada de terciopelo con cinta y moño | Panel de la portada (`.hero-copy`) en terciopelo vino, cinta satinada arriba y moño (`#nore-bow`). Foto en su arco a un lado. |
| Esferas colgantes con foto | Índice de la guía en la colección: una esfera por ocasión, con hilo dorado, tapa y foto del producto; al tocarla baja a su grupo. |
| «What's inside» numerado | Títulos de grupo con número (`01 Para regalar`). |
| Fichas sobre fondos de color | En la guía, el marco de la foto de cada tarjeta alterna verde y vino (doble bisel: marco de color + foto con borde interior dorado). |
| Página verde | Sección de empresas en terciopelo verde. |
| Contraportada con moño | Cierre «¿A quién le endulzamos la Navidad?» con cinta y moño. |
| Afiches de encargos (rollo de carne, cañón de cerdo, caja navideña, panna cotta individual) | Modales de encargo: foto en terciopelo con moño, texto propio en HTML (nunca el afiche con su texto) y un botón a WhatsApp. |
| Copos tono sobre tono | Patrón de copos al 8–10 % de opacidad solo sobre superficies oscuras. |

## 2. Paleta y superficies (tokens en `styles/season.css`)

| Token | Valor | Uso |
| --- | --- | --- |
| `--wine` | `#650d28` (de la casa; la referencia `#6C151E` es casi idéntica: se usa la de la casa) | Terciopelo de portada, cierre, entrada, fichas pares |
| `--pine` | `#0f3d3a` | Cinta superior, sello, sección de empresas, fichas impares |
| `--champagne` | `#f5dabf` | Texto y detalles sobre fondos oscuros |
| `--gold-light` | `#e2bf78` | Estrellas, hilos, filetes sobre oscuro |
| `--cream`, `--gold`, `--dark` | los de la casa | Todo lo demás no cambia |

- **Terciopelo** = degradados radiales de brillo + sombra + ruido SVG (`feTurbulence`) como imagen de fondo. Nunca `filter` ni `backdrop-filter` sobre secciones que se desplazan.
- **Copos** = SVG en data URI, trazo champaña al 8–10 %. Solo sobre vino o verde, nunca sobre crema.
- **Satén** (cinta y moño) = degradado vertical vino claro → vino oscuro con un filete de luz. Tono sobre tono, como en la referencia: elegante, no rojo de feria.
- Proporción: crema sigue dominando la página. Superficies oscuras solo en portada (panel), empresas, cierre y entrada. Entre dos superficies oscuras siempre hay crema.

## 3. Dónde vive cada cosa

| Qué | Archivo |
| --- | --- |
| Fechas de la temporada | `<meta name="nore-season" content="navidad AAAA-MM-DD AAAA-MM-DD">` en `dist/index.html` (el guion del `<head>` pone `data-season` en `<html>` y el color del navegador) |
| Textos de temporada | `dist/index.html`, pares `.not-navidad` / `.is-navidad` |
| Moño (símbolo SVG único) | `<svg>` oculto al inicio del `<body>`, `<symbol id="nore-bow">`; se usa con `<svg class="bow"><use href="#nore-bow"/></svg>` |
| Guía (grupos, portada de cada esfera, saludo) | `dist/src/content/season.js` |
| Regla pura de la guía | `seasonGroups` en `dist/src/domain/catalog.js` (con prueba en `tests/core.test.js`) |
| Render de la guía, esferas e índice | `renderProducts` en `dist/src/presentation/commerce.js` |
| Alumbrado y vaivén de esferas | `dist/src/presentation/season.js` |
| Todos los estilos de temporada | `dist/src/presentation/styles/season.css` (última hoja; todo bajo `[data-season=navidad]`) |
| Encargos (modales): contenido y mensajes | `promos` y `specials` en `dist/src/content/season.js`; fotos en `dist/assets/navidad/` (+ `sm/` de 560 px) |
| Encargos: cuándo aparecen solos | `dist/src/domain/promos.js` (reglas puras, con prueba) y `dist/src/application/promos.js` (memoria de la visita) |
| Encargos: modal y disparadores | `dist/src/presentation/promos.js` y `#promo-dialog` en `index.html` |
| Validación antes de publicar | `scripts/check.mjs` (fechas, ids de la guía, textos `.is-navidad`, fotos y mensajes de encargos) |

## 4. Reglas (no negociables)

1. **Identidad intacta**: mismas fuentes, arcos, píldoras y voz. Nada de tipografías nuevas, emojis, Papá Noel, renos, nieve cayendo a pantalla completa ni rojo/verde saturado.
2. **Móvil primero**: en 390 px la primera pantalla muestra titular y botón; los filtros asoman al final de la segunda. Las esferas miden ≤ 88 px en el teléfono.
3. **Una decisión por pantalla**: la portada tiene una acción principal («Ver la guía de Navidad»). Las esferas son navegación, no adorno: cada una lleva a su grupo.
4. **Honestidad**: nada de «más vendido», «últimas unidades», cuentas atrás ni fechas límite inventadas. Sellos permitidos: los de la casa («La joya de la casa», un solo producto). La guía son sugerencias de Nore.
5. **Movimiento**: solo `transform`, `opacity`, `rotate`, `scale`. Continuo solo el alumbrado de la portada, y en pausa fuera de pantalla. Las esferas se mecen una vez al entrar en pantalla (vaivén amortiguado) y al pasar el ratón; nunca en bucle. Con `prefers-reduced-motion`, todo quieto.
6. **Contraste**: texto champaña o crema sobre vino/verde, mínimo AA (cuerpo ≥ 4.5:1). Botones sobre oscuro: píldora crema con texto vino (`.button.light`).
7. **Fuera de temporada** el sitio debe verse exactamente como antes: comprobar con `?temporada=off`.
8. **Sin commits ni despliegues** sin autorización expresa de Lucas.

## 5. Encargos de temporada (modales que invitan a reservar)

Preparaciones de temporada (hoy: cena con rollo de carne y cañón de cerdo, caja navideña y panna cotta italiana en presentación individual). Cada una es un modal con su mensaje de WhatsApp ya escrito. Si el encargo ya está en el catálogo (la panna cotta), lleva `product`: el modal enlaza a su ficha. **Ningún encargo muestra precio**, ni en el modal ni en su tarjeta (decisión de Lucas: el precio lo confirma Nore); todas las tarjetas dicen «Precio al cotizar».

- **Textos fieles a Nore, no a la foto**: las fotos de los afiches son ilustrativas (el modal lo dice). Lucas corrigió: los postres no son «en vaso», son panna cotta italiana en presentación individual; el rollo de carne no lleva aceitunas aunque la imagen las sugiera. Describir solo lo que Nore confirma o lo que dice la hoja de precios.

- **Cuándo aparecen solos**: al llegar al grupo de la guía de su `trigger` y quedarse 1,4 s. Nunca en los primeros 12 s, máximo 2 por visita, separados 45 s, cada uno una vez, ninguno que la persona ya abrió y ninguno después de escribir por WhatsApp (`PROMO_RULES`). Nunca encima de otro diálogo ni de la entrada. Memoria solo de la visita (`sessionStorage`, clave `nore-promos-v1`).
- **Siempre disponibles**: grupo «04 Encargos de Navidad» al final de la guía y su esfera.
- **Botón**: abre WhatsApp directo con el mensaje del encargo (con opciones, `{items}` se arma con lo elegido) y termina en «Gracias». Antes pide la misma autorización de datos que la asesoría; sin ella no abre WhatsApp.
- **Fotos**: de los afiches de Nore se usa solo la zona de comida, recortada a WebP (grande ≤ 1100 px y `sm/` de 560 px). El texto va en HTML con la tipografía de la casa: un afiche con letras dentro de un modal se ve barato y no se lee en el teléfono.
- **Honestidad**: sin precio (lo confirma Nore), sin cupos ni fechas límite. «Haz tu pedido con anticipación» es consejo de Nore, no cuenta atrás.
- **Agregar uno**: foto en `assets/navidad/` y `sm/`, entrada en `promos` y `npm run check`.

## 6. Encender, alargar, apagar

- Encender o alargar: cambia las fechas del `<meta name="nore-season">`. Apagar ya: borra esa línea.
- Probar sin esperar fechas: `?temporada=navidad` o `?temporada=off`.
- Cambiar la guía: mueve ids entre grupos en `content/season.js`; `cover` elige la foto de la esfera del grupo.
- `npm run build` debe pasar (pruebas + comprobación).

## 7. Verificar (obligatorio tras cada cambio visual)

El panel Browser integrado puede quedar oculto y dar capturas viejas: usa Chrome sin interfaz por protocolo DevTools con `scripts/capturas.mjs` (en esta carpeta):

```sh
node .claude/skills/nore-navidad-lujo/scripts/capturas.mjs http://127.0.0.1:3000/ ./capturas
```

Por defecto captura portada, guía, detalle y cierre en 320, 390, 820 y 1440 px, apaisado (844×390), movimiento reducido y fuera de temporada, e imprime errores de consola. Revisa cada imagen antes de dar algo por terminado.

Lista de control:
- [ ] 390 px: titular, texto y botón de la portada caben sin cortes; el moño no tapa texto.
- [ ] 320 px: nada se desborda; la cinta superior se corta con puntos suspensivos, no en dos líneas.
- [ ] Las esferas llevan a su grupo y el título queda visible bajo los filtros fijos.
- [ ] Fichas: marco verde/vino alterno, foto con borde interior dorado, etiqueta y corazón legibles.
- [ ] Empresas y cierre: contraste correcto, botón crema.
- [ ] Flujo completo: agregar → «Mi selección» → entrega → WhatsApp con saludo navideño.
- [ ] `?temporada=off` idéntico a la versión de siempre.
- [ ] Movimiento reducido: sin vaivén ni titileo.
- [ ] Encargos: en una pestaña nueva, quedarse en un grupo de la guía → su modal aparece después de 12 s; sin la casilla no abre WhatsApp; con opciones, sin elegir pide escoger; el enlace `wa.me` lleva el mensaje correcto (en pruebas, reemplaza `HTMLAnchorElement.prototype.click` para leer el enlace sin abrirlo).
