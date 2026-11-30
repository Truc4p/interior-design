import * as THREE from 'three';
import './style.css';

const canvas = document.querySelector('#scene');
const loading = document.querySelector('#loading');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.13;
renderer.shadowMap.enabled = false;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#d7d0c3');
scene.fog = new THREE.Fog('#d7d0c3', 26, 50);

const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);
const clock = new THREE.Clock();

const mat = {
  wall: new THREE.MeshBasicMaterial({ color: '#e8e1d4' }),
  ivory: new THREE.MeshStandardMaterial({ color: '#f0e9dd', roughness: 0.75 }),
  limestone: new THREE.MeshStandardMaterial({ color: '#cfc2a9', roughness: 0.88 }),
  walnut: new THREE.MeshStandardMaterial({ color: '#61442f', roughness: 0.38 }),
  darkWood: new THREE.MeshStandardMaterial({ color: '#33241a', roughness: 0.42 }),
  libraryWood: new THREE.MeshStandardMaterial({ color: '#c6a579', roughness: 0.72 }),
  libraryTrim: new THREE.MeshStandardMaterial({ color: '#dfc59c', roughness: 0.64 }),
  mirrorGlass: new THREE.MeshStandardMaterial({ color: '#8b9b88', roughness: 0.12, metalness: 0.3 }),
  brass: new THREE.MeshStandardMaterial({ color: '#b28b50', roughness: 0.27, metalness: 0.7 }),
  evergreen: ['#203b2c', '#2b4934', '#3b5739', '#1d3328'].map((color) => (
    new THREE.MeshStandardMaterial({ color, roughness: 0.9 })
  )),
  windowPine: ['#405943', '#50684b', '#607453', '#354b3a'].map((color) => (
    new THREE.MeshStandardMaterial({ color, roughness: 0.95 })
  )),
  pineBark: new THREE.MeshStandardMaterial({ color: '#594431', roughness: 1 }),
  berry: new THREE.MeshStandardMaterial({ color: '#8b2631', roughness: 0.38 }),
  redRibbon: new THREE.MeshStandardMaterial({ color: '#922d3a', roughness: 0.42, side: THREE.DoubleSide }),
  blueRibbon: new THREE.MeshStandardMaterial({ color: '#7593a1', roughness: 0.48, side: THREE.DoubleSide }),
  linen: new THREE.MeshStandardMaterial({ color: '#e8e1d4', roughness: 0.95 }),
  upholstery: new THREE.MeshStandardMaterial({ color: '#eee8dd', roughness: 0.86 }),
  candle: new THREE.MeshStandardMaterial({ color: '#f4e9cf', roughness: 0.72 }),
  orange: new THREE.MeshStandardMaterial({ color: '#e37a29', roughness: 0.44 }),
  fire: new THREE.MeshBasicMaterial({ color: '#f07b35', side: THREE.DoubleSide, toneMapped: false }),
  flameCore: new THREE.MeshBasicMaterial({ color: '#ffd27a', side: THREE.DoubleSide, toneMapped: false }),
};

const hemi = new THREE.HemisphereLight('#fff5e3', '#655441', 2.1);
scene.add(hemi);
const daylight = new THREE.DirectionalLight('#fff0d6', 2.3);
daylight.position.set(0, 12, 12);
scene.add(daylight);

for (const x of [-6, -2, 2, 6]) {
  for (const z of [-2.5, 3.5]) {
    const fill = new THREE.PointLight('#fff0d6', 0.65, 9, 2);
    fill.position.set(x, 8.25, z);
    scene.add(fill);
  }
}

const fireLight = new THREE.PointLight('#ff8c43', 10, 14, 1.7);
fireLight.position.set(0, 1.8, -4.7);
scene.add(fireLight);

function box(parent, size, material, position, rotation = [0, 0, 0], castsShadow = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...position);
  mesh.rotation.set(...rotation);
  mesh.castShadow = castsShadow;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function cylinder(parent, radiusTop, radiusBottom, height, material, position, segments = 20) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments),
    material,
  );
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function sphere(parent, radius, material, position, scale = [1, 1, 1], segments = 12) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, segments, Math.max(8, segments - 2)), material);
  mesh.position.set(...position);
  mesh.scale.set(...scale);
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

function checkerTexture() {
  const size = 768;
  const tile = size / 8;
  const image = document.createElement('canvas');
  image.width = size;
  image.height = size;
  const context = image.getContext('2d');
  context.fillStyle = '#e5e0d5';
  context.fillRect(0, 0, size, size);
  for (let x = 0; x < 8; x += 1) {
    for (let y = 0; y < 8; y += 1) {
      if ((x + y) % 2 === 0) continue;
      context.fillStyle = '#cfcabc';
      context.fillRect(x * tile, y * tile, tile, tile);
    }
  }
  const texture = new THREE.CanvasTexture(image);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2.6, 2.6);
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return texture;
}

function limestoneTexture() {
  const size = 512;
  const image = document.createElement('canvas');
  image.width = size;
  image.height = size;
  const context = image.getContext('2d');
  context.fillStyle = '#d1c5ad';
  context.fillRect(0, 0, size, size);
  const blockHeight = 32;
  for (let y = 0; y < size; y += blockHeight) {
    const offset = (y / blockHeight) % 2 === 0 ? 0 : 42;
    for (let x = -offset; x < size; x += 84) {
      const shade = 205 + Math.floor(Math.random() * 18);
      context.fillStyle = `rgb(${shade}, ${shade - 8}, ${shade - 22})`;
      context.fillRect(x + 1, y + 1, 82, blockHeight - 2);
    }
  }
  context.strokeStyle = 'rgba(116, 103, 82, 0.18)';
  context.lineWidth = 1;
  for (let y = 0; y <= size; y += blockHeight) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(size, y);
    context.stroke();
  }
  const texture = new THREE.CanvasTexture(image);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2.1, 3.8);
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return texture;
}
mat.limestone.map = limestoneTexture();
mat.limestone.needsUpdate = true;

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(20, 26),
  new THREE.MeshStandardMaterial({ map: checkerTexture(), roughness: 0.65 }),
);
floor.rotation.x = -Math.PI / 2;
floor.position.set(0, 0.01, 3.2);
floor.receiveShadow = true;
scene.add(floor);

box(scene, [20, 9.5, 0.36], mat.wall, [0, 4.75, -7]);
box(scene, [0.36, 9.5, 20.5], mat.wall, [-10, 4.75, 3.25]);
box(scene, [0.36, 9.5, 20.5], mat.wall, [10, 4.75, 3.25]);
box(scene, [20.3, 0.28, 0.42], mat.ivory, [0, 0.14, -6.78]);
box(scene, [0.42, 0.28, 20.5], mat.ivory, [-9.78, 0.14, 3.25]);
box(scene, [0.42, 0.28, 20.5], mat.ivory, [9.78, 0.14, 3.25]);

