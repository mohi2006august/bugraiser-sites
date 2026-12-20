// Only the parts of three.js the hero mark uses, so the bundler can leave the rest out.
// A dynamic import("three") would keep every export.
export {
  AmbientLight,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  NoToneMapping,
  PerspectiveCamera,
  Scene,
  Shape,
  Vector2,
  WebGLRenderer,
} from "three";
