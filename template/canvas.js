/* Lead Canvas runtime. Renders every frame from window.LEAD (leads/<slug>/lead.json),
   builds the agents' timeline from the same data, and runs the infinite canvas. */
(function () {
'use strict';
const D = window.LEAD;
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const B = D.brand, PR = D.products || {};
const prod = (id) => PR[id] || { name: id, price: '', img: '' };
const REFOLLOW_MS = D.refollowMs || 4000;

/* ---------- brand tokens + copy ---------- */
const rootStyle = document.documentElement.style;
if (window.LCDesigns) window.LCDesigns.applyBrand(B);
if (B.colors) { if (B.colors.ink) rootStyle.setProperty('--ink', B.colors.ink); if (B.colors.accent) rootStyle.setProperty('--red', B.colors.accent); if (B.colors.gold) rootStyle.setProperty('--gold', B.colors.gold); if (B.colors.bone) rootStyle.setProperty('--bone', B.colors.bone); }
$('fileName').textContent = B.name + ' · Estrategia de email';
document.querySelector('.crumb .path').textContent = ((window.STUDIO && window.STUDIO.name) || 'Email Studio') + ' / ';
document.querySelectorAll('.cta-link').forEach((a, i) => { a.href = D.cta.url; if (i === 0) a.textContent = D.cta.label || 'Agendar 30 min'; });
const nFlows = D.flows.length, nEmails = D.flows.reduce((n, f) => n + (f.locked ? (f.slots || []).length : f.steps.filter((s) => s.type === 'email').length), 0);
const nOpen = D.flows.filter((f) => !f.locked).length, nCal = D.calendar.total || 30, nCalShown = D.calendar.items.length;
$('ctaLine').textContent = 'Los ' + nFlows + ' flujos, las ' + nCal + ' campañas y todos los diseños los vemos juntos en 30 min.';
$('sideNote').textContent = 'Lo armó ' + ((window.STUDIO && window.STUDIO.name) || 'Email Studio') + ' con lo público de tu sitio' + (D.audit ? ' y tu bienvenida real' : '') + '. Con tus datos queda mucho más afinado.';

/* ---------- layout ---------- */
const flowsH = 96 + D.flows.reduce((h, f) => h + (f.locked ? 92 : 118) + 12, 0);
const f2H = (D.audit && D.audit.frameH) || 660;
const manyDesigns = D.designs.length > 3;
const row2 = 60 + Math.max(f2H, 560) + 100;
const L = {
  f1: [40, 60, 360, 500], f2: [440, 60, 800, f2H], f3: [1280, 60, 360, 500], f4: [1680, 60, 1080, 560],
  f5: [40, row2, 1600, flowsH], f6: [1680, row2, 1080, 820],
};
const row3 = Math.max(row2 + flowsH, row2 + 820) + 80;
L.f7 = [40, row3, 1000, 600]; L.f8 = [1080, row3, 1100, 400]; L.f9 = [2220, row3, 540, 340];
let H = row3 + 640;
if (manyDesigns) {
  // Designs get their own full-width gallery row; the plan moves to the top-right slot.
  L.f8 = [1680, 60, 1080, 420];
  L.f9 = [1080, row3, 540, 340];
  const gH = (D.designsH || 900);
  L.f4 = [40, row3 + 680, 2720, gH];
  H = row3 + 680 + gH + 80;
}
const W = 2800;
const world = $('world'); world.style.width = W + 'px'; world.style.height = H + 'px';

function frame(id, name, label, inner) {
  const [x, y, w, h] = L[id];
  return '<section class="frame" id="' + id + '" data-n="' + esc(name) + '" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px"><div class="fname">' + esc(label) + ' <i>' + w + '×' + h + '</i></div><div class="board">' + inner + '</div></section>';
}
const K = (k, cls, tag) => ' class="' + (cls ? cls + ' ' : '') + 'k" data-k="' + k + '"';
const logo = () => '<img src="' + esc(B.logo) + '" alt="' + esc(B.name) + '">';

/* ---------- email mocks ---------- */
function mail(d, k) {
  if (window.LCDesigns && window.LCDesigns.has(d.type)) return window.LCDesigns.render(d, { esc, prod, K, k, B, tip: typeof tip === 'function' ? tip : null });
  const kk = k ? K(k, 'mail' + (d.type === 'launch' ? ' dark' : '')) : ' class="mail' + (d.type === 'launch' ? ' dark' : '') + '"';
  const sub = (s) => (k ? K(k + s) : '');
  if (d.type === 'launch') {
    return '<article' + kk + '><div class="ann">' + esc(d.ann) + '</div><img class="heroimg" src="' + esc(prod(d.img).img) + '" alt="' + esc(prod(d.img).name) + '"><div class="mb"><span class="eb">' + esc(d.eyebrow) + '</span><h4' + sub('-h') + '>' + esc(d.title) + '</h4><span' + (k ? K(k + '-cta', 'cta gd') : ' class="cta gd"') + '>' + esc(d.cta) + '</span></div></article>';
  }
  if (d.type === 'progress') {
    const p = d.progress || { left: '', right: '', pct: 50 };
    return '<article' + kk + '><div class="mh">' + logo() + '</div><div class="mb"><span class="eb">' + esc(d.eyebrow) + '</span><h4' + sub('-h') + '>' + esc(d.title) + '</h4><img class="pimg" src="' + esc(prod(d.img).img) + '" alt="' + esc(prod(d.img).name) + '"><div' + (k ? K(k + '-pr', 'prog') : ' class="prog"') + '><div class="lb"><span>' + esc(p.left) + '</span><span>' + esc(p.right) + '</span></div><div class="tr"><i style="width:' + Number(p.pct || 50) + '%"></i></div></div><span' + (k ? K(k + '-cta', 'cta bk') : ' class="cta bk"') + '>' + esc(d.cta) + '</span></div><div class="mf">' + esc(B.name) + '</div></article>';
  }
  const ps = d.products || [];
  const grid = '<div' + (k ? K(k + '-pg', 'pg' + (ps.length % 2 === 0 ? ' two' : '')) : ' class="pg' + (ps.length % 2 === 0 ? ' two' : '') + '"') + '>' + ps.map((id) => '<div><img src="' + esc(prod(id).img) + '" alt="">' + esc(prod(id).name) + '<em>' + esc(prod(id).price) + '</em></div>').join('') + '</div>';
  return '<article' + kk + '><div class="mh">' + logo() + '</div><div class="mb"><span class="eb">' + esc(d.eyebrow) + '</span><h4' + sub('-h') + '>' + esc(d.title) + '</h4>' + (d.body ? '<p>' + esc(d.body) + '</p>' : '') + (d.code ? '<div class="code">' + esc(d.code) + '<span class="rd" style="width:50px;height:10px"></span></div>' : '') + '<span' + (k ? K(k + '-cta', 'cta') : ' class="cta"') + '>' + esc(d.cta) + '</span>' + grid + '</div></article>';
}

/* ---------- tooltips registry ---------- */
const TIPS = [];
const tip = (o) => ' data-tip="' + (TIPS.push(o) - 1) + '"';

/* ---------- frames ---------- */
let html = '';
const dg = D.diagnosis;
html += frame('f1', '01 · Diagnóstico', '01 · Diagnóstico', '<div class="dx"><div' + K('d-eb', 'eb') + '>' + esc(dg.eyebrow) + '</div><h2' + K('d-h') + '>' + dg.headlineHtml + '</h2><div class="fnd">' +
  dg.findings.map((f, i) => '<div' + K('d-' + i, 'fd') + '><span class="n">' + (i + 1) + '</span><div><b>' + esc(f.t) + '</b><span>' + esc(f.s) + '</span></div></div>').join('') +
  '</div><div' + K('d-idea', 'idea') + '><span class="eb">La idea</span><b>' + esc(dg.idea.title) + '</b><span>' + esc(dg.idea.body) + '</span></div><div' + K('d-proj', 'proj') + '><span>Ingreso proyectado por email</span><span class="rd" style="width:92px"></span></div></div>');

const A = D.audit;
if (A) {
  const P = A.proposal;
  const mini = (m, i) => {
    let body = '';
    if (m.kind === 'products') body = '<div class="rit">' + (m.products || []).map((id) => '<img src="' + esc(prod(id).img) + '" alt="">').join('') + '</div><span>' + esc(m.note || '') + '</span>';
    else if (m.kind === 'reviews') body = '<span class="stars">★★★★★</span><span class="rd" style="width:80%;height:5px"></span><span class="rd" style="width:60%;height:5px"></span><span class="bt">' + esc(m.cta || 'Ver reseñas') + '</span>';
    else body = '<div class="cd"><span>03</span><span>14</span><span>22</span></div><span class="bt">' + esc(m.cta || 'Usarlo hoy') + '</span>';
    return '<div' + K('p' + (i + 2), 'mini') + '><div class="mh">' + logo() + '</div><div class="in"><i>' + esc(m.tag) + '</i><b>' + esc(m.title) + '</b>' + body + '</div></div>';
  };
  html += frame('f2', '02 · Tu bienvenida hoy', '02 · Tu bienvenida hoy vs. propuesta',
    '<div class="au"><div' + K('a-hd', 'fh') + '><h3>' + esc(A.headline) + '</h3><small>' + esc(A.meta) + '</small></div><div class="cols"><div>' +
    '<div' + K('a-c1', 'colh') + '><b>Hoy</b><span class="tg">' + A.received + ' email' + (A.received === 1 ? '' : 's') + '</span></div>' +
    '<div' + K('a-subj', 'subj') + '>De: <b>' + esc(A.from) + '</b> · Asunto: <b>' + esc(A.subject) + '</b></div>' +
    '<div' + K('a-mail', 'their') + ' id="theirMail"><img src="' + esc(A.image) + '" alt="Correo de bienvenida actual">' + A.issues.map((s, i) => '<span class="anc" id="anc' + i + '" style="position:absolute;left:' + s.x + '%;top:' + s.y + '%;width:1px;height:1px"></span>').join('') + '</div></div>' +
    '<div class="issues">' + A.issues.map((s, i) => '<div' + K('i-' + i, 'iss') + '><span class="n">' + (i + 1) + '</span><div><b>' + esc(s.t) + '</b><span>' + esc(s.s) + '</span></div></div>').join('') + '</div>' +
    '<div class="prop"><div' + K('a-c3', 'colh') + '><b>Propuesta</b><span class="tg g">' + P.count + ' emails</span></div>' + mail(P.e1, 'p1') + '<div class="minis">' + P.minis.map(mini).join('') + '</div></div></div></div>');
}

const C = D.calendar;
let cal = '';
for (let i = 0; i < nCal; i++) {
  const it = C.items[i];
  cal += it ? '<div' + K('c' + i, 'ce ' + it.type) + tip({ tg: 'Campaña · ' + it.date, h: it.title, pv: it.angle, kv: { s: 'Venta', e: 'Educación', l: 'Lanzamiento' }[it.type] }) + '><i>' + esc(it.date) + '</i><b>' + esc(it.title) + '</b></div>' : '<div' + K('c' + i, 'ce x') + tip({ tg: 'Campaña en borrador', h: 'Se revisa en la llamada', pv: 'Título, ángulo y diseño listos para presentar.' }) + '><span class="rd"></span><span class="rd"></span></div>';
}
html += frame('f3', '03 · ' + nCal + ' campañas', '03 · ' + nCal + ' campañas', '<div class="cal"><div' + K('c-hd', 'fh') + '><h3>' + nCal + ' campañas</h3><small>' + esc(C.range) + '</small></div><div' + K('c-lg', 'legend') + '><span style="--c:var(--red)">Venta</span><span style="--c:var(--gold)">Educación</span><span style="--c:var(--ink)">Lanzamiento</span></div><div class="grid">' + cal + '</div><div' + K('c-lock', 'calock') + '>🔒 <span><b>' + (nCal - nCalShown) + ' campañas más</b> listas para revisar juntos</span></div></div>');

html += frame('f4', '04 · Diseños', manyDesigns ? '04 · Diseños en marca · re-skins de la librería de templates' : '04 · Diseños en marca', '<div class="dz">' + D.designs.map((d, i) => mail(d, 'm' + i)).join('') + '<div' + K('m-more', 'lockd') + '><div class="st"><div></div><div></div><div></div><div></div><div></div><div></div></div><div class="ov"><b>+' + (D.moreDesigns || 0) + '</b><span>diseños más, listos para revisar en la llamada</span></div></div></div>');

/* flows */
function laneHTML(f, li) {
  const head = '<div class="lb"><span>Flujo ' + (li + 1) + '</span><b>' + esc(f.name) + '</b><em>' + esc(f.goal) + '</em><span class="cnt">' + (f.locked ? (f.slots || []).length : f.steps.filter((s) => s.type === 'email').length) + ' EMAILS</span></div>';
  const trg = '<div class="trg"' + tip({ tg: 'Flujo ' + (li + 1) + ' · disparador', h: f.trigger.label, pv: f.goal, kv: f.trigger.kv ? 'Klaviyo: ' + f.trigger.kv + (f.trigger.kvFilter ? ' · ' + f.trigger.kvFilter : '') : '' }) + '><i>Disparador</i><b>' + esc(f.trigger.label) + '</b></div>';
  const w = '<span class="wire"></span>';
  if (f.locked) {
    return '<div' + K('L' + li, 'lane lk') + '>' + head + '<div class="chain">' + trg + (f.slots || []).map((s) => w + '<div class="ec"' + tip({ tg: f.name + ' · ' + s, h: 'Detalle en la llamada', pv: 'Asunto, contenido y diseño listos para revisar juntos.' }) + '><span class="th"></span><div><i>' + esc(s) + '</i><span class="rd"></span></div></div>').join('') + '</div><span class="lock">🔒 <b>Detalle</b> en la llamada</span></div>';
  }
  let ch = trg;
  f.steps.forEach((s, si) => {
    const key = 'L' + li + 's' + si;
    ch += w;
    if (s.type === 'email') ch += '<div' + K(key, 'ec') + tip({ tg: f.name + ' · ' + s.when, h: s.subject, pv: s.preview, goal: s.goal, content: s.content, kv: 'Klaviyo: Email · Smart Sending on' }) + '><span class="th"></span><div><i>' + esc(s.when) + '</i><b>' + esc(s.subject) + '</b><small>' + esc(s.preview) + '</small></div></div>';
    else if (s.type === 'delay') ch += '<div class="dl"' + tip({ tg: 'Espera', h: s.label, kv: s.kv ? 'Klaviyo: ' + s.kv : '' }) + '>' + esc(s.label) + '</div>';
    else if (s.type === 'split') ch += '<div' + K(key, 'sp') + tip({ tg: 'Condición', h: s.q, pv: s.why || '', kv: s.kv ? 'Klaviyo: Conditional split · ' + s.kv : '' }) + '><b>' + esc(s.q) + '</b><span>' + esc(s.yes) + '</span></div>';
    else if (s.type === 'exit') ch += '<div class="ex">' + esc(s.label) + '</div>';
  });
  return '<div' + K('L' + li, 'lane') + '>' + head + '<div class="chain">' + ch + '</div></div>';
}
html += frame('f5', '05 · Flujos sugeridos', '05 · Flujos sugeridos', '<div class="fls"><div' + K('fl-hd', 'fh') + '><h3>' + nFlows + ' flujos, ' + nEmails + ' emails, siempre prendidos</h3><small>' + nOpen + ' A DETALLE · ' + (nFlows - nOpen) + ' EN LA LLAMADA · PASA EL CURSOR SOBRE CADA EMAIL</small></div>' + D.flows.map(laneHTML).join('') + '</div>');

/* klaviyo flow, built from the chosen flow's steps */
const KV = D.klaviyo || {};
const kvNav = (on) => '<nav><div class="acct"><span>' + esc((B.name.match(/\b\w/g) || ['B']).slice(0, 2).join('').toUpperCase()) + '</span>' + esc(B.name) + '</div>' + ['Home', 'Campaigns', 'Flows', 'Sign-up forms', 'Audience', 'Content', 'Analytics'].map((n) => '<a' + (n === on ? ' class="on"' : '') + '><i></i>' + n + '</a>').join('') + '</nav>';
const KF = D.flows[KV.flow || 0];
let kvCol = '', kvAfter = '', afterSplit = false, kvKeys = [];
KF.steps.forEach((s, si) => {
  const key = 'kf' + si;
  let node = '';
  if (s.type === 'delay') node = '<div' + K(key, 'kd') + tip({ tg: 'Time delay', h: s.kv || s.label }) + '><i></i>' + esc(s.kv || s.label) + '</div>';
  else if (s.type === 'email') node = '<div' + K(key, 'kn em') + (si === KV.sideStep ? ' id="kfSide"' : '') + tip({ tg: 'Email · ' + s.when, h: s.subject, pv: s.preview, goal: s.goal, content: s.content }) + '><div class="ty"><i>✉</i>Email</div><b>' + esc(s.when + ' · ' + s.subject) + '</b><span class="sw">Draft</span></div>';
  else if (s.type === 'split') node = '<div' + K(key, 'kn sp') + tip({ tg: 'Conditional split', h: s.kv, pv: s.why || '' }) + '><div class="ty"><i>⑂</i>Conditional split</div><b>' + esc(s.kv) + '</b></div>';
  else return;
  kvKeys.push({ key, s });
  if (afterSplit) kvAfter += (kvAfter ? '<span class="kl"></span>' : '') + node.replace(K(key, 'kn em'), K(key, 'kn em'));
  else kvCol += (kvCol ? '<span class="kl"></span>' : '') + node;
  if (s.type === 'split') afterSplit = true;
});
const sideS = KF.steps[KV.sideStep] || KF.steps.find((s) => s.type === 'email');
const sideDesign = D.designs[sideS && sideS.design != null ? sideS.design : 0];
html += frame('f6', '06 · Klaviyo · flujo', '06 · Implementación en Klaviyo · flujo · maqueta',
  '<div class="kv">' + kvNav('Flows') + '<main><div' + K('kf-top', 'top') + '><span class="bc">Flows /<b>' + esc(KF.name) + '</b></span><span class="stp" id="kfStatus">Draft</span><span class="sp1"></span><span class="kb">Preview</span><span class="kb pr" id="kfBtn">Update status</span></div><div class="body"><div class="canvas"><div class="col">' +
  '<div' + K('kf-t', 'kn tr') + tip({ tg: 'Trigger', h: KF.trigger.kv, pv: KF.trigger.kvFilter }) + '><div class="ty"><i>⚡</i>Trigger</div><b>' + esc(KF.trigger.kv) + '</b><span>' + esc(KF.trigger.kvFilter || '') + '</span></div><span class="kl"></span>' + kvCol +
  (afterSplit ? '<span class="kl"></span><div' + K('kf-br', 'br') + '><div><span class="tag">YES</span>' + kvAfter + '</div><div><span class="tag">NO</span><span class="kend">Exit</span></div></div>' : '') +
  '</div></div><div' + K('kf-side', 'side') + '><h6>Email · ' + esc(sideS.when) + '</h6><div class="fld"><label>Subject line</label><div>' + esc(sideS.subject) + '</div></div><div class="fld"><label>Preview text</label><div>' + esc(sideS.preview) + '</div></div><div class="fld"><label>Sender</label><div>' + esc(KV.sender || B.name) + '</div></div><div class="tgl">Smart Sending <span></span></div><div class="tgl">UTM tracking <span></span></div><div class="thumb">' + mail(sideDesign) + '</div></div></div></main></div>');

const CP = KV.campaign;
html += frame('f7', '07 · Klaviyo · campaña', '07 · Envío de campaña en Klaviyo · maqueta',
  '<div class="kv">' + kvNav('Campaigns') + '<main style="position:relative"><div' + K('kc-top', 'top') + '><span class="bc">Campaigns /<b>' + esc(CP.name) + '</b></span><span class="stp" id="kcStatus">Draft</span><span class="sp1"></span><span class="kb" id="kcTest">Send test</span><span class="kb pr" id="kcBtn">Schedule</span></div><div class="cpg"><div class="cps">' +
  '<div' + K('kc-r', 'cpc') + '><span class="ok">✓</span><div><h6>Recipients</h6><p>' + CP.recipients.map((r) => '<span class="chipx">' + esc(r) + '</span>').join('') + (CP.exclude && CP.exclude.length ? '<br><small>Excluir:</small> ' + CP.exclude.map((r) => '<span class="chipx no">' + esc(r) + '</span>').join('') : '') + '</p></div><a>Edit</a></div>' +
  '<div' + K('kc-s', 'cpc') + '><span class="ok">✓</span><div><h6>Subject line</h6><p>' + esc(CP.subject) + '<br><small>Preview: ' + esc(CP.preview) + '</small></p></div><a>Edit</a></div>' +
  '<div' + K('kc-f', 'cpc') + '><span class="ok">✓</span><div><h6>Sender</h6><p>' + esc(KV.sender || B.name) + '</p></div><a>Edit</a></div>' +
  '<div' + K('kc-t', 'cpc') + '><span class="ok">✓</span><div><h6>Send time</h6><p>' + esc(CP.sendTime) + '<br><small>Smart Sending on · UTM tracking on</small></p></div><a>Edit</a></div>' +
  '</div><div' + K('kc-c', 'cpv') + '>' + mail(CP.design) + '</div></div><div class="toast" id="kcToast" hidden><i>✓</i><span id="kcToastTxt"></span></div></main></div>');

const PL = D.plan;
html += frame('f8', '08 · Plan de 90 días', '08 · Plan de 90 días', '<div class="pl"><div' + K('pl-hd', 'fh') + '><h3>' + esc(PL.title) + '</h3><small>90 DÍAS</small></div><div class="months">' +
  PL.months.map((m, i) => '<div' + K('pl-m' + i, 'mo' + (m.focus ? ' focus' : '')) + '><b>' + esc(m.name) + '</b><i>' + esc(m.weeks) + '</i>' + m.items.map((t) => '<span>' + esc(t) + '</span>').join('') + '</div>').join('') +
  '</div>' + (PL.gate ? '<div' + K('pl-gate', 'gate') + '><span class="dm"></span><div><b>' + esc(PL.gate.t) + '</b><small>' + esc(PL.gate.s) + '</small></div></div>' : '') +
  '<div' + K('pl-met', 'mets') + '><em>Medimos</em>' + PL.metrics.map((m) => '<span>' + esc(m) + '</span>').join('') + '</div></div>');

html += frame('f9', '09 · En la llamada', '09 · Lo que vemos en la llamada', '<div' + K('nx', 'nx') + '><h3>Lo que falta, lo vemos juntos en 30 min</h3><ul>' + D.next.map((t) => '<li>' + esc(t) + '</li>').join('') + '</ul><a href="' + esc(D.cta.url) + '" target="_blank" rel="noopener">Agendar llamada</a></div>');

world.innerHTML = html;

/* ---------- Klaviyo states ---------- */
function setKF(live) { $('kfStatus').textContent = live ? 'Live' : 'Draft'; $('kfStatus').classList.toggle('live', live); document.querySelectorAll('#f6 .sw').forEach((s) => { s.textContent = live ? 'Live' : 'Draft'; s.classList.toggle('live', live); }); $('kfBtn').className = 'kb ' + (live ? 'ok' : 'pr'); $('kfBtn').textContent = live ? '✓ Live' : 'Update status'; }
function setKC(state) {
  const st = $('kcStatus'), t = $('kcToast');
  if (state === 'test') { $('kcTest').textContent = '✓ Test sent'; t.hidden = false; $('kcToastTxt').textContent = 'Test email sent to the team inbox'; }
  if (state === 'sch') { st.textContent = 'Scheduled'; st.className = 'stp sch'; $('kcBtn').className = 'kb ok'; $('kcBtn').textContent = '✓ Scheduled'; t.hidden = false; $('kcToastTxt').textContent = 'Campaign scheduled · ' + CP.sendTime.split(' · ').slice(0, 2).join(' · '); }
  if (state === 'reset') { st.textContent = 'Draft'; st.className = 'stp'; $('kcBtn').className = 'kb pr'; $('kcBtn').textContent = 'Schedule'; $('kcTest').textContent = 'Send test'; t.hidden = true; }
}

/* ---------- timeline, generated from the data ---------- */
const S = [];
const st = (a, keys, log, o) => S.push(Object.assign({ a, ks: [].concat(keys), log }, o || {}));
const join = (a) => S.push({ a, join: 1, log: 'entró al archivo' });
join('lib');
st('lib', 'd-eb', dg.source || 'leyó ' + B.domain, { layer: 'Fuente' });
const fAg = ['lib', 'lead', 'lib', 'lead'];
const fShow = (i) => st(fAg[i % 4], 'd-' + i, dg.findings[i].log || 'marcó: ' + dg.findings[i].t, { layer: 'Hallazgo ' + (i + 1) });
fShow(0);
if (A) {
  st('lib', 'a-hd', 'se suscribió para ver la bienvenida real', { say: 'Suscribiéndome…', layer: 'Auditoría' });
  st('lib', ['a-c1', 'a-subj', 'a-mail'], 'recibió ' + A.received + ' correo' + (A.received === 1 ? '' : 's') + ': “' + A.subject + '”', { sel: 'a-mail', say: 'Llegó ' + A.received + ' email' + (A.received === 1 ? '' : 's') });
  join('lead');
  A.issues.forEach((s, i) => st('lead', 'i-' + i, 'marcó: ' + s.t.charAt(0).toLowerCase() + s.t.slice(1), { mk: i, layer: 'Nota ' + (i + 1) }));
} else join('lead');
for (let i = 1; i < dg.findings.length; i++) fShow(i);
join('copy');
st('copy', 'd-h', 'escribió el gancho del diagnóstico', { say: 'Gancho listo', layer: 'Gancho' });
st('lead', 'd-idea', 'definió la idea central', { say: 'Esta es la idea', layer: 'Idea central' });
st('lead', 'd-proj', 'calculó la proyección (oculta en esta muestra)');
join('maker');
if (A) {
  st('maker', ['a-c3', 'p1'], 'rediseñó el E1 en la marca del sitio', { sel: 'p1', say: 'E1 en marca', layer: 'E1 propuesto' });
  A.proposal.minis.forEach((m, i) => st('copy', 'p' + (i + 2), 'escribió ' + m.tag.split(' · ')[0] + ': ' + m.title.toLowerCase()));
}
st('lead', 'fl-hd', 'abrió el mapa: ' + nFlows + ' flujos, ' + nEmails + ' emails', { layer: 'Flujos' });
D.flows.forEach((f, li) => {
  if (f.locked) return;
  const keys = [];
  f.steps.forEach((s, si) => { if (s.type === 'email' || s.type === 'split') keys.push({ k: 'L' + li + 's' + si, s }); });
  st('lead', 'L' + li, 'creó el flujo ' + f.name + ': ' + f.trigger.label.toLowerCase(), { layer: f.name });
  keys.forEach((x, j) => {
    const a = x.s.type === 'split' ? 'lead' : (j % 2 ? 'copy' : 'lead');
    st(a, x.k, x.s.type === 'split' ? 'agregó la condición: ' + x.s.q + ' ' + x.s.yes.toLowerCase() : 'escribió “' + x.s.subject + '” (' + x.s.when.toLowerCase() + ')', x.s.design != null && li === (KV.flow || 0) ? { say: x.s.when + ' clave' } : null);
  });
});
const locked = D.flows.map((f, i) => f.locked ? 'L' + i : null).filter(Boolean);
if (locked.length) st('lead', locked, 'dejó ' + locked.length + ' flujos más para la llamada', { sel: locked[0] });
st('copy', ['c-hd', 'c-lg'], 'abrió el calendario: venta, educación y lanzamiento', { sel: 'c-hd', layer: 'Calendario' });
for (let i = 0; i < nCalShown; i += 3) st('copy', [0, 1, 2].map((d) => 'c' + (i + d)).filter((k, d) => i + d < nCalShown), 'escribió ' + C.items.slice(i, i + 3).map((x) => x.title.toLowerCase()).join(', '));
st('copy', Array.from({ length: nCal - nCalShown }, (_, i) => 'c' + (nCalShown + i)).concat(['c-lock']), 'dejó ' + (nCal - nCalShown) + ' campañas más en borrador', { sel: 'c-lock' });
const dTitle = (d) => d.title || String(d.titleHtml || '').replace(/<[^>]+>/g, '');
D.designs.forEach((d, i) => st('maker', ['m' + i, 'm' + i + '-h', 'm' + i + '-cta', 'm' + i + '-pg', 'm' + i + '-pr'], 'diseñó “' + dTitle(d) + '”' + (d.ref ? ' sobre el template ' + d.ref : ' en marca'), { sel: 'm' + i, layer: 'Email · ' + dTitle(d) }));
st('maker', 'm-more', 'apiló ' + (D.moreDesigns || 0) + ' diseños más para la llamada');
st('maker', ['kf-top', 'kf-t'], 'creó el flujo en Klaviyo: ' + KF.trigger.kv + (KF.trigger.kvFilter ? ' · ' + KF.trigger.kvFilter : ''), { sel: 'kf-t', say: 'Conectando Klaviyo', layer: 'Klaviyo · flujo' });
for (let i = 0; i < kvKeys.length; i += 2) {
  const grp = kvKeys.slice(i, i + 2);
  const hasSplit = grp.find((g) => g.s.type === 'split');
  const ks = grp.map((g) => g.key); if (hasSplit) ks.push('kf-br');
  const em = grp.filter((g) => g.s.type === 'email').map((g) => g.s.when.toLowerCase());
  st(hasSplit ? 'lead' : 'maker', ks, hasSplit ? 'configuró el split: ' + hasSplit.s.kv : (em.length ? 'agregó los emails de ' + em.join(' y ') + ' con sus esperas' : 'agregó las esperas'), { sel: grp[grp.length - 1].key });
}
st('copy', 'kf-side', 'cargó asunto y preview de ' + sideS.when.toLowerCase());
join('rev');
st('rev', 'kf-side', 'revisó el flujo: asuntos, esperas y precios OK', { sel: 'kfSide', pin: ['kfSide', 'Asunto y precio iguales al sitio'] });
st('lead', 'kf-top', 'puso el flujo ' + KF.name + ' en Live', { sel: 'kfBtn', fx: () => setKF(true), say: 'Live' });
st('copy', ['kc-top', 'kc-r'], 'armó la campaña “' + CP.name + '” y sus exclusiones', { sel: 'kc-r', layer: 'Klaviyo · campaña' });
st('copy', ['kc-s', 'kc-f'], 'escribió asunto y preview', { sel: 'kc-s' });
st('maker', 'kc-c', 'cargó el diseño en la campaña');
st('rev', 'kc-t', 'mandó envío de prueba al equipo', { sel: 'kcTest', fx: () => setKC('test'), say: 'Probando' });
st('rev', 'kc-c', 'aprobó la prueba: links y precios correctos', { pin: ['kc-c', 'Links y precios OK en móvil', 1] });
st('lead', 'kc-top', 'programó la campaña: ' + (CP.sendShort || CP.sendTime), { sel: 'kcBtn', fx: () => setKC('sch'), say: 'Programada' });
st('lead', 'pl-hd', 'abrió el plan de 90 días', { layer: 'Plan 90 días' });
PL.months.forEach((m, i) => st(i % 2 ? 'copy' : 'lead', 'pl-m' + i, 'planeó ' + m.name.toLowerCase(), m.focus ? { say: 'Mes clave' } : null));
if (PL.gate) st('lead', 'pl-gate', 'puso la condición: ' + PL.gate.t.toLowerCase());
st('rev', 'pl-met', 'definió cómo medimos: ' + PL.metrics.length + ' métricas');
st('lead', 'nx', 'dejó lista la agenda para la llamada', { done: 1, layer: 'Siguiente paso' });

const IDLE = [
  ['rev', 'revisó el calendario: sin fechas repetidas', 'c-hd'],
  ['copy', 'probó 3 asuntos para ' + sideS.when.toLowerCase(), 'kfSide'],
  ['maker', 'exportó el E1 propuesto a Klaviyo', A ? 'p1' : 'm0'],
  ['lib', 'guardó los precios del catálogo en la biblioteca', 'd-eb'],
  ['lead', 'ordenó los flujos por impacto', 'fl-hd'],
  ['rev', 'revisó los diseños en móvil', 'm-more'],
  ['lead', 'ajustó el plan de 90 días', 'pl-m1'],
  ['copy', 'afinó el gancho del diagnóstico', 'd-h'],
];

/* ---------- agents ---------- */
const AG = {
  lib: { n: 'Librarian', c: 'var(--c-lib)', h: '#14ae5c', i: 'L', r: 'Lee la marca' },
  lead: { n: 'Estratega', c: 'var(--c-lead)', h: '#9747ff', i: 'E', r: 'Arma la estrategia' },
  copy: { n: 'Copy', c: 'var(--c-copy)', h: '#f24822', i: 'C', r: 'Escribe' },
  maker: { n: 'Maker', c: 'var(--c-maker)', h: '#0d99ff', i: 'M', r: 'Diseña' },
  rev: { n: 'Reviewer', c: 'var(--c-rev)', h: '#ffcd29', i: 'R', r: 'Revisa' },
};
const cv = $('cv'), logEl = $('log'), avs = $('avs'), layers = $('layers');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const curs = {}, sels = {};
for (const id in AG) {
  const g = AG[id];
  const a = document.createElement('div'); a.className = 'av off'; a.dataset.a = id; a.style.background = g.c; a.innerHTML = g.i + '<span class="tip2" style="display:none"></span>'; a.title = g.n + ' · ' + g.r; avs.appendChild(a);
  const c = document.createElement('div'); c.className = 'cur'; c.dataset.a = id;
  c.innerHTML = '<svg width="20" height="22" viewBox="0 0 18 20"><path d="M1 1l15 8.2-6.6 1.3-3.7 7.3z" fill="' + g.h + '" stroke="#fff" stroke-width="1.3" stroke-linejoin="round"/></svg><span class="tag" style="background:' + g.c + '">' + g.n + '<span class="say"></span></span>';
  c.style.left = (400 + Math.random() * 1600) + 'px'; c.style.top = '-80px'; world.appendChild(c); curs[id] = c;
  const s = document.createElement('div'); s.className = 'sel'; s.style.borderColor = g.c; s.innerHTML = '<b style="border-color:' + g.c + '"></b><b style="border-color:' + g.c + '"></b><b style="border-color:' + g.c + '"></b><b style="border-color:' + g.c + '"></b><span class="sz" style="background:' + g.c + ';' + (id === 'rev' ? 'color:#111' : '') + '"></span>';
  world.appendChild(s); sels[id] = s;
}
if (D.contact && D.contact.initials) { const you = document.createElement('div'); you.className = 'av'; you.style.background = '#555'; you.textContent = D.contact.initials; you.title = (D.contact.name || 'Tú') + ' · viendo'; avs.appendChild(you); }

/* ---------- camera ---------- */
let cam = { x: 0, y: 0, z: .4 }, follow = true, camFrame = null, lastFrame = null, done = false, refollowT = null;
function applyCam(anim) { world.style.transition = anim ? 'transform .95s cubic-bezier(.45,.05,.2,1)' : 'none'; world.style.transform = 'translate(' + cam.x + 'px,' + cam.y + 'px) scale(' + cam.z + ')'; $('zoom').textContent = Math.round(cam.z * 100) + '%'; }
function view() { const mob = innerWidth <= 760; return { w: cv.clientWidth, h: cv.clientHeight, top: 56, bot: mob ? 120 : 70 }; }
function fitRect(r, anim) { const v = view(), pad = 28, aw = v.w - pad * 2, ah = v.h - v.top - v.bot; const z = Math.min(aw / r.w, ah / r.h, 1.25); cam.z = z; cam.x = (v.w - r.w * z) / 2 - r.x * z; cam.y = v.top + (ah - r.h * z) / 2 - r.y * z; applyCam(anim); }
function frameRect(f) { return { x: f.offsetLeft - 10, y: f.offsetTop - 30, w: f.offsetWidth + 20, h: f.offsetHeight + 40 }; }
function fitAll(anim) { camFrame = null; fitRect({ x: 20, y: 20, w: W - 20, h: H - 20 }, anim); }
function goFrame(f, anim) { camFrame = f; fitRect(frameRect(f), anim); document.querySelectorAll('.fr-btn').forEach((b) => b.classList.toggle('on', b.dataset.f === f.id)); }
function setFollow(on) {
  follow = on; clearTimeout(refollowT);
  $('fbtn').textContent = on ? 'Explorar libre' : 'Seguir ahora';
  if (on) { $('ftxt').textContent = done ? 'Vista general' : 'Siguiendo a los agentes'; if (done) fitAll(true); else if (lastFrame) goFrame(lastFrame, true); }
}
// Any interaction pauses following; after REFOLLOW_MS of inactivity the camera follows the agents again.
function activity() {
  if (follow) { follow = false; $('fbtn').textContent = 'Seguir ahora'; }
  $('ftxt').textContent = 'Explorando · vuelve a seguir en ' + Math.round(REFOLLOW_MS / 1000) + ' s';
  clearTimeout(refollowT); refollowT = setTimeout(() => setFollow(true), REFOLLOW_MS);
}
$('fbtn').addEventListener('click', () => { if (follow) activity(); else setFollow(true); });
function zoomAt(cx, cy, f) { const r = cv.getBoundingClientRect(), mx = cx - r.left, my = cy - r.top; const nz = Math.max(.12, Math.min(3, cam.z * f)); cam.x = mx - (mx - cam.x) * nz / cam.z; cam.y = my - (my - cam.y) * nz / cam.z; cam.z = nz; applyCam(false); }
const center = () => { const r = cv.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
$('zin').addEventListener('click', () => { activity(); zoomAt(...center(), 1.25); });
$('zout').addEventListener('click', () => { activity(); zoomAt(...center(), .8); });
$('zfit').addEventListener('click', () => { activity(); fitAll(true); });
const ptrs = new Map(); let drag = null, pinch = null, lastMove = [0, 0];
cv.addEventListener('pointerdown', (e) => {
  if (e.target.closest('a,button')) return;
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); cv.setPointerCapture(e.pointerId); activity();
  if (ptrs.size === 1) { drag = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y, moved: false }; cv.classList.add('drag'); }
  if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: cam.z }; drag = null; }
});
cv.addEventListener('pointermove', (e) => {
  if (Math.abs(e.clientX - lastMove[0]) + Math.abs(e.clientY - lastMove[1]) > 3) { lastMove = [e.clientX, e.clientY]; if (e.pointerType === 'mouse' || ptrs.size) activity(); }
  if (!ptrs.has(e.pointerId)) return;
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pinch && ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, (pinch.z * d / pinch.d) / cam.z); }
  else if (drag) { if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 4) drag.moved = true; cam.x = drag.cx + e.clientX - drag.x; cam.y = drag.cy + e.clientY - drag.y; applyCam(false); hideTip(); }
});
function up(e) { const wasDrag = drag && drag.moved; ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = null; if (ptrs.size === 0) { drag = null; cv.classList.remove('drag'); } if (!wasDrag && e.pointerType !== 'mouse') { const t = document.elementFromPoint(e.clientX, e.clientY); const el = t && t.closest('[data-tip]'); el ? showTip(el) : hideTip(); } }
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('wheel', (e) => { e.preventDefault(); activity(); hideTip(); if (e.ctrlKey || e.metaKey) zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * .01)); else { cam.x -= e.deltaX; cam.y -= e.deltaY; applyCam(false); } }, { passive: false });
document.querySelectorAll('.frame').forEach((f) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'fr-btn'; b.dataset.f = f.id; b.innerHTML = '<svg width="10" height="10" viewBox="0 0 10 10"><path d="M3 0v10M7 0v10M0 3h10M0 7h10" stroke="#9b9b9b"/></svg>' + esc(f.dataset.n); b.addEventListener('click', () => { activity(); goFrame(f, true); }); $('frames').appendChild(b); });

