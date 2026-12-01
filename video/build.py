#!/usr/bin/env python3
"""Builds the Lead Canvas launch film (HyperFrames) from the real canvas.

ui/final.html is the finished Mel Bros canvas, dumped with headless Chrome from
docs/mel-bros/index.html?intro=0#final. ui/rects.json holds every revealable
element's box in world coordinates (see README.md in this folder).
This script writes assets/canvas.css, compositions/*.html, index.html and
docs/media/launch.vtt.
Run: python3 -I build.py
"""
import json, re
from pathlib import Path

HERE = Path(__file__).parent
UI = HERE / 'ui'
OUT = HERE / 'compositions'
OUT.mkdir(exist_ok=True)
REPO = HERE.parent
SRC_PAGE = REPO / 'docs' / 'mel-bros' / 'index.html'

R = json.loads((UI / 'rects.json').read_text())
VO = json.loads((HERE / 'vo.json').read_text())

# ------------------------------------------------------------------ product CSS


def scope_css(text, scope='.lc-app'):
    """Prefix every selector with the scope so product classes never leak into other scenes."""
    out, i, n = [], 0, len(text)
    while i < n:
        j = text.find('{', i)
        if j < 0:
            out.append(text[i:]); break
        head = text[i:j].strip()
        if head.startswith('@media') or head.startswith('@supports'):
            depth, k = 1, j + 1
            while depth and k < n:
                depth += {'{': 1, '}': -1}.get(text[k], 0); k += 1
            out.append(head + '{' + scope_css(text[j + 1:k - 1], scope) + '}')
            i = k; continue
        depth, k = 1, j + 1
        while depth and k < n:
            depth += {'{': 1, '}': -1}.get(text[k], 0); k += 1
        block = text[j:k]
        if head.startswith('@'):
            out.append(head + block)
        else:
            sels = []
            for sel in head.split(','):
                sel = sel.strip()
                if not sel: continue
                if sel.startswith(scope): sels.append(sel)
                elif sel.startswith('html') or sel.startswith(':root'): sels.append(scope)
                else: sels.append(scope + ' ' + sel)
            out.append(','.join(sels) + block)
        i = k
    return '\n'.join(out)

css = re.findall(r'<style>(.*?)</style>', SRC_PAGE.read_text(), re.S)[0]
css = css.replace(':root{', '.lc-app{', 1)
css = css.replace('html,body{', '.lc-app{')
css = re.sub(r'(?<![\w.-])body\{', '.lc-app{', css)
css = re.sub(r'(?<![\w.-])body::before\{[^}]*\}', '', css)
css = re.sub(r'transition(-delay)?:[^;}]*;?', '', css)
css = css.replace('"Roboto Mono",', '').replace('Roboto Mono,', '').replace('Impact,', '').replace('"Impact",', '')
css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
css = scope_css(css)
css = '''@font-face{font-family:"Figtree";src:url("fonts/figtree.woff2") format("woff2");font-weight:300 900}
@font-face{font-family:"Fraunces";src:url("fonts/fraunces.woff2") format("woff2");font-weight:300 900}
''' + css + '''
/* film overrides: the app is laid out at 1280x720 and scaled by the scene */
.lc-app{position:absolute;left:0;top:0;width:1280px;height:720px;transform-origin:0 0;overflow:hidden;font-size:12px}
.lc-app .shell{height:672px}
.lc-app *,.lc-app *::before,.lc-app *::after{transition:none!important;animation:none!important}
.lc-app .cur{opacity:0;transform-origin:0 0}
.lc-app .cur .say:empty{display:none}
.lc-app .log{position:relative}
.lc-app .log .li{position:absolute;left:0;right:0;top:0;height:60px;overflow:hidden;background:var(--ui)}
.lc-app .log .li .t{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.lc-app .log .li.top{background:#323232}
.lc-app #stBar{width:100%!important;transform-origin:0 50%}
.lc-app .hint{display:none}
'''
(HERE / 'assets' / 'canvas.css').write_text(css)

# ------------------------------------------------------------------ product DOM
page = (UI / 'final.html').read_text()
body = page[page.index('<body'):]
body = body[body.index('>') + 1:body.rindex('</body>')]
body = re.sub(r'<script.*?</script>', '', body, flags=re.S)
body = body.replace('src="img/', 'src="assets/img/')
body = re.sub(r'<div class="sel in"[^>]*>(?:<b[^>]*></b>){4}<span class="sz"[^>]*>[^<]*</span></div>', '', body)
body = re.sub(r'(<div class="world" id="world") style="[^"]*"', r'\1', body)
body = re.sub(r'(<div class="cur in" data-a="(\w+)") style="[^"]*"', r'\1 id="cur-\2"', body)
body = re.sub(r'<div class="tip" id="tip"[^>]*></div>', '', body)
# hrefs are dead in a video; keep them harmless
body = re.sub(r' href="[^"]*"', '', body)
body = re.sub(r' target="_blank" rel="noopener"', '', body)
FINAL_LOG = re.search(r'<div class="log" id="log" aria-live="polite">(.*?)</div>\s*<div class="cta-side">', body, re.S).group(1)


def app(scene_id, building):
    """The product DOM, prefixed ids so two scenes can hold it."""
    b = body
    if building:
        b = b.replace(FINAL_LOG, '{{LOG}}')
        b = b.replace('<span id="stTxt">Estrategia lista para presentar</span><b id="stPct">100%</b>',
                      '<span id="stTxt">Construyendo la estrategia…</span><b id="stPct">0%</b>')
        b = b.replace('<b id="stAg">5</b>', '<b id="stAg">0</b>')
        b = b.replace('<span id="liveTxt">Listo · en vivo</span>', '<span id="liveTxt">En vivo</span>')
        b = re.sub(r'<i id="stBar" style="[^"]*"></i>', '<i id="stBar"></i>', b)
    else:
        b = re.sub(r'<i id="stBar" style="[^"]*"></i>', '<i id="stBar"></i>', b)
        b = b.replace(FINAL_LOG, ''.join(f'<div class="li" style="transform:translateY({i * 60}px)">' + li[len('<div class="li">'):] for i, li in enumerate(re.findall(r'<div class="li">.*?</div></div></div>', FINAL_LOG))))
    b = re.sub(r' id="([^"]+)"', lambda m: f' id="{scene_id}-{m.group(1)}"', b)
    return f'<div class="lc-app" id="{scene_id}-app" data-layout-ignore>{b}</div>'


CURSOR = '<svg width="64" height="88" viewBox="0 0 22 31"><path d="M1.5 1.5v24.6l6-6 4.2 9.6 4.4-1.9-4.1-9.4h8.6z" fill="#0a0a0a" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>'
MARK = '''<svg viewBox="0 0 100 100" width="100%" height="100%"><rect class="mk-bg" width="100" height="100" rx="28" fill="#0a0a0a"/>
<rect class="mk-t" x="22" y="22" width="25" height="25" rx="6" fill="#fff"/><rect class="mk-t" x="53" y="22" width="25" height="25" rx="6" fill="#2FB36F"/>
<rect class="mk-t" x="22" y="53" width="25" height="25" rx="6" fill="#2FB36F"/><rect class="mk-t" x="53" y="53" width="25" height="25" rx="6" fill="#fff" fill-opacity=".35"/></svg>'''
AGENTS = [('lib', 'Librarian', '#14ae5c', '#fff'), ('lead', 'Estratega', '#9747ff', '#fff'), ('copy', 'Copy', '#f24822', '#fff'),
          ('maker', 'Maker', '#0d99ff', '#fff'), ('rev', 'Reviewer', '#ffcd29', '#111')]


def agent_cursor(cid, name, color, fg, scale=2.4):
    return (f'<div class="x-ac" id="{cid}"><svg width="{20 * scale:.0f}" height="{22 * scale:.0f}" viewBox="0 0 18 20"><path d="M1 1l15 8.2-6.6 1.3-3.7 7.3z" fill="{color}" stroke="#fff" stroke-width="1.3" stroke-linejoin="round"/></svg>'
            f'<span style="background:{color};color:{fg}">{name}</span></div>')


