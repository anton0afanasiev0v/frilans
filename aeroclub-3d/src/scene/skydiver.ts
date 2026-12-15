import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { makeCanvasTexture, mulberry32 } from "./utils";

export interface SuitColors {
  suit: number;
  accent: number;
  helmet: number;
  rig: number;
  visor?: number;
}

const UP = new THREE.Vector3(0, 1, 0);
const FORWARD = new THREE.Vector3(0, 0, 1);

// ---------------------------------------------------------------------------
// Shared geometry / material helpers
// ---------------------------------------------------------------------------
const geoCache = new Map<string, THREE.BufferGeometry>();

function cachedGeo(key: string, make: () => THREE.BufferGeometry) {
  let g = geoCache.get(key);
  if (!g) {
    g = make();
    geoCache.set(key, g);
  }
  return g;
}

function sphereGeo(r: number, seg = 16) {
  return cachedGeo(`s:${r}:${seg}`, () => new THREE.SphereGeometry(r, seg, Math.max(8, Math.round(seg * 0.7))));
}

function roundedGeo(w: number, h: number, d: number, r: number) {
  return cachedGeo(`rb:${w}:${h}:${d}:${r}`, () => new RoundedBoxGeometry(w, h, d, 3, r));
}

/** Tapered capsule-ish limb along +Y from 0 to len, with rounded ends. */
function limbGeo(len: number, r0: number, r1: number, radial = 12) {
  const key = `l:${len.toFixed(3)}:${r0}:${r1}:${radial}`;
  return cachedGeo(key, () => {
    const pts: THREE.Vector2[] = [];
    const cap = 5;
    const y0 = Math.min(r0, len * 0.45);
    const y1 = Math.max(y0 + 0.001, len - r1);
    for (let i = 0; i <= cap; i++) {
      const a = (i / cap) * (Math.PI / 2);
      pts.push(new THREE.Vector2(Math.max(0.0001, r0 * Math.sin(a)), r0 - r0 * Math.cos(a)));
    }
    for (let i = 1; i <= 4; i++) {
      const t = i / 4;
      pts.push(new THREE.Vector2(r0 + (r1 - r0) * t, y0 + (y1 - y0) * t));
    }
    for (let i = 1; i <= cap; i++) {
      const a = (i / cap) * (Math.PI / 2);
      pts.push(new THREE.Vector2(Math.max(0.0001, r1 * Math.cos(a)), y1 + r1 * Math.sin(a)));
    }
    return new THREE.LatheGeometry(pts, radial);
  });
}

type Ring = { t: number; rx: number; ry: number };

/** Closed lofted body with elliptical cross sections along Y or Z. */
function loftGeo(axis: "y" | "z", rings: Ring[], radial = 20) {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const cols = radial + 1;
  rings.forEach((r, ri) => {
    for (let i = 0; i <= radial; i++) {
      const a = (i / radial) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      if (axis === "y") positions.push(r.rx * ca, r.t, r.ry * sa);
      else positions.push(r.rx * ca, r.ry * sa, r.t);
      uvs.push(i / radial, ri / Math.max(1, rings.length - 1));
    }
  });
  for (let ri = 0; ri < rings.length - 1; ri++) {
    for (let i = 0; i < radial; i++) {
      const a = ri * cols + i;
      const b = a + cols;
      const c = a + 1;
      const d = b + 1;
      if (axis === "y") indices.push(a, b, c, b, d, c);
      else indices.push(a, c, b, b, c, d);
    }
  }
  // Caps
  const first = rings[0];
  const last = rings[rings.length - 1];
  const addCap = (ring: Ring, ri: number, dir: 1 | -1) => {
    const center = positions.length / 3;
    if (axis === "y") positions.push(0, ring.t, 0);
    else positions.push(0, 0, ring.t);
    uvs.push(0.5, ri === 0 ? 0 : 1);
    for (let i = 0; i < radial; i++) {
      const a = ri * cols + i;
      const b = a + 1;
      if (axis === "y") {
        if (dir < 0) indices.push(center, a, b);
        else indices.push(center, b, a);
      } else {
        if (dir < 0) indices.push(center, b, a);
        else indices.push(center, a, b);
      }
    }
  };
  addCap(first, 0, -1);
  addCap(last, rings.length - 1, 1);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

let fabricBump: THREE.CanvasTexture | null = null;
function getFabricBump() {
  if (!fabricBump) {
    const rnd = mulberry32(941);
    fabricBump = makeCanvasTexture(
      64,
      64,
      (ctx, w, h) => {
        const img = ctx.createImageData(w, h);
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const weave = ((x >> 1) + (y >> 1)) % 2 === 0 ? 6 : -5;
            const v = Math.max(0, Math.min(255, 128 + weave + (rnd() - 0.5) * 26));
            const o = (y * w + x) * 4;
            img.data[o] = v;
            img.data[o + 1] = v;
            img.data[o + 2] = v;
            img.data[o + 3] = 255;
          }
        }
        ctx.putImageData(img, 0, 0);
      },
      { repeat: [4, 4], wrap: true, colorSpace: "", anisotropy: 4 },
    );
  }
  return fabricBump;
}

