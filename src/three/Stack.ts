import { accentNow, paperSlabs } from "../data/accents";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/**
 * Five services, one studio: five slabs (3D websites, SaaS, hosting, security, care)
 * in real materials. Scroll pulls them apart like an exploded product drawing.
 * Lit by an environment map so the chrome and glass read on a white page.
 */

export type StackOptions = {
  canvas: HTMLCanvasElement;
  reducedMotion: boolean;
  lowPower: boolean;
  onReady?: () => void;
  /** Called after each render with each slab's right-edge position in CSS pixels. */
  onAnchors?: (points: { x: number; y: number; visible: boolean }[]) => void;
};

const LAYERS = 5;

export class Stack {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  private clock = new THREE.Clock();
  private group = new THREE.Group();
  private slabs: THREE.Mesh[] = [];
  private shadow!: THREE.Mesh;
  private disposables: { dispose: () => void }[] = [];
  private raf = 0;
  private running = false;
  private ready = false;
  private dirty = true;

  private target = { explode: 0, turn: 0, shift: 0 };
  private now = { explode: 0, turn: 0, shift: 0 };
  private pointer = new THREE.Vector2();
  private pointerNow = new THREE.Vector2();
  private anchor = new THREE.Vector3();
  private ray = new THREE.Raycaster();
  private hl = -1;
  private hlNow: number[] = [0, 0, 0, 0, 0];
  private size = { w: 1, h: 1 };