def W(text, cls='w'):
    return ' '.join(f'<span class="{cls}">{w}</span>' for w in text.split(' '))


def scene(cid, dur, css, body_html, js, ground='#f4f2ee', extra=''):
    return f'''<template>
  <style>
    #root {{ position: absolute; inset: 0; overflow: hidden; font-family: "Inter", sans-serif; color: #0a0a0a; background: {ground}; }}
    .w {{ display: inline-block; }}
    .x-ac {{ position: absolute; left: 0; top: 0; opacity: 0; }}
    .x-ac svg {{ display: block; filter: drop-shadow(0 2px 4px rgba(0,0,0,.35)); }}
    .x-ac span {{ position: absolute; left: 34px; top: 40px; padding: 7px 14px; border-radius: 6px 18px 18px 18px; font: 600 28px/1 "Inter", sans-serif; white-space: nowrap; }}
    .x-cursor {{ position: absolute; left: 0; top: 0; z-index: 50; opacity: 0; }}
    .x-cursor svg {{ display: block; filter: drop-shadow(0 6px 14px rgba(0,0,0,.28)); }}
{css}
  </style>
  <div id="root" data-composition-id="{cid}" data-width="1920" data-height="1080" data-layout-allow-overflow data-layout-allow-overlap {extra}>
{body_html}
  </div>
  <script>
    (function () {{
      const root = document.querySelector('[data-composition-id="{cid}"]');
      const $ = (s) => root.querySelector(s);
      const $$ = (s) => [...root.querySelectorAll(s)];
      const tl = gsap.timeline({{ paused: true }});
      const words = (sel, at, gap = 0.07) => $$(sel + ' .w').forEach((w, i) => tl.fromTo(w, {{ opacity: 0, filter: 'blur(8px)' }}, {{ opacity: 1, filter: 'blur(0px)', duration: 0.15, ease: 'power2.out' }}, at + i * gap));
      const press = (sel, at) => tl.to(sel, {{ scale: 0.86, duration: 0.08, ease: 'power2.out' }}, at).to(sel, {{ scale: 1, duration: 0.14, ease: 'power2.out' }}, at + 0.08);
{js}
      window.__timelines["{cid}"] = tl;
    }})();
  </script>
</template>
'''


# ================================================================ S1 hook 0–6.6
bars = ''.join(f'<i style="width:{w}%"></i>' for w in [92, 78, 86, 64, 0, 88, 72, 90, 55, 0, 84, 70, 46])
s1 = scene('hook', 6.6, '''
    #hk-stage { position: absolute; inset: 0; transform-origin: 50% 50%; }
    #hk-pdf { position: absolute; left: 190px; top: 150px; width: 560px; height: 600px; background: #fff; border-radius: 18px;
      box-shadow: 0 1px 0 rgba(0,0,0,.04), 0 24px 60px rgba(10,10,10,.12); overflow: hidden; }
    #hk-pdf .bar { height: 64px; display: flex; align-items: center; gap: 14px; padding: 0 24px; border-bottom: 1px solid #ecebe7; font: 600 28px "Inter"; }
    #hk-pdf .ico { width: 34px; height: 40px; border-radius: 5px; background: #e2161e; color: #fff; font: 700 11px/40px "Inter"; text-align: center; }
    #hk-pdf .doc { padding: 34px 40px; }
    #hk-pdf .doc h4 { font: 800 34px/1.1 "Inter"; letter-spacing: -0.02em; margin: 0 0 8px; }
    #hk-pdf .doc small { font: 500 28px "Inter"; color: #6b6f76; }
    #hk-pdf .lines { margin-top: 28px; display: grid; gap: 13px; }
    #hk-pdf .lines i { display: block; height: 13px; border-radius: 7px; background: #e9e7e2; }
    #hk-pdf .foot { position: absolute; left: 40px; bottom: 24px; font: 500 28px "JetBrains Mono"; color: #9a9a9a; }
    #hk-seen { position: absolute; left: 520px; top: 108px; display: flex; align-items: center; gap: 12px; background: #0a0a0a; color: #fff;
      padding: 14px 22px; border-radius: 99px; font: 600 26px "Inter"; box-shadow: 0 14px 34px rgba(0,0,0,.22); opacity: 0; }
    #hk-num { position: relative; display: inline-block; width: 24px; height: 32px; overflow: hidden; }
    #hk-num b { position: absolute; left: 0; top: 0; width: 24px; text-align: center; line-height: 32px; }
    #hk-vid { position: absolute; left: 930px; top: 210px; width: 800px; height: 450px; border-radius: 18px; background: #16161a; overflow: hidden;
      box-shadow: 0 24px 60px rgba(10,10,10,.18); opacity: 0; }
    #hk-vid .slide { position: absolute; inset: 0 0 74px; display: grid; place-content: center; text-align: center; color: #fff; }
    #hk-vid .slide b { font: 800 46px/1.1 "Inter"; letter-spacing: -0.02em; }
    #hk-vid .slide span { font: 500 28px "Inter"; color: #a8a8b0; margin-top: 10px; }
    #hk-vid .face { position: absolute; left: 26px; bottom: 98px; width: 108px; height: 108px; border-radius: 50%; background: #c9b9a6; border: 4px solid #fff; overflow: hidden; }
    #hk-vid .face::after { content: ""; position: absolute; left: 30px; top: 22px; width: 48px; height: 48px; border-radius: 50%; background: #8d7663; box-shadow: 0 64px 0 18px #8d7663; }
    #hk-vid .ctl { position: absolute; left: 0; right: 0; bottom: 0; height: 74px; display: flex; align-items: center; gap: 22px; padding: 0 26px; background: #0d0d10; }
    #hk-vid .play { width: 0; height: 0; border-left: 20px solid #fff; border-top: 12px solid transparent; border-bottom: 12px solid transparent; }
    #hk-vid .track { flex: 1; height: 8px; border-radius: 4px; background: #3a3a42; position: relative; }
    #hk-fill { position: absolute; left: 0; top: 0; bottom: 0; width: 100%; border-radius: 4px; background: #fff; transform-origin: 0 50%; }
    #hk-head { position: absolute; top: -6px; left: 0; width: 20px; height: 20px; margin-left: -10px; border-radius: 50%; background: #fff; }
    #hk-time { font: 500 28px "JetBrains Mono"; color: #d8d8de; min-width: 190px; }
    #hk-left { position: absolute; top: 150px; left: 1450px; padding: 12px 20px; border-radius: 12px; background: #e2161e; color: #fff; font: 700 30px "Inter"; opacity: 0;
      box-shadow: 0 12px 30px rgba(226,22,30,.25); }
    .hk-t { position: absolute; font: 900 84px/1 "Inter"; letter-spacing: -0.035em; }
    #hk-t1 { left: 190px; top: 800px; }
    #hk-t2 { left: 930px; top: 720px; }
    #hk-t2 .mut, #hk-t1 .mut { color: #b2aea6; }
''', f'''
    <div id="hk-stage">
      <div id="hk-pdf"><div class="bar"><span class="ico" data-layout-ignore>PDF</span>Email audit.pdf</div>
        <div class="doc"><h4>Your email program,<br>audited</h4><small>14 pages · sent Monday</small><div class="lines">{bars}</div></div>
        <div class="foot">page 1 of 14</div></div>
      <div id="hk-seen"><svg width="30" height="20" viewBox="0 0 30 20"><path d="M1 10C5 3 10 1 15 1s10 2 14 9c-4 7-9 9-14 9S5 17 1 10z" fill="none" stroke="#fff" stroke-width="2.4"/><circle cx="15" cy="10" r="4.5" fill="#fff"/></svg>Opened ·<span id="hk-num"><b id="hk-n0">0</b><b id="hk-n1">1</b></span>time</div>
      <div id="hk-vid"><div class="slide"><b>Your email strategy</b><span>a walkthrough, recorded for you</span></div><div class="face"></div>
        <div class="ctl"><span class="play"></span><div class="track"><i id="hk-fill"></i><i id="hk-head"></i></div><span id="hk-time"><span id="hk-tc">0:00</span> / 6:12</span></div></div>
      <div id="hk-left">Left at 0:40</div>
      <div class="hk-t" id="hk-t1">{W("Opened once.")}</div>
      <div class="hk-t" id="hk-t2">{W("Watched 40 seconds.")}</div>
    </div>
''', '''
      gsap.set('#hk-fill', { scaleX: 0 });
      tl.fromTo('#hk-stage', { scale: 1 }, { scale: 1.035, duration: 6.1, ease: 'none' }, 0);
      tl.fromTo('#hk-seen', { y: 20, opacity: 0, scale: 0.9 }, { y: 0, opacity: 1, scale: 1, duration: 0.5, ease: 'expo.out' }, 1.0);
      gsap.set('#hk-n1', { opacity: 0 });
      tl.to('#hk-n0', { opacity: 0, y: -16, duration: 0.18, ease: 'power2.in' }, 1.55);
      tl.fromTo('#hk-n1', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.3, ease: 'expo.out' }, 1.62);
      words('#hk-t1', 1.45);
      tl.fromTo('#hk-vid', { x: 90, opacity: 0 }, { x: 0, opacity: 1, duration: 0.7, ease: 'expo.out' }, 2.35);
      tl.to('#hk-fill', { scaleX: 40 / 372, duration: 1.5, ease: 'none' }, 2.85);
      tl.fromTo('#hk-head', { x: 0 }, { x: 738 * 40 / 372, duration: 1.5, ease: 'none' }, 2.85);
      ['0:08', '0:16', '0:24', '0:32', '0:40'].forEach((t, i) => tl.set('#hk-tc', { textContent: t }, 3.15 + i * 0.3));
      tl.fromTo('#hk-left', { y: 18, opacity: 0, scale: 0.85 }, { y: 0, opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(2)' }, 4.4);
      tl.to('#hk-vid .slide, #hk-vid .face', { opacity: 0.35, duration: 0.4, ease: 'power2.out' }, 4.4);
      words('#hk-t2', 3.3);
      tl.to('#hk-stage', { y: 60, opacity: 0, duration: 0.3, ease: 'power3.in' }, 6.25);
''')
(OUT / 'hook.html').write_text(s1)