function baseMaterials(c: SuitColors) {
  const bump = getFabricBump();
  return {
    suit: new THREE.MeshStandardMaterial({
      color: c.suit,
      roughness: 0.82,
      metalness: 0.02,
      bumpMap: bump,
      bumpScale: 0.012,
    }),
    accent: new THREE.MeshStandardMaterial({
      color: c.accent,
      roughness: 0.7,
      metalness: 0.03,
      bumpMap: bump,
      bumpScale: 0.008,
    }),
    helmet: new THREE.MeshStandardMaterial({ color: c.helmet, roughness: 0.26, metalness: 0.22 }),
    rig: new THREE.MeshStandardMaterial({
      color: c.rig,
      roughness: 0.88,
      metalness: 0.02,
      bumpMap: bump,
      bumpScale: 0.02,
    }),
    dark: new THREE.MeshStandardMaterial({ color: 0x171b1f, roughness: 0.68, metalness: 0.08 }),
    metal: new THREE.MeshStandardMaterial({ color: 0x9aa4ad, roughness: 0.32, metalness: 0.8 }),
    visor: new THREE.MeshPhysicalMaterial({
      color: c.visor ?? 0x0a1218,
      roughness: 0.12,
      metalness: 0.35,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
    }),
  };
}

type Mats = ReturnType<typeof baseMaterials>;

function addLimb(
  group: THREE.Group,
  a: THREE.Vector3,
  b: THREE.Vector3,
  r0: number,
  r1: number,
  mat: THREE.Material,
) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const mesh = new THREE.Mesh(limbGeo(len, r0, r1), mat);
  mesh.position.copy(a);
  mesh.quaternion.setFromUnitVectors(UP, dir.normalize());
  group.add(mesh);
  return mesh;
}

function addSphere(
  group: THREE.Group,
  pos: THREE.Vector3,
  r: number,
  mat: THREE.Material,
  scale?: [number, number, number],
) {
  const mesh = new THREE.Mesh(sphereGeo(r), mat);
  mesh.position.copy(pos);
  if (scale) mesh.scale.set(scale[0], scale[1], scale[2]);
  group.add(mesh);
  return mesh;
}

function addRounded(
  group: THREE.Group,
  w: number,
  h: number,
  d: number,
  r: number,
  mat: THREE.Material,
  pos: [number, number, number],
  rot?: [number, number, number],
) {
  const mesh = new THREE.Mesh(roundedGeo(w, h, d, r), mat);
  mesh.position.set(pos[0], pos[1], pos[2]);
  if (rot) mesh.rotation.set(rot[0], rot[1], rot[2]);
  group.add(mesh);
  return mesh;
}

