# Lead Canvas

<p><a href="https://www.halloftemplates.com/lead-canvas">Website</a> · <a href="#never-used-a-terminal-start-here">Install guide for beginners</a> · <a href="https://dieginmachin.github.io/lead-canvas/mel-bros/">Live example</a> · MIT</p>

> If this saves you a pitch deck, **give it a ⭐**. It helps other studios find it.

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

## Designs that don't look generic

The 3 email designs are what the lead judges you on, so the skill follows [`DESIGN.md`](DESIGN.md) every time:

1. **Art direction first.** A short brief per lead: voice in 3 words, the brand's signature move, real palette and fonts, and a different job for each email.
2. **References.** 3 to 5 emails from other brands in the same space plus the lead's own. For each one Claude tells you what it's taking ("Taking: the cut-out hero on a flat colour").
3. **2 to 3 design rounds.** Each design is HTML rendered to PNG (`node scripts/design-to-png.mjs <slug>`). After each round Claude scores it on on-brand, hierarchy, originality and clarity, fixes the 3 weakest things and shows you the screenshots.
4. **Finish in Figma.** The same designs land in Figma as editable frames (auto layout, real text, brand styles, images as fills) so you can polish them yourself. Connect the Figma connector in Claude Code first (`/mcp`).

## Never used a terminal? Start here

You need a Mac or Windows PC, a paid Claude plan (Pro, Max or Team; Claude Code isn't in the free plan) and a free GitHub account. You do this once. After that, each lead is one sentence.

1. **Open the terminal.** Mac: press ⌘ + Space, type `Terminal`, press Enter. Windows: click Start, type `PowerShell`, press Enter. Every command below goes in there: paste it, press Enter, wait for it to finish.
2. **Install Claude Code.**
   - Mac: `curl -fsSL https://claude.ai/install.sh | bash`
   - Windows: `irm https://claude.ai/install.ps1 | iex`

   Close the terminal, open a new one and run `claude --version`. A version number means it worked.
3. **Install Node.js, Git and Chrome.** Download the LTS version from [nodejs.org](https://nodejs.org) and click Next until it finishes. Mac already has Git (it may ask to install "command line developer tools"; click Install). On Windows, install Git from [git-scm.com](https://git-scm.com/download/win). Get Chrome if you don't have it. Then open a new terminal and run `node -v`: you need v18 or higher.
4. **Star this repo, then make your own copy.** Click ⭐ Star at the top of this page, then Fork → Create fork. Your copy lives at `github.com/YOUR-NAME/lead-canvas`.
5. **Download your copy and install the skill.** Change `YOUR-NAME` to your GitHub username:
   ```bash
   git clone https://github.com/YOUR-NAME/lead-canvas.git
   cd lead-canvas
   node scripts/install-skill.mjs
   ```
6. **Open Claude and put your studio on it.** Run `claude` (the first time it opens your browser to log in), then tell it: *Set up canvas.config.json: my studio is Acme Studio, acmestudio.com, my booking link is https://cal.com/acme/30min and my GitHub username is YOUR-NAME*.
7. **Turn on your public links.** On GitHub, open your fork → Settings → Pages → Deploy from a branch → `main` and `/docs` → Save.
8. **Make your first canvas.** Tell Claude: *make the lead canvas for theirbrand.com*. It reads the site, asks which email to subscribe with, gathers references, designs 2 to 3 rounds (showing you each one), builds the canvas, puts the designs in Figma for you to edit and asks before publishing. Your link is `https://YOUR-NAME.github.io/lead-canvas/theirbrand/`. For a list of leads, see the batch section below.

**If something goes wrong:** "command not found: claude" means you need to open a new terminal, or run step 2 again. "node: command not found" means Node didn't install; download the LTS again. A link that shows 404 usually needs a minute or two for GitHub Pages; Settings → Pages should say "Your site is live".

## Run a batch of leads

Put the leads in a CSV, one per line as `slug,brand,domain` (a header line is fine):

```csv
slug,brand,domain
acme,Acme Co.,acme.com
north-roast,"North Roast",northroast.co
```

```bash
node scripts/batch.mjs leads.csv
```

It starts a folder for every new lead and prints each one's status: needs filling, needs welcome email, or ready. Then in Claude Code say "make the lead canvases in leads.csv" and the skill fills them one by one. `--build` builds the ready ones. Nothing is pushed or sent.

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
| `scripts/batch.mjs` | Starts and checks every lead in a CSV; `--build` builds the ready ones |
| `template/intro.css`, `intro.js` | The loading screen |
| `canvas.config.json` | Public base URL, default booking link, and `studio` (name and proof points shown on the loading screen) |
| `docs/` | What GitHub Pages serves (built files, do not edit by hand) |

## Privacy

This repo is public, and so is every `lead.json` in it. Keep it to public facts about the brand: no personal emails or phone numbers, no real coupon codes, no tracking links. The landing page at the root never lists leads.

The Klaviyo frames are mockups of how the setup would look and are labeled that way.

## License

MIT. See `LICENSE`.