# ============================================================ S2 tension 6.6–10.4
rows = [('Re: Your email audit', 'Mon'), ('Quick follow-up', 'Wed'), ('Just checking in', 'Fri'), ('Should I close your file?', 'Tue')]
rows_html = ''.join(f'<div class="tn-row" id="tn-r{i}"><span class="to">To: the lead</span><b>{s}</b><span class="d">{d}</span><span class="nr">No reply</span></div>' for i, (s, d) in enumerate(rows))
s2 = scene('tension', 3.8, '''
    #tn-t { position: absolute; left: 260px; top: 150px; font: 900 96px/1 "Inter"; letter-spacing: -0.035em; }
    #tn-list { position: absolute; left: 260px; top: 330px; width: 1400px; background: #fff; border-radius: 20px; box-shadow: 0 24px 60px rgba(10,10,10,.1); overflow: hidden; }
    .tn-head { height: 74px; display: flex; align-items: center; padding: 0 34px; font: 700 30px "Inter"; border-bottom: 1px solid #ecebe7; color: #0a0a0a; }
    .tn-head span { margin-left: 14px; font-size: 28px; font-weight: 500; color: #6b6f76; }
    .tn-row { height: 104px; display: grid; grid-template-columns: 220px 1fr 110px 190px; align-items: center; padding: 0 34px; border-bottom: 1px solid #f0efeb; font: 500 28px "Inter"; opacity: 0; }
    .tn-row .to { color: #6b6f76; font-size: 28px; }
    .tn-row b { font-weight: 700; }
    .tn-row .d { color: #6b6f76; text-align: right; padding-right: 26px; }
    .tn-row .nr { justify-self: end; padding: 10px 18px; border-radius: 99px; background: #efede8; color: #6b6f76; font: 600 28px "Inter"; }
    #tn-flood { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; background: #1e1e1e; clip-path: circle(0px at 1500px 800px);
      background-image: radial-gradient(#2b2b2b 1.5px, transparent 1.5px); background-size: 30px 30px; }
''', f'''
    <div class="x-blk" id="tn-t">{W("Then the lead goes quiet.")}</div>
    <div id="tn-list"><div class="tn-head">Sent<span>4 follow-ups</span></div>{rows_html}</div>
    {agent_cursor('tn-cur', 'Lead Canvas', '#2FB36F', '#fff', 3.0)}
    <div id="tn-flood"></div>
''', '''
      words('#tn-t', 0.25, 0.08);
      tl.fromTo('#tn-list', { y: 40 }, { y: 0, duration: 0.5, ease: 'expo.out' }, 0.0);
      [0, 1, 2, 3].forEach((i) => tl.fromTo('#tn-r' + i, { x: -40, opacity: 0 }, { x: 0, opacity: 1, duration: 0.4, ease: 'expo.out' }, 0.35 + i * 0.32));
      [0, 1, 2, 3].forEach((i) => tl.fromTo('#tn-r' + i + ' .nr', { scale: 0.7, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(2)' }, 0.6 + i * 0.32));
      tl.fromTo('#tn-cur', { x: 2000, y: 1000, opacity: 1 }, { x: 1480, y: 780, duration: 0.75, ease: 'power3.inOut' }, 2.35);
      press('#tn-cur svg', 3.12);
      tl.to('#tn-r3', { backgroundColor: '#eaf5ff', duration: 0.1 }, 3.12);
      tl.to('#tn-flood', { clipPath: 'circle(2300px at 1500px 800px)', duration: 0.6, ease: 'power3.in' }, 3.2);
''')
(OUT / 'tension.html').write_text(s2)

# ============================================================= S3 reveal 10.4–15.8
pos = [(330, 250), (1420, 220), (240, 760), (1520, 760), (880, 870)]
s3 = scene('reveal', 5.4, '''
    #rv-ground { position: absolute; inset: 0; background: #1e1e1e; background-image: radial-gradient(#2b2b2b 1.5px, transparent 1.5px); background-size: 30px 30px; }
    #rv-lock { position: absolute; left: 50%; top: 50%; display: flex; align-items: center; gap: 34px; transform: translate(-50%, -50%); }
    #rv-lockin { display: flex; align-items: center; gap: 34px; }
    #rv-mark { width: 150px; height: 150px; }
    #rv-word { font: 900 132px/1 "Inter"; letter-spacing: -0.04em; color: #fff; white-space: nowrap; }
    #rv-sub { position: absolute; left: 0; right: 0; top: 640px; text-align: center; font: 600 52px/1.2 "Inter"; letter-spacing: -0.02em; color: #d6d6d6; }
''', f'''
    <div id="rv-ground"></div>
    <div id="rv-lock"><div id="rv-lockin"><div id="rv-mark">{MARK}</div><div id="rv-word">Lead Canvas</div></div></div>
    <div id="rv-sub">{W("A lead magnet that builds itself, live.")}</div>
    {''.join(agent_cursor('rv-a' + str(i), n, c, f, 2.4) for i, (k, n, c, f) in enumerate(AGENTS))}
''', '''
      tl.fromTo('#rv-mark', { scale: 0, rotation: -12 }, { scale: 1, rotation: 0, duration: 0.7, ease: 'back.out(1.8)' }, 0.25);
      tl.fromTo('#rv-word', { clipPath: 'inset(0 100% 0 0)', x: -20 }, { clipPath: 'inset(0 0% 0 0)', x: 0, duration: 0.6, ease: 'expo.out' }, 0.55);
      tl.to('#rv-lockin', { y: -110, scale: 0.86, duration: 0.7, ease: 'power2.inOut' }, 1.45);
      words('#rv-sub', 1.75, 0.08);
      const P = ''' + json.dumps(pos) + ''';
      const F = [[-200, -150], [2100, -150], [-200, 1200], [2100, 1200], [960, 1300]];
      P.forEach((p, i) => tl.fromTo('#rv-a' + i, { x: F[i][0], y: F[i][1], opacity: 1 }, { x: p[0], y: p[1], duration: 0.75, ease: 'expo.out' }, 2.55 + i * 0.13));
      P.forEach((p, i) => tl.to('#rv-a' + i, { x: p[0] + [40, -30, 30, -40, 20][i], y: p[1] + [20, 30, -20, -20, -30][i], duration: 1.4, ease: 'power1.inOut' }, 3.4 + i * 0.05));
      tl.to('#rv-lock, #rv-sub', { opacity: 0, scale: 0.96, duration: 0.3, ease: 'power3.in' }, 5.05);
      P.forEach((p, i) => tl.to('#rv-a' + i, { opacity: 0, duration: 0.25, ease: 'power3.in' }, 5.1));
''', ground='#1e1e1e')
(OUT / 'reveal.html').write_text(s3)

