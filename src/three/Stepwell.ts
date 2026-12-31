import * as THREE from "three";

/**
 * A procedural stepwell, in the spirit of Rajasthan's baoris: square terraces
 * that step down toward a lit pool, each tread carved into small stair
 * pyramids. Everything is instanced boxes, so it stays light on phones.
 *
 * Scroll drives the camera from above the rim down to the water.
 */

export type StepwellOptions = {
  canvas: HTMLCanvasElement;
  reducedMotion: boolean;
  lowPower: boolean;
  onReady?: () => void;
};

const NIGHT = new THREE.Color("#10142a");
const STONE = new THREE.Color("#e2c69c");
const STONE_DEEP = new THREE.Color("#3e3346");
const SAFFRON = new THREE.Color("#ff8a1e");

export class Stepwell {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private clock = new THREE.Clock();
  private world = new THREE.Group();
  private posCurve?: THREE.CatmullRomCurve3;
  private lookCurve!: THREE.CatmullRomCurve3;
  private water!: THREE.ShaderMaterial;
  private dust!: THREE.Points;
  private dustSpeed!: Float32Array;
  private disposables: { dispose: () => void }[] = [];

  private targetProgress = 0;
  private progress = 0;
  private pointer = new THREE.Vector2();
  private pointerEased = new THREE.Vector2();
  private raf = 0;
  private running = false;
  private readyFired = false;
  private needsRender = true;

  private levels: number;
  private levelH = 0.95;
  private inset = 0.85;
  private top = 12;
  private depth: number;

  constructor(private opts: StepwellOptions) {
    const { canvas, lowPower } = opts;
    this.levels = lowPower ? 10 : 12;
    this.depth = this.levels * this.levelH;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !lowPower,
      alpha: false,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, lowPower ? 1.5 : 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.setClearColor(NIGHT, 1);
    if (!lowPower) {
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    this.scene.background = NIGHT;
    this.scene.fog = new THREE.FogExp2(NIGHT.getHex(), 0.03);
    this.camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200);

    this.scene.add(this.world);
    this.buildWell();
    this.buildGround();
    this.buildWater();
    this.buildDust();
    this.buildLights();

    this.resize();
    this.renderFrame(0);
  }

  // ---------- public API ----------

  setProgress(p: number) {
    this.targetProgress = THREE.MathUtils.clamp(p, 0, 1);
    this.needsRender = true;
  }

  setPointer(x: number, y: number) {
    this.pointer.set(x, y);
    this.needsRender = true;
  }

  resize() {
    const canvas = this.renderer.domElement;
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false);
    const aspect = w / h;
    this.camera.aspect = aspect;
    // Portrait screens need a wider lens so the whole well fits.
    this.camera.fov = aspect < 0.75 ? 58 : aspect < 1.1 ? 48 : 38;
    this.camera.updateProjectionMatrix();
    const portrait = aspect < 0.85;
    if (portrait !== this.portrait || !this.posCurve) {
      this.portrait = portrait;
      this.buildCameraPath();
    }
    this.needsRender = true;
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

    const before = this.progress;
    // Frame-rate independent damping: the same feel at 30, 60 or 144 Hz.
    const damp = (ease: number) => (still ? 1 : 1 - Math.pow(1 - ease, dt * 60));
    this.progress += (this.targetProgress - this.progress) * damp(0.1);
    this.pointerEased.lerp(this.pointer, damp(0.05));
    this.watchQuality(dt);
    const moving =
      Math.abs(this.progress - before) > 1e-5 ||
      this.pointerEased.distanceToSquared(this.pointer) > 1e-6;

    if (still && !moving && !this.needsRender) return;
    this.needsRender = false;

    if (!still) {
      this.water.uniforms.uTime.value = t;
      this.world.rotation.y = Math.sin(t * 0.06) * 0.035;
      const pos = this.dust.geometry.getAttribute("position") as THREE.BufferAttribute;
      const arr = pos.array as Float32Array;
      for (let i = 0; i < pos.count; i++) {
        arr[i * 3 + 1] += this.dustSpeed[i] * dt;
        if (arr[i * 3 + 1] > 1.5) arr[i * 3 + 1] = -this.depth;
      }
      pos.needsUpdate = true;
    }