function addWindow(x) {
  const z = -6.76;
  const width = 3.65;
  const height = 5.2;
  const outdoor = new THREE.MeshBasicMaterial({ color: '#aeb8a1' });
  const glass = new THREE.MeshPhysicalMaterial({
    color: '#d8e1d5',
    roughness: 0.2,
    transparent: true,
    opacity: 0.2,
    side: THREE.DoubleSide,
  });
  box(scene, [width, height, 0.06], outdoor, [x, 4.55, z - 0.03], [0, 0, 0], false);
  const trees = x < 0 ? [
    [-1.42, 1.6, -0.04, 0.46],
    [-1.08, 2.05, 0.08, 0.58],
    [-0.68, 1.8, -0.12, 0.48],
    [-0.25, 2.55, 0.02, 0.63],
    [0.22, 1.95, -0.1, 0.51],
    [0.66, 2.75, 0.06, 0.66],
    [1.08, 2.15, -0.13, 0.55],
    [1.43, 1.65, 0.03, 0.45],
  ] : [
    [-1.43, 1.9, -0.1, 0.48],
    [-1.07, 1.55, 0.1, 0.42],
    [-0.69, 2.35, -0.06, 0.59],
    [-0.27, 1.7, 0.13, 0.46],
    [0.18, 2.7, -0.12, 0.64],
    [0.63, 1.92, 0.05, 0.49],
    [1.04, 2.52, -0.08, 0.61],
    [1.42, 1.62, 0.12, 0.44],
  ];
  trees.forEach(([offset, height, depth, width], index) => {
    const tree = new THREE.Group();
    tree.position.set(x + offset, 2.02, z + depth);
    const trunkHeight = height * 0.72;
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035 * width, 0.065 * width, trunkHeight, 6),
      mat.pineBark,
    );
    trunk.position.y = trunkHeight / 2;
    tree.add(trunk);

    const crown = new THREE.Mesh(
      new THREE.ConeGeometry(width * 0.72, height * 0.84, 9, 5),
      mat.windowPine[index % mat.windowPine.length],
    );
    crown.position.y = height * 0.58;
    crown.castShadow = true;
    crown.receiveShadow = true;
    tree.add(crown);

    tree.traverse((part) => {
      if (part.isMesh) {
        part.castShadow = true;
        part.receiveShadow = true;
      }
    });
    scene.add(tree);
  });
  box(scene, [width - 0.14, height - 0.14, 0.035], glass, [x, 4.55, z + 0.14], [0, 0, 0], false);
  for (const edge of [-1, 1]) {
    box(scene, [0.18, height + 0.25, 0.18], mat.ivory, [x + edge * width / 2, 4.55, z + 0.32]);
  }
  for (const y of [2.0, 7.1]) box(scene, [width + 0.24, 0.18, 0.24], mat.ivory, [x, y, z + 0.32]);
  box(scene, [0.09, height, 0.14], mat.ivory, [x, 4.55, z + 0.32]);
  box(scene, [width, 0.09, 0.14], mat.ivory, [x, 4.55, z + 0.32]);
  box(scene, [width + 0.48, 0.2, 0.38], mat.ivory, [x, 1.97, z + 0.32]);
}
addWindow(-5.4);
addWindow(5.4);

function wallPanel(x, width) {
  const z = -6.76;
  box(scene, [width, 4.2, 0.07], mat.limestone, [x, 4.6, z - 0.12]);
  box(scene, [width - 0.22, 3.98, 0.045], mat.wall, [x, 4.6, z - 0.18]);
  for (const side of [-1, 1]) box(scene, [0.09, 4.13, 0.09], mat.ivory, [x + side * width / 2, 4.6, z - 0.24]);
  for (const y of [2.54, 6.66]) box(scene, [width, 0.09, 0.09], mat.ivory, [x, y, z - 0.24]);
}
wallPanel(-3.2, 2.7);
wallPanel(3.2, 2.7);

function addFireplace() {
  const z = -6.15;
  box(scene, [5.15, 7.98, 0.72], mat.limestone, [0, 3.99, z - 0.18]);
  box(scene, [4.5, 3.83, 0.76], mat.limestone, [0, 1.915, z + 0.12]);
  box(scene, [2.7, 1.95, 0.13], mat.darkWood, [0, 1.48, z + 0.4]);
  box(scene, [3, 0.15, 0.26], mat.ivory, [0, 2.49, z + 0.38]);
  box(scene, [3.15, 0.16, 0.3], mat.ivory, [0, 0.48, z + 0.4]);
  box(scene, [0.17, 1.95, 0.27], mat.ivory, [-1.5, 1.48, z + 0.38]);
  box(scene, [0.17, 1.95, 0.27], mat.ivory, [1.5, 1.48, z + 0.38]);
  box(scene, [5.15, 0.22, 0.88], mat.darkWood, [0, 3.82, z + 0.12]);
  box(scene, [4.95, 0.08, 0.62], mat.brass, [0, 3.67, z + 0.24]);
  box(scene, [2.3, 0.3, 0.8], mat.limestone, [0, 0.15, z + 0.64]);
  for (const x of [-0.74, 0.74]) {
    cylinder(scene, 0.06, 0.08, 1.18, mat.darkWood, [x, 0.75, z + 0.86], 10);
  }

  const fire = new THREE.Group();
  fire.position.set(0, 0.62, z + 0.82);
  scene.add(fire);
  box(fire, [1.6, 0.16, 0.18], mat.darkWood, [0, 0.08, 0], [0, 0, -0.2]);
  box(fire, [1.35, 0.15, 0.18], mat.darkWood, [0, 0.14, 0.1], [0, 0, 0.23]);
  const flames = [];
  for (let i = 0; i < 5; i += 1) {
    const width = 0.36 + Math.random() * 0.15;
    const height = 0.8 + Math.random() * 0.38;
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.bezierCurveTo(-width * 0.7, height * 0.2, -width * 0.5, height * 0.62, 0, height);
    shape.bezierCurveTo(width * 0.12, height * 0.78, width * 0.73, height * 0.48, width * 0.45, height * 0.18);
    shape.bezierCurveTo(width * 0.28, height * 0.04, width * 0.12, height * 0.02, 0, 0);
    const outer = new THREE.Mesh(new THREE.ShapeGeometry(shape, 12), mat.fire);
    outer.position.set(-0.56 + i * 0.28, 0.12, 0.16);
    outer.userData.baseScale = outer.scale.clone();
    outer.userData.phase = Math.random() * Math.PI * 2;
    fire.add(outer);
    flames.push(outer);
    const core = new THREE.Mesh(new THREE.ShapeGeometry(shape, 12), mat.flameCore);
    core.position.set(outer.position.x, 0.13, 0.18);
    core.scale.set(0.44, 0.56, 1);
    core.userData.baseScale = core.scale.clone();
    core.userData.phase = outer.userData.phase + 1;
    fire.add(core);
    flames.push(core);
  }
  return flames;
}
const flames = addFireplace();

function leaf(x, y, z, angle, scale = 1, tone) {
  const foliage = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 8, 6),
    mat.evergreen[tone ?? Math.floor(Math.random() * mat.evergreen.length)],
  );
  foliage.position.set(x, y, z);
  foliage.scale.set(0.62 * scale, 2 * scale, 0.34 * scale);
  foliage.rotation.z = angle;
  foliage.rotation.x = (Math.random() - 0.5) * 0.6;
  foliage.castShadow = true;
  scene.add(foliage);
}

function berries(x, y, z, count = 3) {
  for (let i = 0; i < count; i += 1) {
    sphere(scene, 0.06, mat.berry, [x + (Math.random() - 0.5) * 0.17, y + (Math.random() - 0.5) * 0.16, z], [1, 1, 1], 10);
  }
}

