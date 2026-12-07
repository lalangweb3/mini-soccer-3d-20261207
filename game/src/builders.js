import * as THREE from 'three';

export const KITS = {
  home: { shirt: 0x2f7df6, shorts: 0x0d2a55, socks: 0x2f7df6, gkShirt: 0xffc531, gkShorts: 0x16202e },
  away: { shirt: 0xe8433f, shorts: 0x3a0b0e, socks: 0xe8433f, gkShirt: 0x25d0a0, gkShorts: 0x0f2a24 },
};

const SKINS = [0xd8a37c, 0xc98d63, 0xa96b45, 0x8a5637, 0xe8bb96, 0x7a4a2f];
const HAIRS = [0x1d1510, 0x2c1d12, 0x3d2a1a, 0x0f0c0a, 0x5a3a22];

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function texture(c) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function pitchTexture() {
  const W = 1024;
  const H = 717;
  const c = makeCanvas(W, H);
  const g = c.getContext('2d');

  g.fillStyle = '#2b7a3f';
  g.fillRect(0, 0, W, H);
  const stripes = 12;
  for (let i = 0; i < stripes; i++) {
    g.fillStyle = i % 2 ? '#2f8747' : '#28723a';
    g.fillRect((i * W) / stripes, 0, W / stripes + 1, H);
  }
  for (let i = 0; i < 2600; i++) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    g.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.05)';
    g.fillRect(x, y, 2, 3);
  }

  const px = (x) => ((x + 20) / 40) * W;
  const pz = (z) => ((z + 14) / 28) * H;
  const u = (v) => (v / 40) * W;

  g.strokeStyle = 'rgba(250,255,250,0.86)';
  g.lineWidth = 4;
  g.strokeRect(px(-16), pz(-10), u(32), u(20));

  g.beginPath();
  g.moveTo(px(0), pz(-10));
  g.lineTo(px(0), pz(10));
  g.stroke();

  g.beginPath();
  g.arc(px(0), pz(0), u(3), 0, Math.PI * 2);
  g.stroke();
  g.beginPath();
  g.arc(px(0), pz(0), 4, 0, Math.PI * 2);
  g.fillStyle = 'rgba(250,255,250,0.86)';
  g.fill();

  for (const side of [-1, 1]) {
    const lineX = side * 16;
    const boxDepth = side * 4;
    const goalAreaDepth = side * 1.8;
    g.strokeRect(
      Math.min(px(lineX), px(lineX - boxDepth)),
      pz(-5.5),
      u(4),
      u(11),
    );
    g.strokeRect(
      Math.min(px(lineX), px(lineX - goalAreaDepth)),
      pz(-3.2),
      u(1.8),
      u(6.4),
    );
    g.beginPath();
    g.arc(px(lineX - side * 2.6), pz(0), 4, 0, Math.PI * 2);
    g.fill();
    for (const corner of [-1, 1]) {
      g.beginPath();
      g.arc(px(lineX), pz(corner * 10), u(1), 0, Math.PI * 2);
      g.stroke();
    }
  }

  const t = texture(c);
  t.anisotropy = 8;
  return t;
}

function crowdTexture() {
  const W = 512;
  const H = 128;
  const c = makeCanvas(W, H);
  const g = c.getContext('2d');
  // Night stands are dark — the crowd rows and dots must be bright
  // enough to read at a glance (Stage 5: crowd visible in the dark).
  g.fillStyle = '#101c2b';
  g.fillRect(0, 0, W, H);
  for (let row = 0; row < 11; row++) {
    g.fillStyle = row % 2 ? '#131f30' : '#182a3d';
    g.fillRect(0, row * 12, W, 11);
  }
  // Aisles.
  for (let aisle = 0; aisle < 8; aisle++) {
    g.fillStyle = 'rgba(0,0,0,0.55)';
    g.fillRect(aisle * 64 + 30, 0, 5, H);
  }
  // No dots here anymore: the crowd is real 3D seated figures
  // (CrowdSpectators, below). This texture is only the dark row
  // shading / aisles behind them — dots would read as fake spectators.
  g.globalAlpha = 1;
  const t = texture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(6, 1);
  return t;
}

