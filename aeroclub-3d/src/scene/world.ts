import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { clamp, damp, lerp, makeCanvasTexture, mulberry32, roundRect } from "./utils";

export type TimePreset = "day" | "sunset";
export type Quality = "high" | "medium" | "low";

interface Mood {
  sunDir: THREE.Vector3;
  skyZenith: THREE.Color;
  skyMid: THREE.Color;
  skyHorizon: THREE.Color;
  sunColor: THREE.Color;
  sunIntensity: number;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  hemiIntensity: number;
  fogColor: THREE.Color;
  fogDensity: number;
  exposure: number;
  glowColor: THREE.Color;
  glowOpacity: number;
  glowScale: number;
}

const DAY: Mood = {
  sunDir: new THREE.Vector3().setFromSphericalCoords(1, Math.PI / 2 - 0.56, 0.66),
  skyZenith: new THREE.Color(0x1d59a6),
  skyMid: new THREE.Color(0x5f96d4),
  skyHorizon: new THREE.Color(0xd2e4f1),
  sunColor: new THREE.Color(0xfff1de),
  sunIntensity: 5.1,
  hemiSky: new THREE.Color(0xbbd8f3),
  hemiGround: new THREE.Color(0x8c9387),
  hemiIntensity: 1.5,
  fogColor: new THREE.Color(0xc2d6e6),
  fogDensity: 0.00011,
  exposure: 0.5,
  glowColor: new THREE.Color(0xfff2d8),
  glowOpacity: 0.42,
  glowScale: 900,
};

const SUNSET: Mood = {
  sunDir: new THREE.Vector3().setFromSphericalCoords(1, Math.PI / 2 - 0.17, -2.0),
  skyZenith: new THREE.Color(0x2b3a74),
  skyMid: new THREE.Color(0xb55e68),
  skyHorizon: new THREE.Color(0xf6b47a),
  sunColor: new THREE.Color(0xffab62),
  sunIntensity: 5.2,
  hemiSky: new THREE.Color(0xffc29a),
  hemiGround: new THREE.Color(0x84736a),
  hemiIntensity: 1.5,
  fogColor: new THREE.Color(0xdfa27c),
  fogDensity: 0.00014,
  exposure: 0.58,
  glowColor: new THREE.Color(0xffb070),
  glowOpacity: 0.95,
  glowScale: 1700,
};

function cloneMood(m: Mood): Mood {
  return {
    ...m,
    sunDir: m.sunDir.clone(),
    skyZenith: m.skyZenith.clone(),
    skyMid: m.skyMid.clone(),
    skyHorizon: m.skyHorizon.clone(),
    sunColor: m.sunColor.clone(),
    hemiSky: m.hemiSky.clone(),
    hemiGround: m.hemiGround.clone(),
    fogColor: m.fogColor.clone(),
    glowColor: m.glowColor.clone(),
  };
}

function makeGrassTexture() {
  return makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      const rnd = mulberry32(11);
      ctx.fillStyle = "#55702f";
      ctx.fillRect(0, 0, w, h);
      // large tonal patches
      for (let i = 0; i < 70; i++) {
        const x = rnd() * w;
        const y = rnd() * h;
        const r = 30 + rnd() * 90;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        const hue = rnd();
        g.addColorStop(0, hue > 0.5 ? "rgba(104,128,56,0.35)" : "rgba(60,86,36,0.32)");
        g.addColorStop(1, "rgba(80,105,45,0)");
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
      // blades / speckle
      for (let i = 0; i < 9000; i++) {
        const x = rnd() * w;
        const y = rnd() * h;
        const l = 3 + rnd() * 7;
        const t = rnd();
        ctx.strokeStyle =
          t > 0.66
            ? "rgba(132,155,74,0.55)"
            : t > 0.33
              ? "rgba(72,98,40,0.55)"
              : "rgba(46,68,28,0.5)";
        ctx.lineWidth = 0.8 + rnd();
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + (rnd() - 0.5) * 3, y - l);
        ctx.stroke();
      }
    },
    { repeat: [140, 140], anisotropy: 8 },
  );
}

function makeRunwayTexture() {
  return makeCanvasTexture(
    512,
    2048,
    (ctx, w, h) => {
      const rnd = mulberry32(21);
      ctx.fillStyle = "#2c3134";
      ctx.fillRect(0, 0, w, h);
      // asphalt grain
      for (let i = 0; i < 14000; i++) {
        const v = 35 + Math.floor(rnd() * 30);
        ctx.fillStyle = `rgba(${v},${v + 2},${v + 4},${0.15 + rnd() * 0.25})`;
        const s = 1 + rnd() * 3;
        ctx.fillRect(rnd() * w, rnd() * h, s, s);
      }
      // tire marks near touchdown zones
      for (let i = 0; i < 90; i++) {
        const cx = w * (0.3 + rnd() * 0.4);
        const cy = rnd() < 0.5 ? h * (0.1 + rnd() * 0.13) : h * (0.77 + rnd() * 0.15);
        ctx.strokeStyle = "rgba(12,13,14,0.25)";
        ctx.lineWidth = 2 + rnd() * 3;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + (rnd() - 0.5) * 10, cy + 60 + rnd() * 120);
        ctx.stroke();
      }
      // edge lines
      ctx.fillStyle = "rgba(236,238,236,0.85)";
      ctx.fillRect(22, 0, 12, h);
      ctx.fillRect(w - 34, 0, 12, h);
      // centerline dashes
      for (let y = 120; y < h - 120; y += 170) {
        ctx.fillRect(w / 2 - 7, y, 14, 88);
      }
      // threshold piano keys
      const keys = (yStart: number) => {
        for (let i = 0; i < 6; i++) {
          ctx.fillRect(70 + i * 66, yStart, 34, 120);
          ctx.fillRect(70 + i * 66, yStart + 0, 34, 120);
        }
      };
      keys(40);
      keys(h - 160);
      // runway numbers hint (simple block marks)
      ctx.fillStyle = "rgba(236,238,236,0.75)";
      ctx.fillRect(w / 2 - 48, 190, 96, 16);
      ctx.fillRect(w / 2 - 48, h - 206, 96, 16);
    },
    { repeat: [1, 1], anisotropy: 16 },
  );
}

