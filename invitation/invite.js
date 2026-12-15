/* Engagement invitation: Jana & Mohamed.
   Envelope -> card -> handwritten names -> living swans -> moonlit lake.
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
  const image = (name) => new Promise((ok, no) => {
    const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = ART + name;
  });
  const animate = (el, frames, opts) => {
    const a = el.animate(frames, { fill: 'both', ...opts, duration: calm ? 1 : opts.duration, delay: calm ? 0 : opts.delay || 0 });
    return a.finished.catch(() => {});
  };

  const stage = $('stage'), card = $('card'), tilt = $('tilt'), envelope = $('envelope'), flap = $('flap'), seal = $('seal');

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
      D = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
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
      const list = []; for (let i = 0; i < w * h; i++) if (px[i * 4 + 2] > 6) list.push(i);
      const time = (i) => (px[i * 4] << 8 | px[i * 4 + 1]) / 65535;
      list.sort((a, b) => time(a) - time(b));
      N = list.length; idx = Uint32Array.from(list); tm = Float32Array.from(list, time); ink = Uint8Array.from(list, (i) => px[i * 4 + 2]);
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
      body = program(gl, VS, FS); glint = program(gl, GV, GF); tex = ims.map((i) => texture(gl, i));
      const nx = 48, ny = 28, a = [];
      for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
        const l = x / nx, r = (x + 1) / nx, t = y / ny, b = (y + 1) / ny; a.push(l, t, r, t, l, b, l, b, r, t, r, b);
      }
      count = a.length / 2; grid = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, grid); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.STATIC_DRAW);
      quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]), gl.STATIC_DRAW);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      ready = true; size(); addEventListener('resize', size);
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
      air.burst(x, y, 22); sound.chime();
      await wait(900); await tween('kiss', 0, 1700, io); st.kissing = false;
    };
    return {
      load, fallback, kiss, start: () => { requestAnimationFrame(draw); },
      glow: () => tween('glow', 1, 1800, io),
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

  /* ------------------------------------------------------------------ sound: Pachelbel's Canon on a small harp */
  const sound = (() => {
    const btn = $('sound'); let ac, master, wet, timer = 0, next = 0, bar = 0, on = false;
    const hz = (n) => 440 * 2 ** ((n - 69) / 12);
    const CHORDS = [[38, 50, 57, 66], [45, 52, 57, 64], [35, 47, 54, 62], [42, 49, 54, 61], [43, 50, 55, 59], [38, 50, 54, 57], [43, 50, 55, 59], [45, 52, 57, 61]];
    const A = [78, 76, 74, 73, 71, 69, 71, 73], B = [74, 73, 71, 69, 67, 66, 67, 64];
    const C = [[74, 78], [81, 79], [78, 74], [78, 76], [74, 71], [74, 81], [79, 83], [81, 79]];
    const BEAT = .98;
    // iPhones mute Web Audio when the silent switch is on, but not media playback.
    // Newer iOS lets the page ask for that; older iOS needs a silent <audio> loop alongside.
    const loop = (() => {
      const n = 8000, v = new DataView(new ArrayBuffer(44 + n)), txt = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
      txt(0, 'RIFF'); v.setUint32(4, 36 + n, true); txt(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
      v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); txt(36, 'data'); v.setUint32(40, n, true);
      for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
      const a = document.createElement('audio'); a.loop = true; a.preload = 'auto'; a.setAttribute('playsinline', ''); a.setAttribute('x-webkit-airplay', 'deny');
      a.src = URL.createObjectURL(new Blob([v.buffer], { type: 'audio/wav' })); return a;
    })();
    const media = (play) => {
      try { if (navigator.audioSession) navigator.audioSession.type = play ? 'playback' : 'auto'; } catch (e) { /* unsupported */ }
      if (play) loop.play().catch(() => {}); else loop.pause();
    };
    const init = () => {
      const X = window.AudioContext || window.webkitAudioContext; if (!X) return false;
      ac = new X(); master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
      const n = ac.sampleRate * 3 | 0, ir = ac.createBuffer(2, n, ac.sampleRate);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.4; }
      const rv = ac.createConvolver(); rv.buffer = ir; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
      wet = ac.createGain(); wet.gain.value = .5; wet.connect(rv); rv.connect(lp); lp.connect(master);
      return true;
    };
    const pluck = (note, t, v, len = 2.6) => {
      const g = ac.createGain(); g.connect(master); g.connect(wet);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + len);
      [[1, 1, 1], [2, .32, .55], [3, .12, .3], [4, .05, .2]].forEach(([m, a, d]) => {
        const o = ac.createOscillator(), q = ac.createGain(); o.frequency.value = hz(note) * m;
        q.gain.setValueAtTime(a, t); q.gain.exponentialRampToValueAtTime(.0001, t + len * d + .05);
        o.connect(q); q.connect(g); o.start(t); o.stop(t + len + .1);
      });
    };
    const schedule = () => {
      while (next < ac.currentTime + 1.2) {
        const i = bar % 8, verse = Math.floor(bar / 8) % 5, h = () => Math.random() * .014;
        CHORDS[i].forEach((n, k) => pluck(n, next + k * BEAT / 2 + h(), k ? .075 : .12, k ? 2.4 : 3.6));
        if (verse === 1 || verse === 4) pluck(A[i], next + h(), .15, 3);
        if (verse === 2) { pluck(B[i], next + h(), .15, 3); pluck(A[i], next + h(), .07, 3); }
        if (verse === 3) C[i].forEach((n, k) => pluck(n, next + k * BEAT + h(), .13, 2.4));
        next += BEAT * 2; bar++;
      }
    };
    const hint = $('volume'); let hintTimer = 0;
    const remind = (ms) => { hint.classList.add('on'); clearTimeout(hintTimer); if (ms) hintTimer = setTimeout(() => hint.classList.remove('on'), ms); };
    const play = () => {
      media(true); if (!ac && !init()) return; ac.resume(); on = true; btn.hidden = false; btn.setAttribute('aria-pressed', 'true'); hint.classList.add('beside'); remind(8000);
      master.gain.cancelScheduledValues(ac.currentTime); master.gain.setTargetAtTime(.5, ac.currentTime, .4);
      next = Math.max(next, ac.currentTime + (bar ? .1 : 1.3)); clearInterval(timer); timer = setInterval(schedule, 300); schedule();
    };
    const stop = () => { on = false; hint.classList.remove('on'); btn.setAttribute('aria-pressed', 'false'); clearInterval(timer); if (ac) master.gain.setTargetAtTime(0, ac.currentTime, .25); setTimeout(() => { if (!on) media(false); }, 1200); };
    btn.addEventListener('click', () => (on ? stop() : play()));
    document.addEventListener('visibilitychange', () => {
      if (!ac || !on) return;
      if (document.hidden) { clearInterval(timer); ac.suspend(); loop.pause(); } else { media(true); ac.resume(); clearInterval(timer); timer = setInterval(schedule, 300); }
    });
    const noise = (t, len, freq, v, type = 'bandpass') => {
      const n = ac.sampleRate * len | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * Math.min(1, i / n * 1.02)) ** .6 * (1 - i / n);
      const s = ac.createBufferSource(); s.buffer = b; const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = .8;
      const g = ac.createGain(); g.gain.value = v; s.connect(f); f.connect(g); g.connect(master); s.start(t);
    };
    return {
      play, remind,
      crack: () => { if (on) { const t = ac.currentTime; noise(t, .05, 2400, 1.1); noise(t + .045, .09, 900, 1.2); } },
      paper: (len = .8) => { if (on) noise(ac.currentTime, len, 3800, .16, 'highpass'); },
      chime: () => { if (on) [86, 90, 93, 98].forEach((n, i) => pluck(n, ac.currentTime + i * .09, .05, 2.6)); },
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
      if (d) { set(big, String(d)); set(unit, d === 1 ? 'day until we celebrate' : 'days until we celebrate'); set(rest, `${s(h, 'hour')}, ${s(m, 'minute')}, ${s(q, 'second')}`); }
      else if (h) { set(big, String(h)); set(unit, h === 1 ? 'hour until we celebrate' : 'hours until we celebrate'); set(rest, `${s(m, 'minute')}, ${s(q, 'second')}`); }
      else { set(big, String(m || q)); set(unit, `${m ? (m === 1 ? 'minute' : 'minutes') : (q === 1 ? 'second' : 'seconds')} until we celebrate`); set(rest, m ? s(q, 'second') : ''); }
    };
    return { start: () => { tick(); setInterval(tick, 1000); } };
  })();

  /* ------------------------------------------------------------------ the opening */
  const show = (sel, delay = 0) => animate(document.querySelector(sel),
    [{ opacity: 0, transform: 'translateY(10px)', filter: 'blur(5px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }],
    { duration: 1400, delay, easing: 'cubic-bezier(.2,.7,.2,1)' });

  let opened = false;
  const open = async () => {
    if (opened) return; opened = true; seal.disabled = true;
    sound.play();
    await assets;
    const EW = envelope.offsetWidth, EH = envelope.offsetHeight, CW = card.offsetWidth, CH = card.offsetHeight;
    const k = EW * .84 / CW, rest = EH / 2 - CH * k / 2 - EH * .025;           // card tucked inside the pocket
    const inside = `translateY(${rest}px) scale(${k})`;

    // 1. the wax breaks
    for (const c of ['caption-top', 'caption-bottom']) animate($(c), [{ opacity: 1 }, { opacity: 0 }], { duration: 500 });
    const [l, r] = seal.querySelectorAll('.half');
    sound.crack();
    const b = seal.getBoundingClientRect(); air.spark(b.left + b.width / 2, b.top + b.height / 2, 30, 130, 1);
    await Promise.all([[l, -1], [r, 1]].map(([el, s]) => animate(el, [{ transform: 'none' }, { transform: `translateX(${s * 3.5}%) rotate(${s * 3}deg)` }], { duration: 190, easing: 'cubic-bezier(.1,.9,.2,1)' })));
    await wait(320);
    [[l, -1], [r, 1]].forEach(([el, s]) => animate(el, [
      { transform: `translateX(${s * 3.5}%) rotate(${s * 3}deg)`, opacity: 1, easing: 'cubic-bezier(.5,0,.9,.6)' },
      { opacity: 1, offset: .6 },
      { transform: `translate(${s * 46}%, 230%) rotate(${s * 64}deg)`, opacity: 0 }], { duration: 1000 }));
    await wait(330);

    // 2. the flap lifts, then passes behind the card
    card.style.transform = inside; card.style.visibility = 'visible';
    animate(card, [{ transform: inside }, { transform: inside }], { duration: 1 });
    stageDepth(true);
    sound.paper(1);
    await animate(flap, [{ transform: 'translateZ(4px) rotateX(0deg)' }, { transform: 'translateZ(0px) rotateX(180deg)' }], { duration: 1250, easing: 'cubic-bezier(.55,.05,.25,1)' });

    // 3. the card rises out of the pocket
    sound.paper(1.2);
    const up = rest - EH * .80, rose = `translateY(${up}px) scale(${k})`;
    await animate(card, [{ transform: inside }, { transform: rose }], { duration: 1500, easing: 'cubic-bezier(.45,.05,.25,1)' });
    stageDepth(false);

    // 4. the envelope falls away while the card comes to you
    animate(envelope, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(70vh) rotate(-5deg) scale(.92)', opacity: 0 }], { duration: 1300, easing: 'cubic-bezier(.5,0,.8,.5)' });
    swans.glow();
    await animate(card, [{ transform: rose }, { transform: 'none' }], { duration: 1700, easing: 'cubic-bezier(.35,0,.15,1)' });
    envelope.remove(); document.querySelectorAll('.caption').forEach((c) => c.remove());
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
  // While inside the envelope the card is drawn between the back and the pocket.
  const pocket = document.querySelector('.env-pocket');
  const stageDepth = (tucked) => {
    if (tucked) {                                         // lift the pocket into its own layer above the card
      const wrap = envelope.cloneNode(false); wrap.id = 'front'; wrap.className = 'envelope front'; wrap.style.cssText = 'opacity:1;z-index:3;pointer-events:none';
      wrap.append(pocket, flap, seal); stage.append(wrap);
      setTimeout(() => envelope.append(flap), calm ? 0 : 560); // past vertical: flap now sits behind the card
    } else {
      const f = $('front'); if (!f) return;
      animate(f, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(70vh) rotate(-5deg) scale(.92)', opacity: 0 }], { duration: 1300, easing: 'cubic-bezier(.5,0,.8,.5)' }).then(() => f.remove());
    }
  };

  const assets = Promise.all([
    names.load().catch(() => { const t = document.querySelector('.names-text'); t.className = ''; t.style.cssText = 'color:var(--ink);font-size:9cqw'; $('names').remove(); }),
    swans.load().then(swans.start).catch(swans.fallback),
  ]);

  seal.addEventListener('click', open);
  $('touch').addEventListener('click', () => swans.kiss());
  $('again').addEventListener('click', () => { scrollTo(0, 0); location.reload(); });
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  air.start();
  // The envelope settles onto the table
  const arrive = () => {
    setTimeout(() => { if (!opened) sound.remind(); }, calm ? 0 : 1200);
    animate(envelope, [{ opacity: 0, transform: 'translateY(-46px) rotate(-3deg) scale(1.05)' }, { opacity: 1, transform: 'none' }], { duration: 1700, easing: 'cubic-bezier(.16,.8,.2,1)' });
    animate($('caption-top'), [{ opacity: 0 }, { opacity: 1 }], { duration: 1200, delay: 900 });
    animate($('caption-bottom'), [{ opacity: 0 }, { opacity: 1 }], { duration: 1200, delay: 1500 });
  };
  Promise.all([...envelope.querySelectorAll('img')].map((i) => i.decode().catch(() => {}))).then(arrive);
})();
