import {$, show} from './dom.js';
import {nudge} from './forms.js';

/**
 * Encargos de temporada (content/season.js → `promos`): un modal que invita a reservar y abre WhatsApp con el mensaje
 * de ese encargo. Aparece solo al llegar a su grupo de la guía (reglas en domain/promos.js) o cuando la persona toca
 * su tarjeta o su esfera. Antes de abrir WhatsApp pide la misma autorización de datos que la asesoría.
 */
const WHATSAPP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.3a8.6 8.6 0 0 0-7.4 13l-1.2 4.4 4.5-1.2A8.6 8.6 0 1 0 12 3.3z"/><path d="M9.1 8.2c.3-.5.7-.4 1-.4.2 0 .4.1.5.4l.7 1.7c.1.3 0 .5-.2.7l-.5.6c.7 1.3 1.6 2.2 2.9 2.9l.6-.6c.2-.2.5-.3.7-.2l1.7.8c.3.1.4.3.4.6 0 .9-.8 1.9-2 1.9-2.6-.1-6-3.4-6.1-6.1 0-.9.2-1.7.3-2.3z"/></svg>';
const rich = text => text.replace(/\*(.+?)\*/g, '<em>$1</em>');
const plain = text => text.replace(/\*/g, '');

export function mountPromos({service, reserve, motion}) {
  const dialog = $('#promo-dialog'), body = $('#promo-body'), foot = $('#promo-foot');
  if (!dialog || !body || !foot) return;
  let current = null, picked = new Set(), sending = false;

  const media = promo => `<div class="promo-media"><span class="gift-ribbon" aria-hidden="true"><svg class="bow" viewBox="0 0 240 128" focusable="false"><use href="#nore-bow"/></svg></span><figure class="promo-photo"><img src="assets/navidad/${promo.image}" alt="" decoding="async"></figure><p class="promo-note">Imagen ilustrativa</p></div>`;
  // Si el encargo está en el catálogo, el modal no muestra precio (lo confirma Nore), pero enlaza a su ficha completa.
  const detail = promo => promo.product ? `<p class="promo-price"><button type="button" class="plain-link" data-detail="${promo.product}">Ver tamaños y precios</button></p>` : '';
  function choices(promo) {
    if (!promo.options?.length) return promo.points?.length ? `<ul class="promo-points">${promo.points.map(point => `<li>${point}</li>`).join('')}</ul>` : '';
    const hint = promo.options.length === 2 ? 'Elige una o las dos.' : 'Elige una o varias.';
    return `<fieldset class="promo-options"><legend>¿Qué quieres reservar? <span>${hint}</span></legend>${promo.options.map((option, i) => `<button type="button" class="promo-option" data-promo-pick="${i}" aria-pressed="false"><img src="assets/navidad/sm/${option.image}" alt="" loading="lazy" decoding="async"><span><strong>${option.name}</strong><small>${option.text}</small></span><i class="promo-check" aria-hidden="true"></i></button>`).join('')}</fieldset>`;
  }
  function open(promo) {
    current = promo; picked = new Set(); sending = false;
    dialog.dataset.current = promo.id;
    dialog.setAttribute('aria-label', plain(promo.title));
    body.innerHTML = `<div class="promo">${media(promo)}<div class="promo-copy"><p class="eyebrow">${promo.kicker}</p><h2>${rich(promo.title)}</h2><p class="promo-text">${promo.text}</p>${detail(promo)}${choices(promo)}</div></div>`;
    foot.innerHTML = `<label class="consent-line promo-consent" id="promo-consent-line"><input type="checkbox" id="promo-consent" /><span>Autorizo el uso de los datos que comparta para atender esta consulta, según la <button type="button" data-legal="privacy">política de tratamiento de datos</button>. No incluye publicidad.</span></label><p class="consent-error" id="promo-error" role="alert" hidden></p><button type="button" class="button promo-send" id="promo-send">${WHATSAPP}<span>${promo.cta}</span></button><div class="promo-foot-row"><button type="button" class="plain-link" id="promo-later">Ahora no</button><small>Nore confirma precio y entrega. Aquí no se cobra nada.</small></div>`;
    show('#promo-dialog');
  }
  const error = text => { const box = $('#promo-error'); box.textContent = text; box.hidden = false; };
  const clear = () => { const box = $('#promo-error'); if (box) box.hidden = true; $('#promo-consent-line')?.classList.remove('invalid'); };

  async function send() {
    if (sending || !current) return;
    const message = service.message(current, [...picked]);
    if (!message) {
      const box = body.querySelector('.promo-options');
      error('Elige qué quieres reservar.');
      box?.scrollIntoView({block: 'center', behavior: 'smooth'});
      nudge(box);
      return;
    }
    sending = true;
    const result = await reserve(message, $('#promo-consent').checked);
    sending = false;
    if (result === 'consent-required') {
      const line = $('#promo-consent-line');
      line.classList.add('invalid');
      error('Marca la casilla de arriba para autorizar y continuar en WhatsApp.');
      nudge(line);
      $('#promo-consent').focus({preventScroll: true});
      return;
    }
    if (result === 'opened') service.finish();
  }

  // Abiertos por la persona: tarjeta del grupo «Encargos» o su esfera.
  document.addEventListener('click', event => {
    const opener = event.target.closest('[data-promo]');
    if (!opener) return;
    const promo = service.get(opener.dataset.promo);
    if (!promo) return;
    service.seen(promo.id);
    open(promo);
  });
  dialog.addEventListener('click', event => {
    const pick = event.target.closest('[data-promo-pick]');
    if (pick) {
      const i = Number(pick.dataset.promoPick);
      if (picked.has(i)) picked.delete(i); else picked.add(i);
      pick.setAttribute('aria-pressed', String(picked.has(i)));
      clear();
      return;
    }
    if (event.target.closest('#promo-later')) { motion.closeDialog(dialog); return; }
    if (event.target.closest('#promo-send')) send();
  });
  dialog.addEventListener('change', event => { if (event.target.id === 'promo-consent') clear(); });

  // Solos: al llegar al grupo de la guía y quedarse un momento (pasar de largo no cuenta). Nunca encima de otro
  // diálogo ni durante la pantalla de entrada.
  window.addEventListener('nore:sent', () => service.finish());
  if (!('IntersectionObserver' in window)) return;
  // Si aún no toca (recién llegó a la página, otro encargo apareció hace poco o hay un diálogo abierto), se vuelve a
  // intentar cada pocos segundos mientras siga en ese grupo y quede algo por ofrecer.
  const timers = new Map();
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    const trigger = entry.target.id;
    clearTimeout(timers.get(trigger));
    timers.delete(trigger);
    if (entry.isIntersecting && service.waiting(trigger)) timers.set(trigger, setTimeout(() => offer(trigger), 1400));
  }), {rootMargin: '0px 0px -35% 0px'});
  function offer(trigger) {
    const busy = document.hidden || document.querySelector('dialog[open]') || document.documentElement.classList.contains('splash-on');
    const promo = busy ? null : service.offer(trigger);
    if (promo) { timers.delete(trigger); open(promo); return; }
    if (service.waiting(trigger)) timers.set(trigger, setTimeout(() => offer(trigger), 3000));
  }
  const watch = () => {
    observer.disconnect();
    timers.forEach(clearTimeout);
    timers.clear();
    document.querySelectorAll('#products .group-title[id^="guia-"]').forEach(title => observer.observe(title));
  };
  window.addEventListener('nore:catalog', watch);
  watch();
}
