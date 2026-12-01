
(function(){
var CFG={post:"",kit:"https://www.halloftemplates.com/lead-canvas-kit",shots:{overview:"https://statics.myclickfunnels.com/workspace/eQmRkq/image/24400937/file/3159edae328697b1201d3a30cf21b9ef.jpg",audit:"https://statics.myclickfunnels.com/workspace/eQmRkq/image/24400938/file/4132d88e9569ecde57a5e31825d66ea3.jpg",flows:"https://statics.myclickfunnels.com/workspace/eQmRkq/image/24400939/file/d216e1c3f130c566bc3793661f9e7f7c.jpg",campaign:"https://statics.myclickfunnels.com/workspace/eQmRkq/image/24400940/file/5de3462af82a2c52dc5c65c53feda747.jpg",klaviyo:"https://statics.myclickfunnels.com/workspace/eQmRkq/image/24400941/file/c554a2239f35b030b2c687f3cb2c8309.jpg",plan:"https://statics.myclickfunnels.com/workspace/eQmRkq/image/24400942/file/68df0d663aeede200c1e582ed9638bde.jpg"}};
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function q(s,r){return (r||document).querySelector(s)}
function qa(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function wait(ms){return new Promise(function(r){setTimeout(r,RM?Math.min(ms,60):ms)})}
var store={get:function(k){try{return localStorage.getItem(k)}catch(e){return null}},set:function(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
var AG={brand:['Librarian','#4fbfa8','a-brand'],lead:['Strategist','#8b5cf6','a-lead'],copy:['Copy','#f2a33a','a-copy'],maker:['Maker','#3b82f6','a-maker'],review:['Reviewer','#f26b3a','a-review']};

/* reveals */
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});
qa('.rv').forEach(function(el){io.observe(el)});

/* copy buttons */
qa('[data-copy]').forEach(function(b){b.addEventListener('click',function(){var el=q(b.getAttribute('data-copy'));var t=el.textContent.replace(/^[$>›] /gm,'');var ok=function(){b.textContent='copied';setTimeout(function(){b.textContent='copy'},1500)};var fb=function(){var r=document.createRange();r.selectNodeContents(el);var s=getSelection();s.removeAllRanges();s.addRange(r);b.textContent='⌘C'};if(navigator.clipboard)navigator.clipboard.writeText(t).then(ok,fb);else fb()})});

/* mobile cta */
var mcta=q('#mcta'),gateEl=q('#unlock');
addEventListener('scroll',function(){var g=gateEl.getBoundingClientRect();mcta.classList.toggle('show',scrollY>700&&!(g.top<innerHeight&&g.bottom>0))},{passive:true});

/* ===== HERO: live build ===== */
var cv=q('#cv'),hBrand=q('#hBrand'),prog=q('#hProg'),side=qa('#hSide span'),toast=q('#hToast'),book=q('#hBook'),booked=q('#hBooked'),crew=qa('#crew span'),avs=qa('.avs svg');
var cal=q('#hCal');for(var i=0;i<24;i++){var c=document.createElement('i');cal.appendChild(c)}
var curs={};Object.keys(AG).forEach(function(k){var d=document.createElement('div');d.className='cur';d.innerHTML='<svg viewBox="0 0 18 18" fill="'+AG[k][1]+'"><use href="#arrow"/></svg><span style="background:'+AG[k][1]+'"><svg viewBox="0 0 40 40"><use href="#'+AG[k][2]+'"/></svg>'+AG[k][0]+'</span>';d.style.opacity='0';cv.appendChild(d);curs[k]=d});
var leadCur=document.createElement('div');leadCur.className='cur';leadCur.innerHTML='<svg viewBox="0 0 18 18" fill="#121110"><use href="#arrow"/></svg><span style="background:#121110">The lead</span>';leadCur.style.opacity='0';cv.appendChild(leadCur);
function goTo(cur,el,dx,dy){var r=el.getBoundingClientRect(),b=cv.getBoundingClientRect();cur.style.opacity='1';cur.style.transform='translate('+(r.left-b.left+r.width*(dx||.6))+'px,'+(r.top-b.top+r.height*(dy||.5))+'px)'}
function say(k,t,s){q('#hToastI use').setAttribute('href','#'+AG[k][2]);q('#hToastT').innerHTML='<b>'+AG[k][0]+'</b> '+t;q('#hToastS').textContent=s;toast.classList.add('on')}
function busy(k){crew.forEach(function(c){c.classList.toggle('busy',c.getAttribute('data-a')===k)});avs.forEach(function(a){if(a.getAttribute('data-a')===k)a.classList.add('on')})}
function sel(id,c){qa('.fr',cv).forEach(function(f){f.classList.remove('sel')});if(id)q('#'+id).classList.add('sel')}
function sideOn(n){side.forEach(function(s,i){s.classList.toggle('on',i===n);if(i<n)s.classList.add('done')})}
var runId=0;
function reset(){qa('.fr',cv).forEach(function(f){f.classList.remove('on','sel')});qa('.mk',cv).forEach(function(m){m.classList.remove('on')});qa('.nd',cv).forEach(function(n){n.classList.remove('on')});qa('#hDz .mail').forEach(function(m){m.classList.remove('on')});qa('i',cal).forEach(function(c){c.className=''});side.forEach(function(s){s.className=''});avs.forEach(function(a){a.classList.remove('on')});Object.keys(curs).forEach(function(k){curs[k].style.opacity='0'});leadCur.style.opacity='0';toast.classList.remove('on');book.classList.remove('on');booked.classList.remove('on');prog.style.width='0';q('#hLive').textContent='live'}
async function build(site){
  var id=++runId;var alive=function(){return id===runId};
  reset();hBrand.textContent=site;q('#hBookedT').textContent=site.split('.')[0].replace(/^\w/,function(c){return c.toUpperCase()})+' · intro call with your studio';
  var steps=[
    ['brand','f1',0,'read '+site+': products, prices, colors','Reads the brand',function(){}],
    ['lead','f1',0,'found 4 gaps in the first purchase','Plans',function(){}],
    ['lead','f2',1,'audited the welcome email that arrived','Plans',async function(){var m=qa('#f2 .mk');for(var j=0;j<m.length;j++){if(!alive())return;m[j].classList.add('on');await wait(260)}}],
    ['copy','f3',2,'planned 30 campaigns: sales, education, launch','Writes',async function(){var cs=qa('i',cal),t=['s','e','l','e','s','','e','l','s','e','','s'];for(var j=0;j<cs.length;j++){if(!alive())return;cs[j].className=t[j%t.length];await wait(40)}}],
    ['maker','f4',3,'designed 3 emails on their palette','Designs',async function(){var m=qa('#hDz .mail');for(var j=0;j<m.length;j++){if(!alive())return;m[j].classList.add('on');await wait(260)}}],
    ['copy','f5',4,'wrote the welcome flow: 4 emails','Writes',async function(){var n=qa('#f5 .nd');for(var j=0;j<n.length;j++){if(!alive())return;n[j].classList.add('on');await wait(120)}}],
    ['lead','f6',5,'opened the 90-day plan','Plans',function(){}],
    ['review','f2',6,'checked links and prices','Reviews',function(){}]
  ];
  for(var s=0;s<steps.length;s++){
    if(!alive())return;var st=steps[s],k=st[0],f=q('#'+st[1]);
    busy(k);sideOn(st[2]);f.classList.add('on');sel(st[1]);goTo(curs[k],f,.55+Math.random()*.3,.4+Math.random()*.4);
    Object.keys(curs).forEach(function(o){if(o!==k&&curs[o].style.opacity==='1'){var any=qa('.fr.on',cv);goTo(curs[o],any[Math.floor(Math.random()*any.length)],Math.random(),Math.random())}});
    say(k,st[3],st[4]);await st[5]();prog.style.width=Math.round((s+1)/steps.length*100)+'%';await wait(1250);
  }
  if(!alive())return;
  sel(null);toast.classList.remove('on');busy(null);sideOn(7);q('#hLive').textContent='ready';
  await wait(400);book.classList.add('on');leadCur.style.opacity='1';leadCur.style.transform='translate(20px,'+(cv.clientHeight-20)+'px)';await wait(700);
  var btn=q('#hBookBtn');goTo(leadCur,btn,.5,.6);await wait(1300);if(!alive())return;
  btn.classList.add('press');await wait(220);btn.classList.remove('press');book.classList.remove('on');booked.classList.add('on');
  await wait(3600);if(!alive())return;
  var next=['northroast.co','glowlab.mx','oaktea.com'];var cur=next.indexOf(site);build(next[(cur+1)%next.length]);
}
var started=false;
var hIO=new IntersectionObserver(function(es){if(es[0].isIntersecting&&!started){started=true;build('northroast.co')}});hIO.observe(q('#app'));
q('#tryForm').addEventListener('submit',function(e){e.preventDefault();var v=q('#site').value.trim().replace(/^https?:\/\//,'').replace(/\/.*$/,'').toLowerCase();if(!v)v='theirbrand.com';if(v.indexOf('.')<0)v+='.com';started=true;build(v.slice(0,40));if(innerWidth<960)q('#app').scrollIntoView({behavior:'smooth',block:'center'})});
qa('.or button').forEach(function(b){b.addEventListener('click',function(){q('#site').value=b.getAttribute('data-site');started=true;build(b.getAttribute('data-site'))})});

/* ===== scenes: replay on view ===== */
var bc=q('#bigcal');var CT=['s','e','','l','e','s','','e','l','','s','e','s','','l','e','','s','e','l','s','lk','lk','lk','lk','lk','lk','lk'];CT.forEach(function(){bc.appendChild(document.createElement('i'))});
function sceneExtra(sc){
  if(sc.getAttribute('data-scene')==='cal'){var cs=qa('i',bc);cs.forEach(function(c){c.className=''});cs.forEach(function(c,j){setTimeout(function(){c.className=CT[j]},RM?0:120+j*45)})}
  if(sc.getAttribute('data-scene')==='read'){var sk=q('.sk',sc),pts=sk.getAttribute('data-path').split('|'),j=0;(function mv(){if(!sc.classList.contains('play'))return;var p=pts[j%pts.length].split(',');sk.style.transform='translate('+(sc.clientWidth*p[0]/100)+'px,'+(sc.clientHeight*p[1]/100)+'px)';j++;setTimeout(mv,1300)})()}
}
qa('.scene').forEach(function(sc){var t=null;var o=new IntersectionObserver(function(es){var e=es[0];if(e.isIntersecting){sc.classList.add('play');sceneExtra(sc);if(!RM)t=setInterval(function(){sc.classList.remove('play');setTimeout(function(){sc.classList.add('play');sceneExtra(sc)},700)},9000)}else{sc.classList.remove('play');clearInterval(t)}},{threshold:.35});o.observe(sc)});

/* ===== screenshots tabs ===== */
var FR=[['overview','The whole canvas','9 frames, built live'],['audit','Welcome audit','their real email, marked up'],['flows','Flows','6 flows, 3 in full detail'],['klaviyo','Klaviyo flow','mockup, trigger to last email'],['campaign','First campaign','scheduled, on-brand'],['plan','90-day plan','ends in booking the call']];
var stage=q('#stage'),tabl=q('#tabl'),ti=0,tt=null,DUR=6000;
FR.forEach(function(f,i){var im=document.createElement('img');im.src=CFG.shots[f[0]];im.alt=f[1];im.loading='lazy';stage.appendChild(im);var b=document.createElement('button');b.className='tab';b.type='button';b.setAttribute('role','tab');b.innerHTML='<b>0'+(i+1)+'</b><span>'+f[1]+'<small>'+f[2]+'</small></span><i class="pb"></i>';b.addEventListener('click',function(){showTab(i,true)});tabl.appendChild(b)});
function showTab(i,user){ti=i;qa('img',stage).forEach(function(im,j){im.classList.toggle('on',j===i)});qa('.tab',tabl).forEach(function(t,j){t.setAttribute('aria-selected',j===i?'true':'false');var pb=t.querySelector('.pb');pb.style.animation='none';void pb.offsetWidth;pb.style.animation='';t.style.setProperty('--dur',(user?DUR*2:DUR)+'ms')});clearTimeout(tt);if(!RM)tt=setTimeout(function(){showTab((ti+1)%FR.length)},user?DUR*2:DUR)}
showTab(0);clearTimeout(tt);var sIO=new IntersectionObserver(function(es){if(es[0].isIntersecting){sIO.disconnect();showTab(0)}});sIO.observe(stage);

/* ===== film ===== */
var fb=q('#filmBox'),fp=q('#filmPlay');
if(!fb.getAttribute('data-src')||fb.getAttribute('data-src').indexOf('{{')===0){fp.querySelector('span').lastChild.textContent='Film coming soon';fp.disabled=true;var im=fb.querySelector('img');if(!im.getAttribute('src')||im.getAttribute('src').indexOf('{{')===0)im.src=CFG.shots.overview}
fp.addEventListener('click',function(){var v=document.createElement('video');v.src=fb.getAttribute('data-src');v.controls=true;v.playsInline=true;v.autoplay=true;v.poster=fb.querySelector('img').src;var vtt=fb.getAttribute('data-vtt');if(vtt&&vtt.indexOf('{{')!==0){var tr=document.createElement('track');tr.kind='captions';tr.srclang='en';tr.label='English';tr.src=vtt;v.appendChild(tr)}fb.innerHTML='';fb.appendChild(v);v.play().catch(function(){})});

/* ===== batch ===== */
var LEADS=[['acme','acme.com','brand'],['north-roast','northroast.co','lead'],['glow-lab','glowlab.mx','copy'],['palo-santo','palosanto.shop','maker'],['oak-tea','oaktea.com','review'],['sal-de-mar','saldemar.mx','brand']];
var blist=q('#blist'),bterm=q('#bterm');
LEADS.forEach(function(l){var r=document.createElement('div');r.className='br';r.innerHTML='<svg viewBox="0 0 40 40"><use href="#'+AG[l[2]][2]+'"/></svg><span>'+l[0]+' <span class="dm">'+l[1]+'</span></span><span class="st">queued</span>';blist.appendChild(r)});
async function runBatch(){
  var rows=qa('.br',blist);rows.forEach(function(r){r.className='br';var s=r.querySelector('.st');s.className='st';s.textContent='queued'});q('#bcount').textContent='0 / 6 ready';
  bterm.innerHTML='';function ln(h){var d=document.createElement('div');d.innerHTML=h;bterm.appendChild(d)}
  ln('<span class="g">$</span> node scripts/batch.mjs leads.csv');await wait(500);ln('<span class="m">6 leads · 6 started, need filling</span>');await wait(500);ln('<span class="l">›</span> make the lead canvases in leads.csv');await wait(700);
  var ready=0;
  for(var i=0;i<rows.length;i++){var r=rows[i],s=r.querySelector('.st');r.classList.add('cur2');s.className='st b';s.textContent='building';ln('<span class="m">'+LEADS[i][0]+': brand, welcome email, flows, designs…</span>');await wait(900);
    if(LEADS[i][0]==='palo-santo'){s.className='st w';s.textContent='needs welcome email';ln('<span class="y">'+LEADS[i][0]+': no welcome email yet, skipped the audit</span>')}else{s.className='st ok';s.textContent='link ready';ready++;ln('<span class="g">✓</span> '+LEADS[i][0]+' <span class="m">→ /'+LEADS[i][0]+'/</span>')}
    q('#bcount').textContent=ready+' / 6 ready';r.classList.remove('cur2');while(bterm.children.length>11)bterm.removeChild(bterm.firstChild);await wait(250)}
  ln('<span class="g">✓</span> '+ready+' links · '+ready+' replies drafted · 0 sent');
  if(!RM){await wait(5000);runBatch()}
}
var bIO=new IntersectionObserver(function(es){if(es[0].isIntersecting){bIO.disconnect();runBatch()}},{threshold:.3});bIO.observe(bterm);

/* ===== pro feed ===== */
var FEED=[['NEXT','Layout: bundle builder'],['NEXT','Frame: SMS flow'],['NEXT','Module: quiz lead magnet'],['NEXT','Layout: founder letter'],['NEXT','Batch: resume a half-done list'],['NEXT','Skill: new Claude Code features']];
var feed=q('#feed'),fi=0;function addFeed(){var x=FEED[fi%FEED.length];fi++;var d=document.createElement('div');d.innerHTML='<i>'+x[0]+'</i><b>'+x[1]+'</b>';feed.insertBefore(d,feed.firstChild);while(feed.children.length>4)feed.removeChild(feed.lastChild)}
for(var k=0;k<3;k++)addFeed();var fIO=new IntersectionObserver(function(es){if(es[0].isIntersecting){fIO.disconnect();if(!RM)setInterval(addFeed,2200)}});fIO.observe(feed);

/* ===== GitHub stars ===== */
(function(){var m=/github\.com\/([^\/]+\/[^\/#?]+)/.exec("https://github.com/dieginmachin/lead-canvas");if(!m||!window.fetch)return;
  fetch('https://api.github.com/repos/'+m[1]).then(function(r){return r.ok?r.json():null}).then(function(d){if(!d||typeof d.stargazers_count!=='number'||d.stargazers_count<1)return;var n=d.stargazers_count>=1000?(d.stargazers_count/1000).toFixed(1).replace(/\.0$/,'')+'k':String(d.stargazers_count);qa('[data-stars]').forEach(function(el){el.hidden=false;var t=el.querySelector('[data-n]');if(t)t.textContent=n})}).catch(function(){})})();

/* ===== beginner guide: Mac / Windows ===== */
var guide=q('#guide'),osb=qa('.os button');
function setOS(os){guide.className='guide show'+os;osb.forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-os')===os?'true':'false')})}
osb.forEach(function(b){b.addEventListener('click',function(){setOS(b.getAttribute('data-os'))})});
if(/Win/i.test(navigator.platform||navigator.userAgent))setOS('win');

/* ===== gate ===== */
var g1=q('#g1'),g2=q('#g2'),g3=q('#g3'),form=q('#optin'),waiting=q('#waiting'),sharedBtn=q('#sharedBtn'),pending=0;
function unlock2(){store.set('lc_shared',String(Date.now()));g1.className='gs done';g2.className='gs active';form.hidden=false;waiting.classList.remove('on');sharedBtn.hidden=true;q('#shareTxt').textContent='Shared';setTimeout(function(){try{q('#fn').focus({preventScroll:true})}catch(e){}},250)}
if(store.get('lc_shared'))unlock2();
q('#shareBtn').addEventListener('click',function(){var url=CFG.post&&CFG.post.indexOf('{{')!==0?CFG.post:location.href.split('#')[0];var share='https://www.linkedin.com/sharing/share-offsite/?url='+encodeURIComponent(url);var w=window.open(share,'li-share','width=620,height=680');if(!w)location.href=share;pending=Date.now();waiting.classList.add('on');setTimeout(function(){if(g1.className!=='gs done')sharedBtn.hidden=false},9000)});
function back(){if(pending&&Date.now()-pending>7000&&document.visibilityState==='visible')unlock2()}
addEventListener('focus',back);document.addEventListener('visibilitychange',back);sharedBtn.addEventListener('click',unlock2);
form.addEventListener('submit',function(e){store.set('lc_unlocked','1');qa('[data-lock]').forEach(function(l){l.textContent='UNLOCKED';l.classList.add('open')});g2.className='gs done';g3.className='gs active';if(!window.CfSdk){e.preventDefault();var b=q('#unlockBtn');b.disabled=true;b.textContent='Opening the kit…';setTimeout(function(){location.href=CFG.kit},700)}});
})();
