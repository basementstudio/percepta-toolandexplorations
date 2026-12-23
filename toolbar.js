// Shared by the tools: the top bar (each tool lives in its own folder with an index.html: add it to EXPLORATIONS and it
// shows up there), palettes, the light / dark toggle, the DialKit panel, shared presets.
(() => {
  const EXPLORATIONS = [
    // (Prism is in Pixel: its Partícula; prism/ only sends old links there)
    { name: 'Particles', path: '', also: ['pixel-model/', 'pixel-image/', 'prism/'] },
    // (Transiciones: sent to the discards at the user's request; transiciones/ stays, with no link)
    { name: 'Halftone', path: 'halftone/' },
  ];
  const script = document.currentScript;
  const root = new URL('./', script.src);
  // The type: ABC Areal (Regular and Medium) for the interface, ABC Areal Mono for numbers and values, in every tool
  // and in the DialKit panel (which brings its own system font and Geist Mono). Weights above Medium use Medium, so
  // nothing is drawn in a made-up bold.
  {
    const F = n => new URL('fonts/' + n, root).href, face = (fam, file, w) => `@font-face { font-family: "${fam}"; src: url("${F(file)}") format("truetype"); font-weight: ${w}; font-display: swap; }`;
    const st = document.createElement('style');
    st.textContent = [face('ABC Areal', 'ABCAreal-Regular.ttf', '100 450'), face('ABC Areal', 'ABCAreal-Medium.ttf', '451 900'),
      face('ABC Areal Mono', 'ABCArealMono-Regular.ttf', '100 450'), face('ABC Areal Mono', 'ABCArealMono-Medium.ttf', '451 550'), face('ABC Areal Mono', 'ABCArealMono-Bold.ttf', '551 900'),
      ':root { --font: "ABC Areal", system-ui, sans-serif; --mono: "ABC Areal Mono", ui-monospace, monospace; }',
      'body, button, input, select, textarea { font-family: var(--font); }',
      '.dialkit-root, .dialkit-root button, .dialkit-root input { font-family: var(--font) !important; }',
      '.dialkit-root .dialkit-slider-value, .dialkit-root .dialkit-slider-input, .dialkit-root input[type="number"] { font-family: var(--mono) !important; }'].join('\n');
    document.head.appendChild(st);
  }
  const isFile = location.protocol === 'file:';
  const norm = p => p.replace(/index\.html$/, '').replace(/\/?$/, '/');
  const here = norm(location.pathname); // (the page: also what each remembers its folded sections by)
  const style = document.createElement('style');
  style.textContent = `
.toolbar { flex: none; display: flex; align-items: center; gap: 16px; height: 44px; padding: 0 16px; background: var(--surface); border-bottom: 1px solid var(--line); min-width: 0; }
.toolbar .tb-brand { font-weight: 600; font-size: 13px; color: var(--text); white-space: nowrap; }
.toolbar .tb-tabs { display: flex; gap: 2px; min-width: 0; overflow-x: auto; scrollbar-width: none; }
.toolbar .tb-tabs::-webkit-scrollbar { display: none; }
.toolbar a { flex: none; display: inline-flex; align-items: center; height: 28px; padding: 0 10px; border-radius: 8px; color: var(--text-2); text-decoration: none; font: 500 12px var(--font); white-space: nowrap; }
.toolbar a:hover { background: var(--fill); color: var(--text); }
.toolbar a[aria-current="page"] { background: var(--fill); color: var(--text); box-shadow: inset 0 0 0 1px var(--line); }
.toolbar a:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
`;
  document.head.appendChild(style);
  const nav = document.createElement('nav');
  nav.className = 'toolbar'; nav.setAttribute('aria-label', 'Explorations');
  const link = path => new URL(path, root).href + (isFile ? 'index.html' : '');
  const isHere = path => norm(new URL(path, root).pathname) === here;
  nav.innerHTML = `<span class="tb-brand">Percepta</span><div class="tb-tabs">${EXPLORATIONS.map(e => `<a href="${link(e.path)}"${isHere(e.path) || (e.also || []).some(isHere) ? ' aria-current="page"' : ''}>${e.name}</a>`).join('')}</div>`;
  // Inside Pixel (one half of it, in its frame) the page holding both has the bar
  window.PERCEPTA_EMBED = window !== window.top && !!window.parent.PixelShell;
  // the bar on top of a page of its own (not inside Pixel's frames)
  if (window === window.top) script.replaceWith(nav); else script.remove();

  // The palette every tool with colour uses (more can be listed to offer a choice). White and black stay as they are (#FAFAFA, #111111): they are the two
  // backgrounds, and the ink; a palette only swaps the colours. palettePicker(host, get, set) fills host with one
  // button per palette, pressed when get() matches, set(colors) on click; returns a function that re-marks it.
  const PALETTES = [
    // violeta, lila, celeste, amarillo (only on the dark background: the tools leave it out on a light one), verde, lavanda
    { name: 'Percepta', colors: ['#7B52D4', '#B386FF', '#84BFFF', '#F5B921', '#6BCDAE', '#E3DCFD'] },
  ];
  // Figma brand palettes, dark → light (Section 3, 5869:1289).
  window.PERCEPTA_MONO_PALETTES = [
    { name: 'Violet', colors: ['#3C1E7B', '#6333CC', '#7B52D4'] },
    { name: 'Blue', colors: ['#0075F5', '#4CA2FF', '#84BFFF'] },
    { name: 'Yellow', colors: ['#976E07', '#E0A40A', '#F5B921'] },
    { name: 'Green', colors: ['#26735B', '#40BF97', '#6BCDAE'] },
  ];
  window.PerceptaMono = {
    // Palettes are ordered shadow → midtone → highlight. Keep the exact brand shades.
    shade(palette, lightness) {
      const light = Number.isFinite(lightness) ? Math.max(0, Math.min(1, lightness)) : .5;
      return palette[Math.min(palette.length - 1, Math.floor(light * palette.length))];
    },
    sync(st) {
      const before = st.palette.join(), palettes = window.PERCEPTA_MONO_PALETTES;
      if (st.colorSrc === 'mono') st.palette = (palettes[st.monoPalette] || palettes[0]).colors.slice();
      else if (palettes.some(p => p.colors.join() === st.palette.join())) st.palette = PALETTES[0].colors.slice();
      return before !== st.palette.join();
    },
  };
  window.PERCEPTA_PALETTES = PALETTES;
  style.textContent += `
.pal-sets { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
.pal-sets button { display: flex; height: 22px; padding: 0; border: 0; border-radius: 5px; overflow: hidden; cursor: pointer; box-shadow: 0 0 0 1px var(--line); background: none; }
.pal-sets button i { flex: 1; }
.pal-sets button[data-group], .pal-sets button[data-group] ~ button { margin-top: 8px; }
.pal-sets button[aria-pressed="true"] { box-shadow: 0 0 0 2px var(--surface), 0 0 0 3.5px var(--text); }
.pal-sets[hidden] { display: none; }
.pal-sets button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
`;
  // Backgrounds: white, black or any colour of the palette in use. A colour that is the background's is never used
  // in the picture: on white it turns black, on black white, and on a palette colour whichever of the two stands
  // out more from it (contrast ratio), unless flipped with the button beside the Fondo menu.
  const WHITE = '#FAFAFA', INK = '#111111';
  const lin = c => { const v = c / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
  const lum = h => { const n = parseInt(h.slice(1), 16); return .2126 * lin(n >> 16 & 255) + .7152 * lin(n >> 8 & 255) + .0722 * lin(n & 255); };
  const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const same = (a, b) => a.toLowerCase() === b.toLowerCase();
  window.PerceptaBg = {
    WHITE, INK,
    pick(bg, flip) { const best = contrast(WHITE, bg) >= contrast(INK, bg) ? WHITE : INK; return flip ? (best === WHITE ? INK : WHITE) : best; },
    swap(c, bg, flip) { return !same(c, bg) ? c : same(bg, WHITE) ? INK : same(bg, INK) ? WHITE : this.pick(bg, flip); },
    // Wires a Fondo menu (select + colour chip) and its flip button; update() redraws the options when the palette
    // changes and shows the flip button only on a palette background, its chip the colour in use.
    control(select, chip, flipBtn, palette, get, set, flip) {
      let keyP = '';
      select.addEventListener('change', e => set(e.target.value));
      flipBtn.addEventListener('click', flip);
      const update = flipped => {
        const pal = palette(), k = pal.join();
        if (k !== keyP) {
          keyP = k;
          select.innerHTML = [[WHITE, 'White · ' + WHITE], [INK, 'Black · ' + INK], ...pal.map(c => [c, c])].map(([h, n]) => `<option value="${h}">${n}</option>`).join('');
          if (![WHITE, INK, ...pal].some(c => same(c, get()))) { set(WHITE); return; }
        }
        const bg = get(); select.value = [...select.options].find(o => same(o.value, bg))?.value ?? WHITE; chip.style.background = bg;
        const onPal = !same(bg, WHITE) && !same(bg, INK);
        flipBtn.hidden = !onPal;
        if (onPal) { const c = this.pick(bg, flipped); flipBtn.querySelector('i').style.background = c; flipBtn.title = `Pixels in the background colour turn ${same(c, WHITE) ? 'white' : 'black'}: click to change`; }
      };
      return update;
    },
  };
  // Claro / Oscuro: a toggle at the bottom right of the picture. Oscuro puts the picture on the black, and what was
  // black turns white (the pixels of the background's colour take its opposite); Claro back on the white.
  window.PerceptaTheme = (stage, isDark, setDark) => {
    const sun = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="8" r="3"/><path d="M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M3.4 12.6l1.1-1.1M11.5 4.5l1.1-1.1"/></svg>';
    const moon = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true"><path d="M13.2 10.1A5.6 5.6 0 0 1 5.9 2.8a5.6 5.6 0 1 0 7.3 7.3z"/></svg>';
    const box = document.createElement('div'); box.className = 'pth';
    box.innerHTML = `<div class="pth-tg" role="group" aria-label="Mode"><button data-dark="0" title="Light mode: dark pixels on white" aria-label="Light mode">${sun}</button><button data-dark="1" title="Dark mode: light pixels on black" aria-label="Dark mode">${moon}</button></div>`;
    stage.appendChild(box);
    const tab = stage.querySelector('.kf-tab'); if (tab) box.appendChild(tab); // the timeline's tab beside it
    box.querySelector('.pth-tg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setDark(b.dataset.dark === '1'); });
    for (const t of ['pointerdown', 'pointerup', 'click', 'dblclick', 'wheel']) box.addEventListener(t, e => e.stopPropagation());
    return () => { const d = isDark(); box.querySelectorAll('.pth-tg button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.dark === '1') === d)); };
  };
  style.textContent += `
.pth { position: absolute; right: 14px; bottom: 14px; z-index: 4; display: flex; align-items: center; gap: 8px; }
.pth .kf-tab { position: static; }
.pth-tg { display: flex; padding: 3px; gap: 2px; border-radius: 10px; background: var(--surface); box-shadow: 0 0 0 1px var(--line), 0 4px 14px rgb(0 0 0 / .06); }
.pth-tg button { width: 30px; height: 26px; display: grid; place-items: center; border: 0; border-radius: 7px; background: none; color: var(--text-2); cursor: pointer; padding: 0; }
.pth-tg button:hover { color: var(--text); }
.pth-tg button[aria-pressed="true"] { background: #111111; color: #FAFAFA; }
.pth-tg button[data-dark="0"][aria-pressed="true"] { background: var(--fill); color: var(--text); box-shadow: 0 0 0 1px var(--line); }
`;
  style.textContent += `
.bg-flip { gap: 4px; }
.bg-flip i { width: 14px; height: 14px; border-radius: 3px; box-shadow: inset 0 0 0 1px rgb(0 0 0 / .25); display: block; }
`;
  window.palettePicker = (host, get, set, palettes = PALETTES) => {
    host.classList.add('pal-sets'); host.setAttribute('aria-label', host.getAttribute('aria-label') || 'Palettes');
    // (the first palette of a group carries its title: the menu shows it apart, under that title)
    host.innerHTML = palettes.map((p, i) => `<button data-set="${i}" title="${p.name}" aria-label="Palette ${p.name}"${p.group && p.group !== palettes[i - 1]?.group ? ` data-group="${p.group}"` : ''}>${p.colors.map(c => `<i style="background:${c}"></i>`).join('')}</button>`).join('');
    host.addEventListener('click', e => { const b = e.target.closest('[data-set]'); if (b) set(palettes[+b.dataset.set].colors.slice()); });
    const mark = () => { const cur = get().join().toLowerCase(); host.querySelectorAll('[data-set]').forEach(b => b.setAttribute('aria-pressed', palettes[+b.dataset.set].colors.join().toLowerCase() === cur)); };
    if (palettes.length < 2) host.hidden = true; // one palette: nothing to choose
    mark(); return mark;
  };

  // Every section of a tool's side panel folds: its title opens and closes it, and the page remembers
  // which ones were closed. Closing only hides the section's contents, so the tool's own markup and
  // scripts don't change.
  style.textContent += `
.pc-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; cursor: pointer; user-select: none; }
.pc-head::after { content: ""; flex: none; width: 6px; height: 6px; margin-right: 3px; border-right: 1.5px solid currentColor; border-bottom: 1.5px solid currentColor; transform: translateY(-2px) rotate(45deg); opacity: .55; transition: transform .15s ease-out; }
.pc-head:hover::after { opacity: 1; }
.pc-head:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; border-radius: 4px; }
.pc-closed > .pc-head::after { transform: translateY(1px) rotate(-45deg); }
.pc-closed > :not(.pc-head) { display: none !important; }
`;
  const fold = () => {
    const key = 'percepta-folds:' + here;
    let closed = [];
    try { closed = JSON.parse(localStorage.getItem(key)) || []; } catch {}
    const save = () => {
      const names = [...document.querySelectorAll('.pc-closed > .pc-head')].map(h => h.textContent.trim());
      try { localStorage.setItem(key, JSON.stringify(names)); } catch {}
    };
    for (const head of document.querySelectorAll('aside section > h2:first-child, aside .group > .lbl:first-child')) {
      const box = head.parentElement, name = head.textContent.trim();
      head.classList.add('pc-head');
      head.tabIndex = 0;
      head.setAttribute('role', 'button');
      const set = shut => { box.classList.toggle('pc-closed', shut); head.setAttribute('aria-expanded', String(!shut)); };
      set(closed.includes(name));
      const toggle = () => { set(!box.classList.contains('pc-closed')); save(); };
      head.addEventListener('click', toggle);
      head.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fold); else fold();

  // One palette for every tool: a colour input in a side panel is replaced by the palette's swatches (its colours,
  // black and white); choosing one sets the input and tells the tool as if picked. A value outside the palette
  // (an old default) moves to the nearest palette colour. Inputs that edited the palette itself are switched off.
  style.textContent += `
.pc-inks { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; min-width: 0; }
.pc-inks button { appearance: none; border: 0; height: 24px; border-radius: 5px; box-shadow: inset 0 0 0 1px rgb(0 0 0 / .14); cursor: pointer; }
.pc-inks button[aria-pressed="true"] { box-shadow: inset 0 0 0 1px rgb(0 0 0 / .14), 0 0 0 2px var(--surface), 0 0 0 3.5px var(--text); }
[data-pal] { pointer-events: none; }
`;
  const lockColors = () => {
    const all = [...PALETTES[0].colors, INK, WHITE], hex = h => parseInt(h.slice(1), 16), rgb = h => [hex(h) >> 16 & 255, hex(h) >> 8 & 255, hex(h) & 255];
    const nearest = v => { const [r, g, b] = rgb(v); return all.reduce((best, c) => { const [r2, g2, b2] = rgb(c), d = (r - r2) ** 2 + (g - g2) ** 2 + (b - b2) ** 2; return d < best[1] ? [c, d] : best; }, [all[0], Infinity])[0]; };
    for (const inp of document.querySelectorAll('aside input[type=color]')) {
      if (inp.dataset.pal != null) { inp.disabled = true; continue; }
      const row = document.createElement('div'); row.className = 'pc-inks'; row.setAttribute('aria-label', inp.getAttribute('aria-label') || 'Color');
      row.innerHTML = all.map(c => `<button type="button" data-c="${c}" style="background:${c}" title="${c}" aria-label="${c}"></button>`).join('');
      const holder = inp.closest('label.swatch') || inp;
      holder.after(row); holder.hidden = true;
      const mark = () => row.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', b.dataset.c.toLowerCase() === inp.value.toLowerCase()));
      const put = c => { inp.value = c.toLowerCase(); inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true })); mark(); };
      row.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) put(b.dataset.c); });
      // The tool may set the value later (defaults, reset): follow it, and pull anything else onto the palette.
      const check = () => { if (!all.some(c => c.toLowerCase() === inp.value.toLowerCase())) put(nearest(inp.value)); else mark(); };
      setInterval(check, 500); check();
    }
  };
  addEventListener('load', lockColors);

  // Two handles over the picture, A (hollow) and B (filled), joined by a line (the gradient's, Depth's), each draggable, and
  // the line's middle moves both (Shift: 15° steps). o: { frame, visible(), get() → [A, B], set(A, B), view() → { x, y, w, h } (the part
  // of the artboard the frame shows, in fractions; whole by default) }.
  window.PerceptaBlendHandles = o => {
    if (!document.getElementById('pbh-style')) {
      const st = document.createElement('style'); st.id = 'pbh-style';
      st.textContent = `.pbh { position: absolute; inset: 0; pointer-events: none; z-index: 4; }
.pbh svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.pbh .h { position: absolute; width: 18px; height: 18px; margin: -9px 0 0 -9px; border-radius: 50%; pointer-events: auto; cursor: grab; box-shadow: 0 0 0 1.5px #fff, 0 1px 4px rgb(0 0 0 / .35); touch-action: none; }
.pbh .h:active { cursor: grabbing; }
.pbh .a { background: #fff; border: 2px solid #3d7bff; box-sizing: border-box; }
.pbh .b { background: #3d7bff; }
.pbh .m { width: 12px; height: 12px; margin: -6px 0 0 -6px; background: #fff; border: 1.5px solid #3d7bff; box-sizing: border-box; cursor: move; }
.pbh .lab { position: absolute; transform: translate(-50%, -26px); font: 600 10px var(--font, Inter, system-ui, sans-serif); color: #fff; background: #3d7bff; padding: 2px 5px; border-radius: 4px; white-space: nowrap; pointer-events: none; }`;
      document.head.appendChild(st);
    }
    const el = document.createElement('div'); el.className = 'pbh';
    el.innerHTML = '<svg aria-hidden="true"><line stroke="#3d7bff" stroke-width="1.5" stroke-dasharray="5 4"/></svg><div class="h a" title="Order starts here (before it, all chaos). Shift: 15° angles"></div><div class="h m" title="Move the blend (Shift: along one axis)"></div><div class="h b" title="All ordered from here. Shift: 15° angles"></div><span class="lab la">Chaos</span><span class="lab lb">Order</span>';
    // other uses name their ends (and say what they do)
    if (o.labels) { el.querySelector('.la').textContent = o.labels[0]; el.querySelector('.lb').textContent = o.labels[1]; }
    if (o.titles) { const hs = el.querySelectorAll('.h'); hs[0].title = o.titles[0]; hs[1].title = o.titles[1]; hs[2].title = o.titles[2]; }
    if (o.cls) el.classList.add(o.cls);
    o.frame.appendChild(el);
    const [ha, hm, hb] = el.querySelectorAll('.h'), line = el.querySelector('line'), la = el.querySelector('.la'), lb = el.querySelector('.lb');
    const view = () => o.view ? o.view() : { x: 0, y: 0, w: 1, h: 1 };
    const toScr = p => { const v = view(); return [(p[0] - v.x) / v.w * 100, (p[1] - v.y) / v.h * 100]; };
    const fromEv = e => { const r = o.frame.getBoundingClientRect(), v = view(); return [v.x + (e.clientX - r.left) / r.width * v.w, v.y + (e.clientY - r.top) / r.height * v.h]; };
    const drag = (h, which) => {
      h.addEventListener('pointerdown', e => {
        e.stopPropagation(); e.preventDefault(); h.setPointerCapture(e.pointerId);
        const [A0, B0] = o.get(), p0 = fromEv(e);
        const mv = ev => {
          ev.stopPropagation(); let p = fromEv(ev);
          // Shift: the line keeps to steps of 15° (measured on screen), its length as dragged; the middle handle moves
          // along one axis
          if (ev.shiftKey) {
            const r = o.frame.getBoundingClientRect(), v = view(), sx = r.width / v.w, sy = r.height / v.h;
            if (which === 'm') { const dx = (p[0] - p0[0]) * sx, dy = (p[1] - p0[1]) * sy; p = Math.abs(dx) >= Math.abs(dy) ? [p[0], p0[1]] : [p0[0], p[1]]; }
            else {
              const q = which === 'a' ? B0 : A0, dx = (p[0] - q[0]) * sx, dy = (p[1] - q[1]) * sy, len = Math.hypot(dx, dy), st = Math.PI / 12, ang = Math.round(Math.atan2(dy, dx) / st) * st;
              p = [q[0] + Math.cos(ang) * len / sx, q[1] + Math.sin(ang) * len / sy];
            }
          }
          const d = [p[0] - p0[0], p[1] - p0[1]];
          if (which === 'a') o.set(p, B0); else if (which === 'b') o.set(A0, p); else o.set([A0[0] + d[0], A0[1] + d[1]], [B0[0] + d[0], B0[1] + d[1]]); paint(); };
        const up = () => { h.removeEventListener('pointermove', mv); h.removeEventListener('pointerup', up); h.removeEventListener('pointercancel', up); };
        h.addEventListener('pointermove', mv); h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up);
      });
      for (const t of ['click', 'dblclick', 'mousedown']) h.addEventListener(t, e => e.stopPropagation());
    };
    drag(ha, 'a'); drag(hb, 'b'); drag(hm, 'm');
    function paint() {
      el.hidden = !o.visible(); if (el.hidden) return;
      const [A, B] = o.get(), a = toScr(A), b = toScr(B), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      for (const [h, p] of [[ha, a], [hb, b], [hm, m], [la, a], [lb, b]]) { h.style.left = p[0] + '%'; h.style.top = p[1] + '%'; }
      line.setAttribute('x1', a[0] + '%'); line.setAttribute('y1', a[1] + '%'); line.setAttribute('x2', b[0] + '%'); line.setAttribute('y2', b[1] + '%');
    }
    (function tick() { paint(); requestAnimationFrame(tick); })();
    return { paint };
  };

  // Timeline: a bar along the top of the picture (inside #frame, clear of the tools' own bottom bars) for every tool with an animation: play / pause,
  // a scrubber over the loop and the time. A tool hands it how to read and drive its own clock:
  // { frame, active(), duration(), time(), playing(), toggle(), seek(t) } (seek optional: without it, no scrubbing).
  window.PerceptaTimeline = o => {
    if (!document.getElementById('ptl-style')) {
      const st = document.createElement('style'); st.id = 'ptl-style';
      st.textContent = `.ptl { position: absolute; left: 10px; right: 10px; top: 10px; z-index: 3; display: flex; align-items: center; gap: 10px; padding: 6px 10px 6px 6px; border-radius: 10px; background: color-mix(in srgb, var(--surface, #fafafa) 92%, transparent); box-shadow: 0 0 0 1px var(--line, #dcdcdc), 0 4px 14px rgb(0 0 0 / .06); font: 500 12px/1 var(--font, Inter, system-ui, sans-serif); color: var(--text-2, #5c5c5c); opacity: .55; transition: opacity .15s; cursor: default; touch-action: none; }
.frame:hover .ptl, .ptl:focus-within, .ptl.drag { opacity: 1; }
.ptl[hidden] { display: none; }
.ptl button { flex: none; width: 28px; height: 28px; display: grid; place-items: center; border: 0; border-radius: 7px; background: var(--fill, #efefef); color: var(--text, #111111); cursor: pointer; padding: 0; }
.ptl button:hover { background: var(--line, #dcdcdc); }
.ptl button:focus-visible { outline: 2px solid var(--accent, #111111); outline-offset: 1px; }
.ptl .trk { position: relative; flex: 1; height: 22px; cursor: pointer; }
.ptl .trk::before { content: ''; position: absolute; left: 0; right: 0; top: 9px; height: 4px; border-radius: 2px; background: var(--line, #dcdcdc); }
.ptl .trk.ro { cursor: default; }
.ptl .fill { position: absolute; left: 0; top: 9px; height: 4px; border-radius: 2px; background: var(--text, #111111); }
.ptl .knob { position: absolute; top: 4px; width: 14px; height: 14px; margin-left: -7px; border-radius: 50%; background: var(--surface, #fafafa); border: 1.5px solid var(--text, #111111); box-sizing: border-box; }
.ptl .tm { flex: none; min-width: 84px; text-align: right; font: 12px var(--mono, ui-monospace, monospace); font-variant-numeric: tabular-nums; color: var(--text, #111111); }`;
      document.head.appendChild(st);
    }
    const bar = document.createElement('div'); bar.className = 'ptl'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Timeline');
    bar.innerHTML = '<button type="button" class="pp" aria-label="Play"></button><div class="trk" role="slider" tabindex="0" aria-label="Time"><div class="fill"></div><div class="knob"></div></div><span class="tm"></span>';
    o.frame.appendChild(bar);
    const pp = bar.querySelector('.pp'), trk = bar.querySelector('.trk'), fill = bar.querySelector('.fill'), knob = bar.querySelector('.knob'), tm = bar.querySelector('.tm');
    const PLAY = '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.5v9l7.5-4.5z" fill="currentColor"/></svg>';
    const PAUSE = '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><rect x="2.5" y="1.5" width="2.6" height="9" rx=".6" fill="currentColor"/><rect x="6.9" y="1.5" width="2.6" height="9" rx=".6" fill="currentColor"/></svg>';
    // the bar's own pointer events stay its own (the frames below turn models, draw trails, scatter cubes…)
    for (const t of ['pointerdown', 'pointermove', 'pointerup', 'click', 'dblclick', 'wheel', 'mousedown']) bar.addEventListener(t, e => e.stopPropagation());
    pp.addEventListener('click', () => { o.toggle(); paint(); });
    let drag = false;
    const at = e => { const r = trk.getBoundingClientRect(); return Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * o.duration(); };
    trk.addEventListener('pointerdown', e => { if (!o.seek) return; drag = true; bar.classList.add('drag'); trk.setPointerCapture(e.pointerId); o.seek(at(e)); paint(); });
    trk.addEventListener('pointermove', e => { if (drag) { o.seek(at(e)); paint(); } });
    const end = () => { drag = false; bar.classList.remove('drag'); };
    trk.addEventListener('pointerup', end); trk.addEventListener('pointercancel', end);
    trk.addEventListener('keydown', e => {
      if (!o.seek) return; const d = o.duration(), stepT = e.shiftKey ? d / 10 : d / 100;
      if (e.key === 'ArrowRight') o.seek(Math.min(d, o.time() + stepT)); else if (e.key === 'ArrowLeft') o.seek(Math.max(0, o.time() - stepT)); else if (e.key === ' ') o.toggle(); else return;
      e.preventDefault(); e.stopPropagation(); paint();
    });
    let shownPlay = null;
    function paint() {
      const on = !!o.active(); bar.hidden = !on; if (!on) return;
      const d = Math.max(1e-6, o.duration()), t = Math.min(d, Math.max(0, o.time())), f = t / d * 100, playing = !!o.playing();
      fill.style.width = f + '%'; knob.style.left = f + '%';
      tm.textContent = `${t.toFixed(1)} / ${d.toFixed(1)} s`;
      trk.classList.toggle('ro', !o.seek); trk.setAttribute('aria-valuenow', t.toFixed(2)); trk.setAttribute('aria-valuemax', d.toFixed(2));
      if (shownPlay !== playing) { shownPlay = playing; pp.innerHTML = playing ? PAUSE : PLAY; pp.setAttribute('aria-label', playing ? 'Pause' : 'Play'); pp.title = playing ? 'Pause' : 'Play'; }
    }
    (function tick() { paint(); requestAnimationFrame(tick); })();
    return { paint };
  };


  // DialKit (vendor/dialkit, dialkit.dev) is the right panel: inline at the top of the sidebar, a folder per section,
  // every control of the sidebar as a dial (sliders, toggles, choices, lists, colours, the buttons as actions). The
  // sidebar's own controls it mirrors are hidden (they still work underneath: a dial moves them, as a hand would);
  // what it can't show (the palette's swatches) stays below. When the tool shows or hides controls (another source,
  // another preset) the panel is rebuilt to match, and moving a control elsewhere (a key, a preset) moves its dial.
  function dialkit() {
    if (!document.querySelector('aside') || document.querySelector('script[data-dialkit]')) return;
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('vendor/dialkit/styles.css', root).href; document.head.appendChild(css);
    const st = document.createElement('style');
    st.textContent = `.pdk-m { display: none !important; } .pdk { margin: -4px -6px 0; } .pdk .dialkit-root, .pdk .dialkit-panel { width: 100% !important; max-width: none !important; box-shadow: none !important; } .pdk .dialkit-panel-toolbar, .pdk .dialkit-panel-section-toolbar, .pdk .dialkit-panel-section-toolbar-clip, .pdk .dialkit-folder-copy, .pdk [class*=dialkit-version] { display: none !important; } .pdk .dialkit-folder-root > .dialkit-panel-header { display: none !important; } .pdk .dialkit-folder-root > .dialkit-folder-content > .dialkit-folder-inner > .dialkit-folder:not(.dialkit-folder ~ .dialkit-folder) { border-top: 0 !important; margin-top: 0 !important; padding-top: 0 !important; } .pdk-sw { display: inline-flex; flex: none; height: 12px; margin-right: 6px; border-radius: 3px; overflow: hidden; box-shadow: 0 0 0 1px rgb(127 127 127 / .35); vertical-align: middle; } .pdk-sw i { display: block; width: 7px; height: 100%; } .dialkit-select-option .pdk-sw { margin-right: 8px; } .pdk-grp { margin: 6px 4px 2px; padding: 10px 6px 4px; border-top: 1px solid rgb(127 127 127 / .25); font-size: 11px; opacity: .6; pointer-events: none; } .dialkit-select-option { display: flex; align-items: center; } .pdk-del { appearance: none; flex: none; display: grid; place-items: center; width: 18px; height: 18px; margin: 0 -4px 0 auto; padding: 0; border: 0; border-radius: 4px; background: none; color: inherit; opacity: .45; cursor: pointer; } .pdk-del:hover { opacity: 1; background: rgb(127 127 127 / .18); } .pdk-has-del { gap: 8px; }`;
    document.head.appendChild(st);
    const js = document.createElement('script'); js.src = new URL('vendor/dialkit/browser.global.js', root).href; js.dataset.dialkit = '';
    js.onload = () => { try { dialPanel(); } catch (e) { console.warn('DialKit:', e); } };
    document.head.appendChild(js);
  }
  function dialPanel() {
    const DK = window.DialKit, aside = document.querySelector('aside'); if (!DK || !aside) return;
    const host = aside.querySelector('.controls') || aside, mount = document.createElement('div'); mount.className = 'pdk'; host.prepend(mount);
    DK.createDialRoot({ mode: 'inline', target: mount, theme: 'system' });
    const shown = el => !el.closest('[hidden], .gone');
    const clean = t => (t || '').replace(/\s+/g, ' ').replace(/[.]/g, '\u2024').trim(); // a dot would split the dial's path: a look-alike
    // short names, so name and value fit in a dial's pill; anything else loses a trailing (…)
    const SHORT = { 'Turbulent displacement': 'Turbulence', 'Min size on the grid': 'Min size', 'Max size on the grid': 'Max size', 'Invert lights and shadows': 'Invert',
      'Line separation': 'Line spacing', 'Minimum size': 'Min size', 'Maximum size': 'Max size', 'Upload image or 3D model': 'Upload',
      'Upload 3D model or image': 'Upload', 'Upload image, video or 3D model': 'Upload', 'Cube color': 'Color', 'Cast shadows': 'Shadows', 'Ambient light': 'Ambient',
      'Follow the shape': 'Follow shape', 'Export resolution': 'Resolution', 'Behavior': 'Mode',
      'Color behavior': 'Mode', 'Map to palette (lightness and saturation)': 'Map to palette', 'Palette only (no white or black)': 'Palette only', 'Bloom only on yellow, white and lavender': 'Selective bloom', 'Only the 3 colors (no white or black)': '3 colors only',
      'Number of blocks': 'Blocks', 'Building type': 'Type', 'Crown and spire': 'Spire', 'Taper at the top': 'Taper', 'Projecting slabs': 'Slabs', 'Block height': 'Height' };
    const short = t => { t = (t || '').replace(/\s+/g, ' ').trim(); return SHORT[t] || t.replace(/\s*\([^)]*\)$/, ''); };
    const labelOf = el => clean(el.closest('.slider, label, .row')?.querySelector('label, span')?.textContent || el.getAttribute('aria-label') || el.title || el.id);
    let links = [], kit = null, sig = '';
    function collect() {
      const out = [], scopes = [...host.querySelectorAll(':scope > section')], foot = aside.querySelector('footer');
      if (foot) scopes.push(foot);
      for (const sc of scopes) {
        const g = clean(sc.querySelector('h2')?.textContent) || (sc === foot ? 'Export' : 'General');
        const add = (el, row, k, def, link) => { if (!shown(el)) return; k = clean(short(k)) || 'Control'; if (def?.type === 'action') def.label = k; out.push({ g, k, def, row, el, ...link }); };
        for (const el of sc.querySelectorAll('input[type=range], input[type=checkbox], input[type=color], input.text, select, .seg, .presets, .inks, .levels, #monosets, button')) {
          if (el.closest('.pdk')) continue;
          if (el.matches('input[type=range]')) {
            // a slider over uneven stops (the page's SLIDERS[key].values) moves an index: its dial shows the value itself
            const def = (window.PERCEPTA_SLIDERS || {})[el.id.replace(/^in-/, '')], vals = def && def.values;
            const fire = () => { el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); };
            if (vals) {
              const near = v => vals.reduce((b, x, i) => Math.abs(x - v) < Math.abs(vals[b] - v) ? i : b, 0), r3 = v => Math.round(v * 1000) / 1000, small = r3(vals.slice(1).reduce((m, x, i) => Math.min(m, x - vals[i]), Infinity));
              add(el, el.closest('.slider') || el, labelOf(el), [r3(vals[+el.value]), r3(vals[0]), r3(vals[vals.length - 1]), small], { get: () => r3(vals[+el.value]), set: v => { el.value = near(v); fire(); } });
              continue;
            }
            const min = +el.min || 0, max = el.max === '' ? 100 : +el.max, step = el.step === 'any' || !el.step ? Math.round((max - min) / 100 * 1000) / 1000 : +el.step;
            add(el, el.closest('.slider') || el, labelOf(el), [+el.value, min, max, step], { get: () => +el.value, set: v => { el.value = v; fire(); } });
          } else if (el.matches('input[type=checkbox]')) {
            add(el, el.closest('label') || el, clean(el.closest('label')?.textContent || el.getAttribute('aria-label')), el.checked, { get: () => el.checked, set: v => { el.checked = v; el.dispatchEvent(new Event('change', { bubbles: true })); } });
          } else if (el.matches('input[type=color]')) {
            add(el, el.closest('label, .swatch') || el, labelOf(el), { type: 'color', default: el.value }, { get: () => el.value, set: v => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); } });
          } else if (el.matches('input.text')) {
            add(el, el.closest('.row') || el, labelOf(el), { type: 'text', default: el.value }, { get: () => el.value, set: v => { el.value = v; el.dispatchEvent(new Event('change', { bubbles: true })); el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); } });
          } else if (el.matches('select')) {
            const opts = [...el.options].map(o => ({ value: o.value, label: clean(o.textContent) }));
            add(el, el.closest('.row') || el, labelOf(el), { type: 'select', options: opts, default: el.value }, { get: () => el.value, set: v => { el.value = v; el.dispatchEvent(new Event('change', { bubbles: true })); } });
          } else if (el.matches('.seg, .presets, .inks, .levels, #monosets')) {
            const btns = [...el.querySelectorAll(':scope > button')].filter(b => !b.hidden && (b.dataset.v ?? b.dataset.p ?? b.dataset.ink ?? b.dataset.ord ?? b.dataset.set) !== undefined);
            if (btns.length < 2) continue;
            const val = b => b.dataset.v ?? b.dataset.p ?? b.dataset.ink ?? b.dataset.ord ?? b.dataset.set;
            const cur = () => btns.find(b => b.getAttribute('aria-pressed') === 'true') || btns[0];
            const opts = btns.map(b => ({ value: val(b), label: clean(b.textContent) || clean(b.title) || val(b) }));
            // colour choices: the colours each option stands for, for its thumbnail in the menu
            const swOf = b => b.dataset.ink ? [b.dataset.ink] : b.dataset.sw ? b.dataset.sw.split(',').filter(Boolean) : [...b.querySelectorAll(':scope > i')].map(i => i.style.background).filter(Boolean);
            const swm = new Map(); btns.forEach((b, i) => { const c = swOf(b); if (c.length) swm.set(opts[i].label, c); });
            const heads = new Map(); btns.forEach((b, i) => { if (b.dataset.group) heads.set(opts[i].label, b.dataset.group); });
            if (heads.size) GROUPS.set(clean(el.getAttribute('aria-label') || el.dataset.key) || g, heads);
            if (swm.size) SWATCH.set(el.matches('.inks, .levels') ? 'Ink' : clean(el.getAttribute('aria-label') || el.dataset.key) || g, () => { const m = new Map(); btns.forEach((b, i) => { const c = swOf(b); if (c.length) m.set(opts[i].label, c); }); return m; });
            add(el, el.closest('.row') && !el.closest('.row').querySelector('input, select:not(.seg *)') ? el.closest('.row') : el, el.matches('.inks, .levels') ? 'Ink' : clean(el.getAttribute('aria-label') || el.dataset.key) || g, { type: 'select', options: opts, default: val(cur()) }, { get: () => val(cur()), set: v => btns.find(b => val(b) === v)?.click() });
          } else if (el.matches('button') && !el.closest('.seg, .presets, .inks, .levels, .palette, #palsets, .pal-sets, .swatch') && !el.matches('.kf-dia, .icon') && clean(el.textContent)) {
            add(el, el, clean(el.textContent) || clean(el.title), { type: 'action', label: clean(el.textContent) || clean(el.title) }, { action: true, get: () => null, set: () => el.click() });
          }
        }
      }
      // unique keys inside each folder
      const seen = new Set();
      for (const l of out) { let k = l.k, n = 2; while (seen.has(l.g + '/' + k)) k = `${l.k} ${n++}`; seen.add(l.g + '/' + k); l.k = k; }
      return out;
    }
    function build() {
      const next = collect(), s = next.map(l => l.g + '/' + l.k + '/' + (l.def?.options ? l.def.options.map(o => o.value).join(',') : '')).join('|');
      for (const el of host.querySelectorAll('.pdk-m')) el.classList.remove('pdk-m');
      for (const l of next) l.row.classList.add('pdk-m');
      // a section with nothing of its own left (only its title and hints) goes too: its folder is in the panel
      for (const sc of host.querySelectorAll(':scope > section')) sc.classList.toggle('pdk-m', ![...sc.querySelectorAll('input, select, button, canvas, .palette, .pal-sets')].some(e => !e.closest('.pdk-m') && shown(e)));
      const foot = aside.querySelector('footer'); if (foot) foot.classList.toggle('pdk-m', ![...foot.querySelectorAll('button, input')].some(e => !e.closest('.pdk-m')));
      // the dials start from the tool as it is now (never the other way round: a rebuild must not move the tool)
      // (a link kept from before keeps what its dial shows, so a change the tool made meanwhile, such as Turn after a
      // drag, still reaches the dial below: taking the tool's value here would swallow it and leave the dial behind)
      const shown0 = new Map(kit ? links.map(l => [l.g + '/' + l.k, l.last]) : []);
      for (const l of next) if (!l.action) l.last = shown0.has(l.g + '/' + l.k) ? shown0.get(l.g + '/' + l.k) : l.get();
      links = next;
      if (s === sig && kit) return pull();
      sig = s;
      const config = {};
      for (const l of links) { config[l.g] = config[l.g] || {}; config[l.g][l.k] = l.def; }
      quiet = true;
      if (!kit) {
        kit = window.PerceptaDial = DK.createDialKit(document.title || 'Percepta', config, { onAction: path => { const l = links.find(x => x.action && (x.g + '.' + x.k === path || path.endsWith('.' + x.k))); l?.set(); } });
        // only the dial that was moved reaches the tool: each dial against its own previous value (a dial that still
        // shows an old value, the tool having moved meanwhile, e.g. Escala after zooming with the wheel, never pushes it)
        kit.subscribe(values => {
          const moved = [];
          for (const l of links) { if (l.action) continue; const id = l.g + '.' + l.k, v = values[l.g]?.[l.k], p = dialPrev[id]; dialPrev[id] = v; if (!quiet && v !== undefined && v !== p) moved.push([l, v]); }
          for (const [l, v] of moved) { l.last = v; if (v !== l.get()) l.set(v); }
        });
      } else kit.updateConfig(config);
      quiet = false;
      // and show it: every dial set to its control
      const all = {}; for (const l of links) if (!l.action) (all[l.g] = all[l.g] || {})[l.k] = l.last;
      quiet = true; try { kit.setValues(all); } finally { quiet = false; }
      for (const g in all) for (const k in all[g]) dialPrev[g + '.' + k] = all[g][k];
    }
    let quiet = false, pending = 0; const dialPrev = {};
    // Colour menus show what each choice looks like: a small swatch (its colours side by side) before the value and
    // before each option. SWATCH: menu label → () => Map(option label → colours).
    const SWATCH = new Map();
    // and menus whose options come in groups: GROUPS: menu label → Map(first option of a group → the group's title),
    // shown as a small title over it, set apart from the options before
    const GROUPS = new Map();
    const chip = cols => { const s = document.createElement('span'); s.className = 'pdk-sw'; s.dataset.c = cols.join(); s.innerHTML = cols.map(c => `<i style="background:${c}"></i>`).join(''); return s; };
    function decorate() {
      for (const tr of document.querySelectorAll('.dialkit-select-trigger')) {
        const lab = tr.querySelector('.dialkit-select-label')?.textContent.trim(), get = SWATCH.get(lab), val = tr.querySelector('.dialkit-select-value');
        const old = tr.querySelector('.pdk-sw'), cols = get && val ? get().get(val.textContent.trim()) : null;
        if (!cols) { old?.remove(); continue; }
        if (old?.dataset.c === cols.join()) continue;
        old?.remove(); val.before(chip(cols));
        if (tr.getAttribute('aria-expanded') === 'true' || tr.dataset.open === 'true') tr.dataset.pdkOpen = lab;
      }
      const open = [...document.querySelectorAll('.dialkit-select-trigger')].find(t => t.getAttribute('aria-expanded') === 'true' || t.dataset.open === 'true');
      const openLab = open?.querySelector('.dialkit-select-label')?.textContent.trim(), heads = open && GROUPS.get(openLab);
      if (heads) for (const o of document.querySelectorAll('.dialkit-select-option')) {
        const t = heads.get((o.querySelector('.pdk-lab')?.textContent ?? o.textContent).trim());
        if (t && !o.previousElementSibling?.matches('.pdk-grp')) { const h = document.createElement('div'); h.className = 'pdk-grp'; h.textContent = t; o.before(h); }
      }
      // a menu whose select has data-del (the presets) has an × next to each option: it asks the tool to delete that
      // one (an 'option-delete' event on the select, with its value), without choosing it
      const delSel = open && links.find(l => l.k === openLab && l.el.matches('select[data-del]'))?.el;
      if (delSel) for (const o of document.querySelectorAll('.dialkit-select-option')) {
        if (o.querySelector('.pdk-del')) continue;
        const lab = (o.querySelector('.pdk-lab')?.textContent ?? o.textContent).trim(), opt = [...delSel.options].find(x => x.value && clean(x.textContent) === lab);
        if (!opt) continue;
        const x = document.createElement('button'); x.type = 'button'; x.className = 'pdk-del'; x.title = 'Delete'; x.setAttribute('aria-label', 'Delete ' + lab);
        x.innerHTML = '<svg viewBox="0 0 12 12" width="10" height="10"><path d="M2.5 2.5l7 7M9.5 2.5l-7 7" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';
        const stop = e => { e.stopPropagation(); e.preventDefault(); };
        for (const t of ['pointerdown', 'mousedown', 'pointerup', 'mouseup']) x.addEventListener(t, stop);
        x.addEventListener('click', e => { stop(e); delSel.dispatchEvent(new CustomEvent('option-delete', { detail: opt.value })); });
        o.classList.add('pdk-has-del'); o.append(x);
      }
      const get = open && SWATCH.get(openLab);
      if (!get) return;
      const m = get();
      for (const o of document.querySelectorAll('.dialkit-select-option')) {
        const cols = m.get((o.querySelector('.pdk-lab')?.textContent ?? o.textContent).trim()), old = o.querySelector('.pdk-sw');
        if (!cols || old?.dataset.c === cols.join()) continue;
        old?.remove(); o.prepend(chip(cols));
      }
    }
    let decoRaf = 0;
    // (only changes in DialKit's own elements: the tool's text changes every frame, e.g. its stats line)
    const inDial = n => { const e = n.nodeType === 1 ? n : n.parentElement; return !!(e && e.closest('[class*="dialkit"]')); };
    new MutationObserver(recs => { if (!decoRaf && recs.some(r => inDial(r.target) || [...r.addedNodes].some(n => n.nodeType === 1 && inDial(n.firstElementChild || n) || String(n.className).includes('dialkit')))) decoRaf = requestAnimationFrame(() => { decoRaf = 0; decorate(); }); }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['aria-expanded', 'data-open', 'data-sw'] });
    function pull() {
      pending = 0; const upd = {};
      for (const l of links) { if (l.action) continue; const v = l.get(); if (v !== l.last) { l.last = v; (upd[l.g] = upd[l.g] || {})[l.k] = v; } }
      if (Object.keys(upd).length && kit) { quiet = true; try { kit.setValues(upd); } finally { quiet = false; } for (const g in upd) for (const k in upd[g]) dialPrev[g + '.' + k] = upd[g][k]; }
    }
    build();
    // the tool showed or hid something, or redrew a list: rebuild; a control moved: the dial follows
    let again = 0;
    new MutationObserver(() => { if (!again) again = requestAnimationFrame(() => { again = 0; build(); }); }).observe(host, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden'] });
    const soon = e => { if (e.target.closest?.('.pdk')) return; if (!pending) pending = requestAnimationFrame(pull); };
    for (const t of ['input', 'change', 'click', 'keyup', 'pointerup', 'wheel']) addEventListener(t, soon, true);
    window.PerceptaDialPull = () => { if (!pending) pending = requestAnimationFrame(pull); }; // the tool changed itself (a keyframe, a drag): the dials follow
  }
  addEventListener('load', dialkit);

  // Entrance: when a page opens, its elements come in one after another (a stagger), each rising a little from below
  // as it fades from 0 to 100 % over a second: the bar on top, the tools on the left, the viewport, the panel's rows,
  // the bars under the viewport. They are held hidden by a class from the start (so nothing shows first and then
  // jumps back to invisible) and the stagger starts once the panel has been built, as DialKit draws it after load.
  // It moves `translate`, not `transform`, so an element's own transform (a bar centred with one) stays as it is.
  // Only what is on screen takes part (what is below the panel's fold just shows), so the whole stagger stays short.
  // PerceptaStagger(els): the same entrance for any list of elements, in order (the timeline uses it as it opens).
  window.PerceptaStagger = els => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !document.documentElement.animate) return;
    els = [...els].filter(el => el && el.getClientRects().length);
    const step = Math.min(40, 900 / Math.max(1, els.length)); // (ms between one and the next; the last starts within 0.9 s)
    els.forEach((el, i) => el.animate([{ opacity: 0, translate: '0 12px' }, { opacity: 1, translate: '0 0' }],
      { duration: 1000, delay: i * step, easing: 'cubic-bezier(.2, .7, .2, 1)', fill: 'backwards' }));
  };
  // PerceptaInfo(button, html): the tools' Info pop-up (the basic controls), the same in Particles and Halftone. It comes
  // in with the stagger above (the card, then its rows) over the page dimmed (20 % of #111111) and blurred 20 px; both
  // belong to the veil, so closing fades the blur out by opacity too. Particles runs inside the shell's iframe and the
  // top bar belongs to the shell: a twin veil there covers what lies above the frame, so the whole page is dimmed.
  // html() gives the card's inner rows; Esc, its cross or a click outside closes it.
  // ---- Curves you can shape: every preset curve of the timelines is a cubic Bézier with its handles a third of the way
  // along (Smooth is 3u² − 2u³ exactly, Ease in u³, Ease out 1 − (1 − u)³), so the editor opens on the curve that was
  // chosen and moving a handle bends that same curve. A stretch with its own curve keeps ease: 'custom' and bez.
  window.PerceptaEase = (() => {
    const BEZ = { inout: [1 / 3, 0, 2 / 3, 1], linear: [1 / 3, 1 / 3, 2 / 3, 2 / 3], in: [1 / 3, 0, 2 / 3, 0], out: [1 / 3, 1, 2 / 3, 1] };
    const B = (a, b, t) => 3 * a * (1 - t) * (1 - t) * t + 3 * b * (1 - t) * t * t + t * t * t;
    // y at x = u: x(t) only rises (both handles inside 0…1 across), so halving the range finds t
    const fn = ([x1, y1, x2, y2]) => u => {
      if (u <= 0) return 0; if (u >= 1) return 1;
      let lo = 0, hi = 1, t = u;
      for (let i = 0; i < 40; i++) { const x = B(x1, x2, t); if (Math.abs(x - u) < 1e-7) break; if (x < u) lo = t; else hi = t; t = (lo + hi) / 2; }
      return B(y1, y2, t);
    };
    const icon = (bez, s = 14) => {
      const f = fn(bez), pts = [];
      for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push(`${(2 + u * (s - 4)).toFixed(1)},${(s - 2 - f(u) * (s - 4)).toFixed(1)}`); }
      return `<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" aria-hidden="true"><path d="M${pts.join('L')}" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    };
    const gear = '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 4h6M11 4h1M2 10h1M6 10h6" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/><circle cx="9.5" cy="4" r="1.5" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="4.5" cy="10" r="1.5" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>';
    if (!document.getElementById('p-ease-css')) {
      const st = document.createElement('style'); st.id = 'p-ease-css';
      st.textContent = `.kf-menu .ke-row { display: flex; align-items: center; gap: 2px; }
.kf-menu .ke-row > button[data-v] { flex: 1; }
.kf-menu button.ke-set { width: auto; flex: none; padding: 7px 8px; color: var(--text-2); }
.kf-menu button.ke-set:hover { color: var(--text); }
.kf-menu .ke-row > button[aria-checked="true"] + .ke-set { background: #E4DEFC; color: #111111; }
.kf-menu .ke-head { display: flex; align-items: center; gap: 4px; }
.kf-menu .ke-head h4 { flex: 1; }
.kf-menu .ke-head button { width: auto; padding: 5px 7px; color: var(--text-2); }
.ke-box { padding: 4px 6px 2px; }
.ke-box svg { display: block; width: 200px; height: 200px; touch-action: none; user-select: none; }
.ke-box .ke-guide { stroke: var(--line); stroke-width: 1; }
.ke-box .ke-arm { stroke: #7B52D4; stroke-width: 1.2; }
.ke-box .ke-curve { fill: none; stroke: var(--text); stroke-width: 1.6; stroke-linecap: round; }
.ke-box .ke-h { fill: var(--surface, #fafafa); stroke: #7B52D4; stroke-width: 1.4; cursor: grab; }
.ke-box .ke-h:hover, .ke-box .ke-h.on { fill: #7B52D4; }
.ke-box .ke-hit { fill: transparent; cursor: grab; }
.ke-val { padding: 4px 10px 6px; font: 11px var(--mono, monospace); color: var(--text-3); text-align: center; }`;
      document.head.appendChild(st);
    }
    // the rows of a Curve menu: each preset, the stretch's own curve if it has one, and next to the chosen one (not
    // Constant: a jump has no handles) the button that opens the editor
    const rows = (k, EASES, easeIcon) => {
      const row = (v, ic, l) => `<div class="ke-row"><button role="menuitemradio" aria-checked="${k.ease === v}" data-v="${v}">${ic}${l}</button>${k.ease === v && v !== 'hold' ? `<button class="ke-set" data-edit title="Edit the curve" aria-label="Edit the curve">${gear}</button>` : ''}</div>`;
      return EASES.map(([v, l]) => row(v, easeIcon(v, 16), l)).join('') + (k.ease === 'custom' && k.bez ? row('custom', icon(k.bez, 16), 'Custom') : '');
    };
    // the editor, in the menu itself: the unit square (time across, value up), its two handles on arms from the
    // corners; dragging one gives the stretch its own curve, live
    const editor = (m, k, onChange, onBack) => {
      const bez = (k.ease === 'custom' && k.bez ? k.bez : BEZ[k.ease] || BEZ.inout).slice();
      const S = 200, P = 14, Z = S - 2 * P, X = x => P + x * Z, Y = y => S - P - y * Z;
      m.innerHTML = `<div class="ke-head"><button data-back title="Back to the curves" aria-label="Back">‹</button><h4>Custom curve</h4></div>
<div class="ke-box"><svg viewBox="0 0 ${S} ${S}"><line class="ke-guide" x1="0" x2="${S}" y1="${Y(0)}" y2="${Y(0)}"/><line class="ke-guide" x1="0" x2="${S}" y1="${Y(1)}" y2="${Y(1)}"/>
<line class="ke-arm" data-a="0"/><line class="ke-arm" data-a="1"/><path class="ke-curve"/>
<circle class="ke-hit" r="12" data-h="0"/><circle class="ke-hit" r="12" data-h="1"/><circle class="ke-h" r="4.5" data-h="0"/><circle class="ke-h" r="4.5" data-h="1"/></svg></div><div class="ke-val"></div>`;
      const svg = m.querySelector('svg'), val = m.querySelector('.ke-val');
      const draw = () => {
        const [x1, y1, x2, y2] = bez, ends = [[0, 0, x1, y1], [1, 1, x2, y2]];
        m.querySelectorAll('.ke-arm').forEach((l, i) => { const [a, b, c, d] = ends[i]; l.setAttribute('x1', X(a)); l.setAttribute('y1', Y(b)); l.setAttribute('x2', X(c)); l.setAttribute('y2', Y(d)); });
        m.querySelectorAll('[data-h]').forEach(h => { const i = +h.dataset.h; h.setAttribute('cx', X(bez[i * 2])); h.setAttribute('cy', Y(bez[i * 2 + 1])); });
        m.querySelector('.ke-curve').setAttribute('d', `M${X(0)},${Y(0)}C${X(x1)},${Y(y1)} ${X(x2)},${Y(y2)} ${X(1)},${Y(1)}`);
        val.textContent = `cubic-bezier(${bez.map(v => (+v.toFixed(2)).toString()).join(', ')})`;
      };
      let drag = null;
      svg.addEventListener('pointerdown', e => { const h = e.target.closest('[data-h]'); if (!h) return; drag = +h.dataset.h; svg.setPointerCapture(e.pointerId); m.querySelectorAll(`.ke-h[data-h="${drag}"]`).forEach(c => c.classList.add('on')); e.preventDefault(); });
      svg.addEventListener('pointermove', e => {
        if (drag === null) return;
        const r = svg.getBoundingClientRect(), x = ((e.clientX - r.left) * S / r.width - P) / Z, y = (S - P - (e.clientY - r.top) * S / r.height) / Z;
        bez[drag * 2] = Math.min(1, Math.max(0, x)); bez[drag * 2 + 1] = Math.min(1, Math.max(0, y)); // (inside the square: no value goes past its keys)
        draw(); onChange(bez.slice());
      });
      const up = () => { if (drag === null) return; m.querySelectorAll('.ke-h.on').forEach(c => c.classList.remove('on')); drag = null; onChange(bez.slice(), true); };
      svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
      m.querySelector('[data-back]').addEventListener('click', e => { e.stopPropagation(); onBack(); });
      draw();
      // (taller than the list it replaces: kept inside the window)
      const r = m.getBoundingClientRect(); m.style.top = Math.max(8, Math.min(r.top, innerHeight - r.height - 8)) + 'px'; m.style.left = Math.max(8, Math.min(r.left, innerWidth - r.width - 8)) + 'px';
    };
    return { BEZ, fn, icon, rows, editor, of: (k, easeFn) => k.ease === 'custom' && k.bez ? fn(k.bez) : easeFn(k.ease) };
  })();
  window.PerceptaInfo = (btn, html) => {
    if (!document.getElementById('p-info-css')) { const st = document.createElement('style'); st.id = 'p-info-css'; st.textContent = `.info-veil { position: fixed; inset: 0; z-index: 60; display: grid; place-items: center; padding: 16px; background: rgb(17 17 17 / .2); -webkit-backdrop-filter: blur(20px); backdrop-filter: blur(20px); opacity: 0; transition: opacity .45s cubic-bezier(.2, .7, .2, 1); }
.info-veil.on { opacity: 1; }
.info-card { position: relative; width: min(580px, 100%); max-height: calc(100vh - 32px); overflow: auto; padding: 22px 24px 20px; border-radius: 14px; background: var(--surface); color: var(--text); box-shadow: 0 0 0 1px var(--line), 0 18px 50px rgb(0 0 0 / .14); font: 400 13px/1.45 var(--font); }
.info-card h3 { margin: 0 0 14px; font: 500 15px var(--font); }
.info-card h4 { margin: 14px 0 4px; font: 500 11px var(--font); letter-spacing: .02em; text-transform: uppercase; color: var(--text-3); }
.info-card .ir { display: grid; grid-template-columns: 150px 1fr; gap: 12px; align-items: center; min-height: 34px; padding: 5px 0; border-top: 1px solid var(--line); }
.info-card .ir > :first-child { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; color: var(--text); }
.info-card .ir > :last-child { color: var(--text-2); }
.info-card kbd { display: inline-block; min-width: 20px; padding: 1px 6px; border-radius: 5px; background: var(--fill); box-shadow: inset 0 0 0 1px var(--line); font: 500 11px/18px var(--mono); text-align: center; color: var(--text); }
.info-card .ico { display: inline-grid; place-items: center; width: 26px; height: 26px; border-radius: 7px; background: var(--fill); color: var(--text-2); }
.info-x { position: absolute; top: 14px; right: 14px; width: 28px; height: 28px; display: grid; place-items: center; border: 0; border-radius: 8px; background: none; color: var(--text-2); cursor: pointer; }
.info-x:hover { background: var(--fill); color: var(--text); }
@media (max-width: 520px) { .info-card .ir { grid-template-columns: 1fr; gap: 2px; } }`; document.head.appendChild(st); }
    let veil = null, twin = null;
    const twinMake = () => { try { const fe = window.frameElement, d = fe && window.parent.document; if (!d) return null;
      const top = fe.getBoundingClientRect().top; if (top <= 0) return null;
      const t = d.createElement('div'); t.style.cssText = `position:fixed;left:0;right:0;top:0;height:${top}px;z-index:1000;background:rgb(17 17 17 / .2);-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);opacity:0;transition:opacity .45s cubic-bezier(.2,.7,.2,1)`;
      t.addEventListener('pointerdown', () => close()); d.body.appendChild(t); t.getBoundingClientRect(); t.style.opacity = 1; return t; } catch (e) { return null; } };
    const close = () => { if (!veil) return; const v = veil; veil = null; v.classList.remove('on'); btn.setAttribute('aria-pressed', false);
      if (twin) { const t = twin; twin = null; t.style.opacity = 0; setTimeout(() => t.remove(), 600); }
      const end = () => v.remove(); v.addEventListener('transitionend', end, { once: true }); setTimeout(end, 600); };
    const open = () => {
      if (veil) return close();
      veil = document.createElement('div'); veil.className = 'info-veil'; veil.innerHTML = html(); document.body.appendChild(veil);
      btn.setAttribute('aria-pressed', true);
      veil.addEventListener('pointerdown', e => { if (e.target === veil) close(); });
      veil.querySelector('.info-x')?.addEventListener('click', close);
      veil.getBoundingClientRect(); veil.classList.add('on'); twin = twinMake();
      const card = veil.querySelector('.info-card'); window.PerceptaStagger?.([card, ...card.querySelectorAll('h3, h4, .ir')]);
      veil.querySelector('.info-x')?.focus({ preventScroll: true });
    };
    btn.addEventListener('click', open);
    addEventListener('keydown', e => { if (veil && e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(); } }, true);
    return { open, close };
  };
  // PerceptaTour({ id, steps }): the onboarding tour, on the tool itself. Each step points at one or more parts of the page
  // (holes in a dim veil, with a violet ring) and a small card beside them says what they do; most ask for the action
  // itself ("drag the model") and move on by themselves once it is done, so the tour is learnt by doing. The veil lets
  // every click through (the page stays usable: the action happens on it). Next always moves on, Skip or Esc ends it;
  // once ended it is remembered (localStorage, per id) and comes back only from Info or with ?tour in the address.
  // A step: { at: () => element(s), title, text: string or () => string, task, start: () => snapshot, done: snap => bool }
  // (task: the action asked; done is checked every frame against what start() saw when the step began).
  window.PerceptaTour = ({ id, steps }) => {
    const KEY = 'percepta-tour-' + id;
    if (!document.getElementById('p-tour-css')) { const st = document.createElement('style'); st.id = 'p-tour-css'; st.textContent = `.tour-veil { position: fixed; inset: 0; z-index: 70; width: 100%; height: 100%; pointer-events: none; opacity: 0; transition: opacity .45s cubic-bezier(.2, .7, .2, 1); }
.tour-veil.on { opacity: 1; }
.tour-veil .tv-dim { fill: rgb(17 17 17 / .2); }
.tour-veil .tv-ring { fill: none; stroke: #7B52D4; stroke-width: 1.5; }
.tour-card { position: fixed; z-index: 71; width: 280px; padding: 22px 22px 16px; border-radius: 14px; background: var(--surface); color: var(--text); box-shadow: 0 0 0 1px var(--line), 0 18px 50px rgb(0 0 0 / .16); font: 400 13px/1.45 var(--font); transition: left .45s cubic-bezier(.2, .7, .2, 1), top .45s cubic-bezier(.2, .7, .2, 1); }
.tour-card h3 { margin: 0 0 6px; font: 500 12px/1.4 var(--font); color: var(--text); }
.tour-card p { margin: 0; font: 400 12px/1.5 var(--font); color: var(--text-2); }
.tour-card .tc-task { display: flex; align-items: center; gap: 8px; margin-top: 14px; padding: 7px 10px; border-radius: 8px; background: var(--fill); color: var(--text); font-size: 12px; }
.tour-card .tc-task i { flex: none; width: 7px; height: 7px; border-radius: 50%; background: #7B52D4; animation: tc-pulse 1.4s ease-in-out infinite; }
.tour-card .tc-task.ok i { animation: none; background: #6BCDAE; }
@keyframes tc-pulse { 50% { transform: scale(1.5); opacity: .5; } }
.tour-card .tc-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 16px; }
.tour-card button { border: 0; border-radius: 8px; font: 500 12px var(--font); cursor: pointer; padding: 7px 12px; }
.tour-card .tc-skip { background: none; color: var(--text-3); padding-left: 0; }
.tour-card .tc-skip:hover { color: var(--text); }
.tour-card .tc-next { background: var(--text); color: var(--surface); }
.tour-card .tc-dots { display: flex; gap: 4px; margin-right: auto; margin-left: 4px; }
.tour-card .tc-dots b { width: 5px; height: 5px; border-radius: 50%; background: var(--line); }
.tour-card .tc-dots b.on { background: var(--text); }
.tour-card b { font-weight: 500; }
.info-card .info-tour { display: block; width: 100%; margin-top: 16px; border: 0; border-radius: 8px; padding: 9px 12px; background: var(--fill); box-shadow: inset 0 0 0 1px var(--line); color: var(--text); font: 500 12px var(--font); cursor: pointer; }
.info-card .info-tour:hover { background: var(--line); }`; document.head.appendChild(st); }
    let veil = null, card = null, twin = null, k = -1, snap = null, okAt = 0, raf = 0, cur = [];
    const NS = 'http://www.w3.org/2000/svg', PAD = 6;
    const targets = () => { const s = steps[k]; let t = s.at ? s.at() : []; t = (Array.isArray(t) ? t : [t]).filter(el => el && el.getClientRects().length); return t; };
    const holes = () => targets().map(el => { const r = el.getBoundingClientRect(); return [r.left - PAD, r.top - PAD, r.width + 2 * PAD, r.height + 2 * PAD]; });
    // the dim over the top bar of the shell (Particles runs in its iframe): the veil only covers the frame's page
    const twinMake = () => { try { const fe = window.frameElement, d = fe && window.parent.document; if (!d) return null;
      const top = fe.getBoundingClientRect().top; if (top <= 0) return null;
      const t = d.createElement('div'); t.style.cssText = `position:fixed;left:0;right:0;top:0;height:${top}px;z-index:1000;pointer-events:none;background:rgb(17 17 17 / .2);opacity:0;transition:opacity .45s cubic-bezier(.2,.7,.2,1)`;
      d.body.appendChild(t); t.getBoundingClientRect(); t.style.opacity = 1; return t; } catch (e) { return null; } };
    // the card beside the holes: to their left (the panel), above or below (the canvas), or wherever it fits
    const place = (H) => {
      const W = card.offsetWidth, Hc = card.offsetHeight, M = 16, vw = innerWidth, vh = innerHeight;
      if (!H.length) return [(vw - W) / 2, (vh - Hc) / 2];
      const x0 = Math.min(...H.map(h => h[0])), y0 = Math.min(...H.map(h => h[1])), x1 = Math.max(...H.map(h => h[0] + h[2])), y1 = Math.max(...H.map(h => h[1] + h[3]));
      const cy = Math.min(vh - Hc - M, Math.max(M, (y0 + y1) / 2 - Hc / 2)), cx = Math.min(vw - W - M, Math.max(M, (x0 + x1) / 2 - W / 2));
      const big = (x1 - x0) * (y1 - y0) > vw * vh * .25; // (the canvas: inside it, in its bottom-left corner, clear of the model)
      if (big) return [Math.max(M, x0 + 16), Math.min(vh - Hc - M, y1 - Hc - 16)];
      if (x0 - W - 14 >= M) return [x0 - W - 14, cy];
      if (x1 + W + 14 <= vw - M) return [x1 + 14, cy];
      if (y1 + Hc + 14 <= vh - M) return [cx, y1 + 14];
      return [cx, Math.max(M, y0 - Hc - 14)];
    };
    // every frame: the holes follow their parts (a panel that scrolls, a window resized), eased from where they were;
    // and the step's action is watched
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!veil) return;
      const H = holes();
      while (cur.length < H.length) cur.push(cur[0] ? cur[0].slice() : H[cur.length].slice());
      cur.length = H.length;
      cur = cur.map((c, i) => c.map((v, j) => v + (H[i][j] - v) * .25));
      const svg = veil, m = svg.querySelector('mask'), rings = svg.querySelector('.tv-rings');
      m.querySelectorAll('rect.h').forEach(r => r.remove()); rings.replaceChildren();
      for (const [x, y, w, h] of cur) {
        const a = document.createElementNS(NS, 'rect'); a.setAttribute('class', 'h'); Object.entries({ x, y, width: Math.max(0, w), height: Math.max(0, h), rx: 10, fill: 'black' }).forEach(([n, v]) => a.setAttribute(n, v)); m.appendChild(a);
        const b = a.cloneNode(); b.setAttribute('class', 'tv-ring'); b.removeAttribute('fill'); rings.appendChild(b);
      }
      const [px, py] = place(H); card.style.left = px + 'px'; card.style.top = py + 'px';
      const s = steps[k];
      if (s.done && !okAt && snap !== null) { let ok = false; try { ok = s.done(snap); } catch (e) {} if (ok) { okAt = performance.now(); const t = card.querySelector('.tc-task'); if (t) { t.classList.add('ok'); t.lastChild.textContent = 'Nice.'; } } }
      if (okAt && performance.now() - okAt > 900) go(k + 1); // (a moment to see the tick, then on)
    };
    const show = () => {
      const s = steps[k], text = typeof s.text === 'function' ? s.text() : s.text, last = k === steps.length - 1;
      card.innerHTML = `<h3>${s.title}</h3><p>${text}</p>`
        + (s.task ? `<div class="tc-task"><i></i><span>${s.task}</span></div>` : '')
        + `<div class="tc-row">${last ? '<span></span>' : '<button class="tc-skip">Skip tour</button>'}<div class="tc-dots">${steps.map((_, i) => `<b class="${i === k ? 'on' : ''}"></b>`).join('')}</div><button class="tc-next">${last ? 'Done' : 'Next'}</button></div>`;
      card.querySelector('.tc-skip')?.addEventListener('click', stop);
      card.querySelector('.tc-next').addEventListener('click', () => go(k + 1));
      window.PerceptaStagger?.([...card.children]);
      // the parts in a scrolling panel come into view, all of them together (centred on them as a group)
      const T = targets(), sc = (() => { for (let el = T[0]?.parentElement; el && el !== document.body; el = el.parentElement) { const o = getComputedStyle(el).overflowY; if ((o === 'auto' || o === 'scroll') && el.scrollHeight > el.clientHeight) return el; } return null; })();
      if (sc) {
        const R = sc.getBoundingClientRect(), inS = T.filter(el => sc.contains(el)).map(el => el.getBoundingClientRect());
        const y0 = Math.min(...inS.map(r => r.top)), y1 = Math.max(...inS.map(r => r.bottom));
        if (y0 < R.top + 8 || y1 > R.bottom - 8) sc.scrollTo({ top: sc.scrollTop + (y0 + y1) / 2 - (R.top + R.bottom) / 2, behavior: 'smooth' });
      }
    };
    const go = i => {
      if (i >= steps.length) return stop();
      k = i; okAt = 0; snap = null; show();
      try { snap = steps[k].start ? steps[k].start() : {}; } catch (e) { snap = {}; }
    };
    const stop = () => {
      if (!veil) return;
      try { localStorage.setItem(KEY, 'done'); } catch (e) {}
      cancelAnimationFrame(raf);
      const v = veil, c = card; veil = card = null; v.classList.remove('on'); c.style.transition = 'opacity .3s'; c.style.opacity = 0;
      if (twin) { const t = twin; twin = null; t.style.opacity = 0; setTimeout(() => t.remove(), 600); }
      setTimeout(() => { v.remove(); c.remove(); }, 500);
    };
    const start = () => {
      if (veil) return;
      veil = document.createElementNS(NS, 'svg'); veil.setAttribute('class', 'tour-veil'); veil.setAttribute('aria-hidden', 'true');
      veil.innerHTML = `<defs><mask id="tv-mask-${id}" maskUnits="userSpaceOnUse"><rect x="0" y="0" width="100%" height="100%" fill="white"/></mask></defs><rect class="tv-dim" width="100%" height="100%" mask="url(#tv-mask-${id})"/><g class="tv-rings"></g>`;
      card = document.createElement('div'); card.className = 'tour-card'; card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', 'Tour');
      document.body.append(veil, card); cur = [];
      veil.getBoundingClientRect(); veil.classList.add('on'); twin = twinMake();
      go(0); cancelAnimationFrame(raf); tick();
    };
    addEventListener('keydown', e => { if (veil && e.key === 'Escape') { e.preventDefault(); stop(); } });
    const seen = () => { try { return localStorage.getItem(KEY) === 'done'; } catch (e) { return true; } };
    return { start, stop, seen, get on() { return !!veil; } };
  };
  (() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !document.documentElement.animate) return;
    const ORDER = [
      'nav.toolbar .tb-brand, nav.toolbar .tb-tabs > a',
      '.ptools > button',
      '#frame',
      '.dialkit-panel-header, .dialkit-folder .dialkit-folder-header, .dialkit-folder-inner > :not(.dialkit-folder), aside .controls > section:not(.pdk-m), aside footer:not(.pdk-m)',
      '.tt > *, .pth > *',
    ];
    const hold = document.createElement('style');
    hold.textContent = `html.p-enter :is(${ORDER.join(', ')}) { opacity: 0; }`;
    document.head.appendChild(hold);
    const html = document.documentElement; html.classList.add('p-enter');
    const t0 = performance.now();
    const ready = () => !document.querySelector('aside') || document.querySelector('.dialkit-folder-inner') || performance.now() - t0 > 3000;
    const go = () => {
      if (!ready()) return requestAnimationFrame(go);
      const seen = new Set(), els = [];
      for (const sel of ORDER) for (const el of document.querySelectorAll(sel)) {
        if (seen.has(el)) continue; seen.add(el);
        const r = el.getBoundingClientRect();
        if (r.width && r.height && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth) els.push(el);
      }
      window.PerceptaStagger(els);
      html.classList.remove('p-enter');
    };
    addEventListener('load', () => requestAnimationFrame(go));
  })();

  // Every image a tool downloads (PNG, JPG, SVG) is cropped to its pixels: whatever around them holds nothing is
  // cut away. Without a background that is what is transparent; with one, what is the background's colour (the
  // colour of all four corners). Tools hand their file to a link and click it; the click is caught here, the file
  // cropped and handed on. MP4s are cropped where they are made (Pixel Model).
  const clickLink = HTMLAnchorElement.prototype.click;
  // The box of what differs from the background, or null when there is nothing to cut.
  function pixelBox(d, W, H, tol) {
    const at = (x, y) => (y * W + x) * 4, cs = [at(0, 0), at(W - 1, 0), at(0, H - 1), at(W - 1, H - 1)];
    const clear = cs.some(i => d[i + 3] < 255), ref = cs[0];
    if (!clear && cs.some(i => Math.abs(d[i] - d[ref]) > tol || Math.abs(d[i + 1] - d[ref + 1]) > tol || Math.abs(d[i + 2] - d[ref + 2]) > tol)) return null;
    const r = d[ref], g = d[ref + 1], b = d[ref + 2];
    const ink = clear ? i => d[i + 3] > 0 : i => Math.abs(d[i] - r) > tol || Math.abs(d[i + 1] - g) > tol || Math.abs(d[i + 2] - b) > tol;
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let y = 0; y < H; y++) for (let x = 0, i = y * W * 4; x < W; x++, i += 4) if (ink(i)) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; }
    if (x1 < 0 || (x0 === 0 && y0 === 0 && x1 === W - 1 && y1 === H - 1)) return null;
    return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  }
  async function cropped(blob, name) {
    const svg = /\.svg$/i.test(name), jpg = /\.jpe?g$/i.test(name), text = svg ? await blob.text() : '';
    const url = URL.createObjectURL(svg ? new Blob([text], { type: 'image/svg+xml' }) : blob), img = new Image();
    img.src = url;
    try { await img.decode(); } finally { URL.revokeObjectURL(url); }
    const W = img.naturalWidth, H = img.naturalHeight;
    if (!W || !H) return null;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const ctx = c.getContext('2d', { willReadFrequently: true }); ctx.drawImage(img, 0, 0);
    const b = pixelBox(ctx.getImageData(0, 0, W, H).data, W, H, jpg ? 10 : 0);
    if (!b) return null;
    if (svg) {
      // Same drawing, a smaller window on it: width, height and viewBox cut to the box.
      const tag = text.match(/<svg\b[^>]*>/)[0], num = k => parseFloat((tag.match(new RegExp(`\\s${k}="([^"]*)"`)) || [])[1]);
      const vb = ((tag.match(/\sviewBox="([^"]*)"/) || [])[1] || `0 0 ${W} ${H}`).trim().split(/[\s,]+/).map(Number);
      const sx = vb[2] / (num('width') || W), sy = vb[3] / (num('height') || H), r = v => Math.round(v * 100) / 100;
      let t = tag.replace(/\s(width|height|viewBox)="[^"]*"/g, '');
      t = t.replace(/^<svg/, `<svg width="${b.w}" height="${b.h}" viewBox="${r(vb[0] + b.x * sx)} ${r(vb[1] + b.y * sy)} ${r(b.w * sx)} ${r(b.h * sy)}"`);
      return new Blob([text.replace(tag, t)], { type: 'image/svg+xml' });
    }
    const o = document.createElement('canvas'); o.width = b.w; o.height = b.h;
    o.getContext('2d').drawImage(c, -b.x, -b.y);
    return new Promise(res => o.toBlob(res, jpg ? 'image/jpeg' : 'image/png', .92));
  }
  HTMLAnchorElement.prototype.click = function () {
    const name = this.download;
    if (!name || this.dataset.cropped || !/^blob:/.test(this.href) || !/\.(png|jpe?g|svg)$/i.test(name)) return clickLink.call(this);
    const file = fetch(this.href).then(r => r.blob());
    file.then(b => cropped(b, name).catch(() => null).then(c => c || b)).then(out => {
      const a = document.createElement('a'); a.href = URL.createObjectURL(out); a.download = name; a.dataset.cropped = '1';
      document.body.append(a); clickLink.call(a); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    }, () => clickLink.call(this));
  };
})();