/* ---------- hover cards ---------- */
const tipEl = $('tip');
function showTip(el) {
  const o = TIPS[+el.dataset.tip]; if (!o) return;
  tipEl.innerHTML = '<div class="tg">' + esc(o.tg) + '</div><h6>' + esc(o.h) + '</h6>' + (o.pv ? '<div class="pv">' + esc(o.pv) + '</div>' : '') +
    ((o.goal || o.content) ? '<dl>' + (o.goal ? '<div><dt>Objetivo</dt><dd>' + esc(o.goal) + '</dd></div>' : '') + (o.content ? '<div><dt>Contenido</dt><dd><ul>' + o.content.map((c) => '<li>' + esc(c) + '</li>').join('') + '</ul></dd></div>' : '') + '</dl>' : '') +
    (o.kv ? '<div class="kvl">' + esc(o.kv) + '</div>' : '');
  const r = el.getBoundingClientRect(), c = cv.getBoundingClientRect();
  tipEl.classList.add('in');
  const tw = tipEl.offsetWidth, th = tipEl.offsetHeight;
  let x = r.left - c.left + r.width / 2 - tw / 2, y = r.bottom - c.top + 10;
  if (y + th > c.height - 8) y = r.top - c.top - th - 10;
  x = Math.max(8, Math.min(c.width - tw - 8, x)); y = Math.max(8, y);
  tipEl.style.left = x + 'px'; tipEl.style.top = y + 'px';
}
function hideTip() { tipEl.classList.remove('in'); }
world.addEventListener('mouseover', (e) => { const el = e.target.closest('[data-tip]'); if (el && !drag) showTip(el); });
world.addEventListener('mouseout', (e) => { const el = e.target.closest('[data-tip]'); if (el && !el.contains(e.relatedTarget)) hideTip(); });

