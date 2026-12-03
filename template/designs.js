/* Expressive email designs: re-skins of templates from the library, in the lead's brand.
   Each lead.json design may set "ref" (template it was re-skinned from), shown as a tag and on hover. */
(function () {
'use strict';
const TYPES = ['sticker', 'drip', 'ranking', 'bundle', 'recipes', 'birthday', 'quiz', 'custom'];
function waves(colors, n) {
  let p = '';
  for (let i = 0; i < n; i++) {
    const y = 20 + i * 26, c = colors[i % colors.length];
    p += '<path d="M-20 ' + y + ' C 40 ' + (y - 22) + ', 90 ' + (y + 22) + ', 150 ' + y + ' S 260 ' + (y - 22) + ', 330 ' + y + '" fill="none" stroke="' + c + '" stroke-width="7" stroke-linecap="round" opacity=".55"/>';
  }
  return '<svg class="xwave" viewBox="0 0 300 ' + (n * 26 + 20) + '" preserveAspectRatio="none" aria-hidden="true">' + p + '</svg>';
}
function drips(color) {
  let d = 'M0 0 H300 V8';
  const xs = [270, 238, 205, 170, 140, 104, 72, 40, 12];
  xs.forEach((x, i) => { const h = 12 + ((i * 37) % 30); d += ' L' + (x + 8) + ' 8 Q' + (x + 8) + ' ' + (h + 8) + ' ' + x + ' ' + (h + 8) + ' Q' + (x - 8) + ' ' + (h + 8) + ' ' + (x - 8) + ' 8'; });
  d += ' L0 8 Z';
  return '<svg class="drips" viewBox="0 0 300 46" preserveAspectRatio="none" aria-hidden="true"><path d="' + d + '" fill="' + color + '"/></svg>';
}
function render(d, c) {
  const { esc, prod, K, k, B } = c;
  const S = B.style || {}, R = S.rainbow || ['#ff5a1f', '#ffc21a', '#2fd16b', '#2f8cff', '#ff3fa4'];
  const img = (id) => '<img src="' + esc(prod(id).img) + '" alt="' + esc(prod(id).name) + '">';
  const sub = (s) => (k ? K(k + s) : '');
  const head = '<div class="xh xr"><img src="' + esc(B.logo) + '" alt="' + esc(B.name) + '"></div>';
  const foot = '<div class="xft">' + (d.foot || ['Envíos nacionales', 'Hecho en México']).map(esc).join('<span>·</span>') + '</div>';
  const cta = (cls) => '<span' + (k ? K(k + '-cta', 'xcta' + (cls ? ' ' + cls : '')) : ' class="xcta' + (cls ? ' ' + cls : '') + '"') + '>' + esc(d.cta) + '</span>';
  const title = (extra) => '<h4' + (k ? K(k + '-h', 'xbig') : ' class="xbig"') + (extra || '') + '>' + (d.titleHtml || esc(d.title)) + '</h4>';
  let inner = '';
  switch (d.type) {
    case 'sticker':
      inner = head + '<div class="hero">' + waves(R, 12) + title() + '<img class="pack" src="' + esc(prod(d.img).img) + '" alt=""><div class="stk"><b>' + esc(d.badge || '10%') + '</b><i>' + esc(d.badgeSub || 'OFF') + '</i></div></div>' +
        '<div class="xpad">' + (d.body ? '<p class="xp">' + esc(d.body) + '</p>' : '') + (d.code ? '<div class="xcode">' + esc(d.code) + '<span class="rd dk" style="width:46px;height:10px"></span></div>' : '') + cta() +
        (d.products ? '<div' + (k ? K(k + '-pg', 'xprods') : ' class="xprods"') + '>' + d.products.map((id) => '<div>' + img(id) + esc(prod(id).name) + '<em>' + esc(prod(id).price) + '</em></div>').join('') + '</div>' : '') + '</div>' + foot;
      break;
    case 'drip':
      inner = head + '<div class="top">' + waves(R, 8) + '<span class="eb" style="color:' + R[1] + ';position:relative">' + esc(d.eyebrow || '') + '</span>' + title(' style="position:relative;margin-top:8px"') + drips(R[0]) + '</div>' +
        '<div class="bot"><div class="trio">' + (d.products || []).slice(0, 3).map(img).join('') + '</div><p class="xp">' + esc(d.body || '') + '</p>' + cta('blk') + '</div>' + foot;
      break;
    case 'ranking':
      inner = head + '<div class="xpad"><span class="eb" style="color:' + R[1] + '">' + esc(d.eyebrow || '') + '</span>' + title() + '<div' + (k ? K(k + '-pg', 'rows') : ' class="rows"') + '>' +
        (d.items || []).map((it, i) => '<div class="row" style="--c:' + R[i % R.length] + '"><span class="num">0' + (i + 1) + '</span>' + img(it.id) + '<div><b>' + esc(prod(it.id).name) + '</b>' + (it.heat ? '<div class="heat">' + '🌶'.repeat(it.heat) + '</div>' : '<div class="heat tag">' + esc(it.tag || '') + '</div>') + '</div><span class="pr">' + esc(prod(it.id).price) + '</span></div>').join('') +
        '</div>' + cta() + '</div>' + foot;
      break;
    case 'bundle':
      inner = '<div class="xh" style="background:#0b0b0b"><img src="' + esc(B.logo) + '" alt="' + esc(B.name) + '"></div><div class="xpad"><span class="count">' + esc(d.eyebrow || '') + '</span>' + title() + '<p class="xp">' + esc(d.body || '') + '</p><div' + (k ? K(k + '-pg', 'slots') : ' class="slots"') + '>' +
        (d.products || []).map((id) => '<div class="slot">' + img(id) + esc(prod(id).name) + '</div>').join('') + '<div class="slot empty">+</div>'.repeat(Math.max(0, (d.slots || 3) - (d.products || []).length)) +
        '</div><span class="count">' + esc(d.note || '') + '</span>' + cta('blk') + '</div>';
      break;
    case 'recipes':
      inner = head + '<div class="xpad">' + title() + '<p class="xp">' + esc(d.body || '') + '</p><div' + (k ? K(k + '-pg', 'cards') : ' class="cards"') + '>' +
        (d.recipes || []).map((r) => '<div class="card">' + img(r.img) + '<b>' + esc(r.name) + '</b></div>').join('') + '</div>' + (d.handle ? '<span class="hdl">' + esc(d.handle) + '</span>' : '') + cta('blk') + '</div>';
      break;
    case 'birthday':
      inner = head + '<div class="xpad" style="padding-top:26px"><div class="conf"></div><span class="eb" style="color:' + R[1] + ';position:relative">' + esc(d.eyebrow || '') + '</span>' + title(' style="position:relative"') + '<div class="gift"><span class="bow">🎀</span>' + img(d.img) + '</div><p class="xp" style="position:relative">' + esc(d.body || '') + '</p>' +
        (d.code ? '<div class="xcode" style="position:relative">' + esc(d.code) + '<span class="rd dk" style="width:40px;height:10px"></span></div>' : '') + '<span style="position:relative">' + cta() + '</span></div>' + foot;
      break;
    case 'custom':
      inner = '<img class="xfull" src="' + esc(d.src) + '" alt="' + esc(d.title || B.name) + '">';
      break;
    case 'quiz':
      inner = head + '<div class="xpad">' + '<span class="eb" style="color:' + R[1] + '">' + esc(d.eyebrow || '') + '</span>' + title() + '<div' + (k ? K(k + '-pg', 'opts') : ' class="opts"') + '>' +
        (d.options || []).map((o) => '<div class="opt">' + img(o.id) + '<div><b>' + esc(o.label) + '</b><small>' + esc(prod(o.id).name) + ' · ' + esc(prod(o.id).price) + '</small><div class="bar"><i style="width:' + Number(o.heat || 30) + '%"></i></div></div></div>').join('') +
        '</div>' + cta() + '</div>' + foot;
      break;
  }
  const cls = 'x x-' + (d.type === 'birthday' ? 'bday' : d.type === 'ranking' ? 'rank' : d.type);
  const tipAttr = c.tip && d.ref ? c.tip({ tg: d.type === 'custom' ? 'Diseño a medida' : 'Re-skin de la librería', h: d.ref, pv: d.why || 'Estructura de un template aprobado, con la marca, los productos y el tono de ' + B.name + '.' }) : '';
  return '<article' + (k ? K(k, cls) : ' class="' + cls + '"') + tipAttr + '>' + (d.ref ? '<span class="xtag">' + (d.type === 'custom' ? 'Ref · ' : 'Re-skin · ') + esc(d.ref) + '</span>' : '') + '<div class="xin">' + inner + '</div></article>';
}
function applyBrand(B) {
  const S = B.style || {}; const r = document.documentElement.style;
  (S.rainbow || []).forEach((c, i) => r.setProperty('--b-r' + (i + 1), c));
  if (S.dark) r.setProperty('--b-dark', S.dark);
  if (S.pop) r.setProperty('--b-pop', S.pop);
  if (S.popInk) r.setProperty('--b-pop-ink', S.popInk);
  if (S.font) {
    r.setProperty('--b-font', '"' + S.font + '","Figtree",sans-serif');
    const l = document.createElement('link'); l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=' + encodeURIComponent(S.font) + ':ital,wght@0,500;0,700;0,800;0,900;1,900&display=swap';
    document.head.appendChild(l);
  }
}
window.LCDesigns = { has: (t) => TYPES.includes(t), render, applyBrand };
})();
