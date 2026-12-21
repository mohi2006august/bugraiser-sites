// The hero's 3D logo mark: the logo outlines extruded with three.js, swaying slowly and
// turning toward the pointer. It loads only when motion is welcome and WebGL works;
// otherwise the flat SVG already on the page stays.
import { HEIGHT, OUTLINES, WIDTH, toPoints } from "../data/logo.mjs";

const stage = document.querySelector("[data-hero-mark]");
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = matchMedia("(hover: hover) and (pointer: fine)");

if (stage && !reduce.matches) {
  const load = () =>
    import("./three-parts.js")
      .then((THREE) => mount(THREE, stage))
      .catch(() => {});
  if ("requestIdleCallback" in window) requestIdleCallback(load, { timeout: 1500 });
  else setTimeout(load, 300);
}

const DEPTH = 40; // extrusion, in logo units
const BEVEL = 2; // bevel thickness, in logo units
const FOV = 30; // vertical field of view, degrees
const OVERSIZE = 1.24; // the canvas is 124% of the stage (HeroMark.astro)
const SPRING = { stiffness: 158, damping: 20.1 }; // duration 0.5 s, bounce 0.2
const MAX_YAW = 0.21; // 12°, from the pointer
const MAX_PITCH = 0.14; // 8°, from the pointer

function mount(THREE, stage) {
  if (reduce.matches) return;
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  } catch {
    return; // no WebGL: keep the flat mark
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.NoToneMapping;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, WIDTH / HEIGHT, 1, 5000);
  // Face-on, the front face fills exactly the stage, like the flat SVG.
  camera.position.z = DEPTH / 2 + BEVEL + (OVERSIZE * HEIGHT) / (2 * Math.tan((FOV * Math.PI) / 360));

  const face = new THREE.MeshStandardMaterial({ color: 0xff8700, roughness: 0.45, metalness: 0.1 });
  const side = new THREE.MeshStandardMaterial({ color: 0xaf5f00, roughness: 0.6, metalness: 0.1 });
  const logo = new THREE.Group();
  for (const [name, outline] of Object.entries(OUTLINES)) {
    const points = toPoints(outline).map(([x, y]) => new THREE.Vector2(x - WIDTH / 2, HEIGHT / 2 - y));
    // Antennae end inside the head; making them shallower keeps their faces from
    // fighting with the head's faces where they overlap.
    const depth = name.startsWith("antenna") ? DEPTH - 6 : DEPTH;
    const geometry = new THREE.ExtrudeGeometry(new THREE.Shape(points), {
      depth,
      curveSegments: 1,
      bevelEnabled: true,
      bevelThickness: BEVEL,
      bevelSize: 1.5,
      bevelOffset: -1.5, // keeps the silhouette exactly on the outline
      bevelSegments: 3,
    });
    geometry.translate(0, 0, -depth / 2);
    logo.add(new THREE.Mesh(geometry, [face, side]));
  }
  scene.add(logo);

  scene.add(new THREE.AmbientLight(0xffffff, 1.2));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(-300, 400, 900);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffd700, 0.8);
  rim.position.set(400, -200, -500);
  scene.add(rim);

  const pointer = { x: 0, y: 0 };
  const hero = stage.closest("section") ?? document.body;
  if (finePointer.matches) {
    hero.addEventListener("pointermove", (event) => {
      const box = hero.getBoundingClientRect();
      pointer.x = ((event.clientX - box.left) / box.width) * 2 - 1;
      pointer.y = ((event.clientY - box.top) / box.height) * 2 - 1;
    });
    hero.addEventListener("pointerleave", () => {
      pointer.x = 0;
      pointer.y = 0;
    });
  }

  const pose = { yaw: 0, pitch: 0, yawVelocity: 0, pitchVelocity: 0 };
  let last = 0;
  let elapsed = 0;
  function frame(now) {
    const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 0;
    last = now;
    elapsed += dt;
    const yawTarget = 0.18 * Math.sin((elapsed * 2 * Math.PI) / 9) + pointer.x * MAX_YAW;
    const pitchTarget = 0.05 * Math.sin((elapsed * 2 * Math.PI) / 13) + pointer.y * MAX_PITCH;
    pose.yawVelocity += (SPRING.stiffness * (yawTarget - pose.yaw) - SPRING.damping * pose.yawVelocity) * dt;
    pose.yaw += pose.yawVelocity * dt;
    pose.pitchVelocity += (SPRING.stiffness * (pitchTarget - pose.pitch) - SPRING.damping * pose.pitchVelocity) * dt;
    pose.pitch += pose.pitchVelocity * dt;
    logo.rotation.set(pose.pitch, pose.yaw, 0);
    renderer.render(scene, camera);
  }

  let visible = true;
  const run = () => {
    last = 0;
    renderer.setAnimationLoop(visible && !document.hidden && !reduce.matches ? frame : null);
  };
  const resize = () => {
    // Layout size, not getBoundingClientRect: the hero entrance scales the stage briefly.
    const [width, height] = [canvas.clientWidth, canvas.clientHeight];
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    if (!visible || document.hidden || reduce.matches) renderer.render(scene, camera);
  };

  stage.append(canvas);
  resize();
  frame(performance.now()); // first frame, face-on like the flat SVG
  stage.dataset.state = "3d"; // crossfade from the flat SVG (HeroMark.astro)
  run();

  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    run();
  }).observe(stage);
  document.addEventListener("visibilitychange", run);
  reduce.addEventListener("change", () => {
    if (reduce.matches) delete stage.dataset.state;
    else stage.dataset.state = "3d";
    run();
  });
  canvas.addEventListener("webglcontextlost", () => {
    renderer.setAnimationLoop(null);
    delete stage.dataset.state;
  });
}
