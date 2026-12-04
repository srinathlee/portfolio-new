/*
 * The 3D character for the Process story.
 * A Mixamo character with motion-captured clips: walk, look, type (seated), device
 * (kneeling) and clap. While walking, the walk cycle is set from the distance walked,
 * so his steps match the scroll exactly and he stops when the scroll stops. At a
 * station he blends into that station's clip, which plays on its own clock, and turns
 * to face the right way. For typing a desk, chair and laptop appear under him; at the
 * end he claps, then sits down on a chair that appears as he lowers himself. Props are
 * placed from his own pose. It only renders while something is changing.
 */
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";

export type Boy = {
  /** distance walked (world units), facing (1 right, -1 left), station index or -1 while walking */
  update: (distance: number, dir: number, station: number) => void;
  resize: () => void;
  dispose: () => void;
};

const STRIDE = 150; // world units covered by one full walk cycle (two steps)
const BLEND = 0.4; // seconds to blend between clips
/* what he does at each station and which way he faces there (radians, 0 = towards us).
 * start: where in the clip to begin (s); once: play through and hold the last frame. */
type Station = { clip: string; face: number; start?: number; once?: boolean };
const STATION: Station[] = [
  { clip: "look", face: 0.55 },
  { clip: "type", face: 1.05 },
  { clip: "device", face: 0.75 },
  { clip: "clap", face: 0.3, start: 0.8, once: true }, // already standing at 0.8 s; claps, then sits
];
/* the clap clip: he starts lowering himself at ~2.8 s and is seated by 3.6 s */
const SIT_FROM = 2.55, SIT_TO = 3.1;
const WALK_FACE = Math.PI / 2 - 0.42; // three-quarter view while walking right

