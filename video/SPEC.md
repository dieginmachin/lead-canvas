# SPEC · Lead Canvas launch film

GOAL:    an agency owner who sends audits and Looms sees them die, then watches five agents build a real strategy on a real brand, live, and wants to send one to their next lead.
OUTPUT:  HyperFrames, 1920 x 1080, 30 fps, 60 s (1800 frames). Narrated: the voice is the clock (10 lines, Kokoro af_heart, local).
LOOK:    light scenes on bone #f4f2ee, ink #0a0a0a, muted #6b6f76. Product scenes are the product's own dark editor (#1e1e1e canvas, #2c2c2c panels).
         Lead Canvas mark: #0a0a0a rounded square (radius 28%) holding a 2x2 tile grid (white, #2FB36F, #2FB36F, white 35%). #2FB36F is the Lead Canvas accent (its cursor, the CTA arrow). Red #e2161e = an audit issue and nothing else. Agent colours are the product's: Librarian #14ae5c, Estratega #9747ff, Copy #f24822, Maker #0d99ff, Reviewer #ffcd29.
         Display: Inter 900, 84–132 px, -3.5% tracking. UI: the product's own CSS (assets/canvas.css), the app laid out at 1280x720 and shown at 1.5x, punch-ins to 2.4x.
OBJECTS: real UI: the finished Mel Bros canvas DOM (ui/final.html, dumped from docs/mel-bros/index.html#final), its real images, its real log lines and agent names.
         Drawn (nothing real exists): the audit PDF and video player in the hook, the sent-mail list, the Claude Code terminal, the batch list, the booking card, the mark.
DATA:    from leads/mel-bros/lead.json only: 5 agents, 4 findings, 1 welcome email with 4 issues, 6 flows / 20 emails (3 locked), 30 campaigns (21 locked), 3 designs, 90-day plan.
         Hook numbers are the claim in the script (opened once, 40 seconds), shown as a viewer stat, not as research.
MOTION:  arrivals expo.out 0.5–0.7 s; camera power2.inOut 0.6–0.9 s; exits power3.in 0.25–0.3 s; reveals blur 4→0 + y 8→0 in 0.45 s (the product's own build reveal);
         title words blur 8→0 in 0.15 s, 0.07 s apart; cursors 0.6–0.9 s power3.inOut, press 0.1 s.
SHOTS:   S1 0–6.6 hook: audit PDF "Opened · 1 time"; video player stops at 0:40 of 6:12.
         S2 6.6–10.4 tension: sent follow-ups dealt one by one, each "No reply"; a blue cursor clicks the last one and the dark canvas floods out of it.
         S3 10.4–15.8 reveal: mark springs, wordmark wipes, subline, the five agent cursors fly in.
         S4 15.8–36.6 the build: avatars join, camera follows the agents frame by frame (diagnosis → welcome audit with 4 red markers → flows → calendar + designs → Klaviyo → 90-day plan → locked lanes) and pulls back to the finished file.
         S5 36.6–44.6 how: Claude Code runs the skill on acme.com; then a batch of 8 leads, each turning into its own link; the acme link is clicked and opens.
         S6 44.6–51 payoff: the lead's cursor clicks "Agendar llamada"; the booking card lands.
         S7 51–60 end card: the cursor clicks, the mark lands, wordmark, "Free and open source.", halloftemplates.com/lead-canvas; held 6 s.
BANNED:  dark void (dark scenes carry the product's dot grid); glow or particles; purple/blue gradients; three cards in a row; logo docked in a corner;
         titles drifting after landing; tilted 3D UI; any number not in DATA; breathing loops.
QA:      1.0, 3.5, 5.5, 8.0, 9.9, 12.0, 15.0, 18.0, 22.0, 24.5, 27.5, 29.5, 32.0, 34.0, 36.0, 38.5, 41.5, 44.0, 46.5, 48.5, 52.5, 55.0, 59.5.
