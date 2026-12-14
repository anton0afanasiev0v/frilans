import * as THREE from "three";
import { createWorld, type TimePreset, type World, type Quality } from "./world";
import { createPlane, type PlaneRig } from "./plane";
import { createCanopy, type CanopyRig } from "./canopy";
import { createBellySkydiver } from "./skydiver";
import { clamp, damp, lerp, makeCanvasTexture, smoothstep } from "./utils";

export interface PointerState {
  x: number;
  y: number;
}

export interface HotspotProjection {
  key: "plane" | "rig" | "cert";
  x: number;
  y: number;
  visible: boolean;
}

export interface AudioTargets {
  engine: number;
  wind: number;
  rush: number;
  canopy: number;
}

export interface FlightUpdate {
  chapter: number;
  u: number;
  pointer: PointerState;
  time: number;
  dt: number;
}

const PARK = new THREE.Vector3(-26, 0, 6);
const PARK_ROT = 0.24;
const RUN_START_Z = 250;
const RUNWAY_END_Z = -740;

function detectQuality(): Quality {
  const params = new URLSearchParams(location.search);
  const q = params.get("quality");
  if (q === "high" || q === "medium" || q === "low") return q;
  const ua = navigator.userAgent;
  const mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua) || matchMedia("(pointer: coarse)").matches;
  const mem = (navigator as unknown as { deviceMemory?: number }).deviceMemory ?? 8;
  const cores = navigator.hardwareConcurrency ?? 8;
  if (mobile) return mem <= 4 || cores <= 4 ? "low" : "medium";
  if (mem <= 4 || cores <= 4) return "medium";
  return "high";
}

function makeCertBoardTexture() {
  return makeCanvasTexture(
    512,
    360,
    (ctx, w, h) => {
      ctx.fillStyle = "#f1ede3";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#ff6a2a";
      ctx.lineWidth = 14;
      ctx.strokeRect(18, 18, w - 36, h - 36);
      ctx.strokeStyle = "rgba(29,78,137,0.35)";
      ctx.lineWidth = 2;
      ctx.strokeRect(34, 34, w - 68, h - 68);
      ctx.fillStyle = "#ff6a2a";
      ctx.font = "700 26px 'Instrument Sans', Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("ПОДАРОЧНЫЙ СЕРТИФИКАТ", w / 2, 98);
      ctx.fillStyle = "#12283c";
      ctx.font = "300 92px Sora, Arial, sans-serif";
      ctx.fillText("4000", w / 2, 196);
      ctx.font = "600 28px 'Instrument Sans', Arial, sans-serif";
      ctx.fillStyle = "#1d4e89";
      ctx.fillText("ПРЫЖОК С ИНСТРУКТОРОМ", w / 2, 242);
      ctx.fillStyle = "#5a6670";
      ctx.font = "500 24px 'Instrument Sans', Arial, sans-serif";
      ctx.fillText("от 9 400 ₽ · 12 вариантов", w / 2, 292);
    },
    { wrap: false },
  );
}

export class FlightScene {
  readonly quality: Quality;
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly world: World;
  readonly plane: PlaneRig;
  readonly canopy: CanopyRig;
  readonly buddies: THREE.Group;
  readonly hotspots: HotspotProjection[] = [];