export async function createBoy(canvas: HTMLCanvasElement, url: string): Promise<Boy> {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a94a8, 1.6));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(2, 4, 3);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xbcd0ff, 1.2);
  rim.position.set(-3, 3, -2);
  scene.add(rim);

  const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url);
  const model = gltf.scene;
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const s = 1 / size.y; // the character is 1 unit tall
  model.scale.setScalar(s);
  model.position.set(-((box.min.x + box.max.x) / 2) * s, -box.min.y * s, -((box.min.z + box.max.z) / 2) * s);
  const pivot = new THREE.Group();
  pivot.add(model);
  scene.add(pivot);
  model.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh) m.frustumCulled = false; // skinned meshes move outside their rest bounds
  });

  const camera = new THREE.PerspectiveCamera(22, 1, 0.1, 50);
  camera.position.set(0, 0.55, 3.4);
  camera.lookAt(0, 0.5, 0);

  // one action per clip; we drive the weights ourselves
  const mixer = new THREE.AnimationMixer(model);
  const actions = new Map<string, THREE.AnimationAction>();
  for (const clip of gltf.animations) {
    const a = mixer.clipAction(clip);
    a.play();
    a.setEffectiveWeight(0);
    actions.set(clip.name, a);
  }
  const walk = actions.get("walk") ?? mixer.clipAction(gltf.animations[0]);
  walk.paused = true; // its time comes from the distance walked
  const weights = new Map<string, number>([...actions.keys()].map((k) => [k, k === "walk" ? 1 : 0]));

  for (const st of STATION) {
    const a = actions.get(st.clip);
    if (a && st.once) { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; } // hold the last pose
  }
  const clap = actions.get("clap");
  const desk = buildDesk(model, pivot, mixer, actions.get("type"));
  const seat = buildSeat(model, pivot, mixer, clap);
  const unit = buildDevice(model, pivot, mixer, actions.get("device"), STATION.find((x) => x.clip === "device")?.face ?? 0);
  walk.setEffectiveWeight(1); // only now: the props above are sampled from their clip alone

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();

  let target = "walk", face = WALK_FACE, faceTo = WALK_FACE, walkT = 0;
  let raf = 0, last = 0, dirty = true;

  const frame = (now: number) => {
    raf = 0;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    let moving = false;

    // blend weights toward the target clip
    for (const [name, a] of actions) {
      const goal = name === target ? 1 : 0;
      let w = weights.get(name)!;
      if (w !== goal) {
        w = goal > w ? Math.min(goal, w + dt / BLEND) : Math.max(goal, w - dt / BLEND);
        weights.set(name, w);
        moving = true;
      }
      a.setEffectiveWeight(w);
    }
    // turn smoothly
    const df = faceTo - face;
    if (Math.abs(df) > 0.002) { face += df * Math.min(1, dt * 6); moving = true; } else face = faceTo;
    pivot.rotation.y = face;
    if (desk) desk.setOpacity(weights.get("type") ?? 0);
    if (unit) unit.setOpacity(weights.get("device") ?? 0);
    if (seat && clap) {
      const k = Math.min(1, Math.max(0, (clap.time - SIT_FROM) / (SIT_TO - SIT_FROM)));
      seat.setOpacity(k * k * (3 - 2 * k) * (weights.get("clap") ?? 0));
    }

    walk.time = walkT;
    mixer.update(target === "walk" ? 0 : dt); // station clips run on the clock
    renderer.render(scene, camera);
    dirty = false;

    // keep going while blending or while a station clip plays (a held, finished clip is still)
    const held = target !== "walk" && actions.get(target)!.paused;
    if (moving || (target !== "walk" && !held)) raf = requestAnimationFrame(frame);
    else last = 0;
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

  const update = (distance: number, dir: number, station: number) => {
    const t = ((((distance / STRIDE) % 1) + 1) % 1) * walk.getClip().duration;
    const st = station >= 0 ? STATION[station] : undefined;
    const next = st?.clip ?? "walk";
    const want = st ? st.face : dir >= 0 ? WALK_FACE : -WALK_FACE;
    if (next !== target) {
      const a = actions.get(next);
      if (a && next !== "walk") { a.paused = false; a.time = st?.start ?? 0; } // start the action afresh
      target = actions.has(next) ? next : "walk";
      dirty = true;
    }
    if (want !== faceTo) { faceTo = want; dirty = true; }
    if (Math.abs(t - walkT) > 1e-4) { walkT = t; dirty = true; }
    if (dirty) kick();
  };
  update(0, 1, -1);

  return {
    update,
    resize: () => { resize(); dirty = true; kick(); },
    dispose: () => {
      cancelAnimationFrame(raf);
      mixer.stopAllAction();
      renderer.dispose();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh) {
          m.geometry.dispose();
          (Array.isArray(m.material) ? m.material : [m.material]).forEach((mat) => mat.dispose());
        }
      });
    },
  };
}

/* shared prop helpers: fading materials and a placed mesh */
function kit(g: THREE.Group) {
  const mats: THREE.MeshStandardMaterial[] = [];
  const mat = (color: number, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05, transparent: true, opacity: 0, ...extra });
    mats.push(m);
    return m;
  };
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, rx = 0) => {
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(x, y, z);
    mesh.rotation.x = rx;
    g.add(mesh);
    return mesh;
  };
  const setOpacity = (o: number) => {
    g.visible = o > 0.01;
    for (const m of mats) m.opacity = o;
  };
  return { mat, add, setOpacity };
}

/* the pose of a clip at a moment, in pivot space */
function sample(model: THREE.Object3D, pivot: THREE.Group, mixer: THREE.AnimationMixer, action: THREE.AnimationAction, time: number, ends: string[]) {
  const bones = ends.map((end) => {
    let found: THREE.Object3D | undefined;
    model.traverse((o) => { if (!found && o.name.endsWith(end)) found = o; });
    return found;
  });
  if (bones.some((b) => !b)) return null;
  action.setEffectiveWeight(1);
  action.time = time;
  mixer.update(0);
  model.updateMatrixWorld(true);
  const out = bones.map((b) => pivot.worldToLocal(b!.getWorldPosition(new THREE.Vector3())));
  action.setEffectiveWeight(0);
  action.time = 0;
  mixer.update(0);
  return out;
}