function skyTexture() {
  const c = makeCanvas(32, 512);
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#03060f');
  grad.addColorStop(0.45, '#0a1830');
  grad.addColorStop(0.72, '#1d3c5c');
  grad.addColorStop(0.86, '#3d6584');
  grad.addColorStop(1, '#101d2b');
  g.fillStyle = grad;
  g.fillRect(0, 0, 32, 512);
  for (let i = 0; i < 60; i++) {
    g.fillStyle = `rgba(255,255,255,${0.2 + Math.random() * 0.6})`;
    g.fillRect(Math.random() * 32, Math.random() * 180, 1, 1);
  }
  const t = texture(c);
  t.wrapS = THREE.RepeatWrapping;
  return t;
}

function adTexture(text, bg, accent) {
  const W = 512;
  const H = 96;
  const c = makeCanvas(W, H);
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, W, 0);
  grad.addColorStop(0, bg);
  grad.addColorStop(1, '#0a1220');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);
  g.fillStyle = accent;
  g.fillRect(0, H - 9, W, 9);
  g.fillStyle = 'rgba(255,255,255,0.12)';
  g.fillRect(0, 0, 12, H);
  g.fillStyle = '#f7fbff';
  g.font = '900 40px system-ui, Segoe UI, Roboto, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, W / 2, H / 2 - 2);
  return texture(c);
}

function numberTexture(num) {
  const c = makeCanvas(128, 128);
  const g = c.getContext('2d');
  g.clearRect(0, 0, 128, 128);
  g.font = '900 84px system-ui, Segoe UI, Roboto, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineWidth = 10;
  g.strokeStyle = 'rgba(0,0,0,0.85)';
  g.strokeText(num, 64, 70);
  g.fillStyle = '#ffffff';
  g.fillText(num, 64, 70);
  return texture(c);
}

function ballTexture() {
  const W = 512;
  const H = 256;
  const c = makeCanvas(W, H);
  const g = c.getContext('2d');
  g.fillStyle = '#f4f6f8';
  g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(120,130,140,0.35)';
  g.lineWidth = 2;
  for (let i = 0; i < 16; i++) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    g.beginPath();
    g.arc(x, y, 26, 0, Math.PI * 2);
    g.stroke();
  }
  for (let i = 0; i < 14; i++) {
    const cx = (i % 7) * 74 + 34 + (i > 6 ? 37 : 0);
    const cy = i > 6 ? 190 : 62;
    g.fillStyle = '#1b2430';
    g.beginPath();
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2 - Math.PI / 2;
      const x = cx + Math.cos(a) * 19;
      const y = cy + Math.sin(a) * 19;
      if (k === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.closePath();
    g.fill();
  }
  return texture(c);
}

function makeGoal(side) {
  const group = new THREE.Group();
  const white = new THREE.MeshStandardMaterial({ color: 0xf7fbff, roughness: 0.35, metalness: 0.15 });
  const postGeo = new THREE.CylinderGeometry(0.09, 0.09, 2.2, 10);
  for (const z of [-2.5, 2.5]) {
    const post = new THREE.Mesh(postGeo, white);
    post.position.set(side * 16, 1.1, z);
    group.add(post);
  }
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 5, 10), white);
  bar.rotation.x = Math.PI / 2;
  bar.position.set(side * 16, 2.2, 0);
  group.add(bar);

  const x0 = side * 16;
  const x1 = side * 17.7;
  const z0 = -2.5;
  const z1 = 2.5;
  const y0 = 0.05;
  const y1 = 2.2;
  const pts = [];
  for (let z = z0; z <= z1 + 0.01; z += 0.5) pts.push(x1, y0, z, x1, y1, z);
  for (let y = y0; y <= y1 + 0.01; y += 0.4) pts.push(x1, y, z0, x1, y, z1);
  for (let x = x0; x <= x1 + 0.01; x += 0.4) {
    pts.push(x, y0, z0, x, y1, z0, x, y0, z1, x, y1, z1);
  }
  for (let y = y0; y <= y1 + 0.01; y += 0.4) {
    pts.push(x0, y, z0, x1, y, z0, x0, y, z1, x1, y, z1);
  }
  for (let z = z0; z <= z1 + 0.01; z += 0.5) pts.push(x0, y1, z, x1, y1, z);
  for (let x = x0; x <= x1 + 0.01; x += 0.4) pts.push(x, y1, z0, x, y1, z1);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const net = new THREE.LineSegments(
    geo,
    new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.32 }),
  );
  group.add(net);
  return group;
}

