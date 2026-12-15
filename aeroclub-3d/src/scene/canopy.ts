import * as THREE from "three";
import { createSittingSkydiver } from "./skydiver";
import { clamp, lerp } from "./utils";

export interface CanopyRig {
  group: THREE.Group;
  pair: THREE.Group;
  update: (dt: number, time: number, opening: number) => void;
}

const SPAN = 9.6;
const CHORD = 3.3;
const CELLS = 9;
const PIVOT_Y = 6.35;

const arch = (x: number) => -0.72 * Math.pow(x / (SPAN / 2), 2);
const leadingZ = 1.65;

function wingPoint(x: number, c: number, top: boolean): THREE.Vector3 {
  const z = leadingZ - c * CHORD;
  const th = 0.46 * Math.pow(Math.sin(Math.PI * Math.pow(clamp(c, 0.001, 0.999), 0.85)), 0.8);
  const camber = 0.3 * Math.sin(Math.PI * c);
  const y = arch(x) + camber + (top ? th : -th * 0.45);
  return new THREE.Vector3(x, y, z);
}

function buildWing() {
  const palette = [0x1d4e89, 0xff6a2a, 0xf1f2ef, 0xff6a2a, 0xf1f2ef, 0xff6a2a, 0xf1f2ef, 0xff6a2a, 0x1d4e89];
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const nx = 2;
  const nz = 12;
  const cellW = SPAN / CELLS;

  palette.forEach((hex, cell) => {
    const col = new THREE.Color(hex);
    col.multiplyScalar(1.9);
    const x0 = -SPAN / 2 + cell * cellW;
    const x1 = x0 + cellW;

    for (const top of [true, false]) {
      const base = positions.length / 3;
      for (let ix = 0; ix <= nx; ix++) {
        const x = lerp(x0, x1, ix / nx);
        for (let iz = 0; iz <= nz; iz++) {
          const c = iz / nz;
          const p = wingPoint(x, c, top);
          positions.push(p.x, p.y, p.z);
          // faint rib shading at cell edges
          const shade = (top ? 1 : 0.78) * (ix === 0 || ix === nx ? 0.88 : 1);
          colors.push(col.r * shade, col.g * shade, col.b * shade);
        }
      }
      for (let ix = 0; ix < nx; ix++) {
        for (let iz = 0; iz < nz; iz++) {
          const a = base + ix * (nz + 1) + iz;
          const b = a + nz + 1;
          const cIdx = a + 1;
          const d = b + 1;
          if (top) {
            indices.push(a, cIdx, b, b, cIdx, d);
          } else {
            indices.push(a, b, cIdx, b, d, cIdx);
          }
        }
      }
    }
  });

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
    toneMapped: true,
  });
  return new THREE.Mesh(geo, mat);
}

