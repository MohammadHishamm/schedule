/* Engagement invitation: Jana & Mohamed.
   Envelope (tap, or pull the seal) -> card -> handwritten names -> living swans -> moonlit lake.
   No dependencies. Add ?to=Sara to the link to address the letter to a guest. */
(() => {
  'use strict';

  const EVENT = new Date('2026-12-25T18:00:00+02:00');
  const ART = '/invitation/';
  const $ = (id) => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, calm ? Math.min(ms, 60) : ms));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const pause = () => new Promise((r) => (window.requestIdleCallback ? requestIdleCallback(r, { timeout: 400 }) : setTimeout(r, 60)));
  const image = (name) => new Promise((ok, no) => {
    const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = ART + name;
  });
  const animate = (el, frames, opts) => {
    const a = el.animate(frames, { fill: 'both', ...opts, duration: calm ? 1 : opts.duration, delay: calm ? 0 : opts.delay || 0 });
    return a.finished.catch(() => {});
  };

  const stage = $('stage'), card = $('card'), tilt = $('tilt'), seal = $('seal');
  const back = $('env-back'), front = $('env-front'), lid = $('env-lid');

  const guest = (new URLSearchParams(location.search).get('to') || '').trim().slice(0, 40);
  if (guest) $('caption-top').textContent = `A letter for ${guest}`;

  /* ------------------------------------------------------------------ light */
  // Pointer (or phone tilt) moves the light across the carved frame and leans the card.
  const light = { x: .5, y: .3, tx: .5, ty: .3, idle: true };
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    light.idle = false; light.tx = e.clientX / innerWidth; light.ty = e.clientY / innerHeight;
  }, { passive: true });
  addEventListener('deviceorientation', (e) => {
    if (e.gamma == null || e.beta == null) return;
    light.idle = false; light.tx = clamp(.5 + e.gamma / 50); light.ty = clamp(.5 + (e.beta - 45) / 60);
  });

  /* ------------------------------------------------------------------ air: feathers and gold dust */
  const air = (() => {
    const cv = $('air'), g = cv.getContext('2d');
    let W = 0, H = 0, D = 1, feathers = [], dust = [], sprites = [], running = false, last = 0;
    const R = (a, b) => a + Math.random() * (b - a);
    const size = () => {
      D = Math.min(devicePixelRatio || 1, matchMedia('(pointer: coarse)').matches ? 1.5 : 2); W = innerWidth; H = innerHeight;
      cv.width = W * D; cv.height = H * D;
    };
    const mote = document.createElement('canvas'); mote.width = mote.height = 32;
    { const m = mote.getContext('2d'), q = m.createRadialGradient(16, 16, 0, 16, 16, 16);
      q.addColorStop(0, 'rgba(255,240,205,1)'); q.addColorStop(.25, 'rgba(240,200,130,.75)'); q.addColorStop(1, 'rgba(227,170,90,0)');
      m.fillStyle = q; m.fillRect(0, 0, 32, 32); }

    const feather = (o = {}) => {
      const s = R(.3, 1) ** 1.5;
      return { x: R(0, W), y: R(-H * .3, -40), vx: 0, vy: 0, s: 20 + s * 44, fall: 16 + s * 26, p: R(0, 6.3), w: R(.5, .95), sway: R(22, 52),
        a: R(0, 6.3), f: R(0, 6.3), fs: R(.3, .9), k: Math.random() < .5 ? 0 : 1, o: .35 + s * .55, loop: true, life: 0, ...o };
    };
    const start = () => {
      image('feather-1.webp').then((i) => { sprites[0] = i; }); image('feather-2.webp').then((i) => { sprites[1] = i; });
      size(); addEventListener('resize', size);
      if (calm) return;
      const n = W < 600 ? 9 : 16;
      for (let i = 0; i < n; i++) feathers.push(feather({ y: R(-H * .2, H) }));
      for (let i = 0; i < n * 2; i++) dust.push({ x: R(0, W), y: R(0, H), vx: R(-4, 4), vy: R(-9, -2), r: R(1, 2.6), p: R(0, 6.3), loop: true, t: 0, life: 1 });
      running = true; requestAnimationFrame(tick);
    };
    const tick = (now) => {
      const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
      g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H);
      for (const d of dust) {
        d.t += dt; d.x += d.vx * dt; d.y += d.vy * dt;
        let o;
        if (d.loop) { o = .16 + .24 * Math.sin(now / 900 + d.p); if (d.y < -8) { d.y = H + 8; d.x = R(0, W); } }
        else { d.vy += 26 * dt; d.vx *= 1 - 1.4 * dt; o = (1 - d.t / d.life) * .95; }
        if (o <= 0) continue;
        g.globalAlpha = o; const q = d.r * 4; g.drawImage(mote, d.x - q / 2, d.y - q / 2, q, q);
      }
      dust = dust.filter((d) => d.loop || d.t < d.life);
      for (const f of feathers) {
        f.life += dt; f.p += dt * f.w; f.f += dt * f.fs;
        f.vx *= 1 - 1.1 * dt; f.vy *= 1 - 1.5 * dt;
        const sw = Math.cos(f.p);                       // pendulum drift, like a real falling feather
        f.x += (f.vx + sw * f.sway) * dt; f.y += (f.vy + f.fall * (1.15 - Math.abs(sw) * .6)) * dt;
        const im = sprites[f.k]; if (!im) continue;
        g.save(); g.translate(f.x, f.y); g.rotate(1.35 + Math.sin(f.p) * .75 + Math.sin(f.a) * .9);
        g.scale(.35 + .65 * Math.abs(Math.cos(f.f)), 1);
        g.globalAlpha = f.o * Math.min(1, f.life * 2.5);
        const h = f.s, w = h * 120 / 260; g.drawImage(im, -w / 2, -h / 2, w, h); g.restore();
        if (f.y > H + 60 && f.loop) Object.assign(f, feather());
      }
      feathers = feathers.filter((f) => f.loop || f.y < H + 60);
      g.globalAlpha = 1;
      requestAnimationFrame(tick);
    };
    const spark = (x, y, n = 1, v = 26, life = 1.1) => {
      if (!running || dust.length > 320) return;
      for (let i = 0; i < n; i++) { const a = R(0, 6.3), q = R(.2, 1) * v;
        dust.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - v * .3, r: R(.8, 2.4), p: 0, t: 0, life: R(.5, 1) * life }); }
    };
    const burst = (x, y, n) => {
      if (!running || feathers.length > 90) return;
      for (let i = 0; i < n; i++) { const a = R(-2.75, -.4), q = R(140, 520);
        feathers.push(feather({ x: x + R(-50, 50), y: y + R(-20, 20), vx: Math.cos(a) * q, vy: Math.sin(a) * q, loop: false, s: R(18, 46), o: R(.6, .95) })); }
      spark(x, y, 46, 210, 1.8);
    };
    return { start, spark, burst };
  })();

  /* ------------------------------------------------------------------ names: ink revealed in pen order */
  // names.webp stores ink coverage in B and, in R+G, the moment the pen reaches each pixel.
  const names = (() => {
    const cv = $('names'), g = cv.getContext('2d');
    let px, out, N = 0, idx, tm, ink;
    const load = async () => {
      const im = await image('names.webp'), w = cv.width, h = cv.height;
      const t = document.createElement('canvas'); t.width = w; t.height = h;
      const c = t.getContext('2d', { willReadFrequently: true }); c.drawImage(im, 0, 0);
      px = c.getImageData(0, 0, w, h).data; out = g.createImageData(w, h);
      const keys = new Float64Array(w * h); let n = 0;     // time and position packed in one number: sorts natively, fast
      for (let i = 0, o = 0; i < w * h; i++, o += 4) if (px[o + 2] > 6) keys[n++] = (px[o] << 8 | px[o + 1]) * 1048576 + i;
      const list = keys.subarray(0, n).sort();
      N = n; idx = new Uint32Array(n); tm = new Float32Array(n); ink = new Uint8Array(n);
      for (let k = 0; k < n; k++) { const i = list[k] % 1048576; idx[k] = i; tm[k] = Math.floor(list[k] / 1048576) / 65535; ink[k] = px[i * 4 + 2]; }
      px = null;
    };
    const WET = .085;
    const paint = (from, p) => {            // colour the window of still-wet ink, gold drying to brown
      const d = out.data; let k = from;
      for (let j = from; j < N && tm[j] <= p; j++) {
        const i = idx[j] * 4, dry = clamp((p - tm[j]) / WET), q = dry * dry;
        d[i] = 226 + (58 - 226) * q; d[i + 1] = 172 + (20 - 172) * q; d[i + 2] = 92 + (14 - 92) * q; d[i + 3] = ink[j];
        if (dry >= 1) k = j + 1;
      }
      g.putImageData(out, 0, 0); return k;
    };
    const write = (ms) => new Promise((done) => {
      if (!N) return done();
      if (calm) { paint(0, 2); return done(); }
      let t0 = 0, from = 0, box = null;
      const step = (now) => {
        if (!t0) { t0 = now; box = cv.getBoundingClientRect(); }
        const u = (now - t0) / ms, p = u * (1 + WET); from = paint(from, p);
        if (p < 1) {                         // gold dust falls from the nib
          let lo = from, hi = N - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (tm[m] < p) lo = m + 1; else hi = m; }
          const i = idx[lo]; air.spark(box.left + (i % cv.width) / cv.width * box.width, box.top + ((i / cv.width) | 0) / cv.height * box.height, 1, 22, .9);
        }
        if (u < 1) requestAnimationFrame(step); else { paint(0, 2); done(); }
      };
      requestAnimationFrame(step);
    });
    return { load, write };
  })();

  /* ------------------------------------------------------------------ WebGL helpers */
  const program = (gl, vs, fs) => {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const k = gl.getActiveUniform(p, i).name; u[k] = gl.getUniformLocation(p, k); }
    return { p, u, a: gl.getAttribLocation(p, 'p') };
  };
  const texture = (gl, im) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    return t;
  };
  const visible = (el) => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };

  /* ------------------------------------------------------------------ swans on the card */
  // Each swan is a soft mesh: the neck bends from its base, the chest breathes, the veil stirs.
  const swans = (() => {
    const cv = $('swans');
    const VS = `
      attribute vec2 p; varying vec2 v; uniform float T, neck, side, move, bob;
      void main(){
        v = p; vec2 q = p * vec2(1052., 572.);
        vec2 hip = side < 0. ? vec2(395., 385.) : vec2(560., 400.);
        float w = side < 0. ? smoothstep(385., 150., q.y) : smoothstep(400., 60., q.y) * (1. - smoothstep(690., 780., q.x));
        w = pow(w, 1.15);
        vec2 b = vec2(side < 0. ? 320. : 720., 500.);
        q = b + (q - b) * (1. + .0065 * sin(T * 1.5 + side));
        float a = neck * w, c = cos(a), s = sin(a); vec2 d = q - hip;
        q = hip + vec2(d.x * c - d.y * s, d.x * s + d.y * c);
        if (side < 0.) {
          float veil = smoothstep(330., 190., p.x * 1052.) * smoothstep(120., 260., p.y * 572.) * smoothstep(500., 420., p.y * 572.);
          q += veil * vec2(2.2 * sin(T * 1.7 + p.y * 9.), 2.6 * sin(T * 2.1 + p.x * 14.));
        }
        q.x += move; q.y += bob;
        vec2 f = vec2(.14306, .67190) + q / vec2(1412., 2167.);
        gl_Position = vec4((f.x + .45) / 1.9 * 2. - 1., 1. - f.y * 2., 0., 1.);
      }`;
    const FS = `
      precision mediump float; varying vec2 v; uniform sampler2D S; uniform float fade;
      void main(){ gl_FragColor = texture2D(S, v) * fade; }`;
    // Raking light over the carved frame: normals come from the artwork's own shading.
    const GV = `attribute vec2 p; varying vec2 v; void main(){ v = p; gl_Position = vec4((p.x + .45) / 1.9 * 2. - 1., 1. - p.y * 2., 0., 1.); }`;
    const GF = `
      precision highp float; varying vec2 v; uniform sampler2D S; uniform vec2 L; uniform float glow;
      float h(vec2 q){ vec4 c = texture2D(S, q); return dot(c.rgb, vec3(.333)); }
      void main(){
        vec2 e = vec2(1.6 / 1412., 1.6 / 2167.); float a = texture2D(S, v).a;
        vec2 g = vec2(h(v + vec2(e.x, 0.)) - h(v - vec2(e.x, 0.)), h(v + vec2(0., e.y)) - h(v - vec2(0., e.y)));
        vec3 n = normalize(vec3(-g * 7., 1.));
        vec3 l = normalize(vec3((L - v) * vec2(1., 1.53), .34));
        vec3 k = normalize(l + vec3(0., 0., 1.));
        float relief = smoothstep(.012, .09, length(g));
        float s = pow(max(dot(n, k), 0.), 26.) * relief;
        float near = exp(-2.6 * length((L - v) * vec2(1., 1.53)));
        float o = clamp(s * (.25 + near * 1.5) * glow, 0., .85) * step(.98, a);
        gl_FragColor = vec4(vec3(1., .93, .76) * o, o);
      }`;
    let gl, body, glint, grid, quad, count, tex = [], ready = false, live = false;
    const st = { enter: 0, kiss: 0, kissing: false, glow: 0 };
    const load = async () => {
      gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true });
      if (!gl) throw new Error('no webgl');
      const ims = await Promise.all(['swan-l.webp', 'swan-r.webp', 'card.webp'].map(image));
      await pause(); body = program(gl, VS, FS); await pause(); glint = program(gl, GV, GF);
      for (const i of ims) {                               // decoded off the main thread where the browser can
        await pause(); const bmp = window.createImageBitmap ? await createImageBitmap(i, { premultiplyAlpha: 'premultiply' }).catch(() => i) : i;
        await pause(); tex.push(texture(gl, bmp)); if (bmp.close) bmp.close();
      }
      const nx = 48, ny = 28, a = [];
      for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
        const l = x / nx, r = (x + 1) / nx, t = y / ny, b = (y + 1) / ny; a.push(l, t, r, t, l, b, l, b, r, t, r, b);
      }
      count = a.length / 2; grid = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, grid); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.STATIC_DRAW);
      quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]), gl.STATIC_DRAW);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      ready = true; size(); addEventListener('resize', size);
      for (const pr of [glint, body]) { gl.useProgram(pr.p); gl.drawArrays(gl.TRIANGLES, 0, 0); }
      cv.addEventListener('webglcontextlost', () => { ready = false; fallback(); });
    };
    const size = () => {
      const d = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(cv.clientWidth * d); cv.height = Math.round(cv.clientHeight * d);
    };
    const fallback = () => { document.querySelector('.swan-img').style.display = 'block'; cv.style.display = 'none'; };
    const draw = (now) => {
      if (!ready) return;
      requestAnimationFrame(draw);
      if (!visible(cv)) return;
      const T = calm ? 0 : now / 1000;
      if (light.idle) { light.tx = .5 + .55 * Math.sin(T * .55); light.ty = .42 + .5 * Math.cos(T * .37); }
      light.x += (light.tx - light.x) * .05; light.y += (light.ty - light.y) * .05;
      if (live && !calm && !light.idle) tilt.style.transform = `perspective(1200px) rotateY(${((light.x - .5) * 7).toFixed(2)}deg) rotateX(${((.5 - light.y) * 5).toFixed(2)}deg)`;
      gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(glint.p); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(glint.a); gl.vertexAttribPointer(glint.a, 2, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, tex[2]); gl.uniform2f(glint.u.L, light.x, light.y); gl.uniform1f(glint.u.glow, st.glow); gl.drawArrays(gl.TRIANGLES, 0, 6);
      if (st.enter <= 0) return;
      gl.useProgram(body.p); gl.bindBuffer(gl.ARRAY_BUFFER, grid); gl.enableVertexAttribArray(body.a); gl.vertexAttribPointer(body.a, 2, gl.FLOAT, false, 0, 0);
      const away = 1 - st.enter;                        // 1 = off the card, 0 = together
      const row = Math.sin(st.enter * 15) * away;       // neck pumps gently as each one swims
      const k = st.kiss;
      for (const side of [1, -1]) {
        gl.bindTexture(gl.TEXTURE_2D, tex[side < 0 ? 0 : 1]);
        gl.uniform1f(body.u.T, T); gl.uniform1f(body.u.side, side); gl.uniform1f(body.u.move, side * away * 640);
        gl.uniform1f(body.u.bob, Math.sin(st.enter * 11 + side) * 5 * away);
        gl.uniform1f(body.u.fade, smooth(0, .22, st.enter));
        const idle = Math.sin(T * .8 + (side < 0 ? 0 : 1.1)) * .011;
        gl.uniform1f(body.u.neck, side < 0 ? idle + row * .07 + k * .055 : -idle - row * .06 - k * .185);
        gl.drawArrays(gl.TRIANGLES, 0, count);
      }
    };
    const tween = (key, to, ms, ease) => new Promise((done) => {
      const from = st[key]; let t0 = 0; if (calm) ms = 1;
      const f = (n) => { t0 = t0 || n; const t = clamp((n - t0) / ms); st[key] = from + (to - from) * ease(t); if (t < 1) requestAnimationFrame(f); else done(); };
      requestAnimationFrame(f);
    });
    const io = (t) => t * t * (3 - 2 * t), outC = (t) => 1 - (1 - t) ** 3.2;
    const kiss = async () => {
      if (st.kissing || st.enter < 1) return; st.kissing = true;
      await tween('kiss', 1, 1300, io);
      const r = cv.getBoundingClientRect(), x = r.left + r.width * (.45 + .478) / 1.9, y = r.top + r.height * .735;
      air.burst(x, y, 22);
      await wait(900); await tween('kiss', 0, 1700, io); st.kissing = false;
    };
    return {
      load, fallback, kiss,
      glow: () => { requestAnimationFrame(draw); return tween('glow', 1, 1800, io); },
      enter: () => tween('enter', 1, 4200, outC), settle: () => { live = true; },
    };
  })();

  /* ------------------------------------------------------------------ lake: the pair and their reflection */
  const lake = (() => {
    const cv = $('lake');
    const FS = `
      precision highp float; uniform vec2 R; uniform float T, SW; uniform sampler2D P;
      float hash(vec2 p){ return fract(sin(dot(mod(p, 289.), vec2(41.3, 289.1))) * 4375.85); }
      float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
      const float WL = .50;
      vec4 pair(vec2 q, float sh){
        vec2 u = vec2((q.x - .5) / SW + .5, .905 - (q.y - WL) / sh);
        if (u.x < 0. || u.x > 1. || u.y < 0. || u.y > 1.) return vec4(0.);
        return texture2D(P, u);
      }
      void main(){
        vec2 f = gl_FragCoord.xy / R; float asp = R.x / R.y, sh = SW * asp * 572. / 1052.;
        float bob = .0035 * sin(T * .9), dx = (f.x - .5) * asp;
        vec3 gold = vec3(.93, .66, .38);
        vec2 gc = vec2(dx, f.y - WL - sh * .38);
        float halo = exp(-dot(gc, gc) * 7.) * .42 + exp(-dot(gc, gc) * 1.8) * .10;
        vec4 o;
        float edge = WL + .0011 * sin(f.x * asp * 46. + T * 1.4) + .0007 * sin(f.x * asp * 91. - T * 1.9);
        // air
        vec4 s = pair(f - vec2(0., bob), sh);
        float low = smoothstep(.0, .5, (f.y - WL) / sh);
        s.rgb *= mix(vec3(.62, .44, .32), vec3(1., .93, .84), low);
        float g = halo * smoothstep(1., .72, f.y);
        vec4 up = vec4(gold * g * .52, g * .52); up = s + up * (1. - s.a);
        // water
        float d = max(WL - f.y, 0.), z = 1. / (d + .045);
        float n1 = noise(vec2(dx * 7. + T * .10, z * 3.1 + T * .85)), n2 = noise(vec2(dx * 19. - T * .22, z * 6.3 + T * 1.3));
        float rip = (n1 - .5) * .7 + (n2 - .5) * .35;
        vec2 q = vec2(f.x + rip * (.012 + d * .34) / asp, WL + d * 1.02 + rip * d * .16);
        vec4 r = pair(q - vec2(0., bob), sh);
        vec3 w = mix(vec3(.200, .064, .038), vec3(.075, .023, .016), smoothstep(0., .42, d));
        vec2 rc = vec2((q.x - .5) * asp, d - sh * .38);
        w += gold * (exp(-dot(rc, rc) * 6.) * .26);
        w += gold * pow(clamp(n2 * n1 * 1.65, 0., 1.), 5.) * .85 * exp(-dx * dx * 3.2 - d * 4.2) * smoothstep(.0, .06, d);
        float sharp = exp(-d * 2.6);
        w = mix(w, r.rgb / max(r.a, .001) * vec3(.66, .46, .34), r.a * .62 * sharp);
        // the line where feathers meet water
        float span = smoothstep(SW * .44, SW * .34, abs(f.x - .5));
        w += gold * .30 * span * exp(-d * 130.) ;
        vec4 dn = vec4(w, 1.);
        float shore = smoothstep(.0, .22, .5 - abs(f.x - .5) + .1);
        dn *= mix(.0, 1., shore);
        o = mix(dn, up, smoothstep(edge - .0015, edge + .0015, f.y));
        o *= smoothstep(0., .02, 1. - f.y);
        gl_FragColor = o;
      }`;
    let gl, pr, buf, on = false, ok = false;
    const size = () => { const d = Math.min(devicePixelRatio || 1, 1.75); cv.width = Math.round(cv.clientWidth * d); cv.height = Math.round(cv.clientHeight * d); };
    const start = async () => {
      if (ok) return; ok = true;
      gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) return;
      const im = await image('swans-pair.webp');
      pr = program(gl, 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }', FS); texture(gl, im);
      buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      size(); addEventListener('resize', size);
      new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) requestAnimationFrame(draw); }, { rootMargin: '80px' }).observe(cv);
    };
    const draw = (now) => {
      if (!on || gl.isContextLost()) return;
      const w = cv.width, h = cv.height;
      gl.viewport(0, 0, w, h); gl.useProgram(pr.p); gl.enableVertexAttribArray(pr.a); gl.vertexAttribPointer(pr.a, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(pr.u.R, w, h); gl.uniform1f(pr.u.T, calm ? 4 : (now / 1000) % 3600);
      gl.uniform1f(pr.u.SW, Math.min(.98, h * .78 / w));
      gl.drawArrays(gl.TRIANGLES, 0, 3); if (!calm) requestAnimationFrame(draw);
    };
    return { start };
  })();

  /* ------------------------------------------------------------------ sound */
  // Music is a plain <audio> element, which iPhones keep playing with the silent switch on.
  // Paper and wax sounds are synthesised; if those are blocked, nothing else depends on them.
  const sound = (() => {
    const btn = $('sound'), music = $('music'), hint = $('volume'); let ac, on = false, hintTimer = 0;
    const remind = (ms) => { hint.classList.add('on'); clearTimeout(hintTimer); if (ms) hintTimer = setTimeout(() => hint.classList.remove('on'), ms); };
    const show = () => { btn.hidden = false; btn.setAttribute('aria-pressed', String(on)); };
    const play = () => {
      if (on) return; on = true;
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* unsupported */ }
      const X = window.AudioContext || window.webkitAudioContext;
      try { ac = ac || new X(); ac.resume(); } catch (e) { ac = null; }
      music.play().catch(() => { on = false; show(); });
      hint.classList.add('beside'); remind(8000); show();
    };
    const stop = () => { on = false; music.pause(); hint.classList.remove('on'); show(); };
    btn.addEventListener('click', () => (on ? stop() : play()));
    document.addEventListener('visibilitychange', () => { if (on) { if (document.hidden) music.pause(); else music.play().catch(() => {}); } });
    const noise = (len, freq, v, type, attack = .3) => {
      if (!on || !ac || ac.state !== 'running') return;
      const n = ac.sampleRate * len | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); let g0 = 1;
      for (let i = 0; i < n; i++) {
        const t = i / n; if (i % 420 === 0) g0 = .45 + Math.random() * .55;          // uneven, like fibres rubbing
        d[i] = (Math.random() * 2 - 1) * Math.min(1, t / attack) * (1 - t) ** 1.4 * g0;
      }
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = b; f.type = type; f.frequency.value = freq; f.Q.value = .7; g.gain.value = v;
      s.connect(f); f.connect(g); g.connect(ac.destination); s.start();
    };
    return {
      play, remind,
      release: () => { noise(.16, 620, .5, 'bandpass', .04); noise(.3, 3200, .10, 'highpass', .1); },
      paper: (len = .8) => noise(len, 3400, .10, 'highpass'),
    };
  })();

  /* ------------------------------------------------------------------ countdown */
  const count = (() => {
    const big = $('big'), unit = $('unit'), rest = $('rest');
    const s = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
    const set = (el, t) => { if (el.textContent !== t) el.textContent = t; };
    const tick = () => {
      const ms = EVENT - Date.now();
      if (ms <= 0) {
        big.classList.add('words'); const same = new Date().toDateString() === EVENT.toDateString();
        set(big, same ? 'Tonight, we celebrate' : 'Thank you for celebrating with us'); set(unit, ''); set(rest, ''); return;
      }
      const t = Math.floor(ms / 1000), d = Math.floor(t / 86400), h = Math.floor(t / 3600) % 24, m = Math.floor(t / 60) % 60, q = t % 60;
      if (d) { set(big, String(d)); set(unit, d === 1 ? 'day until we celebrate' : 'days until we celebrate'); set(rest, `and ${s(h, 'hour')}, ${s(m, 'minute')}, ${s(q, 'second')}`); }
      else if (h) { set(big, String(h)); set(unit, h === 1 ? 'hour until we celebrate' : 'hours until we celebrate'); set(rest, `${s(m, 'minute')}, ${s(q, 'second')}`); }
      else { set(big, String(m || q)); set(unit, `${m ? (m === 1 ? 'minute' : 'minutes') : (q === 1 ? 'second' : 'seconds')} until we celebrate`); set(rest, m ? s(q, 'second') : ''); }
    };
    return { start: () => { tick(); setInterval(tick, 1000); } };
  })();

  /* ------------------------------------------------------------------ the opening */
  const show = (sel, delay = 0) => animate(document.querySelector(sel),
    [{ opacity: 0, transform: 'translateY(10px)', filter: 'blur(5px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }],
    { duration: 1400, delay, easing: 'cubic-bezier(.2,.7,.2,1)' });

  let opened = false, ready = false, queued = false, tucked = '', rest = 0, k = 1, EH = 0;
  // The flap and its wax, drawn on one small canvas. The paper is a chain of narrow strips hinged
  // edge to edge; each is projected in perspective. Nothing is redrawn while it lies still.
  // Progress p runs from 0 (sealed) to 1 (lying open); the tip leads and the fold follows.
  const flap = (() => {
    const N = 32, BENDS = 18, cv = $('flap'), g = cv.getContext('2d'), shadow = $('lid-shadow');
    let p = 0, D = 1, W = 0, H = 0, src = null, pics = null, queued = false;
    const make = (im, w, h, tint, pad = 0) => {            // pre-scaled copies, so each frame only copies pixels
      const c = document.createElement('canvas'); c.width = Math.round(w + pad * 2); c.height = Math.round(h + pad * 2);
      const q = c.getContext('2d'); q.imageSmoothingQuality = 'high';
      if (pad) { q.shadowColor = 'rgba(50,14,8,.55)'; q.shadowBlur = pad * .6; q.shadowOffsetY = pad * .45; }
      q.drawImage(im, pad, pad, w, h);
      if (tint) { q.shadowColor = 'transparent'; q.globalCompositeOperation = 'source-atop'; q.fillStyle = tint; q.fillRect(0, 0, c.width, c.height); }
      return c;
    };
    const layout = () => {
      if (!pics) return;
      D = Math.min(devicePixelRatio || 1, 2); W = lid.offsetWidth * D; H = W * 1.38;
      cv.width = Math.round(W * 1.5); cv.height = Math.round(H * 1.58);
      const fh = W * .828, s = W * .43, pad = Math.round(W * .035);
      src = { fh, s, pad, out: make(pics[0], W, fh), ins: make(pics[1], W, fh), dark: make(pics[0], W, fh, '#000'),
        wax: make(pics[2], s, s, null, pad), waxBack: make(pics[2], s, s, 'rgba(22,4,5,.62)') };
      draw();
    };
    const draw = () => {
      queued = false; if (!src) return;
      const ox = W * .25, oy = H * .8, far = W * 3.2, mid = H * .46, { fh } = src, h = fh / N;
      const tip = Math.PI * p, bend = .96 * Math.sin(Math.PI * clamp(p)), each = bend / BENDS;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
      const view = (y, z) => { const s = far / (far - z); return [oy + mid + (y - mid) * s, s]; };
      // one flat piece running from (y,z) at angle a, drawn as thin slices so its sides converge correctly
      const plane = (im, sy, sh, len, y, z, a, width, shade) => {
        const c = Math.cos(a), n = Math.sin(a), A = view(y, z), B = view(y + len * c, z + len * n);
        const k = Math.max(1, Math.min(60, Math.ceil(width * Math.abs(B[1] - A[1]) / 1.5)));  // only as many slices as the taper needs
        let prev = A;
        for (let i = 1; i <= k; i++) {
          const t = i / k, q = view(y + len * c * t, z + len * n * t), s = (prev[1] + q[1]) / 2, w = width * s;
          // inner joins sit on whole pixels, so soft edges never overlap into lines
          const e0 = im === src.wax && i === 1 ? prev[0] : Math.round(prev[0]), e1 = im === src.wax && i === k ? q[0] : Math.round(q[0]);
          const top = Math.min(e0, e1), hh = Math.abs(e1 - e0), v0 = sy + sh * (i - 1) / k, vh = Math.min(sh / k + .5, im.height - v0);
          const x = ox + W / 2 - w / 2; if (hh < .01) { prev = q; continue; }
          if (q[0] >= prev[0]) { g.drawImage(im, 0, v0, im.width, vh, x, top, w, hh); if (shade > .012) { g.globalAlpha = shade; g.drawImage(src.dark, 0, v0, im.width, vh, x, top, w, hh); g.globalAlpha = 1; } }
          else {                                          // folded past vertical: the slice runs upward
            g.setTransform(1, 0, 0, -1, 0, 2 * top + hh); g.drawImage(im, 0, v0, im.width, vh, x, top, w, hh);
            if (shade > .012) { g.globalAlpha = shade; g.drawImage(src.dark, 0, v0, im.width, vh, x, top, w, hh); g.globalAlpha = 1; }
            g.setTransform(1, 0, 0, 1, 0, 0);
          }
          prev = q;
        }
      };
      let a = tip - bend, y = 0, z = 0; const parts = [];
      for (let i = 0; i < N; i++) {
        if (i && i <= BENDS) a += each;
        parts.push([i, y, z, a]); y += h * Math.cos(a); z += h * Math.sin(a);
      }
      const [ri, ry, rz, ra] = parts[BENDS + 1], up = W * .588 - ri * h, lift = W * .008;   // the stiff end that carries the wax
      const wy = ry + up * Math.cos(ra) - Math.sin(ra) * lift, wz = rz + up * Math.sin(ra) + Math.cos(ra) * lift;
      const faces = view(wy + src.s * Math.cos(ra), wz + src.s * Math.sin(ra))[0] > view(wy, wz)[0];
      if (!faces) plane(src.waxBack, 0, src.waxBack.height, src.s, wy, wz, ra, src.s, 0);
      for (const [i, sy, sz, sa] of parts) {
        const front = view(sy + h * Math.cos(sa), sz + h * Math.sin(sa))[0] >= view(sy, sz)[0], c = Math.abs(Math.cos(sa));
        plane(front ? src.out : src.ins, i * h, h, h, sy, sz, sa, W, (front ? .20 : .36) * (1 - c));
      }
      if (faces) {
        const e = src.pad, c = Math.cos(ra), n = Math.sin(ra);
        plane(src.wax, 0, src.wax.height, src.s + e * 2, wy - e * c, wz - e * n, ra, src.s + e * 2, 0);
      }
    };
    const set = (v) => {
      if (v === p) return; p = v;
      if (!queued) { queued = true; requestAnimationFrame(draw); }
      shadow.style.opacity = clamp(1 - p * 2.1).toFixed(3);
      shadow.style.transform = `translateY(${(1.2 + p * 16).toFixed(2)}%) scale(${(1 + p * .16).toFixed(3)})`;
      lid.classList.toggle('behind', p > .55);
      if (!opened && ready) for (const c of ['caption-top', 'caption-bottom']) $(c).style.opacity = clamp(1 - p * 9);
    };
    const to = (target, ms, ease) => new Promise((done) => {
      const from = p; let t0 = 0; if (calm) ms = 1;
      const f = (n) => { t0 = t0 || n; const t = clamp((n - t0) / ms); set(from + (target - from) * ease(t)); if (t < 1) requestAnimationFrame(f); else done(); };
      requestAnimationFrame(f);
    });
    const load = async () => { pics = await Promise.all(['env-flap.webp', 'env-liner.webp', 'seal.webp'].map(image)); layout(); };
    addEventListener('resize', () => { if (!opened && lid.offsetWidth * D !== W) layout(); });
    return { load, set, to, get p() { return p; } };
  })();
  const easeOut = (t) => 1 - (1 - t) ** 3, easeInOut = (t) => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;

  const tuck = () => {                                    // slide the card into the pocket, sized to fit
    const EW = back.offsetWidth, CW = card.offsetWidth, CH = card.offsetHeight; EH = back.offsetHeight;
    k = EW * .84 / CW; rest = EH / 2 - CH * k / 2 - EH * .025;
    tucked = `translateY(${rest}px) scale(${k})`; card.style.transform = tucked; card.style.visibility = 'visible';
  };
  addEventListener('resize', () => { if (ready && !opened) tuck(); });

  // Pull the seal with a finger or mouse; the flap follows. A tap opens it on its own.
  const pull = { on: false, y: 0, moved: 0, free: false };
  seal.addEventListener('pointerdown', (e) => {
    if (opened || !ready || e.button) return;
    Object.assign(pull, { on: true, id: e.pointerId, y: e.clientY, moved: 0, free: false });
  });
  addEventListener('pointermove', (e) => {
    if (!pull.on || e.pointerId !== pull.id) return;
    const d = pull.y - e.clientY; pull.moved = Math.max(pull.moved, Math.abs(d));
    const reach = EH * .95, grip = 20;                    // the wax holds for the first few pixels, then lets go
    if (!pull.free && d > grip) { pull.free = true; sound.release(); }
    flap.set(clamp(pull.free ? .03 + (d - grip) / reach : Math.max(0, d) / grip * .012, 0, .96));
  });
  const letGo = (e) => {
    if (!pull.on || e.pointerId !== pull.id) return; pull.on = false;
    if (e.type === 'pointercancel' || (pull.moved > 8 && flap.p < .16)) { flap.to(0, 420, easeOut); return; }
    open(pull.moved > 8);
  };
  addEventListener('pointerup', letGo); addEventListener('pointercancel', letGo);
  seal.addEventListener('touchend', () => { if (opened) sound.play(); });       // iOS only unlocks audio here after a drag
  seal.addEventListener('click', () => {                   // keyboard, assistive tech, or a tap before the envelope lands
    if (pull.moved > 8) { pull.moved = 0; return; }
    if (ready) open(false); else { queued = true; sound.play(); }
  });

  const open = async (pulled) => {
    if (opened || !ready) return; opened = true; seal.style.pointerEvents = 'none';
    sound.play();
    for (const c of ['caption-top', 'caption-bottom']) animate($(c), [{ opacity: $(c).style.opacity || 1 }, { opacity: 0 }], { duration: 500 });

    // 1. the wax grips, gives way, and lifts off whole with the flap
    if (!pulled) {
      await flap.to(.016, 420, easeOut); await wait(90);
      sound.release(); await flap.to(.075, 260, easeOut); await wait(60);
    }
    // 2. the flap folds open and settles
    sound.paper(1.1);
    await Promise.all([flap.to(1, 2100 * (1 - flap.p * .6), (t) => (1 - Math.cos(Math.PI * t)) / 2), assets]);
    await flap.to(.972, 130, easeOut); await flap.to(1, 190, easeInOut);
    const inside = tucked;

    // 3. the card rises out of the pocket
    sound.paper(1.2);
    const up = rest - EH * .80, rose = `translateY(${up}px) scale(${k})`;
    await animate(card, [{ transform: inside }, { transform: rose }], { duration: 1500, easing: 'cubic-bezier(.45,.05,.25,1)' });

    // 4. the envelope falls away while the card comes to you
    card.style.zIndex = 5;
    for (const el of [back, front, lid]) animate(el, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(70vh) rotate(-5deg) scale(.92)', opacity: 0 }], { duration: 1300, easing: 'cubic-bezier(.5,0,.8,.5)' });
    swans.glow();
    await animate(card, [{ transform: rose }, { transform: 'none' }], { duration: 1700, easing: 'cubic-bezier(.35,0,.15,1)' });
    for (const el of [back, front, lid]) el.remove(); document.querySelectorAll('.caption').forEach((c) => c.remove());
    card.style.transform = 'none'; card.getAnimations().forEach((a) => a.cancel());
    document.body.classList.remove('sealed'); count.start(); lake.start();

    // 5. ink, then swans, then the details
    show('.save');
    await wait(500);
    const writing = names.write(5200);
    await wait(1500);
    const meeting = swans.enter();
    await writing;
    show('.join'); show('.date', 350); show('.place', 700);
    await meeting; swans.settle();
    await wait(700); swans.kiss();
    await wait(1600); $('more').style.visibility = 'visible'; animate($('more'), [{ opacity: 0 }, { opacity: 1 }], { duration: 1200 });
  };
  // Heavy preparation waits until the envelope has landed, one job per pause, so nothing stutters.
  let prepare; const landed = new Promise((r) => { prepare = r; });
  const assets = landed.then(async () => {
    await pause();
    await names.load().catch(() => { const t = document.querySelector('.names-text'); t.className = ''; t.style.cssText = 'color:var(--ink);font-size:9cqw'; $('names').remove(); });
    await pause();
    await swans.load().catch(swans.fallback);
    $('music').preload = 'auto';
  });

  $('touch').addEventListener('click', () => swans.kiss());
  $('again').addEventListener('click', () => { scrollTo(0, 0); location.reload(); });
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  air.start();
  // The envelope settles onto the table
  const arrive = () => {
    setTimeout(() => { if (!opened) sound.remind(); }, calm ? 0 : 1200);
    const layers = [back, front, lid].map((el) => animate(el, [{ opacity: 0, transform: 'translateY(-46px) rotate(-3deg) scale(1.05)' }, { opacity: 1, transform: 'none' }], { duration: 1700, easing: 'cubic-bezier(.16,.8,.2,1)' }));
    Promise.all(layers).then(() => {
      for (const el of [back, front, lid]) { el.style.opacity = 1; el.getAnimations().forEach((a) => a.cancel()); }
      tuck(); ready = true; prepare(); if (queued) open(false);
    });
    animate($('caption-top'), [{ opacity: 0 }, { opacity: 1 }], { duration: 900, delay: 700 }).then(() => { if (!opened) { $('caption-top').style.opacity = clamp(1 - flap.p * 9); $('caption-top').getAnimations().forEach((a) => a.cancel()); } });
    animate($('caption-bottom'), [{ opacity: 0 }, { opacity: 1 }], { duration: 900, delay: 1300 }).then(() => { if (!opened) { $('caption-bottom').style.opacity = clamp(1 - flap.p * 9); $('caption-bottom').getAnimations().forEach((a) => a.cancel()); } });
  };
  Promise.all([flap.load(), ...[...document.querySelectorAll('.envelope img')].map((i) => i.decode().catch(() => {}))]).then(arrive);
})();