function ribbonBow(x, y, z, material, size = 1) {
  const knot = sphere(scene, 0.105 * size, material, [x, y, z], [1.3, 0.85, 0.55], 10);
  knot.castShadow = true;
  for (const side of [-1, 1]) {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.bezierCurveTo(side * 0.23, 0.02, side * 0.48, 0.34, side * 0.67, 0.2);
    shape.bezierCurveTo(side * 0.78, 0.08, side * 0.51, -0.15, side * 0.14, -0.08);
    shape.closePath();
    const loop = new THREE.Mesh(new THREE.ShapeGeometry(shape, 12), material);
    loop.position.set(x, y, z + 0.025);
    loop.scale.setScalar(size);
    scene.add(loop);

    const tailShape = new THREE.Shape();
    tailShape.moveTo(0, 0);
    tailShape.lineTo(side * 0.11, -0.02);
    tailShape.lineTo(side * 0.18, -0.72);
    tailShape.lineTo(side * 0.08, -0.64);
    tailShape.lineTo(-side * 0.05, -0.8);
    tailShape.closePath();
    const tail = new THREE.Mesh(new THREE.ShapeGeometry(tailShape), material);
    tail.position.set(x + side * 0.06 * size, y - 0.06 * size, z + 0.03);
    tail.scale.setScalar(size);
    scene.add(tail);
  }
}

function mantelGarland() {
  for (let i = 0; i <= 62; i += 1) {
    const t = i / 62;
    const x = THREE.MathUtils.lerp(-2.8, 2.8, t);
    const y = 4.03 - Math.sin(Math.PI * t) * 0.55;
    for (const side of [-1, 1]) {
      leaf(x, y + (Math.random() - 0.5) * 0.1, -5.34 + side * 0.12, Math.sin(Math.PI * t) * side * 0.7, 0.75 + Math.random() * 0.4);
    }
    if (i % 7 === 0) berries(x, y, -5.2, 3);
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 22; i += 1) {
      const t = i / 22;
      const y = THREE.MathUtils.lerp(3.9, 1.2, t);
      leaf(side * 2.76, y, -5.35, side * 0.6, 0.8 + Math.random() * 0.35);
      leaf(side * 2.9, y + 0.05, -5.28, -side * 0.65, 0.78 + Math.random() * 0.3);
      if (i % 7 === 1) berries(side * 2.82, y, -5.15, 3);
    }
  }
  ribbonBow(0, 4.25, -5.12, mat.blueRibbon, 0.8);
}
mantelGarland();

function wreath() {
  const centerY = 5.55;
  const centerZ = -5.94;
  const radius = 0.88;
  for (let i = 0; i < 48; i += 1) {
    const angle = (i / 48) * Math.PI * 2;
    const x = Math.cos(angle) * radius;
    const y = centerY + Math.sin(angle) * radius;
    leaf(x, y, centerZ + (Math.random() - 0.5) * 0.09, angle, 0.85 + Math.random() * 0.25, i % 4);
    if (i % 4 === 0) berries(x, y, centerZ + 0.08, 3);
  }
  ribbonBow(0, centerY + 1.02, centerZ - 0.12, mat.redRibbon, 0.68);
}
wreath();

function addChristmasTree() {
  const tree = new THREE.Group();
  tree.position.set(8.55, 0, -5.15);
  scene.add(tree);

  const trunkMaterial = new THREE.MeshStandardMaterial({ color: '#503927', roughness: 1 });
  cylinder(tree, 0.12, 0.18, 1.25, trunkMaterial, [0, 0.63, 0], 12);

  const tiers = [
    [0.35, 1.28, 2.2],
    [1.05, 1.12, 2.15],
    [1.78, 0.94, 2.08],
    [2.48, 0.76, 2.0],
    [3.15, 0.58, 1.88],
    [3.8, 0.4, 1.72],
    [4.38, 0.24, 1.55],
  ];
  tiers.forEach(([base, radius, height], index) => {
    const bough = new THREE.Mesh(
      new THREE.ConeGeometry(radius, height, 14, 3),
      mat.evergreen[(index + 1) % mat.evergreen.length],
    );
    bough.position.y = base + height / 2;
    bough.castShadow = true;
    bough.receiveShadow = true;
    tree.add(bough);
  });

  const lightWire = new THREE.MeshStandardMaterial({ color: '#b18a4d', metalness: 0.55, roughness: 0.32 });
  const warmLight = new THREE.MeshBasicMaterial({ color: '#ffe5a7', toneMapped: false });
  const wirePoints = [];
  const lightPoints = [];
  const turns = 5.5;
  for (let i = 0; i <= 180; i += 1) {
    const t = i / 180;
    const angle = t * Math.PI * 2 * turns;
    const radius = 1.18 * (1 - t) + 0.08;
    const y = 0.7 + t * 5.25;
    const point = new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    wirePoints.push(point);
    if (i % 4 === 0) lightPoints.push(point);
  }
  const wire = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(wirePoints), 240, 0.014, 5, false),
    lightWire,
  );
  tree.add(wire);
  lightPoints.forEach((point) => {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), warmLight);
    bulb.position.copy(point);
    tree.add(bulb);
  });

  const ornaments = [
    new THREE.MeshStandardMaterial({ color: '#a83237', metalness: 0.18, roughness: 0.24 }),
    new THREE.MeshStandardMaterial({ color: '#d8b979', metalness: 0.65, roughness: 0.2 }),
    new THREE.MeshStandardMaterial({ color: '#e8d9bd', metalness: 0.25, roughness: 0.24 }),
  ];
  const ornamentHeights = [1.0, 1.55, 2.15, 2.75, 3.35, 3.95, 4.5, 5.0];
  ornamentHeights.forEach((y, row) => {
    const count = row < 2 ? 5 : 4;
    const radius = 1.22 * (1 - y / 6.2);
    for (let i = 0; i < count; i += 1) {
      const angle = (i / count) * Math.PI * 2 + row * 0.58;
      const ornament = new THREE.Mesh(
        new THREE.SphereGeometry(row % 3 === 0 ? 0.12 : 0.1, 12, 10),
        ornaments[(i + row) % ornaments.length],
      );
      ornament.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
      ornament.castShadow = true;
      tree.add(ornament);
      const cap = new THREE.Mesh(
        new THREE.SphereGeometry(0.035, 8, 6),
        mat.brass,
      );
      cap.position.set(ornament.position.x, y + 0.11, ornament.position.z);
      tree.add(cap);
    }
  });

  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i += 1) {
    const angle = Math.PI / 2 + (i * Math.PI) / 5;
    const radius = i % 2 === 0 ? 0.34 : 0.15;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) starShape.moveTo(x, y);
    else starShape.lineTo(x, y);
  }
  starShape.closePath();
  const star = new THREE.Mesh(
    new THREE.ExtrudeGeometry(starShape, { depth: 0.08, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 2 }),
    new THREE.MeshStandardMaterial({ color: '#e8c879', emissive: '#9a6a22', emissiveIntensity: 0.55, metalness: 0.75, roughness: 0.24 }),
  );
  star.position.set(0, 6.05, 0.03);
  tree.add(star);

  const gifts = [
    { x: -0.72, z: 0.08, size: [0.8, 0.48, 0.65], material: ornaments[0] },
    { x: 0.62, z: 0.15, size: [0.72, 0.6, 0.68], material: mat.libraryTrim },
    { x: 0.08, z: 0.72, size: [0.88, 0.42, 0.56], material: mat.blueRibbon },
  ];
  gifts.forEach(({ x, z, size, material }) => {
    box(tree, size, material, [x, size[1] / 2, z]);
    box(tree, [size[0] + 0.025, 0.055, 0.09], mat.brass, [x, size[1] + 0.01, z]);
    box(tree, [0.08, size[1] + 0.025, size[2] + 0.025], mat.brass, [x, size[1] / 2, z]);
  });

  const glow = new THREE.PointLight('#ffd18c', 1.7, 7, 2);
  glow.position.set(0, 3.2, 0.2);
  tree.add(glow);
}
addChristmasTree();