function addBoard(group, text, bg, accent, w, x, z, rotY) {
  const g = new THREE.Group();
  const backing = new THREE.Mesh(
    new THREE.BoxGeometry(w, 0.92, 0.1),
    new THREE.MeshStandardMaterial({ color: 0x0a1220, roughness: 0.8 }),
  );
  backing.position.y = 0.46;
  g.add(backing);
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(w - 0.06, 0.84),
    new THREE.MeshBasicMaterial({ map: adTexture(text, bg, accent) }),
  );
  face.position.set(0, 0.46, 0.06);
  g.add(face);
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  group.add(g);
}

function addStand(group, alongZ, side, crowdMat) {
  const steps = 6;
  const dark = new THREE.MeshStandardMaterial({ color: 0x152232, roughness: 0.95 });
  const mats = [dark, dark, crowdMat, dark, dark, dark];
  for (let i = 0; i < steps; i++) {
    const y = 0.3 + i * 0.58;
    if (alongZ) {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(46, 0.58, 1.3), mats);
      mesh.position.set(0, y, side * (12.4 + i * 1.25));
      group.add(mesh);
    } else {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.58, 28), mats);
      mesh.position.set(side * (18.6 + i * 1.25), y, 0);
      group.add(mesh);
    }
  }
}

function addFloodlight(group, x, z) {
  const dark = new THREE.MeshStandardMaterial({ color: 0x22303f, roughness: 0.7, metalness: 0.4 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 10, 8), dark);
  pole.position.set(x, 5, z);
  group.add(pole);
  const head = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 1.1, 0.35),
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff3cf, emissiveIntensity: 1.6 }),
  );
  head.position.set(x, 10.1, z);
  head.lookAt(0, 0, 0);
  group.add(head);

  const c = makeCanvas(128, 128);
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 2, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,246,214,0.95)');
  grad.addColorStop(0.35, 'rgba(255,240,190,0.35)');
  grad.addColorStop(1, 'rgba(255,240,190,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: texture(c),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  sprite.scale.set(6, 6, 1);
  sprite.position.set(x, 10.1, z);
  group.add(sprite);
}

export function createArena() {
  const group = new THREE.Group();

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(150, 150),
    new THREE.MeshStandardMaterial({ color: 0x0b1714, roughness: 1 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.04;
  group.add(ground);

  const pitch = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 28),
    new THREE.MeshStandardMaterial({ map: pitchTexture(), roughness: 0.96, metalness: 0 }),
  );
  pitch.rotation.x = -Math.PI / 2;
  group.add(pitch);

  group.add(makeGoal(1));
  group.add(makeGoal(-1));

  const ads = [
    ['METRO FC', '#123a78', '#4f9bff'],
    ['MINI LEAGUE', '#101b2c', '#ffc531'],
    ['AURORA UNITED', '#5c1216', '#ff6b66'],
    ['FLOODLIT 5V5', '#102b26', '#2fe0b0'],
    ['PLAY BOLD', '#1a1a2e', '#ffc531'],
    ['METRO FC', '#123a78', '#4f9bff'],
  ];
  let n = 0;
  for (const z of [-11.2, 11.2]) {
    for (const x of [-12, -4, 4, 12]) {
      const [text, bg, accent] = ads[n % ads.length];
      n++;
      addBoard(group, text, bg, accent, 7.6, x, z, z > 0 ? Math.PI : 0);
    }
  }
  for (const x of [-17.2, 17.2]) {
    for (const z of [-5.2, 5.2]) {
      const [text, bg, accent] = ads[n % ads.length];
      n++;
      addBoard(group, text, bg, accent, 7.2, x, z, x > 0 ? -Math.PI / 2 : Math.PI / 2);
    }
  }

  // Stand faces: plain dark row shading only. The old emissive dot
  // texture is gone — the crowd reads through real 3D figures now
  // (CrowdSpectators), lit by the stadium lights plus a soft emissive
  // lift on the figures themselves, so the dark stands stay readable
  // without glowing dots.
  const crowdTex = crowdTexture();
  const crowdMat = new THREE.MeshStandardMaterial({
    map: crowdTex,
    color: 0x9fb0c4,
    roughness: 1,
  });
  for (const side of [-1, 1]) {
    addStand(group, true, side, crowdMat);
    addStand(group, false, side, crowdMat);
  }

  for (const x of [-22, 22]) {
    for (const z of [-18, 18]) addFloodlight(group, x, z);
  }

  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(140, 32, 16),
    new THREE.MeshBasicMaterial({
      map: skyTexture(),
      side: THREE.BackSide,
      fog: false,
      depthWrite: false,
    }),
  );
  group.add(sky);

  return group;
}

