# Voyager Archive — Personal Developer Portfolio

A personal portfolio for **Nur Mukti Budiman** (PPLG), themed as a message from Earth and inspired by the Voyager Golden Record.
It is a normal scrolling portfolio. The Golden Record only shapes the look, the loading screen and a few diagrams.

## What's new in this version
- **3D Voyager 1** (`assets/models/voyager.glb`, optimized from your upload) via Three.js: a receding background Voyager, a small Voyager orbiting the portrait card, and the **Contact scene where Voyager swings its dish toward a small blue Earth as soon as you start typing**.
- **Stretched golden wheel navigation** at the top (drawn in CSS, follows the accent color): each shortcut uses a Golden Record cover symbol (pulsar map, hydrogen, waveform, image frame, turntable, binary loops, stylus arm) with its label.
- **Background Voyager follows your cursor**, and the **hero portrait card can be clicked**: it is pushed away from where you click, drifts, then floats back (tune `K`, `C` in `initPush` in `js/script.js`).
- **New opening**: the record stutters like something is trying to start it, then spins up; a tiny Voyager aims at a small blue Earth. Includes synthesized **sound** (no audio files).
- **Decode animations**: thumbnails are revealed by a Golden Record diagram. Certificates use the waveform, games use record + stylus, web uses 0/1 binary, mobile uses hydrogen, UI/UX uses scan lines.
- **Certificates** are a horizontal, swipeable row of landscape cards.
- **Interactive color**: accent palette button (5 colors) plus a pointer-following glow on cards.
- **Light mode** has darker gold linework for visibility.

## Features
Dark (deep space) and Light (warm ivory archive) themes · Indonesian / English · Golden Record loading screen · persistent Voyager background that slowly recedes as you scroll · separate portrait card with aura, orbital rings and particles · automatic image-reconstruction animation (About) · animated stats · skill meters · project search + category filter + mission-report details · timeline · education and certificate viewer · mailto contact form · CV download · back to top · responsive nav · `prefers-reduced-motion` respected · lighter animation on phones.

## Tech
HTML5, CSS3, vanilla JavaScript, Three.js r160 (CDN, only for the 3D Voyager), Google Fonts, Lucide Icons (CDN). No framework, no backend. If Three.js or the model fails to load, 2D drawings are used instead.

## Structure
```
portfolio/
├── index.html        page structure
├── css/style.css     themes, layout, animation
├── js/config.js      ← EDIT YOUR CONTENT HERE
├── js/script.js      behavior (rarely needs edits)
├── js/voyager3d.js   3D Voyager scenes (Three.js)
├── assets/models/    voyager.glb
├── assets/images/    profile.jpg, golden-record.webp, projects/, certificates/
├── assets/documents/ CV-Nur-Mukti-Budiman.pdf (placeholder)
├── README.md
└── .nojekyll
```

## Sound
The loader plays synthesized sound (Web Audio). Browsers block audio until you interact, so tap **SOUND** on the loader (or anywhere) to enable it. The speaker button in the header mutes everything and is remembered.

## Decode animation kinds
In `config.js`: `fx: { web, mobile, game, uiux, cert }`. Kinds: `wave`, `record`, `binary`, `hydrogen`, `frame`, `pulsar`. Override any single item with `anim: "record"`.

## Edit your content (VS Code)
Open `js/config.js`. Two-language text is `["Indonesia", "English"]`.
- **Name, email, GitHub, LinkedIn, school, period:** `owner`
- **Photo:** replace `assets/images/profile.jpg` (portrait, ~3:4) or change `owner.photo`
- **CV:** replace the PDF in `assets/documents/`
- **Skills:** `skills` (levels are placeholders, keep them honest)
- **Projects:** `projects`. Put images in `assets/images/projects/`; use `"#"` for links you don't have yet.
  Add a **game project** by copying a block and setting `cat: "game"`. Remove `demo: true` for real projects.
- **Project details:** add `details: { background: [...], objectives: [...] }` to a project (fields in `detailFields`)
- **Experience, certificates, awards, trainings:** `timeline`, `certificates`, `awards`, `trainings`
- **Interface text:** `ui`