function diningTable() {
  const table = new THREE.Group();
  table.position.set(0, 0, 1.05);
  scene.add(table);
  box(table, [7, 0.19, 3.05], mat.walnut, [0, 1.55, 0]);
  box(table, [6.8, 0.065, 2.86], mat.brass, [0, 1.43, 0]);
  for (const x of [-3, 3]) {
    for (const z of [-1.18, 1.18]) box(table, [0.2, 1.32, 0.2], mat.darkWood, [x, 0.73, z]);
    box(table, [0.16, 0.16, 2.35], mat.darkWood, [x * 0.79, 0.43, 0]);
  }
  box(table, [5.6, 0.022, 0.68], mat.redRibbon, [0, 1.66, 0.1]);
  box(table, [5.55, 0.014, 0.56], mat.linen, [0, 1.68, 0.1]);
  box(table, [4.7, 0.018, 0.04], mat.brass, [0, 1.696, -0.12]);

  const china = new THREE.MeshStandardMaterial({ color: '#f3efe5', roughness: 0.2 });
  const silverware = new THREE.MeshStandardMaterial({
    color: '#c4c7c2',
    roughness: 0.2,
    metalness: 0.82,
  });
  const glassMaterial = new THREE.MeshPhysicalMaterial({
    color: '#f6fff9',
    roughness: 0.045,
    metalness: 0,
    transmission: 0.92,
    thickness: 0.16,
    ior: 1.48,
    side: THREE.DoubleSide,
  });
  const chargerGeometry = new THREE.LatheGeometry([
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.43, 0),
    new THREE.Vector2(0.48, 0.018),
    new THREE.Vector2(0.49, 0.043),
    new THREE.Vector2(0.475, 0.058),
    new THREE.Vector2(0.43, 0.052),
    new THREE.Vector2(0.37, 0.026),
    new THREE.Vector2(0, 0.026),
  ], 48);
  const dinnerPlateGeometry = new THREE.LatheGeometry([
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.32, 0),
    new THREE.Vector2(0.36, 0.01),
    new THREE.Vector2(0.405, 0.045),
    new THREE.Vector2(0.418, 0.066),
    new THREE.Vector2(0.412, 0.077),
    new THREE.Vector2(0.393, 0.075),
    new THREE.Vector2(0.37, 0.044),
    new THREE.Vector2(0.34, 0.025),
    new THREE.Vector2(0, 0.025),
  ], 48);
  const saladPlateGeometry = dinnerPlateGeometry.clone();
  saladPlateGeometry.scale(0.68, 0.68, 0.68);
  const goldRimGeometry = new THREE.TorusGeometry(0.405, 0.009, 6, 48);
  const saladRimGeometry = new THREE.TorusGeometry(0.275, 0.006, 6, 40);
  const utensilHandleGeometry = new THREE.CylinderGeometry(0.02, 0.032, 0.34, 12);
  const utensilNeckGeometry = new THREE.CylinderGeometry(0.018, 0.034, 0.12, 12);
  const forkProngGeometry = new THREE.CylinderGeometry(0.008, 0.008, 0.18, 8);
  const gobletGeometry = new THREE.LatheGeometry([
    new THREE.Vector2(0, 0.008),
    new THREE.Vector2(0.075, 0.008),
    new THREE.Vector2(0.09, 0.018),
    new THREE.Vector2(0.09, 0.032),
    new THREE.Vector2(0.058, 0.04),
    new THREE.Vector2(0.027, 0.07),
    new THREE.Vector2(0.023, 0.1),
    new THREE.Vector2(0.023, 0.255),
    new THREE.Vector2(0.045, 0.27),
    new THREE.Vector2(0.12, 0.3),
    new THREE.Vector2(0.19, 0.35),
    new THREE.Vector2(0.235, 0.43),
    new THREE.Vector2(0.25, 0.53),
    new THREE.Vector2(0.23, 0.62),
    new THREE.Vector2(0.215, 0.64),
    new THREE.Vector2(0.198, 0.63),
    new THREE.Vector2(0.208, 0.54),
    new THREE.Vector2(0.212, 0.45),
    new THREE.Vector2(0.185, 0.38),
    new THREE.Vector2(0.12, 0.34),
    new THREE.Vector2(0.045, 0.32),
    new THREE.Vector2(0.03, 0.3),
    new THREE.Vector2(0, 0.3),
  ], 32);

  function addSpoon(x, z) {
    const spoon = new THREE.Group();
    spoon.position.set(x, 0, z);
    spoon.rotation.y = z > 0 ? 0 : Math.PI;
    const bowl = new THREE.Mesh(
      new THREE.SphereGeometry(0.1, 20, 12),
      silverware,
    );
    bowl.position.set(0, 1.698, -0.16);
    bowl.scale.set(0.82, 0.26, 1.45);
    spoon.add(bowl);
    const handle = new THREE.Mesh(utensilHandleGeometry, silverware);
    handle.position.set(0, 1.69, 0.16);
    handle.rotation.x = Math.PI / 2;
    spoon.add(handle);
    table.add(spoon);
  }

  function addFork(x, z) {
    const fork = new THREE.Group();
    fork.position.set(x, 0, z);
    fork.rotation.y = z > 0 ? 0 : Math.PI;
    const handle = new THREE.Mesh(utensilHandleGeometry, silverware);
    handle.position.set(0, 1.69, 0.14);
    handle.rotation.x = Math.PI / 2;
    fork.add(handle);
    const neck = new THREE.Mesh(utensilNeckGeometry, silverware);
    neck.position.set(0, 1.69, -0.055);
    neck.rotation.x = Math.PI / 2;
    fork.add(neck);
    const crossbar = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.018, 0.022),
      silverware,
    );
    crossbar.position.set(0, 1.69, -0.11);
    fork.add(crossbar);
    for (let tine = 0; tine < 4; tine += 1) {
      const prong = new THREE.Mesh(forkProngGeometry, silverware);
      prong.position.set((tine - 1.5) * 0.038, 1.69, -0.2);
      prong.rotation.x = Math.PI / 2;
      fork.add(prong);
    }
    table.add(fork);
  }

  for (const x of [-2.35, -0.8, 0.8, 2.35]) {
    for (const z of [-1.03, 1.03]) {
      const charger = new THREE.Mesh(chargerGeometry, mat.brass);
      charger.position.set(x, 1.67, z);
      table.add(charger);

      const dinnerPlate = new THREE.Mesh(dinnerPlateGeometry, china);
      dinnerPlate.position.set(x, 1.695, z);
      table.add(dinnerPlate);
      const goldRim = new THREE.Mesh(goldRimGeometry, mat.brass);
      goldRim.position.set(x, 1.76, z);
      goldRim.rotation.x = Math.PI / 2;
      table.add(goldRim);

      const saladPlate = new THREE.Mesh(saladPlateGeometry, china);
      saladPlate.position.set(x, 1.72, z);
      table.add(saladPlate);
      const saladRim = new THREE.Mesh(saladRimGeometry, mat.brass);
      saladRim.position.set(x, 1.772, z);
      saladRim.rotation.x = Math.PI / 2;
      table.add(saladRim);

      addFork(x - 0.64, z);
      addSpoon(x + 0.64, z);

      const goblet = new THREE.Mesh(gobletGeometry, glassMaterial);
      goblet.scale.setScalar(0.65);
      goblet.position.set(x + (z > 0 ? 0.58 : -0.58), 1.665, z + (z > 0 ? -0.29 : 0.29));
      table.add(goblet);
    }
  }

  const candles = [];
  for (const x of [-1.52, 1.52]) {
    for (const z of [-0.02, 0.43]) {
      cylinder(table, 0.08, 0.1, 0.23, mat.brass, [x, 1.82, z], 14);
      cylinder(table, 0.11, 0.11, 0.025, mat.brass, [x, 1.95, z], 14);
      cylinder(table, 0.075, 0.065, 0.3, mat.candle, [x, 2.11, z], 14);
      const flame = sphere(table, 0.07, mat.fire, [x, 2.3, z], [0.6, 1.5, 0.6], 10);
      flame.userData.phase = Math.random() * Math.PI * 2;
      flame.userData.baseScale = flame.scale.clone();
      candles.push(flame);
      const glow = new THREE.PointLight('#ffb55f', 0.35, 3, 2);
      glow.position.set(x, 2.38, z);
      table.add(glow);
    }
  }

  cylinder(table, 0.46, 0.56, 0.19, mat.brass, [0, 1.77, 0.16], 24);
  cylinder(table, 0.11, 0.14, 0.38, mat.walnut, [0, 2.0, 0.16], 16);
  for (let row = 0; row < 3; row += 1) {
    const count = 9 - row * 2;
    for (let i = 0; i < count; i += 1) {
      const x = (i - (count - 1) / 2) * 0.22;
      const y = 2.22 + row * 0.25;
      const z = 0.16 + ((i + row) % 2) * 0.1;
      sphere(table, 0.13, mat.orange, [x, y, z], [1, 0.94, 1], 12);
      sphere(table, 0.025, mat.evergreen[3], [x, y + 0.12, z], [1, 0.45, 1], 8);
    }
  }
  return candles;
}
const candles = diningTable();

