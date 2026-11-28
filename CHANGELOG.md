# Changelog

## 2.4.20

* Done on another tab: a blue dot on the tab icon (orange for a problem) and "Done · …" in the title, like a chat app
  that finished answering; both go away when you come back. The chime and the optional notification stay.
* Toasts: each sentence starts on its own line and a bold action ("Convert structure") is never split.
* SMILES box: the parser's long message is now "✗ Not a valid SMILES"; for a name, a shining "Is “caffeine” a name?
  Find its SMILES →" right after it.
* Results: "More information about this molecule ▾", plain text (no card, border or fill); the shine runs over the
  letters until it has been opened once.
* GLOMOS: the estimate reads "This run will optimise up to N candidate shapes with ANI, about M min on this server";
  the results footnote keeps only ⤓ JSON (the structure card already downloads XYZ); the line at the bottom of the
  explorer is gone (the notification after 10 minutes stays); "Practical tips" moved to Lesson 5.
* About: "How ELAYA works" has 5 steps (Check is part of Input: "checked as you type").
* Navbar: items are pills centred in the bar, with air above and below.
* A refresh keeps the page you were on (About, Contact) and the scroll position.
* Examples: Melatonin and Serotonin replaced by Fluoxetine (Prozac: CF₃, 6 rotatable bonds) and Penicillin G
  (β-lactam fused to a sulfur ring); both in the ANI-2x domain. The example file and the test were updated.

## 2.4.19

* **Share link**: "Share" next to Copy in the structure card copies a link with the results on screen (the structure,
  or the whole GLOMOS conformer set with energies, populations and rotational constants, and the selected
  conformer). The data travel inside the link (`#r=…`, deflate + base64url): opening it shows the same results,
  without running anything and without storing anything on the server. Very large sets keep the lowest conformers
  so the link stays under ~30 000 characters.
* **Done alert on another tab**: when a conversion or a GLOMOS run ends while you are on another tab, a short star
  chime plays, the tab title shows ★, and (if allowed: asked once when a GLOMOS run starts) a system notification
  appears. Nothing happens while the page is in view.
* **Compare conformers**: one round toggle in the conformer bar overlays the lowest-energy conformer (aligned on the
  heavy atoms, lavender) and shows RMSD and ΔE.
* **Name lookup**: typing a name that is not a SMILES ("caffeine") offers "Is it a name? Find the SMILES" (PubChem,
  `GET /api/name?q=`, cached).
* **History**: kept across visits (8 entries) and labelled with the molecule name when known (examples, PubChem).
* **Browser translation**: SMILES, file contents, format names (CML stays CML), code, conformer names and the brand
  are marked `translate="no"`; the files keep their lines when the page is translated.
