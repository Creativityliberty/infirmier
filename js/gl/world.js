// WorldRenderer · un seul WebGLRenderer, un seul canvas fixe, une seule boucle.
// Passes par image : (1) plaques photographiques animées (eau du hero) · (2) galerie de verre, rendue dans une cible puis posée à sa place · (3) le fil.
// Le canvas est sous les premiers plans détourés et sous l'interface ; les sections opaques le recouvrent.
import THREE from './three.js';

const COVER = `vec2 cover(vec2 uv, vec2 res, vec2 tex, vec2 pos){ float ra = res.x/res.y, ta = tex.x/tex.y;
  if (ra > ta){ float s = ta/ra; uv.y = (uv.y - pos.y)*s + pos.y; } else { float s = ra/ta; uv.x = (uv.x - pos.x)*s + pos.x; } return uv; }`;
const QUAD_VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, .999, 1.); }';
// Eau : la photo reste la photo ; seuls les pixels sous l'horizon, de teinte marine, se déplacent (≤ 0,0025 en UV).
const WATER_FS = `
precision highp float; varying vec2 vUv;
uniform sampler2D uTex; uniform vec2 uRes; uniform vec2 uTexRes; uniform vec2 uPos; uniform float uTime; uniform float uAmp;
uniform float uHorizon; uniform vec4 uZone; uniform vec3 uXf; uniform float uDim;
${COVER}
void main(){
  vec2 uv = (vUv - uXf.yz - .5) / uXf.x + .5;
  vec2 t = cover(uv, uRes, uTexRes, uPos);
  vec3 base = texture2D(uTex, t).rgb;
  float below = smoothstep(uHorizon - .004, uHorizon - .03, t.y);
  float zone = step(uZone.x, t.x) * step(t.x, uZone.z) * step(uZone.y, t.y) * step(t.y, uZone.w);
  float marine = smoothstep(-.005, .05, base.b - max(base.r, base.g * .97));
  float w = below * zone * marine * uAmp;
  float depth = clamp((uHorizon - t.y) * 3., 0., 1.);
  vec2 d = vec2(sin(t.y * 230. + uTime * 1.2) + .6 * sin(t.y * 95. - uTime * .8 + t.x * 14.), .35 * sin(t.x * 46. + uTime * .6)) * .0010 * (1. + depth * 1.5);
  vec3 col = texture2D(uTex, t + d * w).rgb;
  gl_FragColor = vec4(col * uDim, 1.);
  #include <colorspace_fragment>
}`;
const BLIT_FS = `precision highp float; varying vec2 vUv; uniform sampler2D uTex; void main(){ gl_FragColor = texture2D(uTex, vUv);
  #include <colorspace_fragment>
}`;

// Le fil : ruban plat à largeur variable, deux sommets par échantillon, en coordonnées de document (px).
const THREAD_VS = `
uniform vec2 uView; uniform float uScroll; uniform float uWidth; uniform float uTime; uniform float uMotion;
attribute vec2 aC; attribute vec2 aN; attribute float aU; attribute float aS; attribute float aL;
varying float vU; varying float vS; varying float vF; varying float vL;
void main(){
  float tw = aL / 300. + uTime * .25 * uMotion;
  float f = cos(tw);
  float prof = smoothstep(0., .012, aU) * smoothstep(1., .992, aU);
  float w = uWidth * (.2 + .8 * abs(f)) * mix(.3, 1., prof);
  float wob = sin(aL / 150. + uTime * 2.4) * 2.6 * uMotion;   // ~0,4 Hz, quelques px dans la normale
  vec2 p = aC + aN * (aS * w * .5 + wob);
  gl_Position = vec4(p.x / uView.x * 2. - 1., 1. - (p.y - uScroll) / uView.y * 2., 0., 1.);
  vU = aU; vS = aS; vF = f; vL = aL;
}`;
const THREAD_FS = `
precision highp float;
uniform float uProgress; uniform float uTime; uniform float uMotion; uniform float uLen; uniform float uOpacity; uniform vec3 uWarm; uniform vec3 uCool;
varying float vU; varying float vS; varying float vF; varying float vL;
void main(){
  float reveal = smoothstep(uProgress + .0004, uProgress - 30. / uLen, vU);
  if (reveal <= .001) discard;
  float e = abs(vS);
  float edge = smoothstep(.5, .96, e);
  float soft = 1. - smoothstep(.9, 1., e);
  float facing = abs(vF);
  vec3 col = mix(uWarm, uCool, .3 + .45 * facing);
  float streak = pow(max(0., sin(vL / 110. - uTime * .7 * uMotion)), 22.) * (.4 + .6 * facing);
  col += vec3(1., .96, .88) * streak * .45;
  col = mix(col, uWarm * 1.08, edge * .55);
  float a = (.3 + .55 * edge + .3 * streak + .3 * (1. - facing)) * soft;
  float head = exp(-pow((uProgress - vU) * uLen / 70., 2.)) * step(vU, uProgress + .001);
  col += uWarm * head * .5; a += head * .35;
  gl_FragColor = vec4(col, clamp(a, 0., 1.) * reveal * uOpacity);
}`;