function chair(x, z, face) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  scene.add(group);
  const backZ = -face * 0.4;
  for (const side of [-1, 1]) {
    box(group, [0.12, 0.76, 0.12], mat.walnut, [side * 0.42, 0.45, face * 0.36]);
    box(group, [0.12, 1.05, 0.12], mat.walnut, [side * 0.42, 1.23, backZ]);
    sphere(group, 0.08, mat.brass, [side * 0.42, 1.78, backZ], [1, 1.5, 1], 8);
  }
  box(group, [0.94, 0.16, 0.88], mat.walnut, [0, 0.84, 0]);
  box(group, [0.82, 0.15, 0.75], mat.upholstery, [0, 0.98, 0]);
  box(group, [0.86, 0.86, 0.17], mat.upholstery, [0, 1.39, backZ]);
  box(group, [0.9, 0.08, 0.22], mat.walnut, [0, 1.84, backZ]);
  for (const legX of [-0.38, 0.38]) {
    for (const legZ of [-0.33, 0.33]) box(group, [0.11, 0.78, 0.11], mat.walnut, [legX, 0.42, legZ]);
  }
  box(group, [0.06, 0.65, 0.035], mat.ivory, [0, 1.35, backZ + face * 0.1]);
}
for (const x of [-2.55, -0.85, 0.85, 2.55]) {
  chair(x, 3.28, -1);
  chair(x, -1.02, 1);
}

function chandelier() {
  const group = new THREE.Group();
  group.position.set(0, 8.34, 0.3);
  scene.add(group);
  cylinder(group, 0.035, 0.035, 1.15, mat.brass, [0, 0.58, 0], 10);
  cylinder(group, 0.055, 0.055, 0.42, mat.brass, [0, 0.02, 0], 12);
  for (let i = 0; i < 12; i += 1) {
    const angle = (i / 12) * Math.PI * 2;
    const radius = i % 2 === 0 ? 1.05 : 0.62;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const drop = i % 2 === 0 ? 0.72 : 0.42;
    cylinder(group, 0.018, 0.018, drop, mat.brass, [x, -drop / 2 + 0.05, z], 8);
    cylinder(group, 0.025, 0.025, 0.14, mat.brass, [x, -drop - 0.02, z], 8);
    const globe = new THREE.MeshStandardMaterial({ color: '#fff3d8', emissive: '#ffdda2', emissiveIntensity: 0.92, roughness: 0.18 });
    sphere(group, 0.085, globe, [x, -drop - 0.18, z], [1, 1.2, 1], 16);
    const glow = new THREE.PointLight('#ffdda7', 0.32, 4, 2);
    glow.position.set(x, -drop - 0.2, z);
    group.add(glow);
  }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.025, 8, 48), mat.brass);
  ring.position.y = 0.02;
  ring.rotation.x = Math.PI / 2;
  group.add(ring);
}
chandelier();

