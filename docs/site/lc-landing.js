
{
const CFG={repo:"https://github.com/dieginmachin/lead-canvas",booking:"https://calendar.notion.com/meet/diegogarza/intro-call"};
const q=(s,r)=>(r||document).querySelector(s),qa=(s,r)=>[...(r||document).querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait=ms=>new Promise(r=>setTimeout(r,reduce?0:ms));
const ss={get(k){try{return sessionStorage.getItem(k)}catch(e){return null}},set(k,v){try{sessionStorage.setItem(k,v)}catch(e){}}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const AG=['lib','est','cop','mak','rev'];
const bot=(k,s,d)=>'<span class="bot '+k+'" style="--s:'+s+';--d:'+(d||0)+'s"><i class="eye"></i><i class="eye"></i></span>';
q('#heroBots').innerHTML=AG.map((a,i)=>bot(a,.62,-i*1.1)).join('');
q('#planBots').innerHTML=AG.map((a,i)=>bot(a,.34,-i)).join('');
/* run fn once, the first time el is in view */
function once(el,fn,th){if(!el)return;if(reduce){fn();return}const o=new IntersectionObserver(es=>{if(es[0].isIntersecting){o.disconnect();fn()}},{threshold:th||.35});o.observe(el)}
/* run an async step repeatedly, only while el is in view */
function whileVisible(el,step){let on=false,run=false;new IntersectionObserver(es=>{on=es[0].isIntersecting;if(on&&!run)go()},{threshold:.25}).observe(el);async function go(){run=true;while(on){await step(()=>on)}run=false}}

/* ---------- prompt ---------- */
function promptText(site){site=site||'theirbrand.com';return 'Set up Lead Canvas ('+CFG.repo+') and make a lead magnet for '+site+'.\n\n'+
'1. Clone the repo, run `node scripts/install-skill.mjs`, and fill canvas.config.json with my studio name, website and booking link (ask me for them). If Node 18+ or Chrome is missing, help me install it.\n'+
'2. Use the lead-canvas skill on '+site+'. I\'m the studio: ask me which email to subscribe with.\n'+
'3. Follow DESIGN.md in the repo. Write the design brief, then gather references: emails from 3 to 5 other brands in the same space, plus '+site+'\'s own emails. Show me what you\'re taking from each.\n'+
'4. Design the 3 emails from the brief, not from a stock template, and do 2 to 3 rounds. After each round, show me the screenshots, the scores and what you changed.\n'+
'5. At the end, build the same designs in Figma as editable frames (auto layout, real text, brand styles) and give me the link. Ask me to connect Figma if it isn\'t.\n'+
'6. To publish, help me fork the repo and turn on GitHub Pages. Ask me before you push anything.'}
const promptHTML=site=>esc(promptText(site)).replace(/^(\d\.)/gm,'<span class="h">$1</span>').replace(/`([^`]+)`/g,'<span class="k">$1</span>');
q('#promptHero').innerHTML=promptHTML();
document.addEventListener('click',e=>{const b=e.target.closest('[data-copy]');if(!b)return;const t=promptText(b.dataset.copy==='mine'?(ss.get('lc_site')||''):'');const ok=()=>{b.textContent='Copied';b.classList.add('ok');setTimeout(()=>{b.textContent='Copy';b.classList.remove('ok')},1800)};
  if(navigator.clipboard)navigator.clipboard.writeText(t).then(ok,()=>{fb(t);ok()});else{fb(t);ok()}});
function fb(t){const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();try{document.execCommand('copy')}catch(e){}a.remove()}

/* ---------- reveals: once ---------- */
const rio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');rio.unobserve(e.target)}}),{threshold:.12});
qa('.rv').forEach(el=>rio.observe(el));
qa('[data-once]').forEach(el=>once(el,()=>el.classList.add('go')));

/* ---------- opt-in ---------- */
let plan='free',step=0;
const card=q('#get'),qs=qa('.q',card),bars=qa('#prog i');
function setPlan(p){plan=p;q('#fPlan').value=p;qa('[data-seg]').forEach(b=>b.classList.toggle('on',b.dataset.seg===p));q('#goBtn').textContent=p==='setup'?'Continue':'Get my prompt'}
qa('[data-seg]').forEach(b=>b.onclick=()=>setPlan(b.dataset.seg));
qa('[data-plan]').forEach(a=>a.addEventListener('click',()=>setPlan(a.dataset.plan)));
qa('[data-focus]').forEach(a=>a.addEventListener('click',()=>setTimeout(()=>{const i=q('.q.on input',card);if(i&&innerWidth>900)i.focus({preventScroll:true})},600)));
function show(n){step=n;qs.forEach(x=>x.classList.toggle('on',+x.dataset.q===n));bars.forEach((d,i)=>d.classList.toggle('on',i<=n));q('#prog').style.display=n>2?'none':'flex';q('.seg',card).style.display=n>2?'none':'inline-flex';
  const i=q('.q.on input',card);if(i&&innerWidth>900)setTimeout(()=>i.focus({preventScroll:true}),60)}
const clean=v=>v.trim().replace(/^https?:\/\//i,'').replace(/^www\./i,'').replace(/[\/?#].*$/,'').toLowerCase();
function bad(n,msg){q('#e'+n).textContent=msg;q('#f'+n).classList.add('bad');return false}
function valid(n){q('#e'+n).textContent='';q('#f'+n).classList.remove('bad');
  if(n===0){const v=clean(q('#site').value);if(!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(v))return bad(0,'Just the domain, like theirbrand.com');q('#site').value=v;return true}
  if(n===1){if(!q('#fn').value.trim())return bad(1,'Just your first name.');return true}
  if(n===2){if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(q('#em').value.trim()))return bad(2,'That email doesn\'t look right.');return true}}
function siteIn(site){const slug=site.split('.')[0];q('#urlSlug').textContent=slug;q('#gSite').textContent=site;q('.n-lead .fav').textContent=slug[0].toUpperCase();
  q('#ask1').innerHTML='<label for="fn">Nice. Who\'s the studio pitching '+esc(site)+'?</label>'}
function advance(){if(!valid(step))return;
  if(step===0)siteIn(q('#site').value);
  if(step===1){const nm=q('#fn').value.trim().split(' ')[0];q('#ask2').innerHTML='<label for="em">Great to meet you, '+esc(nm)+'. Where should we send it?</label>'}
  show(step+1)}
qa('[data-next]').forEach(b=>b.onclick=advance);
qa('[data-back]').forEach(b=>b.onclick=()=>show(Math.max(0,step-1)));
qa('.q input',card).forEach(i=>i.addEventListener('keydown',e=>{if(e.key==='Enter'&&step<2){e.preventDefault();advance()}}));
qa('[data-sug]').forEach(b=>b.onclick=()=>{q('#site').value=b.dataset.sug;advance()});
q('#optin').addEventListener('submit',e=>{
  if(!valid(2)){e.preventDefault();return}
  const name=q('#fn').value.trim().split(' ')[0],site=q('#site').value;
  ss.set('lc_name',name);ss.set('lc_site',site);ss.set('lc_plan',plan);
  if(window.CfSdk)return; // ClickFunnels posts first-name, email, lc_site, lc_plan and goes to the kit page
  e.preventDefault();
  q('#promptMine').innerHTML=promptHTML(site);
  q('#doneAsk').textContent=plan==='setup'?'Let\'s set it up, '+name+'.':'Your prompt is ready, '+name+'.';
  q('#doneHint').textContent=plan==='setup'?'Pick a time below. Your prompt for '+site+' is here so we can start from it.':'Written for '+site+'. Open Claude Code, paste it, answer its questions.';
  q('#dRow').innerHTML=plan==='setup'?'<a class="btn g" href="'+esc(CFG.booking)+'" target="_blank" rel="noopener">Pick my setup time · $100</a>':'<a class="btn o" href="#pricing">Rather do it with me? $100</a>';
  show(3);qa('#heroBots .bot').forEach((b,i)=>setTimeout(()=>{b.classList.remove('hop');void b.offsetWidth;b.classList.add('hop')},i*90));
});

/* ---------- product window: intro once, then the real frames ---------- */
const TABS=[['Overview','lib','Librarian read the site: 10 products',[6,8]],['Welcome audit','cop','Copy marked 4 issues',[44,30]],['Flows','est','Strategist built 6 flows',[20,46]],['Calendar','est','Strategist planned 30 campaigns',[48,22]],['Klaviyo','mak','Maker set up the flow (mockup)',[30,56]],['90-day plan','rev','Reviewer checked every claim',[52,40]]];
const imgs=qa('#screen img'),tabs=q('#wtabs'),pin=q('#pin'),scr=q('#screen');let cur=0,hold=false;
tabs.innerHTML=TABS.map((t,i)=>'<button type="button" role="tab"'+(i?'':' class="on"')+'>'+t[0]+'</button>').join('');
const tbs=qa('button',tabs);
function goTab(i){cur=i;imgs.forEach((m,j)=>m.classList.toggle('on',j===i));tbs.forEach((b,j)=>{b.classList.toggle('on',j===i);b.style.setProperty('--p','0%')});
  const t=TABS[i];q('#pinBot').className='bot '+t[1];q('#pinTx').textContent=t[2];pin.style.opacity=1;
  pin.style.transform='translate('+Math.round(scr.clientWidth*t[3][0]/100)+'px,'+Math.round(scr.clientHeight*t[3][1]/100)+'px)'}
tbs.forEach((b,i)=>b.onclick=()=>{hold=true;goTab(i)});
scr.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')hold=true});scr.addEventListener('pointerleave',()=>hold=false);
let introDone=false,introRun=false;
async function playIntro(){if(introRun)return;introRun=true;const it=q('#intro'),rows=qa('.irow',it);it.style.transition='none';it.classList.remove('out','s2');rows.forEach(r=>r.classList.remove('ok'));pin.style.opacity=0;void it.offsetWidth;it.style.transition='';
  await wait(300);it.classList.add('s2');await wait(700);for(const r of rows){await wait(420);r.classList.add('ok')}await wait(900);it.classList.add('out');await wait(800);goTab(0);introDone=true;introRun=false}
if(reduce){q('#intro').classList.add('out');goTab(0);introDone=true}
else{once(q('#win'),playIntro,.4);
  whileVisible(q('#win'),async alive=>{if(!introDone){await wait(400);return}const D=4800;let t=0;
    while(alive()&&t<D){await wait(100);if(hold)continue;t+=100;tbs[cur].style.setProperty('--p',(t/D*100)+'%')}
    if(alive()&&!hold)goTab((cur+1)%TABS.length)})}
q('#replay').onclick=()=>{introDone=false;playIntro()};
addEventListener('resize',()=>{if(introDone)goTab(cur)});

/* ---------- crew graph: connectors drawn once ---------- */
function drawGraph(){const g=q('#graph'),svg=q('#gsvg');if(getComputedStyle(svg).display==='none')return;const R=g.getBoundingClientRect(),p=el=>{const r=el.getBoundingClientRect();return{x:r.left-R.left+r.width/2,t:r.top-R.top,b:r.bottom-R.top}};
  const L=p(q('#nLead')),T=p(q('#nTask')),d=['M'+L.x+' '+L.b+' L'+T.x+' '+T.t];
  qa('[data-ag]').forEach(a=>{const A=p(a),my=(T.b+A.t)/2;d.push('M'+T.x+' '+T.b+' C'+T.x+' '+my+' '+A.x+' '+my+' '+A.x+' '+A.t)});
  svg.innerHTML=d.map(x=>'<path d="'+x+'"/>').join('')+'<circle cx="'+T.x+'" cy="'+T.b+'" r="4.5"/><circle cx="'+L.x+'" cy="'+L.b+'" r="4.5"/>';
  qa('path',svg).forEach(pa=>pa.style.setProperty('--len',Math.ceil(pa.getTotalLength())))}
drawGraph();addEventListener('resize',drawGraph);
qa('[data-ag]').forEach((a,i)=>a.style.transitionDelay=(.5+i*.1)+'s');
once(q('#graph'),async()=>{q('#graph').classList.add('go');await wait(1500);
  for(const a of qa('[data-ag]')){for(const s of qa('.outs span',a)){s.classList.add('on');await wait(140)}await wait(80)}
  await wait(600);qa('.outs span').forEach(s=>s.classList.remove('on'))},.3);

/* ---------- builds (each plays once) ---------- */
const FL=[['Bienvenida',6,0],['Rutina minoxidil',6,0],['Lista de espera 20%',5,0],['Carrito abandonado',3,1],['Recompra pomadas',2,1],['Recuperación',3,1]];
q('#flRows').innerHTML=FL.map((f,r)=>'<div class="flr'+(f[2]?' lk':'')+'"><span class="nm">'+f[0]+'</span>'+Array.from({length:f[1]},(_,i)=>'<span class="nd" style="transition-delay:'+(r*.12+i*.05)+'s"></span>').join('')+(f[2]?'<span class="lock">locked · call</span>':'')+'</div>').join('');
const CT='seslsesleseslsesleseslseslesle';
q('#calG').innerHTML=Array.from({length:30},()=>'<span class="cl"></span>').join('');
once(q('.a4'),async()=>{const c=qa('#calG .cl');for(let i=0;i<30;i++){c[i].classList.add(CT[i]);await wait(35)}await wait(600);for(let i=9;i<30;i++)c[i].classList.add('lk');q('#calC').textContent='9 visible · 21 for the call'});
once(q('.a7'),async()=>{q('.a7').classList.add('go');for(const m of qa('.a7 .pm')){await wait(600);m.classList.add('on')}});
once(q('.a8'),async()=>{const v=q('.a8'),c=q('#leadC'),s=qa('.slots span',v)[1];await wait(300);const a=s.getBoundingClientRect(),b=v.getBoundingClientRect();
  c.style.transform='translate('+Math.round(a.left-b.left+a.width*.45)+'px,'+Math.round(a.top-b.top+a.height*.6)+'px)';await wait(1400);s.classList.add('on')});

/* ---------- why: 37 + cold email (once, replayable) ---------- */
const PAL=['#14ae5c','#9747ff','#f24822','#0d99ff','#ffcd29','#e2161e','#c9a45c','#4fbfa8'];
q('#g37').innerHTML=Array.from({length:40},(_,i)=>'<span class="g" style="--c:'+PAL[(i*3)%8]+(i>=37?';visibility:hidden':'')+'"></span>').join('');
let r37=0;async function run37(){const me=++r37,g=qa('#g37 .g').slice(0,37),c=q('#c37 span');g.forEach(x=>x.classList.remove('on'));for(let i=0;i<37;i++){if(me!==r37)return;g[i].classList.add('on');c.textContent=i+1;await wait(Math.max(28,110-i*3))}}
const COLD='Hi Sam, I subscribed to your list and read your welcome email. Instead of an audit, I built you this:';
let rc=0;async function runCold(){const me=++rc,t=q('#coldTx'),l=q('#coldLink'),o=q('#coldOpen');l.classList.remove('on');o.classList.remove('on');
  if(reduce){t.textContent=COLD;l.classList.add('on');return}t.textContent='';const w=COLD.split(' ');for(let i=1;i<=w.length;i++){if(me!==rc)return;t.textContent=w.slice(0,i).join(' ');await wait(60)}await wait(400);if(me!==rc)return;l.classList.add('on');await wait(1300);if(me!==rc)return;o.classList.add('on')}
once(q('#v37'),run37,.4);once(q('#vCold'),runCold,.4);
qa('[data-rp]').forEach(b=>b.onclick=()=>b.dataset.rp==='v37'?run37():runCold());

/* ---------- design guide (once) ---------- */
const REFC=[['#f4d6c8','#c2410c'],['#d9e8ff','#1d4ed8'],['#efe3ff','#7c3aed'],['#dff3e6','#15803d']];
{const v=q('#gRef');v.insertAdjacentHTML('beforeend',REFC.map(c=>'<div class="ref"><u style="background:'+c[0]+'"></u><s></s><s style="width:60%"></s><s></s><em style="background:'+c[1]+'"></em></div>').join('')+'<span class="take">Taking: the cut-out hero</span>');
  const set=spread=>{const W=v.clientWidth,H=v.clientHeight;qa('.ref',v).forEach((d,i)=>{const p=spread?[[16,14,-6],[W-90,14,5],[24,H-118,4],[W-94,H-118,-5]][i]:[W/2-62+i*16,H/2-64+(i%2)*6,[-6,2,-2,5][i]];d.style.transform='translate('+p[0]+'px,'+p[1]+'px) rotate('+p[2]+'deg)'})};
  set(true);let stacked=false;addEventListener('resize',()=>set(!stacked));once(v,()=>setTimeout(()=>{stacked=true;set(false);v.classList.add('go')},200))}
const RR=[{u:'height:40px;background:#d6d3cc',s:['70%','70%','70%'],em:'width:60%;background:#b9b6ae',n:'on-brand 2 · hierarchy 2'},{u:'height:60px;background:#bfe3cf',s:['90%','55%','70%'],em:'width:55%;background:#2FB36F',n:'on-brand 4 · hierarchy 3'},{u:'height:74px;background:linear-gradient(135deg,#2FB36F,#14ae5c)',s:['95%','60%','40%'],em:'width:70%;height:18px;background:#121110',n:'on-brand 5 · hierarchy 4 ✓'}];
function rdSet(k){const rd=q('#rd'),r=RR[k];q('u',rd).setAttribute('style',r.u);qa('s',rd).forEach((s,i)=>s.style.width=r.s[i]);q('em',rd).setAttribute('style',r.em);qa('#gRnd .vers i').forEach((b,i)=>b.classList.toggle('on',i===k));q('#score').textContent=r.n}
rdSet(0);once(q('#gRnd'),async()=>{if(reduce){rdSet(2);return}for(let k=0;k<3;k++){rdSet(k);await wait(1300)}});
}