function makeApronTexture() {
  return makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      const rnd = mulberry32(31);
      ctx.fillStyle = "#737773";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) {
        const v = 90 + Math.floor(rnd() * 50);
        ctx.fillStyle = `rgba(${v},${v + 2},${v},${0.12 + rnd() * 0.2})`;
        ctx.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 3);
      }
      // slab joints
      ctx.strokeStyle = "rgba(35,38,36,0.5)";
      ctx.lineWidth = 3;
      for (let i = 0; i <= 4; i++) {
        ctx.beginPath();
        ctx.moveTo((i * w) / 4, 0);
        ctx.lineTo((i * w) / 4, h);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, (i * h) / 4);
        ctx.lineTo(w, (i * h) / 4);
        ctx.stroke();
      }
      // stains
      for (let i = 0; i < 24; i++) {
        const x = rnd() * w;
        const y = rnd() * h;
        const r = 10 + rnd() * 40;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, "rgba(30,32,30,0.25)");
        g.addColorStop(1, "rgba(30,32,30,0)");
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
    },
    { repeat: [3, 3], anisotropy: 8 },
  );
}

function makeCorrugatedTexture() {
  return makeCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      for (let x = 0; x < w; x++) {
        const s = Math.sin((x / 256) * Math.PI * 2 * 16);
        const c = 112 + s * 16;
        ctx.fillStyle = `rgb(${c - 6},${c + 4},${c + 2})`;
        ctx.fillRect(x, 0, 1, h);
      }
      const rnd = mulberry32(41);
      for (let i = 0; i < 50; i++) {
        ctx.fillStyle = `rgba(60,52,40,${0.03 + rnd() * 0.06})`;
        ctx.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 8, 10 + rnd() * 40);
      }
    },
    { repeat: [0.13, 0.13], anisotropy: 8 },
  );
}

function makeWindowTexture() {
  return makeCanvasTexture(512, 256, (ctx, w, h) => {
    ctx.fillStyle = "#d8d6cd";
    ctx.fillRect(0, 0, w, h);
    // horizontal siding
    for (let y = 0; y < h; y += 18) {
      ctx.fillStyle = "rgba(70,70,60,0.16)";
      ctx.fillRect(0, y, w, 2);
    }
    // windows
    for (let i = 0; i < 5; i++) {
      const x = 42 + i * 92;
      ctx.fillStyle = "#1c2c38";
      roundRect(ctx, x, 78, 58, 78, 4);
      ctx.fill();
      ctx.fillStyle = "rgba(150,195,225,0.28)";
      ctx.fillRect(x + 4, 82, 18, 70);
      ctx.strokeStyle = "#e9e6dc";
      ctx.lineWidth = 4;
      ctx.strokeRect(x, 78, 58, 78);
    }
  });
}

function makeCloudTexture(seed = 51) {
  return makeCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      const rnd = mulberry32(seed);
      ctx.clearRect(0, 0, w, h);
      const puffs = 22;
      for (let i = 0; i < puffs; i++) {
        const a = rnd() * Math.PI * 2;
        const d = Math.pow(rnd(), 0.7) * 62;
        const x = w / 2 + Math.cos(a) * d * 1.15;
        const y = h / 2 + Math.sin(a) * d * 0.62;
        const r = 26 + rnd() * 42;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, "rgba(255,255,255,0.5)");
        g.addColorStop(0.55, "rgba(255,255,255,0.22)");
        g.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
      // fade edges to guarantee transparency
      const img = ctx.getImageData(0, 0, w, h);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const dx = (x - w / 2) / (w / 2);
          const dy = (y - h / 2) / (h / 2);
          const edge = Math.max(0, 1 - Math.pow(Math.max(Math.abs(dx), Math.abs(dy)), 6));
          const idx = (y * w + x) * 4 + 3;
          img.data[idx] = Math.round(img.data[idx] * edge);
        }
      }
      ctx.putImageData(img, 0, 0);
    },
    { wrap: false },
  );
}

function makeGlowTexture() {
  return makeCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(0.18, "rgba(255,255,255,0.65)");
      g.addColorStop(0.45, "rgba(255,255,255,0.16)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    },
    { wrap: false },
  );
}