function consoleGallery() {
  const gallery = new THREE.Group();
  gallery.position.set(7.15, 0, 2.6);
  scene.add(gallery);

  // Shallow wall mouldings give the side gallery the same tailored finish as the reference.
  for (const z of [-5.15, -2.1, 0.95]) {
    for (const side of [-1, 1]) {
      box(gallery, [0.07, 4.35, 0.07], mat.ivory, [2.62, 4.45, z + side * 1.36]);
    }
    for (const y of [2.28, 6.62]) {
      box(gallery, [0.07, 0.07, 2.78], mat.ivory, [2.62, y, z]);
    }
  }

  box(gallery, [0.22, 0.18, 5.7], mat.walnut, [1.85, 1.18, -2.1]);
  box(gallery, [0.26, 0.12, 5.45], mat.brass, [1.82, 1.31, -2.1]);
  for (const z of [-4.55, 0.35]) {
    for (const x of [1.72, 2.08]) box(gallery, [0.12, 1.05, 0.12], mat.darkWood, [x, 0.58, z]);
  }
  box(gallery, [0.13, 0.13, 5.05], mat.darkWood, [1.9, 0.38, -2.1]);

  const ottomanMaterial = new THREE.MeshStandardMaterial({ color: '#f3f0e9', roughness: 0.96 });
  const throwMaterial = new THREE.MeshStandardMaterial({ color: '#7798b5', roughness: 0.94 });
  for (const z of [-3.25, -0.9]) {
    box(gallery, [1.18, 0.56, 1.2], ottomanMaterial, [0.12, 0.35, z]);
    box(gallery, [1.22, 0.1, 1.24], mat.linen, [0.12, 0.68, z]);
    box(gallery, [1.2, 0.06, 0.035], mat.ivory, [0.12, 0.7, z - 0.6], [0, 0, 0]);
    for (const foldZ of [-0.38, 0, 0.38]) {
      box(gallery, [0.025, 0.34, 0.018], mat.ivory, [0.7, 0.36, z + foldZ]);
    }
    for (const x of [-0.35, 0.59]) {
      for (const ottomanZ of [z - 0.43, z + 0.43]) {
        cylinder(gallery, 0.045, 0.06, 0.2, mat.libraryWood, [x, 0.12, ottomanZ], 10);
      }
    }
  }

  // A casually draped blue throw picks up the bow in the wall wreath.
  box(gallery, [0.65, 0.035, 0.5], throwMaterial, [0.45, 0.76, -0.9]);
  box(gallery, [0.09, 0.44, 0.5], throwMaterial, [0.78, 0.53, -0.9]);
  for (let i = 0; i < 13; i += 1) {
    const z = -1.12 + i * 0.037;
    box(gallery, [0.025, 0.12, 0.012], throwMaterial, [0.83, 0.29, z]);
  }

  // Matching brass lamps with tapered linen shades.
  for (const z of [-4.25, 0.05]) {
    cylinder(gallery, 0.12, 0.18, 0.12, mat.brass, [1.72, 1.43, z], 18);
    cylinder(gallery, 0.045, 0.055, 0.86, mat.brass, [1.72, 1.88, z], 12);
    cylinder(gallery, 0.19, 0.29, 0.58, mat.ivory, [1.72, 2.62, z], 24);
    cylinder(gallery, 0.19, 0.2, 0.035, mat.libraryTrim, [1.72, 2.32, z], 24);
    sphere(gallery, 0.055, mat.brass, [1.72, 2.95, z], [1, 1, 1], 10);
  }

  // A stoneware vase with airy white branches softens the console's left end.
  cylinder(gallery, 0.25, 0.34, 0.42, mat.limestone, [1.68, 1.58, -3.42], 24);
  cylinder(gallery, 0.13, 0.18, 0.12, mat.ivory, [1.68, 1.84, -3.42], 20);
  for (let i = 0; i < 7; i += 1) {
    const angle = (i / 7) * Math.PI * 2;
    const x = 1.68 + Math.cos(angle) * 0.16;
    const z = -3.42 + Math.sin(angle) * 0.16;
    cylinder(gallery, 0.012, 0.018, 0.68 + (i % 3) * 0.08, mat.evergreen[2], [x, 2.18, z], 8);
    sphere(gallery, 0.11, mat.ivory, [x + Math.cos(angle) * 0.12, 2.53 + (i % 3) * 0.04, z + Math.sin(angle) * 0.12], [0.55, 1.2, 0.55], 12);
    sphere(gallery, 0.045, mat.brass, [x, 2.62 + (i % 3) * 0.04, z], [1, 1, 1], 8);
  }

  const landscapeCanvas = document.createElement('canvas');
  landscapeCanvas.width = 480;
  landscapeCanvas.height = 640;
  const artContext = landscapeCanvas.getContext('2d');
  const landscape = artContext.createLinearGradient(0, 0, 0, landscapeCanvas.height);
  landscape.addColorStop(0, '#d6d3c5');
  landscape.addColorStop(0.52, '#aeb7a7');
  landscape.addColorStop(1, '#75816f');
  artContext.fillStyle = landscape;
  artContext.fillRect(0, 0, landscapeCanvas.width, landscapeCanvas.height);
  artContext.fillStyle = 'rgba(239, 230, 205, 0.65)';
  artContext.fillRect(0, 390, landscapeCanvas.width, 250);
  artContext.fillStyle = 'rgba(84, 99, 82, 0.38)';
  artContext.beginPath();
  artContext.moveTo(0, 470);
  artContext.lineTo(140, 370);
  artContext.lineTo(290, 455);
  artContext.lineTo(410, 350);
  artContext.lineTo(480, 405);
  artContext.lineTo(480, 640);
  artContext.lineTo(0, 640);
  artContext.closePath();
  artContext.fill();
  const landscapeMaterial = new THREE.MeshStandardMaterial({
    map: new THREE.CanvasTexture(landscapeCanvas),
    roughness: 0.74,
  });
  landscapeMaterial.map.colorSpace = THREE.SRGBColorSpace;

  const wallArt = new THREE.Group();
  wallArt.position.x = 0.99;
  gallery.add(wallArt);

  // A dark antique frame and a blue-ribbon evergreen wreath anchor the vignette.
  box(wallArt, [0.16, 3.35, 3.35], mat.darkWood, [1.58, 4.72, -2.1]);
  box(wallArt, [0.07, 3.08, 3.08], mat.libraryTrim, [1.48, 4.72, -2.1]);
  box(wallArt, [0.035, 2.72, 2.72], mat.brass, [1.43, 4.72, -2.1]);
  box(wallArt, [0.025, 2.58, 2.58], landscapeMaterial, [1.405, 4.72, -2.1], [0, 0, 0], false);
  const wreath = new THREE.Group();
  wreath.position.set(1.37, 4.85, -2.1);
  wallArt.add(wreath);
  for (let i = 0; i < 36; i += 1) {
    const angle = (i / 36) * Math.PI * 2;
    const y = Math.cos(angle) * 0.67;
    const z = Math.sin(angle) * 0.67;
    sphere(wreath, 0.12, mat.evergreen[i % mat.evergreen.length], [0, y, z], [0.5, 1.2, 0.72], 10);
    if (i % 5 === 0) {
      sphere(wreath, 0.065, mat.orange, [-0.05, y * 1.06, z * 1.06], [1, 1, 1], 10);
    }
  }
  for (const side of [-1, 1]) {
    const loopShape = new THREE.Shape();
    loopShape.moveTo(0, 0);
    loopShape.bezierCurveTo(side * 0.2, 0.24, side * 0.49, 0.38, side * 0.62, 0.2);
    loopShape.bezierCurveTo(side * 0.72, 0.04, side * 0.41, -0.14, side * 0.06, -0.08);
    loopShape.bezierCurveTo(side * 0.25, 0.03, side * 0.29, 0.12, 0, 0);
    loopShape.closePath();
    const loop = new THREE.Mesh(new THREE.ShapeGeometry(loopShape, 16), mat.blueRibbon);
    loop.position.set(-0.09, 0.91, side * 0.13);
    loop.rotation.y = -Math.PI / 2;
    wreath.add(loop);

    const tailShape = new THREE.Shape();
    tailShape.moveTo(0, 0);
    tailShape.bezierCurveTo(side * 0.12, -0.2, side * 0.13, -0.42, side * 0.2, -0.67);
    tailShape.lineTo(side * 0.05, -0.59);
    tailShape.lineTo(-side * 0.09, -0.73);
    tailShape.bezierCurveTo(-side * 0.04, -0.43, -side * 0.12, -0.16, 0, 0);
    tailShape.closePath();
    const tail = new THREE.Mesh(new THREE.ShapeGeometry(tailShape, 12), mat.blueRibbon);
    tail.position.set(-0.09, 0.85, side * 0.055);
    tail.rotation.y = -Math.PI / 2;
    wreath.add(tail);
  }
  sphere(wreath, 0.115, mat.blueRibbon, [-0.13, 0.9, 0], [0.6, 0.85, 0.85], 12);

  // Books, a keepsake box, a small portrait and glass vessels finish the tabletop.
  box(gallery, [0.42, 0.07, 0.9], mat.ivory, [1.55, 1.43, -2.62]);
  box(gallery, [0.38, 0.07, 0.82], mat.blueRibbon, [1.55, 1.51, -2.62]);
  box(gallery, [0.34, 0.07, 0.78], mat.libraryTrim, [1.55, 1.59, -2.62]);
  box(gallery, [0.52, 0.42, 0.78], mat.walnut, [1.61, 1.62, -1.55]);
  box(gallery, [0.53, 0.04, 0.8], mat.darkWood, [1.61, 1.85, -1.55]);
  box(gallery, [0.08, 0.72, 0.56], mat.libraryTrim, [1.53, 1.78, -0.55]);
  box(gallery, [0.035, 0.55, 0.4], landscapeMaterial, [1.475, 1.78, -0.55], [0, 0, 0], false);
  cylinder(gallery, 0.12, 0.18, 0.08, mat.brass, [1.58, 1.42, -0.02], 18);
  cylinder(gallery, 0.07, 0.12, 0.36, mat.mirrorGlass, [1.58, 1.64, -0.02], 16);
  sphere(gallery, 0.08, mat.ivory, [1.58, 1.91, -0.02], [0.8, 1.4, 0.8], 12);
  cylinder(gallery, 0.13, 0.2, 0.06, mat.brass, [1.58, 1.41, 0.52], 18);
  cylinder(gallery, 0.08, 0.13, 0.34, mat.mirrorGlass, [1.58, 1.61, 0.52], 16);
  sphere(gallery, 0.1, mat.ivory, [1.58, 1.84, 0.52], [0.8, 1.3, 0.8], 12);
}
consoleGallery();

