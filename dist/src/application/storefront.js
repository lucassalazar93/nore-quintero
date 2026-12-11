import {changeQuantity, filterProducts, categories, selectionLines, selectionTotal, startingPrice, formatPrice, pricePerPortion, bestFit, relatedProducts, portionRange, firstQuantity, minimumIssues, seasonGroups} from '../domain/catalog.js';
import {selectionMessage, customMessage, corporateMessage, withReason} from '../domain/messages.js';
import {nextOccasion} from '../domain/calendar.js';
/**
 * Repository port: {all(): Product[], funnel?(): {calendar, pairings, guestOptions, testimonials}}.
 * All selection state is session-only. Selection keys come from `lines()`.
 */
/** Pedido mínimo de un producto: el suyo o, si lo tienen sus presentaciones, el menor de ellos. `null` si no tiene. */
const minimumOf = product => product.min ?? (product.presentations.map(item => item.min).filter(Boolean).sort((a, b) => a - b)[0] ?? null);
export function createStorefront(repository) {
  const products = repository.all();
  const lines = selectionLines(products);
  const funnel = repository.funnel?.() ?? {};
  let selection = new Map();
  let context = {};
  return {
    products: () => products,
    lines: () => lines,
    categories: () => categories(products),
    filter: category => filterProducts(products, category),
    entries: () => new Map(selection),
    change(key, delta) { selection = changeQuantity(selection, key, delta, lines); },
    /** Agrega respetando el pedido mínimo: devuelve cuántas unidades entraron (1, o las necesarias para alcanzarlo). */
    add(key) {
      const quantity = firstQuantity(selection, key, lines);
      selection = changeQuantity(selection, key, quantity, lines);
      return quantity;
    },
    /** Lo elegido que aún no cumple su pedido mínimo; vacío cuando todo está en orden. */
    minimums: () => minimumIssues(selection, lines),
    total: () => selectionTotal(selection, lines),
    startingPrice,
    formatPrice,
    perPortion: pricePerPortion,
    sizes: product => lines.filter(line => line.product === product && portionRange(line.label)).length,
    fit: (product, guests) => bestFit(lines.filter(line => line.product === product), guests),
    related: (productIds, limit) => relatedProducts(products, productIds, funnel.pairings, limit),
    /** Guía de una temporada (`groups` de content/season.js) con los productos reales del catálogo. */
    seasonGroups: groups => seasonGroups(products, groups),
    guestOptions: () => funnel.guestOptions ?? [],
    testimonials: () => funnel.testimonials ?? [],
    upcoming: now => (funnel.calendar ? nextOccasion(now, funnel.calendar, funnel.calendarWindowDays) : null),
    /**
     * Contexto de la consulta: `occasion`, `guests`, `delivery` (recoger o domicilio y sus datos) y `emoji`
     * (iconos en el mensaje, para teléfonos). Vive solo en memoria y viaja en el mensaje que arma la persona.
     */
    setContext(next) { context = {...context, ...next}; },
    context: () => ({...context}),
    /**
     * Tras enviar el pedido se empieza de cero: selección vacía y sin datos de la consulta anterior.
     * `snapshot` guarda lo que había (solo en memoria) por si la persona no alcanzó a enviarlo; `restore` lo devuelve.
     */
    snapshot: () => ({selection: new Map(selection), context: {...context}}),
    clear() { selection = new Map(); context = {emoji: context.emoji}; },
    restore(saved) { selection = new Map(saved.selection); context = {...saved.context}; },
    quote: () => selectionMessage(selection, lines, context),
    customize: request => customMessage(request, context),
    /** Servicios para empresas, con las opciones resueltas a productos reales del catálogo. */
    corporateServices: () => (funnel.corporate ?? []).map(service => ({
      ...service,
      options: service.options.map(id => products.find(product => product.id === id)).filter(Boolean).map(product => ({id: product.id, name: product.name, description: product.description, category: product.category, prompt: (service.prompt ?? service.options).includes(product.id), min: minimumOf(product)})),
    })),
    /** La solicitud llega con ids (`services: [{id, quantity, options: [ids]}]`); el mensaje sale con nombres del catálogo. */
    corporate(request) {
      const services = (request.services ?? []).map(item => {
        const service = (funnel.corporate ?? []).find(entry => entry.id === item.id);
        if (!service) throw new Error('Servicio no disponible');
        const names = (item.options ?? []).filter(id => service.options.includes(id)).map(id => products.find(product => product.id === id)?.name).filter(Boolean);
        return {quantity: item.quantity, one: service.one, many: service.many, options: names, advice: Boolean(item.advice)};
      });
      return corporateMessage({...request, services}, context);
    },
    /** El motivo se suma a la consulta ya armada; nunca la reemplaza. */
    withReason: (message, reason) => withReason(message, reason, context),
  };
}
/** Browser capabilities arrive through ports; this layer never imports a browser API. */
export function createInquiryService({number, clipboard, messenger}) {
  return {
    enabled: Boolean(number),
    async deliver(message, consent) {
      if (number) {
        if (!consent) return 'consent-required';
        messenger.open(number, message);
        return 'opened';
      }
      try { await clipboard.copy(message); return 'copied'; }
      catch { return 'copy-unavailable'; }
    }
  };
}