function addHand(group: THREE.Group, pos: THREE.Vector3, dir: THREE.Vector3, mat: THREE.Material) {
  const d = dir.clone().normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(FORWARD, d);
  const palm = new THREE.Mesh(sphereGeo(0.078), mat);
  palm.scale.set(0.82, 0.52, 1.0);
  palm.quaternion.copy(q);
  palm.position.copy(pos).addScaledVector(d, 0.05);
  group.add(palm);
  const side = new THREE.Vector3(0, 1, 0).cross(d);
  if (side.lengthSq() < 0.02) side.set(1, 0, 0);
  side.normalize();
  const thumb = new THREE.Mesh(sphereGeo(0.036), mat);
  thumb.scale.set(0.75, 0.75, 1.25);
  thumb.quaternion.copy(q);
  thumb.position.copy(pos).addScaledVector(d, 0.025).addScaledVector(side, 0.055);
  group.add(thumb);
}

function addStrapRing(group: THREE.Group, center: THREE.Vector3, axis: THREE.Vector3, radius: number, mat: THREE.Material) {
  const geo = cachedGeo(`torus:${radius}`, () => new THREE.TorusGeometry(radius, 0.021, 8, 18));
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.copy(center);
  mesh.quaternion.setFromUnitVectors(FORWARD, axis.clone().normalize());
  group.add(mesh);
}

/** Reusable upright helmeted head, centered at origin, facing +Z. */
function buildHead(m: Mats) {
  const h = new THREE.Group();
  const helmet = new THREE.Mesh(sphereGeo(0.155, 22), m.helmet);
  helmet.scale.set(1, 1.02, 1.02);
  h.add(helmet);

  // Wraparound visor (slightly outside the helmet shell so it never bleeds through)
  const visorGeo = cachedGeo("visorPatch", () => {
    const g = new THREE.SphereGeometry(0.162, 24, 14, Math.PI / 2 - 0.98, 1.96, 1.0, 0.92);
    return g;
  });
  const visor = new THREE.Mesh(visorGeo, m.visor);
  h.add(visor);

  // Chin / mouth guard
  addRounded(h, 0.17, 0.07, 0.13, 0.03, m.dark, [0, -0.085, 0.09]);

  // Ear cups
  const cupGeo = cachedGeo("earCup", () => new THREE.CylinderGeometry(0.052, 0.052, 0.035, 16));
  for (const side of [-1, 1]) {
    const cup = new THREE.Mesh(cupGeo, m.dark);
    cup.rotation.z = Math.PI / 2;
    cup.position.set(side * 0.15, -0.01, 0.0);
    h.add(cup);
    const cap = new THREE.Mesh(sphereGeo(0.026, 10), m.metal);
    cap.position.set(side * 0.168, -0.01, 0.0);
    h.add(cap);
  }

  // Helmet top vent ridge
  addRounded(h, 0.085, 0.03, 0.2, 0.012, m.accent, [0, 0.146, 0.01], [0.1, 0, 0]);
  return h;
}

