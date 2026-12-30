import * as THREE from 'three';
import gsap from 'gsap';

/**
 * Generates a soft radial glow texture on an offscreen canvas.
 */
function createGlowTexture(stops) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([offset, color]) => grad.addColorStop(offset, color));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds a rich procedural Midnight Sky environment map via PMREMGenerator
 * so clearcoat, iridescence, sheen, and dew drops catch colorful reflections.
 */
function createMidnightEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();

  const disposables = [];
  const addGeo = (g) => {
    disposables.push(g);
    return g;
  };
  const addMat = (m) => {
    disposables.push(m);
    return m;
  };

  // Ambient twilight sky dome
  const dome = new THREE.Mesh(
    addGeo(new THREE.SphereGeometry(20, 24, 16)),
    addMat(new THREE.MeshBasicMaterial({ color: 0x16224a, side: THREE.BackSide }))
  );
  envScene.add(dome);

  // Overhead cool moonlit softbox
  const moonPanel = new THREE.Mesh(
    addGeo(new THREE.CircleGeometry(6, 24)),
    addMat(new THREE.MeshBasicMaterial({ color: 0xcfe2ff, side: THREE.DoubleSide }))
  );
  moonPanel.position.set(5, 11, 6);
  moonPanel.lookAt(0, 0, 0);
  envScene.add(moonPanel);

  // Cool violet-orchid side rim strip (adds jewel-like contrast on petals)
  const orchidStrip = new THREE.Mesh(
    addGeo(new THREE.PlaneGeometry(14, 5)),
    addMat(new THREE.MeshBasicMaterial({ color: 0x9b82f5, side: THREE.DoubleSide }))
  );
  orchidStrip.position.set(-10, 4, -5);
  orchidStrip.lookAt(0, 0, 0);
  envScene.add(orchidStrip);

  // Soft rose-silver opposing highlight
  const roseStrip = new THREE.Mesh(
    addGeo(new THREE.PlaneGeometry(10, 4)),
    addMat(new THREE.MeshBasicMaterial({ color: 0xf2b6d8, side: THREE.DoubleSide }))
  );
  roseStrip.position.set(9, 2.5, -4);
  roseStrip.lookAt(0, 0, 0);
  envScene.add(roseStrip);

  // Warm golden heart bounce from below
  const goldBounce = new THREE.Mesh(
    addGeo(new THREE.CircleGeometry(7, 24)),
    addMat(new THREE.MeshBasicMaterial({ color: 0xffc668, side: THREE.DoubleSide }))
  );
  goldBounce.position.set(0, -6, 1.5);
  goldBounce.lookAt(0, 0, 0);
  envScene.add(goldBounce);

  const envRT = pmrem.fromScene(envScene, 0.06);
  disposables.forEach((d) => d.dispose());
  pmrem.dispose();
  return envRT.texture;
}

/**
 * Generates a paired set of painterly botanical textures for a petal layer:
 * color map (sRGB), emissive heart/edge map (sRGB), bump map (linear), roughness map (linear).
 */
function createBotanicalPetalMaps(palette) {
  const width = 512;
  const height = 768;

  // Helper to create canvas + ctx
  const mkCanvas = () => {
    const c = document.createElement('canvas');
    c.width = width;
    c.height = height;
    return [c, c.getContext('2d')];
  };

  const [colorCanvas, cCtx] = mkCanvas();
  const [emissiveCanvas, eCtx] = mkCanvas();
  const [bumpCanvas, bCtx] = mkCanvas();
  const [roughCanvas, rCtx] = mkCanvas();

  // ── 1. Multi-stop Painterly Base-to-Tip Color Gradient ──
  // Canvas y=height maps to v=0 (petal base), y=0 maps to v=1 (petal tip)
  const grad = cCtx.createLinearGradient(0, height, 0, 0);
  palette.stops.forEach(([pos, hex]) => grad.addColorStop(1 - pos, hex));
  cCtx.fillStyle = grad;
  cCtx.fillRect(0, 0, width, height);

  // Lateral edge blush / rim tint (makes overlapping petals separate dramatically!)
  const sideGradLeft = cCtx.createLinearGradient(0, 0, width * 0.42, 0);
  sideGradLeft.addColorStop(0, palette.edgeTint);
  sideGradLeft.addColorStop(0.55, palette.edgeFade);
  sideGradLeft.addColorStop(1, 'rgba(0,0,0,0)');
  cCtx.fillStyle = sideGradLeft;
  cCtx.fillRect(0, 0, width * 0.42, height);

  const sideGradRight = cCtx.createLinearGradient(width, 0, width * 0.58, 0);
  sideGradRight.addColorStop(0, palette.edgeTint);
  sideGradRight.addColorStop(0.55, palette.edgeFade);
  sideGradRight.addColorStop(1, 'rgba(0,0,0,0)');
  cCtx.fillStyle = sideGradRight;
  cCtx.fillRect(width * 0.58, 0, width * 0.42, height);

  // Subtle shadowed pocket at base for natural botanical depth
  const baseAO = cCtx.createRadialGradient(
    width * 0.5,
    height * 1.02,
    12,
    width * 0.5,
    height * 0.92,
    width * 0.58
  );
  baseAO.addColorStop(0, palette.baseShadow);
  baseAO.addColorStop(1, 'rgba(0,0,0,0)');
  cCtx.fillStyle = baseAO;
  cCtx.fillRect(0, height * 0.55, width, height * 0.45);

  // Luminous upper tip blush (classic lotus painted tip)
  const tipBlush = cCtx.createRadialGradient(
    width * 0.5,
    height * 0.08,
    12,
    width * 0.5,
    height * 0.14,
    width * 0.62
  );
  tipBlush.addColorStop(0, palette.tipBlush);
  tipBlush.addColorStop(0.55, palette.tipBlushMid);
  tipBlush.addColorStop(1, 'rgba(0,0,0,0)');
  cCtx.fillStyle = tipBlush;
  cCtx.fillRect(0, 0, width, height * 0.58);

  // ── 2. Emissive Subsurface Heart & Delicate Tip Rim ──
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, width, height);

  const heartGlow = eCtx.createRadialGradient(
    width * 0.5,
    height * 0.96,
    10,
    width * 0.5,
    height * 0.78,
    height * 0.52
  );
  heartGlow.addColorStop(0.0, palette.emissiveBase);
  heartGlow.addColorStop(0.45, palette.emissiveMid);
  heartGlow.addColorStop(1.0, 'rgba(0,0,0,0)');
  eCtx.fillStyle = heartGlow;
  eCtx.fillRect(0, 0, width, height);

  // Faint luminous rim around edges and tip
  const tipRimGlow = eCtx.createLinearGradient(0, 0, 0, height * 0.28);
  tipRimGlow.addColorStop(0, palette.emissiveTip);
  tipRimGlow.addColorStop(1, 'rgba(0,0,0,0)');
  eCtx.fillStyle = tipRimGlow;
  eCtx.fillRect(0, 0, width, height * 0.28);

  // ── 3. Bump & Roughness Bases (scalar grayscale) ──
  bCtx.fillStyle = 'rgb(122,122,122)';
  bCtx.fillRect(0, 0, width, height);

  // Velvety base/mid (~0.56 = 143) -> slightly silkier dew-kissed upper petal (~0.29 = 74)
  const rGrad = rCtx.createLinearGradient(0, height, 0, 0);
  rGrad.addColorStop(0.0, 'rgb(156,156,156)');
  rGrad.addColorStop(0.45, 'rgb(126,126,126)');
  rGrad.addColorStop(0.85, 'rgb(84,84,84)');
  rGrad.addColorStop(1.0, 'rgb(64,64,64)');
  rCtx.fillStyle = rGrad;
  rCtx.fillRect(0, 0, width, height);

  // ── 4. Rich Organic Radiating Botanical Veins across all 4 maps ──
  const veinCount = 19;
  for (let i = -veinCount; i <= veinCount; i++) {
    const t = i / veinCount;
    const isCenter = i === 0;
    const isMajor = Math.abs(i) % 3 === 0;
    const cp1x = width * 0.5 + t * 145;
    const cp2x = width * 0.5 + t * 265;
    const endX = width * 0.5 + t * 115;
    const endY = height * (0.02 + Math.pow(Math.abs(t), 1.6) * 0.26);

    const drawPath = (ctx) => {
      ctx.beginPath();
      ctx.moveTo(width * 0.5 + t * 22, height);
      ctx.bezierCurveTo(cp1x, height * 0.68, cp2x, height * 0.34, endX, endY);
      ctx.stroke();
    };

    // Color map darker & lighter double-vein shading for crisp relief
    cCtx.save();
    cCtx.lineCap = 'round';
    cCtx.strokeStyle = isMajor ? palette.veinMajor : palette.veinMinor;
    cCtx.lineWidth = isCenter ? 4.2 : isMajor ? 2.4 : 1.15;
    cCtx.globalAlpha = isCenter ? 0.65 : isMajor ? 0.42 : 0.22;
    drawPath(cCtx);
    cCtx.restore();

    // Emissive vein filaments carrying warm inner glow halfway up
    if (isMajor) {
      eCtx.save();
      eCtx.lineCap = 'round';
      eCtx.strokeStyle = palette.emissiveVein;
      eCtx.lineWidth = isCenter ? 3.2 : 1.6;
      eCtx.globalAlpha = isCenter ? 0.6 : 0.28;
      drawPath(eCtx);
      eCtx.restore();
    }

    // Raised silky vein ridge on bump map
    bCtx.save();
    bCtx.lineCap = 'round';
    bCtx.strokeStyle = isCenter ? 'rgb(228,228,228)' : isMajor ? 'rgb(192,192,192)' : 'rgb(156,156,156)';
    bCtx.lineWidth = isCenter ? 4.5 : isMajor ? 2.6 : 1.2;
    bCtx.globalAlpha = isCenter ? 0.85 : isMajor ? 0.55 : 0.35;
    drawPath(bCtx);
    bCtx.restore();

    // Slightly silkier roughness along major veins
    if (isMajor) {
      rCtx.save();
      rCtx.lineCap = 'round';
      rCtx.strokeStyle = 'rgb(62,62,62)';
      rCtx.lineWidth = isCenter ? 4.0 : 2.2;
      rCtx.globalAlpha = 0.45;
      drawPath(rCtx);
      rCtx.restore();
    }
  }

  // Subtle organic botanical speckles / pearl sheen grain near petal crest
  cCtx.save();
  for (let i = 0; i < 64; i++) {
    const px = width * (0.14 + ((i * 73) % 72) / 100);
    const py = height * (0.06 + ((i * 37) % 64) / 100);
    const rad = 0.8 + (i % 4) * 0.65;
    cCtx.fillStyle = i % 3 === 0 ? 'rgba(255,242,212,0.28)' : 'rgba(232,226,255,0.22)';
    cCtx.beginPath();
    cCtx.arc(px, py, rad, 0, Math.PI * 2);
    cCtx.fill();
  }
  cCtx.restore();

  // Soft edge border highlight across entire canvas perimeter (catches light cleanly on rim)
  cCtx.save();
  const edgeGlow = cCtx.createLinearGradient(0, 0, width, 0);
  edgeGlow.addColorStop(0.0, palette.rimHairline);
  edgeGlow.addColorStop(0.045, 'rgba(255,255,255,0)');
  edgeGlow.addColorStop(0.955, 'rgba(255,255,255,0)');
  edgeGlow.addColorStop(1.0, palette.rimHairline);
  cCtx.fillStyle = edgeGlow;
  cCtx.fillRect(0, 0, width, height);
  cCtx.restore();

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = 4;

  const emissiveMap = new THREE.CanvasTexture(emissiveCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = 4;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = 4;

  return { colorMap, emissiveMap, bumpMap, roughnessMap };
}

