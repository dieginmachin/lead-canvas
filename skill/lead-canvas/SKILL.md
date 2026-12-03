---
name: lead-canvas
description: Builds a live, Figma-style "email strategy in progress" page for a sales lead (agents designing in multiplayer, activity log, real welcome-email audit, flows, 30-campaign calendar, on-brand designs, Klaviyo flow and campaign, 90-day plan) and publishes it at a public link to send with the reply. Use when Diego says "lead canvas", "haz el canvas para <lead>", "lead magnet en vivo", "estrategia en vivo para <marca>", "replica lo de Mel Bros", or shares a lead's website and wants something to send so they book a call.
---

# Lead Canvas

The repo path is in `repo-path.txt` next to this file. Work there. Read `README.md` and `SCHEMA.md` first; `leads/mel-bros/lead.json` is the finished example to match in depth and tone.

Goal: the lead sees real work on their own brand, enough to trust it, not enough to do it without us. The page ends in booking a call.

## Steps

1. **Start the lead.** `node scripts/new-lead.mjs <slug> "<Brand>" <domain>`. This copies the example; every value must be replaced.
2. **Read the brand.** Open the site in the built-in browser. Collect: product names, prices, product image URLs, logo (white version for a dark header), brand colors (computed styles of buttons and headings), the popup offer, anything "coming soon", guarantees. Download images with `curl` into `leads/<slug>/img/` and shrink them: `sips -s format jpeg -s formatOptions 72 -Z 360 in.png --out name.jpg`.
3. **Subscribe and read the welcome email.** Ask the user which email address to use, then sign up through the site's popup. Find the email with the Gmail connector. Save its HTML as `leads/<slug>/welcome-email.html` after removing: the tracking pixel, tracked links (point them to `#`), tracked font links (use Google Fonts directly) and the real coupon code. Then `node scripts/email-to-png.mjs <slug> <height>` and look at the PNG; pick a height that ends right after the footer. Convert to jpg as `img/welcome.jpg`. If no email arrives, remove the `audit` block and say so.
4. **Read the conversation.** If there is an email thread with the lead, read what the studio already promised and make the flows match it.
5. **Design like a studio, not a template.** Read `DESIGN.md` and follow it: write `leads/<slug>/design-brief.md`, gather 3 to 5 reference emails from other brands in the same space plus the lead's own (show the user what you're taking from each), then design the 3 emails as HTML in `leads/<slug>/designs/` and render them with `node scripts/design-to-png.mjs <slug>`. Do at least 2 rounds, 3 when anything scores under 4: look at every PNG, score it, fix, render again, and show the user the screenshots and what changed each round. The final designs go into `lead.json` as `custom` designs.
6. **Fill `lead.json`.** Follow `SCHEMA.md`. 4 findings, 4 audit issues with marker positions, 3 detailed flows with full step detail (subject, preview, goal, content) and 3 locked ones, 9 visible campaigns, the 3 custom designs from step 5, the Klaviyo flow and campaign, the 90-day plan. Write in the lead's language. No invented numbers. Delete the `_todo` line.
7. **Build and look.** `node scripts/build.mjs <slug>` then `node scripts/shots.mjs <slug>`. Open every PNG in `docs/<slug>/shots/` and fix overlaps or text that runs out of its box. Serve `docs/` locally and watch the live run once in the browser.
8. **Finish in Figma.** Build the same 3 designs in Figma as editable frames, exactly as `DESIGN.md` section 6 says (auto layout sections, real text in the brand font, named styles, images as fills, nothing flattened), plus a frame with the brief, palette and references. If the Figma connector isn't connected, ask the user to connect it. Give the user the Figma link.
9. **Publish.** Commit and push to `main` (confirm with the user before the first push of each new lead). GitHub Pages serves it at `https://<github-user>.github.io/lead-canvas/<slug>/` within a minute or two. Open the URL to confirm.
10. **Draft the reply** (never send): short, in the studio's voice, the link, 3 bullets of what they will see, the booking link, and attach `shots/overview.jpg` and `shots/audit.jpg`.

## Batch

When the user gives a list or a CSV of leads: run `node scripts/batch.mjs <file>`, then do steps 2 to 8 for each lead it lists as "needs filling" or "needs welcome email", one lead at a time, in the CSV's order. Ask once for the subscribe email and use it for all of them. At the end, run `node scripts/batch.mjs <file> --build`, show a table of slug, status and link, and draft one reply per ready lead (never send). Confirm before pushing.

## Rules

- Everything in this repo is public, including each lead's `lead.json`. Never put private data in it: no personal emails other than the brand's public sender, no phone numbers, no real coupon codes, no tracking links.
- Never ship a design that fails the generic tells in `DESIGN.md`.
- Klaviyo frames are labeled "maqueta" (mockup). Do not add Klaviyo's logo.
- The landing page `docs/index.html` never lists leads.