/** Parachute container built in canonical upright frame (outer back face is -Z). */
function buildRig(m: Mats) {
  const rig = new THREE.Group();
  addRounded(rig, 0.42, 0.56, 0.22, 0.07, m.rig, [0, 0, 0]);
  // Top / reserve flaps
  addRounded(rig, 0.36, 0.13, 0.23, 0.035, m.accent, [0, 0.255, -0.005]);
  addRounded(rig, 0.33, 0.17, 0.225, 0.035, m.dark, [0, -0.195, -0.005]);
  // Outer back panel
  addRounded(rig, 0.34, 0.36, 0.04, 0.02, m.rig, [0, 0.03, -0.105]);
  // Main deployment handle
  addRounded(rig, 0.16, 0.045, 0.04, 0.016, m.accent, [-0.02, 0.11, -0.125]);
  // Reserve handle + metal ring
  addRounded(rig, 0.065, 0.13, 0.035, 0.014, m.accent, [0.1, -0.1, -0.128]);
  const ring = new THREE.Mesh(cachedGeo("dring", () => new THREE.TorusGeometry(0.035, 0.01, 8, 16)), m.metal);
  ring.position.set(0.1, -0.19, -0.13);
  rig.add(ring);
  // Patch / label
  addRounded(rig, 0.12, 0.07, 0.012, 0.006, m.accent, [0.0, 0.0, -0.127]);
  // Side pockets
  for (const side of [-1, 1]) {
    addRounded(rig, 0.065, 0.24, 0.16, 0.028, m.dark, [side * 0.225, -0.02, 0]);
    addRounded(rig, 0.055, 0.035, 0.035, 0.012, m.metal, [side * 0.235, 0.15, -0.07]);
  }
  return rig;
}

function addHarnessStrapsSitting(g: THREE.Group, m: Mats) {
  for (const side of [-1, 1]) {
    // Chest strap following the torso front
    addRounded(g, 0.058, 0.42, 0.03, 0.012, m.dark, [side * 0.125, 0.68, 0.142], [-0.04, 0, side * 0.03]);
    addRounded(g, 0.058, 0.34, 0.03, 0.012, m.dark, [side * 0.12, 0.33, 0.118], [0.1, 0, 0]);
    // Shoulder over-the-top piece
    addRounded(g, 0.058, 0.03, 0.26, 0.012, m.dark, [side * 0.135, 0.895, -0.02]);
  }
  // Horizontal chest strap + buckle
  addRounded(g, 0.34, 0.055, 0.028, 0.012, m.dark, [0, 0.64, 0.155]);
  addRounded(g, 0.075, 0.07, 0.03, 0.014, m.metal, [0, 0.64, 0.172]);
  // Waist buckle
  addRounded(g, 0.085, 0.065, 0.03, 0.014, m.metal, [0, 0.19, 0.138]);
}

/** Merge all static meshes by material: keeps the detail but few draw calls. */
function mergeByMaterial(group: THREE.Group) {
  group.updateMatrixWorld(true);
  const buckets = new Map<THREE.Material, THREE.BufferGeometry[]>();
  group.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const src = mesh.geometry;
    const geo = src.index ? src.toNonIndexed() : src.clone();
    geo.applyMatrix4(mesh.matrixWorld);
    geo.clearGroups();
    const mat = mesh.material as THREE.Material;
    const arr = buckets.get(mat) ?? [];
    arr.push(geo);
    buckets.set(mat, arr);
  });
  group.clear();
  for (const [mat, geos] of buckets) {
    const merged = geos.length === 1 ? geos[0] : mergeGeometries(geos);
    if (!merged) continue;
    const mesh = new THREE.Mesh(merged, mat);
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    group.add(mesh);
  }
}