/**
 * Generates a rich midnight lily-pad texture with notched radiating veins.
 */
function createLilyPadMaps() {
  const size = 512;
  const cCanvas = document.createElement('canvas');
  cCanvas.width = cCanvas.height = size;
  const ctx = cCanvas.getContext('2d');

  const cx = size / 2;
  const cy = size / 2;

  const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, size * 0.5);
  grad.addColorStop(0.0, '#2a6b6e');
  grad.addColorStop(0.32, '#164552');
  grad.addColorStop(0.75, '#0c2838');
  grad.addColorStop(0.93, '#1e4a59');
  grad.addColorStop(1.0, '#3f6e78');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle bronze-violet rim shadow tint
  ctx.save();
  ctx.strokeStyle = 'rgba(130, 198, 204, 0.25)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(
      cx + Math.cos(a + 0.08) * size * 0.26,
      cy + Math.sin(a + 0.08) * size * 0.26,
      cx + Math.cos(a) * size * 0.48,
      cy + Math.sin(a) * size * 0.48
    );
    ctx.stroke();
  }
  ctx.restore();

  // Darken toward outer perimeter so pad melts softly into the midnight pond
  const vignette = ctx.createRadialGradient(cx, cy, size * 0.34, cx, cy, size * 0.5);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(6, 14, 30, 0.58)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, size, size);

  const map = new THREE.CanvasTexture(cCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

/**
 * Generates a luminous painted crescent moon texture for the distant sky backdrop.
 */
function createCrescentMoonTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Outer ambient moonlight halo
  const halo = ctx.createRadialGradient(size * 0.5, size * 0.5, 22, size * 0.5, size * 0.5, size * 0.48);
  halo.addColorStop(0.0, 'rgba(255, 244, 214, 0.42)');
  halo.addColorStop(0.32, 'rgba(182, 198, 255, 0.18)');
  halo.addColorStop(0.7, 'rgba(116, 128, 224, 0.05)');
  halo.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, size, size);

  // Offscreen crisp crescent mask using destination-out
  const moonCanvas = document.createElement('canvas');
  moonCanvas.width = moonCanvas.height = size;
  const mCtx = moonCanvas.getContext('2d');

  const mGrad = mCtx.createLinearGradient(size * 0.34, size * 0.25, size * 0.68, size * 0.72);
  mGrad.addColorStop(0.0, '#fff9eb');
  mGrad.addColorStop(0.6, '#f2dfb8');
  mGrad.addColorStop(1.0, '#cdd8f8');
  mCtx.fillStyle = mGrad;
  mCtx.beginPath();
  mCtx.arc(size * 0.5, size * 0.5, 42, 0, Math.PI * 2);
  mCtx.fill();

  mCtx.globalCompositeOperation = 'destination-out';
  mCtx.beginPath();
  mCtx.arc(size * 0.59, size * 0.43, 37, 0, Math.PI * 2);
  mCtx.fill();

  ctx.drawImage(moonCanvas, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a custom GLSL reflective midnight pond ShaderMaterial
 * with concentric bloom ripples, tap wave pulse, reflected golden/orchid glow, and moonlit sparkle.
 */
function createReflectiveWaterMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uGlow: { value: 0 },
      uRippleAlpha: { value: 0 },
      uTapTime: { value: 0 },
      uTapStrength: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorldPos;

      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uGlow;
      uniform float uRippleAlpha;
      uniform float uTapTime;
      uniform float uTapStrength;

      varying vec2 vUv;
      varying vec3 vWorldPos;

      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float dist = length(p);

        // Soft circular fade into abyss edge
        float edgeMask = 1.0 - smoothstep(0.45, 0.98, dist);
        if (edgeMask <= 0.002) discard;

        // Animated dual concentric calm pond ripples radiating from stem
        float wave1 = sin(dist * 34.0 - uTime * 1.45) * 0.5 + 0.5;
        float wave2 = sin(dist * 21.0 - uTime * 0.92 + 1.4) * 0.5 + 0.5;
        float rings = pow(wave1, 4.0) * 0.65 + pow(wave2, 3.0) * 0.35;
        float ringMask = smoothstep(0.05, 0.16, dist) * (1.0 - smoothstep(0.28, 0.9, dist));

        // Interactive expanding tap ripple wave
        float tapDist = abs(dist - uTapTime * 0.85);
        float tapRing = exp(-tapDist * tapDist * 260.0) * uTapStrength;

        // Deep midnight water base + subtle indigo shimmer
        vec3 deepWater = vec3(0.015, 0.028, 0.085);
        vec3 midPond = vec3(0.055, 0.088, 0.23);
        vec3 col = mix(midPond, deepWater, smoothstep(0.0, 0.78, dist));

        // Reflected Midnight Lotus aura (warm gold heart -> orchid violet -> sapphire)
        float heartRef = exp(-dist * dist * 16.0);
        float orchidRef = exp(-pow(dist - 0.22, 2.0) * 24.0);
        col += vec3(0.95, 0.62, 0.24) * heartRef * (0.14 + uGlow * 0.42);
        col += vec3(0.58, 0.36, 0.85) * orchidRef * (0.14 + uGlow * 0.22);

        // Shimmering moonlight glitter path drifting gently toward the horizon
        float moonLane = exp(-pow(p.x - 0.18 + sin(p.y * 8.0 + uTime * 0.6) * 0.03, 2.0) * 18.0);
        float moonSparkle = sin(p.y * 42.0 - uTime * 1.1) * sin(p.x * 26.0 + uTime * 0.8);
        float shimmer = moonLane * smoothstep(0.25, -0.78, p.y) * (0.28 + max(0.0, moonSparkle) * 0.72);
        col += vec3(0.68, 0.78, 1.0) * shimmer * 0.24;

        // Delicate luminous ring crests
        vec3 ringColor = mix(vec3(0.58, 0.66, 0.98), vec3(0.98, 0.82, 0.56), heartRef * 1.8);
        col += ringColor * rings * ringMask * (0.12 + uRippleAlpha * 0.28);

        // Bright golden-pearl tap wave ring
        col += vec3(1.0, 0.86, 0.58) * tapRing * 0.75;

        // Subtle animated specular wave breakup
        float micro = sin(vWorldPos.x * 11.0 + uTime * 0.7) * cos(vWorldPos.z * 9.0 - uTime * 0.5);
        col += vec3(0.18, 0.26, 0.52) * max(0.0, micro) * ringMask * 0.08;

        float alpha = edgeMask * (0.72 + heartRef * 0.2 + tapRing * 0.35);
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.95));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
}

/**
 * Generates a delicate single floating petal geometry for atmospheric drifting embers/petals.
 */
function createTinyDriftingPetalGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.06);
  shape.bezierCurveTo(0.045, -0.02, 0.042, 0.045, 0, 0.075);
  shape.bezierCurveTo(-0.042, 0.045, -0.045, -0.02, 0, -0.06);
  return new THREE.ShapeGeometry(shape, 10);
}

/**
 * Evaluates an arc-length-preserving lotus petal spine using true angle integration.
 * Guarantees constant petal length, plump teardrop buds that NEVER cross r = 0,
 * and strict onion-shell nesting (sepals > outer > mid > inner > core).
 */