function builtInLibrary() {
  const library = new THREE.Group();
  scene.add(library);

  const wallX = -9.58;
  const centerZ = -1.2;
  const width = 5.7;
  const height = 6.97;
  const frontX = wallX + 0.42;
  const builtInCenterY = height / 2;
  const glass = new THREE.MeshPhysicalMaterial({
    color: '#cbd2c8',
    roughness: 0.18,
    transparent: true,
    opacity: 0.34,
    side: THREE.DoubleSide,
  });

  // Warm oak backing and substantial trim make this read as built-in cabinetry.
  box(library, [0.3, height, width], mat.libraryWood, [wallX, builtInCenterY, centerZ]);
  box(library, [0.42, 0.2, width + 0.34], mat.libraryTrim, [wallX + 0.02, 6.98, centerZ]);
  box(library, [0.42, 0.42, width + 0.22], mat.libraryTrim, [wallX + 0.02, 0.21, centerZ]);
  for (const z of [centerZ - width / 2, centerZ + width / 2]) {
    box(library, [0.46, height, 0.2], mat.libraryTrim, [wallX + 0.02, builtInCenterY, z]);
  }

  // Lower cupboards and drawers echo the solid base in the reference image.
  const lowerHeight = 1.78;
  box(library, [0.12, lowerHeight, width - 0.3], mat.libraryTrim, [frontX, 1.28, centerZ]);
  for (const z of [centerZ - 1.35, centerZ, centerZ + 1.35]) {
    box(library, [0.08, 1.45, 1.18], mat.libraryWood, [frontX + 0.08, 1.28, z]);
    box(library, [0.06, 0.04, 1.06], mat.libraryTrim, [frontX + 0.14, 1.99, z]);
    sphere(library, 0.055, mat.brass, [frontX + 0.2, 1.28, z], [1, 0.8, 1], 10);
  }
  for (const y of [0.66, 1.9]) {
    box(library, [0.08, 0.06, width - 0.25], mat.libraryTrim, [frontX + 0.18, y, centerZ]);
  }

  // Four glazed doors give the upper shelves the pale, paneled look.
  const doorWidth = 1.27;
  const doorHeight = 3.86;
  for (let door = 0; door < 4; door += 1) {
    const z = centerZ - 1.91 + door * 1.27;
    box(library, [0.08, doorHeight, doorWidth - 0.08], glass, [frontX + 0.03, 4.35, z], [0, 0, 0], false);
    for (const edge of [-1, 1]) {
      box(library, [0.1, doorHeight + 0.08, 0.08], mat.libraryTrim, [frontX + 0.1, 4.35, z + edge * (doorWidth / 2 - 0.04)]);
    }
    for (const y of [2.4, 6.3]) {
      box(library, [0.1, 0.08, doorWidth], mat.libraryTrim, [frontX + 0.1, y, z]);
    }
    box(library, [0.12, 0.08, doorWidth - 0.08], mat.libraryTrim, [frontX + 0.11, 4.35, z]);
    sphere(library, 0.045, mat.brass, [frontX + 0.19, 4.35, z + 0.42], [1, 1, 0.7], 10);
  }
  for (const y of [2.28, 6.42]) {
    box(library, [0.2, 0.1, width - 0.18], mat.libraryTrim, [frontX + 0.02, y, centerZ]);
  }

  for (let row = 0; row < 3; row += 1) {
    const y = 2.55 + row * 1.28;
    box(library, [0.32, 0.1, width - 0.32], mat.libraryTrim, [wallX + 0.2, y, centerZ]);
    const shelfLight = new THREE.PointLight('#ffe5bd', 0.85, 6, 2);
    shelfLight.position.set(wallX + 0.8, y + 0.58, centerZ);
    library.add(shelfLight);
    const shelfStrip = new THREE.Mesh(
      new THREE.BoxGeometry(0.025, 0.025, width - 0.55),
      new THREE.MeshBasicMaterial({ color: '#ffe5bd', toneMapped: false }),
    );
    shelfStrip.position.set(wallX + 0.38, y + 1.2, centerZ);
    library.add(shelfStrip);
    for (let book = 0; book < 12; book += 1) {
      const bookHeight = 0.52 + ((book + row) % 3) * 0.1;
      const bookWidth = 0.12 + ((book * 2 + row) % 3) * 0.035;
      const bookZ = centerZ - width / 2 + 0.27 + book * 0.42;
      box(library, [0.18, bookHeight, bookWidth], [mat.walnut, mat.libraryTrim, mat.blueRibbon, mat.darkWood][(book + row) % 4], [wallX + 0.4, y + 0.08 + bookHeight / 2, bookZ]);
    }
  }

  // A framed mirror sits beside the cabinet, as in the reference.
  const artworkZ = centerZ + width / 2 + 1.55;
  const artCanvas = document.createElement('canvas');
  artCanvas.width = 480;
  artCanvas.height = 640;
  const artContext = artCanvas.getContext('2d');
  const sky = artContext.createLinearGradient(0, 0, 0, artCanvas.height);
  sky.addColorStop(0, '#9eafb0');
  sky.addColorStop(0.58, '#d8d2bb');
  sky.addColorStop(1, '#eee3c9');
  artContext.fillStyle = sky;
  artContext.fillRect(0, 0, artCanvas.width, artCanvas.height);
  artContext.fillStyle = '#f2d89a';
  artContext.beginPath();
  artContext.arc(345, 145, 52, 0, Math.PI * 2);
  artContext.fill();
  artContext.fillStyle = '#65766d';
  artContext.beginPath();
  artContext.moveTo(0, 430);
  artContext.lineTo(145, 245);
  artContext.lineTo(250, 430);
  artContext.lineTo(340, 285);
  artContext.lineTo(480, 450);
  artContext.lineTo(480, 640);
  artContext.lineTo(0, 640);
  artContext.closePath();
  artContext.fill();
  artContext.fillStyle = '#b7c1af';
  artContext.beginPath();
  artContext.moveTo(0, 470);
  artContext.lineTo(180, 335);
  artContext.lineTo(300, 490);
  artContext.lineTo(395, 390);
  artContext.lineTo(480, 505);
  artContext.lineTo(480, 640);
  artContext.lineTo(0, 640);
  artContext.closePath();
  artContext.fill();
  artContext.fillStyle = '#32483d';
  for (const tree of [[75, 490, 34], [135, 515, 28], [390, 485, 38], [435, 525, 26]]) {
    const [x, y, size] = tree;
    artContext.fillRect(x - 3, y, 6, 48);
    artContext.beginPath();
    artContext.moveTo(x, y - size * 2.2);
    artContext.lineTo(x - size, y + 8);
    artContext.lineTo(x + size, y + 8);
    artContext.closePath();
    artContext.fill();
    artContext.beginPath();
    artContext.moveTo(x, y - size * 1.35);
    artContext.lineTo(x - size * 0.78, y + size * 0.42);
    artContext.lineTo(x + size * 0.78, y + size * 0.42);
    artContext.closePath();
    artContext.fill();
  }
  const artwork = new THREE.MeshStandardMaterial({
    map: new THREE.CanvasTexture(artCanvas),
    roughness: 0.58,
  });
  artwork.map.colorSpace = THREE.SRGBColorSpace;
  const artX = wallX - 0.14;
  box(library, [0.2, 3.2, 1.72], mat.libraryTrim, [artX, 4.3, artworkZ]);
  box(library, [0.06, 2.82, 1.34], artwork, [artX + 0.12, 4.3, artworkZ], [0, 0, 0], false);
  box(library, [0.035, 2.62, 0.025], mat.brass, [artX + 0.16, 4.3, artworkZ - 0.58], [0, 0, 0], false);
  box(library, [0.035, 2.62, 0.025], mat.brass, [artX + 0.16, 4.3, artworkZ + 0.58], [0, 0, 0], false);
  box(library, [0.035, 0.025, 1.18], mat.brass, [artX + 0.16, 5.59, artworkZ], [0, 0, 0], false);
  box(library, [0.035, 0.025, 1.18], mat.brass, [artX + 0.16, 3.01, artworkZ], [0, 0, 0], false);
  box(library, [0.24, 0.13, 1.9], mat.libraryTrim, [artX, 5.94, artworkZ]);
  box(library, [0.24, 0.13, 1.9], mat.libraryTrim, [artX, 2.66, artworkZ]);

  // A wall-mounted brass track carries the ladder across the bookcase.
  const trackX = wallX + 0.68;
  const trackY = 6.82;
  const track = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.035, width + 0.42, 12),
    mat.brass,
  );
  track.rotation.x = Math.PI / 2;
  track.position.set(trackX, trackY, centerZ);
  library.add(track);
  for (const z of [centerZ - 2.45, centerZ, centerZ + 2.45]) {
    box(library, [0.08, 0.32, 0.14], mat.libraryTrim, [wallX + 0.25, trackY, z]);
    box(library, [0.42, 0.07, 0.07], mat.libraryTrim, [wallX + 0.48, trackY, z]);
  }

  // Leaning timber rails and brass rungs form a movable library ladder.
  const ladderZ = centerZ - 0.15;
  const ladderAngle = 0.17;
  const ladderHeight = 6.45;
  const ladderCenterY = ladderHeight / 2 + 0.14;
  const ladderX = trackX + Math.sin(ladderAngle) * (trackY - ladderCenterY);
  const ladder = new THREE.Group();
  library.add(ladder);
  for (const z of [ladderZ - 0.74, ladderZ + 0.74]) {
    box(ladder, [0.16, ladderHeight, 0.16], mat.libraryTrim, [ladderX, ladderCenterY, z], [0, 0, ladderAngle]);
  }
  for (let rung = 0; rung < 9; rung += 1) {
    const y = 0.55 + rung * 0.68;
    const x = ladderX - Math.sin(ladderAngle) * (y - ladderCenterY);
    box(ladder, [0.1, 0.1, 1.5], mat.libraryWood, [x, y, ladderZ], [0, 0, ladderAngle]);
    for (const side of [-1, 1]) {
      cylinder(ladder, 0.045, 0.045, 0.08, mat.brass, [x + 0.09, y, ladderZ + side * 0.74], 10);
    }
  }
  for (const z of [ladderZ - 0.74, ladderZ + 0.74]) {
    box(ladder, [0.1, 0.4, 0.1], mat.libraryTrim, [trackX, trackY - 0.13, z]);
    const roller = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.13, 0.12, 16),
      mat.brass,
    );
    roller.rotation.z = Math.PI / 2;
    roller.position.set(trackX, trackY + 0.13, z);
    ladder.add(roller);
  }
  for (let i = 0; i <= 60; i += 1) {
    const t = i / 60;
    const z = centerZ - width / 2 - 0.12 + t * (width + 0.24);
    const y = 7.02 - Math.sin(Math.PI * t) * 0.42;
    for (const side of [-1, 1]) {
      leaf(wallX + 0.44 + side * 0.1, y + (Math.random() - 0.5) * 0.08, z, Math.sin(Math.PI * t) * side * 0.7, 0.75 + Math.random() * 0.22, i % 4);
    }
    if (i % 7 === 0) berries(wallX + 0.3, y - 0.02, z, 3);
  }
}
builtInLibrary();

