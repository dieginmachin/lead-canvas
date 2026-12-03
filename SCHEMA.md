# lead.json

One file per lead in `leads/<slug>/lead.json`. Everything on the canvas, including what the agents say in the activity log, comes from this file. `leads/mel-bros/lead.json` is the complete example.

Images live in `leads/<slug>/img/` and are referenced as `img/<file>`.

| Field | What it is |
| --- | --- |
| `slug` | Folder name and URL path: `https://dieginmachin.github.io/lead-canvas/<slug>/` |
| `title`, `description` | Browser tab title and link preview text |
| `brand` | `name`, `domain`, `logo` (white logo on dark, `img/logo-white.png`), `colors` (`ink`, `accent`, `gold`, `bone`) |
| `contact` | `name` and `initials` of the lead. The initials appear as the viewer avatar |
| `cta` | `url` (booking link) and `label` |
| `products` | Map of id → `{ name, price, img }`. Every product id used anywhere must be here; the build checks it |
| `diagnosis` | `source` (log line), `eyebrow`, `headlineHtml` (may use `<u>` for the highlight), `findings` (4 × `{ t, s, log }`), `idea` `{ title, body }` |
| `audit` | Their real welcome email. `headline`, `meta`, `from`, `subject`, `received` (how many arrived), `image` (`img/welcome.jpg`), `issues` (4 × `{ t, s, x, y }`, x/y = % position of the red marker on the image), `proposal` `{ count, e1, minis }` |
| `flows` | Unlocked flows have `name`, `goal`, `trigger` `{ label, kv, kvFilter }` and `steps`. Locked flows have `locked: true`, `trigger.label`, `slots` |
| `flows[].steps[]` | `email` `{ when, subject, preview, goal, content[], design? }` · `delay` `{ label, kv }` · `split` `{ q, yes, kv, why }` · `exit` `{ label }`. `kv` is the Klaviyo wording shown on hover and in the Klaviyo frame |
| `calendar` | `range`, `total` (e.g. 30), `items` (the visible ones: `{ date, title, type: s/e/l, angle }`). The rest show as drafts |
| `designs` | 3 email mocks. Types: `grid` `{ eyebrow, title, body?, cta, products[], code? }`, `launch` `{ ann, img, eyebrow, title, cta }`, `progress` `{ eyebrow, title, img, progress { left, right, pct }, cta }`, `custom` `{ src: "img/<name>.png", title, ref? }` (a bespoke design rendered with `scripts/design-to-png.mjs`; see `DESIGN.md`). Final designs should be `custom` |
| `moreDesigns` | Number on the locked "+N designs" card |
| `klaviyo` | `flow` (index of the flow to show built in Klaviyo), `sideStep` (index of the step whose email shows in the side panel), `sender`, `campaign` `{ name, recipients[], exclude[], subject, preview, sendTime, sendShort, design }` |
| `plan` | `title`, `months` (3 × `{ name, weeks, items[], focus? }`), `gate` `{ t, s }`, `metrics[]` |
| `next` | What is left for the call (list) |
| `intro` | Optional. Overrides for the loading screen: `headline` (wrap the brand in `[ ]` for the green marker), `eyebrow`, `products` (ids for the card fan, max 5). By default it greets `contact.name` and fans the first 5 products |
| `refollowMs` | Optional. Milliseconds of inactivity before the camera follows the agents again (default 4000) |

Rules for the copy: real facts only (prices, products and dates from the lead's site or emails). No invented results or revenue. Anything we do not know yet is shown as a redaction bar or saved for the call.