function buildPetalSpine(cfg, pose, steps) {
  const pts = [];
  let y = 0;
  let z = 0;
  const dl = cfg.length / steps;
  for (let j = 0; j <= steps; j++) {
    const v = j / steps;
    pts.push({ v, y, z });
    const t = Math.pow(v, pose.pow ?? 0.9);
    const theta = pose.baseAngle + (pose.tipAngle - pose.baseAngle) * t;
    y += Math.cos(theta) * dl;
    z += Math.sin(theta) * dl;
  }
  return pts;
}

/**
 * Evaluates a single vertex on the petal surface from a pre-integrated spine.
 */
function evalPetalVertex(u, vIndex, spinePts, pose, cfg) {
  const s = u * 2 - 1;
  const v = spinePts[vIndex].v;
  const spineY = spinePts[vIndex].y;
  const spineZ = spinePts[vIndex].z;

  // Classic sacred lotus teardrop silhouette (plump mid, delicate apex)
  const env =
    Math.pow(Math.sin(Math.PI * Math.pow(v, 0.82)), 0.68) *
    (0.18 + 0.82 * (1 - Math.pow(v, 2.8) * 0.22));
  const halfWidth = cfg.width * 0.5 * env * (pose.widthScale ?? 1.0);
  const x = s * halfWidth;

  // Concave transverse cupping (edges hug inward toward -Z) + gentle central keel ridge
  const cupProfile = s * s * Math.sin(Math.PI * v) * pose.cup;
  const keelRidge = (1 - Math.abs(s)) * Math.sin(Math.PI * Math.pow(v, 0.72)) * (cfg.keel ?? 0.022);
  const z = spineZ - cupProfile + keelRidge;

  // Delicate organic margin ripple only once opening
  const ripple = Math.sin(v * Math.PI * 2.8) * Math.pow(Math.abs(s), 1.7) * (pose.ripple ?? 0.0);

  return [x, spineY + ripple, z];
}

/**
 * Builds a subdivided petal BufferGeometry with TWO morph targets (half + open)
 * enabling silky quadratic Bezier botanical uncurling without any clipping.
 */