* GLOMOS results: the notes under the table are one line ("Click a row to view it · ΔE without ZPE/thermal
  corrections") with ⤓ XYZ and ⤓ JSON.
* Server: `ux_more.js` added to the static whitelist; a test checks every script/stylesheet in index.html is served.

## 2.4.18

* Explorer: shorter step-2 hint, "Optional settings, then press **Convert structure** →".
* Explorer: the "Problems with the simulation? Taking too long? Try the desktop version" line moved out of the GLOMOS
  panel to the bottom of the explorer. During a GLOMOS run, a dismissible notification (bottom right) offers it after
  10 minutes of waiting, or when the run fails or reaches the server time limit.
* Viewer: the conformer bar (◀ Conformer 1/4 ▶) sits under the tool row, so it no longer covers Measure.
* About: hero and "How ELAYA works" are tighter; "Open the explorer" and the course links show without scrolling.
* Lesson 5 (GLOMOS): what GLOMOS is and why (the problem, the trick, the judge), "Evolution, translated" cards, and an
  animated genetic algorithm on a two-torsion energy map (random start, relax, select, mating, mutation; play / step /
  reset; starts when on screen, pauses when scrolled away, respects reduced motion).
* Lesson 6: the files also open in VESTA, Chemcraft, Avogadro, Jmol, PyMOL or GaussView.
* Cite: "Just remember" line with four chips (GLOMOS, RDKit, ANI, TorchANI); full references and the other
  technologies are folded under one link.

## 2.4.17

* Explorer, step 2: the hint now names the button. "Settings are optional (the defaults work). Then press
  **Convert structure** →", and once an option is changed, "✓ All set. Now press **Convert structure** →". It stays
  until Convert is pressed (↓ instead of → on phones).
* Results: "More information" is now "Want to know more about this molecule? Click here", with an (i) icon. It glows
  (pulse + shine) until it has been opened once in that browser; open, it reads "Hide molecule details".
* GLOMOS panel: the line under the parameters reads "Problems with the simulation? Taking too long? Try the desktop
  version…". During a run, the same tip appears in the live panel after 4 minutes, or if the run fails or reaches
  the server time limit.
* "Run GLOMOS on your own computer" moved from Contact to the mini-course, Lesson 5 (GLOMOS step by step). Every
  link to it (GLOMOS panel, live run, estimate, FAQ) opens the course there without marking skipped lessons as read.

## 2.4.16

* SMILES file: the drop bar is the SMILES field (same width, height and look) and always one line; once a file is
  loaded the format help/example is hidden and the table offers **Convert all** / **Convert selected** right away
  (tick boxes, click a row, select all). The Convert button uses that selection; the old modal is only a fallback.
* Citation: "ELAYA started from GLOMOS (F. Ortiz-Chi)…", with the references to cite (GLOMOS, RDKit/ETKDGv3, ANI-1ccx,
  ANI-2x, TorchANI; DOIs checked); the other technologies are behind "View all technologies".
* "Run GLOMOS on your own computer": a card in Contact (Docker / Python commands, copy), a line in the GLOMOS panel,
  a FAQ entry, and a link when a molecule is too large or slow for the public server.
* `/api/health` reports `glomos_max_atoms` and `lite_min_atoms`; the GLOMOS estimate uses them (a local install can
  raise them).
* README: GLOMOS is GLobal Optimization of MOlecular Systems (F. Ortiz-Chi); how to run without the server limits.

## 2.4.15

* Fix: the Serotonin example (and the example file and the builder benchmark) used 6-hydroxytryptamine; now
  serotonin, `NCCc1c[nH]c2ccc(O)cc12`. Benchmark re-run: same results (RDKit/Open Babel 13/13, NetworkX 11/13).
  A test checks every example chip against its PubChem InChIKey.
* Results: "More information ▾" under the formula line opens a two-column card: known compound (PubChem name,
  IUPAC name and CID, via `/api/pubchem/<inchikey>`, cached), functional groups, structure (rings, double/triple
  bonds, stereocentres, possible stereoisomers) and properties (mass, monoisotopic mass, H-bond donors/acceptors,
  TPSA, logP, Fsp3) with plain-language tooltips; InChIKey with copy. The open/closed state is kept for the session.
* Measure: back to click measurements only (length, Rg, size and H-bonds removed).
* About: "How ELAYA works" keeps only its label (no title, no "Tap a step"); the same space above and below the
  "Open the explorer" row.
* Contact: "Passion for building tools…" sits under the authors; each author chip opens a profile (ResearchGate,
  ORCID, OpenAlex).

## 2.4.14

* About: the pipeline sits right under the title, without its own card or divider, and "Open the explorer" with
  the two questions moved below it; more space before the course. "Continue" only replaces "Start from zero" after
  lesson 1 (lesson 0 is read in a glance).
* Contact: Gabriela's card keeps her bio and "Passion for building tools…" (its LinkedIn/GitHub are hers); the team
  is a separate "Project authors" card at the end, one chip per author.
* SMILES file: the drop zone looks like the single SMILES field (light pill), centred on "① Input Type", a bit to
  the right.
* SMILES field: ✕ 3 px further in.
* Measure: the hover tag (C1, O5…) is a solid mint chip with dark bold text above the atom.
* Header: closed a stray `<h2>`.

## 2.4.13

* GLOMOS for large molecules on the free server (512 MB, 0.1 CPU). From 60 atoms (with H) a fast engine is used:
  MMFF94 pre-relaxation of 2x candidates (only the lowest go to ANI; repeats of known conformers are skipped),
  screening with one ANI network in float32, polish of the 4 best and final ranking with all 8 networks by
  single points loaded one at a time (their spread is reported). Oxytocin (135 atoms, 25 rotors): ~90 s of CPU
  instead of hours, ~200 MB of private memory. Limit: 140 atoms with H (`ELAYA_GLOMOS_MAX_ATOMS`).
* Starting structures are built by the GLOMOS worker (with progress) instead of inside the HTTP request.
* ANI forces are evaluated in chunks (`ELAYA_ANI_BATCH_ATOMS`, default 280 atoms per pass) to cap memory;
  `MALLOC_ARENA_MAX=2`.
* NetworkX and SciPy are preloaded in the background after start-up (the first NetworkX conversion no longer pays
  ~3 s of imports on a small CPU). The layout itself is unchanged: NetworkX Kamada-Kawai with chemical distance
  targets.
* 3D | 2D toggle: one joined control again, rounder.
* Example hint: ✨ bottom-left and top-right (diagonal).
* About: button and both questions on one line; once the course is started "Continue" replaces "Start from zero".
* "How ELAYA works" (the pipeline) is now its own band above the course, with a short title; the explorer links to
  it from the empty results card.
* SMILES field: ▾ (show all) and ✕ (clear, dark red) at the end; the text no longer runs under them. Popover in
  English (Copy / Close).
* Technologies and authors moved from About to Contact (team line in the author card, "Built with" in the citation
  panel); Contact texts shortened; FAQ updated (size limit, fast engine).
* Measure: whole-molecule length, radius of gyration, size along the principal axes and intramolecular hydrogen
  bonds (can be drawn), without clicking.

## 2.4.12

* Example hint: the ✨ sit above the highlighted word and no longer cover the neighbouring examples.
* Contact: "How can you help?" has the same background as the author card.
* Lesson 0: "How the page works" label and a line explaining the flowchart is the pipeline behind Convert, not the
  course outline.
* About header: two questions, general then specific — "New to chemistry? Start from zero ↓" and "Curious what a
  conformational analysis is? ↓" (opens the Conformers lesson).
* SMILES file: thinner drop zone with smaller text; SMILES in the example shown in light blue, aligned.

## 2.4.11

* Views: back to two independent switches, 3D and 2D (both on = side by side; both off = a short hint).
* "Share your feedback" uses the ELAYA SMILES title style (white italic with gold glow).
* The example hint shows twinkling ✨ instead of a pointing hand.

## 2.4.10

* Fix: in 3D + 2D (and on phones) the 3D model was cropped left and right, because the fit used the panel height
  only; the fit now accounts for the panel aspect ratio.
* `validation/benchmark_builders.py` + results: the builder benchmark reported in the manuscript.

## 2.4.9

* SMILES box: animated placeholder "Type a SMILES · e.g. …" types an example while the matching example word
  lights up with a small 👆, so it is clear the examples can be clicked (static with reduced motion).
* SMILES file: compact drop zone; help, a light-blue divider, the example (monospace, aligned) and the download
  button on one line.
* Notifications back to the earlier look: top right, "✔ Molecule successfully converted / SMILES: …".
* About header: actions on one line ("New here? Mini-course ↓", "Continue: <lesson> ↓").
* Contact: purple→blue→teal bar on top of each card; "Share your feedback" in the ELAYA gold.

## 2.4.8

* 2D drawing can be zoomed (wheel / pinch), moved (drag) and reset (double-click or Fit).
* Image and Record capture what is on screen: 2D, or 3D + 2D side by side (with the current 2D zoom).
* "About" is now "What is SMILES?" (short "SMILES?" on phones); lesson 1 has the same title.
* Everything is remembered per visit (sessionStorage), not per device: course progress, tour, options, last
  format; data older versions left on the device is cleared.
* Shorter texts: GLOMOS description and estimate ("≤ 44 ANI relaxations · ≈ 3 min"), file drop zone ("Drop or
  browse"), file help ("One molecule per line: SMILES and an optional name").
* Contact: "How can you help?" as four tiles with icons; title spaced evenly between the menu and the cards.
* Fix: on phones the explorer stayed visible under the About / Contact tabs.

## 2.4.7

* **Fix**: a second conversion in the same session re-used the previous molecule (two bindings of `molecules`
  in app.js); the box content is now always what gets converted, so the result and the notification match the input.
* View switch is one choice: **3D · 2D · 3D + 2D** (the chosen one is the white pill; same colours as before).
  In 3D + 2D, Fit and full screen use dark ink over the white drawing.
* Notifications back at the top, over the title area, solid and one line: "✔ Successfully converted <SMILES>".
* About: lessons start higher; the Contact orbit animation, larger, around the ELAYA logo in the header.
* Contact: author card back on the left, "How can you help?" (report, suggest, contribute, cite) on the right.

## 2.4.6

* Viewer tools, Speed, Fit and full screen without backgrounds or shadows (icon + word, readable over the molecule);
  in 2D the full-screen icon was white on white and the bottom bar had a dark band: fixed.
* About: tighter header so the course starts higher; "New to chemistry?" and "Continue the course" are plain links
  that turn gold on hover, like the example molecules.
* Contact simplified: the four cards are replaced by one row of links (Report a problem · Suggest a feature ·
  Contribute on GitHub · Cite ELAYA); shorter report intro; author shown as a quiet line at the end.
* Next to the examples: "Only have the formula? Get its SMILES ↗" (SMILX-isogenerator).

## 2.4.5

* Fewer frames: viewer tools (Image, Record, Measure), Speed and Fit / full screen are borderless tonal pills;
  About (hero buttons, lessons, course menu, flowchart, tools, resources) and Contact (cards, author links, report
  form, citation, FAQ) are told apart by tone instead of outlines.
* "Guided tour" in the top bar looks like the other menu items, in a lighter italic so it reads as a helper.

## 2.4.4

* Guidance without frames: no outline around the input box, the settings or the Convert button; Convert keeps a soft
  glow. Settings hint shortened to "Optional settings, then Convert".
* Measure panel: compact (current value + earlier ones, Copy / Clear, ✕ to stop); nothing overlaps it; no duplicate
  atom label under the pointer.
* Structure checks: the "Stereo ✓ / Bonds ✓ / A·B·C GHz" chips are gone; a warning appears only when the 3D
  structure does not match the SMILES (or NetworkX gives an approximate layout). Course and tour texts updated.

## 2.4.3

* **Measure fixed**: atom clicks were ignored because 3Dmol builds its pick list while rendering and the view was
  paused before the first render; it now renders once when measuring starts. Speed slider hidden while measuring.
* One style for every drop-down: dark, readable, smaller text; in Chrome 135+ the open list is fully styled too
  (rounded, dark, ✓ on the chosen option).
* Removed the step bar; "Guided tour" moved to the top menu. Hints (Start here → choose options → Convert) stay.
* Enter no longer converts; all "press Enter" texts removed. Placeholder: "Enter a SMILES string (not a molecular
  formula)".
* Examples back to plain words with a simple colour change on hover; Oxytocin like the others.
* Recording: the 3-2-1 countdown and the elapsed time are shown inside the Record button; the dark box that
  covered the button is gone.

## 2.4.2

* **Measure tool** in the viewer: click 2 atoms → distance (Å), 3 → angle (°), 4 → dihedral (°); values drawn in
  3D and listed (copyable); rotation pauses while measuring.
* Viewer tools now say what they do: Image (PNG) · Record (video) · Measure.
* Step bar: one compact line; the ✓ no longer covers the step number; step 2 has its own instruction ("change the
  options or keep the defaults") so it is never skipped silently; step 3 emphasis is on the Convert button itself
  (pulse + "or press Enter ↵"); the misleading "Next: Convert" label was removed.
* Search bar: shorter placeholder, "Start here" bubble; the formula line (✓ formula · mass · atoms · rotatable bonds)
  moved to the results card / structure card. Errors still show under the box.
* Examples: "Examples:", alphabetical, plus Oxytocin ♥ (the "love hormone").
* No molecule is preloaded on the first visit any more (it skipped the steps and cost a cold conversion).
* Results column scrolls with the page instead of being a sticky box with its own scrollbar.
* Videos: all video cards link straight to YouTube (all checked); "Video" tag is purple instead of red.
* About: less space between the header and the course; "More below" button brighter, with a glow.

## 2.4.1

* No more white areas. Following dark-theme colour practice (Material Design): raised parts use slightly lighter dark
  surfaces instead of white, text is off-white, accents are desaturated (soft mint #8fe3cb, lavender #c9a7f0).
* Results placeholder, tutorial menu, interactive tools, Contact cards and report form, tour, welcome card and the
  "More below" button are dark, raised surfaces; mint marks "you are here / do this" (current step, current lesson,
  action buttons).

## 2.4.0 — clearer for first-time users

### Explorer
* **Step bar** under the title: 1 Enter a molecule → 2 Choose settings → 3 Convert → 4 Explore & download. It follows
  what you do: the next step glows (pulsing ring), finished steps get ✓, step 3 spins while working; click a step to
  jump to it. On phones it becomes four dots with only the current step spelled out.
* **Spotlight on the next action**: the input box is highlighted until a molecule is entered (settings and viewer
  dimmed), a "Start here" bubble points at it, and "Next: Convert" + a pulsing Convert button once the SMILES is valid.
* **Empty results card** instead of a "Download XYZ file" button with nothing to download.
* **Guided tour** (8 steps, spotlight + card, keyboard ← → Esc), offered once on the first visit and always
  available from the step bar.
* Viewer controls (Fit, full screen, speed) sit on a dark pill so they stay visible over the white 2D drawing.

### Menu, zoom and layout
* Animated indicator under the active menu item; clearer active state.
* About hero: more space below the menu, no fixed height (the title was hidden behind the menu and buttons were cut
  when zooming), aligned with the course on wide screens.
* Input row rebuilt as a grid (no negative margins): the examples no longer overlap "SMILES File" at 125–175 % zoom.

### About / Contact
* Course menu is a light "Tutorial" card: "You are on lesson N of 7", progress bar, highlighted current lesson.
* Interactive parts (SMILES playground, butane explorer, GLOMOS stepper, quiz) are light cards with a "Try it" badge;
  "next lesson" and course buttons are light.
* Contact: the action cards and the report form are light cards.
* Floating **"More below" ↓** button (bouncing) on About and Contact; jumps to the next block and turns into
  "Back to top" at the end.

## 2.3.1

* Authors: Gabriela Vidales-Ayala, Filiberto Ortiz-Chi, Gabriel Merino, Luis Ortiz-Gonzalez (page, footer, BibTeX,
  README); © 2026.
* Course progress: a lesson is ticked when you scroll to its end or stay on it for a few seconds; finishing the quiz
  ticks it; lessons skipped over by a jump are not counted. Reset button, "Continue the course" button in the
  header and a message when all 8 lessons are done. (Before, the tick needed the "next" button fully visible for
  1.5 s, which often never happened.)
* Course search (press "/"): lessons, tables, glossary, resources, GLOMOS steps and quiz; Spanish words work
  (conformero, enlace, anillo…); results highlighted and the target flashes; recent searches kept for the session.
* Lesson 0: the video and the PNG flowchart are replaced by an animated, clickable flowchart drawn in code (each
  step explains itself and opens its lesson).
* Same background gradient as the explorer on About and Contact; Contact gets an orbit animation like the logo ring.
* Links checked one by one: JoVE (paywalled) replaced by Khan Academy's butane video; ASE now ase-lib.org.
  Info icons: RDKit documentation (3D construction), Sherrill's molecular-mechanics lecture, Georgia Tech
  (force fields), LibreTexts (conformers); each tooltip says where the icon leads.
* Back-to-top button on long pages.

## 2.3.0

### About → interactive mini-course (for people with no chemistry background)
* Eight short lessons with a sticky table of contents (scroll-spy, ✓ for lessons read, remembered in the browser),
  reading-progress bar and "next lesson" buttons; on phones the contents become a scrollable chip bar.
* **SMILES playground**: type or pick an example; every character is explained on hover/tap (atoms, bonds, branches,
  ring closures colour-paired, stereo), unclosed rings/branches are flagged, and the server draws the molecule and
  gives formula, mass, rings, rotatable bonds and stereocentres. "Build it in 3D" sends it to the explorer.
* **Butane conformer explorer**: Newman projection with a dihedral slider (and auto-rotate), energy curve, and
  Boltzmann populations with a temperature slider.
* **GLOMOS step by step**: 7-step stepper with ASCII diagrams, each mapped to the parameters of the GLOMOS panel.
* Lessons on 3D methods and quality checks, force fields vs ANI, reading results (ΔE, populations, rotational
  constants, file formats), a 5-question quiz, curated tutorials/videos/papers and a glossary.
* Technologies table updated (Waitress, OpenBabel, NetworkX, TorchANI, ASE, 3Dmol.js); outdated entries removed.

### Contact
* Guided problem report: fills in version, browser, screen and the current settings (incl. all GLOMOS parameters),
  prefills the SMILES from the explorer, previews the report, opens a GitHub issue or copies it.
* "Suggest a feature" opens an issue labelled enhancement; compact 3-card layout.
* Citation card with BibTeX (version filled in from the server) and copy button.
* FAQ: cost, data retention (GLOMOS job files deleted ~2 h after the job), supported molecules, run time, ANI model
  choice, reproducibility, running locally with Docker.

### Explorer
* The structure card (formats, downloads, QA chips) stays hidden while GLOMOS runs and appears with the conformers.
* File upload: drag-and-drop zone, .smi/.txt/.csv/.tsv with names, a downloadable example file, and a checked
  summary table (`POST /api/validate`) with "Remove invalid".
* All links that open a new tab use `rel="noopener"`.

## 2.2.1

* Fullscreen: leaving it restored an inline `position: relative`, so the viewer lost its sticky layout and the
  controls (Fit, fullscreen) landed on the footer. The stylesheet position is restored and the view re-fitted.
* Format tabs: switching back to XYZ kept the previous format's text (the card assumed app.js had rewritten it).
  The card now always writes its own content and discards stale exports; the record name inside MOL/SDF/PDB is
  readable ("dopamine | conformer 1 (mating_004_0002)"); file names stay safe.
* GLOMOS parameters in two compact rows (label above its field, 6 per row; 4 on tablets, 2 on phones).
* "Running" badge replaced by an ASCII lab driven by the job's real events: one worker spins bonds, candidates ride
  a conveyor belt, the other relaxes and stamps them; a new generation makes them cheer; click to say hi.
  Static frame with prefers-reduced-motion. Hidden when the job ends.
* Space: on desktop the results column is as tall as the 3D view and scrolls inside (no long page with an empty area
  under the viewer); the log collapses when the job ends; compact one-row stats; wider results column (3:2).

## 2.2.0

### Viewer and results
* **The whole molecule is always in view.** The 3D view has a bounded height and stays in sight (sticky)
  while the results column scrolls; it is re-fitted whenever its box changes size (ResizeObserver).
  Before, it stretched to the height of the GLOMOS card (1500 px+) and the molecule was cropped. New "Fit" button.
* **Conformer bar over the 3D view** (◀ Conformer 2/6 ▶ · name · ΔE · population), synchronised with the
  highlighted row of the GLOMOS table; ← → keys browse conformers (or the molecules of a file).
* **Structure card with format tabs** (XYZ · MOL · SDF · PDB · MOL2 · CML) for every result: single SMILES, file
  batch and GLOMOS. Title of what is on screen (molecule i/n with its name from the .smi file, or conformer i/n),
  Copy button, "Download <FORMAT>" for the structure on screen and "Download all N molecules/conformers" as .zip.
  The separate format selector of the GLOMOS card was removed (one list of formats).

### Interface ↔ backend audit (tests/test_ui_contract.py)
* Every control is checked against the backend: ANI model and screening choices, presets (identical numbers in
  page and server), min/max of every GLOMOS field = server limits, every parameter reaches the GA's INPUT.txt,
  every method x force-field choice is applied as selected, export formats, scripts served, and (with a toy
  potential) that a random seed reproduces a run and that Ecut and Keep best bound the result.
* Found and fixed: the time limit accepted 60 min while the server capped it at 20 without saying so. The field
  now takes its maximum from /api/health and explains the limit.

### Convenience
* SMILES field: ✕ to clear; live check while typing (formula, mass, atoms, rotatable bonds, or the parser's error).
* Options are remembered in the browser (method, force field, GLOMOS settings, format); post-optimisation is not
  restored, so GLOMOS never starts by itself.
* GLOMOS estimate: number of ANI relaxations of the chosen settings and, after one run on the server, an
  approximate duration scaled by the number of atoms.
* GLOMOS parameters in two columns; info icon of post-optimisation links to a text on conformers (LibreTexts)
  instead of the repository; no "Connection established" toast on every visit; GLOMOS option disabled when the
  server cannot run it.

## 2.1.1

* Example molecules as visible chips (mint outline, highlighted when selected) on one line with the SMILX link
  ("Only a formula? SMILX-isogenerator"); Oxytocin removed from the chips (it is already the first-visit demo).
  The previous colour (#42e27273, 45 % opacity) made them almost invisible.
* Enter in the SMILES field runs Convert; examples are real buttons (keyboard accessible).

## 2.1.0

### GLOMOS speed (same results)
* **Batched relaxation** (`elaya_glomos/libbatch.py`): every candidate of a generation is relaxed together, with one batched
  ANI forward/backward pass per step instead of one call per structure. The optimiser is an exact re-implementation of
  `ase.optimize.LBFGS` (memory 100, alpha 70, maxstep 0.15, staged fmax), run independently per structure: steps, positions
  and energies are identical to the sequential ASE run (tests compare them bit for bit with MMFF; the batched torch
  evaluator matches torchani's ASE calculator to 1e-15 eV). Measured on an ANI-1ccx-sized ensemble with the step counts of a
  real dopamine run: 2.7x less relaxation time (about 20 min -> 7 min on the 0.1-CPU Render instance).
* **Optional single-network screening** (`screening: "single"`, "Screening" selector in the GLOMOS panel): candidates are
  relaxed with the first network of the ANI ensemble and the final polish/ranking uses the full ensemble (8.4x with batching
  on the same run). Default stays `ensemble`; the choice is recorded in the result metadata.
* `ELAYA_TORCH_THREADS=auto` (new default): torch threads = whole CPUs of the container (cgroup quota), 1..4. Two threads on
  a 0.1-CPU instance only added contention. `/api/health` reports `cpus` and `torch_threads`.
* A cancellation/time limit in the middle of a batch keeps the structures already relaxed (`sink`).

### 3D generation and viewer
* **Double/aromatic bonds are drawn**: the viewer now prefers the MOL block (bond orders) over XYZ. GLOMOS conformers carry
  a MOL block too (`conformers[i].mol` in `/api/glomos/result`).
* **NetworkX method rewritten**: Kamada-Kawai stress layout (still NetworkX) with target distances for every atom pair from
  the molecular graph (RDKit topological distance bounds; through-bond path length for distant pairs), least-squares scaling
  to angstrom, then inversion of wrongly oriented stereocentres / double bonds and re-layout. Bond-length RMSE vs MMFF went
  from 0.20-0.44 A to 0.04-0.15 A; bonds and stereo now match the SMILES for typical drug-size molecules (fused polycycles and
  macrocycles remain approximate and are flagged). It now returns a MOL block and a stereo report.
* OpenBabel results now include the stereo check (`stereo_qa`).
* Under the viewer: chips with the stereo check, bond check, "approximate layout" warning and rotational constants.

### Responsive layout and details
* Mobile: Convert button right after the selectors (it was below the viewer whenever the GLOMOS panel was hidden); SMILES
  field full width (the hidden "show full SMILES" button took half the row); "View code" shows the icon only; long SMILES
  no longer widen the page; GLOMOS parameters with the label above the field, two per row.
* Desktop: GLOMOS parameter fields no longer overlap the next label.
* Notifications stack at the bottom-right (click to dismiss, at most 3) instead of covering the title; long SMILES are
  shortened in messages and in the download button.
* `prefers-reduced-motion` respected; visible keyboard focus on the main controls.

## 2.0.3

* **GA duplicate handling kept the wrong copy.** When an offspring was a duplicate (same USR shape,
  |dE| <= tol_energy) of a structure already in the population, the offspring was always dropped, even
  when it was lower in energy. Seen on the production server with dopamine: `mutant_002_0002`
  (-323869.198 kcal/mol) was discarded in favour of `random_000_0001` (-323869.119). Duplicates are now
  resolved over the union of population and offspring (`merge_population`), so the lower-energy
  member always survives. Regression test added.
* `/api/health?deep=1` runs the ANI self-test in a separate process (with a timeout). Before, it imported
  torch into the web server, which then kept ~250 MB for the life of the process (half of a 512 MB instance).
* Frontend: no `viewer.render()` while the 3D viewer is hidden (removes the last
  `GL_INVALID_FRAMEBUFFER_OPERATION` lines).

## 2.0.2

* **The local GLOMOS package is now `elaya_glomos/` (was `glomos/`).** PyPI has an unrelated `glomos` package
  (0.3.x, installed by ELAYA v1 with `pip install glomos`) that has no `libreport.py`. When it is present in the
  deployment it can be imported instead of the local folder, giving
  `Could not start GLOMOS: No module named 'glomos.libreport'` and `ani_weights: null` in `/api/health`.
  A unique name makes that impossible.
* Dockerfile: removes a stale PyPI `glomos`/`aegon` and checks at build time that `elaya_glomos` imports
  (the build fails instead of the first GLOMOS request).
* `/api/health`: `glomos_package` (path or import error); `ani_weights` shows the error instead of `null`.

## 2.0.1

### Why GLOMOS still failed in 2.0.0 (found by running the real pipeline: RDKit + ASE + torch + torchani)
v2.0.0 was written and tested only with stand-ins for RDKit/ASE (see `tests/conftest.py`), so these were never exercised:

1. **`Bond.IsInRingOfSize` does not exist in RDKit** (the method is `IsInRingSize`). It is only evaluated for double
   bonds, so butane or glucose worked, but *every molecule with C=O or C=C* (peptides, aspirin, dopamine, the
   examples...) made `/api/analyze` and `/api/glomos/start` fail with HTTP 500.
2. **`torchani 2.2.4` imports `pkg_resources`**, removed in setuptools >= 81. On a fresh install every ANI
   optimisation failed; because errors were caught per structure, the only visible message was
   "All starting structures were discarded after ANI relaxation". `setuptools<81` is now pinned.
3. **torchani 2.2.4 ships empty parameter files** and downloads the ANI weights from GitHub the first time a model
   is built, i.e. inside the first GLOMOS job and again after every container restart (time, memory, network).
   The Dockerfile now downloads them at build time and the build fails if it cannot.

### Fixed / improved
* The ANI model is built once, before generation 0; a load failure stops the job with one actionable message
  (`ModelLoadError`) instead of one "optimisation failed" per structure.
* torchani deprecation warnings no longer appear in the job log.
* Worker killed by a signal (e.g. out of memory) is reported as such; an error reported by the worker is no longer
  duplicated in the event stream.
* `/api/glomos/poll` never returns an opaque 500: errors come back as JSON with the cause (and a traceback in the
  server log). The web client shows that message, recognises 502/503/504 as "server restarting" and, if the job is
  then gone, says the server most likely ran out of memory.
* `/api/health` reports `ani_weights` (which ANI parameter sets are installed) and the container memory limit
  (`memory_limit_mb`, with a warning below 1 GB).
* `/api/convert` no longer fails for elements without a tabulated mass (e.g. Na): the structure is returned with
  `rotational_constants: null`.
* Frontend: JSZip was loaded twice and the second tag had an invalid SRI hash (the browser blocked it); the 3Dmol
  rotation loop no longer renders into a hidden 0x0 canvas (`GL_INVALID_FRAMEBUFFER_OPERATION` flood).
* `validation/run_validation.py` exits with a clear message when the ANI parameters are missing.

### Tests (34 -> 56)
* `ToyCalculator` is a real ASE calculator when ASE is installed (the GA tests failed with the real ASE).
* `tests/test_chem_rdkit.py` (real RDKit: stereo summary, report, seed pool) and `tests/test_pipeline_real.py`
  (full GA with real RDKit + ASE on butane, glucose and Gly-Leu-Leu-NH2, using MMFF94 as a stand-in potential
  so no download is needed; checks stereo and bond graph of every conformer).
* Regression tests for model-load failure, OOM-killed worker, non-duplicated errors and poll errors.

## 2.0.0

### Why GLOMOS did not run in v1 (root causes found by reading the code)
1. `glomos/libcalc_ani.py` wrote a debugging `[diag]` print and ran BFGS in **float32** with `fmax=1e-3 eV/Å`: forces have
   ~1e-4 eV/Å of numerical noise at ~10³ eV total energy, so optimisations never converged within the step limit.
2. A **new `multiprocessing` pool per generation** (spawn/fork after torch had started its OpenMP pool) could deadlock or
   crash; `nof_processes` had to be forced to 1.
3. The child process was launched through a generated runner with **`sys.path.insert(0, '/app')` hard-coded**, so any
   deployment not in `/app` imported nothing.
4. `Dockerfile` ran `pip install glomos` / `aegon` from PyPI; with the local `glomos/` folder shadowing the name the
   result depended on the working directory, and failures were swallowed (`|| echo WARNING`).
5. Progress was reconstructed with **regexes over stdout**; any print change silently froze the UI. The live panel and the
   parameter form shared the DOM id `glomos-energy`.
6. Rotors were taken from *geometry-perceived* bonds, including double bonds and **ring bonds** (rotating a ring bond
   breaks the ring), with no clash, stereo or connectivity validation.
7. `nof_stagnant 2 / nof_repeats 1`, `cutoff_population 5`: the search stopped after two non-improving generations and
   kept 5 structures, regardless of the molecule.
8. Jobs were written to `/tmp` as JSON files and read by a second process; a restart returned 404 and the UI retried forever.

### New
* Self-contained GLOMOS (`glomos/`): chemistry-aware rotors (RDKit-classified: sp3, X–H, planar amide/ester/acid, generic),
  symmetric tops excluded, ring bonds excluded, Bondi-radius clash filter, chirality and E/Z preservation, connectivity
  check after ANI relaxation, USR + energy de-duplication against the whole population, roulette selection, crossover in
  torsion space, mutants, final tight re-optimisation, partial results after cancel/timeout, reproducible seeds.
* Job manager (`elaya_jobs.py`) with subprocess worker, structured events, cancel, wall-clock limit, queue, watchdog kill.
* ANI domain handling (`glomos/ani_domain.py`): automatic ANI-1ccx → ANI-2x, rejection of unsupported/open-shell molecules.
* Results: relative energies, Boltzmann populations (298 K), rotational constants A/B/C, multi-XYZ / JSON download,
  export to xyz/mol/sdf/pdb (RDKit) and mol2/cml (OpenBabel).
* `/api/analyze` (descriptors, stereo summary, warnings), `/api/health` (+ `?deep=1` real ANI self-test), `/api/version`.
* Tests (`tests/`, 34), validation scripts (`validation/`), `docs/paper_vs_code.md`.

### Fixed
* OpenBabel XYZ element symbols (Cl → "C", Br → "B").
* Ring bonds were accepted as rotors (bug in the ring test, found by the new unit tests).
* Example SMILES: "Glucose" was galactose; "Oxytocin" and the auto-loaded molecule were short linear peptides.
* NetworkX layout is flagged as approximate; force field really used is reported.
* Static file route served the whole project directory (source code, requirements) — now an allow-list.
* Connectivity matrix used a fixed 2.0 Å cut-off; now covalent radii × 1.2.

### Removed
* Per-request files written to the server (`output_*` directories), the console banner, py3Dmol, dscribe/numba, Auto3D,
  flask-cors (15 lines replace it), the SSE leftovers.

### Behaviour changes to know about
* GLOMOS is no longer reachable through `/api/convert`; use `/api/glomos/start` (the web UI does this).
* Default force field in the API is MMFF94 when none is given.
* `render.yaml` uses the *standard* (2 GB) plan: ANI + torch do not fit in 512 MB.
