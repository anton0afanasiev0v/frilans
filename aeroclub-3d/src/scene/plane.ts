import * as THREE from "three";
import { makeCanvasTexture, roundRect, tubeBetween } from "./utils";

export interface PlaneRig {
  group: THREE.Group;
  propeller: THREE.Object3D;
  propDisc: THREE.Mesh;
  setPropSpeed: (radPerSec: number) => void;
  update: (dt: number) => void;
  spinWheels: (angle: number) => void;
}

function roundedWingGeometry(span: number, chord: number, thickness: number) {
  const shape = new THREE.Shape();
  const hw = span / 2;
  const hc = chord / 2;
  const r = Math.min(chord * 0.42, span * 0.08);
  shape.moveTo(-hw + r, -hc);
  shape.lineTo(hw - r, -hc);
  shape.quadraticCurveTo(hw, -hc, hw, -hc + r);
  shape.lineTo(hw, hc - r);
  shape.quadraticCurveTo(hw, hc, hw - r, hc);
  shape.lineTo(-hw + r, hc);
  shape.quadraticCurveTo(-hw, hc, -hw, hc - r);
  shape.lineTo(-hw, -hc + r);
  shape.quadraticCurveTo(-hw, -hc, -hw + r, -hc);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: thickness * 0.42,
    bevelSize: thickness * 0.45,
    bevelSegments: 3,
    curveSegments: 8,
  });
  geo.translate(0, 0, -thickness / 2);
  // shape XY (span, chord) extruded along Z → span X, chord Z, thickness Y
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function finGeometry(thickness: number) {
  const shape = new THREE.Shape();
  // x = fuselage z direction (positive = forward), y = height
  shape.moveTo(-3.4, 0);
  shape.lineTo(-3.0, 0.2);
  shape.quadraticCurveTo(-2.55, 1.3, -1.9, 2.35);
  shape.quadraticCurveTo(-1.75, 2.55, -1.45, 2.5);
  shape.lineTo(0.1, 2.2);
  shape.quadraticCurveTo(0.35, 2.12, 0.28, 1.8);
  shape.lineTo(0.05, 0);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -thickness / 2);
  // shape x → world z (forward), extrude z → world x
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function makeFuselageTexture() {
  return makeCanvasTexture(1024, 512, (ctx, w, h) => {
    // u = around, v = along (v=0 tail … v=1 nose); canvas y is flipped (flipY)
    const yOf = (v: number) => (1 - v) * h;
    const rect = (u1: number, u2: number, v1: number, v2: number) =>
      ctx.fillRect(u1 * w, yOf(v2), (u2 - u1) * w, (v2 - v1) * h);

    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#f4f6f7");
    g.addColorStop(0.5, "#e8edf0");
    g.addColorStop(1, "#dfe6ea");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Blue cheat-lines along both sides
    for (const side of [0, 0.5]) {
      ctx.fillStyle = "#1d4e89";
      rect(side + 0.175, side + 0.325, 0.06, 0.93);
      ctx.fillStyle = "#ff6a2a";
      rect(side + 0.325, side + 0.34, 0.12, 0.93);
      ctx.fillStyle = "rgba(8,25,45,0.35)";
      rect(side + 0.175, side + 0.325, 0.06, 0.07);
    }

    // Cabin windows
    for (const side of [0, 0.5]) {
      for (const v of [0.5, 0.58, 0.66, 0.74]) {
        const cx = (side + 0.25) * w;
        const cy = yOf(v);
        ctx.fillStyle = "#0f1c26";
        roundRect(ctx, cx - 13, cy - 16, 26, 32, 7);
        ctx.fill();
        ctx.strokeStyle = "rgba(220,235,245,0.55)";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = "rgba(130,180,215,0.35)";
        roundRect(ctx, cx - 8, cy - 12, 8, 22, 4);
        ctx.fill();
      }
      // Door outline
      ctx.strokeStyle = "rgba(20,45,70,0.45)";
      ctx.lineWidth = 2;
      ctx.strokeRect((side + 0.205) * w, yOf(0.47), 0.09 * w, 0.045 * h);
    }

    // Panel seams
    ctx.strokeStyle = "rgba(30,50,70,0.16)";
    ctx.lineWidth = 1.5;
    for (const v of [0.2, 0.36, 0.88]) {
      ctx.beginPath();
      ctx.moveTo(0, yOf(v));
      ctx.lineTo(w, yOf(v));
      ctx.stroke();
    }
    // subtle rivet rows
    ctx.fillStyle = "rgba(50,70,90,0.18)";
    for (let i = 0; i < 140; i++) {
      const u = i / 140;
      ctx.beginPath();
      ctx.arc(u * w, yOf(0.9), 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function makeDecalTexture() {
  return makeCanvasTexture(
    512,
    96,
    (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#ffffff";
      ctx.font = "600 54px Sora, Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("1 АЭРОКЛУБ", w / 2, h / 2 + 2);
    },
    { wrap: false },
  );
}

export function createPlane(): PlaneRig {
  const group = new THREE.Group();

  const silver = new THREE.MeshStandardMaterial({ color: 0xd4dde2, roughness: 0.36, metalness: 0.55 });
  const silverDark = new THREE.MeshStandardMaterial({ color: 0x9aa8b1, roughness: 0.45, metalness: 0.6 });
  const blue = new THREE.MeshStandardMaterial({ color: 0x1d4e89, roughness: 0.4, metalness: 0.3 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x2b343c, roughness: 0.4, metalness: 0.8 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x14171a, roughness: 0.95, metalness: 0 });
  const glass = new THREE.MeshStandardMaterial({
    color: 0x0a1722,
    roughness: 0.08,
    metalness: 0.9,
    transparent: true,
    opacity: 0.92,
  });
  const fuselageMat = new THREE.MeshStandardMaterial({
    map: makeFuselageTexture(),
    roughness: 0.42,
    metalness: 0.22,
    side: THREE.DoubleSide,
  });

  // ---- Fuselage (lathe along Z) ----
  const profile: Array<[number, number]> = [
    [0.08, -6.3],
    [0.3, -6.1],
    [0.46, -5.4],
    [0.62, -4.4],
    [0.82, -3.2],
    [0.99, -2.2],
    [1.07, -1.0],
    [1.07, 0.4],
    [1.01, 1.6],
    [0.95, 2.8],
    [0.93, 4.2],
    [0.9, 5.2],
    [0.76, 5.5],
    [0.3, 5.62],
  ];
  const lathePts = profile.map(([r, z]) => new THREE.Vector2(r, z));
  const fuselageGeo = new THREE.LatheGeometry(lathePts, 40);
  fuselageGeo.rotateX(Math.PI / 2);
  fuselageGeo.computeVertexNormals();
  const fuselage = new THREE.Mesh(fuselageGeo, fuselageMat);
  fuselage.position.y = 2.16;
  group.add(fuselage);

  // Belly fairing (slightly darker underside shape)
  const bellyGeo = new THREE.CapsuleGeometry(0.5, 3.4, 6, 14);
  bellyGeo.rotateX(Math.PI / 2);
  const belly = new THREE.Mesh(bellyGeo, silverDark);
  belly.scale.set(0.9, 0.6, 1);
  belly.position.set(0, 1.42, 1.2);
  group.add(belly);

  // Cockpit glazing
  const canopyGeo = new THREE.SphereGeometry(1, 24, 14);
  const canopy = new THREE.Mesh(canopyGeo, glass);
  canopy.scale.set(0.62, 0.52, 1.35);
  canopy.position.set(0, 2.72, 2.55);
  group.add(canopy);
  // Canopy frame
  const frameMat = new THREE.MeshStandardMaterial({ color: 0xdfe6ea, roughness: 0.4, metalness: 0.4 });
  for (const z of [1.65, 2.55, 3.45]) {
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.035, 6, 20, Math.PI), frameMat);
    arch.scale.set(1, 0.85, 1);
    arch.position.set(0, 2.68, z);
    group.add(arch);
  }

  // ---- Wings ----
  const upperWing = new THREE.Mesh(roundedWingGeometry(18.0, 2.3, 0.3), silver);
  upperWing.position.set(0, 4.5, 1.0);
  upperWing.rotation.x = 0.035;
  group.add(upperWing);
  // Upper wing center section (blue stripe)
  const upperStripe = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.1, 2.06), blue);
  upperStripe.position.set(0, 4.68, 0.98);
  upperStripe.rotation.x = 0.035;
  group.add(upperStripe);

  const lowerWing = new THREE.Mesh(roundedWingGeometry(13.6, 2.15, 0.28), silver);
  lowerWing.position.set(0, 2.6, 1.72);
  lowerWing.rotation.x = 0.02;
  group.add(lowerWing);
  // Ailerons / flaps (slightly separated trailing surfaces)
  const trailingMat = new THREE.MeshStandardMaterial({ color: 0xb8c3ca, roughness: 0.45, metalness: 0.5 });
  for (const side of [-1, 1]) {
    const aU = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.07, 0.42), trailingMat);
    aU.position.set(side * 6.4, 4.5, -0.22);
    aU.rotation.x = 0.035;
    group.add(aU);
    const aL = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.07, 0.38), trailingMat);
    aL.position.set(side * 5.1, 2.6, 0.6);
    group.add(aL);
  }

  // ---- Wing struts and bracing ----
  const strutMat = silverDark;
  for (const side of [-1, 1]) {
    const pairs: Array<[THREE.Vector3, THREE.Vector3]> = [
      [new THREE.Vector3(side * 1.25, 3.25, 1.15), new THREE.Vector3(side * 1.25, 4.45, 1.2)],
      [new THREE.Vector3(side * 2.35, 2.62, 1.72), new THREE.Vector3(side * 2.35, 4.4, 1.32)],
      [new THREE.Vector3(side * 5.1, 2.62, 1.72), new THREE.Vector3(side * 5.25, 4.4, 1.25)],
      [new THREE.Vector3(side * 6.25, 2.62, 1.72), new THREE.Vector3(side * 6.65, 4.4, 1.2)],
    ];
    for (const [a, b] of pairs) {
      group.add(tubeBetween(a, b, 0.075, strutMat, 10));
    }
    // diagonal bracing wires
    const wire = new THREE.MeshStandardMaterial({ color: 0x56616a, roughness: 0.5, metalness: 0.7 });
    group.add(tubeBetween(new THREE.Vector3(side * 2.35, 2.62, 1.72), new THREE.Vector3(side * 5.25, 4.4, 1.3), 0.022, wire, 6));
    group.add(tubeBetween(new THREE.Vector3(side * 5.1, 2.62, 1.72), new THREE.Vector3(side * 2.35, 4.4, 1.3), 0.022, wire, 6));
    // wingtip nav light
    const navMat = new THREE.MeshStandardMaterial({
      color: side < 0 ? 0xff2a2a : 0x27ff6a,
      emissive: side < 0 ? 0xff2020 : 0x20ff60,
      emissiveIntensity: 1.6,
      roughness: 0.3,
    });
    const nav = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), navMat);
    nav.position.set(side * 8.96, 4.5, 0.4);
    group.add(nav);
  }

  // ---- Tail ----
  const fin = new THREE.Mesh(finGeometry(0.18), blue);
  fin.position.set(0, 3.1, -2.7);
  group.add(fin);
  const hStab = new THREE.Mesh(roundedWingGeometry(6.4, 1.7, 0.16), silver);
  hStab.position.set(0, 3.25, -5.25);
  group.add(hStab);

  // ---- Nose / engine ----
  const cowlGeo = new THREE.CylinderGeometry(0.98, 1.06, 0.95, 32, 1, true);
  cowlGeo.rotateX(Math.PI / 2);
  const cowlMat = new THREE.MeshStandardMaterial({ color: 0x22313e, roughness: 0.35, metalness: 0.85, side: THREE.DoubleSide });
  const cowl = new THREE.Mesh(cowlGeo, cowlMat);
  cowl.position.set(0, 2.16, 5.85);
  group.add(cowl);
  const cowlRing = new THREE.Mesh(new THREE.TorusGeometry(0.99, 0.07, 10, 36), darkMetal);
  cowlRing.position.set(0, 2.16, 6.32);
  group.add(cowlRing);
  const cowlBack = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.06, 10, 36), blue);
  cowlBack.position.set(0, 2.16, 5.4);
  group.add(cowlBack);

  // Radial engine cylinders
  const cylinderMat = new THREE.MeshStandardMaterial({ color: 0x3c464e, roughness: 0.5, metalness: 0.75 });
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.48, 10), cylinderMat);
    cyl.position.set(Math.cos(a) * 0.6, 2.16 + Math.sin(a) * 0.6, 6.36);
    cyl.rotation.z = a - Math.PI / 2;
    group.add(cyl);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.1, 8), darkMetal);
    cap.position.set(Math.cos(a) * 0.86, 2.16 + Math.sin(a) * 0.86, 6.36);
    cap.rotation.z = a - Math.PI / 2;
    group.add(cap);
  }
  const crank = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.3, 16), darkMetal);
  crank.rotation.x = Math.PI / 2;
  crank.position.set(0, 2.16, 6.45);
  group.add(crank);

  // Exhaust pipe
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.7, 10), darkMetal);
  exhaust.rotation.x = Math.PI / 2;
  exhaust.position.set(-0.72, 1.5, 4.3);
  group.add(exhaust);

  // ---- Propeller ----
  const propeller = new THREE.Group();
  propeller.position.set(0, 2.16, 6.62);
  const spinnerGeo = new THREE.ConeGeometry(0.3, 0.75, 20);
  spinnerGeo.rotateX(Math.PI / 2);
  const spinner = new THREE.Mesh(spinnerGeo, new THREE.MeshStandardMaterial({ color: 0xd9e0e5, roughness: 0.3, metalness: 0.8 }));
  spinner.position.z = 0.32;
  propeller.add(spinner);

  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-0.12, 0.24);
  bladeShape.quadraticCurveTo(-0.21, 1.1, -0.17, 2.05);
  bladeShape.quadraticCurveTo(-0.14, 2.32, 0, 2.38);
  bladeShape.quadraticCurveTo(0.14, 2.32, 0.17, 2.05);
  bladeShape.quadraticCurveTo(0.21, 1.1, 0.12, 0.24);
  bladeShape.closePath();
  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.055,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  bladeGeo.translate(0, 0, -0.027);
  const bladeMat = new THREE.MeshStandardMaterial({ color: 0x1c2126, roughness: 0.5, metalness: 0.35 });
  const tipMat = new THREE.MeshStandardMaterial({ color: 0xf2c230, roughness: 0.45, metalness: 0.1 });
  for (let i = 0; i < 4; i++) {
    const blade = new THREE.Group();
    blade.add(new THREE.Mesh(bladeGeo, bladeMat));
    const tip = new THREE.Mesh(new THREE.ExtrudeGeometry(bladeShape, { depth: 0.06, bevelEnabled: false }), tipMat);
    // Clip visually: a small band at the tip
    tip.scale.set(0.86, 0.13, 1);
    tip.position.set(0, 2.04, -0.03);
    blade.add(tip);
    blade.rotation.z = (i * Math.PI) / 2;
    propeller.add(blade);
  }
  group.add(propeller);

  const propDiscGeo = new THREE.CircleGeometry(2.36, 48);
  const propDiscMat = new THREE.MeshBasicMaterial({
    color: 0xd7dfe5,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const propDisc = new THREE.Mesh(propDiscGeo, propDiscMat);
  propDisc.position.set(0, 2.16, 6.66);
  group.add(propDisc);

  // ---- Landing gear ----
  const wheels: THREE.Mesh[] = [];
  for (const side of [-1, 1]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.32, 24), rubber);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(side * 2.05, 0.56, 1.3);
    group.add(wheel);
    wheels.push(wheel);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.34, 16), silver);
    hub.rotation.z = Math.PI / 2;
    hub.position.copy(wheel.position);
    group.add(hub);
    const fairing = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.7, 4, 10), blue);
    fairing.rotation.x = Math.PI / 2;
    fairing.scale.set(1, 0.75, 0.7);
    fairing.position.set(side * 2.05, 1.15, 1.15);
    group.add(fairing);
    group.add(
      tubeBetween(
        new THREE.Vector3(side * 1.3, 1.55, 1.45),
        new THREE.Vector3(side * 2.0, 0.68, 1.3),
        0.085,
        strutMat,
        10,
      ),
    );
    group.add(
      tubeBetween(
        new THREE.Vector3(side * 1.45, 1.75, 0.95),
        new THREE.Vector3(side * 2.0, 0.72, 1.25),
        0.06,
        strutMat,
        10,
      ),
    );
  }
  // Tail wheel
  const tailWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 18), rubber);
  tailWheel.rotation.z = Math.PI / 2;
  tailWheel.position.set(0, 0.24, -5.95);
  group.add(tailWheel);
  wheels.push(tailWheel);
  group.add(tubeBetween(new THREE.Vector3(0, 1.7, -5.7), new THREE.Vector3(0, 0.3, -5.95), 0.06, strutMat, 8));

  // ---- Fuselage decals ----
  const decalMat = new THREE.MeshBasicMaterial({
    map: makeDecalTexture(),
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  for (const side of [-1, 1]) {
    const decal = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.47), decalMat);
    decal.position.set(side * 1.075, 2.24, -1.6);
    decal.rotation.y = side * (Math.PI / 2);
    decal.rotation.z = side * 0.0;
    group.add(decal);
  }

  // Antenna wire
  const wireMat = new THREE.MeshBasicMaterial({ color: 0x40484f });
  group.add(tubeBetween(new THREE.Vector3(0.0, 3.5, 2.2), new THREE.Vector3(0.0, 5.4, -2.6), 0.012, wireMat, 4));

  // Shadows
  group.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) {
      const m = o as THREE.Mesh;
      if (m.material !== propDiscMat && m.material !== decalMat) {
        m.castShadow = true;
        m.receiveShadow = true;
      }
    }
  });

  let targetSpeed = 6;
  let speed = 6;
  let wheelAngle = 0;

  return {
    group,
    propeller,
    propDisc,
    setPropSpeed(radPerSec: number) {
      targetSpeed = radPerSec;
    },
    spinWheels(angle: number) {
      wheelAngle = angle;
      for (const w of wheels) w.rotation.x = wheelAngle;
    },
    update(dt: number) {
      speed += (targetSpeed - speed) * Math.min(1, dt * 2.2);
      propeller.rotation.z += speed * dt;
      const blur = THREE.MathUtils.clamp((speed - 14) / 28, 0, 1);
      (propDisc.material as THREE.MeshBasicMaterial).opacity = blur * 0.16;
      propDisc.rotation.z = propeller.rotation.z * 0.35;
      // subtle prop wash shake
      group.rotation.z = Math.sin(performance.now() * 0.011) * 0.0009 * blur;
    },
  };
}