# ============================================================== S4 canvas 15.8–36.6
AG = {'lib': ('Librarian', 'var(--c-lib)', 'L', 'Lee la marca'), 'lead': ('Estratega', 'var(--c-lead)', 'E', 'Arma la estrategia'),
      'copy': ('Copy', 'var(--c-copy)', 'C', 'Escribe'), 'maker': ('Maker', 'var(--c-maker)', 'M', 'Diseña'), 'rev': ('Reviewer', 'var(--c-rev)', 'R', 'Revisa')}
LOG = [
    (0.3, 'lib', 'entró al archivo'), (0.7, 'lead', 'entró al archivo'), (1.1, 'copy', 'entró al archivo'), (1.5, 'maker', 'entró al archivo'), (1.9, 'rev', 'entró al archivo'),
    (2.9, 'lib', 'leyó melbrosco.com: 10 productos en 7 categorías'), (3.35, 'lead', 'marcó el minoxidil como rutina de 6 semanas'),
    (3.95, 'lib', 'encontró el Minoxidil 20% en “Próximamente”'), (4.4, 'copy', 'escribió el gancho del diagnóstico'), (4.8, 'lead', 'definió la idea central'),
    (6.0, 'lib', 'se suscribió para ver la bienvenida real'), (6.9, 'lib', 'recibió 1 correo: “Tu cupón de 15% en Mel Bros Co.”'),
    (8.0, 'lead', 'marcó: no se parece a tu sitio'), (8.4, 'lead', 'marcó: cupón sin qué comprar'), (8.8, 'lead', 'marcó: vence el 31 y nadie avisa'), (9.2, 'lead', 'marcó: termina aquí'),
    (9.75, 'maker', 'rediseñó el E1 en la marca del sitio'), (11.1, 'lead', 'abrió el mapa: 6 flujos, 20 emails'), (11.5, 'lead', 'creó el flujo Bienvenida: se suscribe en el popup'),
    (12.2, 'copy', 'escribió “¿Barba, cabello o piel? Elige tu ritual” (día 2)'), (12.8, 'lead', 'creó el flujo Rutina minoxidil: compra un bálsamo'),
    (13.7, 'copy', 'abrió el calendario: venta, educación y lanzamiento'), (14.35, 'copy', 'dejó 21 campañas más en borrador'),
    (14.6, 'maker', 'diseñó “Kits para regalar” en marca'), (14.95, 'maker', 'diseñó “Nuestra fórmula más fuerte llega pronto” en marca'),
    (15.75, 'maker', 'creó el flujo en Klaviyo: Placed Order'), (16.45, 'rev', 'revisó el flujo: asuntos, esperas y precios OK'),
    (17.3, 'lead', 'abrió el plan de 90 días'), (17.6, 'lead', 'planeó diciembre: base'), (17.9, 'copy', 'planeó enero: lanzamiento'),
    (18.7, 'lead', 'dejó 3 flujos más para la llamada'), (20.2, 'lead', 'dejó lista la agenda para la llamada'),
]


def li(i, a, txt):
    n, c, ini, role = AG[a]
    s = 6 * 60 + 40 + i * 9
    stamp = f'09:{s // 60:02d}:{s % 60:02d}'
    return (f'<div class="li" id="cv-li{i}" style="opacity:0"><span class="d" style="background:{c}{";color:#111" if a == "rev" else ""}">{ini}</span>'
            f'<div class="t"><b>{n}</b> {txt}<div class="m"><span>{stamp}</span><em>{role}</em></div></div></div>')


log_html = ''.join(li(i, a, t) for i, (_, a, t) in enumerate(LOG))
app_build = app('cv', True).replace('{{LOG}}', log_html)