/* a modern task chair: padded seat and back in deep navy, a polished stem and a disc base */
function chair(k: ReturnType<typeof kit>, H: THREE.Vector3) {
  const fabric = k.mat(0x22304f, { roughness: 0.8 });
  const metal = k.mat(0xc8ced8, { metalness: 0.85, roughness: 0.28 });
  const seatY = H.y - 0.05;
  const seat = new THREE.BoxGeometry(0.27, 0.035, 0.26);
  k.add(seat, fabric, H.x, seatY, H.z - 0.01);
  k.add(new THREE.BoxGeometry(0.26, 0.24, 0.035), fabric, H.x, seatY + 0.17, H.z - 0.15, -0.12);
  k.add(new THREE.BoxGeometry(0.03, 0.12, 0.02), metal, H.x, seatY + 0.05, H.z - 0.15, -0.12);
  k.add(new THREE.CylinderGeometry(0.014, 0.014, seatY - 0.03, 12), metal, H.x, (seatY - 0.03) / 2 + 0.02, H.z - 0.01);
  k.add(new THREE.CylinderGeometry(0.12, 0.13, 0.018, 32), metal, H.x, 0.01, H.z - 0.01);
}

/* A clean desk, chair and laptop for the seated typing clip, placed from his own pose
 * (hips → seat, hands → desk), parented to the pivot so they turn with him. */
function buildDesk(model: THREE.Object3D, pivot: THREE.Group, mixer: THREE.AnimationMixer, type?: THREE.AnimationAction) {
  if (!type) return null;
  const pose = sample(model, pivot, mixer, type, type.getClip().duration * 0.3, ["Hips", "LeftHand", "RightHand"]);
  if (!pose) return null;
  const [H, L, R] = pose;

  const g = new THREE.Group();
  const k = kit(g);
  chair(k, H);

  // desk: top just under the hands, four slim legs
  const top = k.mat(0xf4f6f9, { roughness: 0.35 }), leg = k.mat(0x2a3140, { metalness: 0.6, roughness: 0.35 });
  const shell = k.mat(0xc9ced6, { metalness: 0.5, roughness: 0.3 }), screen = k.mat(0x1a2b5e, { emissive: 0x2350d0, emissiveIntensity: 0.6 });
  const hx = (L.x + R.x) / 2, hz = Math.max(L.z, R.z);
  const deskY = Math.min(L.y, R.y) - 0.045;
  const dz = hz + 0.08, dw = 0.78, dd = 0.4;
  k.add(new THREE.BoxGeometry(dw, 0.025, dd), top, hx, deskY, dz);
  for (const sx of [-1, 1]) for (const sz of [-1, 1])
    k.add(new THREE.BoxGeometry(0.022, deskY, 0.022), leg, hx + sx * (dw / 2 - 0.04), deskY / 2, dz + sz * (dd / 2 - 0.04));

  // laptop under his hands, screen facing him
  k.add(new THREE.BoxGeometry(0.3, 0.012, 0.2), shell, hx, deskY + 0.018, hz + 0.02);
  const lid = k.add(new THREE.BoxGeometry(0.3, 0.2, 0.01), shell, hx, deskY + 0.12, hz + 0.13, 0.22);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.27, 0.17), screen);
  glow.position.set(0, 0, -0.006);
  glow.rotation.y = Math.PI;
  lid.add(glow);

  g.visible = false;
  pivot.add(g);
  return { setOpacity: k.setOpacity };
}

/* The chair he sits down on after clapping, placed under his seated hips at the clip's end. */
function buildSeat(model: THREE.Object3D, pivot: THREE.Group, mixer: THREE.AnimationMixer, clap?: THREE.AnimationAction) {
  if (!clap) return null;
  const pose = sample(model, pivot, mixer, clap, clap.getClip().duration - 0.01, ["Hips"]);
  if (!pose) return null;
  const g = new THREE.Group();
  const k = kit(g);
  chair(k, pose[0]);
  g.visible = false;
  pivot.add(g);
  return { setOpacity: k.setOpacity };
}