export function createPlayer(teamKey, isGK, variant = 0) {
  const kit = KITS[teamKey];
  const skin = SKINS[variant % SKINS.length];
  const hair = HAIRS[variant % HAIRS.length];
  const group = new THREE.Group();
  const legs = [];
  const arms = [];

  const shirtMat = new THREE.MeshStandardMaterial({
    color: isGK ? kit.gkShirt : kit.shirt,
    roughness: 0.72,
  });
  const shortsMat = new THREE.MeshStandardMaterial({
    color: isGK ? kit.gkShorts : kit.shorts,
    roughness: 0.78,
  });
  const sockMat = new THREE.MeshStandardMaterial({
    color: isGK ? kit.gkShorts : kit.socks,
    roughness: 0.8,
  });
  const skinMat = new THREE.MeshStandardMaterial({ color: skin, roughness: 0.85 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hair, roughness: 0.9 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x14181f, roughness: 0.55 });

  for (const side of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.13, 0.62, 0);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.078, 0.34, 4, 8), sockMat);
    leg.position.y = -0.25;
    pivot.add(leg);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.3), bootMat);
    boot.position.set(0, -0.53, 0.06);
    pivot.add(boot);
    group.add(pivot);
    legs.push(pivot);
  }

  const shorts = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.3), shortsMat);
  shorts.position.y = 0.68;
  group.add(shorts);

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.21, 0.33, 6, 12), shirtMat);
  torso.position.y = 1.03;
  group.add(torso);

  // Jersey number: big on the back (broadcast camera sees backs most),
  // small on the chest. GK wears 1, outfield 7 / 9 / 10 / 11.
  const number = isGK ? '1' : ['7', '9', '10', '11'][(variant - 1 + 4) % 4];
  const numTex = numberTexture(number);
  const numBack = new THREE.Mesh(
    new THREE.PlaneGeometry(0.34, 0.34),
    new THREE.MeshBasicMaterial({ map: numTex, transparent: true, depthWrite: false }),
  );
  numBack.position.set(0, 1.03, -0.225);
  numBack.rotation.y = Math.PI;
  group.add(numBack);
  const numFront = new THREE.Mesh(
    new THREE.PlaneGeometry(0.17, 0.17),
    new THREE.MeshBasicMaterial({ map: numTex, transparent: true, depthWrite: false }),
  );
  numFront.position.set(0, 1.03, 0.225);
  group.add(numFront);

  for (const side of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.27, 1.17, 0);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.29, 4, 8), skinMat);
    arm.position.y = -0.19;
    pivot.add(arm);
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.1, 4, 8), shirtMat);
    sleeve.position.y = -0.02;
    pivot.add(sleeve);
    group.add(pivot);
    arms.push(pivot);
  }

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.145, 16, 12), skinMat);
  head.position.y = 1.44;
  group.add(head);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), hairMat);
  cap.scale.set(1, 0.72, 1);
  cap.position.y = 1.49;
  group.add(cap);

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.38, 20),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.012;
  group.add(shadow);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.5, 0.032, 8, 32),
    new THREE.MeshBasicMaterial({ color: 0xa8ecff, transparent: true, opacity: 0.9 }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.035;
  ring.visible = false;
  group.add(ring);

  return { group, legs, arms, ring, shadow };
}