  private canvas: HTMLCanvasElement;
  private bass = new THREE.Group();
  private certBoard: THREE.Group;
  private anchors: Record<"plane" | "rig" | "cert", THREE.Vector3>;
  private tmpV = new THREE.Vector3();
  private tmpV2 = new THREE.Vector3();
  private camTarget = new THREE.Vector3();
  private pointerSmooth = { x: 0, y: 0 };
  private wheelAngle = 0;
  private frame = 0;
  private pixelRatioCap: number;
  private hotspotsActive = false;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.quality = detectQuality();
    this.pixelRatioCap = this.quality === "high" ? 1.75 : this.quality === "medium" ? 1.35 : 1;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: this.quality !== "low",
      powerPreference: "high-performance",
      alpha: false,
      stencil: false,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.pixelRatioCap));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.92;
    this.renderer.shadowMap.enabled = this.quality !== "low";
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(52, 1, 0.2, 60000);

    this.world = createWorld(this.scene, this.quality);
    this.world.applyEnvironment(this.renderer);

    // Jump plane
    this.plane = createPlane();
    this.plane.group.rotation.order = "YXZ";
    this.scene.add(this.plane.group);

    // Canopy & tandem pair
    this.canopy = createCanopy();
    this.canopy.group.rotation.order = "YXZ";
    this.scene.add(this.canopy.group);
    this.canopy.group.visible = false;

    // Freefall buddies
    this.buddies = new THREE.Group();
    const suits = [
      { suit: 0x1d4e89, accent: 0xf0f2f4, helmet: 0x22272c, rig: 0x1a1e22 },
      { suit: 0xe9ecee, accent: 0xff6a2a, helmet: 0xf0f2f4, rig: 0x23282e },
      { suit: 0xc62f2f, accent: 0xf2f2f0, helmet: 0x22272c, rig: 0x1a1e22 },
    ];
    suits.forEach((s, i) => {
      const d = createBellySkydiver(s);
      d.userData.phase = i * 2.1;
      this.buddies.add(d);
    });
    this.buddies.visible = false;
    this.scene.add(this.buddies);

    // Certificate board prop on the apron (hotspot anchor)
    this.certBoard = new THREE.Group();
    const boardMat = new THREE.MeshStandardMaterial({ map: makeCertBoardTexture(), roughness: 0.8 });
    const board = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.4, 0.08), boardMat);
    board.position.y = 1.35;
    board.castShadow = true;
    board.rotation.x = -0.12;
    this.certBoard.add(board);
    const legMat = new THREE.MeshStandardMaterial({ color: 0x3c342c, roughness: 0.9 });
    for (const side of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.5, 0.09), legMat);
      leg.position.set(side * 0.8, 0.72, 0.25);
      leg.rotation.x = -0.3;
      leg.castShadow = true;
      this.certBoard.add(leg);
      const leg2 = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.5, 0.09), legMat);
      leg2.position.set(side * 0.8, 0.72, -0.2);
      leg2.rotation.x = 0.28;
      leg2.castShadow = true;
      this.certBoard.add(leg2);
    }
    this.certBoard.position.set(-20.5, 0.15, 11.5);
    this.certBoard.rotation.y = 0.8;
    this.scene.add(this.certBoard);

    this.anchors = {
      plane: new THREE.Vector3(),
      rig: new THREE.Vector3(),
      cert: new THREE.Vector3(-20.5, 2.3, 11.5),
    };

    this.world.setTimeOfDay("day", true);
    this.resize();
  }

  setTimeOfDay(preset: TimePreset, instant = false) {
    this.world.setTimeOfDay(preset, instant);
  }

  setAirfield(name: string) {
    this.world.setAirfield(name);
  }

  setPixelRatio(ratio: number) {
    this.pixelRatioCap = ratio;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, ratio));
    this.resize();
  }

  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    // widen vertical field of view on portrait screens so the scene still reads
    this.camera.fov = h > w * 1.15 ? 62 : 52;
    this.camera.updateProjectionMatrix();
  }

  private setPlaneAtPark() {
    const g = this.plane.group;
    g.position.copy(PARK);
    g.position.y = 0.18;
    g.rotation.set(0, PARK_ROT, 0);
    g.visible = true;
    this.plane.setPropSpeed(9);
  }

  private updateHotspotAnchors() {
    this.plane.group.updateMatrixWorld(true);
    this.anchors.plane.copy(this.tmpV.set(0.3, 5.1, 2.1)).applyMatrix4(this.plane.group.matrixWorld);
    this.anchors.rig.copy(this.tmpV.set(1.12, 2.35, 1.2)).applyMatrix4(this.plane.group.matrixWorld);
    this.anchors.cert.set(-20.5, 2.35, 11.5);
  }

  private projectHotspots() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const keys: Array<"plane" | "rig" | "cert"> = ["plane", "rig", "cert"];
    this.hotspots.length = 0;
    for (const key of keys) {
      this.tmpV.copy(this.anchors[key]).project(this.camera);
      const x = (this.tmpV.x * 0.5 + 0.5) * w;
      const y = (-this.tmpV.y * 0.5 + 0.5) * h;
      const visible =
        this.hotspotsActive &&
        this.tmpV.z < 1 &&
        this.tmpV.z > -1 &&
        x > 24 &&
        x < w - 24 &&
        y > 84 &&
        y < h - 24;
      this.hotspots.push({ key, x, y, visible });
    }
  }

  /** chapter: 0..4, u: 0..1 progress inside the chapter */
  update({ chapter, u, pointer, time, dt }: FlightUpdate) {
    this.frame++;
    this.pointerSmooth.x = damp(this.pointerSmooth.x, pointer.x, 4.5, dt);
    this.pointerSmooth.y = damp(this.pointerSmooth.y, pointer.y, 4.5, dt);
    const px = this.pointerSmooth.x;
    const py = this.pointerSmooth.y;
    const cam = this.camera;
    const portrait = window.innerWidth <= 760 && window.innerHeight > window.innerWidth;
    let fovTarget = 52;
    let fogFactor = 1;
    let exposureBoost = 1;
    this.hotspotsActive = false;
    this.certBoard.visible = false;
    this.canopy.group.visible = false;
    this.buddies.visible = false;
    this.buddies.position.set(0, 0, 0);
    this.buddies.rotation.set(0, 0, 0);

    if (chapter === 0) {
      // ---------- 01 AIRFIELD ----------
      this.setPlaneAtPark();
      this.plane.group.visible = true;
      this.certBoard.visible = true;
      this.world.setAirfieldDetail(true);
      this.updateHotspotAnchors();
      this.hotspotsActive = true;

      const angle = 0.79 + u * 0.2 + px * 0.32;
      const radius = portrait ? lerp(39, 35, smoothstep(0, 1, u)) : lerp(27.5, 24.5, smoothstep(0, 1, u));
      const height = (portrait ? lerp(3.6, 3.1, u) : lerp(2.7, 2.25, u)) - py * 0.55;
      cam.position.set(
        PARK.x + Math.sin(angle) * radius,
        Math.max(1.1, height),
        PARK.z + Math.cos(angle) * radius,
      );
      // Keep the aircraft right-of-centre on wide screens so the headline breathes;
      // on portrait screens lower it into the clear band between headline and panel.
      const shift = window.innerWidth > 900 ? 4.4 : 0;
      this.camTarget.set(
        PARK.x - Math.cos(angle) * shift,
        (portrait ? 6.6 : 2.55) + py * 0.2,
        PARK.z + Math.sin(angle) * shift,
      );
      cam.lookAt(this.camTarget);
      cam.rotateZ(Math.sin(time * 0.4) * 0.003);
      fovTarget = 49;
      fogFactor = 1;
      this.world.setShadowTarget(-30, 0, 0);
    } else if (chapter === 1) {
      // ---------- 02 CLIMB ----------
      this.world.setAirfieldDetail(cam.position.y < 170 && u < 0.45);
      const g = this.plane.group;
      const rollEnd = 0.3;
      const rollDist = 430;
      let pitch = 0;
      let bank = 0;
      if (u < rollEnd) {
        const t = u / rollEnd;
        const dist = Math.pow(t, 1.75) * rollDist * 0.72 + t * rollDist * 0.28;
        g.position.set(0, 0.18, RUN_START_Z - dist);
        g.rotation.set(0, Math.PI, 0.012 * Math.sin(t * 34) * (1 - t));
        this.wheelAngle += dt * (4 + t * 30);
        this.plane.spinWheels(this.wheelAngle);
        this.plane.setPropSpeed(52);
        fovTarget = lerp(50, 56, t);
      } else {
        const v = (u - rollEnd) / (1 - rollEnd);
        const climb = Math.pow(v, 1.12);
        const y = climb * 3820;
        const z = RUN_START_Z - rollDist * 0.72 - rollDist * 0.28 - v * 1120;
        const liftoff = smoothstep(0, 0.12, v);
        const levelOff = 1 - smoothstep(0.55, 0.95, v);
        pitch = 0.19 * liftoff * levelOff + 0.035 * (1 - liftoff);
        bank = Math.sin(v * Math.PI * 2.2) * 0.07 * smoothstep(0.2, 0.5, v) * levelOff;
        g.position.set(Math.sin(v * 2.1) * 26 * v, 0.18 + y, z);
        g.rotation.set(-pitch, Math.PI, bank);
        this.plane.setPropSpeed(58);
        this.wheelAngle += dt * 2;
        fovTarget = lerp(56, 64, smoothstep(0.2, 0.8, v));
      }

      const p = g.position;
      this.world.setShadowTarget(p.x, 0, p.z);
      const climbV = clamp((u - rollEnd) / (1 - rollEnd), 0, 1);
      const offX = (portrait ? 1.25 : 1) * lerp(12.5, 7.4, smoothstep(0, 0.45, u));
      const offY = lerp(2.3, 6.2, smoothstep(0.1, 0.7, u)) + Math.sin(climbV * Math.PI) * 1.5;
      const offZ = lerp(13.5, 23, smoothstep(0.15, 0.85, u)) + (portrait ? 11 : 0);
      const shake = u < rollEnd ? (1 - u / rollEnd) * 0.06 : 0.01;
      cam.position.set(
        p.x + offX + Math.sin(time * 19) * shake,
        Math.max(1.2, p.y + offY + Math.sin(time * 23) * shake),
        p.z + offZ,
      );
      if (portrait) {
        // aim below the aircraft so it sits in the clear upper part of the screen
        this.camTarget.set(p.x, p.y - 11, p.z - 5 - climbV * 3);
      } else {
        this.camTarget.set(p.x - 1.5, p.y + 2.7, p.z - 6 - climbV * 4);
      }
      cam.lookAt(this.camTarget);
      cam.rotateZ(-bank * 0.45 + Math.sin(time * 0.5) * 0.004);
      fogFactor = lerp(1, 0.3, smoothstep(0.05, 0.95, climbV));
      exposureBoost = lerp(1, 1.06, climbV);
    } else if (chapter === 2) {
      // ---------- 03 FREEFALL ----------
      this.plane.group.visible = false;
      this.world.setAirfieldDetail(false);
      const alt = lerp(3970, 1360, Math.pow(u, 1.12));
      const fallVel = Math.pow(clamp(u, 0, 1), 0.25);
      const camX = -26 + Math.sin(time * 0.35) * 1.4 - u * 14;
      const camZ = -1085 - u * 170 + Math.cos(time * 0.3) * 1.2;
      cam.position.set(camX, alt, camZ);

      const yaw = px * 0.85 + Math.sin(time * 0.33) * 0.06;
      const pitch = (portrait ? -0.58 : -0.34) + py * (portrait ? 0.22 : 0.36) + Math.sin(time * 0.27) * 0.03;
      const dir = this.tmpV.set(
        Math.sin(yaw) * Math.cos(pitch),
        Math.sin(pitch),
        -Math.cos(yaw) * Math.cos(pitch),
      );
      this.camTarget.copy(cam.position).add(dir);
      cam.lookAt(this.camTarget);
      cam.rotateZ(Math.sin(time * 5.3) * 0.004 + Math.sin(time * 7.7) * 0.0025 + yaw * 0.08);
      fovTarget = lerp(74, 82, smoothstep(0, 0.4, u)) + Math.sin(time * 3.1) * 0.5 * fallVel;
      fogFactor = 0.34;
      exposureBoost = 1.12;

      // Freefall buddies holding formation relative to the camera
      this.buddies.visible = true;
      this.buddies.position.copy(cam.position);
      const offsets: Array<[number, number, number, number]> = [
        [6.2, 0.5, -8.5, -0.5],
        [-7.0, 1.4, -10.5, 0.55],
        [2.2, -1.9, -13.5, 0.1],
      ];
      this.buddies.children.forEach((child, i) => {
        const [ox, oy, oz, rot] = offsets[i];
        const ph = (child.userData.phase as number) ?? 0;
        const bx = portrait ? ox * 0.42 : ox;
        const by = portrait ? oy + 0.45 : oy;
        child.position.set(
          bx + Math.sin(time * 0.6 + ph) * 0.45,
          by + Math.sin(time * 0.8 + ph * 2) * 0.4 - (1 - fallVel) * 6,
          oz + Math.cos(time * 0.5 + ph) * 0.4,
        );
        child.rotation.set(
          Math.sin(time * 0.7 + ph) * 0.12,
          rot + Math.sin(time * 0.4 + ph) * 0.12,
          Math.sin(time * 0.55 + ph * 1.7) * 0.2,
        );
      });
    } else if (chapter === 3) {
      // ---------- 04 CANOPY ----------
      this.plane.group.visible = false;
      this.world.setAirfieldDetail(false);
      const alt = lerp(1480, 275, smoothstep(0, 1, u) * 0.55 + u * 0.45);
      const centerX = lerp(-64, -10, u);
      const centerZ = lerp(-1010, -220, u);
      const theta = 0.9 + u * Math.PI * 2 * 0.82;
      const radius = lerp(54, 22, smoothstep(0, 1, u));
      const x = centerX + Math.cos(theta) * radius;
      const z = centerZ + Math.sin(theta) * radius;
      const tangentX = -Math.sin(theta);
      const tangentZ = Math.cos(theta);
      const yaw = Math.atan2(tangentX, tangentZ);
      const opening = clamp(u / 0.17, 0, 1);
      const bank = -0.27 * smoothstep(0.05, 0.4, u) + Math.sin(time * 0.9) * 0.025;
      this.canopy.group.visible = true;
      const cg = this.canopy.group;
      cg.position.set(x, alt, z);
      cg.rotation.set(0.05 + Math.sin(time * 0.8) * 0.012, yaw, bank);
      this.canopy.update(dt, time, opening);

      // Camera: starts close under the opening canopy, then orbits the tandem pair.
      const orbit = 0.5 + u * 1.0 + px * 0.28;
      const dist = portrait ? lerp(13.5, 23, smoothstep(0, 0.6, u)) : lerp(9.5, 15.5, smoothstep(0, 0.6, u));
      const camH = (portrait ? lerp(1.8, 4.6, smoothstep(0, 0.65, u)) : lerp(0.3, 3.2, smoothstep(0, 0.65, u))) - py * 0.6;
      cam.position.set(x + Math.sin(orbit) * dist, alt + camH, z + Math.cos(orbit) * dist);
      const shift = window.innerWidth > 900 ? 4.4 : 0;
      this.camTarget.set(
        x + Math.cos(orbit) * shift,
        (portrait ? alt + lerp(-1.2, -3.6, smoothstep(0, 0.6, u)) : alt + lerp(4.9, 3.1, smoothstep(0, 0.6, u))) + py * 0.3,
        z - Math.sin(orbit) * shift,
      );
      cam.lookAt(this.camTarget);
      cam.rotateZ(bank * 0.18);
      fovTarget = lerp(56, 58, u);
      fogFactor = lerp(0.3, 0.72, u);
      exposureBoost = 1.08;
    } else {
      // ---------- 05 LANDING ----------
      this.setPlaneAtPark();
      this.world.setAirfieldDetail(true);
      const angle = 0.66 + u * 0.18 + px * 0.2;
      const radius = lerp(25, 22, u);
      const height = lerp(2.2, 3.4, smoothstep(0, 1, u)) - py * 0.5;
      cam.position.set(
        PARK.x + Math.sin(angle) * radius,
        Math.max(1.1, height),
        PARK.z + Math.cos(angle) * radius,
      );
      const shift = window.innerWidth > 900 ? 4.0 : 0;
      this.camTarget.set(
        PARK.x + Math.cos(angle) * shift,
        2.6,
        PARK.z - Math.sin(angle) * shift,
      );
      cam.lookAt(this.camTarget);
      cam.rotateZ(Math.sin(time * 0.35) * 0.003);
      fovTarget = 49;
      fogFactor = 1;
      this.world.setShadowTarget(-30, 0, 0);
    }

    this.plane.update(dt);
    this.camera.fov = lerp(this.camera.fov, this.baseFov(fovTarget), 1 - Math.exp(-dt * 3));
    // Keep close objects (buddies, canopy) unclipped while retaining enough depth
    // precision for distant fields: tiny near values in POV chapters.
    const nearTarget =
      chapter === 2 || chapter === 3
        ? 0.4
        : chapter === 1
          ? clamp(cam.position.y * 0.0012, 0.2, 2.0)
          : 0.2;
    if (Math.abs(cam.near - nearTarget) / cam.near > 0.12) {
      cam.near = nearTarget;
    }
    this.camera.updateProjectionMatrix();
    this.world.setFogFactor(fogFactor);
    this.world.setExposureBoost(exposureBoost);
    this.world.update(dt, time, this.camera, this.renderer);
    this.camera.updateMatrixWorld(true);
    this.projectHotspots();
  }

  private baseFov(target: number) {
    // Preserve the wider portrait base FOV
    if (window.innerHeight > window.innerWidth * 1.15) return target + 10;
    return target;
  }

  audioTargets(chapter: number, u: number): AudioTargets {
    switch (chapter) {
      case 0:
        return { engine: 0.18, wind: 0.06, rush: 0, canopy: 0 };
      case 1:
        if (u < 0.3) return { engine: 0.35 + (u / 0.3) * 0.5, wind: 0.08 + u * 0.3, rush: 0, canopy: 0 };
        return { engine: 0.7 - (u - 0.3) * 0.35, wind: 0.25 + (u - 0.3) * 0.35, rush: 0, canopy: 0 };
      case 2:
        return { engine: 0, wind: 0.5, rush: Math.min(1, 0.35 + u * 2), canopy: 0 };
      case 3:
        return { engine: 0, wind: 0.22, rush: 0, canopy: 0.35 + Math.sin(u * 6) * 0.04 };
      default:
        return { engine: 0.16, wind: 0.06, rush: 0, canopy: 0 };
    }
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }
}
