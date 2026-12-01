# Lead Canvas

A live, Figma-style page that shows a lead their email strategy being built: five Email Studio agents work in multiplayer, an activity log rotates, and the canvas fills with a diagnosis, an audit of their real welcome email, flows, a 30-campaign calendar, on-brand designs, the Klaviyo flow and campaign, and a 90-day plan. Some of it is locked for the call. The page ends in booking a call.

Example: https://dieginmachin.github.io/lead-canvas/mel-bros/

## What the viewer can do

- First, a loading screen in Emaily's brand greets the lead by name next to their logo, fans out their real products and checks off the work done for them (their site, their welcome email, flows, calendar, designs, Klaviyo, the 90-day plan). It lasts about 8 seconds and "Ver la estrategia →" skips it. Add `?intro=0` to the URL to open without it.
- Watch it build. The camera follows whichever agent is working.
- Drag to move, ⌘/Ctrl + scroll or pinch to zoom, or pick a frame from the left panel.
- Hover any email in the flows (tap on a phone) to see its subject, preview, goal, content and the Klaviyo setting.
- After 4 seconds without touching anything, the camera goes back to following the agents.
- Book the call from the top bar, the floating bar, the side panel or the last frame.

## Install

Needs Node 18+ and Google Chrome (for screenshots). No npm packages.

```bash
git clone https://github.com/dieginmachin/lead-canvas.git
cd lead-canvas
node scripts/install-skill.mjs
```

The last command installs the Claude Code skill, so in any session you can say "haz el lead canvas para <marca>" and Claude follows `skill/lead-canvas/SKILL.md`.

## Make one for a new lead

```bash
node scripts/new-lead.mjs acme "Acme Co." acme.mx
```

1. Fill `leads/acme/lead.json` (fields in `SCHEMA.md`, example in `leads/mel-bros/`) and put the images in `leads/acme/img/`.
2. Save their welcome email as `leads/acme/welcome-email.html` (tracking and coupon code removed) and run `node scripts/email-to-png.mjs acme 1030`.
3. Build and take the screenshots:

```bash
node scripts/build.mjs acme
```

```bash
node scripts/shots.mjs acme
```

4. Check `docs/acme/shots/*`, then commit and push. GitHub Pages publishes `https://dieginmachin.github.io/lead-canvas/acme/` in a minute or two.

Preview locally before pushing:

```bash
python3 -m http.server 8765 --directory docs
```

Then open http://localhost:8765/acme/. Add `#final`, `#final-audit`, `#final-flows`, `#final-klaviyo`, `#final-campaign` or `#final-plan` to the URL to jump to the finished state of a frame.

## Files

| Path | What it is |
| --- | --- |
| `template/canvas.html`, `canvas.css`, `canvas.js` | The page. `canvas.js` renders every frame and the agents' timeline from the lead data |
| `leads/<slug>/lead.json` | Everything specific to one lead |
| `leads/<slug>/img/` | Logo, product photos, the welcome email screenshot |
| `scripts/build.mjs` | Builds `docs/<slug>/index.html`. `--inline` also writes `dist/<slug>.html`, one file with images embedded |
| `scripts/shots.mjs` | PNG screenshots in `docs/<slug>/shots/`; `overview.jpg` is the link preview image |
| `scripts/email-to-png.mjs` | Turns the saved welcome email into `img/welcome.png` |
| `scripts/new-lead.mjs` | Starts a lead from the example |
| `template/intro.css`, `intro.js` | The loading screen |
| `canvas.config.json` | Public base URL, default booking link, and `studio` (name and proof points shown on the loading screen) |
| `docs/` | What GitHub Pages serves (built files, do not edit by hand) |

## Privacy

This repo is public, and so is every `lead.json` in it. Keep it to public facts about the brand: no personal emails or phone numbers, no real coupon codes, no tracking links. The landing page at the root never lists leads.

The Klaviyo frames are mockups of how the setup would look and are labeled that way.