    this.renderFrame(t);
  }

  // If the device can't keep up, drop resolution and shadows once and keep going.
  private slowTime = 0;
  private degraded = false;
  private watchQuality(dt: number) {
    if (this.degraded || dt <= 0) return;
    this.slowTime = dt > 1 / 40 ? this.slowTime + dt : Math.max(0, this.slowTime - dt);
    if (this.slowTime > 1.5) {
      this.degraded = true;
      this.renderer.setPixelRatio(1);
      this.renderer.shadowMap.enabled = false;
      this.scene.traverse((o) => {
        const m = (o as THREE.Mesh).material as THREE.Material | undefined;
        if (m) m.needsUpdate = true;
      });
      this.resize();
    }
  }

  private renderFrame(_t: number) {
    const p = this.progress;
    const pos = this.posCurve!.getPoint(p);
    const look = this.lookCurve.getPoint(p);
    pos.x += this.pointerEased.x * 1.1 * (1 - p * 0.6);
    pos.y += this.pointerEased.y * 0.5;
    this.camera.position.copy(pos);
    this.camera.lookAt(look);
    // On wide screens, slide the well right so the headline sits on darker ground.
    const k = this.camera.aspect > 1.1 ? 0.42 * Math.pow(1 - p, 1.5) : 0;
    if (k > 0.001) {
      const { width: w, height: h } = this.renderer.domElement;
      this.camera.setViewOffset(w * (1 + k), h, 0, 0, w, h);
    } else if (this.camera.view?.enabled) {
      this.camera.clearViewOffset();
    }
    this.renderer.render(this.scene, this.camera);
    if (!this.readyFired) {
      this.readyFired = true;
      this.opts.onReady?.();
    }
  }

  // ---------- scene ----------

  private buildWell() {
    const { levels, levelH: H, inset, top } = this;
    const box = new THREE.BoxGeometry(1, 1, 1);
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.92, metalness: 0 });
    this.disposables.push(box, mat);

    type Block = { x: number; y: number; z: number; sx: number; sy: number; sz: number; rot: number; shade: number };
    const blocks: Block[] = [];
    const tiers = 3;

    for (let i = 0; i < levels; i++) {
      const outer = top - i * inset; // outer edge of this terrace
      const inner = outer - inset; // edge facing the pit
      const yBase = -(i + 1) * H;
      const shade = i / (levels - 1);
      const span = inner * 2;
      const n = Math.max(2, Math.round(span / 1.5));
      const uw = span / n;
      const shift = i % 2 === 1 ? 0.5 : 0; // interlock odd levels into a zigzag

      for (let side = 0; side < 4; side++) {
        const rot = (side * Math.PI) / 2;
        const count = shift ? n - 1 : n;
        for (let k = 0; k < count; k++) {
          const t = -inner + (k + 0.5 + shift) * uw;
          for (let j = 0; j < tiers; j++) {
            const w = uw * (0.96 - j * 0.3);
            const d = inset * (1 - j * 0.3);
            blocks.push({
              x: t,
              y: yBase + (j + 0.5) * (H / tiers),
              z: outer - d / 2,
              sx: w,
              sy: H / tiers,
              sz: d,
              rot,
              shade,
            });
          }
        }
        // Solid corner pier so the corners read as masonry, not gaps.
        blocks.push({ x: inner + inset / 2, y: yBase + H / 2, z: outer - inset / 2, sx: inset, sy: H, sz: inset, rot, shade });
      }
      // Retaining wall behind each terrace (hidden riser between levels).
      for (let side = 0; side < 4; side++) {
        blocks.push({
          x: 0,
          y: yBase + H / 2,
          z: outer + 0.15,
          sx: outer * 2 + 0.3,
          sy: H,
          sz: 0.3,
          rot: (side * Math.PI) / 2,
          shade: Math.min(1, shade + 0.15),
        });
      }
    }

    const mesh = new THREE.InstancedMesh(box, mat, blocks.length);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const v = new THREE.Vector3();
    const s = new THREE.Vector3();
    const c = new THREE.Color();
    // Deterministic "random" so the stone pattern is the same every visit.
    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

    blocks.forEach((b, idx) => {
      const cos = Math.cos(b.rot);
      const sin = Math.sin(b.rot);
      v.set(b.x * cos + b.z * sin, b.y, -b.x * sin + b.z * cos);
      q.setFromEuler(e.set(0, b.rot, 0));
      s.set(b.sx * 0.985, b.sy * 0.97, b.sz * 0.985);
      m.compose(v, q, s);
      mesh.setMatrixAt(idx, m);
      c.copy(STONE).lerp(STONE_DEEP, Math.pow(b.shade, 0.8));
      c.offsetHSL(0, 0, (rand() - 0.5) * 0.06);
      mesh.setColorAt(idx, c);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    this.world.add(mesh);
  }

  private buildGround() {
    const size = 90;
    const hole = this.top + 0.3;
    const shape = new THREE.Shape();
    shape.moveTo(-size, -size);
    shape.lineTo(size, -size);
    shape.lineTo(size, size);
    shape.lineTo(-size, size);
    shape.closePath();
    const h = new THREE.Path();
    h.moveTo(-hole, -hole);
    h.lineTo(-hole, hole);
    h.lineTo(hole, hole);
    h.lineTo(hole, -hole);
    h.closePath();
    shape.holes.push(h);
    const geo = new THREE.ShapeGeometry(shape);
    const mat = new THREE.MeshStandardMaterial({ color: "#2a2633", roughness: 1 });
    this.disposables.push(geo, mat);
    const ground = new THREE.Mesh(geo, mat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.world.add(ground);

    // Low parapet around the rim.
    const rim = new THREE.BoxGeometry(1, 1, 1);
    const rimMat = new THREE.MeshStandardMaterial({ color: "#a9845f", roughness: 0.9 });
    this.disposables.push(rim, rimMat);
    for (let side = 0; side < 4; side++) {
      const wall = new THREE.Mesh(rim, rimMat);
      const r = this.top + 0.55;
      wall.scale.set(r * 2 + 0.5, 0.5, 0.5);
      wall.position.set(Math.sin((side * Math.PI) / 2) * r, 0.25, Math.cos((side * Math.PI) / 2) * r);
      wall.rotation.y = (side * Math.PI) / 2;
      wall.castShadow = true;
      wall.receiveShadow = true;
      this.world.add(wall);
    }
  }

  private buildWater() {
    const half = this.top - this.levels * this.inset + 0.05;
    const geo = new THREE.PlaneGeometry(half * 2, half * 2, 1, 1);
    this.water = new THREE.ShaderMaterial({
      toneMapped: false,
      fog: false,
      uniforms: { uTime: { value: 0 }, uGlow: { value: SAFFRON } },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uGlow;
        varying vec2 vUv;
        void main() {
          vec2 p = vUv - 0.5;
          float r = length(p);
          float ripple = sin(r * 42.0 - uTime * 1.4) * 0.5 + 0.5;
          float caustic = sin(p.x * 31.0 + uTime * 0.7) * sin(p.y * 27.0 - uTime * 0.6);
          vec3 deep = vec3(0.04, 0.045, 0.09);
          float core = smoothstep(0.58, 0.0, r);
          vec3 gold = vec3(1.0, 0.78, 0.45);
          vec3 col = mix(deep, uGlow, core * core * 0.75);
          col = mix(col, gold, pow(core, 4.0) * 0.55);
          col += uGlow * (ripple * 0.06 + caustic * 0.05) * core;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.disposables.push(geo, this.water);
    const mesh = new THREE.Mesh(geo, this.water);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = -this.depth + 0.02;
    this.world.add(mesh);
  }

  private buildDust() {
    const count = this.opts.lowPower ? 160 : 320;
    const positions = new Float32Array(count * 3);
    this.dustSpeed = new Float32Array(count);
    let seed = 11;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < count; i++) {
      const spread = this.top * 0.8;
      positions[i * 3] = (rand() - 0.5) * spread * 2;
      positions[i * 3 + 1] = -rand() * this.depth;
      positions[i * 3 + 2] = (rand() - 0.5) * spread * 2;
      this.dustSpeed[i] = 0.08 + rand() * 0.18;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 32;
    const ctx = sprite.getContext("2d")!;
    const g = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, "rgba(255,220,170,1)");
    g.addColorStop(1, "rgba(255,160,60,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 32, 32);
    const tex = new THREE.CanvasTexture(sprite);

    const mat = new THREE.PointsMaterial({
      size: 0.09,
      map: tex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.7,
    });
    this.disposables.push(geo, mat, tex);
    this.dust = new THREE.Points(geo, mat);
    this.world.add(this.dust);
  }

  private buildLights() {
    this.scene.add(new THREE.HemisphereLight("#8291d0", "#1a1420", 0.55));

    const sun = new THREE.DirectionalLight("#ffc68a", 3.0);
    sun.position.set(-20, 18, 8);
    sun.target.position.set(0, -this.depth * 0.5, 0);
    if (!this.opts.lowPower) {
      sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048);
      const cam = sun.shadow.camera;
      cam.left = -16;
      cam.right = 16;
      cam.top = 16;
      cam.bottom = -16;
      cam.near = 1;
      cam.far = 70;
      sun.shadow.bias = -0.0006;
      sun.shadow.normalBias = 0.02;
    }
    this.scene.add(sun, sun.target);

    const pool = new THREE.PointLight(SAFFRON, 45, this.depth * 2.4, 1.6);
    pool.position.set(0, -this.depth + 0.6, 0);
    this.scene.add(pool);
  }

  private portrait = false;

  private buildCameraPath() {
    const d = this.depth;
    if (this.portrait) {
      // Tall screens: look more steeply down so the whole square fits, and stop higher.
      this.posCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 30, 20),
        new THREE.Vector3(5, 16, 13),
        new THREE.Vector3(4, 4, 9),
        new THREE.Vector3(2.5, -d * 0.15, 7),
      ]);
      this.lookCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -d * 0.2, -1.5),
        new THREE.Vector3(0, -d * 0.55, 0),
        new THREE.Vector3(-0.5, -d * 0.85, -0.5),
        new THREE.Vector3(-1, -d, -1),
      ]);
      return;
    }
    this.posCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 17, 25),
      new THREE.Vector3(8, 8, 15),
      new THREE.Vector3(5, -d * 0.15, 9),
      new THREE.Vector3(3, -d * 0.35, 7),
    ]);
    this.lookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -d * 0.4, 0),
      new THREE.Vector3(0, -d * 0.6, 0),
      new THREE.Vector3(-0.5, -d * 0.85, -0.5),
      new THREE.Vector3(-1, -d, -1),
    ]);
  }
}