export function createBall() {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.35, 24, 18),
    new THREE.MeshStandardMaterial({ map: ballTexture(), roughness: 0.45, metalness: 0.05 }),
  );
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.28, 18),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.3, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.014;
  return { mesh, shadow };
}

export class BallTrail {
  constructor(scene) {
    this.max = 26;
    this.points = []; // {x, y, z, age}, newest first
    this.geo = new THREE.BufferGeometry();
    this.positions = new Float32Array(this.max * 3);
    this.colors = new Float32Array(this.max * 3);
    this.geo.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    this.geo.setAttribute('color', new THREE.BufferAttribute(this.colors, 3));
    this.line = new THREE.Line(
      this.geo,
      new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    this.line.frustumCulled = false;
    this.line.visible = false;
    scene.add(this.line);
  }

  update(pos, speed, dt) {
    for (const p of this.points) p.age += dt;
    while (this.points.length && this.points[this.points.length - 1].age > 0.45) this.points.pop();
    if (speed > 7) {
      this.points.unshift({ x: pos.x, y: pos.y, z: pos.z, age: 0 });
      if (this.points.length > this.max) this.points.length = this.max;
    }
    const n = this.points.length;
    this.line.visible = n > 1;
    if (!this.line.visible) return;
    for (let i = 0; i < this.max; i++) {
      const p = this.points[Math.min(i, n - 1)];
      this.positions[i * 3] = p.x;
      this.positions[i * 3 + 1] = p.y;
      this.positions[i * 3 + 2] = p.z;
      const fade = Math.max(0, 1 - p.age / 0.45) * (1 - i / this.max);
      this.colors[i * 3] = fade;
      this.colors[i * 3 + 1] = fade * 0.95;
      this.colors[i * 3 + 2] = fade * 0.8;
    }
    this.geo.attributes.position.needsUpdate = true;
    this.geo.attributes.color.needsUpdate = true;
  }

  get count() {
    return this.points.length;
  }
}

export class GoalGlow {
  constructor(scene) {
    const c = makeCanvas(128, 128);
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(64, 64, 2, 64, 64, 64);
    grad.addColorStop(0, 'rgba(255,255,255,0.95)');
    grad.addColorStop(0.35, 'rgba(255,220,120,0.5)');
    grad.addColorStop(1, 'rgba(255,220,120,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    this.sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: texture(c),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0,
      }),
    );
    this.sprite.visible = false;
    scene.add(this.sprite);
    this.life = 0;
  }

  burst(pos) {
    this.sprite.position.set(pos.x, 1.4, pos.z);
    this.sprite.scale.set(1, 1, 1);
    this.sprite.material.opacity = 0.95;
    this.sprite.visible = true;
    this.life = 1.6;
  }

  update(dt) {
    if (this.life <= 0) return;
    this.life -= dt;
    const k = Math.max(0, this.life / 1.6);
    this.sprite.scale.setScalar(1 + (1 - k) * 7);
    this.sprite.material.opacity = 0.95 * k;
    if (this.life <= 0) this.sprite.visible = false;
  }
}