// ---------------------------------------------------------------------------
// Freefall belly-to-earth diver. Body axis along Z (head +Z), belly down -Y.
// ---------------------------------------------------------------------------
export function createBellySkydiver(colors: SuitColors): THREE.Group {
  const g = new THREE.Group();
  const m = baseMaterials(colors);

  // Torso: lofted, shoulders wider than waist and hips
  const torso = new THREE.Mesh(
    loftGeo("z", [
      { t: -0.35, rx: 0.14, ry: 0.115 },
      { t: -0.28, rx: 0.175, ry: 0.142 },
      { t: -0.1, rx: 0.16, ry: 0.126 },
      { t: 0.08, rx: 0.162, ry: 0.122 },
      { t: 0.24, rx: 0.195, ry: 0.148 },
      { t: 0.35, rx: 0.218, ry: 0.145 },
      { t: 0.43, rx: 0.09, ry: 0.085 },
    ]),
    m.suit,
  );
  g.add(torso);
  // Accent shoulder yoke
  g.add(
    new THREE.Mesh(
      loftGeo("z", [
        { t: 0.22, rx: 0.199, ry: 0.152 },
        { t: 0.3, rx: 0.213, ry: 0.15 },
        { t: 0.355, rx: 0.221, ry: 0.147 },
        { t: 0.43, rx: 0.088, ry: 0.083 },
      ]),
      m.accent,
    ),
  );
  // Waist belt
  g.add(
    new THREE.Mesh(
      loftGeo("z", [
        { t: -0.03, rx: 0.168, ry: 0.128 },
        { t: 0.05, rx: 0.169, ry: 0.129 },
      ]),
      m.dark,
    ),
  );
  // Back harness straps around torso
  for (const side of [-1, 1]) {
    addRounded(g, 0.05, 0.03, 0.42, 0.012, m.dark, [side * 0.125, 0.15, 0.09]);
  }

  // Neck + head (tilted to look down/forward)
  addLimb(g, new THREE.Vector3(0, 0.02, 0.42), new THREE.Vector3(0, 0.055, 0.53), 0.072, 0.068, m.dark);
  const head = buildHead(m);
  head.position.set(0, 0.06, 0.64);
  head.rotation.x = 1.15;
  g.add(head);

  // Rig container on the back (+Y)
  const rig = buildRig(m);
  rig.position.set(0, 0.265, 0.07);
  rig.rotation.x = Math.PI / 2;
  g.add(rig);

  for (const side of [-1, 1]) {
    // Arms spread forward and out
    const sh = new THREE.Vector3(side * 0.225, 0.015, 0.33);
    const el = new THREE.Vector3(side * 0.52, -0.03, 0.45);
    const wr = new THREE.Vector3(side * 0.64, -0.06, 0.79);
    addSphere(g, sh, 0.098, m.suit);
    addLimb(g, sh, el, 0.088, 0.071, m.suit);
    addSphere(g, el, 0.074, m.suit);
    addLimb(g, el, wr, 0.071, 0.054, m.accent);
    // Cuff ring
    addSphere(g, wr, 0.058, m.dark);
    addHand(g, wr, new THREE.Vector3().subVectors(wr, el), m.dark);

    // Legs with bent knees
    const hip = new THREE.Vector3(side * 0.125, 0.0, -0.3);
    const knee = new THREE.Vector3(side * 0.29, 0.27, -0.8);
    const ankle = new THREE.Vector3(side * 0.315, 0.17, -1.21);
    addSphere(g, hip, 0.118, m.suit);
    addLimb(g, hip, knee, 0.11, 0.086, m.suit);
    addSphere(g, knee, 0.092, m.accent);
    addLimb(g, knee, ankle, 0.086, 0.066, m.suit);
    // Harness leg strap around upper thigh
    const thighDir = new THREE.Vector3().subVectors(knee, hip).normalize();
    const strapPos = hip.clone().addScaledVector(thighDir, 0.16);
    addStrapRing(g, strapPos, thighDir, 0.112, m.dark);
    // Boot + sole
    addRounded(g, 0.15, 0.16, 0.3, 0.055, m.dark, [side * 0.315, 0.145, -1.33], [0.38, 0, 0]);
    addRounded(g, 0.158, 0.045, 0.31, 0.02, m.dark, [side * 0.315, 0.09, -1.34], [0.38, 0, 0]);
  }

  mergeByMaterial(g);
  return g;
}