/* ---------- multiplayer helpers ---------- */
function q(k) { return world.querySelector('[data-k="' + k + '"]') || document.getElementById(k); }
function pos(el) {
  if (el.closest('.thumb .mail,.cpv .mail,.thumb .x,.cpv .x') || el.closest('#theirMail')) { const r = el.getBoundingClientRect(), w = world.getBoundingClientRect(); return { x: (r.left - w.left) / cam.z, y: (r.top - w.top) / cam.z, w: r.width / cam.z, h: r.height / cam.z }; }
  let x = 0, y = 0, e = el; while (e && e !== world) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}
function moveTo(id, el, say) { const c = curs[id], p = pos(el); c.classList.add('in'); c.style.left = (p.x + Math.min(p.w * .62, p.w - 10)) + 'px'; c.style.top = (p.y + Math.min(p.h * .55, p.h - 6)) + 'px'; c.querySelector('.say').textContent = say || ''; }
function select(id, el) { const s = sels[id], p = pos(el); Object.assign(s.style, { left: p.x - 3 + 'px', top: p.y - 3 + 'px', width: p.w + 6 + 'px', height: p.h + 6 + 'px' }); s.querySelector('.sz').textContent = Math.round(p.w) + ' × ' + Math.round(p.h); s.classList.add('in'); }
let clock = 9 * 3600 + 8 * 60;
function stamp() { clock += 14 + Math.floor(Math.random() * 27); return [Math.floor(clock / 3600), Math.floor(clock % 3600 / 60), clock % 60].map((v) => String(v).padStart(2, '0')).join(':'); }
function addLog(id, txt) { const g = AG[id], li = document.createElement('div'); li.className = 'li'; li.innerHTML = '<span class="d" style="background:' + g.c + (id === 'rev' ? ';color:#111' : '') + '">' + g.i + '</span><div class="t"><b>' + g.n + '</b> ' + esc(txt) + '<div class="m"><span>' + stamp() + '</span><em>' + g.r + '</em></div></div>'; logEl.prepend(li); while (logEl.children.length > 10) logEl.lastChild.remove(); }
let joined = 0, lcount = 0;
function joinAg(id) { const a = avs.querySelector('.av[data-a="' + id + '"]'); if (a && a.classList.contains('off')) { a.classList.remove('off'); joined++; $('stAg').textContent = joined; } }
function addLayer(name, color) { const d = document.createElement('div'); d.className = 'layer'; d.innerHTML = '<i style="background:' + color + '"></i><span>' + esc(name) + '</span>'; layers.appendChild(d); lcount++; $('lcount').textContent = lcount; const p = layers.parentElement; p.scrollTop = p.scrollHeight; }
function pin(k, txt, left) { const el = q(k), p = pos(el); const d = document.createElement('div'); d.className = 'pin' + (left ? ' lft' : ''); d.style.left = (left ? p.x - 200 : p.x + p.w - 14) + 'px'; d.style.top = (p.y - 12) + 'px'; d.innerHTML = '<span class="pb">R</span><span class="bub"><b>Reviewer</b>' + esc(txt) + '</span>'; world.appendChild(d); }
function mark(i) { const el = $('anc' + i); if (!el) return; const d = document.createElement('div'); d.className = 'mk'; d.textContent = i + 1; d.style.left = el.style.left; d.style.top = el.style.top; $('theirMail').appendChild(d); }
function progress(i) { const pct = Math.round(i / S.length * 100); $('stPct').textContent = pct + '%'; $('stBar').style.width = pct + '%'; }

