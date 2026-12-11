/**
 * Temporada activa. La decide el guion inicial de index.html según las fechas de <meta name="nore-season"> y la deja
 * en <html data-season="…">; aquí solo se lee y se junta con su contenido (content/season.js).
 */
export function activeSeason(seasons) {
  const id = document.documentElement.dataset.season;
  return id && seasons[id] ? {id, ...seasons[id]} : null;
}

/**
 * Movimiento de temporada (reglas en .claude/skills/nore-navidad-lujo/SKILL.md):
 * - Alumbrado de la portada: titila solo mientras la portada se ve, para no gastar batería fuera de pantalla.
 * - Esferas de la guía: se mecen una vez, amortiguadas, la primera vez que aparecen; nunca en bucle.
 * Con «reducir movimiento» el CSS deja todo quieto.
 */
export function mountSeason(season) {
  if (!season) return;
  const lights = document.querySelector('.hero-lights');
  if (!('IntersectionObserver' in window)) { lights?.classList.add('on'); return; }
  if (lights) new IntersectionObserver(([entry]) => lights.classList.toggle('on', entry.isIntersecting)).observe(lights);
  const swing = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    swing.unobserve(entry.target);
    entry.target.querySelectorAll('.bauble').forEach(bauble => bauble.classList.add('swing'));
  }), {threshold: 0.4});
  // La guía se vuelve a pintar al cambiar de filtro: se observa cada índice nuevo.
  const watch = () => document.querySelectorAll('.guide-cover:not([data-watched])').forEach(cover => {
    cover.dataset.watched = '';
    swing.observe(cover);
  });
  window.addEventListener('nore:catalog', watch);
  watch();
}
