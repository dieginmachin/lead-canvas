# Design guide: emails that don't look generic

The canvas sells the call. If the 3 designs look like any template, the lead stops believing the rest. Follow this for every lead, in order. The skill reads it before step 5.

## 1. Art direction before pixels

Write a short brief in `leads/<slug>/design-brief.md` before you design anything:

- **Voice in 3 words**, taken from their site copy (not from your idea of the category).
- **Signature move**: the one visual thing only this brand does. A pattern, a photo style, a sticker, a type treatment, a colour clash. Find it on their site, packaging or Instagram.
- **Palette** with hex values read from computed styles (buttons, headings, backgrounds). Note which colour is the action colour.
- **Type**: their real fonts. If a font isn't on Google Fonts, use the closest Google match and say which.
- **Photography**: cut-out products, lifestyle, flat lay, hands, texture. Use their own images.
- **The 3 jobs**: what each email is for (for example: launch teaser, routine or education, offer or bundle). Three different jobs means three different layouts.

## 2. References

Before the first draft, gather 3 to 5 emails from other brands in the same space (Really Good Emails, Milled, or brands you subscribe to), plus the lead's own emails and site. Save screenshots in `leads/<slug>/refs/`. That folder is git-ignored: other brands' emails never go into the public repo.

For each reference, write one line: **"Taking: …"**. Take a move (a hero crop, a way to show a routine, a grid rhythm), never a whole layout. Show the user the list before designing.

## 3. Generic tells (none of these)

- The same layout three times: centred hero, three-product grid, one button.
- A hero that would still work with another brand's logo on it.
- Default fonts (Arial, Inter, Helvetica) when the brand has its own.
- Buttons that aren't the brand's action colour, or a red button because "sales are red".
- Gradients, glows or emoji headers the brand never uses.
- Product photos on backgrounds that fight the cut-out (white boxes on a coloured email).
- Everything in caps, everything centred, everything the same size.
- Placeholder copy, invented reviews, invented numbers or discounts.
- Copy that names the category instead of the product ("our products", "this season").

## 4. Craft checklist

- 600 px wide, built to be read on a phone: body text 15 px or more, tap targets 44 px or more.
- 3 text sizes at most per email. Clear order: what it is, why it matters, what to do.
- Spacing on a 8 px rhythm. Let one thing be big.
- Real product names, real prices, real offers from their site. Anything unknown stays out or goes to the call.
- CTA = verb + object ("Join the waitlist", "Restock your balm"), in the brand's action colour.
- Contrast passes WCAG AA on every text.
- A footer that matches the brand (their shipping promise, their social, their tone).

## 5. Design rounds (at least 2, usually 3)

Each design is an HTML file in `leads/<slug>/designs/<name>.html` (600 px wide, images from `../img/`). Render it with:

```bash
node scripts/design-to-png.mjs <slug>
```

After each round:

1. Look at every PNG at full size and at phone size.
2. Score it 1 to 5 on **on-brand**, **hierarchy**, **originality** and **clarity**, against the brief and the references.
3. Write the 3 things you'll change, change them, render again.
4. Show the user the screenshots and what changed. Stop when every score is 4 or more and the user is happy.

The finished PNGs go into `lead.json` as `{ "type": "custom", "src": "img/<name>.png", "title": "…", "ref": "…" }`. The built-in template types (`grid`, `launch`, `sticker`…) are only a starting point; use them for a first draft, not the final.

## 6. Finish in Figma

At the end, build the same designs in Figma so the studio can edit them:

- One page named `Lead Canvas · <Brand>`, one 600 px frame per email, named after its job.
- Auto layout sections inside each frame, named `Header`, `Hero`, `Body`, `Products`, `CTA`, `Footer`.
- Real text layers in the brand font, colour and text styles named for the brand. Images as fills. Nothing flattened into one picture.
- Next to them, a frame with the brief, the palette and the references.

Use the Figma connector in Claude Code (`/mcp` to connect it). If Figma isn't connected, ask the user to connect it; don't skip this step. Give the user the Figma link at the end.