const views = [
  { position: new THREE.Vector3(0, 6.25, 15.8), target: new THREE.Vector3(0, 3.15, -0.7), label: 'The dining room' },
  { position: new THREE.Vector3(1.2, 5.3, 5.8), target: new THREE.Vector3(0, 3.4, -5.2), label: 'Evergreen by the firelight' },
  { position: new THREE.Vector3(-8.8, 6.2, 12.5), target: new THREE.Vector3(0, 3, -0.5), label: 'A table set for the season' },
  { position: new THREE.Vector3(8.8, 5.1, 9.4), target: new THREE.Vector3(8.9, 3.1, -0.5), label: 'The console gallery' },
  { position: new THREE.Vector3(-2.8, 5.1, 6.8), target: new THREE.Vector3(-8.9, 3.45, -0.7), label: 'The library ladder' },
];
let viewIndex = 0;
let desiredPosition = views[0].position.clone();
let desiredTarget = views[0].target.clone();
const caption = document.querySelector('#view-name');
const counter = document.querySelector('#view-count');
const viewButton = document.querySelector('#change-view');

function changeView() {
  viewIndex = (viewIndex + 1) % views.length;
  desiredPosition = views[viewIndex].position.clone();
  desiredTarget = views[viewIndex].target.clone();
  caption.textContent = views[viewIndex].label;
  counter.textContent = String(viewIndex + 1).padStart(2, '0');
}
viewButton.addEventListener('click', changeView);

camera.position.copy(desiredPosition);
camera.lookAt(desiredTarget);
let pointerDown = false;
let previousPointer = { x: 0, y: 0 };
let yaw = 0;
let pitch = 0;
const lookTarget = views[0].target.clone();
canvas.addEventListener('pointerdown', (event) => {
  pointerDown = true;
  previousPointer = { x: event.clientX, y: event.clientY };
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener('pointerup', () => { pointerDown = false; });
canvas.addEventListener('pointercancel', () => { pointerDown = false; });
canvas.addEventListener('pointermove', (event) => {
  if (!pointerDown) return;
  yaw -= (event.clientX - previousPointer.x) * 0.004;
  pitch = THREE.MathUtils.clamp(pitch + (event.clientY - previousPointer.y) * 0.003, -0.25, 0.28);
  previousPointer = { x: event.clientX, y: event.clientY };
});

function resize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.fov = window.innerWidth < 650 ? 49 : 42;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
}
window.addEventListener('resize', resize);

let elapsed = 0;
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  elapsed += dt;
  fireLight.intensity = 9.5 + Math.sin(elapsed * 8) * 0.7 + Math.sin(elapsed * 13.2) * 0.45;
  flames.forEach((flame, index) => {
    const pulse = 1 + Math.sin(elapsed * (7 + index * 0.11) + flame.userData.phase) * 0.08;
    flame.scale.x = flame.userData.baseScale.x * (2 - pulse);
    flame.scale.y = flame.userData.baseScale.y * pulse;
  });
  candles.forEach((flame) => {
    const pulse = 1 + Math.sin(elapsed * 8 + flame.userData.phase) * 0.1;
    flame.scale.y = flame.userData.baseScale.y * pulse;
  });
  const base = views[viewIndex];
  const offset = desiredPosition.clone().sub(desiredTarget);
  const spherical = new THREE.Spherical().setFromVector3(offset);
  spherical.theta += yaw;
  spherical.phi = THREE.MathUtils.clamp(spherical.phi - pitch, 0.42, Math.PI - 0.42);
  const destination = new THREE.Vector3().setFromSpherical(spherical).add(desiredTarget);
  camera.position.lerp(destination, 1 - Math.exp(-dt * 2.5));
  lookTarget.lerp(base.target, 1 - Math.exp(-dt * 2.5));
  camera.lookAt(lookTarget);
  renderer.render(scene, camera);
}

renderer.render(scene, camera);
loading.classList.add('hidden');
loading.setAttribute('aria-hidden', 'true');
animate();