export function createCanopy(): CanopyRig {
  const group = new THREE.Group();

  // Wing group mounted above the pair
  const wingPivot = new THREE.Group();
  wingPivot.position.y = PIVOT_Y;
  const wing = buildWing();
  wingPivot.add(wing);
  group.add(wingPivot);

  // Cell top seams for definition
  const seamPositions: number[] = [];
  for (let i = 1; i < CELLS; i++) {
    const x = -SPAN / 2 + (i * SPAN) / CELLS;
    for (let iz = 0; iz < 12; iz++) {
      const a = wingPoint(x, iz / 12, true);
      const b = wingPoint(x, (iz + 1) / 12, true);
      seamPositions.push(a.x, a.y + 0.025, a.z, b.x, b.y + 0.025, b.z);
    }
  }
  const seamGeo = new THREE.BufferGeometry();
  seamGeo.setAttribute("position", new THREE.Float32BufferAttribute(seamPositions, 3));
  const seams = new THREE.LineSegments(seamGeo, new THREE.LineBasicMaterial({ color: 0x1c2227, transparent: true, opacity: 0.28 }));
  wingPivot.add(seams);

  // Suspension lines (dynamic endpoints)
  const lineXs = [-4.2, -3.1, -2.0, -0.9, 0.9, 2.0, 3.1, 4.2];
  const risers = [new THREE.Vector3(-0.42, 0.98, 0.18), new THREE.Vector3(0.42, 0.98, 0.18)];
  const linePos = new Float32Array(lineXs.length * 2 * 6);
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute("position", new THREE.BufferAttribute(linePos, 3));
  const lines = new THREE.LineSegments(
    lineGeo,
    new THREE.LineBasicMaterial({ color: 0xe8edf0, transparent: true, opacity: 0.72 }),
  );
  group.add(lines);

  // Riser webbing
  const riserMat = new THREE.MeshStandardMaterial({ color: 0x232a30, roughness: 0.8 });
  for (const r of risers) {
    const web = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.85, 0.03), riserMat);
    web.position.set(r.x, r.y - 0.42, r.z);
    web.rotation.x = 0.25;
    group.add(web);
  }

  // Slider
  const slider = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 0.06, 0.52),
    new THREE.MeshStandardMaterial({ color: 0xd6dbdf, roughness: 0.7 }),
  );
  slider.position.set(0, PIVOT_Y - 0.35, 0.6);
  group.add(slider);

  // Tandem pair
  const pair = new THREE.Group();
  const passenger = createSittingSkydiver({ suit: 0xff6a2a, accent: 0xf4f5f6, helmet: 0xf2f4f6, rig: 0x1b2026 }, false, false);
  passenger.position.set(0, -0.18, 0.36);
  const instructor = createSittingSkydiver({ suit: 0x1c3d5c, accent: 0xff6a2a, helmet: 0x23282d, rig: 0x1b2026 }, true, true);
  instructor.position.set(0, -0.02, -0.3);
  instructor.scale.setScalar(1.04);
  pair.add(passenger, instructor);
  // Harness bridge between the two
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.5), riserMat);
  bridge.position.set(0, 0.04, 0.03);
  pair.add(bridge);
  group.add(pair);

  group.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) {
      const m = o as THREE.Mesh;
      m.castShadow = false;
      m.receiveShadow = false;
    }
  });

  function update(_dt: number, time: number, opening: number) {
    // opening: 0 → 1 inflation
    const o = clamp(opening, 0, 1);
    const ease = 1 - Math.pow(1 - o, 3);
    const wobble = Math.sin(time * 5.5) * (1 - o) * 0.08;
    wingPivot.scale.set(lerp(0.16, 1, ease) + wobble, lerp(0.06, 1, ease), lerp(0.3, 1, ease));
    wingPivot.rotation.z = Math.sin(time * 0.7) * 0.018;

    // Slider descends after inflation
    const slide = clamp((o - 0.35) / 0.65, 0, 1);
    slider.position.y = lerp(PIVOT_Y - 0.35, 2.35, slide);
    slider.position.z = lerp(0.55, 0.2, slide);
    const sliderScale = (0.25 + 0.75 * ease) * lerp(1, 0.55, slide);
    slider.scale.set(sliderScale, sliderScale, sliderScale);

    // Recompute line endpoints from scaled wing
    let ptr = 0;
    const sx = wingPivot.scale.x;
    const sy = wingPivot.scale.y;
    const sz = wingPivot.scale.z;
    lineXs.forEach((lx, i) => {
      const x = lx * sx;
      const c = 0.34;
      const base = wingPoint(lx, c, false);
      const sky = new THREE.Vector3(
        x,
        PIVOT_Y + (base.y - 0.06) * sy,
        (leadingZ - c * CHORD) * sz,
      );
      const r = risers[i < lineXs.length / 2 ? 0 : 1];
      linePos[ptr++] = sky.x;
      linePos[ptr++] = sky.y;
      linePos[ptr++] = sky.z;
      linePos[ptr++] = r.x;
      linePos[ptr++] = r.y;
      linePos[ptr++] = r.z;
    });
    lineGeo.attributes.position.needsUpdate = true;
    (lines.material as THREE.LineBasicMaterial).opacity = 0.25 + 0.5 * ease;

    // Gentle pendulum sway of the pair under canopy
    pair.rotation.x = Math.sin(time * 0.85) * 0.03;
    pair.rotation.z = Math.sin(time * 0.63 + 0.6) * 0.025;
  }

  return { group, pair, update };
}