# reveal beats: (local time, keys, agent cursor or None, say)
REV = [
    (2.9, ['d-eb'], 'lib', ''), (3.2, ['d-0'], 'lib', ''), (3.5, ['d-1'], 'lead', ''), (3.8, ['d-2'], 'lib', ''), (4.1, ['d-3'], 'lead', ''),
    (4.4, ['d-h'], 'copy', 'Gancho listo'), (4.8, ['d-idea'], 'lead', 'Esta es la idea'), (5.1, ['d-proj'], None, ''),
    (6.0, ['a-hd'], 'lib', 'Suscribiéndome…'), (6.45, ['a-c1', 'a-subj'], None, ''), (6.9, ['a-mail'], 'lib', 'Llegó 1 email'),
    (8.0, ['i-0'], 'lead', ''), (8.4, ['i-1'], 'lead', ''), (8.8, ['i-2'], 'lead', ''), (9.2, ['i-3'], 'lead', ''),
    (9.75, ['a-c3', 'p1', 'p1-h', 'p1-cta', 'p1-pg'], 'maker', 'E1 en marca'), (10.0, ['p2'], 'copy', ''), (10.15, ['p3'], None, ''), (10.3, ['p4'], None, ''),
    (11.1, ['fl-hd'], 'lead', ''), (11.25, ['L0'], 'lead', ''), (11.45, ['L0s0'], 'lead', ''), (11.65, ['L0s2'], 'copy', ''), (11.85, ['L0s3'], 'lead', ''),
    (12.05, ['L0s5'], 'copy', ''), (12.25, ['L0s7'], 'copy', ''), (12.4, ['L1'], None, ''), (12.5, ['L1s1'], 'lead', ''), (12.6, ['L1s3'], None, ''),
    (12.7, ['L1s5'], None, ''), (12.8, ['L1s7'], 'lead', ''), (12.9, ['L1s8'], None, ''), (13.0, ['L1s10'], 'copy', ''), (13.0, ['L2'], None, ''),
    (13.1, ['L2s0'], None, ''), (13.2, ['L2s2'], None, ''), (13.3, ['L2s4'], None, ''),
    (13.7, ['c-hd', 'c-lg'], 'copy', ''),
] + [(13.85 + i * 0.022, [f'c{i}'], None, '') for i in range(30)] + [
    (14.5, ['c-lock'], 'copy', ''), (14.6, ['m0', 'm0-h', 'm0-cta', 'm0-pg'], 'maker', ''), (14.95, ['m1', 'm1-h', 'm1-cta'], 'maker', ''),
    (15.25, ['m2', 'm2-h', 'm2-pr', 'm2-cta'], 'maker', ''), (15.4, ['m-more'], None, ''),
    (15.75, ['kf-top', 'kf-t'], 'maker', 'Conectando Klaviyo'), (15.95, ['kf0', 'kf1'], None, ''), (16.1, ['kf2', 'kf3'], None, ''), (16.25, ['kf4', 'kf5'], 'maker', ''),
    (16.4, ['kf6', 'kf7'], None, ''), (16.5, ['kf-br', 'kf8', 'kf9', 'kf10'], 'rev', 'Asuntos y precios OK'), (16.65, ['kf-side'], None, ''),
    (16.7, ['kc-top', 'kc-r', 'kc-s', 'kc-f', 'kc-t', 'kc-c'], None, ''),
    (17.3, ['pl-hd'], 'lead', ''), (17.55, ['pl-m0'], 'lead', ''), (17.8, ['pl-m1'], 'copy', 'Mes clave'), (18.0, ['pl-m2'], 'lead', ''), (18.15, ['pl-gate'], None, ''), (18.3, ['pl-met'], 'rev', ''),
    (18.65, ['L3'], 'lead', ''), (18.8, ['L4'], None, ''), (18.95, ['L5'], None, ''), (19.2, ['nx'], None, ''),
]
CAMS = [  # (start, duration, rect [x,y,w,h], pad, app zoom)
    (0.0, 0.0, [0, 0, 2800, 2360], 0.95, 1.5),
    (2.05, 0.9, R['#f1'], 0.9, 1.9),
    (5.2, 0.8, R['#f2'], 0.94, 1.5),
    (7.15, 0.65, [454, 120, 470, 560], 0.94, 2.05),
    (9.45, 0.6, [440, 60, 800, 660], 0.94, 1.5),
    (10.45, 0.75, [50, 836, 820, 450], 0.96, 1.95),
    (11.75, 1.4, [800, 836, 830, 450], 0.96, 1.95),
    (13.35, 0.7, [1270, 50, 1500, 580], 0.96, 1.5),
    (15.4, 0.6, R['#f6'], 0.94, 1.5),
    (16.85, 0.6, R['#f8'], 0.92, 1.5),
    (18.3, 0.65, [1150, 1280, 500, 360], 0.9, 2.0),
    (19.55, 1.0, [0, 0, 2800, 2360], 0.95, 1.5),
]
cv_js = '''
      const AS = 1.5;                         // app scale on screen
      const app = $('#cv-app');
      gsap.set(app, { scale: AS });
      const cvEl = $('#cv-cv');
      const CW = cvEl.clientWidth || 770, CH = cvEl.clientHeight || 672;
      const world = $('#cv-world');
      const fit = (r, pad, Z) => { const vw = Math.min(CW, 1920 / Z), vh = Math.min(CH, 1080 / Z); const s = Math.min(vw * pad / r[2], vh * pad / r[3]); return { x: CW / 2 - (r[0] + r[2] / 2) * s, y: CH / 2 - (r[1] + r[3] / 2) * s, scale: s }; };
      const curs = $$('#cv-world .cur');
      const CAMS = ''' + json.dumps(CAMS) + ''';
      CAMS.forEach(([t, d, r, pad, Z], i) => {
        const c = fit(r, pad, Z);
        if (i === 0) { gsap.set(world, c); curs.forEach((el) => gsap.set(el, { scale: 0.9 / c.scale })); return; }
        tl.to(world, { ...c, duration: d, ease: 'power2.inOut' }, t);
        curs.forEach((el) => tl.to(el, { scale: 0.9 / c.scale, duration: d, ease: 'power2.inOut' }, t));
      });
      // arrival
      tl.fromTo(app, { opacity: 0, scale: AS * 1.04 }, { opacity: 1, scale: AS, duration: 0.6, ease: 'expo.out' }, 0);
      // punch-ins: the whole app pushes in on the canvas so the panels slide off
      const CX = 220 + CW / 2, CY = 48 + CH / 2;
      const zoomTo = (Z, t, d) => tl.to(app, Z === AS ? { scale: AS, x: 0, y: 0, duration: d, ease: 'power2.inOut' } : { scale: Z, x: 960 - CX * Z, y: 556 - CY * Z, duration: d, ease: 'power2.inOut' }, t);
      let lastZ = AS;
      CAMS.forEach(([t, d, r, pad, Z], i) => { if (i && Z !== lastZ) zoomTo(Z, t, d); lastZ = Z; });
      // everything that the agents build starts hidden
      const REV = ''' + json.dumps(REV) + ''';
      const RECT = ''' + json.dumps({k: v for k, v in R.items() if not k.startswith('@')}) + ''';
      const keysAll = new Set(); REV.forEach((b) => b[1].forEach((k) => keysAll.add(k)));
      keysAll.forEach((k) => $$('#cv-world [data-k="' + k + '"]').forEach((el) => gsap.set(el, { opacity: 0, y: 8, filter: 'blur(4px)' })));
      const last = {};
      REV.forEach(([t, ks, a, say]) => {
        ks.forEach((k) => $$('#cv-world [data-k="' + k + '"]').forEach((el) => tl.to(el, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.45, ease: 'power2.out' }, t)));
        if (!a) return;
        const r = RECT[ks[ks.length - 1]] || RECT[ks[0]];
        if (!r) return;
        const el = $('#cv-cur-' + a);
        const x = r[0] + Math.min(r[2] * 0.72, r[2] - 6), y = r[1] + Math.min(r[3] * 0.62, r[3] - 4);
        if (!last[a]) { tl.fromTo(el, { x: x + 160, y: y + 120, opacity: 0 }, { x, y, opacity: 1, duration: 0.6, ease: 'power3.out' }, Math.max(0, t - 0.6)); }
        else tl.to(el, { x, y, duration: Math.min(0.6, Math.max(0.25, t - last[a] - 0.05)), ease: 'power3.inOut' }, Math.max(last[a] + 0.02, t - 0.6));
        last[a] = t;
        const sayEl = el.querySelector('.say');
        tl.set(sayEl, { textContent: say }, t - 0.05);
      });
      // agents join: avatars, count
      const ORDER = ['lib', 'lead', 'copy', 'maker', 'rev'];
      ORDER.forEach((a, i) => { const av = $('#cv-avs .av[data-a="' + a + '"]'); gsap.set(av, { opacity: 0, scale: 0.4 }); tl.to(av, { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(2.2)' }, 0.3 + i * 0.4); tl.set('#cv-stAg', { textContent: String(i + 1) }, 0.3 + i * 0.4); });
      const viewer = $$('#cv-avs .av').filter((e) => !e.dataset.a); viewer.forEach((v) => gsap.set(v, { opacity: 1 }));
      // activity log: newest on top, 60px rows
      const LOGT = ''' + json.dumps([t for t, _, _ in LOG]) + ''';
      const items = LOGT.map((_, i) => $('#cv-li' + i));
      items.forEach((el) => gsap.set(el, { y: -60 }));
      LOGT.forEach((t, k) => {
        tl.fromTo(items[k], { opacity: 0, y: -60 }, { opacity: 1, y: 0, duration: 0.4, ease: 'expo.out' }, t);
        tl.set(items[k], { backgroundColor: '#333333' }, t);
        if (k > 0) tl.set(items[k - 1], { backgroundColor: '#2c2c2c' }, t);
        for (let j = Math.max(0, k - 14); j < k; j++) tl.to(items[j], { y: (k - j) * 60, duration: 0.4, ease: 'expo.out' }, t);
      });
      // status
      const ST = [[0, 0], [2.9, 0.08], [5.1, 0.2], [9.75, 0.36], [13.3, 0.55], [15.4, 0.7], [16.7, 0.8], [18.3, 0.92], [20.2, 1]];
      gsap.set('#cv-stBar', { scaleX: 0 });
      ST.forEach(([t, p], i) => { if (!i) return; tl.to('#cv-stBar', { scaleX: p, duration: 0.5, ease: 'power2.out' }, t); tl.set('#cv-stPct', { textContent: Math.round(p * 100) + '%' }, t); });
      tl.set('#cv-stTxt', { textContent: 'Estrategia lista para presentar' }, 20.2);
      tl.set('#cv-liveTxt', { textContent: 'Listo · en vivo' }, 20.2);
      // locked lanes: the lock pill pops once
      ['L3', 'L4', 'L5'].forEach((k, i) => { const p = $('#cv-world [data-k="' + k + '"] .lock'); if (p) tl.fromTo(p, { scale: 0.6 }, { scale: 1, duration: 0.45, ease: 'back.out(2.6)' }, 19.0 + i * 0.15); });
      // follow pill text like the product
      tl.set('#cv-ftxt', { textContent: 'Siguiendo a los agentes' }, 0);
      curs.forEach((el) => tl.to(el, { opacity: 0, duration: 0.3 }, 19.8));
      tl.to(app, { opacity: 0, scale: AS * 0.985, duration: 0.25, ease: 'power3.in' }, 20.55);
'''
s4 = scene('canvas', 20.8, '#cv-ground { position: absolute; inset: 0; background: #1e1e1e; }', '<div id="cv-ground"></div>\n' + app_build, cv_js, ground='#1e1e1e')
(OUT / 'canvas.html').write_text(s4)

