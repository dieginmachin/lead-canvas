/* Intro / loading screen, personalized from window.LEAD and branded with window.STUDIO.
   LeadIntro.run() resolves when the canvas should start playing. */
(function () {
'use strict';
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const AST = '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M12 2.5v19"/><path d="M2.5 12h19"/><path d="M5.3 5.3l13.4 13.4"/><path d="M18.7 5.3L5.3 18.7"/></g></svg>';
const CHECK = '<svg viewBox="0 0 12 12"><path d="M2 6.5l2.5 2.5L10 3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function counts(D) {
  const flows = D.flows.length;
  const emails = D.flows.reduce((n, f) => n + (f.locked ? (f.slots || []).length : f.steps.filter((s) => s.type === 'email').length), 0);
  return { flows, emails, products: Object.keys(D.products).length, cal: (D.calendar && D.calendar.total) || 30, designs: (D.designs || []).length + (D.moreDesigns || 0) };
}

function build(D, S) {
  const c = counts(D), B = D.brand, I = D.intro || {};
  const name = (D.contact && D.contact.name) || '';
  const rows = [
    { t: 'Leyendo ' + B.domain, s: 'Productos, precios, colores y tono', e: c.products + ' productos' },
    D.audit ? { t: 'Auditando tu bienvenida', s: 'Nos suscribimos a tu popup y leímos lo que llega', e: D.audit.received + (D.audit.received === 1 ? ' correo' : ' correos') } : null,
    { t: 'Armando tus flujos automáticos', s: D.flows.filter((f) => !f.locked).map((f) => f.name).join(' · '), e: c.flows + ' flujos · ' + c.emails + ' emails' },
    { t: 'Planeando el calendario', s: 'Venta, educación y lanzamiento · ' + ((D.calendar && D.calendar.range) || ''), e: c.cal + ' campañas' },
    { t: 'Diseñando con tu marca', s: 'Tus colores, tu tipografía, tus productos reales', e: c.designs + ' diseños' },
    { t: 'Montándolo en Klaviyo', s: 'Flujo en vivo y campaña programada', e: 'Listo' },
    D.plan ? { t: 'Escribiendo tu plan de 90 días', s: (D.plan.months || []).map((m) => m.name.split(':')[0]).join(' → '), e: '3 meses' } : null,
  ].filter(Boolean);
  const head = I.headline || ((name ? 'Hola ' + name + ', esto' : 'Esto') + ' es lo que armamos para [' + B.name + ']' + (/[.!?]$/.test(B.name) ? '' : '.'));
  // words; text inside [brackets] gets the marker
  let wi = 0;
  const h = head.split(/(\[[^\]]+\])/).map((part) => {
    const mark = /^\[.*\]$/.test(part);
    const words = (mark ? part.slice(1, -1) : part).split(/(\s+)/).map((w) => (/^\s+$/.test(w) || !w ? w : '<span class="w" style="--i:' + (wi++) + '">' + esc(w) + '</span>')).join('');
    return mark ? '<mark>' + words + '</mark>' : words;
  }).join('');
  const prodIds = I.products || Object.keys(D.products).filter((id) => !/hero/i.test(id)).slice(0, 5);
  const N = prodIds.length, spread = Math.min(1, 5 / Math.max(N, 1));
  const fan = prodIds.map((id, i) => {
    const p = D.products[id], k = i - (N - 1) / 2;
    return '<div class="i-p" style="--x:' + Math.round(k * 64 * spread) + 'px;--y:' + Math.round(Math.abs(k) * 14 - 6) + 'px;--r:' + (k * 7 * spread).toFixed(1) + 'deg;z-index:' + (10 - Math.abs(Math.round(k))) + '"><img src="' + esc(p.img) + '" alt=""><b>' + esc(p.name) + '</b><i>' + esc(p.price) + '</i></div>';
  }).join('');
  const team = [['L', '#14ae5c'], ['E', '#9747ff'], ['C', '#f24822'], ['M', '#0d99ff'], ['R', '#ffcd29']].map(([l, col]) => '<b style="background:' + col + (l === 'R' ? ';color:#111' : '') + '">' + l + '</b>').join('');
  const proof = (S.proof || []).map((p) => '<span>' + CHECK + p + '</span>').join('');
  const el = document.createElement('div');
  el.className = 'intro'; el.id = 'intro'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Cargando la estrategia de ' + B.name);
  el.innerHTML =
    '<div class="i-top"><div class="i-lock"><span class="i-brand"><span id="iMini">' + AST + '</span>' + esc(S.name) + '</span><span class="i-x">×</span><span class="i-lead"><img src="' + esc(B.logo) + '" alt="' + esc(B.name) + '"></span></div><button class="i-skip" type="button">Ver la estrategia →</button></div>' +
    '<div class="i-stage"><div class="i-col">' +
      '<div class="i-eb"><i></i>' + esc(I.eyebrow || ('Hecho a la medida para ' + B.name)) + '</div>' +
      '<h1 class="i-h">' + h + '</h1>' +
      '<div class="i-card"><div class="i-list">' + rows.map((r) => '<div class="i-row"><span class="i-ic"></span><div><b>' + esc(r.t) + '</b><small>' + esc(r.s) + '</small></div><em>' + esc(r.e) + '</em></div>').join('') + '</div>' +
        '<div class="i-side"><div class="i-fan">' + fan + '</div><div class="i-mail"><svg viewBox="0 0 16 16"><path d="M2 4h12v8H2z M2 4l6 5 6-5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>' + c.emails + ' emails listos para ' + esc(B.name) + '</div></div>' +
        '<div class="i-foot"><div class="i-team"><em>Tu equipo</em><span>' + team + '</span></div><div class="i-bar"><i></i></div><div class="i-pct">0%</div></div>' +
      '</div>' +
    '</div></div>' +
    '<div class="i-proof">' + proof + '</div>' +
    '<div class="i-ast">' + AST + '</div>';
  return { el, rows: rows.length };
}

