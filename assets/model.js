import * as T from "./three.module.js";
export function mount(el) {
  const canvas = document.createElement("canvas"),
    context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) return;
  const r = new T.WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: true,
  });
  r.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(36, 1, 0.1, 50);
  camera.position.z = 11;
  const group = new T.Group();
  scene.add(group);
  const env = document.createElement("canvas");
  env.width = 1024;
  env.height = 512;
  const paint = env.getContext("2d");
  paint.fillStyle = "#121118";
  paint.fillRect(0, 0, 1024, 512);
  for (const [x, y, w, h, color] of [
    [0, 80, 1024, 44, "#fff3d7"],
    [125, 130, 160, 260, "#afafaf"],
    [355, 135, 45, 230, "#fbd2a0"],
    [646, 102, 138, 255, "#ffffff"],
    [780, 109, 20, 255, "#bda783"],
    [870, 160, 110, 200, "#d8b878"],
  ]) {
    paint.fillStyle = color;
    paint.fillRect(x, y, w, h);
  }
  const tex = new T.CanvasTexture(env);
  tex.mapping = T.EquirectangularReflectionMapping;
  tex.colorSpace = T.SRGBColorSpace;
  scene.environment = tex;
  scene.environmentIntensity = 1.5;
  const b = new T.Shape();
  b.moveTo(-2.4, 2);
  b.lineTo(-0.4, 2);
  b.bezierCurveTo(1.2, 2, 1.2, 0.45, 0.55, 0.1);
  b.bezierCurveTo(1.45, -0.45, 1.15, -2, -0.3, -2);
  b.lineTo(-2.4, -2);
  b.closePath();
  for (const y of [-1.25, 0.36]) {
    const hole = new T.Path();
    hole.moveTo(-1.55, y);
    hole.lineTo(-1.55, y + 0.86);
    hole.lineTo(-0.52, y + 0.86);
    hole.bezierCurveTo(0.23, y + 0.86, 0.23, y, -0.52, y);
    hole.closePath();
    b.holes.push(hole);
  }
  const i = new T.Shape();
  i.moveTo(1.55, 2);
  i.lineTo(2.4, 2);
  i.lineTo(2.4, -2);
  i.lineTo(1.55, -2);
  i.closePath();
  const metal = new T.MeshStandardMaterial({
    color: 0xedbc71,
    metalness: 0.66,
    roughness: 0.22,
  });
  const black = new T.MeshStandardMaterial({
    color: 0x515154,
    metalness: 0.94,
    roughness: 0.21,
  });
  const glass = new T.MeshPhysicalMaterial({
    color: 0xffefd9,
    transparent: true,
    opacity: 0.065,
    clearcoat: 1,
    roughness: 0.13,
  });
  for (const [z, depth, mat, edge] of [
    [-0.55, 0.33, black, metal],
    [-0.14, 0.42, black, metal],
    [0.39, 0.055, glass, glass],
  ]) {
    const geo = new T.ExtrudeGeometry([b, i], {
      depth,
      bevelSize: 0.05,
      bevelThickness: 0.045,
      bevelSegments: 5,
    });
    const mesh = new T.Mesh(geo, [mat, edge]);
    mesh.position.z = z;
    group.add(mesh);
  }
  scene.add(new T.HemisphereLight(0xfff4dd, 0x8a7658, 1.8));
  for (const [x, y, z, power] of [
    [-4, 6, 3, 5],
    [4, 1, 2, 4],
    [2, -3, -2, 3],
  ]) {
    const l = new T.DirectionalLight(0xffebc8, power);
    l.position.set(x, y, z);
    scene.add(l);
  }
  el.append(canvas);
  el.querySelector("svg").style.visibility = "hidden";
  new ResizeObserver(() => {
    r.setSize(el.clientWidth, el.clientHeight, false);
    camera.aspect = el.clientWidth / el.clientHeight;
    camera.updateProjectionMatrix();
  }).observe(el);
  let x = 0,
    y = 0,
    active = false,
    last = 0;
  el.onpointermove = (e) => {
    const box = el.getBoundingClientRect();
    x = (e.clientX - box.left) / box.width - 0.5;
    y = (e.clientY - box.top) / box.height - 0.5;
  };
  el.onpointerleave = () => (x = y = 0);
  function frame(now) {
    if (!active) return;
    requestAnimationFrame(frame);
    if (now - last < 32) return;
    last = now;
    const offset = el.getBoundingClientRect().top / innerHeight - 0.25;
    group.rotation.y +=
      (-0.32 +
        x +
        0.16 * Math.sin(now / 1800) +
        offset * 0.44 -
        group.rotation.y) *
      0.08;
    group.rotation.x += (y * 0.8 - 0.14 - group.rotation.x) * 0.08;
    camera.position.z = 10.9 + offset;
    r.render(scene, camera);
  }
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !active) requestAnimationFrame(frame);
    active = e.isIntersecting;
  }).observe(el);
  canvas.onwebglcontextlost = () => {
    active = false;
    canvas.remove();
    el.querySelector("svg").style.visibility = "visible";
  };
}