# ================================================================= S5 how 36.6–44.6
cmd = 'make the lead canvas for acme.com'
cmd_html = ''.join(f'<span class="ch">{c if c != " " else "&nbsp;"}</span>' for c in cmd)
TERM = [('<b class="dot">⏺</b> <b>Skill</b>(lead-canvas)', ''), ('<i>⎿</i> Read acme.com: products, prices, colors', ''),
        ('<i>⎿</i> Subscribed · welcome email saved', ''), ('<i>⎿</i> Wrote leads/acme/lead.json', ''),
        ('<i>⎿</i> node scripts/build.mjs acme <em>✓</em>', ''), ('<b class="ok">✓</b> Live: <u>dieginmachin.github.io/lead-canvas/acme/</u>', '')]
term_html = ''.join(f'<div class="tl" id="hw-l{i}">{h}</div>' for i, (h, _) in enumerate(TERM))
LEADS = ['acme.com', 'northfield.co', 'solsticeskin.com', 'barrelandbloom.com', 'kitepaper.co', 'oakandember.com', 'lumenbrew.co', 'saltwood.mx']
lead_rows = ''.join(f'<div class="br" id="hw-b{i}"><span class="dm">{d}</span><span class="st" id="hw-s{i}">queued</span><span class="lk" id="hw-k{i}">/{d.split(".")[0]}/ <em>✓</em></span></div>' for i, d in enumerate(LEADS))
s5 = scene('how', 8.0, '''
    .hw-t { position: absolute; left: 110px; top: 110px; font: 900 88px/1 "Inter"; letter-spacing: -0.035em; white-space: nowrap; }
    #hw-term { position: absolute; left: 110px; top: 260px; width: 900px; height: 620px; border-radius: 18px; background: #141413; color: #e8e6e1;
      box-shadow: 0 30px 70px rgba(10,10,10,.22); overflow: hidden; font: 400 28px/1.55 "JetBrains Mono"; }
    #hw-term .top { height: 54px; display: flex; align-items: center; gap: 10px; padding: 0 22px; background: #1d1d1b; color: #a19f99; font: 500 28px "Inter"; }
    #hw-term .top i { width: 14px; height: 14px; border-radius: 50%; background: #3a3936; display: inline-block; }
    #hw-term .top span { margin-left: 16px; }
    #hw-term .bd { padding: 30px 34px; }
    .hw-claude { color: #d97757; font-weight: 500; margin-bottom: 22px; }
    .hw-prompt { display: flex; align-items: center; border: 2px solid #3a3936; border-radius: 12px; padding: 14px 20px; margin-bottom: 26px; white-space: nowrap; }
    .hw-prompt .gt { color: #8b8984; margin-right: 16px; }
    .hw-prompt .ch { display: inline-block; opacity: 0; }
    #hw-caret { display: inline-block; width: 14px; height: 30px; background: #e8e6e1; margin-left: 2px; }
    .tl { opacity: 0; white-space: nowrap; }
    .tl b.dot { color: #3fb06f; } .tl b { font-weight: 700; } .tl i { color: #9a9892; font-style: normal; margin: 0 10px 0 22px; }
    .tl em { color: #3fb06f; font-style: normal; } .tl b.ok { color: #3fb06f; } .tl u { color: #6cb8ff; text-decoration: none; }
    #hw-batch { position: absolute; left: 1070px; top: 260px; width: 740px; background: #fff; border-radius: 18px; box-shadow: 0 24px 60px rgba(10,10,10,.12); overflow: hidden; opacity: 0; }
    #hw-batch .hd { height: 70px; display: flex; align-items: center; justify-content: space-between; padding: 0 26px; border-bottom: 1px solid #ecebe7; font: 700 30px "Inter"; }
    #hw-batch .hd span { font: 500 28px "JetBrains Mono"; color: #6b6f76; }
    .br { height: 68px; display: grid; grid-template-columns: 1fr auto; align-items: center; padding: 0 26px; border-bottom: 1px solid #f2f1ed; font: 500 28px "Inter"; position: relative; }
    .br .st { font: 500 28px "JetBrains Mono"; color: #6b6f76; }
    .br .lk { position: absolute; right: 18px; top: 11px; padding: 6px 14px; border-radius: 9px; background: #e8f4ff; color: #0a5fa8; font: 600 28px "JetBrains Mono"; opacity: 0; }
    .br .lk em { font-style: normal; color: #1f8a4c; }
    #hw-count { position: absolute; left: 1070px; top: 915px; font: 800 34px "Inter"; letter-spacing: -0.02em; opacity: 0; }
    #hw-count span { color: #0d99ff; }
    #hw-zoom { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; background: #1e1e1e; clip-path: inset(0 0 100% 0 round 0); }
''', f'''
    <div class="hw-t" id="hw-t1">{W("One skill.")}</div>
    <div class="hw-t" id="hw-t2" style="left:1070px">{W("Or a whole batch.")}</div>
    <div id="hw-term"><div class="top"><i></i><i></i><i></i><span>claude — ~/lead-canvas</span></div>
      <div class="bd"><div class="hw-claude">✻ Claude Code</div>
        <div class="hw-prompt"><span class="gt">&gt;</span>{cmd_html}<span id="hw-caret"></span></div>{term_html}</div></div>
    <div id="hw-batch"><div class="hd">leads.csv<span>8 leads</span></div>{lead_rows}</div>
    <div id="hw-count"><span>8 canvases.</span> 8 links.</div>
    <div class="x-cursor" id="hw-cur">{CURSOR}</div>
    <div id="hw-zoom"></div>
''', '''
      tl.fromTo('#hw-term', { y: 70, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65, ease: 'expo.out' }, 0.0);
      words('#hw-t1', 0.35, 0.09);
      const chs = $$('.hw-prompt .ch');
      chs.forEach((c, i) => tl.to(c, { opacity: 1, duration: 0.01 }, 0.55 + i * 0.033));
      tl.fromTo('#hw-caret', { x: 0 }, { x: 0, duration: 0.01 }, 0);
      tl.to('#hw-caret', { opacity: 0, duration: 0.05 }, 1.75);
      [0, 1, 2, 3, 4, 5].forEach((i) => tl.fromTo('#hw-l' + i, { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.3, ease: 'expo.out' }, 1.85 + i * 0.23 + (i === 5 ? 0.15 : 0)));
      tl.fromTo('#hw-batch', { x: 80, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6, ease: 'expo.out' }, 2.75);
      words('#hw-t2', 2.85, 0.08);
      for (let i = 0; i < 8; i++) {
        tl.set('#hw-s' + i, { textContent: 'building…', color: '#0d99ff' }, 3.05 + i * 0.16);
        tl.to('#hw-s' + i, { opacity: 0, duration: 0.15 }, 3.4 + i * 0.16);
        tl.fromTo('#hw-k' + i, { opacity: 0, scale: 0.7, x: 20 }, { opacity: 1, scale: 1, x: 0, duration: 0.35, ease: 'back.out(2)' }, 3.4 + i * 0.16);
      }
      tl.fromTo('#hw-count', { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'expo.out' }, 4.85);
      tl.fromTo('#hw-cur', { x: 2000, y: 900, opacity: 1 }, { x: 1700, y: 375, duration: 0.85, ease: 'power3.inOut' }, 6.2);
      press('#hw-cur svg', 7.08);
      tl.to('#hw-k0', { backgroundColor: '#0d99ff', color: '#ffffff', duration: 0.1 }, 7.08);
      tl.to('#hw-zoom', { clipPath: 'inset(0 0 0% 0 round 0)', duration: 0.6, ease: 'power3.in' }, 7.25);
''')
(OUT / 'how.html').write_text(s5)