  constructor(private opts: StackOptions) {
    this.renderer = new THREE.WebGLRenderer({
      canvas: opts.canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, opts.lowPower ? 1.5 : 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.setClearColor(0xffffff, 0);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
    this.scene.environment = env;
    this.disposables.push(env, pmrem);

    this.scene.add(this.group);
    this.buildSlabs();
    this.buildShadow();

    const key = new THREE.DirectionalLight("#ffffff", 1.4);
    key.position.set(4, 8, 5);
    this.scene.add(key, new THREE.AmbientLight("#ffffff", 0.25));

    this.camera.position.set(7.2, 5.4, 8.4);
    this.camera.lookAt(0, 0, 0);
    this.resize();
    this.render();
  }

  // ---------- API ----------

  /** 0 = closed stack, 1 = fully exploded. */
  setExplode(v: number) {
    this.target.explode = THREE.MathUtils.clamp(v, 0, 1);
    this.dirty = true;
  }
  /** Extra turn in radians, driven by scroll. */
  setTurn(v: number) {
    this.target.turn = v;
    this.dirty = true;
  }
  /** Horizontal shift of the whole object, in world units. */
  setShift(v: number) {
    this.target.shift = v;
    this.dirty = true;
  }
  /** Recolour the top slab when the visitor switches accent. */
  setTopColor(hex: string) {
    (this.slabs[0].material as THREE.MeshPhysicalMaterial).color.set(hex);
    this.dirty = true;
  }
  /** Brighten and nudge out one layer (-1 for none). */
  setHighlight(i: number) {
    if (i === this.hl) return;
    this.hl = i;
    this.dirty = true;
  }
  /** Which layer sits under a point in CSS pixels relative to the canvas, or -1. */
  pick(x: number, y: number) {
    this.ray.setFromCamera(new THREE.Vector2((x / this.size.w) * 2 - 1, -(y / this.size.h) * 2 + 1), this.camera);
    const hit = this.ray.intersectObjects(this.slabs, false)[0];
    return hit ? this.slabs.indexOf(hit.object as THREE.Mesh) : -1;
  }
  setPointer(x: number, y: number) {
    this.pointer.set(x, y);
    this.dirty = true;
  }

  resize() {
    const c = this.renderer.domElement;
    this.size.w = c.clientWidth || 1;
    this.size.h = c.clientHeight || 1;
    this.renderer.setSize(this.size.w, this.size.h, false);
    this.camera.aspect = this.size.w / this.size.h;
    // Keep the object a similar size on tall screens.
    this.camera.fov = this.camera.aspect < 0.8 ? 40 : 28;
    this.camera.updateProjectionMatrix();
    this.dirty = true;
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.clock.getDelta();
    const loop = () => {
      if (!this.running) return;
      this.raf = requestAnimationFrame(loop);
      this.tick();
    };
    this.raf = requestAnimationFrame(loop);
  }
  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }
  dispose() {
    this.stop();
    this.disposables.forEach((d) => d.dispose());
    this.renderer.dispose();
  }

  // ---------- loop ----------

  private tick() {
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const t = this.clock.elapsedTime;
    const still = this.opts.reducedMotion;
    // Frame-rate independent damping (awwwards-3d rule 11).
    const k = (ease: number) => (still ? 1 : 1 - Math.pow(1 - ease, dt * 60));
    const before = this.now.explode + this.now.turn + this.now.shift;
    this.now.explode += (this.target.explode - this.now.explode) * k(0.09);
    this.now.turn += (this.target.turn - this.now.turn) * k(0.09);
    this.now.shift += (this.target.shift - this.now.shift) * k(0.09);
    this.pointerNow.lerp(this.pointer, k(0.06));
    let hlMoved = false;
    this.hlNow = this.hlNow.map((v, i) => {
      const n = v + ((i === this.hl ? 1 : 0) - v) * k(0.15);
      if (Math.abs(n - v) > 1e-4) hlMoved = true;
      return n;
    });
    const moved = hlMoved || Math.abs(before - (this.now.explode + this.now.turn + this.now.shift)) > 1e-5;
    if (still && !moved && !this.dirty) return;
    this.dirty = false;

    const e = this.now.explode;
    const ease = e * e * (3 - 2 * e);
    this.slabs.forEach((s, i) => {
      const fromCentre = i - (LAYERS - 1) / 2;
      const closed = fromCentre * -0.27;
      const open = fromCentre * -0.86;
      s.position.y = THREE.MathUtils.lerp(closed, open, ease);
      // A slight fan, so each layer shows its face as it separates.
      s.rotation.y = fromCentre * 0.06 * ease;
      const h = this.hlNow[i];
      s.position.x = h * 0.35 * ease;
      const m = s.material as THREE.MeshPhysicalMaterial;
      m.emissive.setRGB(1, 1, 1);
      m.emissiveIntensity = h * 0.12;
    });
    const idle = still ? 0 : Math.sin(t * 0.5) * 0.05;
    this.group.rotation.y = -0.35 + this.now.turn + this.pointerNow.x * 0.25 + idle;
    this.group.rotation.x = this.pointerNow.y * -0.08;
    this.group.position.x = this.now.shift;
    // When pushed right of the title, also move back so it rises clear of the hero copy.
    const lift = Math.max(0, this.now.shift) * 0.9;
    this.group.position.z = -lift;
    this.group.position.y = still ? 0 : Math.sin(t * 0.8) * 0.05;
    const sm = this.shadow.material as THREE.MeshBasicMaterial;
    sm.opacity = 0.32 * (1 - ease * 0.7);
    this.shadow.position.y = -0.27 * 2 - 0.45 - ease * 1.6;
    this.shadow.position.x = this.now.shift;
    this.shadow.position.z = -lift;
    // Step back a little as the stack opens so every layer stays in frame.
    const back = 1 + ease * 0.3;
    this.camera.position.set(7.2 * back, 5.4 * back - ease * 0.6, 8.4 * back);
    this.camera.lookAt(0, -ease * 0.35, 0);

    this.render();
  }

  private render() {
    this.renderer.render(this.scene, this.camera);
    if (this.opts.onAnchors) {
      const pts = this.slabs.map((s) => {
        // Whichever right-hand corner sits furthest right on screen.
        let best = { x: -Infinity, y: 0, visible: false };
        for (const z of [1.1, -1.1]) {
          this.anchor.set(1.6, 0, z);
          s.localToWorld(this.anchor);
          this.anchor.project(this.camera);
          const x = (this.anchor.x * 0.5 + 0.5) * this.size.w;
          if (x > best.x) best = { x: x + 8, y: (-this.anchor.y * 0.5 + 0.5) * this.size.h, visible: this.anchor.z < 1 };
        }
        return best;
      });
      this.opts.onAnchors(pts);
    }
    if (!this.ready) {
      this.ready = true;
      this.opts.onReady?.();
    }
  }

  // ---------- scene ----------

  private buildSlabs() {
    const geo = new RoundedBoxGeometry(3.2, 0.22, 2.2, 5, 0.09);
    this.disposables.push(geo);
    // Top slab carries the accent of the visit; the rest stay paper, ink and chrome.
    const materials = paperSlabs(accentNow().slab).map(
      (x) =>
        new THREE.MeshPhysicalMaterial({
          color: x.color,
          metalness: x.metalness,
          roughness: x.roughness,
          clearcoat: x.clearcoat ?? 0,
          clearcoatRoughness: 0.12,
        }),
    );
    materials.forEach((m, i) => {
      this.disposables.push(m);
      const mesh = new THREE.Mesh(geo, m);
      mesh.position.y = (i - (LAYERS - 1) / 2) * -0.27;
      this.slabs.push(mesh);
      this.group.add(mesh);
    });
  }

  private buildShadow() {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
    g.addColorStop(0, "rgba(0,0,0,0.9)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    const geo = new THREE.PlaneGeometry(5.2, 3.8);
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0.32 });
    this.disposables.push(tex, geo, mat);
    this.shadow = new THREE.Mesh(geo, mat);
    this.shadow.rotation.x = -Math.PI / 2;
    this.scene.add(this.shadow);
  }
}
