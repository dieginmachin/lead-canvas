
(function(){
var REPO="https://github.com/dieginmachin/lead-canvas";
function g(k){try{return sessionStorage.getItem(k)}catch(e){return null}}
var u=new URLSearchParams(location.search),site=(u.get('site')||g('lc_site')||'').replace(/[^a-z0-9.\-]/gi,''),name=(u.get('n')||g('lc_name')||'').replace(/[<>]/g,''),plan=u.get('plan')||g('lc_plan')||'free';
var s=site||'theirbrand.com';
var t='Set up Lead Canvas ('+REPO+') and make a lead magnet for '+s+'.\n\n'+
'1. Clone the repo, run `node scripts/install-skill.mjs`, and fill canvas.config.json with my studio name, website and booking link (ask me for them). If Node 18+ or Chrome is missing, help me install it.\n'+
'2. Use the lead-canvas skill on '+s+'. I\'m the studio: ask me which email to subscribe with.\n'+
'3. Follow DESIGN.md in the repo. Write the design brief, then gather references: emails from 3 to 5 other brands in the same space, plus '+s+'\'s own emails. Show me what you\'re taking from each.\n'+
'4. Design the 3 emails from the brief, not from a stock template, and do 2 to 3 rounds. After each round, show me the screenshots, the scores and what you changed.\n'+
'5. At the end, build the same designs in Figma as editable frames (auto layout, real text, brand styles) and give me the link. Ask me to connect Figma if it isn\'t.\n'+
'6. To publish, help me fork the repo and turn on GitHub Pages. Ask me before you push anything.';
document.getElementById('pr').innerHTML=t.replace(/[&<>]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]}).replace(/^(\d\.)/gm,'<span class="h">$1</span>').replace(/`([^`]+)`/g,'<span class="k">$1</span>');
if(name)document.getElementById('h').textContent='Your prompt is ready, '+name+'.';
if(site)document.getElementById('p').textContent='Open Claude Code, paste this and press Enter. It\'s written for '+site+'.';
if(plan==='setup'){
  document.getElementById('h').textContent=(name?'Nice, '+name+'. ':'')+'Let\'s set it up together.';
  document.getElementById('p').textContent='Pick a time for your 1:1 below. Your prompt'+(site?' for '+site:'')+' is here so we can start from it.';
  document.getElementById('uB').textContent='Pick your setup time';
  document.getElementById('uS').textContent='1:1 with Diego. $100 one time.';
  document.getElementById('uA').textContent='Pick my time';
  var up=document.getElementById('up');up.parentNode.insertBefore(up,document.querySelector('.code'));up.style.margin='0 0 24px';
}
var b=document.getElementById('copy');
b.addEventListener('click',function(){var ok=function(){b.textContent='Copied ✓';b.classList.add('ok2');setTimeout(function(){b.textContent='Copy';b.classList.remove('ok2')},1800)};
  if(navigator.clipboard)navigator.clipboard.writeText(t).then(ok,ok);else ok()});
})();
