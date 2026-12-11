/**
 * Encargos de temporada que aparecen solos (modales que invitan a reservar por WhatsApp).
 * Reglas de la casa, para invitar sin estorbar:
 *  - nunca al entrar: solo después de `warmup` y cuando la persona llega al grupo de la guía que les corresponde;
 *  - como máximo `max` por visita y separados por `gap`;
 *  - cada encargo una sola vez, y ninguno que la persona ya haya abierto por su cuenta;
 *  - ninguno después de que la persona ya escribió por WhatsApp (`done`).
 * `history`: {start, last, shown: [ids que aparecieron solos], seen: [ids abiertos por la persona], done}.
 */
export const PROMO_RULES = Object.freeze({warmup: 12000, gap: 45000, max: 2});

export function promoFor(trigger, promos, history, now, rules = PROMO_RULES) {
  if (!trigger || history.done || history.shown.length >= rules.max) return null;
  if (now - history.start < rules.warmup) return null;
  if (history.last && now - history.last < rules.gap) return null;
  const used = new Set([...history.shown, ...(history.seen ?? [])]);
  return promos.find(promo => promo.trigger === trigger && !used.has(promo.id)) ?? null;
}

/**
 * Mensaje para WhatsApp. Un encargo sin opciones lleva su `message` tal cual; con opciones, `{items}` se cambia por
 * las elegidas («el Rollo… y el Cañón…»). Sin ninguna elegida devuelve null: falta escoger.
 */
export function promoMessage(promo, picked = []) {
  if (!promo?.options?.length) return promo?.message ?? null;
  const labels = [...new Set(picked)].sort((a, b) => a - b).map(index => promo.options[index]?.label).filter(Boolean);
  if (!labels.length) return null;
  const list = labels.length > 1 ? `${labels.slice(0, -1).join(', ')} y ${labels.at(-1)}` : labels[0];
  return promo.message.replace('{items}', list);
}
