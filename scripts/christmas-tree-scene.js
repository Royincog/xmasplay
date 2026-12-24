/* eslint max-len: ["error", { "code": 180 }] */
import * as T from './vendor/three/three.module.js';

export default function createScene(host, project, lost) {
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.VSMShadowMap;
  renderer.setSize(1, 1, false);
  host.prepend(renderer.domElement);
  renderer.domElement.setAttribute('aria-hidden', 'true');
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-3, 3, 3, -3, 0.1, 50);
  camera.position.set(2.8, 4.7, 11);
  camera.lookAt(0, 2.05, 0);
  const tree = new T.Group();
  tree.scale.setScalar(0.65);
  tree.position.set(-0.25, 1.42, -0.2);
  scene.add(tree, new T.HemisphereLight(0xffefe5, 0x8a3046, 0.6));
  const studio = new T.Scene();
  studio.background = new T.Color('#78616b');
  const panels = [];
  [[-4, 1.8, 4, 3, 8, 5], [4, 1, 2, 1.4, 7, 3], [0, 6, -4, 4, 3, 2]].forEach(([x, y, z, w, h, power]) => {
    const panel = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(power, power * 0.94, power * 0.85), side: T.DoubleSide }));
    panel.position.set(x, y, z);
    panel.lookAt(0, 2, 0);
    studio.add(panel);
    panels.push(panel);
  });
  const pmrem = new T.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(studio, 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.8;
  panels.forEach((panel) => { panel.geometry.dispose(); panel.material.dispose(); });
  pmrem.dispose();
  const light = new T.DirectionalLight(0xffeee0, 2.6);
  light.position.set(-3.5, 7, 5);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  light.shadow.radius = 12;
  light.shadow.blurSamples = 16;
  Object.assign(light.shadow.camera, {
    left: -4, right: 4, top: 6, bottom: -3, near: 0.1, far: 20,
  });
  light.shadow.normalBias = 0.035;
  light.shadow.bias = -0.0003;
  scene.add(light);
  const geometries = new Set();
  const materials = new Set();
  function material(color, metalness = 0) {
    const m = new T.MeshPhysicalMaterial({
      color, roughness: metalness ? 0.22 : 0.3, metalness, clearcoat: metalness ? 0.2 : 0.38, clearcoatRoughness: 0.22,
    });
    materials.add(m);
    return m;
  }
  const mint = material('#53bc87');
  const coral = material('#e1566d');
  coral.roughness = 0.32;
  coral.clearcoat = 0.45;
  coral.envMapIntensity = 1.1;
  coral.clearcoatRoughness = 0.2;
  const upperCoral = coral.clone();
  upperCoral.envMapIntensity = 0.78;
  materials.add(upperCoral);
  const rampMaterial = coral.clone();
  rampMaterial.side = T.DoubleSide;
  materials.add(rampMaterial);
  const gold = material('#e7b65a', 0.65);
  const cream = material('#fff5e5');
  const cherry = material('#c8455c');
  const pink = material('#e9778d');
  const dark = material('#492c3b');
  const skin = material('#f4c6a7');
  function mesh(geometry, mat, parent, position = [0, 0, 0]) {
    geometries.add(geometry);
    const obj = new T.Mesh(geometry, mat);
    obj.castShadow = true;
    obj.receiveShadow = true;
    obj.position.set(...position);
    parent.add(obj);
    return obj;
  }
  const sphere = new T.SphereGeometry(1, 20, 14);
  const ball = (parent, mat, pos, scale) => {
    const obj = mesh(sphere, mat, parent, pos);
    obj.scale.set(...scale);
    return obj;
  };
  function roundedDrum(radius, height) {
    const bevel = 0.055;
    const points = [new T.Vector2(0, -height / 2), new T.Vector2(radius - bevel, -height / 2)];
    for (let i = 0; i <= 8; i += 1) {
      const angle = ((i / 8) * Math.PI) / 2;
      points.push(new T.Vector2(radius - bevel + Math.sin(angle) * bevel, -height / 2 + bevel - Math.cos(angle) * bevel));
    }
    points.push(new T.Vector2(radius, height / 2 - bevel));
    for (let i = 0; i <= 8; i += 1) {
      const angle = ((i / 8) * Math.PI) / 2;
      points.push(new T.Vector2(radius - bevel + Math.cos(angle) * bevel, height / 2 - bevel + Math.sin(angle) * bevel));
    }
    points.push(new T.Vector2(0, height / 2));
    return new T.LatheGeometry(points, 96);
  }
  const set = new T.Group();
  scene.add(set);
  const shadowMaterial = new T.ShadowMaterial({ color: '#863449', opacity: 0.12 });
  materials.add(shadowMaterial);
  const floor = mesh(new T.PlaneGeometry(100, 100), shadowMaterial, set, [0, -0.08, 0]);
  floor.rotation.x = -Math.PI / 2;
  floor.castShadow = false;
  const contactCanvas = document.createElement('canvas');
  contactCanvas.width = 128;
  contactCanvas.height = 128;
  const context = contactCanvas.getContext('2d');
  const gradient = context.createRadialGradient(64, 64, 20, 64, 64, 64);
  gradient.addColorStop(0, 'rgba(97,25,45,0.36)');
  gradient.addColorStop(0.65, 'rgba(97,25,45,0.14)');
  gradient.addColorStop(1, 'rgba(97,25,45,0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  const contactTexture = new T.CanvasTexture(contactCanvas);
  const contactMaterial = new T.MeshBasicMaterial({ map: contactTexture, transparent: true, depthWrite: false });
  materials.add(contactMaterial);
  const contact = mesh(new T.PlaneGeometry(5.6, 5.6), contactMaterial, set, [0.2, -0.065, 0.1]);
  contact.rotation.x = -Math.PI / 2;
  contact.castShadow = false;
  contact.receiveShadow = false;
  mesh(roundedDrum(2.2, 0.62), coral, set, [0, 0.25, 0]);
  mesh(roundedDrum(1.7, 0.68), coral, set, [0.1, 0.88, -0.15]);
  mesh(roundedDrum(1.14, 0.63), upperCoral, set, [-0.25, 1.36, -0.2]);
  mesh(new T.CylinderGeometry(1.13, 1.13, 0.08, 96), gold, set, [-0.25, 1.71, -0.2]);
  mesh(new T.CylinderGeometry(1.07, 1.07, 0.025, 96), coral, set, [-0.25, 1.76, -0.2]);
  mesh(new T.CylinderGeometry(0.15, 0.2, 0.65, 16), material('#624337'), tree, [0, 0.8, 0]);
  // A rounded bell jar catches the same broad studio highlights as the reference.
  const glass = new T.MeshPhysicalMaterial({
    color: '#fff5f5', transmission: 1, opacity: 0.18, transparent: true, roughness: 0.015, thickness: 0.008, ior: 1.35, metalness: 0, side: T.DoubleSide,
  });
  materials.add(glass);
  const domeProfile = [new T.Vector2(1.1, 0), new T.Vector2(1.1, 1.75)];
  for (let i = 1; i <= 24; i += 1) {
    const a = ((i / 24) * Math.PI) / 2;
    domeProfile.push(new T.Vector2(Math.cos(a) * 1.1, 1.75 + Math.sin(a) * 1.1));
  }
  const dome = mesh(new T.LatheGeometry(domeProfile, 64), glass, set, [-0.25, 1.76, -0.2]);
  dome.castShadow = false;
  dome.receiveShadow = false;
  const glintMaterial = new T.MeshBasicMaterial({
    color: '#fff8ed', transparent: true, opacity: 0.48, depthWrite: false, side: T.DoubleSide, toneMapped: false,
  });
  materials.add(glintMaterial);
  [[-1.08, 0.045], [-0.98, 0.018], [1.22, 0.025]].forEach(([angle, width]) => {
    const glint = mesh(new T.CylinderGeometry(1.108, 1.108, 1.45, 8, 1, true, angle, width), glintMaterial, set, [-0.25, 2.64, -0.2]);
    glint.castShadow = false;
    glint.receiveShadow = false;
  });
  mesh(new T.TorusGeometry(1.105, 0.035, 10, 96), gold, set, [-0.25, 1.78, -0.2]).rotation.x = Math.PI / 2;
  // Explicit radial channel: its floor stays horizontal across the width,
  // unlike an extruded ribbon whose Frenet frame twists along the spiral.
  function channel(radius, startAngle, endAngle, top, bottom, rail = false) {
    const profile = [[-0.25, 0.16], [-0.25, 0.055], [-0.235, 0.025], [-0.21, 0],
      [0.21, 0], [0.235, 0.025], [0.25, 0.055], [0.25, 0.16]];
    const vertices = [];
    const indices = [];
    const railPoints = [];
    const segments = 100;
    for (let i = 0; i <= segments; i += 1) {
      const t = i / segments;
      const angle = T.MathUtils.lerp(startAngle, endAngle, t);
      const y = T.MathUtils.lerp(top, bottom, t);
      profile.forEach(([offset, h]) => vertices.push(Math.sin(angle) * (radius + offset), y + h, Math.cos(angle) * (radius + offset)));
      railPoints.push(new T.Vector3(Math.sin(angle) * (radius + 0.25), y + 0.3, Math.cos(angle) * (radius + 0.25)));
      if (i < segments) {
        for (let j = 0; j < profile.length - 1; j += 1) {
          const a = i * profile.length + j;
          const b = a + profile.length;
          indices.push(a, b, a + 1, b, b + 1, a + 1);
        }
      }
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    mesh(geometry, rampMaterial, set);
    if (rail) {
      mesh(new T.TubeGeometry(new T.CatmullRomCurve3(railPoints), segments, 0.014, 8, false), gold, set);
      [0, 35, 70, 100].forEach((index) => {
        const point = railPoints[index];
        mesh(new T.CylinderGeometry(0.012, 0.012, 0.16, 8), gold, set, [point.x, point.y - 0.08, point.z]);
      });
    }
  }
  channel(1.92, -2.05, 1.38, 1.48, 0.7, true);
  channel(2.36, -1.9, 0.45, 0.55, -0.015);
  for (let i = 0; i < 8; i += 1) {
    const height = (i + 1) * 0.14;
    mesh(new T.BoxGeometry(0.43, height, 0.19), coral, set, [1.35, 0.56 + height / 2, 0.97 - i * 0.18]);
  }
  const stairRail = [new T.Vector3(1.58, 0.85, 1.08), new T.Vector3(1.58, 2, -0.45)];
  mesh(new T.TubeGeometry(new T.LineCurve3(...stairRail), 1, 0.014, 8, false), gold, set);
  function santa(parent, x, z, size, angle) {
    const figure = new T.Group();
    parent.add(figure);
    figure.position.set(x, 0.57, z);
    figure.scale.setScalar(size);
    figure.rotation.y = angle;
    [-1, 1].forEach((sign) => {
      ball(figure, dark, [sign * 0.13, 0.06, 0.06], [0.11, 0.07, 0.16]);
      ball(figure, cherry, [sign * 0.27, 0.42, 0], [0.09, 0.19, 0.09]).rotation.z = sign * 0.4;
      ball(figure, cream, [sign * 0.32, 0.29, 0.02], [0.085, 0.085, 0.085]);
    });
    mesh(new T.ConeGeometry(0.34, 0.87, 32), pink, figure, [0, 0.56, 0]);

    ball(figure, skin, [0, 0.68, 0.01], [0.21, 0.22, 0.19]);
    ball(figure, cream, [0, 0.59, 0.17], [0.09, 0.045, 0.04]);
    [-1, 1].forEach((sign) => ball(figure, dark, [sign * 0.075, 0.73, 0.184], [0.023, 0.028, 0.018]));
    ball(figure, skin, [0, 0.66, 0.22], [0.052, 0.045, 0.045]);
    mesh(new T.ConeGeometry(0.23, 0.43, 24), pink, figure, [0, 1, 0]).rotation.z = -0.13;
    ball(figure, cream, [0, 0.81, 0], [0.24, 0.06, 0.21]);
    ball(figure, cream, [0.03, 1.22, 0], [0.07, 0.07, 0.07]);
    return figure;
  }
  const helper = santa(set, 1.35, -0.36, 0.85, -0.3);
  helper.position.y = 1.69;
  const leftHelper = santa(set, -2, 1.3, 0.72, 0.2);
  leftHelper.position.y = 0.34;
  santa(set, 0.35, 2.1, 0.7, -0.2);
  function cottonCandy(x, z, color) {
    const candy = new T.Group();
    set.add(candy);
    candy.position.set(x, x < 0 ? 1.23 : 0.56, z);
    candy.rotation.z = x > 0 ? -0.2 : 0.2;
    mesh(new T.CylinderGeometry(0.025, 0.025, 0.6, 8), cream, candy, [0, 0.3, 0]);
    [[0, 0.7, 0], [-0.12, 0.68, 0], [0.12, 0.72, 0], [0, 0.88, 0], [0, 0.72, 0.1]].forEach((pos) => {
      ball(candy, color, pos, [0.19, 0.23, 0.17]);
    });
  }
  cottonCandy(-1.45, -0.3, pink);
  cottonCandy(1.85, 0.3, cream);
  function present(x, z, size, mat) {
    const group = new T.Group();
    set.add(group);
    group.position.set(x, (Math.hypot(x, z) > 2.15 ? -0.06 : 0.56) + size / 2, z);
    group.rotation.y = x * 0.4;
    mesh(new T.BoxGeometry(size, size, size), mat, group);
    mesh(new T.BoxGeometry(size + 0.015, size + 0.015, size * 0.13), gold, group);
    mesh(new T.BoxGeometry(size * 0.13, size + 0.02, size + 0.02), cream, group);
    [-1, 1].forEach((sign) => {
      const loop = mesh(new T.TorusGeometry(size * 0.14, 0.018, 6, 16), gold, group, [sign * size * 0.12, size * 0.63, 0]);
      loop.rotation.y = sign * 0.4;
    });
  }
  present(-0.65, 1.75, 0.5, mint);
  present(1.55, 1.25, 0.4, cream);
  present(-2.15, 0.9, 0.32, pink);
  const positions = [];
  for (let tier = 0; tier < 4; tier += 1) {
    const radius = 1.22 - tier * 0.25;
    const y = 1.12 + tier * 0.68;
    const points = [[0, 0], [radius * 0.8, 0], [radius, 0.12], [radius, 0.25], [radius * 0.72, 0.46], [radius * 0.46, 0.65], [radius * 0.25, 0.84], [0.05, 1.04], [0, 1.06]];
    mesh(new T.LatheGeometry(points.map(([x, h]) => new T.Vector2(x, h)), 40), mint, tree, [0, y, 0]);
    for (let j = 0; j < 9; j += 1) {
      const angle = (j / 9) * Math.PI * 2;
      ball(tree, mint, [Math.sin(angle) * radius * 0.78, y + 0.09, Math.cos(angle) * radius * 0.78], [radius * 0.34, 0.3, radius * 0.34]);
    }
    for (let j = 0; j < 6; j += 1) {
      const angle = (j / 6) * Math.PI * 2 + (tier % 2) * 0.25;
      positions.push(new T.Vector3(Math.sin(angle) * (radius + 0.06), y + 0.27, Math.cos(angle) * (radius + 0.06)));
    }
  }
  positions.push(new T.Vector3(0, 4.27, 0));
  const decorations = new T.Group();
  tree.add(decorations);
  const cache = new Map();
  function ornament(id) {
    if (cache.has(id)) return cache.get(id).clone(true);
    const group = new T.Group();
    if (['cherry', 'cream', 'gold'].includes(id)) {
      ball(group, { cherry, cream, gold }[id], [0, -0.08, 0], [0.16, 0.18, 0.16]);
      mesh(new T.CylinderGeometry(0.045, 0.045, 0.07, 8), gold, group, [0, 0.1, 0]);
    } else if (id === 'star') {
      const shape = new T.Shape();
      for (let i = 0; i < 10; i += 1) {
        const a = (i * Math.PI) / 5 + Math.PI / 2;
        const r = i % 2 ? 0.15 : 0.32;
        if (i === 0) shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      shape.closePath();
      mesh(new T.ExtrudeGeometry(shape, {
        depth: 0.07, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.025, bevelSegments: 2, steps: 1,
      }), gold, group);
    } else if (id === 'bow') {
      [-1, 1].forEach((sign) => {
        const loop = ball(group, cherry, [sign * 0.13, 0, 0], [0.16, 0.1, 0.07]);
        loop.rotation.z = sign * 0.4;
      });
      ball(group, gold, [0, 0, 0.04], [0.055, 0.065, 0.055]);
    } else {
      const points = [new T.Vector3(0.08, -0.25, 0), new T.Vector3(0.08, 0.17, 0), new T.Vector3(0, 0.24, 0), new T.Vector3(-0.09, 0.17, 0), new T.Vector3(-0.09, 0.08, 0)];
      const curve = new T.CatmullRomCurve3(points);
      mesh(new T.TubeGeometry(curve, 32, 0.045, 8, false), cream, group);
      for (let i = 0; i < 9; i += 1) ball(group, cherry, curve.getPoint(i / 9).toArray(), [0.048, 0.025, 0.048]);
    }
    cache.set(id, group);
    return group.clone(true);
  }
  [['candy', -1.35, 1.85, 1.8], ['candy', 1.8, 0.8, 2], ['gold', -2.15, 0.9, 1.7], ['cherry', 1.25, 1.9, 1.5]].forEach(([id, x, z, size]) => {
    const sweet = ornament(id);
    sweet.position.set(x, 0.63, z);
    sweet.scale.setScalar(size);
    sweet.rotation.z = id === 'candy' ? -0.6 : 0;
    const supportHeight = Math.hypot(x, z) > 2.15 ? -0.06 : 0.56;
    sweet.updateMatrixWorld(true);
    const bounds = new T.Box3().setFromObject(sweet);
    sweet.position.y += supportHeight - bounds.min.y;
    set.add(sweet);
  });
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let spinning = !reducedMotion.matches;
  let targetAngle = tree.rotation.y;
  let lastTime = 0;
  let destroyed = false;
  function render() {
    if (document.hidden || !host.clientWidth || !host.clientHeight) return;
    renderer.render(scene, camera);
    project(positions.map((position, index) => {
      const world = tree.localToWorld(position.clone());
      const outward = world.clone().sub(tree.position);
      outward.y = 0;
      const toCamera = camera.position.clone().sub(world);
      const visible = index === 24 || outward.dot(toCamera) > 0.6;
      const point = world.project(camera);
      return { x: ((point.x + 1) * host.clientWidth) / 2, y: ((1 - point.y) * host.clientHeight) / 2, visible };
    }));
  }
  function resize() {
    if (!host.clientWidth || !host.clientHeight) return;
    const aspect = host.clientWidth / host.clientHeight;
    const height = Math.max(5.25, 5.2 / aspect);
    camera.left = (-height * aspect) / 2;
    camera.right = (height * aspect) / 2;
    camera.top = height / 2;
    camera.bottom = -height / 2;
    camera.updateProjectionMatrix();
    renderer.setSize(host.clientWidth, host.clientHeight);
    render();
  }
  function animate(time) {
    const delta = Math.min((time - (lastTime || time)) / 1000, 0.05);
    lastTime = time;
    if (spinning) targetAngle += delta * 0.22;
    tree.rotation.y = reducedMotion.matches ? targetAngle : T.MathUtils.damp(tree.rotation.y, targetAngle, 8, delta);
    render();
    if (!spinning && Math.abs(tree.rotation.y - targetAngle) < 0.001) {
      tree.rotation.y = targetAngle;
      renderer.setAnimationLoop(null);
      render();
    }
  }
  function wake() {
    if (destroyed) return;
    lastTime = 0;
    renderer.setAnimationLoop(document.hidden ? null : animate);
  }
  function motionChanged() {
    if (reducedMotion.matches) spinning = false;
    wake();
  }
  reducedMotion.addEventListener('change', motionChanged);
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  const onLost = (event) => { event.preventDefault(); lost(); };
  renderer.domElement.addEventListener('webglcontextlost', onLost);
  document.addEventListener('visibilitychange', wake);
  resize();
  wake();
  return {
    rotate(delta) { spinning = false; targetAngle += delta; wake(); },
    spin(value) { spinning = value && !reducedMotion.matches; targetAngle = tree.rotation.y; wake(); },
    update(slots) {
      decorations.clear();
      slots.forEach((id, index) => {
        if (!id) return;
        const obj = ornament(id);
        obj.position.copy(positions[index]);
        if (index !== 24) obj.rotation.y = Math.atan2(obj.position.x, obj.position.z);
        decorations.add(obj);
      });
      render();
    },
    dispose() {
      destroyed = true;
      renderer.setAnimationLoop(null);
      reducedMotion.removeEventListener('change', motionChanged);
      observer.disconnect();
      document.removeEventListener('visibilitychange', wake);
      renderer.domElement.removeEventListener('webglcontextlost', onLost);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      contactTexture.dispose();
      environment.dispose();
      light.shadow.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