/* The device he works on while kneeling: a compact brushed-aluminium hardware unit whose top sits
 * just under his hands (lowest point over the whole clip), with a glowing status strip
 * and LEDs turned towards the viewer. */
function buildDevice(model: THREE.Object3D, pivot: THREE.Group, mixer: THREE.AnimationMixer, device: THREE.AnimationAction | undefined, face: number) {
  if (!device) return null;
  const dur = device.getClip().duration;
  let low = Infinity, mx = 0, mz = 0, hx = 0, hz = 0, n = 0;
  for (let i = 0; i < 12; i++) {
    const pose = sample(model, pivot, mixer, device, (dur * (i + 0.5)) / 12, ["Hips", "LeftHand", "RightHand"]);
    if (!pose) return null;
    const [H, L, R] = pose;
    low = Math.min(low, L.y, R.y);
    mx += (L.x + R.x) / 2; mz += (L.z + R.z) / 2; hx += H.x; hz += H.z; n++;
  }
  mx /= n; mz /= n; hx /= n; hz /= n;
  let dx = mx - hx, dz = mz - hz;
  const len = Math.hypot(dx, dz) || 1;
  dx /= len; dz /= len;

  const g = new THREE.Group();
  const k = kit(g);
  const body = k.mat(0xc3c9d2, { metalness: 0.75, roughness: 0.3 });
  const top = k.mat(0xdfe3e9, { metalness: 0.7, roughness: 0.22 });
  const panel = k.mat(0x161c28, { roughness: 0.4 });
  const strip = k.mat(0x0b1430, { emissive: 0x3b6cf0, emissiveIntensity: 1.1 });
  const ok = k.mat(0x0b2a16, { emissive: 0x22c55e, emissiveIntensity: 1.2 });
  const W = 0.26, D = 0.17, Ht = Math.max(0.06, Math.min(0.2, low - 0.035));
  k.add(new THREE.BoxGeometry(W, Ht, D), body, 0, Ht / 2, 0);
  k.add(new THREE.BoxGeometry(W - 0.02, 0.008, D - 0.02), top, 0, Ht + 0.004, 0);
  // front (+z faces the viewer): a dark panel with a status strip and three LEDs
  k.add(new THREE.BoxGeometry(W - 0.024, Ht - 0.024, 0.003), panel, 0, Ht / 2, D / 2 + 0.0015);
  k.add(new THREE.BoxGeometry(W * 0.62, 0.012, 0.004), strip, -W * 0.1, Ht * 0.62, D / 2 + 0.004);
  for (let i = 0; i < 3; i++) k.add(new THREE.BoxGeometry(0.014, 0.014, 0.004), i === 2 ? strip : ok, W * 0.3 + i * 0.024 - 0.024, Ht * 0.62, D / 2 + 0.004);
  // vents
  for (let i = 0; i < 5; i++) k.add(new THREE.BoxGeometry(0.05, 0.004, 0.003), top, -W * 0.25 + i * 0.065 - 0.02, Ht * 0.3, D / 2 + 0.0035);
  // soft contact shadow
  const shadow = k.mat(0x000000, { roughness: 1 });
  const sh = k.add(new THREE.CircleGeometry(0.25, 32), shadow, 0, 0.001, 0, -Math.PI / 2);
  sh.scale.set(1, 0.7, 1);

  g.position.set(mx + dx * 0.02, 0, mz + dz * 0.02);
  g.rotation.y = Math.atan2(-Math.sin(face), Math.cos(face)) * 0.6 + Math.atan2(dx, dz) * 0.4; // front mostly to the viewer
  g.visible = false;
  pivot.add(g);
  return {
    setOpacity: (o: number) => {
      k.setOpacity(o);
      shadow.opacity = o * 0.2;
    },
  };
}