# ============================================================== S6 payoff 44.6–51.0
app_final = app('po', False)
s6 = scene('payoff', 6.4, '''
    #po-ground { position: absolute; inset: 0; background: #1e1e1e; }
    #po-cam { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; transform-origin: 0 0; }
    #po-card { position: absolute; left: 610px; top: 300px; width: 700px; background: #fff; color: #0a0a0a; border-radius: 22px; box-shadow: 0 40px 90px rgba(0,0,0,.45); padding: 38px 42px; opacity: 0; }
    #po-card .row { display: flex; align-items: center; gap: 20px; }
    #po-card .ok { width: 64px; height: 64px; border-radius: 50%; background: #1f8a4c; display: grid; place-items: center; }
    #po-card h3 { margin: 0; font: 900 54px/1 "Inter"; letter-spacing: -0.03em; }
    #po-card p { margin: 22px 0 0; font: 500 30px/1.35 "Inter"; color: #4b4f56; }
    #po-card .chips { display: flex; gap: 12px; margin-top: 26px; }
    #po-card .chips span { padding: 12px 18px; border-radius: 12px; background: #f1f0ec; font: 600 28px "Inter"; }
    #po-card .chips span.b { background: #e8f4ff; color: #0a6fc2; }
    #po-dim { position: absolute; inset: 0; background: rgba(10,10,10,.55); opacity: 0; }
''', f'''
    <div id="po-ground"></div>
    <div id="po-cam">{app_final}</div>
    <div id="po-dim"></div>
    <div id="po-card"><div class="row"><span class="ok"><svg width="34" height="34" viewBox="0 0 24 24"><path d="M4 12.5l5 5L20 6.5" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span><h3>Call booked</h3></div>
      <p>Mel Bros Co. · intro call with your studio</p><div class="chips"><span>30 min</span><span class="b">from the canvas</span></div></div>
    <div class="x-cursor" id="po-cur">{CURSOR}<span id="po-tag" style="position:absolute;left:52px;top:70px;padding:8px 16px;border-radius:6px 18px 18px 18px;background:#555;color:#fff;font:600 28px Inter;white-space:nowrap">The lead</span></div>
''', '''
      const AS = 1.5;
      const app = $('#po-app');
      gsap.set(app, { scale: AS });
      const cvEl = $('#po-cv');
      const CW = cvEl.clientWidth || 770, CH = cvEl.clientHeight || 672;
      const s = Math.min(CW * 0.95 / 2800, CH * 0.95 / 2360);
      tl.fromTo('#po-world', { x: CW / 2 - 1400 * s, y: CH / 2 - 1180 * s, scale: s }, { x: CW / 2 - 1400 * s * 1.06, y: CH / 2 - 1180 * s * 1.06, scale: s * 1.06, duration: 6.4, ease: 'none' }, 0);
      $$('#po-world .cur').forEach((el) => gsap.set(el, { opacity: 0 }));
      tl.fromTo(app, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: 'power2.out' }, 0);
      // the CTA button in the floating bar, in screen px
      const b = $('#po-app .fcta .btn-share');
      const br = b.getBoundingClientRect(), ar = app.getBoundingClientRect();
      const bx = ((br.left - ar.left) / (ar.width / 1280)) * AS, by = ((br.top - ar.top) / (ar.height / 720)) * AS;
      const bw = (br.width / (ar.width / 1280)) * AS, bh = (br.height / (ar.height / 720)) * AS;
      const BX = isFinite(bx) && bx > 0 ? bx : 1157 * 1, BY = isFinite(by) && by > 0 ? by : 950;
      // punch in on the floating bar
      const Z = 1.75, cx = BX + bw / 2, cy = BY + bh / 2;
      tl.to('#po-cam', { scale: Z, x: 1060 - cx * Z, y: 890 - cy * Z, duration: 0.9, ease: 'power2.inOut' }, 0.9);
      const tx = 1060 + bw * Z * 0.2, ty = 890 + 4;
      tl.fromTo('#po-cur', { x: 2000, y: 1150, opacity: 1 }, { x: tx, y: ty, duration: 1.0, ease: 'power3.inOut' }, 1.0);
      press('#po-cur svg', 2.15);
      tl.to(b, { scale: 0.9, duration: 0.08 }, 2.15).to(b, { scale: 1, duration: 0.14 }, 2.23);
      tl.to(b, { backgroundColor: '#1f8a4c', duration: 0.12 }, 2.2);
      tl.to('#po-dim', { opacity: 1, duration: 0.35, ease: 'power2.out' }, 2.35);
      tl.to('#po-cur', { opacity: 0, duration: 0.2 }, 2.4);
      tl.fromTo('#po-card', { y: 60, scale: 0.92, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(1.6)' }, 2.4);
      tl.from('#po-card .ok', { scale: 0, rotation: -40, duration: 0.5, ease: 'back.out(2.4)' }, 2.6);
      tl.to('#po-card, #po-cam, #po-dim', { opacity: 0, y: -30, duration: 0.3, ease: 'power3.in' }, 6.05);
''', ground='#1e1e1e')
(OUT / 'payoff.html').write_text(s6)

# ================================================================= S7 end 51.0–60
s7 = scene('endcard', 9.0, '''
    #ec-ground { position: absolute; inset: 0; background: #f4f2ee; background-image: radial-gradient(rgba(10,10,10,.08) 1.5px, transparent 1.5px); background-size: 30px 30px; }
    #ec-lock { position: absolute; left: 0; right: 0; top: 330px; display: flex; justify-content: center; align-items: center; gap: 30px; }
    #ec-mark { width: 124px; height: 124px; }
    #ec-word { font: 900 112px/1 "Inter"; letter-spacing: -0.04em; white-space: nowrap; }
    #ec-sub { position: absolute; left: 0; right: 0; top: 520px; text-align: center; font: 700 56px/1.1 "Inter"; letter-spacing: -0.025em; color: #0a0a0a; }
    #ec-sub .m { color: #6b6f76; }
    #ec-cta { position: absolute; left: 50%; top: 660px; transform: translateX(-50%); display: flex; align-items: center; gap: 18px; padding: 26px 40px; border-radius: 99px; background: #0a0a0a; color: #fff;
      font: 600 40px "Inter"; letter-spacing: -0.01em; white-space: nowrap; box-shadow: 0 20px 50px rgba(10,10,10,.2); }
    #ec-cta-in { display: flex; align-items: center; gap: 18px; }
    #ec-cta b { width: 52px; height: 52px; border-radius: 50%; background: #2FB36F; display: grid; place-items: center; }
    #ec-note { position: absolute; left: 0; right: 0; top: 800px; text-align: center; font: 500 30px "JetBrains Mono"; color: #6b6f76; }
''', f'''
    <div id="ec-ground"></div>
    <div id="ec-lock"><div id="ec-mark">{MARK}</div><div id="ec-word">Lead Canvas</div></div>
    <div id="ec-sub">{W("Free and open source.")}</div>
    <div id="ec-cta"><div id="ec-cta-in"><span>halloftemplates.com/lead-canvas</span><b><svg width="26" height="26" viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg></b></div></div>
    <div id="ec-note">MIT · runs in Claude Code · one lead or a batch</div>
    <div class="x-cursor" id="ec-cur">{CURSOR}</div>
''', '''
      tl.fromTo('#ec-cur', { x: 1900, y: 820, opacity: 1 }, { x: 720, y: 420, duration: 0.7, ease: 'power3.inOut' }, 0.0);
      press('#ec-cur svg', 0.72);
      tl.fromTo('#ec-mark', { scale: 0, rotation: -14 }, { scale: 1, rotation: 0, duration: 0.65, ease: 'back.out(1.9)' }, 0.78);
      $$('#ec-mark .mk-t').forEach((t, i) => tl.fromTo(t, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.4, ease: 'back.out(2.4)' }, 0.95 + i * 0.07));
      tl.fromTo('#ec-word', { clipPath: 'inset(0 100% 0 0)', x: -24 }, { clipPath: 'inset(0 0% 0 0)', x: 0, duration: 0.6, ease: 'expo.out' }, 1.0);
      tl.to('#ec-cur', { x: 1460, y: 760, duration: 0.8, ease: 'power3.inOut' }, 1.2);
      words('#ec-sub', 1.75, 0.09);
      tl.fromTo('#ec-cta-in', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'expo.out' }, 2.5);
      tl.fromTo('#ec-cta', { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'power2.out' }, 2.5);
      tl.fromTo('#ec-note', { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power2.out' }, 3.1);
      tl.to('#ec-cur', { x: 1318, y: 716, duration: 0.7, ease: 'power3.inOut' }, 3.4);
''')
(OUT / 'endcard.html').write_text(s7)

