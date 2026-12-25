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
  camera.position.set(0, 3.95, 11);
  camera.lookAt(0, 2.18, 0);
  const tree = new T.Group();
  // Anchor the tree and its glass cover at the top landing. Only the tree spins.
  const display = new T.Group();
  display.position.set(-0.25, 1.76, -0.2);
  display.add(tree);
  tree.scale.setScalar(0.62);
  tree.position.y = -0.28;
  scene.add(display, new T.HemisphereLight(0xffefe5, 0x8a3046, 0.6));
  const studio = new T.Scene();
  studio.background = new T.Color('#65505b');
  const panels = [];
  // Wide softboxes shape the diffuse fill. Narrow cards give the lacquer
  // a second, sharper reflection as the branches turn past the light.
  const softboxes = [
    [-4, 1.8, 4, 3, 8, 3.2], [4, 1, 2, 1.4, 7, 2], [0, 6, -4, 4, 3, 2],
    [-4.5, 2.4, 1, 0.52, 6, 12], [3.3, 2.2, 4, 0.65, 6, 10],
    [-1.8, 5, 3.5, 2.6, 0.9, 9], [4, 4, -3, 2, 4, 5],
  ];
  softboxes.forEach(([x, y, z, w, h, power]) => {
    const panel = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(power, power * 0.94, power * 0.85), side: T.DoubleSide }));
    panel.position.set(x, y, z);
    panel.lookAt(0, 2, 0);
    studio.add(panel);
    panels.push(panel);
  });
  const pmrem = new T.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(studio, 0);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.72;
  panels.forEach((panel) => { panel.geometry.dispose(); panel.material.dispose(); });
  pmrem.dispose();
  const light = new T.DirectionalLight(0xffeee0, 2.6);
  light.position.set(-4.5, 7, 4.5);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  light.shadow.radius = 8;
  light.shadow.blurSamples = 16;
  Object.assign(light.shadow.camera, {
    left: -4, right: 4, top: 6, bottom: -3, near: 0.1, far: 20,
  });
  light.shadow.normalBias = 0.015;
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
  function lacquer(color, roughness, coatRoughness) {
    const finish = material(color);
    finish.roughness = roughness;
    finish.clearcoat = 0.92;
    finish.clearcoatRoughness = coatRoughness;
    return finish;
  }
  const mint = lacquer('#53bc87', 0.24, 0.125);
  const coral = lacquer('#df5169', 0.22, 0.105);
  coral.envMapIntensity = 1.1;
  const upperCoral = coral.clone();
  upperCoral.envMapIntensity = 0.95;
  materials.add(upperCoral);
  const rampMaterial = coral.clone();
  rampMaterial.side = T.DoubleSide;
  materials.add(rampMaterial);
  const gold = material('#f5bf61', 0.85);
  gold.roughness = 0.205;
  const cream = material('#fff5e5');
  const porcelain = lacquer('#fff5e5', 0.22, 0.125);
  const cherry = lacquer('#c8455c', 0.17, 0.085);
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
  const sphere = new T.SphereGeometry(1, 40, 24);
  const ball = (parent, mat, pos, scale) => {
    const obj = mesh(sphere, mat, parent, pos);
    obj.scale.set(...scale);
    return obj;
  };
  function roundedDrum(radius, height) {
    const bevel = 0.038;
    const points = [new T.Vector2(0, -height / 2), new T.Vector2(radius - bevel, -height / 2)];
    for (let i = 1; i <= 8; i += 1) {
      const angle = ((i / 8) * Math.PI) / 2;
      points.push(new T.Vector2(radius - bevel + Math.sin(angle) * bevel, -height / 2 + bevel - Math.cos(angle) * bevel));
    }
    points.push(new T.Vector2(radius, height / 2 - bevel));
    for (let i = 1; i <= 8; i += 1) {
      const angle = ((i / 8) * Math.PI) / 2;
      points.push(new T.Vector2(radius - bevel + Math.cos(angle) * bevel, height / 2 - bevel + Math.sin(angle) * bevel));
    }
    points.push(new T.Vector2(0, height / 2));
    return new T.LatheGeometry(points, 192);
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
  const contact = mesh(new T.PlaneGeometry(6, 6), contactMaterial, set, [0, -0.065, 0]);
  contact.rotation.x = -Math.PI / 2;
  contact.castShadow = false;
  contact.receiveShadow = false;
  mesh(roundedDrum(2.2, 0.62), coral, set, [0, 0.25, 0]);
  mesh(roundedDrum(1.7, 0.68), coral, set, [0.1, 0.88, -0.15]);
  mesh(roundedDrum(1.14, 0.63), upperCoral, set, [-0.25, 1.36, -0.2]);
  mesh(new T.CylinderGeometry(1.13, 1.13, 0.08, 96), gold, display, [0, -0.05, 0]);
  mesh(new T.CylinderGeometry(1.07, 1.07, 0.025, 96), coral, display);
  mesh(new T.CylinderGeometry(0.15, 0.2, 0.65, 40), material('#624337'), tree, [0, 0.8, 0]);
  // Reuse the radial falloff for soft contact under the trunk and tier rims.
  function shade(x, y, z, width, depth, opacity) {
    const mat = contactMaterial.clone();
    mat.opacity = opacity;
    materials.add(mat);
    const patch = mesh(contact.geometry, mat, set, [x, y + 0.004, z]);
    patch.scale.set(width / 6, depth / 6, 1);
    patch.rotation.x = -Math.PI / 2;
    patch.castShadow = false;
    patch.receiveShadow = false;
  }
  shade(-0.25, 1.773, -0.2, 1.15, 1.15, 0.95);
  shade(-0.25, 1.22, -0.2, 2.95, 2.95, 0.9);
  shade(0.1, 0.56, -0.15, 4.04, 4.04, 0.9);
  // A rounded bell jar catches the same broad studio highlights as the reference.
  const glass = new T.MeshPhysicalMaterial({
    color: '#fff5f5', transmission: 1, opacity: 0.26, transparent: true, depthWrite: false, roughness: 0.015, thickness: 0.008, ior: 1.46, metalness: 0, side: T.DoubleSide,
  });
  materials.add(glass);
  const domeProfile = [new T.Vector2(1.1, 0), new T.Vector2(1.1, 1.75)];
  for (let i = 1; i <= 24; i += 1) {
    const a = ((i / 24) * Math.PI) / 2;
    domeProfile.push(new T.Vector2(Math.cos(a) * 1.1, 1.75 + Math.sin(a) * 1.1));
  }
  const dome = mesh(new T.LatheGeometry(domeProfile, 128), glass, display);
  dome.castShadow = false;
  dome.receiveShadow = false;
  const streakCanvas = document.createElement('canvas');
  streakCanvas.width = 64;
  streakCanvas.height = 128;
  const streak = streakCanvas.getContext('2d');
  const fade = streak.createLinearGradient(0, 0, 0, 128);
  fade.addColorStop(0, 'transparent');
  fade.addColorStop(0.18, 'white');
  fade.addColorStop(0.78, 'white');
  fade.addColorStop(1, 'transparent');
  streak.fillStyle = fade;
  streak.fillRect(0, 0, 64, 128);
  // Feather the sides of the reflected strip, including where it bends over the crown.
  const edges = streak.createLinearGradient(0, 0, 64, 0);
  edges.addColorStop(0, 'transparent');
  edges.addColorStop(0.17, 'white');
  edges.addColorStop(0.83, 'white');
  edges.addColorStop(1, 'transparent');
  streak.globalCompositeOperation = 'destination-in';
  streak.fillStyle = edges;
  streak.fillRect(0, 0, 64, 128);
  const streakTexture = new T.CanvasTexture(streakCanvas);
  const glintMaterial = new T.MeshBasicMaterial({
    map: streakTexture, color: '#fff8ed', transparent: true, opacity: 0.48, depthWrite: false, side: T.DoubleSide, toneMapped: false,
  });
  materials.add(glintMaterial);
  const reflectionProfile = domeProfile.map((point) => point.clone().multiplyScalar(1.004));
  const lengths = new T.Path(reflectionProfile).getCurveLengths();
  const total = lengths.at(-1);
  [[-1.12, 0.12], [-0.94, 0.035], [1, 0.075]].forEach(([angle, width]) => {
    const strip = new T.LatheGeometry(reflectionProfile, 12, angle, width);
    // Distance-based UVs prevent the gradient stretching down the straight wall.
    const { uv } = strip.attributes;
    for (let i = 0; i < uv.count; i += 1) {
      const row = i % reflectionProfile.length;
      uv.setY(i, row ? lengths[row - 1] / total : 0);
    }
    const glint = mesh(strip, glintMaterial, display);
    glint.castShadow = false;
    glint.receiveShadow = false;
  });
  mesh(new T.TorusGeometry(1.105, 0.035, 10, 96), gold, display, [0, 0.02, 0]).rotation.x = Math.PI / 2;
  // Sweep a closed, rounded trough in radial coordinates. A fixed vertical
  // axis keeps both lips level across each turn and the end caps watertight.
  function channel(radius, startAngle, endAngle, top, bottom, rail = false) {
    const profile = [[-0.25, 0.015], [-0.25, 0.14], [-0.24, 0.16], [-0.215, 0.16],
      [-0.205, 0.14], [-0.205, 0.07], [-0.19, 0.04], [-0.16, 0.03],
      [0.16, 0.03], [0.19, 0.04], [0.205, 0.07], [0.205, 0.14],
      [0.215, 0.16], [0.24, 0.16], [0.25, 0.14], [0.25, 0.015],
      [0.235, -0.015], [0.21, -0.025], [-0.21, -0.025], [-0.235, -0.015]];
    const vertices = [];
    const indices = [];
    const railPoints = [];
    const segments = 96;
    const stride = profile.length;
    // Taper the lips down to the landing so the slide has a walkable exit.
    const lip = (t) => 1 - T.MathUtils.smoothstep(t, 0.9, 1);
    for (let i = 0; i <= segments; i += 1) {
      const t = i / segments;
      const angle = T.MathUtils.lerp(startAngle, endAngle, t);
      const y = T.MathUtils.lerp(top, bottom, t);
      profile.forEach(([offset, h], j) => {
        const height = h > 0.03 ? 0.03 + (h - 0.03) * lip(t) : h;
        vertices.push(Math.sin(angle) * (radius + offset), y + height, Math.cos(angle) * (radius + offset));
        if (i < segments) {
          const a = i * stride + j;
          const b = i * stride + ((j + 1) % stride);
          indices.push(a, b, a + stride, b, b + stride, a + stride);
        }
      });
      const railHeight = y + 0.18 + 0.13 * lip(t);
      railPoints.push(new T.Vector3(Math.sin(angle) * (radius + 0.23), railHeight, Math.cos(angle) * (radius + 0.23)));
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    mesh(geometry, rampMaterial, set);

    [[startAngle, top], [endAngle, bottom]].forEach(([angle, height]) => {
      const outline = profile.map(([x, y]) => new T.Vector2(x, angle === endAngle ? Math.min(y, 0.03) : y));
      const cap = new T.ShapeGeometry(new T.Shape(outline));
      mesh(cap, rampMaterial, set, [radius * Math.sin(angle), height, radius * Math.cos(angle)]).rotation.y = angle - Math.PI / 2;
    });
    if (rail) {
      mesh(new T.TubeGeometry(new T.CatmullRomCurve3(railPoints), segments, 0.016, 10, false), gold, set);
      [0, 24, 48, 72, 96].forEach((index) => {
        const point = railPoints[index];
        mesh(new T.CylinderGeometry(0.012, 0.012, 0.16, 8), gold, set, [point.x, point.y - 0.08, point.z]);
      });
    }
  }
  channel(1.95, -2.65, -0.59, 1.35, 0.535, true);
  channel(2.39, -2.05, 0.05, 0.53, -0.045);
  // The lower landing is on the middle drum; each tread rises to the glass base.
  const steps = 7;
  const tread = 0.155;
  const rise = (1.675 - 1.22) / steps;
  const stair = new T.Group();
  set.add(stair);
  stair.position.set(1.22, 1.22, 0.95);
  stair.rotation.y = -0.22;
  for (let i = 0; i < steps; i += 1) {
    const height = (i + 1) * rise;
    mesh(new T.BoxGeometry(0.43, height, tread), coral, stair, [0, height / 2, -i * tread]);
  }
  const railStart = new T.Vector3(0.215, 0.29, 0.06);
  const railEnd = new T.Vector3(0.215, 0.29 + (steps - 1) * rise, -(steps - 1) * tread);
  mesh(new T.TubeGeometry(new T.LineCurve3(railStart, railEnd), 1, 0.015, 10, false), gold, stair);
  [railStart, railEnd].forEach((point) => {
    mesh(new T.CylinderGeometry(0.014, 0.014, 0.23, 10), gold, stair, [point.x, point.y - 0.115, point.z]);
  });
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
  const helper = santa(set, 1.43, -0.12, 0.73, -0.3);
  helper.position.y = 1.68;
  const leftHelper = santa(set, -2.38, 1.67, 0.77, 0.25);
  leftHelper.position.y = -0.055;
  santa(set, 0.46, 1.91, 0.72, -0.2);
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
  cottonCandy(-1.36, -0.45, pink);
  cottonCandy(1.89, -0.64, cream);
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
  present(-0.61, 1.83, 0.38, mint);
  present(1.45, 1.26, 0.32, cream);
  present(-2.08, 2.4, 0.32, pink);
  shade(-2.38, -0.06, 1.67, 0.82, 0.58, 0.9);
  shade(0.46, 0.56, 1.91, 0.72, 0.5, 0.95);
  shade(-1.58, -0.06, 2.5, 0.67, 0.67, 1);
  shade(0.92, -0.06, 2.39, 0.67, 0.67, 1);
  const positions = [];
  const rings = 40;
  const ringStride = rings + 1;
  for (let tier = 0; tier < 4; tier += 1) {
    const radius = 1.22 - tier * 0.25;
    const y = 0.94 + tier * 0.73;
    // Sculpt a continuous scalloped skirt so the highlights flow over each lobe.
    const profile = new T.SplineCurve([[0, -0.09], [0.65, -0.11], [0.88, -0.14], [1, -0.04], [1, 0.17],
      [0.86, 0.34], [0.56, 0.54], [0.31, 0.76], [0.14, 0.94], [0.085, 1.01], [0, 1.04]].map(([r, h]) => new T.Vector2(r * radius, h)));
    const foliage = new T.LatheGeometry(profile.getPoints(rings), 180);
    const vertices = foliage.attributes.position;
    for (let i = 0; i < vertices.count; i += 1) {
      const x = vertices.getX(i);
      const z = vertices.getZ(i);
      const h = vertices.getY(i);
      const lobe = Math.cos(Math.atan2(x, z) * 9 + tier * 0.6);
      const weight = Math.exp(-(((h - 0.03) / 0.26) ** 2)) * Math.min(1, Math.hypot(x, z) / radius);
      const scale = 1 + 0.09 * weight * lobe;
      vertices.setXYZ(i, x * scale, h - 0.095 * weight * lobe, z * scale);
    }
    foliage.computeVertexNormals();
    // Average the duplicate normals along the lathe seam before rotating the tree.
    const normals = foliage.attributes.normal;
    for (let i = 0; i <= rings; i += 1) {
      const last = vertices.count - ringStride + i;
      const normal = new T.Vector3().fromBufferAttribute(normals, i).add(new T.Vector3().fromBufferAttribute(normals, last)).normalize();
      normals.setXYZ(i, normal.x, normal.y, normal.z);
      normals.setXYZ(last, normal.x, normal.y, normal.z);
    }
    mesh(foliage, mint, tree, [0, y, 0]);
    for (let j = 0; j < 6; j += 1) {
      const angle = (j / 6) * Math.PI * 2 + (tier % 2) * 0.25;
      const reach = radius * 0.97 + 0.04;
      positions.push(new T.Vector3(Math.sin(angle) * reach, y + 0.24, Math.cos(angle) * reach));
    }
  }
  positions.push(new T.Vector3(0, 4.27, 0));
  let topper;
  const decorations = new T.Group();
  tree.add(decorations);
  const cache = new Map();
  function ornament(id) {
    if (cache.has(id)) return cache.get(id).clone(true);
    const group = new T.Group();
    if (['cherry', 'cream', 'gold'].includes(id)) {
      ball(group, { cherry, cream: porcelain, gold }[id], [0, -0.08, 0], [0.16, 0.18, 0.16]);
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
        depth: 0.08, bevelEnabled: true, bevelThickness: 0.055, bevelSize: 0.035, bevelSegments: 5, steps: 1,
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
      // Wind a continuous red stripe around the hook without intersecting beads.
      const tube = new T.TubeGeometry(curve, 72, 0.046, 16, false);
      const { uv } = tube.attributes;
      const colors = [];
      for (let i = 0; i < uv.count; i += 1) {
        const phase = uv.getX(i) * 6 + uv.getY(i);
        const color = Math.cos(phase * Math.PI * 2) > 0 ? cream.color : cherry.color;
        colors.push(color.r, color.g, color.b);
      }
      tube.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
      const striped = porcelain.clone();
      striped.color.set(0xffffff);
      striped.vertexColors = true;
      materials.add(striped);
      mesh(tube, striped, group);
      [0, 1].forEach((t) => ball(group, cream, curve.getPointAt(t).toArray(), [0.046, 0.046, 0.046]));
    }
    cache.set(id, group);
    return group.clone(true);
  }
  [['candy', -1.19, 1.55, 1.15], ['candy', 2.23, 1.23, 1.6], ['gold', -1.58, 2.5, 1.4], ['cherry', 0.92, 2.39, 1.4]].forEach(([id, x, z, size]) => {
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
  const treeOrigin = new T.Vector3();
  function render() {
    if (document.hidden || !host.clientWidth || !host.clientHeight) return;
    // Let the topper swivel on its pin as the branches turn.
    if (topper) topper.rotation.y = -tree.rotation.y;
    renderer.render(scene, camera);
    const viewDirection = camera.getWorldDirection(new T.Vector3()).negate();
    tree.getWorldPosition(treeOrigin);
    project(positions.map((position, index) => {
      const world = tree.localToWorld(position.clone());
      const outward = world.clone().sub(treeOrigin);
      outward.y = 0;
      outward.normalize();
      const visible = index === 24 || outward.dot(viewDirection) > 0.18;
      const point = world.project(camera);
      return { x: ((point.x + 1) * host.clientWidth) / 2, y: ((1 - point.y) * host.clientHeight) / 2, visible };
    }));
  }
  function resize() {
    if (!host.clientWidth || !host.clientHeight) return;
    const aspect = host.clientWidth / host.clientHeight;
    const phone = window.matchMedia('(width < 600px)').matches;
    // Leave clearance for baubles inside the glass and the stair rail beside it.
    display.scale.setScalar(phone ? 1.13 : 1);
    display.scale.y = phone ? 1.3 : 1;
    tree.scale.setScalar(phone ? 0.66 : 0.62);
    tree.position.y = -0.28 / display.scale.y;
    const center = phone ? 2.58 : 2.18;
    camera.position.y = center + 1.77;
    camera.lookAt(0, center, 0);
    const height = phone ? Math.max(6.25, 5.7 / aspect) : Math.max(5.65, 5.95 / aspect);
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
      topper = null;
      slots.forEach((id, index) => {
        if (!id) return;
        const obj = ornament(id);
        obj.position.copy(positions[index]);
        if (index === 24) topper = obj;
        else obj.rotation.y = Math.atan2(obj.position.x, obj.position.z);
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
      streakTexture.dispose();
      contactTexture.dispose();
      environment.dispose();
      light.shadow.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
