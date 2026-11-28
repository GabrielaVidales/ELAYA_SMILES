/*
 * ux_more.js — v2.4.19
 *
 *  1. Share link: the results on screen (one structure, or a GLOMOS conformer set) packed into the URL
 *     (#r=…, deflate + base64url). Whoever opens it sees the same results without running anything.
 *  2. "Done" alert when you are on another tab: a short star chime, ★ in the tab title and, if allowed,
 *     a system notification. Nothing happens while you are looking at the page.
 *  3. Browser translation (Chrome "Translate this page"): SMILES, files, code, format names and
 *     conformer names are marked translate="no", so they stay intact and multi-line.
 *  4. History: recent SMILES kept across visits, with the molecule name when it is known.
 *  5. Name lookup: type "caffeine" and ELAYA offers its SMILES from PubChem.
 *  6. Compare conformers: one toggle in the conformer bar overlays the best conformer (aligned) and
 *     shows the RMSD and ΔE.
 *
 * Uses globals from app.js (classic scripts share top-level bindings): molecules, currentXYZ,
 * currentMoleculeIndex, currentVisualizations, showGlomosConformer, showSuccess, showError,
 * collectGlomosParams, render3DMolecule; and showGlomosSaved from glomos_progress.js.
 */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const toast = (html) => { try { if (typeof showSuccess === 'function') showSuccess(html); } catch (e) { /* */ } };

  // ================================================================== 3. translation guard
  const NO_TRANSLATE = [
    'pre', 'code', 'kbd', '.kbd', '#smiles', '#smiles-examples .example-chip[data-smiles]', '.re-example',
    '#xyz-display', '.format-display', '.sp-tab', '#sp-sub', '#cb-sub', '.sp-info-line', '.mi-key',
    '.glomos-log-box', '.glomos-lab', '.glomos-table tbody td:nth-child(2)', '#molecule-list',
    '.gold-flash', '.lp-hero-glow', '.rl-pre', '.cite-box', '.pg-tokens', '#pg-input', '#rb-smiles',
    '#individual-downloads', '.cb-text strong'
  ].join(',');
  function guard(root) {
    if (!root || root.nodeType !== 1) return;
    const mark = (el) => { if (el.getAttribute('translate') !== 'no') { el.setAttribute('translate', 'no'); el.classList.add('notranslate'); } };
    if (root.matches && root.matches(NO_TRANSLATE)) mark(root);
    root.querySelectorAll && root.querySelectorAll(NO_TRANSLATE).forEach(mark);
  }

  // ================================================================== 1. share link
  const b64u = {
    enc(bytes) {
      let s = '';
      for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
      return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    },
    dec(str) {
      const s = atob(str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4));
      const out = new Uint8Array(s.length);
      for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
      return out;
    },
  };
  const canZip = typeof CompressionStream === 'function' && typeof DecompressionStream === 'function';
  async function pipe(bytes, Stream) {
    const s = new Blob([bytes]).stream().pipeThrough(new Stream('deflate-raw'));
    return new Uint8Array(await new Response(s).arrayBuffer());
  }
  async function pack(obj) {
    const raw = new TextEncoder().encode(JSON.stringify(obj));
    return canZip ? 'z' + b64u.enc(await pipe(raw, CompressionStream)) : 'j' + b64u.enc(raw);
  }
  async function unpack(str) {
    const kind = str[0], bytes = b64u.dec(str.slice(1));
    const raw = kind === 'z' ? await pipe(bytes, DecompressionStream) : bytes;
    return JSON.parse(new TextDecoder().decode(raw));
  }

  // XYZ <-> compact {s: symbols, k: comment, c: coords ×1000 (integers)}
  function parseXYZ(xyz) {
    const L = String(xyz || '').trim().split('\n');
    const n = parseInt(L[0], 10);
    if (!(n > 0) || L.length < n + 2) return null;
    const s = [], c = [];
    for (let i = 2; i < n + 2; i++) {
      const p = L[i].trim().split(/\s+/);
      s.push(p[0]);
      c.push(Math.round(+p[1] * 1000), Math.round(+p[2] * 1000), Math.round(+p[3] * 1000));
    }
    return { s, k: L[1] || '', c };
  }
  function buildXYZ(s, k, c) {
    const f = (v) => (v / 1000).toFixed(3);
    const lines = s.map((el, i) => `${el} ${f(c[3 * i])} ${f(c[3 * i + 1])} ${f(c[3 * i + 2])}`);
    return `${s.length}\n${k || ''}\n${lines.join('\n')}\n`;
  }

  const shownXYZ = () => String((typeof currentXYZ === 'string' && currentXYZ) || '').trim();
  function shownSmiles() {
    try {
      const i = typeof currentMoleculeIndex === 'number' ? currentMoleculeIndex : 0;
      const m = (Array.isArray(molecules) && molecules[i]) || (window.molecules || [])[window.currentMoleculeIndex || 0] || {};
      return m.smiles || ($('smiles')?.value || '').trim();
    } catch (e) { return ($('smiles')?.value || '').trim(); }
  }
  function settings() {
    const v = (id) => $(id)?.value;
    const out = { m: v('conversion-method'), f: v('force-field'), p: v('post-optimization') || '' };
    try { if (out.p === 'glomos' && typeof collectGlomosParams === 'function') out.g = collectGlomosParams(); } catch (e) { /* */ }
    return out;
  }

  async function makeLink() {
    const xyz = shownXYZ();
    if (!xyz) throw new Error('Convert a molecule first.');
    const set = window.ELAYA_CONFORMERS;
    const base = location.origin + location.pathname;
    const payload = { v: 1, smi: shownSmiles(), set: settings() };
    let note = '';
    if (set && Array.isArray(set.list) && set.list.length) {
      const res = set.result || {};
      const geo = set.list.map(c => parseXYZ(c.xyz));
      if (geo.some(g => !g)) throw new Error('These conformers cannot be packed into a link.');
      payload.smi = set.smiles || payload.smi;
      payload.sym = geo[0].s;
      payload.meta = Object.assign({}, res.meta || {}, {
        model: ($('gl-model')?.textContent || '').trim() || (res.meta || {}).model,
        n_rotors: ($('gl-rotors')?.textContent || '').trim() || (res.meta || {}).n_rotors,
      });
      payload.at = set.index || 0;
      payload.conf = set.list.map((c, i) => ({
        n: c.name, e: c.energy_kcal, r: c.rel_kcal, b: c.boltzmann_298, sd: c.ensemble_std,
        rc: c.rotational_constants ? [c.rotational_constants.A_GHz, c.rotational_constants.B_GHz, c.rotational_constants.C_GHz] : null,
        k: geo[i].k, c: geo[i].c,
      }));
      // keep the link usable in chats and e-mail: drop the highest-energy conformers if it gets very long
      let url = base + '#r=' + await pack(payload);
      const total = payload.conf.length;
      while (url.length > 30000 && payload.conf.length > 1) {
        payload.conf.pop();
        if (payload.at >= payload.conf.length) payload.at = 0;
        url = base + '#r=' + await pack(payload);
      }
      if (payload.conf.length < total) note = ` (the ${payload.conf.length} lowest of ${total} conformers, to keep the link short)`;
      return { url, note, n: payload.conf.length };
    }
    const g = parseXYZ(xyz);
    if (!g) throw new Error('This structure cannot be packed into a link.');
    payload.sym = g.s; payload.k = g.k; payload.c = g.c;
    return { url: base + '#r=' + await pack(payload), note, n: 1 };
  }

  async function share(btn) {
    try {
      const { url, note, n } = await makeLink();
      let shared = false;
      if (navigator.share && matchMedia('(pointer: coarse)').matches) {
        try { await navigator.share({ title: 'ELAYA SMILES result', url }); shared = true; } catch (e) { /* cancelled: copy instead */ }
      }
      if (!shared) {
        let copied = true;
        try { await navigator.clipboard.writeText(url); } catch (e) { copied = false; }
        const what = `${n > 1 ? `these ${n} conformers` : 'this structure'}${esc(note)}`;
        if (copied) {
          flash(btn, 'Link copied ✓');
          toast(`<strong>🔗 Link copied</strong><br>Whoever opens it sees ${what}, without running anything.`);
        } else {   // clipboard blocked: show the link to copy by hand (no browser dialog)
          toast(`<strong>🔗 Share link</strong><br>Copy it: <input class="share-url" readonly value="${esc(url)}" onclick="this.select()">`);
        }
      }
    } catch (e) {
      if (typeof showError === 'function') showError('Share: ' + e.message);
    }
  }
  function flash(btn, text) {
    if (!btn) return;
    const t = btn.dataset.label || btn.innerHTML;
    btn.dataset.label = t;
    btn.textContent = text;
    setTimeout(() => { btn.innerHTML = t; }, 1500);
  }
  function addShareButton() {
    const copy = $('sp-copy');
    if (!copy || $('sp-share')) return;
    const b = document.createElement('button');
    b.type = 'button'; b.id = 'sp-share'; b.className = 'sp-share';
    b.title = 'Copy a link to these results (structure, conformers, energies)';
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></svg>Share';
    copy.parentNode.insertBefore(b, copy);
    b.addEventListener('click', () => share(b));
  }

  async function restoreFromLink() {
    const m = location.hash.match(/^#r=([A-Za-z0-9_-]+)$/);
    if (!m) return;
    let d;
    try { d = await unpack(m[1]); } catch (e) { if (typeof showError === 'function') showError('This share link is incomplete or damaged.'); return; }
    if (!d || d.v !== 1 || !Array.isArray(d.sym)) return;
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* */ }
    // page, input and options as they were
    document.querySelector('.navbar a[href="#explore"]')?.click();
    const single = document.querySelector('input[name="input-method"][value="single"]');
    if (single && !single.checked) single.click();
    const inp = $('smiles');
    if (inp) { inp.value = d.smi || ''; inp.dispatchEvent(new Event('input', { bubbles: true })); }
    const setSel = (id, val) => { const el = $(id); if (el && val != null && [...el.options].some(o => o.value === val)) { el.value = val; el.dispatchEvent(new Event('change', { bubbles: true })); } };
    setSel('conversion-method', d.set?.m); setSel('force-field', d.set?.f);
    if (d.conf) setSel('post-optimization', 'glomos');
    window.molecules = [{ smiles: d.smi, id: d.smi }];
    window.currentMoleculeIndex = 0;
    try { molecules = [{ smiles: d.smi, id: d.smi }]; currentMoleculeIndex = 0; } catch (e) { /* */ }

    if (d.conf) {
      const confs = d.conf.map(c => ({
        name: c.n, energy_kcal: c.e, rel_kcal: c.r, boltzmann_298: c.b, ensemble_std: c.sd,
        rotational_constants: c.rc ? { A_GHz: c.rc[0], B_GHz: c.rc[1], C_GHz: c.rc[2] } : null,
        xyz: buildXYZ(d.sym, c.k, c.c),
      }));
      const res = { conformers: confs, meta: d.meta || {}, shared: true };
      window.ELAYA_CONFORMERS = null;
      window.glomosResult = res;
      if (typeof window.showGlomosSaved === 'function') window.showGlomosSaved(d.smi, res, (conf) => showGlomosConformer(conf, d.smi), 'Shared result');
      const at = Math.min(d.at || 0, confs.length - 1);
      showGlomosConformer(confs[at], d.smi);
      if (at && window.ELAYA_CONFORMERS) window.ELAYA_CONFORMERS.select(at);
      toast(`<strong>🔗 Shared result</strong><br>${confs.length} GLOMOS conformer(s) of ${esc(short(d.smi))}, as they were computed.`);
    } else {
      showGlomosConformer({ xyz: buildXYZ(d.sym, d.k, d.c) }, d.smi);
      toast(`<strong>🔗 Shared result</strong><br>${esc(short(d.smi))}`);
    }
    try { if (typeof updateNavigationButtons === 'function') updateNavigationButtons(); } catch (e) { /* */ }
    const ctr = $('molecule-controls'); if (ctr) ctr.style.display = 'flex';
    setTimeout(() => document.querySelector('.conversion-row')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 400);
  }
  const short = (s) => { s = String(s || ''); return s.length > 60 ? s.slice(0, 57) + '…' : s; };

  // ================================================================== 2. "done" alert on another tab
  let actx = null;
  const unlockAudio = () => {
    try {
      if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
    } catch (e) { /* no audio */ }
  };
  ['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, unlockAudio, { capture: true, passive: true }));

  function chime(ok) {
    if (!actx || actx.state !== 'running') return;
    const t0 = actx.currentTime + 0.02;
    const master = actx.createGain(); master.gain.value = 0.18; master.connect(actx.destination);
    // a little star: quick rising sparkle of bell-like partials (an error gets two soft lower notes)
    const notes = ok ? [1568, 2093, 2637, 3136] : [660, 494];
    notes.forEach((f, i) => {
      const t = t0 + i * (ok ? 0.075 : 0.16);
      [1, 2.76].forEach((h, j) => {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = 'sine'; o.frequency.value = f * h;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(j ? 0.12 : 0.5, t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + (ok ? 0.9 : 0.5) / (j ? 2 : 1));
        o.connect(g); g.connect(master); o.start(t); o.stop(t + 1);
      });
    });
  }

  // like a chat app that finished answering: a blue dot on the tab icon (orange for a problem) + a plain title
  const BASE_TITLE = document.title;
  const iconLink = () => document.querySelector('link[rel~="icon"]');
  const BASE_ICON = iconLink()?.getAttribute('href') || 'pictures/Logo_Elaya.jpg';
  const logo = new Image();
  logo.src = BASE_ICON;
  function badgeIcon(color) {
    try {
      const c = document.createElement('canvas'); c.width = c.height = 64;
      const g = c.getContext('2d');
      g.save(); g.beginPath(); g.arc(32, 32, 30, 0, Math.PI * 2); g.clip();
      if (logo.complete && logo.naturalWidth) g.drawImage(logo, 0, 0, 64, 64); else { g.fillStyle = '#1a1d33'; g.fillRect(0, 0, 64, 64); }
      g.restore();
      g.beginPath(); g.arc(48, 48, 15, 0, Math.PI * 2); g.fillStyle = '#0d1020'; g.fill();
      g.beginPath(); g.arc(48, 48, 11, 0, Math.PI * 2); g.fillStyle = color; g.fill();
      const l = iconLink(); if (l) l.href = c.toDataURL('image/png');
    } catch (e) { /* the icon stays as it is */ }
  }
  function markTitle(ok) {
    document.title = (ok ? 'Done · ' : 'Needs attention · ') + BASE_TITLE;
    badgeIcon(ok ? '#2f8cff' : '#ff9f43');
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    document.title = BASE_TITLE;
    const l = iconLink(); if (l) l.href = BASE_ICON;
  });

  function notifyAway(ok, html) {
    if (!document.hidden) return;
    chime(ok);
    markTitle(ok);
    try {
      if ('Notification' in window && Notification.permission === 'granted') {
        const body = String(html || '').replace(/<br\s*\/?>/gi, ' · ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, 160);
        const n = new Notification(ok ? '★ ELAYA SMILES: done' : 'ELAYA SMILES', { body, icon: 'pictures/Logo_Elaya.jpg', tag: 'elaya-done' });
        n.onclick = () => { window.focus(); n.close(); };
      }
    } catch (e) { /* notifications unavailable */ }
  }
  // "First sentence. Second one" -> a line each (only in text, never inside tags; "e.g." and "0.73" untouched)
  function sentenceBreaks(html) {
    return html.split(/(<[^>]+>)/).map(part => part.startsWith('<') ? part
      : part.replace(/(?<!\b(?:e\.g|i\.e|al|vs|approx|ca))([.!?])\s+(?=[A-Z0-9(“"])/g, '$1<br>')).join('');
  }
  // every result and every error already goes through showSuccess / showError (app.js)
  function wrapAlerts() {
    ['showSuccess', 'showError'].forEach((name) => {
      const orig = window[name];
      if (typeof orig !== 'function' || orig.__elayaWrapped) return;
      const w = function (msg) {
        const args = Array.from(arguments);
        if (typeof msg === 'string') args[0] = sentenceBreaks(msg);
        const r = orig.apply(this, args);
        try { notifyAway(name === 'showSuccess', msg); } catch (e) { /* */ }
        return r;
      };
      w.__elayaWrapped = true;
      window[name] = w;
    });
  }
  // a GLOMOS run is the long wait: ask (once) whether a system notification may be shown when it ends
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#convert-molecules')) return;
    if ($('post-optimization')?.value !== 'glomos') return;
    try { if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission(); } catch (er) { /* */ }
  }, true);

  // ================================================================== 4. history with names
  const H_KEY = 'elaya.history', N_KEY = 'elaya.names', H_MAX = 8;
  const ls = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* */ } },
  };
  function knownNames() {
    const names = ls.get(N_KEY, {});
    document.querySelectorAll('.example-chip[data-smiles]').forEach(b => { if (!names[b.dataset.smiles]) names[b.dataset.smiles] = b.textContent.trim(); });
    return names;
  }
  function paintHistory() {
    const dl = $('smiles-history');
    if (!dl) return;
    const names = knownNames();
    dl.innerHTML = ls.get(H_KEY, []).map(s => `<option value="${esc(s)}">${esc(names[s] || '')}</option>`).join('');
  }
  function addHistory(s) {
    s = String(s || '').trim();
    if (!s) return;
    ls.set(H_KEY, [s, ...ls.get(H_KEY, []).filter(x => x !== s)].slice(0, H_MAX));
    paintHistory();
  }
  function rememberName(smiles, name) {
    if (!smiles || !name) return;
    const n = ls.get(N_KEY, {});
    if (n[smiles] === name) return;
    n[smiles] = name;
    const keys = Object.keys(n); if (keys.length > 60) delete n[keys[0]];
    ls.set(N_KEY, n);
    paintHistory();
  }
  window.elayaRememberName = rememberName;
  function initHistory() {
    // carry over the old per-tab history once
    try {
      const old = JSON.parse(sessionStorage.getItem('smilesHistory') || '[]');
      if (old.length && !ls.get(H_KEY, null)) ls.set(H_KEY, old.slice(0, H_MAX));
    } catch (e) { /* */ }
    window.updateSmilesHistory = addHistory;
    window.loadSmilesHistory = paintHistory;
    paintHistory();
  }

  // ================================================================== 5. name -> SMILES (PubChem)
  const looksLikeName = (q) => /^[A-Za-z][A-Za-z0-9 ,'()\-+.]{1,60}$/.test(q) && /[a-z]{3,}/.test(q) && !/[=#@\[\]\/\\]/.test(q);
  function nameHint() {
    const st = $('smiles-status'), inp = $('smiles');
    if (!st || !inp || st.querySelector('.name-try')) return;
    const q = inp.value.trim();
    if (st.className !== 'bad' || !looksLikeName(q)) return;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'name-try';
    b.innerHTML = `<span class="nt-text">Is “${esc(q)}” a name? Find its SMILES</span> <span aria-hidden="true">→</span>`;
    st.appendChild(b);
    b.addEventListener('click', async () => {
      b.disabled = true; b.textContent = 'Looking it up in PubChem…';
      try {
        const r = await fetch('/api/name?q=' + encodeURIComponent(q));
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || 'PubChem could not be reached.');
        if (!d.found) { b.textContent = `No compound named “${q}” in PubChem.`; return; }
        rememberName(d.smiles, d.title || q);
        inp.value = d.smiles;
        inp.dispatchEvent(new Event('input', { bubbles: true }));
        toast(`<strong>✓ ${esc(d.title || q)}</strong><br>SMILES from PubChem (CID ${esc(d.cid)}). Press <b>Convert structure</b>.`);
      } catch (e) { b.disabled = false; b.textContent = e.message + ' Try again'; }
    });
  }

  // ================================================================== 6. compare conformers (overlay)
  let compareOn = false;
  function xyzCoords(xyz) {
    const L = String(xyz || '').trim().split('\n'); const n = parseInt(L[0], 10);
    const out = [];
    for (let i = 2; i < n + 2 && i < L.length; i++) { const p = L[i].trim().split(/\s+/); out.push({ el: p[0], x: +p[1], y: +p[2], z: +p[3] }); }
    return out;
  }
  // Kabsch superposition (Horn quaternion; 4×4 Jacobi), fitted on heavy atoms
  function superpose(mov, ref) {
    const idx = mov.map((a, i) => i).filter(i => mov[i].el !== 'H');
    const use = idx.length >= 3 ? idx : mov.map((a, i) => i);
    const cen = (P) => { const c = [0, 0, 0]; use.forEach(i => { c[0] += P[i].x; c[1] += P[i].y; c[2] += P[i].z; }); return c.map(v => v / use.length); };
    const cm = cen(mov), cr = cen(ref);
    const S = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    use.forEach(i => {
      const a = [mov[i].x - cm[0], mov[i].y - cm[1], mov[i].z - cm[2]], b = [ref[i].x - cr[0], ref[i].y - cr[1], ref[i].z - cr[2]];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) S[r][c] += a[r] * b[c];
    });
    const [[xx, xy, xz], [yx, yy, yz], [zx, zy, zz]] = S;
    const N = [[xx + yy + zz, yz - zy, zx - xz, xy - yx], [yz - zy, xx - yy - zz, xy + yx, zx + xz],
               [zx - xz, xy + yx, -xx + yy - zz, yz + zy], [xy - yx, zx + xz, yz + zy, -xx - yy + zz]];
    const { vals, vecs } = jacobi4(N);
    let k = 0; for (let i = 1; i < 4; i++) if (vals[i] > vals[k]) k = i;
    const [w, x, y, z] = [vecs[0][k], vecs[1][k], vecs[2][k], vecs[3][k]];
    const R = [[w * w + x * x - y * y - z * z, 2 * (x * y - w * z), 2 * (x * z + w * y)],
               [2 * (x * y + w * z), w * w - x * x + y * y - z * z, 2 * (y * z - w * x)],
               [2 * (x * z - w * y), 2 * (y * z + w * x), w * w - x * x - y * y + z * z]];
    const moved = mov.map(a => {
      const v = [a.x - cm[0], a.y - cm[1], a.z - cm[2]];
      return { el: a.el, x: R[0][0] * v[0] + R[0][1] * v[1] + R[0][2] * v[2] + cr[0],
               y: R[1][0] * v[0] + R[1][1] * v[1] + R[1][2] * v[2] + cr[1],
               z: R[2][0] * v[0] + R[2][1] * v[1] + R[2][2] * v[2] + cr[2] };
    });
    let ss = 0; use.forEach(i => { ss += (moved[i].x - ref[i].x) ** 2 + (moved[i].y - ref[i].y) ** 2 + (moved[i].z - ref[i].z) ** 2; });
    return { moved, rmsd: Math.sqrt(ss / use.length), heavy: idx.length >= 3 };
  }
  function jacobi4(A) {
    const a = A.map(r => r.slice()), v = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]];
    for (let sweep = 0; sweep < 60; sweep++) {
      let off = 0; for (let p = 0; p < 4; p++) for (let q = p + 1; q < 4; q++) off += a[p][q] ** 2;
      if (off < 1e-18) break;
      for (let p = 0; p < 4; p++) for (let q = p + 1; q < 4; q++) {
        if (Math.abs(a[p][q]) < 1e-15) continue;
        const th = (a[q][q] - a[p][p]) / (2 * a[p][q]);
        const t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1));
        const c = 1 / Math.sqrt(t * t + 1), s = t * c;
        for (let k = 0; k < 4; k++) { const akp = a[k][p], akq = a[k][q]; a[k][p] = c * akp - s * akq; a[k][q] = s * akp + c * akq; }
        for (let k = 0; k < 4; k++) { const apk = a[p][k], aqk = a[q][k]; a[p][k] = c * apk - s * aqk; a[q][k] = s * apk + c * aqk; }
        for (let k = 0; k < 4; k++) { const vkp = v[k][p], vkq = v[k][q]; v[k][p] = c * vkp - s * vkq; v[k][q] = s * vkp + c * vkq; }
      }
    }
    return { vals: [a[0][0], a[1][1], a[2][2], a[3][3]], vecs: v };
  }
  function compareInfo() {
    const set = window.ELAYA_CONFORMERS;
    if (!set || !set.list || set.list.length < 2) return null;
    const i = set.index || 0, j = i === 0 ? 1 : 0;
    const cur = set.list[i], ref = set.list[j];
    if (String(cur.xyz).trim() !== String(typeof currentXYZ === 'string' ? currentXYZ : '').trim()) return null;
    const A = xyzCoords(cur.xyz), B = xyzCoords(ref.xyz);
    if (!A.length || A.length !== B.length) return null;
    const fit = superpose(B, A);
    return { j, fit, dE: (ref.rel_kcal ?? 0) - (cur.rel_kcal ?? 0) };
  }
  let ghostFor = null;
  function applyOverlay() {
    const v = (typeof currentVisualizations !== 'undefined' && currentVisualizations[0]) || null;
    const info = compareOn ? compareInfo() : null;
    paintCompare(info);
    if (!v) return;
    if (v.__elayaGhost) { try { v.removeModel(v.__elayaGhost); } catch (e) { /* */ } v.__elayaGhost = null; }
    if (!info) { try { v.render(); } catch (e) { /* */ } return; }
    const xyz = `${info.fit.moved.length}\nghost\n` + info.fit.moved.map(a => `${a.el} ${a.x.toFixed(4)} ${a.y.toFixed(4)} ${a.z.toFixed(4)}`).join('\n');
    try {
      const g = v.addModel(xyz, 'xyz', { keepH: true });
      g.setStyle({}, { stick: { radius: 0.09, color: '#c9a7f0', opacity: 0.5 } });
      v.__elayaGhost = g;
      v.render();
    } catch (e) { /* the viewer is being rebuilt; the next render applies it */ }
    ghostFor = v;
  }
  function paintCompare(info) {
    const btn = $('cb-compare');
    if (!btn) return;
    btn.setAttribute('aria-pressed', String(compareOn));
    btn.classList.toggle('on', compareOn);
    let line = $('cb-cmp');
    if (!line) {
      line = document.createElement('span'); line.id = 'cb-cmp'; line.className = 'cb-cmp';
      document.querySelector('#conformer-bar .cb-text')?.appendChild(line);
    }
    if (!compareOn || !info) { line.hidden = true; return; }
    const d = info.dE;
    line.hidden = false;
    line.innerHTML = `<i class="cb-ghost"></i>vs #${info.j + 1} · RMSD ${info.fit.rmsd.toFixed(2)} Å${info.fit.heavy ? ' (heavy atoms)' : ''} · ΔE ${d >= 0 ? '+' : ''}${d.toFixed(2)} kcal/mol`;
  }
  function addCompareButton() {
    const bar = $('conformer-bar');
    if (!bar || $('cb-compare')) return;
    const b = document.createElement('button');
    b.type = 'button'; b.id = 'cb-compare'; b.className = 'cb-compare';
    b.title = 'Compare: overlay the lowest-energy conformer (aligned), with RMSD and ΔE';
    b.setAttribute('aria-pressed', 'false');
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="12" r="6"/><circle cx="15" cy="12" r="6"/></svg>';
    bar.appendChild(b);
    b.addEventListener('click', () => { compareOn = !compareOn; applyOverlay(); });
  }
  function wrapRender() {
    const orig = window.render3DMolecule;
    if (typeof orig !== 'function' || orig.__elayaWrapped) return;
    const w = function () {
      const r = orig.apply(this, arguments);
      const before = typeof currentVisualizations !== 'undefined' ? currentVisualizations[0] : null;
      let tries = 0;
      const wait = () => {
        const now = typeof currentVisualizations !== 'undefined' ? currentVisualizations[0] : null;
        if ((now && now !== before) || tries++ > 30) { if (compareOn) applyOverlay(); else paintCompare(null); return; }
        requestAnimationFrame(wait);
      };
      requestAnimationFrame(wait);
      return r;
    };
    w.__elayaWrapped = true;
    window.render3DMolecule = w;
  }

  // ================================================================== wiring
  function onMutations(list) {
    for (const m of list) {
      m.addedNodes && m.addedNodes.forEach(guard);
      if (m.type === 'characterData' || m.type === 'childList') {
        const t = m.target;
        if (t && (t.id === 'smiles-status' || (t.parentNode && t.parentNode.id === 'smiles-status'))) nameHint();
      }
    }
    addShareButton();
    addCompareButton();
  }
  function init() {
    guard(document.body);
    new MutationObserver(onMutations).observe(document.body, { childList: true, subtree: true, characterData: true });
    wrapAlerts();
    wrapRender();
    initHistory();
    addShareButton();
    addCompareButton();
    // the PubChem name of the molecule on screen ("More information") also labels it in the history
    window.addEventListener('elaya:known', (e) => rememberName(e.detail?.smiles, e.detail?.title));
    // conformer changes (bar, table, arrows) re-draw the overlay
    window.addEventListener('elaya:conformer', () => { if (compareOn) applyOverlay(); });
    setTimeout(restoreFromLink, 300);
    window.addEventListener('hashchange', () => { if (/^#r=/.test(location.hash)) restoreFromLink(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
