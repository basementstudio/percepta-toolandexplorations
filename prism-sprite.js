// The particle of Particles: what a pixel becomes as you zoom in (the radial screen, once "Option C"), drawn once per
// colour, size and step of its morph on a canvas and then stamped, scaled, wherever a pixel is big enough to show it.
// Also the loupe's glass (Pixel's and Halftone's Lupa) and the brand's shades. (The other particles that were tried,
// Orbs, Caracteres, Imágenes and Options A, B, D–L, were removed on 18/12: see the repository's history.)
(() => {
  // shades: the same criterion as the brand ramps (OKLCH, hue kept; darker towards L 0.30, lighter towards L 0.95)
  const s2l = c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4, l2s = c => c <= .0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - .055;
  function toOklch(hex) {
    const n = parseInt(hex.slice(1), 16), r = s2l((n >> 16 & 255) / 255), g = s2l((n >> 8 & 255) / 255), b = s2l((n & 255) / 255);
    let l = .4122214708 * r + .5363325363 * g + .0514459929 * b, m = .2119034982 * r + .6806995451 * g + .1073969566 * b, s = .0883024619 * r + .2817188376 * g + .6299787005 * b;
    l = Math.cbrt(l); m = Math.cbrt(m); s = Math.cbrt(s);
    const L = .2104542553 * l + .793617785 * m - .0040720468 * s, A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .808675766 * s;
    return [L, Math.hypot(A, B), Math.atan2(B, A)];
  }
  function rgbOf(L, C, H) {
    const A = C * Math.cos(H), B = C * Math.sin(H);
    const l = (L + .3963377774 * A + .2158037573 * B) ** 3, m = (L - .1055613458 * A - .0638541728 * B) ** 3, s = (L - .0894841775 * A - 1.291485548 * B) ** 3;
    return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s];
  }
  function fromOklch(L, C, H) {
    const ok = c => c.every(v => v >= -1e-4 && v <= 1 + 1e-4);
    if (!ok(rgbOf(L, C, H))) { let lo = 0, hi = C; for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2; if (ok(rgbOf(L, mid, H))) lo = mid; else hi = mid; } C = lo; }
    return '#' + rgbOf(L, C, H).map(v => Math.round(Math.max(0, Math.min(1, l2s(v))) * 255).toString(16).padStart(2, '0')).join('');
  }
  // step −3…+3 of a colour's ramp
  function shade(hex, step) {
    const [L, C, H] = toOklch(hex);
    if (!step) return hex;
    if (step < 0) { const i = -step; return fromOklch(L + (.30 - L) * i / 3, C * [1, .95, .88][i - 1], H); }
    return fromOklch(L + (.95 - L) * step / 3, C * [.7, .42, .18][step - 1], H);
  }
  const canvas = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const sstep = t => (t = Math.min(1, Math.max(0, t))) * t * (3 - 2 * t);
  const SIZE = 256, cache = new Map();
  const BUDGET = 12; // ms of new drawings a frame (see get)
  const LIVE_RES = [96, 128, 160, 192, 256, 320, 384, 448, 512, 640, 768];
  let rot = 45, rotSig = 45; // (the grid's turn, Giro de la grilla: fixed at 45° in the page, a rhombus)

  // ---------- the radial screen ----------
  // Up close, a grid of dots in a round patch, the biggest in the middle and smaller outwards; going away the dots go
  // one by one until one circle is left: none moves, each scales from 100 % to 0 on a smooth curve (smoothstep) in
  // its own turn, the outermost first and inwards round each ring (by distance, then by angle: a sweep), each turn a little after the one before and overlapping it; zooming in, the
  // same backwards (each grows from 0 to 100 %). Meanwhile the middle one scales up, slowly at first, to the whole
  // disc. The grid is 13 dots a side over a patch a quarter wider than the disc, turned by Giro de la grilla.
  const RADIAL_N = 6, RADIAL_R = 170, RADIAL_END = .85, RADIAL_W = .08;
  let radialBase = null;
  function radialDots() {
    if (radialBase) return radialBase;
    const c = 2 * RADIAL_R / (2 * RADIAL_N + 1), L = [];
    for (let j = -RADIAL_N; j <= RADIAL_N; j++) for (let i = -RADIAL_N; i <= RADIAL_N; i++) {
      if (!i && !j) continue;
      const x = i * c, y = j * c, rho = Math.hypot(x, y) / RADIAL_R; if (rho >= 1) continue;
      L.push({ x, y, d: c * .95 * Math.pow(1 - rho, .9), k: Math.round(rho * 1e4) - Math.atan2(y, x) / 10 });
    }
    L.sort((a, b) => b.k - a.k); // (the turn: outermost first; round a ring by angle)
    L.forEach((p, n) => { p.s = n / L.length * (RADIAL_END - RADIAL_W); });
    return radialBase = { L, m0: c * .95 };
  }
  function radialHT(u) {
    const { L, m0 } = radialDots(), a = (rot || 0) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), dots = [];
    for (const p of L) {
      const e = sstep((u - p.s) / RADIAL_W); if (e >= 1) continue;
      dots.push([p.x * ca - p.y * sa, p.x * sa + p.y * ca, p.d * (1 - e)]);
    }
    dots.push([0, 0, m0 + (272 - m0) * u * u * u]);
    return { dots };
  }
  // the drawing of a particle at u (0 the open screen … 1 the flat disc), S px square, on target if it is that size.
  // Every dot, the middle one too, is stamped: a flat disc of the colour, drawn once per radius (in quarters of a
  // pixel). The patch reaches past the disc: OPT_PAD of room round it.
  const OPT_PAD = 1.3, RADIAL_END_PX = 136;
  const balls = new Map();
  function ballSprite(m, r) {
    r = Math.max(.25, Math.round(r * 4) / 4);
    const k = m + '|' + r; let b = balls.get(k); if (b) return b;
    if (balls.size > 900) balls.clear();
    const pad = 2, n = Math.ceil(2 * r) + 2 * pad, c = canvas(n), x = c.getContext('2d'), o = n / 2;
    x.fillStyle = m; x.beginPath(); x.arc(o, o, r, 0, Math.PI * 2); x.fill();
    balls.set(k, b = { c, o }); return b;
  }
  function build(m, S, g, target) {
    const out = target && target.width === S ? target : canvas(S), x = out.getContext('2d'), c = S / 2;
    const R = (S / 2 - 3 * S / SIZE) / OPT_PAD, k = R / RADIAL_END_PX, s = radialHT(Math.min(1, Math.max(0, g)));
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, S, S);
    for (const [dx, dy, d] of s.dots) { const r = d / 2 * k; if (r < .2) continue; const b = ballSprite(m, r); x.drawImage(b.c, c + dx * k - b.o, c + dy * k - b.o); }
    return out;
  }
  // Particles part way through their change, kept from frame to frame: each drawing (colour, size, step of 512) is
  // made once and serves every frame that asks for it again; turning with the zoom still draws nothing. A budget of
  // pixels: past it, the drawings used longest ago give way, their canvases kept for the next ones.
  const optKeep = new Map(), optFree = new Map(), OPT_KEEP_PX = 24e6; let optKeepPx = 0, pLive = new Map();
  const changing = g => g > 0 && g < 1;
  const liveOf = (main, px, g) => { const res = LIVE_RES.find(r => r >= px) || LIVE_RES[LIVE_RES.length - 1], m = main.toLowerCase(), gq = Math.round(g * 512) / 512; return { k: m + '|' + res + '|' + gq + '|' + rot, m, res, gq }; };
  // ---------- WebGL, for the loupe's glass ----------
  const VS = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }';
  let gl = null, glCv = null, glFailed = false;
  function glInit() {
    if (gl || glFailed) return !!gl;
    try {
      glCv = document.createElement('canvas'); glCv.width = glCv.height = 64;
      gl = glCv.getContext('webgl', { premultipliedAlpha: true, alpha: true, preserveDrawingBuffer: true, antialias: false });
      if (!gl) throw new Error('no webgl');
      const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      return true;
    } catch (e) { console.warn('Loupe: no WebGL, no glass', e); gl = null; glFailed = true; return false; }
  }
  // the canvas grows to S, is cleared, and the drawing goes in its bottom-left corner (S square)
  function begin(pr, L, S) {
    gl.useProgram(pr);
    if (glCv.width < S || glCv.height < S) { glCv.width = Math.max(glCv.width, S); glCv.height = Math.max(glCv.height, S); }
    gl.viewport(0, 0, S, S); gl.uniform2f(L.uOff, 0, 0); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  }
  // ---------- the loupe (Pixel's Lupa): a picture seen through Figma's Glass ----------
  // The loupe of "Exploration R5" (Figma 6235:9559): a circle of glass, its Glass effect at refraction 1, depth 18 (of
  // its 85 px radius), dispersion 1, light 10 % at 0°, no splay and no blur. The page draws what is under it,
  // magnified, onto a square canvas; this bends it as Figma's glass does (FS_LOUPE: not the Orbs' glass, whose bending
  // is another), and leaves it on the graphics card's canvas (bottom-left corner, S square) for the page to copy out.
  // Its bending, measured on Figma's own render (the loupe over a grey ramp and over a grid of lines, at 4×): the
  // middle shows what lies behind it unmoved, as far as its depth from the rim (18 of 85 px); across that band what it
  // shows is pulled in, D = depth · f(t) towards the middle (t 0 at the band's inner edge, 1 at the rim), most two
  // thirds of the way across (as much as the depth), then less again at the rim, which shows nearly what lies behind
  // it: what curls the grid's lines into loops there. Each colour a little more or less (±6 %): the dispersion.
  const FS_LOUPE = `precision highp float;
uniform sampler2D uTex; uniform vec2 uRes; uniform float uDepth, uDisp;
float f(float t) { return t < .65 ? 1.03 * (t / .65) * (t / .65) : mix(1.03, .22, smoothstep(.65, .89, t)); }
vec4 pic(vec2 s) { return texture2D(uTex, vec2(s.x, -s.y) * .5 + .5); }
void main() {
  vec2 uv = (gl_FragCoord.xy / uRes) * 2. - 1.; uv.y = -uv.y;
  float r = length(uv), aa = 2. / uRes.x, inside = 1. - smoothstep(1. - aa, 1. + aa, r);
  if (inside <= 0.) { gl_FragColor = vec4(0.); return; }
  vec2 dir = uv / max(r, 1e-5);
  float D = uDepth * f(clamp((r - (1. - uDepth)) / uDepth, 0., 1.)), e = .06 * uDisp;
  vec4 R = pic(uv - dir * D * (1. + e)), G = pic(uv - dir * D), B = pic(uv - dir * D * (1. - e));
  float a = (R.a + G.a + B.a) / 3.;
  vec3 col = vec3(R.a > 0. ? R.r / R.a : 0., G.a > 0. ? G.g / G.a : 0., B.a > 0. ? B.b / B.a : 0.) * a;
  col += vec3(.01) * (1. - a); a += .01 * (1. - a); // (the glass body: Figma's fill, 1 % white)
  gl_FragColor = vec4(col, a) * inside;
}`;
  const LOUPE = { depth: 18 / 85, dispersion: 1 };
  let lensT = null, progL = null, locL = null;
  function lensDraw(src, S) {
    if (!glInit()) return null;
    if (!progL) {
      try {
        const sh = (type, txt) => { const o = gl.createShader(type); gl.shaderSource(o, txt); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
        progL = gl.createProgram(); gl.attachShader(progL, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(progL, sh(gl.FRAGMENT_SHADER, FS_LOUPE)); gl.bindAttribLocation(progL, 0, 'p'); gl.linkProgram(progL);
        if (!gl.getProgramParameter(progL, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(progL));
        locL = {}; for (const n of ['uTex', 'uRes', 'uDepth', 'uDisp', 'uOff']) locL[n] = gl.getUniformLocation(progL, n);
      } catch (e) { console.warn('Loupe: no glass', e); progL = null; return null; }
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (!lensT) {
      lensT = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, lensT);
      for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    }
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, lensT);
    // (as photoTex: bottom row first, colours premultiplied)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    begin(progL, locL, S);
    gl.uniform1i(locL.uTex, 0); gl.uniform2f(locL.uRes, S, S); gl.uniform1f(locL.uDepth, LOUPE.depth); gl.uniform1f(locL.uDisp, LOUPE.dispersion);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return glCv;
  }
  window.PrismSprite = {
    // the brand's shades (step −3…+3 of a colour's ramp)
    shade,
    // Halftone's Lupa: Particles' particle for a dot of radius r, u its morph (0: open, its 13 × 13 dots; 1: the one
    // flat disc), the grid turned rot degrees; [x, y, diameter] from its middle. Its patch reaches 1.25 r.
    radial(r, u, turn = 45) {
      const o = rot; rot = turn; const k = r / RADIAL_END_PX;
      try { return radialHT(Math.max(0, Math.min(1, u))).dots.map(([x, y, d]) => [x * k, y * k, d * k]); } finally { rot = o; }
    },
    lens: lensDraw,
    // The loupe's inner shadow (Figma: white at 25 %, X 0, Y 1, blur 2.8, spread 1), only over a dark background: a
    // faint light rim inside the glass's edge. Drawn on ctx over a loupe S device px across centred at (X, Y), in
    // Figma's units scaled to it (S / 170). Made as the shadow of a frame round the circle (its hole shrunk by the
    // spread), thrown in by the offset and clipped to the circle.
    // The Lupa's drop shadow (10 px at 10 % black in Figma's units, S / 170) for a loupe S device px across centred at
    // (X, Y), on a ctx with no transform. Thrown by a disc drawn far off with the offset bringing the shadow back:
    // the shadow of the glass itself, drawn from the WebGL canvas, came out of exports all but empty.
    loupeShadow(ctx, X, Y, S) {
      const far = 4 * S + 1e3;
      ctx.save(); ctx.shadowColor = 'rgba(0, 0, 0, .1)'; ctx.shadowBlur = 10 * S / 170; ctx.shadowOffsetX = far;
      ctx.beginPath(); ctx.arc(X - far, Y, Math.max(0, S / 2 - .5), 0, Math.PI * 2); ctx.fillStyle = '#000'; ctx.fill(); ctx.restore();
    },
    loupeInner(ctx, X, Y, S, bg) {
      const m = /^#?([0-9a-f]{6})$/i.exec(bg) || null, c = m ? [0, 2, 4].map(i => parseInt(m[1].substr(i, 2), 16)) : (String(bg).match(/[\d.]+/g) || [255, 255, 255]).map(Number);
      if (.2126 * c[0] + .7152 * c[1] + .0722 * c[2] > 128) return; // (light mode: none)
      const k = S / 170, r = S / 2, far = 4 * S;
      ctx.save(); ctx.beginPath(); ctx.arc(X, Y, r, 0, Math.PI * 2); ctx.clip();
      ctx.shadowColor = 'rgba(255, 255, 255, .25)'; ctx.shadowBlur = 2.8 * k; ctx.shadowOffsetX = far; ctx.shadowOffsetY = 1 * k;
      ctx.beginPath(); ctx.rect(X - far - 2 * S, Y - 2 * S, 4 * S, 4 * S); ctx.arc(X - far, Y, Math.max(0, r - k), 0, Math.PI * 2, true);
      ctx.fillStyle = '#000'; ctx.fill('evenodd'); ctx.restore();
    },
    // the grid's turn (degrees): a change draws every particle again
    setRot(v) { rot = v; if (v !== rotSig) { rotSig = v; cache.clear(); optKeep.clear(); optKeepPx = 0; } },
    // a frame starts (the page calls it before drawing the particles): pending tells, after, whether some drawings were
    // left for the next frame
    frame() { this._t0 = performance.now(); this.pending = false; }, frameEnd() { this._t0 = 0; }, _t0: 0, pending: false,
    // how much bigger than the pixel a particle's drawing is (the patch reaches past the disc)
    extent() { return OPT_PAD / (1 - 6 / SIZE); },
    // a particle standing still (the flat dot, g 1, or fully open, g 0): drawn once and kept. px: how big it is drawn
    // (device pixels), so a big one is drawn finely enough (256, 512 or 1024 across); the morph in 24 steps
    get(main, px = 0, g = 0) {
      const m = main.toLowerCase(), gq = Math.round(g * 24) / 24, res = px > 600 ? 1024 : px > 300 ? 512 : SIZE, kb = m + '|' + res + '|', k = kb + gq;
      let s = cache.get(k);
      if (!s) {
        // (a frame makes new drawings for BUDGET ms at most; past it, the nearest step already drawn stands in, and
        // the page draws again to go on: zooming through the change keeps its pace instead of stopping for them all)
        if (this._t0 && performance.now() - this._t0 > BUDGET) {
          for (let d = 1; d <= 24 && !s; d++) for (const sg of [-1, 1]) { const q2 = Math.round((gq + sg * d / 24) * 24) / 24; if (q2 < 0 || q2 > 1) continue; const f = cache.get(kb + q2); if (f) { s = f; break; } }
          if (s) { this.pending = true; return s; }
        }
        if (cache.size > 200) cache.clear(); s = build(m, res, gq); cache.set(k, s);
      }
      return s;
    },
    // what to draw for a particle now: a canvas
    sprite(main, px = 0, g = 0) {
      if (changing(g)) { const q = liveOf(main, px, g); let s = pLive.get(q.k); if (!s) { s = build(q.m, q.res, q.gq); pLive.set(q.k, s); } return s; }
      return this.get(main, px, g);
    },
    // before drawing a frame: the drawings of the particles part way through their change ([main, px, g] each)
    prepare(reqs) {
      pLive = new Map();
      const want = new Map();
      for (const [main, px, g] of reqs) { if (!changing(g)) continue; const q = liveOf(main, px, g); if (!want.has(q.k)) want.set(q.k, q); }
      for (const [k, q] of want) {
        let c = optKeep.get(k);
        if (c) { optKeep.delete(k); optKeep.set(k, c); } // (most recently used last: the oldest go first)
        else { c = optFree.get(q.res)?.pop() || canvas(q.res); build(q.m, q.res, q.gq, c); optKeep.set(k, c); optKeepPx += q.res * q.res; }
        pLive.set(k, c);
      }
      for (const [k, c] of optKeep) {
        if (optKeepPx <= OPT_KEEP_PX) break;
        if (want.has(k)) continue;
        optKeep.delete(k); optKeepPx -= c.width * c.height;
        const l = optFree.get(c.width) || optFree.set(c.width, []).get(c.width); if (l.length < 64) l.push(c);
      }
    },
  };
})();