function makeGrassBladeTexture() {
  return makeCanvasTexture(
    64,
    128,
    (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const rnd = mulberry32(61);
      for (let i = 0; i < 16; i++) {
        const x = 6 + rnd() * (w - 12);
        const top = 10 + rnd() * 50;
        const bend = (rnd() - 0.5) * 22;
        ctx.strokeStyle = ["#5d7c33", "#70903c", "#496628", "#84a24c"][i % 4];
        ctx.lineWidth = 2.5 + rnd() * 1.5;
        ctx.beginPath();
        ctx.moveTo(x, h);
        ctx.quadraticCurveTo(x + bend * 0.3, (h + top) / 2, x + bend, top);
        ctx.stroke();
      }
    },
    { wrap: false },
  );
}

/** Instanced billboard puffs — one draw call for all clouds. */
class CloudField {
  mesh: THREE.Mesh;
  private offsets: number[] = [];
  private scales: number[] = [];
  private opacities: number[] = [];
  private shades: number[] = [];
  private material: THREE.ShaderMaterial;

  constructor(quality: Quality, coverage: number) {
    const rnd = mulberry32(77);
    const tex = makeCloudTexture();
    const addPuffs = (
      cx: number,
      cy: number,
      cz: number,
      count: number,
      spread: number,
      sizeMin: number,
      sizeMax: number,
      opacity: number,
      flat = 0.42,
    ) => {
      for (let i = 0; i < count; i++) {
        const a = rnd() * Math.PI * 2;
        const d = Math.pow(rnd(), 0.6) * spread;
        this.offsets.push(cx + Math.cos(a) * d, cy + (rnd() - 0.5) * spread * 0.3, cz + Math.sin(a) * d);
        const s = sizeMin + rnd() * (sizeMax - sizeMin);
        this.scales.push(s, s * (flat + rnd() * 0.16));
        this.opacities.push(opacity * (0.7 + rnd() * 0.3));
        this.shades.push(0.82 + rnd() * 0.2);
      }
    };

    const mult = quality === "low" ? 0.42 : quality === "medium" ? 0.72 : 1;

    // Thin distant cloud bank near the horizon (kept sparse so the sky stays blue)
    const ringCount = Math.round(9 * mult);
    for (let i = 0; i < ringCount; i++) {
      const a = (i / ringCount) * Math.PI * 2 + rnd() * 0.35;
      const radius = 4300 + rnd() * 2500;
      addPuffs(
        Math.cos(a) * radius,
        260 + rnd() * 300,
        Math.sin(a) * radius,
        2 + Math.floor(rnd() * 2),
        200,
        420,
        760,
        0.28,
        0.38,
      );
    }

    // Main cumulus layer (flight corridor)
    const lowCount = Math.round(38 * mult * coverage);
    for (let i = 0; i < lowCount; i++) {
      const cx = -1700 + rnd() * 3400;
      const cz = -2900 + rnd() * 3700;
      const cy = 480 + rnd() * 230;
      addPuffs(cx, cy, cz, 5 + Math.floor(rnd() * 4), 160, 150, 330, 0.78, 0.42);
    }
    // Ring of cumulus around the drop corridor for canopy/freefall fly-through
    const focusCount = Math.round(14 * mult);
    for (let i = 0; i < focusCount; i++) {
      const a = rnd() * Math.PI * 2;
      const r = 90 + rnd() * 520;
      addPuffs(-20 + Math.cos(a) * r, 560 + rnd() * 190, -650 + Math.sin(a) * r, 4 + Math.floor(rnd() * 3), 130, 130, 270, 0.78, 0.42);
    }

    // Higher thin layer
    const highCount = Math.round(20 * mult);
    for (let i = 0; i < highCount; i++) {
      const cx = -2000 + rnd() * 4000;
      const cz = -3200 + rnd() * 3900;
      const cy = 2500 + rnd() * 800;
      addPuffs(cx, cy, cz, 3 + Math.floor(rnd() * 3), 220, 280, 620, 0.24, 0.34);
    }
    // Very high wisps
    const topCount = Math.round(8 * mult);
    for (let i = 0; i < topCount; i++) {
      addPuffs(-1500 + rnd() * 3000, 4700 + rnd() * 700, -2200 + rnd() * 3000, 3, 260, 450, 900, 0.18, 0.3);
    }

    const base = new THREE.PlaneGeometry(1, 1);
    const geo = new THREE.InstancedBufferGeometry();
    geo.index = base.index;
    geo.setAttribute("position", base.attributes.position);
    geo.setAttribute("uv", base.attributes.uv);
    geo.setAttribute("aOffset", new THREE.InstancedBufferAttribute(new Float32Array(this.offsets), 3));
    geo.setAttribute("aScale", new THREE.InstancedBufferAttribute(new Float32Array(this.scales), 2));
    geo.setAttribute("aOpacity", new THREE.InstancedBufferAttribute(new Float32Array(this.opacities), 1));
    geo.setAttribute("aShade", new THREE.InstancedBufferAttribute(new Float32Array(this.shades), 1));
    geo.instanceCount = this.opacities.length;

    this.material = new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: tex },
        uTint: { value: new THREE.Color(0xffffff) },
      },
      vertexShader: /* glsl */ `
        #include <common>
        #include <logdepthbuf_pars_vertex>
        attribute vec3 aOffset;
        attribute vec2 aScale;
        attribute float aOpacity;
        attribute float aShade;
        varying vec2 vUv;
        varying float vOpacity;
        varying float vShade;
        void main() {
          vUv = uv;
          vOpacity = aOpacity;
          vShade = aShade;
          vec4 mv = modelViewMatrix * vec4(aOffset, 1.0);
          mv.xy += position.xy * aScale;
          gl_Position = projectionMatrix * mv;
          #include <logdepthbuf_vertex>
        }
      `,
      fragmentShader: /* glsl */ `
        #include <common>
        #include <logdepthbuf_pars_fragment>
        uniform sampler2D uMap;
        uniform vec3 uTint;
        varying vec2 vUv;
        varying float vOpacity;
        varying float vShade;
        void main() {
          #include <logdepthbuf_fragment>
          vec4 t = texture2D(uMap, vUv);
          float a = t.a * vOpacity;
          if (a < 0.01) discard;
          gl_FragColor = vec4(t.rgb * uTint * vShade * 1.12, a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    this.mesh = new THREE.Mesh(geo, this.material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 2;
  }

  setTint(color: THREE.Color) {
    this.material.uniforms.uTint.value.copy(color);
  }
}

export interface World {
  group: THREE.Group;
  sunDir: THREE.Vector3;
  setTimeOfDay: (preset: TimePreset, instant?: boolean) => void;
  setAirfield: (name: string) => void;
  setShadowTarget: (x: number, y: number, z: number) => void;
  setAirfieldDetail: (visible: boolean) => void;
  setFogFactor: (factor: number) => void;
  setExposureBoost: (boost: number) => void;
  update: (dt: number, time: number, camera: THREE.Camera, renderer: THREE.WebGLRenderer) => void;
  applyEnvironment: (renderer: THREE.WebGLRenderer) => void;
}

export function createWorld(scene: THREE.Scene, quality: Quality): World {
  const group = new THREE.Group();
  scene.add(group);

  // ---------------- Sky dome & light ----------------
  const skyMat = new THREE.ShaderMaterial({
    uniforms: {
      uSunDir: { value: new THREE.Vector3(0.5, 0.5, 0.5) },
      uZenith: { value: new THREE.Color(0x1d59a6) },
      uMid: { value: new THREE.Color(0x5f96d4) },
      uHorizon: { value: new THREE.Color(0xd2e4f1) },
      uSunColor: { value: new THREE.Color(0xfff1de) },
      uSunGlow: { value: 1.0 },
    },
    vertexShader: /* glsl */ `
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec3 vWorldPosition;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vWorldPosition = world.xyz;
        gl_Position = projectionMatrix * viewMatrix * world;
        gl_Position.z = gl_Position.w;
        #include <logdepthbuf_vertex>
      }
    `,
    fragmentShader: /* glsl */ `
      #include <common>
      #include <logdepthbuf_pars_fragment>
      uniform vec3 uSunDir;
      uniform vec3 uZenith;
      uniform vec3 uMid;
      uniform vec3 uHorizon;
      uniform vec3 uSunColor;
      uniform float uSunGlow;
      varying vec3 vWorldPosition;
      void main() {
        #include <logdepthbuf_fragment>
        vec3 dir = normalize(vWorldPosition - cameraPosition);
        float h = clamp(dir.y, -0.15, 1.0);
        float t = pow(clamp(h, 0.0, 1.0), 0.6);
        vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.34, t));
        col = mix(col, uZenith, smoothstep(0.25, 1.0, t));
        float sd = max(dot(normalize(dir), normalize(uSunDir)), 0.0);
        // horizon brightening towards the sun
        float horizonBand = exp(-abs(dir.y) * 9.0);
        col += uSunColor * horizonBand * pow(sd, 3.0) * 0.22 * uSunGlow;
        col += uSunColor * (pow(sd, 260.0) * 0.9 + pow(sd, 20.0) * 0.22 + pow(sd, 3.0) * 0.06) * uSunGlow;
        col += uSunColor * smoothstep(0.99965, 0.99985, sd) * 7.0 * uSunGlow;
        // fade to horizon haze below the horizon line
        col = mix(uHorizon, col, smoothstep(-0.08, 0.015, dir.y));
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
    fog: false,
  });
  (skyMat as THREE.ShaderMaterial).toneMapped = false;
  const sky = new THREE.Mesh(new THREE.SphereGeometry(20000, 40, 24), skyMat);
  sky.frustumCulled = false;
  sky.renderOrder = -100;
  scene.add(sky);
  const skyUniforms = skyMat.uniforms;

  const sun = new THREE.DirectionalLight(0xffffff, 3);
  sun.castShadow = quality !== "low";
  sun.shadow.mapSize.set(quality === "high" ? 2048 : 1024, quality === "high" ? 2048 : 1024);
  sun.shadow.camera.left = -95;
  sun.shadow.camera.right = 95;
  sun.shadow.camera.top = 95;
  sun.shadow.camera.bottom = -95;
  sun.shadow.camera.near = 10;
  sun.shadow.camera.far = 520;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.04;
  sun.target.position.set(-30, 0, 0);
  scene.add(sun, sun.target);

  const hemi = new THREE.HemisphereLight(0xbdd8f2, 0x677257, 0.95);
  scene.add(hemi);

  scene.fog = new THREE.FogExp2(0xc3d8e8, 0.00017);

  const glowMap = makeGlowTexture();
  const glowMat = new THREE.SpriteMaterial({
    map: glowMap,
    color: 0xfff2d8,
    transparent: true,
    opacity: 0.35,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  const sunGlow = new THREE.Sprite(glowMat);
  sunGlow.scale.setScalar(900);
  scene.add(sunGlow);

  // ---------------- Textures / materials ----------------
  const grassTex = makeGrassTexture();
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(24000, 24000, 1, 1),
    new THREE.MeshStandardMaterial({
      map: grassTex,
      roughness: 1,
      metalness: 0,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  // Farmland patchwork laid out on a grid (no overlaps → no z-fighting from altitude)
  const fieldColors = [0x6f7d42, 0x8f8b55, 0x546f3b, 0x7e7f4e, 0x60763a, 0x9a9160, 0x4d6837, 0x87864f, 0x5c7641];
  const rndFields = mulberry32(88);
  const cellW = 430;
  const cellH = 370;
  let fieldIdx = 0;
  for (let gx = -6; gx <= 6; gx++) {
    for (let gz = -10; gz <= 4; gz++) {
      const cx = gx * cellW + (rndFields() - 0.5) * 70;
      const cz = gz * cellH - 900 + (rndFields() - 0.5) * 60;
      const r = rndFields();
      if (r < 0.24) continue; // grass gap
      // keep the airfield and the immediate takeoff corridor clean
      if (Math.hypot(cx + 30, cz + 120) < 560) continue;
      if (Math.abs(cx) < 190 && cz > -1150 && cz < 460) continue;
      const w = cellW * (0.62 + rndFields() * 0.26);
      const h = cellH * (0.6 + rndFields() * 0.26);
      const field = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshStandardMaterial({
          color: fieldColors[fieldIdx % fieldColors.length],
          roughness: 1,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        }),
      );
      field.rotation.x = -Math.PI / 2;
      field.position.set(cx, 0.95 + fieldIdx * 0.002, cz);
      field.receiveShadow = false;
      group.add(field);
      fieldIdx++;
    }
  }

  // Runway
  const runway = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 1000),
    new THREE.MeshStandardMaterial({
      map: makeRunwayTexture(),
      roughness: 0.92,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  runway.rotation.x = -Math.PI / 2;
  runway.position.set(0, 0.16, -240);
  runway.receiveShadow = true;
  group.add(runway);

  // Apron
  const apron = new THREE.Mesh(
    new THREE.PlaneGeometry(62, 66),
    new THREE.MeshStandardMaterial({
      map: makeApronTexture(),
      roughness: 0.9,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  apron.rotation.x = -Math.PI / 2;
  apron.position.set(-27, 0.15, 12);
  apron.receiveShadow = true;
  group.add(apron);

  // Taxiway from apron to runway
  const taxi = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 70),
    new THREE.MeshStandardMaterial({
      color: 0x5c605d,
      roughness: 0.95,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  taxi.rotation.x = -Math.PI / 2;
  taxi.rotation.z = 0.42;
  taxi.position.set(-8, 0.14, 42);
  taxi.receiveShadow = true;
  group.add(taxi);
  const detailMeshes: THREE.Mesh[] = [runway, apron, taxi];

  // ---------------- Hangar ----------------
  const hangar = new THREE.Group();
  const archShape = new THREE.Shape();
  archShape.moveTo(-10.5, 0);
  archShape.lineTo(10.5, 0);
  archShape.lineTo(10.5, 4.4);
  archShape.absarc(0, 4.4, 10.5, 0, Math.PI, false);
  archShape.lineTo(-10.5, 0);
  const hangarGeo = new THREE.ExtrudeGeometry(archShape, { depth: 23, bevelEnabled: false, curveSegments: 24 });
  hangarGeo.translate(0, 0, -11.5);
  const corrTex = makeCorrugatedTexture();
  const hangarMat = new THREE.MeshStandardMaterial({
    map: corrTex,
    color: 0xa8b3b0,
    roughness: 0.55,
    metalness: 0.45,
  });
  const hangarBody = new THREE.Mesh(hangarGeo, hangarMat);
  hangarBody.castShadow = true;
  hangarBody.receiveShadow = true;
  hangar.add(hangarBody);

  // Hangar door (front)
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(12.5, 6.4, 0.35),
    new THREE.MeshStandardMaterial({ color: 0x46545d, roughness: 0.55, metalness: 0.5 }),
  );
  door.position.set(0, 3.2, 11.55);
  hangar.add(door);
  // Door slats
  for (let i = 0; i < 7; i++) {
    const slat = new THREE.Mesh(
      new THREE.BoxGeometry(12.5, 0.08, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x71818c, roughness: 0.5, metalness: 0.5 }),
    );
    slat.position.set(0, 0.6 + i * 0.86, 11.76);
    hangar.add(slat);
  }
  const doorFrame = new THREE.Mesh(
    new THREE.BoxGeometry(13.3, 0.42, 0.5),
    new THREE.MeshStandardMaterial({ color: 0x1d4e89, roughness: 0.45, metalness: 0.3 }),
  );
  doorFrame.position.set(0, 6.6, 11.65);
  hangar.add(doorFrame);

  // Dynamic airfield sign above the hangar door
  const signCanvas = document.createElement("canvas");
  signCanvas.width = 1024;
  signCanvas.height = 144;
  const signTex = new THREE.CanvasTexture(signCanvas);
  signTex.colorSpace = THREE.SRGBColorSpace;
  signTex.anisotropy = 8;
  const signMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(10.6, 1.5),
    new THREE.MeshBasicMaterial({ map: signTex, toneMapped: false }),
  );
  signMesh.position.set(0, 7.85, 11.72);
  hangar.add(signMesh);

  const drawSign = (name: string) => {
    const ctx = signCanvas.getContext("2d")!;
    const w = signCanvas.width;
    const h = signCanvas.height;
    ctx.fillStyle = "#0d2237";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(255,255,255,0.55)";
    ctx.lineWidth = 5;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = "#ff6a2a";
    ctx.fillRect(26, 28, 10, h - 56);
    ctx.fillStyle = "#ffffff";
    ctx.font = "600 70px Sora, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`АЭРОДРОМ ${name.toUpperCase()}`, w / 2 + 8, h / 2 + 4);
    signTex.needsUpdate = true;
  };
  drawSign("Куммолово");

  hangar.position.set(-78, 0, -40);
  hangar.rotation.y = 0.34;
  group.add(hangar);

  // Hangar apron
  const hangarPad = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 23),
    new THREE.MeshStandardMaterial({ map: makeApronTexture(), roughness: 0.92 }),
  );
  hangarPad.rotation.x = -Math.PI / 2;
  hangarPad.rotation.z = 0.34;
  hangarPad.position.set(-69, 0.13, -20);
  hangarPad.receiveShadow = true;
  group.add(hangarPad);
  detailMeshes.push(hangarPad);

  // ---------------- Small club building ----------------
  const clubhouse = new THREE.Group();
  const office = new THREE.Mesh(
    new THREE.BoxGeometry(11, 3.4, 5.5),
    new THREE.MeshStandardMaterial({ map: makeWindowTexture(), roughness: 0.75 }),
  );
  office.position.y = 1.7;
  office.castShadow = true;
  office.receiveShadow = true;
  clubhouse.add(office);
  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(11.8, 0.28, 6.3),
    new THREE.MeshStandardMaterial({ color: 0x3b454a, roughness: 0.8 }),
  );
  roof.position.y = 3.54;
  roof.castShadow = true;
  clubhouse.add(roof);
  clubhouse.position.set(-49, 0.15, 36);
  clubhouse.rotation.y = 0.6;
  group.add(clubhouse);

  // Fuel tank + barrels near hangar
  const tank = new THREE.Mesh(
    new THREE.CylinderGeometry(1.3, 1.3, 4.6, 18),
    new THREE.MeshStandardMaterial({ color: 0x8b989a, roughness: 0.5, metalness: 0.6 }),
  );
  tank.rotation.z = Math.PI / 2;
  tank.position.set(-58, 1.15, -12);
  tank.castShadow = true;
  group.add(tank);

  // ---------------- Windsock ----------------
  const windsock = new THREE.Group();
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.09, 9, 10),
    new THREE.MeshStandardMaterial({ color: 0xd8dcde, roughness: 0.5, metalness: 0.4 }),
  );
  pole.position.y = 4.5;
  windsock.add(pole);
  const sockPivot = new THREE.Group();
  sockPivot.position.y = 8.9;
  const sockTex = makeCanvasTexture(64, 256, (ctx, w, h) => {
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#ff6a2a" : "#f4f4f2";
      ctx.fillRect(0, (i * h) / 5, w, h / 5 + 1);
    }
  });
  const sockGeo = new THREE.CylinderGeometry(0.22, 0.62, 3.6, 16, 6, true);
  sockGeo.translate(0, -1.8, 0);
  sockGeo.rotateZ(Math.PI / 2);
  const sock = new THREE.Mesh(
    sockGeo,
    new THREE.MeshStandardMaterial({ map: sockTex, side: THREE.DoubleSide, roughness: 0.8 }),
  );
  sock.position.x = 0.2;
  sockPivot.add(sock);
  const sockRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.62, 0.03, 6, 18),
    new THREE.MeshStandardMaterial({ color: 0xe8e8e6 }),
  );
  sockRing.rotation.y = Math.PI / 2;
  sockRing.position.x = 0.2;
  sockPivot.add(sockRing);
  sockPivot.rotation.y = -0.5;
  windsock.add(sockPivot);
  windsock.position.set(-16, 0.15, -12);
  group.add(windsock);

  // Cones along the apron
  const coneMat = new THREE.MeshStandardMaterial({ color: 0xff6a2a, roughness: 0.7 });
  for (let i = 0; i < 6; i++) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.62, 10), coneMat);
    cone.position.set(-2 + i * 0.4, 0.46, 42 - i * 5.6);
    group.add(cone);
  }

  // ---------------- Trees ----------------
  const treeCount = quality === "low" ? 240 : quality === "medium" ? 520 : 900;
  const trunkGeo = new THREE.CylinderGeometry(0.16, 0.24, 2.2, 6);
  trunkGeo.translate(0, 1.1, 0);
  const coneParts: THREE.BufferGeometry[] = [];
  const layers: Array<[number, number, number]> = [
    [2.3, 2.9, 2.1],
    [1.75, 2.6, 3.6],
    [1.15, 2.3, 5.0],
  ];
  for (const [r, h, y] of layers) {
    const cone = new THREE.ConeGeometry(r, h, 8);
    cone.translate(0, y, 0);
    coneParts.push(cone);
  }
  const foliageGeo = mergeGeometries(coneParts)!;

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3b2f25, roughness: 1 });
  const foliageMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, metalness: 0 });
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
  const foliage = new THREE.InstancedMesh(foliageGeo, foliageMat, treeCount);
  foliage.castShadow = quality === "high";
  trunks.castShadow = false;
  foliage.receiveShadow = false;

  const dummy = new THREE.Object3D();
  const rndTrees = mulberry32(99);
  const col = new THREE.Color();
  let placed = 0;
  let guard = 0;
  while (placed < treeCount && guard < treeCount * 40) {
    guard++;
    // Mix of near belt and distant forest
    let x: number;
    let z: number;
    let scale: number;
    if (rndTrees() < 0.52) {
      const a = rndTrees() * Math.PI * 2;
      const r = 115 + Math.pow(rndTrees(), 0.7) * 520;
      x = Math.cos(a) * r - 20;
      z = Math.sin(a) * r - 120;
      scale = 0.85 + rndTrees() * 0.65;
    } else {
      const a = rndTrees() * Math.PI * 2;
      const r = 560 + rndTrees() * 1500;
      x = Math.cos(a) * r;
      z = Math.sin(a) * r - 300;
      scale = 1.1 + rndTrees() * 1.3;
    }
    // keep airfield clear
    if (Math.abs(x) < 55 && z > -820 && z < 380) continue;
    if (x > -125 && x < 5 && z > -85 && z < 75) continue;
    if (x > -75 && x < -30 && z > 20 && z < 60) continue;
    if (Math.hypot(x + 76, z + 38) < 44) continue;
    // avoid water far north
    if (z < -4300) continue;
    dummy.position.set(x, 0, z);
    dummy.rotation.y = rndTrees() * Math.PI * 2;
    dummy.scale.set(scale * (0.85 + rndTrees() * 0.25), scale, scale * (0.85 + rndTrees() * 0.25));
    dummy.updateMatrix();
    trunks.setMatrixAt(placed, dummy.matrix);
    foliage.setMatrixAt(placed, dummy.matrix);
    const g = 0.22 + rndTrees() * 0.12;
    col.setRGB(0.12 + rndTrees() * 0.05, g, 0.1 + rndTrees() * 0.04);
    foliage.setColorAt(placed, col);
    placed++;
  }
  trunks.count = placed;
  foliage.count = placed;
  trunks.instanceMatrix.needsUpdate = true;
  foliage.instanceMatrix.needsUpdate = true;
  if (foliage.instanceColor) foliage.instanceColor.needsUpdate = true;
  group.add(trunks, foliage);

  // ---------------- Grass tufts near the apron ----------------
  if (quality !== "low") {
    const bladeTex = makeGrassBladeTexture();
    const bladeMat = new THREE.MeshStandardMaterial({
      map: bladeTex,
      transparent: false,
      alphaTest: 0.35,
      side: THREE.DoubleSide,
      roughness: 1,
    });
    const planeA = new THREE.PlaneGeometry(1, 1);
    const planeB = planeA.clone();
    planeB.rotateY(Math.PI / 2);
    const tuftGeo = mergeGeometries([planeA, planeB])!;
    tuftGeo.translate(0, 0.5, 0);
    const tuftCount = quality === "high" ? 1700 : 800;
    const tufts = new THREE.InstancedMesh(tuftGeo, bladeMat, tuftCount);
    const rndGrass = mulberry32(123);
    let gp = 0;
    let gguard = 0;
    while (gp < tuftCount && gguard < tuftCount * 20) {
      gguard++;
      const x = -110 + rndGrass() * 150;
      const z = -70 + rndGrass() * 150;
      // skip runway, apron, taxiway
      if (x > -58 && x < 4 && z > -21 && z < 45) continue;
      if (Math.abs(x) < 18) continue;
      if (x > -110 && x < -35 && z > -55 && z < -5) continue;
      const s = 0.2 + rndGrass() * 0.26;
      dummy.position.set(x, 0, z);
      dummy.rotation.set(0, rndGrass() * Math.PI, 0);
      dummy.scale.set(s * (0.8 + rndGrass() * 0.5), s * (0.8 + rndGrass() * 0.6), s);
      dummy.updateMatrix();
      tufts.setMatrixAt(gp, dummy.matrix);
      col.setRGB(0.72 + rndGrass() * 0.2, 0.78 + rndGrass() * 0.18, 0.6 + rndGrass() * 0.15);
      tufts.setColorAt(gp, col);
      gp++;
    }
    tufts.count = gp;
    tufts.instanceMatrix.needsUpdate = true;
    if (tufts.instanceColor) tufts.instanceColor.needsUpdate = true;
    group.add(tufts);
  }

  // ---------------- Clouds ----------------
  const clouds = new CloudField(quality, 1);
  scene.add(clouds.mesh);

  // ---------------- Dynamic mood ----------------
  const current = cloneMood(DAY);
  const target = cloneMood(DAY);
  let fogFactor = 1;
  let exposureBoost = 1;
  const tmpColor = new THREE.Color();

  function applyMood() {
    skyUniforms.uSunDir.value.copy(current.sunDir);
    skyUniforms.uZenith.value.copy(current.skyZenith);
    skyUniforms.uMid.value.copy(current.skyMid);
    skyUniforms.uHorizon.value.copy(current.skyHorizon);
    skyUniforms.uSunColor.value.copy(current.glowColor);
    skyUniforms.uSunGlow.value = current.glowOpacity * 1.6;

    sun.color.copy(current.sunColor);
    sun.intensity = current.sunIntensity;
    hemi.color.copy(current.hemiSky);
    hemi.groundColor.copy(current.hemiGround);
    hemi.intensity = current.hemiIntensity;

    const fog = scene.fog as THREE.FogExp2;
    fog.color.copy(current.fogColor);
    fog.density = current.fogDensity * fogFactor;

    glowMat.color.copy(current.glowColor);
    glowMat.opacity = current.glowOpacity;
    sunGlow.scale.setScalar(current.glowScale);
    clouds.setTint(tmpColor.copy(current.glowColor).lerp(new THREE.Color(0xffffff), 0.55));
  }

  const world: World = {
    group,
    sunDir: current.sunDir,
    setTimeOfDay(preset, instant = false) {
      const src = preset === "sunset" ? SUNSET : DAY;
      target.sunDir.copy(src.sunDir);
      target.skyZenith.copy(src.skyZenith);
      target.skyMid.copy(src.skyMid);
      target.skyHorizon.copy(src.skyHorizon);
      target.sunColor.copy(src.sunColor);
      target.sunIntensity = src.sunIntensity;
      target.hemiSky.copy(src.hemiSky);
      target.hemiGround.copy(src.hemiGround);
      target.hemiIntensity = src.hemiIntensity;
      target.fogColor.copy(src.fogColor);
      target.fogDensity = src.fogDensity;
      target.exposure = src.exposure;
      target.glowColor.copy(src.glowColor);
      target.glowOpacity = src.glowOpacity;
      target.glowScale = src.glowScale;
      if (instant) {
        Object.assign(current, cloneMood(target));
        applyMood();
      }
    },
    setAirfield(name) {
      drawSign(name);
    },
    setShadowTarget(x, y, z) {
      sun.target.position.set(x, y, z);
    },
    setAirfieldDetail(visible) {
      for (const m of detailMeshes) m.visible = visible;
    },
    setFogFactor(f) {
      fogFactor = f;
    },
    setExposureBoost(b) {
      exposureBoost = b;
    },
    applyEnvironment(renderer: THREE.WebGLRenderer) {
      renderer.toneMappingExposure = current.exposure;
    },
    update(dt, time, camera, renderer) {
      const k = 1 - Math.exp(-dt * 2.4);
      current.sunDir.lerp(target.sunDir, k).normalize();
      current.skyZenith.lerp(target.skyZenith, k);
      current.skyMid.lerp(target.skyMid, k);
      current.skyHorizon.lerp(target.skyHorizon, k);
      current.sunColor.lerp(target.sunColor, k);
      current.sunIntensity = lerp(current.sunIntensity, target.sunIntensity, k);
      current.hemiSky.lerp(target.hemiSky, k);
      current.hemiGround.lerp(target.hemiGround, k);
      current.hemiIntensity = lerp(current.hemiIntensity, target.hemiIntensity, k);
      current.fogColor.lerp(target.fogColor, k);
      current.fogDensity = lerp(current.fogDensity, target.fogDensity, k);
      current.exposure = lerp(current.exposure, target.exposure, k);
      current.glowColor.lerp(target.glowColor, k);
      current.glowOpacity = lerp(current.glowOpacity, target.glowOpacity, k);
      current.glowScale = lerp(current.glowScale, target.glowScale, k);

      applyMood();
      renderer.toneMappingExposure = current.exposure * exposureBoost;

      // Sky & sun glow travel with the camera
      sky.position.copy(camera.position);
      sunGlow.position.copy(camera.position).addScaledVector(current.sunDir, 6500);
      sunGlow.scale.setScalar(current.glowScale);

      // Sun & shadow frustum follow the airfield
      sun.position.copy(current.sunDir).multiplyScalar(260).add(sun.target.position);
      sun.target.updateMatrixWorld();
      sunGlow.updateMatrixWorld();

      // Windsock sway
      sockPivot.rotation.y = -0.55 + Math.sin(time * 0.7) * 0.14 + Math.sin(time * 1.9) * 0.04;
      sockPivot.rotation.z = -0.16 + Math.sin(time * 1.3) * 0.05;
      (sock.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;

      // Soft cloud drift
      clouds.mesh.position.x = Math.sin(time * 0.012) * 30;
    },
  };

  return world;
}