function softTex(r, g, b) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, `rgba(${r},${g},${b},1)`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function iconTex(d) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.scale(256 / 24, 256 / 24); x.translate(0, 0); x.lineCap = 'round'; x.lineJoin = 'round';
  x.shadowColor = 'rgba(232,188,123,.9)'; x.shadowBlur = 1.2; x.strokeStyle = '#F2CE93'; x.lineWidth = .9; x.stroke(new Path2D(d));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function roundedShape(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
}

export function createWorld({ rm = false, tier = 'high', onTier, onLabel, mobile = false } = {}) {
  const canvas = document.createElement('canvas'); canvas.id = 'world'; canvas.setAttribute('aria-hidden', 'true');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', premultipliedAlpha: true });
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping; renderer.setClearColor(0, 0); renderer.autoClear = false;
  let dprCap = tier === 'high' ? 1.6 : 1.25;
  const dpr = () => Math.min(devicePixelRatio || 1, dprCap);
  renderer.setPixelRatio(dpr());
  document.body.prepend(canvas);
  const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const loader = new THREE.TextureLoader();
  const motion = rm ? 0 : 1;
  let time = 0, active = true, alive = true, raf = 0, last = 0;
  const S = { target: 0, progress: 0, scroll: 0 };

  /* ── Plaques ── */
  const plates = [];
  function addPlate(el, url, size, water, xf) {
    const u = { uTex: { value: null }, uRes: { value: new THREE.Vector2(1, 1) }, uTexRes: { value: new THREE.Vector2(...size) }, uPos: { value: new THREE.Vector2(.5, .5) }, uTime: { value: 0 },
      uAmp: { value: motion }, uHorizon: { value: water.horizon }, uZone: { value: new THREE.Vector4(...water.zone) }, uXf: { value: new THREE.Vector3(1, 0, 0) }, uDim: { value: 1 } };
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: QUAD_VS, fragmentShader: WATER_FS, uniforms: u, depthTest: false, depthWrite: false }));
    const scene = new THREE.Scene(); scene.add(mesh);
    const p = { el, scene, mesh, u, ready: false, xf };
    loader.load(url, t => { t.colorSpace = THREE.SRGBColorSpace; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; u.uTex.value = t; p.ready = true; el.classList.add('glq'); document.documentElement.classList.add('gl-on'); });
    plates.push(p); return p;
  }

  /* ── Le fil ── */
  const tu = { uView: { value: new THREE.Vector2(1, 1) }, uScroll: { value: 0 }, uWidth: { value: mobile ? 13 : 21 }, uTime: { value: 0 }, uMotion: { value: motion },
    uProgress: { value: 0 }, uLen: { value: 1 }, uOpacity: { value: 1 }, uWarm: { value: new THREE.Vector3(232 / 255, 188 / 255, 123 / 255) }, uCool: { value: new THREE.Vector3(245 / 255, 240 / 255, 231 / 255) } }; // valeurs sRGB : le fil n'est pas converti
  const tMat = new THREE.ShaderMaterial({ vertexShader: THREAD_VS, fragmentShader: THREAD_FS, uniforms: tu, transparent: true, depthTest: false, depthWrite: false });
  let tMesh = null; const tScene = new THREE.Scene();
  function setThread(pts) { // pts : Float32Array [x0,y0,x1,y1,...] en px de document, échantillons réguliers
    const n = pts.length / 2; if (n < 2) return;
    const C = new Float32Array(n * 4), N = new Float32Array(n * 4), U = new Float32Array(n * 2), Sd = new Float32Array(n * 2), Lb = new Float32Array(n * 2), idx = [];
    let len = 0; const lens = new Float32Array(n);
    for (let i = 1; i < n; i++) { len += Math.hypot(pts[2 * i] - pts[2 * i - 2], pts[2 * i + 1] - pts[2 * i - 1]); lens[i] = len; }
    for (let i = 0; i < n; i++) {
      const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1);
      let tx = pts[2 * b] - pts[2 * a], ty = pts[2 * b + 1] - pts[2 * a + 1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      const nx = -ty, ny = tx; // normale 2D continue : pas de retournement dans les boucles
      for (let s = 0; s < 2; s++) { const k = i * 2 + s; C[k * 2] = pts[2 * i]; C[k * 2 + 1] = pts[2 * i + 1]; N[k * 2] = nx; N[k * 2 + 1] = ny; U[k] = lens[i] / len; Sd[k] = s ? 1 : -1; Lb[k] = lens[i]; }
      if (i < n - 1) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3));
    g.setAttribute('aC', new THREE.BufferAttribute(C, 2)); g.setAttribute('aN', new THREE.BufferAttribute(N, 2)); g.setAttribute('aU', new THREE.BufferAttribute(U, 1));
    g.setAttribute('aS', new THREE.BufferAttribute(Sd, 1)); g.setAttribute('aL', new THREE.BufferAttribute(Lb, 1)); g.setIndex(idx);
    if (tMesh) { tScene.remove(tMesh); tMesh.geometry.dispose(); }
    tMesh = new THREE.Mesh(g, tMat); tMesh.frustumCulled = false; tScene.add(tMesh); tu.uLen.value = len;
  }

  /* ── Galerie de verre ── */
  const G = { on: false };
  function initGallery(el, url, size, items, opts) {
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, .1, 80); cam.position.set(0, 1.35, 8); cam.lookAt(0, -.2, 0);
    const rt = new THREE.WebGLRenderTarget(4, 4, { samples: tier === 'high' ? 4 : 0, type: THREE.HalfFloatType });
    // fond : la photo, plein cadre, avec la même eau discrète
    const bu = { uTex: { value: null }, uRes: { value: new THREE.Vector2(1, 1) }, uTexRes: { value: new THREE.Vector2(...size) }, uPos: { value: new THREE.Vector2(opts.posX ?? .5, .5) }, uTime: { value: 0 },
      uAmp: { value: motion * .7 }, uHorizon: { value: opts.horizon }, uZone: { value: new THREE.Vector4(0, 0, 1, 1) }, uXf: { value: new THREE.Vector3(1, 0, 0) }, uDim: { value: 1 } };
    const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: QUAD_VS, fragmentShader: WATER_FS, uniforms: bu, depthWrite: false }));
    bg.frustumCulled = false; bg.renderOrder = -10; scene.add(bg);
    loader.load(url, t => { t.colorSpace = THREE.SRGBColorSpace; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; bu.uTex.value = t; G.ready = true; el.closest('section')?.classList.add('gl'); });
    // environnement : chaud à droite, froid diffus à gauche
    const pm = new THREE.PMREMGenerator(renderer); const es = new THREE.Scene();
    const sky = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, color: 0x1b4a4a })); es.add(sky);
    const box = (c, x, y, z, w, h, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); };
    box('#ffd9a0', 9, 4, 4, 6, 8, 2.2); box('#bfd6dc', -9, 2, 3, 8, 8, .9); box('#ffffff', 0, 10, 0, 10, 4, .8); box('#e8bc7b', 3, -8, 6, 10, 3, .5);
    const env = pm.fromScene(es, .03).texture; scene.environment = env; pm.dispose(); es.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
    scene.add(new THREE.HemisphereLight(0xcfe3e6, 0x0c2a2c, .5));
    const sun = new THREE.DirectionalLight(0xffd7a3, 1.4); sun.position.set(5, 3, 4); scene.add(sun);
    // sculptures
    const W = 1.15, H = 1.25, D = .22;
    const geo = new THREE.ExtrudeGeometry(roundedShape(W, H, .2), { depth: D, bevelEnabled: true, bevelThickness: .05, bevelSize: .045, bevelSegments: 6, curveSegments: 14 });
    geo.translate(0, 0, -D / 2); geo.computeVertexNormals();
    const glass = () => tier === 'high'
      ? new THREE.MeshPhysicalMaterial({ color: 0xf2fbf7, metalness: 0, roughness: .16, transmission: .95, thickness: .7, ior: 1.5, clearcoat: .6, clearcoatRoughness: .12, attenuationColor: new THREE.Color('#4f9a8a'), attenuationDistance: 2.4, envMapIntensity: 1.6, specularIntensity: 1, transparent: false })
      : new THREE.MeshPhysicalMaterial({ color: 0x8fc4b6, metalness: 0, roughness: .16, transparent: true, opacity: .6, clearcoat: .7, envMapIntensity: 1.8, depthWrite: false });
    const rim = roundedShape(W + .05, H + .05, .22).getPoints(64).map(p => new THREE.Vector3(p.x, p.y, D / 2 + .055));
    const rimGeo = new THREE.BufferGeometry().setFromPoints(rim);
    const rimBack = new THREE.BufferGeometry().setFromPoints(roundedShape(W - .02, H - .02, .19).getPoints(64).map(p => new THREE.Vector3(p.x, p.y, -D / 2 - .045)));
    const glowT = softTex(232, 188, 123);
    const slabs = items.map((it, i) => {
      const g = new THREE.Group();
      const m = new THREE.Mesh(geo, glass()); m.userData.i = i; g.add(m);
      const rl = new THREE.LineLoop(rimGeo, new THREE.LineBasicMaterial({ color: 0xF0CC94, transparent: true, opacity: .7 })); g.add(rl);
      const rb = new THREE.LineLoop(rimBack, new THREE.LineBasicMaterial({ color: 0xdff2ec, transparent: true, opacity: .35 })); g.add(rb); rl.userData.back = rb;
      const icon = new THREE.Mesh(new THREE.PlaneGeometry(.56, .56), new THREE.MeshBasicMaterial({ map: iconTex(it.icon), transparent: true, depthWrite: false, toneMapped: false })); icon.position.set(0, .08, D / 2 + .06); g.add(icon);
      const glow = new THREE.Mesh(new THREE.PlaneGeometry(2.2, .9), new THREE.MeshBasicMaterial({ map: glowT, transparent: true, opacity: .0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
      glow.rotation.x = -Math.PI / 2; glow.position.set(0, -H / 2 - .06, .15); g.add(glow);
      g.userData = { m, rl, icon, glow, a: 0 }; scene.add(g); return g;
    });
    blitMat.uniforms.uTex.value = rt.texture;
    Object.assign(G, { on: true, el, scene, cam, rt, bu, slabs, geo, rimGeo, rimBack, env, glowT, cur: opts.active ?? 0, target: opts.active ?? 0, anchor: [.62, .66], scale: 1, hover: null, ptr: { x: 0, y: 0 }, step: .5, R: 3.2 });
    // sélection 3D : même état que les onglets DOM
    const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
    const pick = e => { const r = el.getBoundingClientRect(); v2.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(v2, cam);
      const hits = ray.intersectObjects(slabs.filter(s => s.visible).map(s => s.userData.m)); return hits.length ? hits[0].object.userData.i : null; };
    el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); G.ptr.x = (e.clientX - r.left) / r.width - .5; G.ptr.y = (e.clientY - r.top) / r.height - .5; const h = pick(e); G.hover = h; el.style.cursor = h == null ? '' : 'pointer'; });
    el.addEventListener('pointerleave', () => { G.hover = null; el.style.cursor = ''; });
    el.addEventListener('click', e => { const h = pick(e); if (h != null && opts.onSelect) opts.onSelect(h); });
  }
  function galleryLayout(anchor, scale) { if (G.on) { G.anchor = anchor; G.scale = scale; } }
  function galleryActive(i) { if (G.on) G.target = i; }

  /* ── Taille et boucle ── */
  function resize() { renderer.setPixelRatio(dpr()); renderer.setSize(innerWidth, innerHeight, false); tu.uView.value.set(innerWidth, innerHeight); }
  addEventListener('resize', resize); resize();
  const vis = (r) => r.bottom > 0 && r.top < innerHeight && r.width > 0;
  function vp(r) { const H = innerHeight; renderer.setViewport(r.left, H - r.bottom, r.width, r.height); renderer.setScissor(Math.max(0, r.left), Math.max(0, H - r.bottom), r.width, r.height); }
  let ft = [], degraded = false;
  function frame(t) {
    raf = 0; if (!alive) return;
    raf = requestAnimationFrame(frame);
    if (!active || document.hidden) { last = 0; return; }
    const dt = last ? Math.min(.05, (t - last) / 1000) : .016; last = t; time += dt;
    // surveillance du temps de rendu, sans remontée agressive (hystérésis : on ne fait que descendre)
    ft.push(dt); if (ft.length > 150) { const avg = ft.reduce((a, b) => a + b, 0) / ft.length; ft = [];
      if (avg > .034 && !degraded) { degraded = true; dprCap = 1; resize(); onTier && onTier('balanced'); }
      else if (avg > .05 && degraded) { onTier && onTier('lite'); } }
    S.scroll = scrollY;
    const a = 1 - Math.exp(-Math.min(dt, .05) * 7);
    S.progress += (S.target - S.progress) * (rm ? 1 : a);
    renderer.setScissorTest(false); renderer.setViewport(0, 0, innerWidth, innerHeight); renderer.clear();
    renderer.setScissorTest(true);
    for (const p of plates) {
      if (!p.ready) continue; const r = p.el.getBoundingClientRect(); if (!vis(r)) continue;
      p.u.uRes.value.set(r.width, r.height); p.u.uTime.value = time; if (p.xf) { const x = p.xf(); p.u.uXf.value.set(x.s, x.tx / r.width, -x.ty / r.height); }
      vp(r); renderer.render(p.scene, ortho);
    }
    if (G.on && G.ready) {
      const r = G.el.getBoundingClientRect();
      if (vis(r)) {
        const w = Math.max(2, Math.round(r.width * renderer.getPixelRatio())), h = Math.max(2, Math.round(r.height * renderer.getPixelRatio()));
        if (G.rt.width !== w || G.rt.height !== h) G.rt.setSize(w, h);
        G.cam.aspect = r.width / r.height; G.cam.updateProjectionMatrix(); G.bu.uRes.value.set(r.width, r.height); G.bu.uTime.value = time;
        G.cam.updateMatrixWorld();
        G.cur += (G.target - G.cur) * (rm ? 1 : 1 - Math.exp(-dt * 6));
        const pv = new THREE.Vector3(G.anchor[0] * 2 - 1, 1 - G.anchor[1] * 2, .5).unproject(G.cam).sub(G.cam.position).normalize();
        const k0 = -G.cam.position.z / pv.z, ax = G.cam.position.x + pv.x * k0, ay = G.cam.position.y + pv.y * k0, sc = G.scale;
        let label = null;
        G.slabs.forEach((g, i) => {
          const d = i - G.cur, ad = Math.abs(d), th = d * G.step;
          const show = ad < 1.6; g.visible = show || ad < 1.99;
          const s = sc * (ad < 1 ? 1 - .16 * ad : .84 - (ad - 1) * .5);
          const hov = G.hover === i && !rm ? 1 : 0;
          g.position.set(ax + Math.sin(th) * G.R * sc, ay + .625 * s + .05 * sc + Math.sin(time * .9 + i) * .015 * motion * sc, (Math.cos(th) - 1) * G.R * sc);
          g.scale.setScalar(Math.max(.001, s));
          const tilt = THREE.MathUtils.degToRad(-12) * Math.max(0, 1 - ad);
          g.rotation.set(THREE.MathUtils.degToRad(-7) + G.ptr.y * .05 * hov, -th * .6 + tilt + G.ptr.x * .05 * hov, 0);
          const op = THREE.MathUtils.clamp(1.6 - ad, 0, 1);
          const u = g.userData; u.rl.material.opacity = .75 * op; u.rl.userData.back.material.opacity = .35 * op; u.icon.material.opacity = op; u.glow.material.opacity = .55 * Math.max(0, 1 - ad) ;
          if (u.m.material.transparent && tier !== 'high') u.m.material.opacity = .6 * op;
          if (ad < .5) { const v = g.position.clone().add(new THREE.Vector3(0, -.32 * s, 0)).project(G.cam); label = { x: r.left + (v.x * .5 + .5) * r.width, y: r.top + (-v.y * .5 + .5) * r.height }; }
        });
        onLabel && onLabel(label);
        renderer.setRenderTarget(G.rt); renderer.setScissorTest(false); renderer.setViewport(0, 0, w, h); renderer.clear(); renderer.render(G.scene, G.cam); renderer.setRenderTarget(null);
        renderer.setScissorTest(true); vp(r); renderer.render(blitScene, ortho);
      } else onLabel && onLabel(null);
    }
    renderer.setScissorTest(false); renderer.setViewport(0, 0, innerWidth, innerHeight);
    if (tMesh) { tu.uScroll.value = S.scroll; tu.uTime.value = time; tu.uProgress.value = S.progress; renderer.render(tScene, ortho); }
  }
  const blitScene = new THREE.Scene();
  const blitMat = new THREE.ShaderMaterial({ vertexShader: QUAD_VS, fragmentShader: BLIT_FS, uniforms: { uTex: { value: null } }, depthTest: false, depthWrite: false });
  const blit = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), blitMat); blit.frustumCulled = false; blitScene.add(blit);
  raf = requestAnimationFrame(frame);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); api.dispose(); onTier && onTier('lite'); });

  const api = {
    addPlate, setThread, initGallery, galleryLayout, galleryActive,
    setProgress(p, now) { S.target = p; if (now) S.progress = p; },
    setActive(on) { active = on; canvas.style.visibility = on ? '' : 'hidden'; },
    dispose() {
      alive = false; cancelAnimationFrame(raf); removeEventListener('resize', resize);
      plates.forEach(p => { p.mesh.geometry.dispose(); p.mesh.material.dispose(); p.u.uTex.value?.dispose(); p.el.classList.remove('glq'); });
      if (tMesh) tMesh.geometry.dispose(); tMat.dispose();
      if (G.on) { G.scene.traverse(o => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.dispose(); } }); G.rt.dispose(); G.env.dispose(); G.glowT.dispose(); G.bu.uTex.value?.dispose(); G.el.closest('section')?.classList.remove('gl'); }
      blit.geometry.dispose(); blitMat.dispose(); renderer.dispose(); canvas.remove(); document.documentElement.classList.remove('gl-on');
    }
  };
  return api;
}