# ================================================================== root + audio
SC = [('hook', 0.0, 6.6), ('tension', 6.6, 3.8), ('reveal', 10.4, 5.4), ('canvas', 15.8, 20.8), ('how', 36.6, 8.0), ('payoff', 44.6, 6.4), ('endcard', 51.0, 9.0)]
VO_AT = {'01': 0.5, '02': 6.8, '03': 10.7, '04': 16.0, '05': 21.6, '06': 25.9, '07': 31.3, '08': 37.0, '09': 45.0, '10': 51.6}
import wave, contextlib


def wav_len(p):
    with contextlib.closing(wave.open(str(p))) as f:
        return f.getnframes() / f.getframerate()


VOD = {k: wav_len(HERE / 'assets' / 'voice' / f'{k}.wav') for k in VO_AT}
SFX = [  # (file, start, volume)
    ('pop', 1.0, 0.3), ('click-soft', 1.62, 0.4), ('whoosh-short', 2.35, 0.3), ('pop', 4.4, 0.35), ('whoosh-short', 6.25, 0.3),
    ('click-soft', 6.95, 0.25), ('click', 7.27, 0.22), ('click-soft', 7.59, 0.25), ('click', 7.91, 0.22),
    ('whoosh-short', 8.95, 0.3), ('click', 9.72, 0.5), ('whoosh-cinematic', 9.8, 0.3),
    ('pop', 10.65, 0.4), ('sparkle', 10.95, 0.18), ('whoosh-short', 13.0, 0.2),
] + [('click-soft', 13.0 + i * 0.13, 0.22) for i in range(5)] + [
    ('whoosh-short', 15.75, 0.3),
] + [('pop', 15.8 + 0.3 + i * 0.4, 0.22) for i in range(5)] + [
    ('whoosh-short', 15.8 + 2.05, 0.2), ('whoosh-short', 15.8 + 5.2, 0.2),
] + [('pop', 15.8 + t, 0.3) for t in (8.0, 8.4, 8.8, 9.2)] + [
    ('whoosh-short', 15.8 + 10.45, 0.2), ('whoosh-short', 15.8 + 13.35, 0.2), ('sparkle', 15.8 + 14.6, 0.15),
    ('whoosh-short', 15.8 + 15.4, 0.2), ('whoosh-short', 15.8 + 16.85, 0.2), ('whoosh-short', 15.8 + 18.3, 0.2),
] + [('click-soft', 15.8 + 19.0 + i * 0.15, 0.3) for i in range(3)] + [
    ('whoosh', 15.8 + 19.55, 0.25), ('sparkle', 15.8 + 20.2, 0.2),
    ('whoosh-short', 36.6, 0.3), ('key-press', 37.15, 0.35), ('key-press', 37.6, 0.35), ('key-press', 38.0, 0.3), ('click', 38.4, 0.35),
] + [('click-soft', 36.6 + 3.4 + i * 0.16, 0.22) for i in range(8)] + [
    ('pop', 36.6 + 4.85, 0.3), ('click', 36.6 + 7.08, 0.5), ('whoosh-cinematic', 36.6 + 7.2, 0.3),
    ('click', 44.6 + 2.15, 0.55), ('pop', 44.6 + 2.45, 0.45), ('sparkle', 44.6 + 2.6, 0.25), ('whoosh-short', 44.6 + 6.0, 0.3),
    ('click', 51.72, 0.5), ('impact-bass-1', 51.78, 0.45), ('whoosh-short', 53.5, 0.2),
]
SFXD = {}
for f, _, _ in SFX:
    if f not in SFXD:
        import subprocess
        SFXD[f] = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(HERE / 'assets' / 'sfx' / f'{f}.mp3')]).decode().strip())

hosts = '\n'.join(f'      <div id="{c}" data-composition-id="{c}" data-composition-src="compositions/{c}.html" data-start="{s}" data-duration="{d}" data-track-index="1" data-track-kind="graphics" data-width="1920" data-height="1080"></div>' for c, s, d in SC)
vo = '\n'.join(f'      <audio id="vo{k}" class="clip" src="assets/voice/{k}.wav" data-start="{VO_AT[k]}" data-duration="{VOD[k]:.2f}" data-track-index="2" data-volume="1"></audio>' for k in VO_AT)
sfx = '\n'.join(f'      <audio id="sfx{i:02d}" class="clip" src="assets/sfx/{f}.mp3" data-start="{t:.2f}" data-duration="{min(SFXD[f], 2.5):.2f}" data-track-index="{4 + i % 4}" data-volume="{v}"></audio>' for i, (f, t, v) in enumerate(SFX))
root = f'''<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <link rel="stylesheet" href="assets/canvas.css" />
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1920px; height: 1080px; overflow: hidden; background: #f4f2ee; }}
      #root {{ width: 100%; height: 100%; position: relative; font-family: "Inter", sans-serif; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="60" data-width="1920" data-height="1080">
{hosts}
{vo}
      <audio id="music" class="clip" src="assets/bgm/piano.mp3" data-start="0" data-duration="60" data-track-index="3" data-volume="0.14" data-fade-in="0.6" data-fade-out="2.5"></audio>
{sfx}
    </div>
    <script>
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
'''
(HERE / 'index.html').write_text(root)

# ------------------------------------------------------------------ captions
def ts(t):
    return f'{int(t // 3600):02d}:{int(t % 3600 // 60):02d}:{t % 60:06.3f}'


cues = []
for k, text in VO:
    start, dur = VO_AT[k], VOD[k]
    parts = [p.strip() for p in re.split(r'(?<=[.!?])\s+', text) if p.strip()]
    total = sum(len(p) for p in parts)
    t = start
    for p in parts:
        d = dur * len(p) / total
        cues.append((t, t + d, p)); t += d
vtt = 'WEBVTT\n\n' + '\n\n'.join(f'{i + 1}\n{ts(a)} --> {ts(b)}\n{p}' for i, (a, b, p) in enumerate(cues)) + '\n'
(REPO / 'docs' / 'media').mkdir(parents=True, exist_ok=True)
(REPO / 'docs' / 'media' / 'launch.vtt').write_text(vtt)
print('built', [c for c, _, _ in SC], 'sfx', len(SFX), 'cues', len(cues))