export class CrowdSpectators {
  // Real seated low-poly spectators on every stand step: a small body
  // (box), a head (sphere) and a hair cap (flattened sphere), like the
  // players but smaller and seated. Three InstancedMesh draw calls for
  // the whole stadium (~1.200 figures), varied shirt / skin / hair
  // colours, no shadows, no per-frame updates — cheap on phones.
  // Positions match the stand steps built in addStand (side + end
  // stands), so every row is filled, with a narrow aisle every
  // 11 seats. A soft uniform emissive lift keeps the figures readable
  // in the dark stands without turning them into glowing dots.
  constructor(scene) {
    const SHIRTS = [
      0x2c5a8a, 0x3d6ea8, 0x7a2a2e, 0x9a3438, 0x3a5a7a, 0x4a4a5a,
      0xa8843a, 0x476a94, 0xc9d6e8, 0xe8b06a, 0x2f7df6, 0xe8433f,
      0x2fae6e, 0xd8d8d8, 0x8a5a9a, 0x3a7a5a,
    ];
    const seats = []; // {x, yTop, z}
    for (const side of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        const yTop = 0.3 + i * 0.58 + 0.29;
        // Long stands (along z): rows run along x.
        let col = 0;
        for (let x = -22; x <= 22; x += 0.62, col++) {
          if (col % 11 === 5) continue; // aisle
          seats.push({ x, yTop, z: side * (12.4 + i * 1.25) });
        }
        // End stands: rows run along z.
        col = 0;
        for (let z = -13.5; z <= 13.5; z += 0.62, col++) {
          if (col % 11 === 5) continue; // aisle
          seats.push({ x: side * (18.6 + i * 1.25), yTop, z });
        }
      }
    }
    const count = seats.length;
    this.count = count;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    this.bodies = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.38, 0.5, 0.27),
      new THREE.MeshStandardMaterial({ roughness: 0.85, emissive: 0xffffff, emissiveIntensity: 0.22 }),
      count,
    );
    this.heads = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.155, 10, 8),
      new THREE.MeshStandardMaterial({ roughness: 0.8, emissive: 0xffffff, emissiveIntensity: 0.3 }),
      count,
    );
    this.hairs = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.16, 10, 8),
      new THREE.MeshStandardMaterial({ roughness: 0.9, emissive: 0xffffff, emissiveIntensity: 0.12 }),
      count,
    );
    for (const mesh of [this.bodies, this.heads, this.hairs]) {
      mesh.frustumCulled = false;
      scene.add(mesh);
    }
    seats.forEach((s, i) => {
      const scale = 0.92 + Math.random() * 0.16;
      const lean = (Math.random() - 0.5) * 0.16; // slight random lean
      dummy.rotation.set(lean, (Math.random() - 0.5) * 0.5, 0);
      dummy.scale.setScalar(scale);
      dummy.position.set(s.x, s.yTop + 0.25 * scale, s.z);
      dummy.updateMatrix();
      this.bodies.setMatrixAt(i, dummy.matrix);
      color.setHex(SHIRTS[(Math.random() * SHIRTS.length) | 0]);
      this.bodies.setColorAt(i, color);
      dummy.rotation.set(0, 0, 0);
      dummy.position.set(s.x, s.yTop + 0.63 * scale, s.z);
      dummy.updateMatrix();
      this.heads.setMatrixAt(i, dummy.matrix);
      color.setHex(SKINS[(Math.random() * SKINS.length) | 0]);
      this.heads.setColorAt(i, color);
      dummy.scale.set(scale, scale * 0.62, scale);
      dummy.position.set(s.x, s.yTop + 0.7 * scale, s.z);
      dummy.updateMatrix();
      this.hairs.setMatrixAt(i, dummy.matrix);
      color.setHex(HAIRS[(Math.random() * HAIRS.length) | 0]);
      this.hairs.setColorAt(i, color);
    });
    this.bodies.instanceMatrix.needsUpdate = true;
    this.heads.instanceMatrix.needsUpdate = true;
    this.hairs.instanceMatrix.needsUpdate = true;
    if (this.bodies.instanceColor) this.bodies.instanceColor.needsUpdate = true;
    if (this.heads.instanceColor) this.heads.instanceColor.needsUpdate = true;
    if (this.hairs.instanceColor) this.hairs.instanceColor.needsUpdate = true;
  }
}