// ---------------------------------------------------------------------------
// Upright sitting pose for the tandem pair under canopy.
// armForward=true: instructor hands raised to risers; false: passenger holding harness.
// ---------------------------------------------------------------------------
export function createSittingSkydiver(colors: SuitColors, armForward = true, hasRig = true): THREE.Group {
  const g = new THREE.Group();
  const m = baseMaterials(colors);

  // Torso
  g.add(
    new THREE.Mesh(
      loftGeo("y", [
        { t: 0.0, rx: 0.16, ry: 0.115 },
        { t: 0.14, rx: 0.158, ry: 0.115 },
        { t: 0.3, rx: 0.152, ry: 0.112 },
        { t: 0.5, rx: 0.178, ry: 0.128 },
        { t: 0.72, rx: 0.208, ry: 0.145 },
        { t: 0.87, rx: 0.222, ry: 0.136 },
        { t: 0.95, rx: 0.085, ry: 0.078 },
      ]),
      m.suit,
    ),
  );
  // Accent chest/shoulder yoke
  g.add(
    new THREE.Mesh(
      loftGeo("y", [
        { t: 0.64, rx: 0.203, ry: 0.145 },
        { t: 0.75, rx: 0.213, ry: 0.145 },
        { t: 0.87, rx: 0.226, ry: 0.139 },
        { t: 0.95, rx: 0.083, ry: 0.076 },
      ]),
      m.accent,
    ),
  );
  // Waist belt
  g.add(
    new THREE.Mesh(
      loftGeo("y", [
        { t: 0.15, rx: 0.165, ry: 0.121 },
        { t: 0.23, rx: 0.16, ry: 0.118 },
      ]),
      m.dark,
    ),
  );

  // Neck + head
  addLimb(g, new THREE.Vector3(0, 0.92, 0.005), new THREE.Vector3(0, 1.07, 0.015), 0.07, 0.066, m.dark);
  const head = buildHead(m);
  head.position.set(0, 1.2, 0.035);
  head.rotation.x = -0.04;
  g.add(head);

  // Rig pack behind (instructor only)
  if (hasRig) {
    const rig = buildRig(m);
    rig.position.set(0, 0.53, -0.27);
    g.add(rig);
  }

  addHarnessStrapsSitting(g, m);

  for (const side of [-1, 1]) {
    // Arms
    const sh = new THREE.Vector3(side * 0.225, 0.865, 0.02);
    const el = armForward
      ? new THREE.Vector3(side * 0.335, 0.69, 0.24)
      : new THREE.Vector3(side * 0.315, 0.67, 0.13);
    const hand = armForward
      ? new THREE.Vector3(side * 0.4, 0.945, 0.46)
      : new THREE.Vector3(side * 0.16, 0.76, 0.23);
    addSphere(g, sh, 0.095, m.suit);
    addLimb(g, sh, el, 0.085, 0.069, m.suit);
    addSphere(g, el, 0.071, m.suit);
    addLimb(g, el, hand, 0.069, 0.053, m.suit);
    addSphere(g, hand, 0.057, m.dark);
    addHand(g, hand, new THREE.Vector3().subVectors(hand, el), m.dark);

    // Legs in seated harness position
    const hip = new THREE.Vector3(side * 0.125, 0.02, 0.03);
    const knee = new THREE.Vector3(side * 0.21, 0.2, 0.54);
    const ankle = new THREE.Vector3(side * 0.21, -0.03, 0.83);
    addSphere(g, hip, 0.118, m.suit);
    addLimb(g, hip, knee, 0.112, 0.087, m.suit);
    addSphere(g, knee, 0.094, m.accent);
    addLimb(g, knee, ankle, 0.087, 0.067, m.suit);

    const thighDir = new THREE.Vector3().subVectors(knee, hip).normalize();
    addStrapRing(g, hip.clone().addScaledVector(thighDir, 0.15), thighDir, 0.114, m.dark);

    // Boots + sole
    addRounded(g, 0.155, 0.155, 0.3, 0.055, m.dark, [side * 0.21, -0.04, 0.95], [0.1, 0, 0]);
    addRounded(g, 0.162, 0.045, 0.31, 0.02, m.dark, [side * 0.21, -0.105, 0.955], [0.1, 0, 0]);
  }

  mergeByMaterial(g);
  return g;
}
