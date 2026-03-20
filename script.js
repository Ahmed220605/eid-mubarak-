// ================= SCENE =================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000814);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 6;

// ================= RENDERER =================
const canvas = document.querySelector("#draw");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);

// ================= LIGHT =================
scene.add(new THREE.AmbientLight(0xffffff, 0.4));

const greenLight = new THREE.PointLight(0x00ff88, 2, 10);
greenLight.position.set(0, 2, 3);
scene.add(greenLight);

// ================= TEXTURES =================
const loader = new THREE.TextureLoader();
const textures = [
  'eid card.jpg',
  'eid card.jpg',
  'eid card.jpg',
  'eid card.jpg',
  'eid card.jpg',
  'eid card.jpg'
];

// ================= CUBE =================
const geometry = new THREE.BoxGeometry(1, 1, 1);
const materials = textures.map(t => new THREE.MeshBasicMaterial({ map: loader.load(t) }));
const cube = new THREE.Mesh(geometry, materials);
scene.add(cube);

// ================= FACES =================
const faces = [];
const planeGeom = new THREE.PlaneGeometry(1, 1);

for (let i = 0; i < 6; i++) {
  const plane = new THREE.Mesh(
    planeGeom,
    new THREE.MeshBasicMaterial({ map: loader.load(textures[i]), side: THREE.DoubleSide })
  );
  plane.visible = false;
  faces.push(plane);
  scene.add(plane);
}

// position faces
faces[0].position.set(0.5, 0, 0);
faces[1].position.set(-0.5, 0, 0);
faces[2].position.set(0, 0.5, 0);
faces[3].position.set(0, -0.5, 0);
faces[4].position.set(0, 0, 0.5);
faces[5].position.set(0, 0, -0.5);

faces[0].rotation.y = -Math.PI/2;
faces[1].rotation.y = Math.PI/2;
faces[2].rotation.x = Math.PI/2;
faces[3].rotation.x = -Math.PI/2;

// ================= TEXT =================
let textMesh;
const fontLoader = new THREE.FontLoader();

fontLoader.load('https://threejs.org/examples/fonts/helvetiker_bold.typeface.json', font => {

  const geo = new THREE.TextGeometry("EID MUBARAK", {
    font,
    size: 0.8,
    height: 0.2
  });

  geo.computeBoundingBox();
  const offset = -0.5 * (geo.boundingBox.max.x - geo.boundingBox.min.x);

  const mat = new THREE.MeshStandardMaterial({
  color: 0xffd700,          // Classic Gold Hex
  emissive: 0xaa8800,       // Warm orange-gold glow
  emissiveIntensity: 0.5,   // Keep it subtle so it doesn't wash out
  metalness: 1.0,           // Maximum metal effect for gold
  roughness: 0.1,           // Very smooth for high gloss
});
  textMesh = new THREE.Mesh(geo, mat);
  textMesh.position.set(offset, 0, 0);
  textMesh.scale.set(0.1, 0.1, 0.1);
  textMesh.visible = false;

  scene.add(textMesh);
});

// ================= PARTICLES =================
const particleCount = 300;
const particleGeom = new THREE.BufferGeometry();
const pos = [];
const colors = [];

const color = new THREE.Color();

for (let i = 0; i < particleCount; i++) {
  pos.push(0, 0, 0);

  color.set(Math.random() > 0.5 ? 0x00ff88 : 0xffffff);
  colors.push(color.r, color.g, color.b);
}

particleGeom.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
particleGeom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

const particleMat = new THREE.PointsMaterial({
  size: 0.08,
  vertexColors: true,
  transparent: true,
  blending: THREE.AdditiveBlending
});

const particles = new THREE.Points(particleGeom, particleMat);
particles.visible = false;
scene.add(particles);

let velocities = [];

// ================= MOON =================
const moonGeom = new THREE.SphereGeometry(1, 32, 32);
const moonMat = new THREE.MeshBasicMaterial({ color: 0xffffcc });
const moon = new THREE.Mesh(moonGeom, moonMat);
moon.position.set(3, 2, -2);
scene.add(moon);

// ================= STARS =================
const starsGeom = new THREE.BufferGeometry();
const starPos = [];

for (let i = 0; i < 500; i++) {
  starPos.push(
    (Math.random() - 0.5) * 20,
    (Math.random() - 0.5) * 20,
    -Math.random() * 10
  );
}

starsGeom.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));

const stars = new THREE.Points(
  starsGeom,
  new THREE.PointsMaterial({ color: 0xffffff, size: 0.05 })
);

scene.add(stars);

// ================= CONTROL =================
let clicked = false;
let progress = 0;

window.addEventListener("click", () => {
  if (!clicked) {
    clicked = true;

    cube.visible = false;
    faces.forEach(f => f.visible = true);

    for (let i = 0; i < particleCount; i++) {
      velocities.push(new THREE.Vector3(
        (Math.random() - 0.5) * 0.3,
        (Math.random() - 0.5) * 0.3,
        (Math.random() - 0.5) * 0.3
      ));
    }

    particles.visible = true;
  }
});

// ================= ANIMATION =================
function animate() {
  requestAnimationFrame(animate);

  if (!clicked) {
    cube.rotation.x += 0.01;
    cube.rotation.y += 0.01;
  } else if (progress < 1) {
    progress += 0.02;

    faces[0].position.x += 0.1;
    faces[1].position.x -= 0.1;
    faces[2].position.y += 0.1;
    faces[3].position.y -= 0.1;
    faces[4].position.z += 0.1;
    faces[5].position.z -= 0.1;

    faces.forEach(f => {
      f.rotation.x += 0.05;
      f.rotation.y += 0.05;
    });

    if (progress >= 1) {
      faces.forEach(f => f.visible = false);
      if (textMesh) textMesh.visible = true;
    }
  }

  // text animation
  if (textMesh && textMesh.visible) {
    if (textMesh.scale.x < 1) {
      textMesh.scale.x += 0.05;
      textMesh.scale.y += 0.05;
      textMesh.scale.z += 0.05;
    }
    textMesh.position.y = Math.sin(Date.now() * 0.002) * 0.2;
  }

  // particles
  if (particles.visible) {
    const arr = particles.geometry.attributes.position.array;

    for (let i = 0; i < particleCount; i++) {
      arr[i * 3] += velocities[i].x;
      arr[i * 3 + 1] += velocities[i].y;
      arr[i * 3 + 2] += velocities[i].z;
      velocities[i].multiplyScalar(0.97);
    }

    particles.geometry.attributes.position.needsUpdate = true;
  }

  renderer.render(scene, camera);
}

animate();