export class CrowdPhones {
  // Glowing phone screens: a SMALL accent only (~84 points, not the
  // crowd itself — the crowd is the 3D figures in CrowdSpectators).
  // One additive Points draw call, no lights, no shadows.
  constructor(scene) {
    const positions = [];
    const colors = [];
    const palette = [
      new THREE.Color(0xffffff),
      new THREE.Color(0xbfe3ff),
      new THREE.Color(0xffe9b0),
      new THREE.Color(0x9fd8ff),
    ];
    const c = new THREE.Color();
    const add = (x, y, z) => {
      positions.push(x, y, z);
      c.copy(palette[(Math.random() * palette.length) | 0]).multiplyScalar(0.7 + Math.random() * 0.3);
      colors.push(c.r, c.g, c.b);
    };
    for (const side of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        const y = 0.3 + i * 0.58 + 0.34;
        for (let k = 0; k < 4; k++) add(-22 + Math.random() * 44, y, side * (12.4 + i * 1.25));
        for (let k = 0; k < 3; k++) add(side * (18.6 + i * 1.25), y, -13.5 + Math.random() * 27);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    this.mat = new THREE.PointsMaterial({
      size: 0.22,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.points = new THREE.Points(geo, this.mat);
    this.points.frustumCulled = false;
    scene.add(this.points);
    this.t = 0;
  }

  // Gentle twinkle — the stands feel alive without animating the crowd.
  update(dt) {
    this.t += dt;
    this.mat.opacity = 0.62 + 0.28 * Math.sin(this.t * 1.3);
  }

  get count() {
    return this.points.geometry.attributes.position.count;
  }
}

export class Confetti {
  constructor(scene) {
    this.count = 180;
    this.maxCount = this.count;
    this.mesh = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(0.16, 0.1),
      new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }),
      this.count,
    );
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
    scene.add(this.mesh);
    this.parts = [];
    this.dummy = new THREE.Object3D();
    this.color = new THREE.Color();
  }

  burst(center, teamColor) {
    const palette = [teamColor, 0xffffff, 0xffc531, 0x7fd8ff, teamColor];
    this.parts.length = 0;
    // Quality scaler (Stage 5): fewer particles on low-end devices.
    const n = Math.min(this.count, this.maxCount || this.count);
    for (let i = 0; i < n; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 8;
      this.parts.push({
        pos: center.clone().add(new THREE.Vector3((Math.random() - 0.5) * 2, Math.random() * 1.4, (Math.random() - 0.5) * 2)),
        vel: new THREE.Vector3(Math.cos(angle) * speed * 0.5, 3 + Math.random() * 7, Math.sin(angle) * speed * 0.5),
        rot: new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6),
        spin: new THREE.Vector3((Math.random() - 0.5) * 12, (Math.random() - 0.5) * 12, (Math.random() - 0.5) * 12),
        life: 2.4 + Math.random(),
      });
      this.color.setHex(palette[i % palette.length]);
      this.mesh.setColorAt(i, this.color);
    }
    // Zero-scale the unused instances so a smaller burst never shows
    // stale particles from an earlier, bigger burst.
    for (let i = n; i < this.count; i++) {
      this.dummy.position.set(0, -10, 0);
      this.dummy.scale.setScalar(0);
      this.dummy.updateMatrix();
      this.mesh.setMatrixAt(i, this.dummy.matrix);
    }
    this.mesh.instanceColor.needsUpdate = true;
    this.mesh.instanceMatrix.needsUpdate = true;
    this.mesh.visible = true;
  }

  update(dt) {
    if (!this.parts.length) return;
    let alive = false;
    for (let i = 0; i < this.parts.length; i++) {
      const p = this.parts[i];
      p.life -= dt;
      if (p.life > 0) alive = true;
      p.vel.y -= 9 * dt;
      p.pos.addScaledVector(p.vel, dt);
      if (p.pos.y < 0.05) {
        p.pos.y = 0.05;
        p.vel.multiplyScalar(0.4);
        p.vel.y = 0;
      }
      p.rot.x += p.spin.x * dt;
      p.rot.y += p.spin.y * dt;
      p.rot.z += p.spin.z * dt;
      this.dummy.position.copy(p.pos);
      this.dummy.rotation.copy(p.rot);
      this.dummy.scale.setScalar(Math.max(0, Math.min(1, p.life)));
      this.dummy.updateMatrix();
      this.mesh.setMatrixAt(i, this.dummy.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    if (!alive) {
      this.mesh.visible = false;
      this.parts.length = 0;
    }
  }
}
