import {promoFor, promoMessage, PROMO_RULES} from '../domain/promos.js';
/**
 * Encargos de temporada. Recuerda, solo durante la visita (almacenamiento de sesión), qué apareció, qué abrió la persona
 * y si ya escribió por WhatsApp. Puerto `storage`: {read(), write(value)}. `clock`: () => milisegundos.
 */
export function createPromos({promos = [], storage, clock, rules = PROMO_RULES}) {
  const fresh = () => ({start: clock(), last: 0, shown: [], seen: [], done: false});
  const saved = storage.read();
  let history = saved && Array.isArray(saved.shown) && Array.isArray(saved.seen) ? saved : fresh();
  const save = () => storage.write(history);
  save();
  return {
    all: () => promos,
    get: id => promos.find(promo => promo.id === id) ?? null,
    /** El encargo que puede aparecer solo con este disparador, o null. Al devolverlo queda contado. */
    offer(trigger) {
      const now = clock(), promo = promoFor(trigger, promos, history, now, rules);
      if (promo) { history = {...history, shown: [...history.shown, promo.id], last: now}; save(); }
      return promo;
    },
    /** ¿Queda algún encargo que pueda aparecer solo con este disparador, ahora o un poco más tarde? */
    waiting: trigger => !history.done && history.shown.length < rules.max
      && promos.some(promo => promo.trigger === trigger && !history.shown.includes(promo.id) && !history.seen.includes(promo.id)),
    /** Abierto por la persona: no cuenta para el límite, pero ya no aparecerá solo. */
    seen(id) {
      if (history.seen.includes(id)) return;
      history = {...history, seen: [...history.seen, id]}; save();
    },
    /** La persona ya escribió por WhatsApp: no se le ofrece nada más en esta visita. */
    finish() { history = {...history, done: true}; save(); },
    message: promoMessage,
  };
}