function run(D, S) {
  return new Promise((resolve) => {
    const q = new URLSearchParams(location.search);
    if (location.hash.slice(1).indexOf('final') === 0 || q.get('intro') === '0') return resolve();
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const { el, rows } = build(D, S);
    document.body.appendChild(el);
    const $ = (s) => el.querySelector(s), $$ = (s) => [...el.querySelectorAll(s)];
    const timers = []; const at = (ms, fn) => timers.push(setTimeout(fn, ms));
    let done = false;
    const pctEl = $('.i-pct'), bar = $('.i-bar i');
    let pct = 0, pctTarget = 0, raf;
    const tick = () => { pct += (pctTarget - pct) * .12; if (Math.abs(pctTarget - pct) < .4) pct = pctTarget; pctEl.textContent = Math.round(pct) + '%'; bar.style.width = pct + '%'; raf = requestAnimationFrame(tick); };

    function finish(fast) {
      if (done) return; done = true;
      timers.forEach(clearTimeout);
      const ast = $('.i-ast');
      const out = () => { el.classList.add('out'); resolve(); setTimeout(() => { cancelAnimationFrame(raf); el.remove(); }, 1000); };
      if (fast || reduce) { out(); return; }
      ast.classList.remove('park'); ast.style.transition = 'none'; ast.style.opacity = '0'; void ast.offsetWidth;
      ast.style.transition = ''; ast.classList.add('burst');
      setTimeout(out, 520);
    }
    $('.i-skip').addEventListener('click', () => finish(true));
    addEventListener('keydown', function k(e) { if (e.key === 'Escape' || e.key === 'Enter') { removeEventListener('keydown', k); finish(true); } });

    if (reduce) {
      el.classList.add('s1', 's2', 's3'); $$('.i-row').forEach((r) => r.classList.add('ok')); $$('.i-p').forEach((p) => p.classList.add('in')); $$('.i-team b').forEach((b) => b.classList.add('in')); $('.i-mail').classList.add('in');
      pctEl.textContent = '100%'; bar.style.width = '100%'; $('.i-ast').style.display = 'none';
      at(2200, () => finish(true)); return;
    }
    raf = requestAnimationFrame(tick);
    const ast = $('.i-ast'), mini = $('#iMini svg');
    mini.style.opacity = '0';
    at(900, () => ast.classList.add('spin'));
    at(1500, () => { ast.classList.add('park'); mini.style.transition = 'opacity .4s'; mini.style.opacity = '1'; el.classList.add('s1'); });
    at(1900, () => el.classList.add('s2'));
    at(3000, () => el.classList.add('s3'));
    const r0 = 3500, step = 640, list = $$('.i-row'), prods = $$('.i-p'), team = $$('.i-team b');
    list.forEach((r, i) => {
      at(r0 + i * step, () => { r.classList.add('on'); pctTarget = Math.round((i + .5) / rows * 100); });
      at(r0 + i * step + 470, () => { r.classList.remove('on'); r.classList.add('ok'); pctTarget = Math.round((i + 1) / rows * 100); });
    });
    prods.forEach((p, i) => at(r0 + 200 + i * Math.min(step, (rows * step) / Math.max(prods.length, 1) * .7), () => p.classList.add('in')));
    team.forEach((b, i) => at(r0 + 100 + i * 180, () => b.classList.add('in')));
    const end = r0 + rows * step;
    at(end - 200, () => { $('.i-mail').classList.add('in'); mini.classList.add('spin'); });
    at(end + 1100, () => finish(false));
  });
}
window.LeadIntro = { run };
})();