let timers = [], run = 0;
const wait = (ms) => new Promise((r) => timers.push(setTimeout(r, ms)));
function showAll() { world.querySelectorAll('.k').forEach((e) => e.classList.add('on')); }
function finish() { done = true; $('stTxt').textContent = 'Estrategia lista para presentar'; $('stPct').textContent = '100%'; $('stBar').style.width = '100%'; $('liveTxt').textContent = 'Listo · en vivo'; Object.values(curs).forEach((c) => c.querySelector('.say').textContent = ''); }
function reset() {
  timers.forEach(clearTimeout); timers = []; done = false;
  world.querySelectorAll('.pin,.mk').forEach((p) => p.remove());
  logEl.innerHTML = ''; layers.innerHTML = ''; lcount = 0; joined = 0; clock = 9 * 3600 + 8 * 60;
  avs.querySelectorAll('.av[data-a]').forEach((a) => a.classList.add('off'));
  Object.values(curs).forEach((c) => c.classList.remove('in')); Object.values(sels).forEach((s) => s.classList.remove('in'));
  setKF(false); setKC('reset');
  $('stTxt').textContent = 'Construyendo la estrategia…'; $('liveTxt').textContent = 'En vivo'; progress(0);
}
const VIEWS = { 'final-audit': 'f2', 'final-flows': 'f5', 'final-klaviyo': 'f6', 'final-campaign': 'f7', 'final-designs': 'f4', 'final-plan': 'f8' };
function composeFinal(h) {
  document.documentElement.classList.add('shot'); showAll();
  S.filter((s) => s.fx).forEach((s) => s.fx());
  S.filter((s) => s.log && !s.join).slice(-10).forEach((s) => addLog(s.a, s.log)); Object.keys(AG).forEach(joinAg);
  if (A) A.issues.forEach((_, i) => mark(i));
  S.filter((s) => s.pin).forEach((s) => pin(s.pin[0], s.pin[1], s.pin[2]));
  S.filter((s) => s.layer).forEach((s) => addLayer(s.layer, '#888'));
  finish();
  const f = VIEWS[h];
  if (f) { goFrame($(f), false); follow = false; $('fbtn').textContent = 'Seguir ahora'; $('ftxt').textContent = 'Vista: ' + $(f).dataset.n; } else fitAll(false);
  const sideKey = 'kfSide';
  const cast = { 'final-audit': [['lead', 'i-1'], ['maker', 'p1', 'E1 en marca'], ['copy', 'p4']], 'final-flows': [['lead', 'L1', null], ['copy', 'fl-hd'], ['rev', 'L0']], 'final-klaviyo': [['lead', 'kfBtn', 'Live'], ['maker', 'kf-t'], ['rev', sideKey]], 'final-campaign': [['lead', 'kcBtn', 'Programada'], ['copy', 'kc-s'], ['maker', 'kc-c']], 'final-plan': [['lead', 'pl-m1', 'Mes clave'], ['copy', 'pl-m0'], ['rev', 'pl-met']] }[h] || [['lib', 'd-0'], ['lead', 'L1'], ['copy', 'c-hd'], ['maker', 'kf-t'], ['rev', 'pl-met']];
  cast.forEach(([a, k, say]) => { const el = q(k); if (el) { moveTo(a, el, say); select(a, el); } });
}
async function play() {
  const my = ++run; reset();
  const h = location.hash.slice(1);
  if (h.indexOf('final') === 0 || reduce) { composeFinal(h); return; }
  document.documentElement.classList.remove('shot');
  document.documentElement.classList.add('live');
  world.querySelectorAll('.k').forEach((e) => e.classList.remove('on'));
  fitAll(false); await wait(900);
  for (let i = 0; i < S.length; i++) {
    if (my !== run) return;
    const s = S[i];
    if (s.join) { joinAg(s.a); addLog(s.a, s.log); progress(i + 1); await wait(600); continue; }
    const tgt = q(s.sel || s.ks[0]); if (!tgt) continue;
    const fr = tgt.closest('.frame'); lastFrame = fr;
    $('fdot').style.background = AG[s.a].c; if (follow) $('ftxt').textContent = 'Siguiendo a ' + AG[s.a].n;
    if (follow && fr !== camFrame) { goFrame(fr, true); await wait(1000); if (my !== run) return; }
    s.ks.forEach((k) => { const e = q(k); if (e) e.classList.add('on'); });
    moveTo(s.a, tgt, s.say);
    await wait(780); if (my !== run) return;
    select(s.a, q(s.sel || s.ks[0]));
    if (s.fx) s.fx();
    if (s.layer) addLayer(s.layer, AG[s.a].c);
    if (s.pin) pin(s.pin[0], s.pin[1], s.pin[2]);
    if (s.mk != null) mark(s.mk);
    addLog(s.a, s.log); progress(i + 1);
    await wait(s.say ? 1250 : 880);
    if (s.done) { finish(); if (follow) { $('ftxt').textContent = 'Vista general'; fitAll(true); } idle(my); return; }
  }
}
async function idle(my) {
  let j = 0;
  while (my === run) {
    await wait(3200 + Math.random() * 1400); if (my !== run) return;
    if (document.hidden) continue;
    const [id, txt, k] = IDLE[j++ % IDLE.length]; const el = q(k); if (!el) continue;
    $('fdot').style.background = AG[id].c;
    if (follow) { $('ftxt').textContent = 'Siguiendo a ' + AG[id].n; const fr = el.closest('.frame'); if (fr !== camFrame) { goFrame(fr, true); await wait(1000); if (my !== run) return; } }
    moveTo(id, el); await wait(780); if (my !== run) return; select(id, el); addLog(id, txt);
  }
}
$('replay').addEventListener('click', () => { setFollow(true); play(); });
addEventListener('resize', () => { if (follow) { camFrame ? goFrame(camFrame, false) : fitAll(false); } });
fitAll(false);
const STUDIO = window.STUDIO || { name: 'Email Studio' };
(window.LeadIntro ? window.LeadIntro.run(D, STUDIO) : Promise.resolve()).then(play);
})();
