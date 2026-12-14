import * as THREE from "three";

export interface SuitColors {
  suit: number;
  accent: number;
  helmet: number;
  rig: number;
  visor?: number;
}

function addSeg(
  group: THREE.Group,
  a: THREE.Vector3,
  b: THREE.Vector3,
  r: number,
  mat: THREE.Material,
) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const geo = new THREE.CapsuleGeometry(r, Math.max(0.01, len - r), 5, 10);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.copy(a).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  group.add(mesh);
  return mesh;
}

function baseMaterials(c: SuitColors) {
  return {
    suit: new THREE.MeshStandardMaterial({ color: c.suit, roughness: 0.78, metalness: 0.02 }),
    accent: new THREE.MeshStandardMaterial({ color: c.accent, roughness: 0.62, metalness: 0.03 }),
    helmet: new THREE.MeshStandardMaterial({ color: c.helmet, roughness: 0.32, metalness: 0.18 }),
    rig: new THREE.MeshStandardMaterial({ color: c.rig, roughness: 0.85, metalness: 0.02 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x15191d, roughness: 0.7, metalness: 0.1 }),
    visor: new THREE.MeshStandardMaterial({
      color: c.visor ?? 0x0b141c,
      roughness: 0.06,
      metalness: 0.95,
    }),
  };
}

function addRigPack(group: THREE.Group, mats: ReturnType<typeof baseMaterials>, backZ: number, y: number) {
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.6, 0.26), mats.rig);
  pack.position.set(0, y, backZ);
  group.add(pack);
  const top = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.2), mats.accent);
  top.position.set(0, y + 0.36, backZ);
  group.add(top);
  const reserve = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.26, 0.12), mats.dark);
  reserve.position.set(0, y - 0.12, backZ - 0.12);
  group.add(reserve);
}

/** Freefall belly-to-earth pose. Body axis along Z (head toward +Z), belly down (-Y). */
export function createBellySkydiver(colors: SuitColors): THREE.Group {
  const g = new THREE.Group();
  const m = baseMaterials(colors);

  // Torso: hips (0,0,-0.28) → chest (0,0.02,0.3)
  addSeg(g, new THREE.Vector3(0, 0, -0.3), new THREE.Vector3(0, 0.04, 0.34), 0.21, m.suit);
  addSeg(g, new THREE.Vector3(0, 0.04, 0.34), new THREE.Vector3(0, 0.08, 0.56), 0.16, m.accent);

  // Head + helmet + goggles
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.145, 16, 12), m.helmet);
  head.position.set(0, 0.15, 0.74);
  g.add(head);
  const visor = new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 10), m.visor);
  visor.scale.set(0.92, 0.62, 0.62);
  visor.position.set(0, 0.12, 0.77);
  g.add(visor);
  const goggles = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.1), m.visor);
  goggles.position.set(0, 0.1, 0.85);
  g.add(goggles);

  // Back rig
  addRigPack(g, m, 0, 0.38);
  const pack = g.children[g.children.length - 3] as THREE.Mesh;
  pack.position.set(0, 0.33, 0.05);
  pack.rotation.x = Math.PI / 2;
  const top = g.children[g.children.length - 2] as THREE.Mesh;
  top.position.set(0, 0.34, 0.4);
  top.rotation.x = Math.PI / 2;
  const reserve = g.children[g.children.length - 1] as THREE.Mesh;
  reserve.position.set(0, 0.48, 0.05);

  for (const side of [-1, 1]) {
    // Arms: shoulder → elbow → wrist (spread forward and out)
    const sh = new THREE.Vector3(side * 0.23, 0.02, 0.38);
    const el = new THREE.Vector3(side * 0.56, -0.04, 0.44);
    const wr = new THREE.Vector3(side * 0.62, -0.1, 0.82);
    addSeg(g, sh, el, 0.085, m.suit);
    addSeg(g, el, wr, 0.075, m.accent);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), m.dark);
    hand.position.copy(wr);
    g.add(hand);

    // Legs: hip → knee → ankle (knees bent upward)
    const hip = new THREE.Vector3(side * 0.14, 0, -0.3);
    const knee = new THREE.Vector3(side * 0.3, 0.3, -0.85);
    const ankle = new THREE.Vector3(side * 0.32, 0.18, -1.28);
    addSeg(g, hip, knee, 0.105, m.suit);
    addSeg(g, knee, ankle, 0.085, m.suit);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.16, 0.28), m.dark);
    boot.position.set(side * 0.32, 0.14, -1.36);
    boot.rotation.x = 0.35;
    g.add(boot);
  }

  g.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).castShadow = false;
  });
  return g;
}

/** Upright sitting pose for the tandem pair under canopy. Faces +Z, pelvis near origin. */
export function createSittingSkydiver(colors: SuitColors, armForward = true): THREE.Group {
  const g = new THREE.Group();
  const m = baseMaterials(colors);

  // Torso
  addSeg(g, new THREE.Vector3(0, 0.08, 0), new THREE.Vector3(0, 0.86, 0.02), 0.2, m.suit);
  addSeg(g, new THREE.Vector3(0, 0.86, 0.02), new THREE.Vector3(0, 1.04, 0.03), 0.15, m.accent);

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), m.helmet);
  head.position.set(0, 1.2, 0.05);
  g.add(head);
  const goggles = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.085, 0.1), m.visor);
  goggles.position.set(0, 1.21, 0.17);
  g.add(goggles);

  // Rig pack behind the instructor (or passenger), attached at back
  addRigPack(g, m, -0.29, 0.52);

  // Harness shoulder straps
  for (const side of [-1, 1]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.66, 0.42), m.dark);
    strap.position.set(side * 0.19, 0.5, 0.01);
    g.add(strap);
    // chest strap
    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.055, 0.42), m.dark);
    chest.position.set(0, 0.62, 0.01);
    g.add(chest);

    // Arms: shoulder → elbow → hand holding risers / straps
    const sh = new THREE.Vector3(side * 0.24, 0.92, 0.03);
    const el = armForward ? new THREE.Vector3(side * 0.31, 0.64, 0.16) : new THREE.Vector3(side * 0.32, 0.7, 0.08);
    const hand = armForward ? new THREE.Vector3(side * 0.2, 0.78, 0.38) : new THREE.Vector3(side * 0.26, 0.55, 0.26);
    addSeg(g, sh, el, 0.085, m.suit);
    addSeg(g, el, hand, 0.07, m.accent);
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.078, 10, 8), m.dark);
    h.position.copy(hand);
    g.add(h);

    // Legs: hip → knee → ankle (sitting)
    const hip = new THREE.Vector3(side * 0.13, 0.06, 0.03);
    const knee = new THREE.Vector3(side * 0.2, 0.26, 0.55);
    const ankle = new THREE.Vector3(side * 0.2, 0.0, 0.86);
    addSeg(g, hip, knee, 0.115, m.suit);
    addSeg(g, knee, ankle, 0.09, m.accent);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.3), m.dark);
    boot.position.set(side * 0.2, -0.04, 0.98);
    g.add(boot);
  }

  return g;
}