Everything marked PLACEHOLDER or `20XX` is an example. Replace it, don't invent achievements.

## Golden Record diagrams used
- **Record + stylus playback:** loading screen
- **Image decoding (scan lines):** portrait reconstruction in About
- **Hydrogen transition (time/length unit):** About
- **Pulsar map (location of the Sun):** Contact, as the signal's origin

## Deploy on GitHub Pages
1. Create a repository and upload the **contents** of this folder (`index.html` at the root).
2. Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)` → Save.
3. Open `https://<username>.github.io/<repository>/` after a minute.

All paths are relative. Preview locally with the VS Code *Live Server* extension (opening `index.html` directly also works).


---

## Quick guide: what you can change (added in this update)

Everything you see is still in place (placeholders included) so you can replace it with your own. Nothing was deleted.

| What | Where | How |
|---|---|---|
| Email / GitHub / LinkedIn | `js/config.js` → `owner` | Replace the `your.email@example.com` / `your-username` values |
| School name, years | `js/config.js` → `owner` | Edit the text |
| Projects (title, text, tech, links, image) | `js/config.js` → `projects` | Edit each item. Images go in `assets/images/projects/` |
| Certificates / awards / training | `js/config.js` | Same: edit the lists, images in `assets/images/certificates/` |
| Skills + levels | `js/config.js` → `skills` | Change names and numbers (0–100) |
| All visible texts (EN + ID) | `js/config.js` → `ui` | Each text is `["Indonesian", "English"]` |
| Your photo | `assets/images/profile.jpg` | Replace the file, keep the name |
| CV | `assets/documents/CV-Nur-Mukti-Budiman.pdf` | Replace the file, keep the name |
| Colours | `css/style.css` → top `:root` | Change the `--gold`, `--bg` values |
| Share preview (WhatsApp, etc.) | `index.html` → `<head>` (`og:` tags) | Edit title / description / image |

### Navigation and sound
- **Shortcuts:** the floating dock at the bottom replaced the disc. Edit names/icons in `js/script.js` → `NAV`; the names come from `ui` in `config.js` (`nav_home`, `nav_about`, …).
- **Sound:** the SOUND button (top right) toggles it. With sound on you get a soft ambient space bed (after your first click), a sweep when you change section, and the existing loader sounds. The ambient bed gets darker as you scroll deeper. Code: `Sfx` in `js/script.js`.

### Libraries
`js/vendor/` holds three.js and lucide so the site no longer depends on unpkg/jsdelivr. Don't edit it.


---

## New in this version: your real info + playable game

Everything marked **EDIT** in `js/config.js` is yours to change. Search the file for the word `EDIT`.

**Your Scratch game** (first card in Projects, plus a "Play my game" button on the home section)
- Visitors click **Play** and the game runs inside your portfolio. It only loads when they click, and stops when they close the window.
- Change the title and description: `projects` → the block with `id: "scratch-game"` → `title` and `desc`.
- To use a different Scratch game later: replace the number `1445873585` in the three links (`play`, `live`, `source`).
- Thumbnail: it uses Scratch's own picture. To use your own, put an image in `assets/images/projects/` and set `thumb: "assets/images/projects/your-image.jpg"`.

**HTML certificate (CoddyTech, in progress)**
- Shows as a card with an "In progress" badge. Add a progress bar by setting `progress: 40` (your real number, 0 to 100). `null` hides the bar.
- When you finish: delete `status: "ongoing"` and `progress`, then add `img: "assets/images/certificates/your-file.jpg"` and `year: "2026"`.

**School (SMK Negeri 2, started 2026, ongoing)**
- `owner.school` and `owner.period`. Add the city or full school name in `school` if you want.

**"Currently" line on the home section**
- `owner.now`. Delete the line to hide it.

**Experience timeline**
- The first two items (school and CoddyTech) are real. Copy any block to add more. The ones marked `[PLACEHOLDER]` are examples; replace or delete them.

**Placeholders left on purpose** so you can edit them: the 3 demo project cards, 2 demo certificates, the demo experience items, the demo award and training, email, GitHub and LinkedIn.