function createPetalGeometry(cfg) {
  const uSeg = 18;
  const vSeg = 26;
  const vertCount = (uSeg + 1) * (vSeg + 1);

  const budSpine = buildPetalSpine(cfg, cfg.bud, vSeg);
  const halfSpine = buildPetalSpine(cfg, cfg.half, vSeg);
  const openSpine = buildPetalSpine(cfg, cfg.open, vSeg);

  const budPos = new Float32Array(vertCount * 3);
  const halfPos = new Float32Array(vertCount * 3);
  const openPos = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices = [];

  let ptr = 0;
  let uvPtr = 0;
  for (let j = 0; j <= vSeg; j++) {
    const v = j / vSeg;
    for (let i = 0; i <= uSeg; i++) {
      const u = i / uSeg;
      const [bx, by, bz] = evalPetalVertex(u, j, budSpine, cfg.bud, cfg);
      const [hx, hy, hz] = evalPetalVertex(u, j, halfSpine, cfg.half, cfg);
      const [ox, oy, oz] = evalPetalVertex(u, j, openSpine, cfg.open, cfg);

      budPos[ptr] = bx;
      budPos[ptr + 1] = by;
      budPos[ptr + 2] = bz;

      halfPos[ptr] = hx;
      halfPos[ptr + 1] = hy;
      halfPos[ptr + 2] = hz;

      openPos[ptr] = ox;
      openPos[ptr + 1] = oy;
      openPos[ptr + 2] = oz;
      ptr += 3;

      uvs[uvPtr++] = u;
      uvs[uvPtr++] = v;
    }
  }

  for (let j = 0; j < vSeg; j++) {
    for (let i = 0; i < uSeg; i++) {
      const a = j * (uSeg + 1) + i;
      const b = a + 1;
      const c = (j + 1) * (uSeg + 1) + i;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const computeNormalsFor = (positions) => {
    const temp = new THREE.BufferGeometry();
    temp.setIndex(indices);
    temp.setAttribute('position', new THREE.BufferAttribute(positions.slice(), 3));
    temp.computeVertexNormals();
    const out = temp.attributes.normal.array.slice();
    temp.dispose();
    return out;
  };

  const geometry = new THREE.BufferGeometry();
  geometry.setIndex(indices);
  geometry.setAttribute('position', new THREE.BufferAttribute(budPos, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometry.computeVertexNormals();

  const halfPosAttr = new THREE.Float32BufferAttribute(halfPos, 3);
  halfPosAttr.name = 'half';
  const halfNormAttr = new THREE.Float32BufferAttribute(computeNormalsFor(halfPos), 3);
  halfNormAttr.name = 'half';

  const openPosAttr = new THREE.Float32BufferAttribute(openPos, 3);
  openPosAttr.name = 'open';
  const openNormAttr = new THREE.Float32BufferAttribute(computeNormalsFor(openPos), 3);
  openNormAttr.name = 'open';

  geometry.morphAttributes.position = [halfPosAttr, openPosAttr];
  geometry.morphAttributes.normal = [halfNormAttr, openNormAttr];

  // Store spines so surface-locked dew drops track the EXACT morphed petal!
  geometry.userData.spines = { budSpine, halfSpine, openSpine };

  return geometry;
}

/**
 * Helper to apply quadratic Bezier weights from bloom parameter b onto a petal mesh.
 * b = 0 -> bud, b = 0.5 -> bowed mid-cup, b = 1 -> full open blossom.
 */
function applyBezierMorph(mesh, b) {
  const clamped = Math.max(-0.04, Math.min(1.08, b));
  mesh.morphTargetInfluences[0] = 2 * clamped * (1 - clamped);
  mesh.morphTargetInfluences[1] = clamped * clamped;
}

/**
 * Mounts the luminous, richly painted procedural 3D Midnight Lotus blooming scene driven by GSAP.
 */
export function createMidnightLotus(container, { onBloomProgress, onBloomComplete } = {}) {
  const width = Math.max(container.clientWidth, 1);
  const height = Math.max(container.clientHeight, 1);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x050918, 0.055);

  // Track disposables cleanly
  const geometries = [];
  const materials = [];
  const textures = [];

  const trackGeo = (g) => {
    geometries.push(g);
    return g;
  };
  const trackMat = (m) => {
    materials.push(m);
    return m;
  };
  const trackTex = (t) => {
    textures.push(t);
    return t;
  };

  // Colorful procedural PMREM moonlight environment map (crucial for iridescence & dew glint!)
  const envMap = trackTex(createMidnightEnvMap(renderer));
  scene.environment = envMap;
  scene.environmentIntensity = 0.78;

  // Responsive hero camera with cinematic Act I -> Act III orbit & elevation arc
  const camera = new THREE.PerspectiveCamera(37, width / height, 0.1, 60);
  const camState = { progress: 0, lookY: 0.34, orbitYaw: -0.32 };
  const computeCameraPose = (aspect) => {
    const portraitScale = Math.max(1.0, 0.94 / Math.max(aspect, 0.38));
    // Starts lower & more intimate facing the closed bud, glides upward to frame full lotus chalice
    const startDist = 4.25 * portraitScale;
    const endDist = 4.65 * portraitScale;
    const dist = THREE.MathUtils.lerp(startDist, endDist, camState.progress);
    const startY = 1.68 * Math.pow(portraitScale, 0.32);
    const endY = 3.25 * Math.pow(portraitScale, 0.42);
    const y = THREE.MathUtils.lerp(startY, endY, camState.progress);
    return { dist, y };
  };
  const initPose = computeCameraPose(width / height);
  camera.position.set(
    Math.sin(camState.orbitYaw) * initPose.dist,
    initPose.y,
    Math.cos(camState.orbitYaw) * initPose.dist
  );
  camera.lookAt(0, camState.lookY, 0);

  // ── 3-Point Twilight Lighting + Warm Golden Heart ──
  const hemiLight = new THREE.HemisphereLight(0xa4baff, 0x10183a, 0.95);
  scene.add(hemiLight);

  // Soft silver-moonlight key light raking across raised petal veins
  const keyLight = new THREE.DirectionalLight(0xdce6ff, 1.45);
  keyLight.position.set(3.4, 5.2, 3.8);
  scene.add(keyLight);

  // Dramatic violet-indigo rim light silhouetting every petal edge
  const rimLight = new THREE.DirectionalLight(0x9a7eff, 1.65);
  rimLight.position.set(-3.6, 3.2, -4.6);
  scene.add(rimLight);

  // Soft rose-pearl side bounce (gives botanical translucency & depth!)
  const roseFill = new THREE.DirectionalLight(0xf3b8dc, 0.62);
  roseFill.position.set(3.6, 1.8, -2.0);
  scene.add(roseFill);

  // Warm amber-gold core light blooming upward from inside the flower
  const coreLight = new THREE.PointLight(0xffb44c, 0, 6.2, 1.5);
  coreLight.position.set(0, 0.72, 0);
  scene.add(coreLight);

  // ── Main Lotus Assembly ──
  const lotusGroup = new THREE.Group();
  lotusGroup.position.set(0, 0.1, 0);
  scene.add(lotusGroup);

  // ── Rich Multi-Tone Painterly Petal Palettes ──
  const palettes = {
    sepals: {
      stops: [
        [0.0, '#07141f'],
        [0.24, '#0f2f3d'],
        [0.62, '#1f5a69'],
        [0.88, '#3b7f8c'],
        [1.0, '#88c5c4'],
      ],
      edgeTint: 'rgba(130, 198, 198, 0.48)',
      edgeFade: 'rgba(42, 102, 114, 0.16)',
      baseShadow: 'rgba(4, 12, 18, 0.62)',
      tipBlush: 'rgba(210, 232, 238, 0.45)',
      tipBlushMid: 'rgba(116, 178, 186, 0.2)',
      veinMajor: 'rgba(148, 214, 216, 0.6)',
      veinMinor: 'rgba(16, 48, 60, 0.55)',
      rimHairline: 'rgba(202, 238, 236, 0.55)',
      emissiveBase: 'rgba(38, 118, 128, 0.45)',
      emissiveMid: 'rgba(20, 72, 86, 0.16)',
      emissiveTip: 'rgba(128, 206, 204, 0.24)',
      emissiveVein: 'rgba(110, 196, 200, 0.35)',
    },
    outer: {
      // Deep midnight indigo -> royal sapphire -> dreamy lavender -> orchid rose-pearl tip
      stops: [
        [0.0, '#18184f'],
        [0.22, '#2d378d'],
        [0.54, '#5a6fd1'],
        [0.82, '#a7a4f0'],
        [0.95, '#e8c4ea'],
        [1.0, '#fae6f2'],
      ],
      edgeTint: 'rgba(244, 198, 234, 0.5)',
      edgeFade: 'rgba(132, 122, 224, 0.2)',
      baseShadow: 'rgba(12, 10, 44, 0.58)',
      tipBlush: 'rgba(255, 210, 236, 0.72)',
      tipBlushMid: 'rgba(186, 152, 240, 0.32)',
      veinMajor: 'rgba(42, 38, 118, 0.52)',
      veinMinor: 'rgba(232, 220, 255, 0.35)',
      rimHairline: 'rgba(252, 224, 244, 0.68)',
      emissiveBase: 'rgba(255, 168, 92, 0.55)',
      emissiveMid: 'rgba(118, 112, 228, 0.25)',
      emissiveTip: 'rgba(232, 184, 244, 0.3)',
      emissiveVein: 'rgba(186, 154, 250, 0.35)',
    },
    mid: {
      // Velvet iris-violet -> luminous periwinkle -> blush-lilac -> warm champagne pearl tip
      stops: [
        [0.0, '#322670'],
        [0.22, '#5c52b8'],
        [0.55, '#968ee4'],
        [0.82, '#dfc1eb'],
        [0.95, '#fae0ea'],
        [1.0, '#fff2eb'],
      ],
      edgeTint: 'rgba(255, 222, 236, 0.54)',
      edgeFade: 'rgba(176, 148, 236, 0.22)',
      baseShadow: 'rgba(28, 18, 66, 0.5)',
      tipBlush: 'rgba(255, 224, 232, 0.78)',
      tipBlushMid: 'rgba(220, 178, 242, 0.34)',
      veinMajor: 'rgba(72, 56, 146, 0.45)',
      veinMinor: 'rgba(255, 240, 250, 0.38)',
      rimHairline: 'rgba(255, 236, 240, 0.72)',
      emissiveBase: 'rgba(255, 178, 86, 0.75)',
      emissiveMid: 'rgba(168, 134, 235, 0.28)',
      emissiveTip: 'rgba(255, 212, 226, 0.28)',
      emissiveVein: 'rgba(245, 198, 178, 0.42)',
    },
    inner: {
      // Candlelit coral-amber base -> rose-champagne -> soft cream pearl -> lilac edge
      stops: [
        [0.0, '#a85334'],
        [0.22, '#df8b58'],
        [0.54, '#f5c7a8'],
        [0.82, '#fae8e6'],
        [0.95, '#f0ddf8'],
        [1.0, '#fff6f0'],
      ],
      edgeTint: 'rgba(238, 204, 248, 0.5)',
      edgeFade: 'rgba(255, 214, 188, 0.22)',
      baseShadow: 'rgba(104, 40, 22, 0.42)',
      tipBlush: 'rgba(255, 224, 236, 0.65)',
      tipBlushMid: 'rgba(246, 200, 176, 0.32)',
      veinMajor: 'rgba(156, 78, 48, 0.4)',
      veinMinor: 'rgba(255, 244, 228, 0.42)',
      rimHairline: 'rgba(255, 242, 226, 0.76)',
      emissiveBase: 'rgba(255, 176, 72, 0.92)',
      emissiveMid: 'rgba(245, 152, 112, 0.36)',
      emissiveTip: 'rgba(255, 222, 204, 0.26)',
      emissiveVein: 'rgba(255, 204, 128, 0.5)',
    },
    core: {
      // Molten honey-gold heart -> apricot glow -> radiant ivory-rose tip
      stops: [
        [0.0, '#b85c1e'],
        [0.28, '#ee9b3e'],
        [0.64, '#fad592'],
        [0.88, '#fff0d0'],
        [1.0, '#fff8f2'],
      ],
      edgeTint: 'rgba(255, 228, 178, 0.55)',
      edgeFade: 'rgba(255, 198, 118, 0.22)',
      baseShadow: 'rgba(116, 48, 14, 0.38)',
      tipBlush: 'rgba(255, 240, 214, 0.75)',
      tipBlushMid: 'rgba(255, 212, 142, 0.32)',
      veinMajor: 'rgba(176, 98, 30, 0.42)',
      veinMinor: 'rgba(255, 250, 228, 0.45)',
      rimHairline: 'rgba(255, 246, 210, 0.85)',
      emissiveBase: 'rgba(255, 190, 74, 1.0)',
      emissiveMid: 'rgba(255, 172, 76, 0.48)',
      emissiveTip: 'rgba(255, 232, 178, 0.32)',
      emissiveVein: 'rgba(255, 216, 124, 0.62)',
    },
  };

  const makePetalMaterial = (palette, { iridescence, sheenColor, baseEmissive, bumpScale }) => {
    const maps = createBotanicalPetalMaps(palette);
    trackTex(maps.colorMap);
    trackTex(maps.emissiveMap);
    trackTex(maps.bumpMap);
    trackTex(maps.roughnessMap);

    return trackMat(
      new THREE.MeshPhysicalMaterial({
        map: maps.colorMap,
        emissive: new THREE.Color(0xffffff),
        emissiveMap: maps.emissiveMap,
        emissiveIntensity: baseEmissive,
        bumpMap: maps.bumpMap,
        bumpScale,
        roughnessMap: maps.roughnessMap,
        roughness: 1.0, // multiplied by roughnessMap
        metalness: 0.04,
        sheen: 0.9,
        sheenRoughness: 0.38,
        sheenColor: new THREE.Color(sheenColor),
        iridescence,
        iridescenceIOR: 1.38,
        iridescenceThicknessRange: [160, 480],
        clearcoat: 0.16,
        clearcoatRoughness: 0.42,
        side: THREE.DoubleSide,
      })
    );
  };

  const layerMats = {
    sepals: makePetalMaterial(palettes.sepals, {
      iridescence: 0.35,
      sheenColor: 0x6ec4c4,
      baseEmissive: 0.28,
      bumpScale: 0.022,
    }),
    outer: makePetalMaterial(palettes.outer, {
      iridescence: 0.68,
      sheenColor: 0xdfacf0,
      baseEmissive: 0.26,
      bumpScale: 0.018,
    }),
    mid: makePetalMaterial(palettes.mid, {
      iridescence: 0.72,
      sheenColor: 0xf4c8e8,
      baseEmissive: 0.3,
      bumpScale: 0.016,
    }),
    inner: makePetalMaterial(palettes.inner, {
      iridescence: 0.45,
      sheenColor: 0xffd2a0,
      baseEmissive: 0.32,
      bumpScale: 0.014,
    }),
    core: makePetalMaterial(palettes.core, {
      iridescence: 0.28,
      sheenColor: 0xffe09c,
      baseEmissive: 0.38,
      bumpScale: 0.012,
    }),
  };

  // Base emissive baselines so the warm glow pulse travels outward from heart to outer petals!
  const layerEmissiveBase = {
    sepals: 0.2,
    outer: 0.24,
    mid: 0.28,
    inner: 0.32,
    core: 0.38,
  };
  const layerGlowEnergy = {
    sepals: 0,
    outer: 0,
    mid: 0,
    inner: 0,
    core: 0,
  };

  // Build 5 strictly nested concentric lotus layers (ZERO bud clipping, pure onion-peel reveal!)
  const layerConfigs = [
    {
      name: 'sepals',
      count: 6,
      radius: 0.28,
      yOffset: -0.05,
      angleOffset: 0,
      length: 0.86,
      width: 0.56,
      keel: 0.024,
      bud:  { baseAngle: 0.90, tipAngle: -0.22, pow: 0.82, cup: 0.032, widthScale: 0.94, ripple: 0.0 },
      half: { baseAngle: 1.18, tipAngle:  0.88, pow: 0.88, cup: 0.05,  widthScale: 0.98, ripple: 0.008 },
      open: { baseAngle: 1.38, tipAngle:  1.88, pow: 1.0,  cup: 0.04,  widthScale: 1.0,  ripple: 0.012 },
      mat: layerMats.sepals,
    },
    {
      name: 'outer',
      count: 8,
      radius: 0.20,
      yOffset: -0.01,
      angleOffset: Math.PI / 8,
      length: 1.48,
      width: 0.68,
      keel: 0.024,
      bud:  { baseAngle: 0.90, tipAngle: -0.96, pow: 0.80, cup: 0.042, widthScale: 0.86, ripple: 0.0 },
      half: { baseAngle: 0.96, tipAngle:  0.46, pow: 0.90, cup: 0.09,  widthScale: 0.96, ripple: 0.01 },
      open: { baseAngle: 1.12, tipAngle:  1.72, pow: 1.05, cup: 0.06,  widthScale: 1.02, ripple: 0.018 },
      mat: layerMats.outer,
    },
    {
      name: 'mid',
      count: 10,
      radius: 0.145,
      yOffset: 0.03,
      angleOffset: Math.PI / 10 + 0.09,
      length: 1.26,
      width: 0.58,
      keel: 0.02,
      bud:  { baseAngle: 0.76, tipAngle: -0.84, pow: 0.82, cup: 0.038, widthScale: 0.84, ripple: 0.0 },
      half: { baseAngle: 0.82, tipAngle:  0.34, pow: 0.92, cup: 0.09,  widthScale: 0.96, ripple: 0.01 },
      open: { baseAngle: 0.86, tipAngle:  1.42, pow: 1.08, cup: 0.09,  widthScale: 1.02, ripple: 0.016 },
      mat: layerMats.mid,
    },
    {
      name: 'inner',
      count: 8,
      radius: 0.095,
      yOffset: 0.07,
      angleOffset: 0.24,
      length: 1.04,
      width: 0.46,
      keel: 0.016,
      bud:  { baseAngle: 0.62, tipAngle: -0.72, pow: 0.84, cup: 0.032, widthScale: 0.82, ripple: 0.0 },
      half: { baseAngle: 0.64, tipAngle:  0.22, pow: 0.95, cup: 0.08,  widthScale: 0.95, ripple: 0.008 },
      open: { baseAngle: 0.56, tipAngle:  1.06, pow: 1.12, cup: 0.10,  widthScale: 1.0,  ripple: 0.012 },
      mat: layerMats.inner,
    },
    {
      name: 'core',
      count: 6,
      radius: 0.055,
      yOffset: 0.1,
      angleOffset: Math.PI / 6 + 0.16,
      length: 0.80,
      width: 0.34,
      keel: 0.012,
      bud:  { baseAngle: 0.44, tipAngle: -0.52, pow: 0.86, cup: 0.025, widthScale: 0.78, ripple: 0.0 },
      half: { baseAngle: 0.42, tipAngle:  0.12, pow: 0.95, cup: 0.065, widthScale: 0.92, ripple: 0.005 },
      open: { baseAngle: 0.34, tipAngle:  0.68, pow: 1.12, cup: 0.08,  widthScale: 1.0,  ripple: 0.008 },
      mat: layerMats.core,
    },
  ];

  // Glassy dew drop material catching moon & violet/gold reflections
  const dewGeo = trackGeo(new THREE.SphereGeometry(0.024, 12, 12));
  const dewMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xeef5ff,
      roughness: 0.04,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      ior: 1.33,
      envMapIntensity: 2.2,
      emissive: new THREE.Color(0x9fbef8),
      emissiveIntensity: 0.2,
    })
  );

  const allPetals = [];
  const petalsByLayer = {};
  const layerGroups = {};

  layerConfigs.forEach((cfg) => {
    const geo = trackGeo(createPetalGeometry(cfg));
    petalsByLayer[cfg.name] = [];
    const group = new THREE.Group();
    lotusGroup.add(group);
    layerGroups[cfg.name] = group;

    for (let i = 0; i < cfg.count; i++) {
      const mesh = new THREE.Mesh(geo, cfg.mat);
      const angle = cfg.angleOffset + (i / cfg.count) * Math.PI * 2;
      const pivot = new THREE.Group();
      pivot.rotation.y = angle;

      // Alternating tiny radial shingle offset prevents z-fighting between neighbors in the same ring
      const shingle = i % 2 === 0 ? 0.008 : -0.008;
      mesh.position.set(0, cfg.yOffset, cfg.radius + shingle);

      const jitter = Math.sin(i * 3.7) * 0.012;
      mesh.scale.set(1 + jitter * 0.35, 1 + jitter * 0.5, 1);
      const baseRotZ = jitter * 0.35;
      mesh.rotation.z = baseRotZ;
      applyBezierMorph(mesh, 0);

      // Attach a few subtle sparkling dew drops that track the exact morphed petal surface!
      if ((cfg.name === 'outer' && i % 2 === 0) || (cfg.name === 'mid' && i % 3 === 1)) {
        const dropU = i % 2 === 0 ? 0.62 : 0.38;
        const dropVIdx = 15; // v ≈ 0.58 along 26 spine steps
        const drop = new THREE.Mesh(dewGeo, dewMat);
        drop.visible = false;
        const { budSpine, halfSpine, openSpine } = geo.userData.spines;
        mesh.userData.dewMeta = {
          drop,
          budP: evalPetalVertex(dropU, dropVIdx, budSpine, cfg.bud, cfg),
          halfP: evalPetalVertex(dropU, dropVIdx, halfSpine, cfg.half, cfg),
          openP: evalPetalVertex(dropU, dropVIdx, openSpine, cfg.open, cfg),
        };
        mesh.add(drop);
      }

      const petalState = {
        layer: cfg.name,
        mesh,
        pivot,
        baseRotZ,
        bloom: 0,
        phase: i * 1.17 + cfg.radius * 18,
        breathSpeed: 0.78 + (i % 3) * 0.14,
        breathAmp: cfg.name === 'sepals' ? 0.02 : cfg.name === 'core' ? 0.016 : 0.025,
      };

      pivot.add(mesh);
      group.add(pivot);
      petalsByLayer[cfg.name].push(petalState);
      allPetals.push(petalState);
    }
  });

  // ── Golden Lotus Heart (Receptacle Pod + Seeds + Animated Wave Stamens) ──
  const podProfile = [
    new THREE.Vector2(0.0, 0.02),
    new THREE.Vector2(0.08, 0.04),
    new THREE.Vector2(0.155, 0.16),
    new THREE.Vector2(0.22, 0.31),
    new THREE.Vector2(0.225, 0.37),
    new THREE.Vector2(0.17, 0.4),
    new THREE.Vector2(0.0, 0.38),
  ];
  const podGeo = trackGeo(new THREE.LatheGeometry(podProfile, 28));
  const podMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe3a84f,
      roughness: 0.38,
      metalness: 0.38,
      emissive: new THREE.Color(0xff9b38),
      emissiveIntensity: 0.18,
    })
  );
  const heartGroup = new THREE.Group();
  lotusGroup.add(heartGroup);

  const podMesh = new THREE.Mesh(podGeo, podMat);
  podMesh.position.y = 0.06;
  heartGroup.add(podMesh);

  // Glowing golden pearl seeds on receptacle crest
  const seedGeo = trackGeo(new THREE.SphereGeometry(0.028, 12, 12));
  const seedMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffeeb8,
      emissive: new THREE.Color(0xffbf58),
      emissiveIntensity: 0.25,
      roughness: 0.2,
      metalness: 0.3,
    })
  );
  const seedPositions = [[0, 0.45, 0]];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    seedPositions.push([Math.cos(a) * 0.1, 0.445, Math.sin(a) * 0.1]);
  }
  const seeds = new THREE.InstancedMesh(seedGeo, seedMat, seedPositions.length);
  const dummy = new THREE.Object3D();
  seedPositions.forEach(([x, y, z], idx) => {
    dummy.position.set(x, y, z);
    dummy.scale.set(1, 0.72, 1);
    dummy.updateMatrix();
    seeds.setMatrixAt(idx, dummy.matrix);
  });

  // Two-tier golden stamen crown fanning out organically in a wave
  const stamenCount = 48;
  const filamentGeo = trackGeo(new THREE.CylinderGeometry(0.0045, 0.0068, 0.3, 6));
  filamentGeo.translate(0, 0.15, 0);
  const filamentMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf7cf86,
      emissive: new THREE.Color(0xe69538),
      emissiveIntensity: 0.16,
      roughness: 0.36,
      metalness: 0.25,
    })
  );
  const antherGeo = trackGeo(new THREE.SphereGeometry(0.016, 8, 8));
  const antherMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfff0c2,
      emissive: new THREE.Color(0xffbf54),
      emissiveIntensity: 0.28,
      roughness: 0.22,
    })
  );

  const filamentInst = new THREE.InstancedMesh(filamentGeo, filamentMat, stamenCount);
  const antherInst = new THREE.InstancedMesh(antherGeo, antherMat, stamenCount);
  const stamenMeta = [];

  for (let i = 0; i < stamenCount; i++) {
    const angle = (i / stamenCount) * Math.PI * 2;
    const isOuter = i % 2 === 0;
    stamenMeta.push({
      angle,
      radius: isOuter ? 0.225 : 0.185,
      tiltClosed: 0.06 + (i % 3) * 0.03,
      tiltOpen: isOuter ? 0.68 : 0.42,
      scale: (isOuter ? 1.04 : 0.86) + (i % 3) * 0.08,
      phase: angle * 2.0 + (isOuter ? 0.4 : 0.0),
    });
  }

  const updateStamens = (spread, t = 0) => {
    stamenMeta.forEach((s, i) => {
      // Subtle living sway on each golden stamen filament once spread
      const wave = Math.sin(t * 1.45 + s.phase) * 0.055 * spread;
      const tilt = THREE.MathUtils.lerp(s.tiltClosed, s.tiltOpen, spread) + wave;
      dummy.position.set(Math.cos(s.angle) * s.radius, 0.18, Math.sin(s.angle) * s.radius);
      dummy.rotation.set(0, -s.angle, 0);
      dummy.rotateZ(-tilt);
      dummy.scale.set(1, s.scale, 1);
      dummy.updateMatrix();
      filamentInst.setMatrixAt(i, dummy.matrix);

      dummy.translateY(0.3 * s.scale);
      dummy.scale.set(1.15, 1.85, 1.15);
      dummy.updateMatrix();
      antherInst.setMatrixAt(i, dummy.matrix);
    });
    filamentInst.instanceMatrix.needsUpdate = true;
    antherInst.instanceMatrix.needsUpdate = true;
  };
  updateStamens(0, 0);
  heartGroup.add(seeds, filamentInst, antherInst);

  // ── Layered Warm Amber + Orchid Halo Sprite ──
  const haloTex = trackTex(
    createGlowTexture([
      [0.0, 'rgba(255, 224, 146, 0.72)'],
      [0.24, 'rgba(248, 168, 92, 0.36)'],
      [0.52, 'rgba(196, 134, 232, 0.16)'],
      [1.0, 'rgba(90, 108, 210, 0.0)'],
    ])
  );
  const haloMat = trackMat(
    new THREE.SpriteMaterial({
      map: haloTex,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const haloSprite = new THREE.Sprite(haloMat);
  haloSprite.position.set(0, 0.56, 0);
  lotusGroup.add(haloSprite);

  // Soft vertical moonlight shaft descending subtly on the bud in Act I
  const shaftTex = trackTex(
    createGlowTexture([
      [0.0, 'rgba(218, 224, 255, 0.24)'],
      [0.45, 'rgba(152, 168, 240, 0.1)'],
      [1.0, 'rgba(80, 100, 190, 0.0)'],
    ])
  );
  const shaftMat = trackMat(
    new THREE.SpriteMaterial({
      map: shaftTex,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const shaftSprite = new THREE.Sprite(shaftMat);
  shaftSprite.position.set(0, 1.55, -0.35);
  shaftSprite.scale.set(2.4, 5.2, 1);
  scene.add(shaftSprite);

  // ── Graceful Stem anchored seamlessly into the dark midnight pond ──
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.02, 0),
    new THREE.Vector3(0.03, -0.28, -0.02),
    new THREE.Vector3(-0.02, -0.58, 0.01),
    new THREE.Vector3(0.0, -0.84, 0.0),
  ]);
  const stemGeo = trackGeo(new THREE.TubeGeometry(stemCurve, 18, 0.052, 10, false));
  const stemMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x163f4c,
      roughness: 0.62,
      metalness: 0.08,
    })
  );
  const stemMesh = new THREE.Mesh(stemGeo, stemMat);
  lotusGroup.add(stemMesh);

  // Small calyx receptacle collar connecting stem smoothly into sepal ring
  const collarGeo = trackGeo(new THREE.LatheGeometry([
    new THREE.Vector2(0.048, -0.08),
    new THREE.Vector2(0.16, -0.06),
    new THREE.Vector2(0.28, -0.02),
    new THREE.Vector2(0.26, 0.04),
  ], 20));
  const collarMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x123240,
      roughness: 0.62,
      metalness: 0.05,
    })
  );
  lotusGroup.add(new THREE.Mesh(collarGeo, collarMat));

  // ── Grounded Midnight Lily Pads (rich emerald-teal contrast on dark water) ──
  const padMap = trackTex(createLilyPadMaps());
  const padMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: padMap,
      roughness: 0.42,
      metalness: 0.04,
      clearcoat: 0.35,
      clearcoatRoughness: 0.32,
      emissive: new THREE.Color(0x0a2634),
      emissiveIntensity: 0.35,
      side: THREE.DoubleSide,
    })
  );

  const lilyPads = [];
  const padSpecs = [
    { r: 1.05, x: -1.35, z: -0.9, y: -0.68, rot: 0.6, notchStart: 0.14 },
    { r: 0.92, x: 1.38, z: -0.68, y: -0.69, rot: -2.1, notchStart: 0.14 },
    { r: 0.72, x: 0.96, z: 1.12, y: -0.7, rot: 2.3, notchStart: 0.16 },
  ];
  padSpecs.forEach((p, idx) => {
    const geo = trackGeo(new THREE.CircleGeometry(p.r, 32, p.notchStart, Math.PI * 2 - p.notchStart * 2));
    // Re-center planar UV around (0.5, 0.5)
    const mesh = new THREE.Mesh(geo, padMat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.rotation.z = p.rot;
    mesh.position.set(p.x, p.y, p.z);
    scene.add(mesh);
    lilyPads.push({ mesh, baseY: p.y, baseRot: p.rot, phase: idx * 2.1 });
  });

  // ── Small Companion Closed Bud (tucked cleanly inside frame!) ──
  const budGroup = new THREE.Group();
  budGroup.position.set(-0.98, -0.44, -0.56);
  budGroup.rotation.z = 0.2;
  budGroup.rotation.x = 0.1;
  budGroup.scale.setScalar(0.46);
  const budGeo = trackGeo(createPetalGeometry(layerConfigs[1]));
  const budSepalGeo = trackGeo(createPetalGeometry(layerConfigs[0]));
  for (let i = 0; i < 6; i++) {
    const pm = new THREE.Mesh(budGeo, layerMats.outer);
    const piv = new THREE.Group();
    piv.rotation.y = (i / 6) * Math.PI * 2;
    pm.position.set(0, -0.01, 0.19 + (i % 2 === 0 ? 0.008 : -0.008));
    applyBezierMorph(pm, 0.0);
    piv.add(pm);
    budGroup.add(piv);

    const sm = new THREE.Mesh(budSepalGeo, layerMats.sepals);
    const spiv = new THREE.Group();
    spiv.rotation.y = (i / 6) * Math.PI * 2 + Math.PI / 6;
    sm.position.set(0, -0.05, 0.26);
    applyBezierMorph(sm, 0.04);
    spiv.add(sm);
    budGroup.add(spiv);
  }
  const budStem = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.036, 0.044, 0.56, 8)),
    stemMat
  );
  budStem.position.y = -0.28;
  budGroup.add(budStem);
  scene.add(budGroup);

  // ── Distant Crescent Moon & Soft Twilight Horizon Mist ──
  const moonTex = trackTex(createCrescentMoonTexture());
  const moonSprite = new THREE.Sprite(
    trackMat(
      new THREE.SpriteMaterial({
        map: moonTex,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
      })
    )
  );
  moonSprite.position.set(1.55, 2.35, -8.5);
  moonSprite.scale.set(2.35, 2.35, 1);
  scene.add(moonSprite);

  const horizonGlowTex = trackTex(
    createGlowTexture([
      [0.0, 'rgba(138, 118, 224, 0.22)'],
      [0.42, 'rgba(56, 86, 178, 0.14)'],
      [1.0, 'rgba(4, 7, 19, 0.0)'],
    ])
  );
  const horizonMist = new THREE.Sprite(
    trackMat(
      new THREE.SpriteMaterial({
        map: horizonGlowTex,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    )
  );
  horizonMist.position.set(0, 0.35, -7.8);
  horizonMist.scale.set(11.5, 4.4, 1);
  scene.add(horizonMist);

  // ── Reflective GLSL Midnight Water Surface (replaces static gradient disc) ──
  const waterMat = trackMat(createReflectiveWaterMaterial());
  const waterPlane = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(9.6, 9.6)), waterMat);
  waterPlane.rotation.x = -Math.PI / 2;
  waterPlane.position.y = -0.715;
  scene.add(waterPlane);

  // Floating translucent orchid/champagne drifting petals for cinematic depth
  const driftPetalGeo = trackGeo(createTinyDriftingPetalGeometry());
  const driftPetalMatA = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xf4c8eb,
      transparent: true,
      opacity: 0.52,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  const driftPetalMatB = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xfbe2b2,
      transparent: true,
      opacity: 0.48,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  const driftingPetals = Array.from({ length: 7 }, (_, i) => {
    const mesh = new THREE.Mesh(driftPetalGeo, i % 2 === 0 ? driftPetalMatA : driftPetalMatB);
    mesh.scale.setScalar(0.85 + (i % 3) * 0.32);
    scene.add(mesh);
    return {
      mesh,
      radius: 1.35 + (i % 4) * 0.45,
      speed: 0.14 + (i % 3) * 0.05,
      phase: i * 1.15,
      yBase: 0.35 + (i % 4) * 0.45,
      fallAmp: 0.55 + (i % 2) * 0.25,
    };
  });

  // Soft golden flash dive state for seamless Next-button camera entry
  const exitState = { active: false, dive: 0 };

  // ── Deep Starfield ──
  const starCount = 210;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    starPos[i * 3] = (Math.random() - 0.5) * 20;
    starPos[i * 3 + 1] = (Math.random() - 0.32) * 13;
    starPos[i * 3 + 2] = -3.8 - Math.random() * 14;
  }
  const starGeo = trackGeo(new THREE.BufferGeometry());
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starDotTex = trackTex(
    createGlowTexture([
      [0.0, 'rgba(255, 248, 232, 1.0)'],
      [0.42, 'rgba(202, 212, 255, 0.55)'],
      [1.0, 'rgba(136, 162, 255, 0.0)'],
    ])
  );
  const starMat = trackMat(
    new THREE.PointsMaterial({
      map: starDotTex,
      size: 0.14,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    })
  );
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // ── Layer A: Rising Golden Helix Pollen Motes ──
  const pollenCount = 86;
  const pollenPos = new Float32Array(pollenCount * 3);
  const pollenPhase = new Float32Array(pollenCount);
  const pollenSpeed = new Float32Array(pollenCount);
  const pollenRadius = new Float32Array(pollenCount);
  for (let i = 0; i < pollenCount; i++) {
    pollenPhase[i] = Math.random();
    pollenSpeed[i] = 0.06 + Math.random() * 0.095;
    pollenRadius[i] = 0.09 + Math.random() * 0.78;
  }
  const pollenGeo = trackGeo(new THREE.BufferGeometry());
  pollenGeo.setAttribute('position', new THREE.BufferAttribute(pollenPos, 3));
  const pollenTex = trackTex(
    createGlowTexture([
      [0.0, 'rgba(255, 240, 188, 1.0)'],
      [0.4, 'rgba(248, 188, 102, 0.55)'],
      [1.0, 'rgba(196, 146, 238, 0.0)'],
    ])
  );
  const pollenMat = trackMat(
    new THREE.PointsMaterial({
      map: pollenTex,
      size: 0.115,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    })
  );
  const pollen = new THREE.Points(pollenGeo, pollenMat);
  lotusGroup.add(pollen);

  // ── Layer B: Ambient Twilight Fireflies (soft orchid-blue floating bokeh) ──
  const fireflyCount = 24;
  const fireflyPos = new Float32Array(fireflyCount * 3);
  const fireflySeed = Array.from({ length: fireflyCount }, (_, i) => ({
    r: 1.5 + (i % 5) * 0.42,
    y: -0.25 + (i % 7) * 0.34,
    speed: 0.18 + (i % 4) * 0.06,
    phase: i * 1.618,
  }));
  const fireflyGeo = trackGeo(new THREE.BufferGeometry());
  fireflyGeo.setAttribute('position', new THREE.BufferAttribute(fireflyPos, 3));
  const fireflyTex = trackTex(
    createGlowTexture([
      [0.0, 'rgba(232, 212, 255, 0.95)'],
      [0.4, 'rgba(156, 186, 255, 0.48)'],
      [1.0, 'rgba(92, 120, 235, 0.0)'],
    ])
  );
  const fireflyMat = trackMat(
    new THREE.PointsMaterial({
      map: fireflyTex,
      size: 0.18,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    })
  );
  const fireflies = new THREE.Points(fireflyGeo, fireflyMat);
  scene.add(fireflies);

  // ── Master GSAP Animation State (including strict sequential layer visibility scales) ──
  const animState = {
    stamenSpread: 0,
    coreGlow: 0,
    pollenAlpha: 0,
    rippleAlpha: 0,
    shaftAlpha: 0.58,
    shimmerBoost: 0,
    dewVisibility: 0,
    lotusScale: 0.84,
    lotusY: -0.06,
    lotusRotY: -0.7,
    breathActive: 0,
    heartScale: 0.01,
  };
  const layerScale = {
    sepals: 1.0,
    outer: 1.0,
    mid: 0.01,
    inner: 0.01,
    core: 0.01,
  };

  // Smooth interactive pointer parallax & tap light wave
  const pointer = { targetX: 0, targetY: 0, x: 0, y: 0 };
  const onPointerMove = (e) => {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.targetX = (((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1) * 0.42;
    pointer.targetY = (((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1) * 0.25;
  };
  const onPointerLeave = () => {
    pointer.targetX = 0;
    pointer.targetY = 0;
  };

  const triggerShimmer = () => {
    // Heart sparkle burst
    gsap.fromTo(
      animState,
      { shimmerBoost: 0.9 },
      { shimmerBoost: 0, duration: 1.5, ease: 'power2.out', overwrite: 'auto' }
    );
    // Radial golden wave rippling from core -> inner -> mid -> outer -> sepals!
    ['core', 'inner', 'mid', 'outer', 'sepals'].forEach((name, idx) => {
      gsap.fromTo(
        layerGlowEnergy,
        { [name]: 0 },
        {
          [name]: 0.58 - idx * 0.08,
          duration: 0.35,
          delay: idx * 0.09,
          yoyo: true,
          repeat: 1,
          ease: 'sine.inOut',
          overwrite: 'auto',
        }
      );
    });
    // Expanding GLSL pond ripple ring on tap
    gsap.fromTo(
      waterMat.uniforms.uTapTime,
      { value: 0.02 },
      { value: 1.05, duration: 2.1, ease: 'power1.out', overwrite: 'auto' }
    );
    gsap.fromTo(
      waterMat.uniforms.uTapStrength,
      { value: 1.0 },
      { value: 0.0, duration: 2.1, ease: 'power2.out', overwrite: 'auto' }
    );
  };

  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('pointerleave', onPointerLeave);
  renderer.domElement.addEventListener('pointerdown', triggerShimmer);

  // ── Choreographed 4-Act GSAP Timeline (~8.2s) ──
  const buildTimeline = () => {
    const tl = gsap.timeline({
      onUpdate: () => {
        if (onBloomProgress) onBloomProgress(tl.progress());
      },
      onComplete: () => {
        if (onBloomComplete) onBloomComplete();
      },
    });

    // Reset all petal poses, sequential layer scales, glow energies & camera cleanly
    allPetals.forEach((p) => {
      p.bloom = 0;
      applyBezierMorph(p.mesh, 0);
    });
    Object.keys(layerGlowEnergy).forEach((k) => {
      layerGlowEnergy[k] = 0;
    });
    // Start ONLY outermost sepals & indigo teardrop bud visible; inner layers emerge one by one!
    Object.assign(layerScale, {
      sepals: 1.0,
      outer: 1.0,
      mid: 0.001,
      inner: 0.001,
      core: 0.001,
    });
    Object.assign(animState, {
      stamenSpread: 0,
      coreGlow: 0,
      pollenAlpha: 0,
      rippleAlpha: 0,
      shaftAlpha: 0.58,
      shimmerBoost: 0,
      dewVisibility: 0,
      lotusScale: 0.84,
      lotusY: -0.06,
      lotusRotY: -0.7,
      breathActive: 0,
      heartScale: 0.001,
    });
    camState.progress = 0;
    camState.lookY = 0.34;
    camState.orbitYaw = -0.32;
    exitState.active = false;
    exitState.dive = 0;
    waterMat.uniforms.uTapStrength.value = 0;
    waterMat.uniforms.uTapTime.value = 0;
    updateStamens(0, 0);

    // Act I (0.0 – 1.8s): Clean plump closed bud rises gracefully on the pond
    tl.to(
      animState,
      {
        lotusScale: 0.98,
        lotusY: 0.08,
        lotusRotY: 0.08,
        rippleAlpha: 0.85,
        duration: 2.0,
        ease: 'power2.out',
      },
      0.0
    );

    // Act II (strict onion-peel sequential reveal — each inner layer emerges only as the previous opens!)
    tl.to(layerScale, { mid: 1, duration: 1.15, ease: 'power2.out' }, 1.65);
    tl.to(layerScale, { inner: 1, duration: 1.1, ease: 'power2.out' }, 3.0);
    tl.to(layerScale, { core: 1, duration: 1.0, ease: 'power2.out' }, 4.25);
    tl.to(animState, { heartScale: 1, duration: 0.95, ease: 'back.out(1.2)' }, 4.95);

    const layerSchedule = [
      { name: 'sepals', start: 0.85, stagger: 0.12, dur: 2.15, ease: 'power2.inOut' },
      { name: 'outer', start: 1.55, stagger: 0.11, dur: 2.6, ease: 'power2.inOut' },
      { name: 'mid', start: 2.85, stagger: 0.09, dur: 2.55, ease: 'power2.inOut' },
      { name: 'inner', start: 4.15, stagger: 0.09, dur: 2.3, ease: 'power2.inOut' },
      { name: 'core', start: 5.15, stagger: 0.08, dur: 2.05, ease: 'sine.inOut' },
    ];

    layerSchedule.forEach(({ name, start, stagger, dur, ease }) => {
      const list = petalsByLayer[name];
      const order = list
        .map((_, idx) => idx)
        .sort((a, b) => ((a * 137.508) % 360) - ((b * 137.508) % 360));
      order.forEach((petalIdx, step) => {
        const petal = list[petalIdx];
        tl.to(
          petal,
          {
            bloom: 1,
            duration: dur,
            ease,
          },
          start + step * stagger
        );
      });
    });

    // Act III (4.9 – 7.8s): Golden heart awakens + warm glow sweeps outward!
    tl.to(
      animState,
      {
        stamenSpread: 1,
        coreGlow: 1,
        dewVisibility: 1,
        shaftAlpha: 0.2,
        duration: 2.6,
        ease: 'power2.out',
      },
      4.95
    );

    ['core', 'inner', 'mid', 'outer', 'sepals'].forEach((name, idx) => {
      tl.to(
        layerGlowEnergy,
        {
          [name]: 0.34 - idx * 0.055,
          duration: 1.4,
          ease: 'sine.inOut',
        },
        5.05 + idx * 0.24
      );
    });

    tl.to(animState, { pollenAlpha: 0.94, duration: 2.2, ease: 'power1.out' }, 5.15);

    tl.to(
      camState,
      {
        progress: 1,
        lookY: 0.04,
        orbitYaw: 0.12,
        duration: 6.8,
        ease: 'power2.inOut',
      },
      0.9
    );

    // Act IV (6.8s+): Living gentle breath
    tl.to(animState, { breathActive: 1, duration: 1.8, ease: 'sine.inOut' }, 6.8);

    return tl;
  };

  let timeline = buildTimeline();

  // ── Resize Handling ──
  const handleResize = () => {
    const w = Math.max(container.clientWidth, 1);
    const h = Math.max(container.clientHeight, 1);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  const resizeObserver = new ResizeObserver(handleResize);
  resizeObserver.observe(container);

  // ── Living Frame Loop (THREE.Timer) ──
  const timer = new THREE.Timer();
  timer.connect(document);

  const animate = () => {
    timer.update();
    const dt = Math.min(timer.getDelta(), 0.05);
    const t = timer.getElapsed();

    pointer.x = THREE.MathUtils.damp(pointer.x, pointer.targetX, 3.0, dt);
    pointer.y = THREE.MathUtils.damp(pointer.y, pointer.targetY, 3.0, dt);

    // Gentle living lotus buoyancy + slow meditative spin
    lotusGroup.scale.setScalar(animState.lotusScale * (1 + Math.sin(t * 0.85) * 0.011));
    lotusGroup.position.y = animState.lotusY + Math.sin(t * 0.68) * 0.032;
    lotusGroup.rotation.y = animState.lotusRotY + t * 0.075;
    lotusGroup.rotation.x = Math.sin(t * 0.45) * 0.022;
    lotusGroup.rotation.z = Math.cos(t * 0.38) * 0.018;

    // Apply sequential layer emergence scales (hidden completely until previous layer begins opening!)
    Object.keys(layerGroups).forEach((name) => {
      const s = layerScale[name];
      const g = layerGroups[name];
      g.visible = s > 0.02;
      if (g.visible) g.scale.setScalar(s);
    });
    heartGroup.visible = animState.heartScale > 0.02;
    if (heartGroup.visible) heartGroup.scale.setScalar(animState.heartScale);

    // Apply per-petal Bezier morph + delicate individual living breath + surface-locked dew drops
    for (let i = 0; i < allPetals.length; i++) {
      const p = allPetals[i];
      const breath = Math.sin(t * p.breathSpeed + p.phase) * p.breathAmp * animState.breathActive;
      const b = p.bloom + breath;
      applyBezierMorph(p.mesh, b);
      p.mesh.rotation.z = p.baseRotZ + Math.cos(t * 0.65 + p.phase) * 0.016 * animState.breathActive;
      const dm = p.mesh.userData.dewMeta;
      if (dm) {
        const s = Math.max(0.001, animState.dewVisibility * Math.min(1, p.bloom * 1.4));
        dm.drop.visible = s > 0.05;
        if (dm.drop.visible) {
          const bc = Math.max(0, Math.min(1.06, b));
          const w0 = (1 - bc) * (1 - bc);
          const w1 = 2 * bc * (1 - bc);
          const w2 = bc * bc;
          dm.drop.position.set(
            w0 * dm.budP[0] + w1 * dm.halfP[0] + w2 * dm.openP[0],
            w0 * dm.budP[1] + w1 * dm.halfP[1] + w2 * dm.openP[1],
            w0 * dm.budP[2] + w1 * dm.halfP[2] + w2 * dm.openP[2] - 0.012
          );
          dm.drop.scale.set(s, s * 0.72, s * 1.12);
        }
      }
    }

    // Gentle floating lily pads & companion bud bobbing on water
    for (let i = 0; i < lilyPads.length; i++) {
      const lp = lilyPads[i];
      lp.mesh.position.y = lp.baseY + Math.sin(t * 0.62 + lp.phase) * 0.018;
      lp.mesh.rotation.z = lp.baseRot + Math.sin(t * 0.25 + lp.phase) * 0.025;
    }
    budGroup.position.y = -0.45 + Math.sin(t * 0.74 + 1.2) * 0.022;
    budGroup.rotation.z = 0.22 + Math.sin(t * 0.55) * 0.02;

    // Animated golden heart light, halo, emissive layer wave & moonlight shaft
    const glow = animState.coreGlow + animState.shimmerBoost * 0.4;
    const heartbeat = 1 + Math.sin(t * 1.9) * 0.08;
    coreLight.intensity = 5.4 * glow * heartbeat;
    haloMat.opacity = Math.min(0.56, 0.44 * glow * heartbeat);
    const haloScale = 0.62 + glow * 1.38 + Math.sin(t * 1.65) * 0.07;
    haloSprite.scale.set(haloScale, haloScale, 1);

    shaftMat.opacity = animState.shaftAlpha * (0.85 + Math.sin(t * 0.9) * 0.15);

    // Push per-layer subsurface glow wave into materials
    Object.keys(layerMats).forEach((name) => {
      layerMats[name].emissiveIntensity =
        layerEmissiveBase[name] + layerGlowEnergy[name] * heartbeat;
    });

    podMat.emissiveIntensity = 0.18 + glow * 0.55;
    seedMat.emissiveIntensity = 0.25 + glow * 1.05;
    antherMat.emissiveIntensity = 0.26 + glow * 0.9;
    filamentMat.emissiveIntensity = 0.16 + glow * 0.42;

    // Animate golden stamen wave
    updateStamens(animState.stamenSpread, t);

    // Update reflective GLSL pond uniforms synced with lotus bloom glow
    waterMat.uniforms.uTime.value = t;
    waterMat.uniforms.uGlow.value = glow * heartbeat;
    waterMat.uniforms.uRippleAlpha.value = animState.rippleAlpha;

    // Gentle floating drifting petals arcing lazily through moonlit air
    for (let i = 0; i < driftingPetals.length; i++) {
      const dp = driftingPetals[i];
      const ang = dp.phase + t * dp.speed;
      dp.mesh.position.set(
        Math.cos(ang) * dp.radius,
        dp.yBase + Math.sin(t * 0.55 + dp.phase) * dp.fallAmp,
        Math.sin(ang) * dp.radius - 0.15
      );
      dp.mesh.rotation.set(
        Math.sin(t * 0.8 + dp.phase) * 0.9,
        t * 0.45 + dp.phase,
        Math.cos(t * 0.65 + dp.phase) * 0.7
      );
    }

    // Distant crescent moon subtle glow drift
    moonSprite.position.x = 1.55 - pointer.x * 0.32;
    moonSprite.position.y = 2.35 + Math.sin(t * 0.25) * 0.05 + pointer.y * 0.18;

    // Rising swirling golden pollen motes
    const posArr = pollenGeo.attributes.position.array;
    const boost = 1 + animState.shimmerBoost * 1.8;
    for (let i = 0; i < pollenCount; i++) {
      pollenPhase[i] = (pollenPhase[i] + pollenSpeed[i] * dt * boost) % 1;
      const p = pollenPhase[i];
      const swirl = p * 3.2 + t * 0.42 + i * 0.7;
      const r = pollenRadius[i] * (0.42 + p * 1.08);
      posArr[i * 3] = Math.cos(swirl) * r;
      posArr[i * 3 + 1] = 0.34 + p * 2.9;
      posArr[i * 3 + 2] = Math.sin(swirl) * r;
    }
    pollenGeo.attributes.position.needsUpdate = true;
    pollenMat.opacity = Math.min(1, animState.pollenAlpha * (0.88 + animState.shimmerBoost * 0.3));

    // Drifting ambient twilight fireflies
    const ffArr = fireflyGeo.attributes.position.array;
    for (let i = 0; i < fireflyCount; i++) {
      const s = fireflySeed[i];
      const a = s.phase + t * s.speed * 0.35;
      ffArr[i * 3] = Math.cos(a) * s.r;
      ffArr[i * 3 + 1] = s.y + Math.sin(t * s.speed * 2.2 + s.phase) * 0.24;
      ffArr[i * 3 + 2] = Math.sin(a) * s.r - 0.3;
    }
    fireflyGeo.attributes.position.needsUpdate = true;
    fireflyMat.opacity = 0.46 + Math.sin(t * 1.15) * 0.14;

    // Twinkling sky drift
    stars.rotation.y = t * 0.01;
    starMat.opacity = 0.65 + Math.sin(t * 1.05) * 0.1;

    // Responsive orbiting camera + gentle pointer parallax + Next dive-into-heart transition
    const pose = computeCameraPose(camera.aspect);
    const diveScale = 1 - exitState.dive * 0.82;
    const yaw = camState.orbitYaw + pointer.x * 0.52 * (1 - exitState.dive);
    const camY = THREE.MathUtils.lerp(pose.y - pointer.y * 0.52, 0.72, exitState.dive);
    camera.position.set(
      Math.sin(yaw) * pose.dist * diveScale,
      camY,
      Math.cos(yaw) * pose.dist * diveScale
    );
    camera.lookAt(0, THREE.MathUtils.lerp(camState.lookY, 0.42, exitState.dive), 0);

    renderer.render(scene, camera);
  };

  renderer.setAnimationLoop(animate);

  return {
    restart() {
      if (timeline) timeline.kill();
      timeline = buildTimeline();
    },
    triggerShimmer,
    diveIntoHeart(onComplete) {
      if (exitState.active) return;
      exitState.active = true;
      if (timeline) timeline.pause();
      gsap.to(animState, {
        shimmerBoost: 1.4,
        duration: 0.78,
        ease: 'power2.in',
      });
      gsap.to(exitState, {
        dive: 1,
        duration: 0.82,
        ease: 'power2.inOut',
        onComplete: () => {
          if (onComplete) onComplete();
        },
      });
    },
    dispose() {
      if (timeline) timeline.kill();
      resizeObserver.disconnect();
      renderer.setAnimationLoop(null);
      timer.dispose();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('pointerdown', triggerShimmer);

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
