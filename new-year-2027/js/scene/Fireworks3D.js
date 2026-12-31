import * as THREE from 'three';

export class Fireworks3D {
  constructor(scene, camera) {
    this.scene = scene;
    this.camera = camera;
    this.rockets = [];
    this.bursts = [];
    this.palette = [0x00e5ff, 0xffd166, 0xff5ea8, 0x39ff9f, 0x9b5de5, 0xff7b00];
    this.raycaster = new THREE.Raycaster();
    this.plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    this.autoTimer = 0;
    this.autoEnabled = true;
    this.sparkTexture = this._createGlowTexture();
  }

  _createGlowTexture() {
    const size = 64;
    const canvas = document.createElement('canvas');
    canvas.width = size; canvas.height = size;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.28, 'rgba(255,255,255,0.85)');
    grad.addColorStop(0.6, 'rgba(255,255,255,0.22)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, size, size);
    return new THREE.CanvasTexture(canvas);
  }

  setPalette(colors) { this.palette = colors.map((h) => new THREE.Color(h).getHex()); }
  setAutoShow(enabled) { this.autoEnabled = enabled; }

  spawnAtScreenPoint(ndcX, ndcY) {
    const target = new THREE.Vector3();
    this.raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), this.camera);
    this.raycaster.ray.intersectPlane(this.plane, target);
    target.z += (Math.random() - 0.5) * 1.6;
    this.spawnAt(target);
  }

  launchRocket(targetX, targetY, targetZ) {
    const x = typeof targetX === 'number' ? targetX : (Math.random() - 0.5) * 12;
    const peakY = typeof targetY === 'number' ? targetY : 1.0 + Math.random() * 3.4;
    const z = typeof targetZ === 'number' ? targetZ : (Math.random() - 0.5) * 4.5 - 1.2;
    const color = new THREE.Color(this.palette[Math.floor(Math.random() * this.palette.length)]);
    const startPos = new THREE.Vector3(x + (Math.random() - 0.5) * 1.5, -5.2, z);
    const trailCount = 18;
    const positions = new Float32Array(trailCount * 3);
    for (let i = 0; i < trailCount; i++) {
      positions[i * 3] = startPos.x; positions[i * 3 + 1] = startPos.y; positions[i * 3 + 2] = startPos.z;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({ color, map: this.sparkTexture, size: 0.28, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
    const points = new THREE.Points(geo, mat);
    this.scene.add(points);
    this.rockets.push({ points, pos: startPos, vel: new THREE.Vector3((x - startPos.x) * 0.9, 6.8 + Math.random() * 2.8, 0), peakY, color, trailCount });
  }

  spawnRandomBurst() { this.launchRocket(); }

  spawnAt(origin, forcedColor) {
    const patterns = ['sphere', 'ring', 'willow'];
    const pattern = patterns[Math.floor(Math.random() * patterns.length)];
    const colorA = forcedColor ? forcedColor.clone() : new THREE.Color(this.palette[Math.floor(Math.random() * this.palette.length)]);
    const colorB = new THREE.Color(this.palette[Math.floor(Math.random() * this.palette.length)]);
    const count = pattern === 'willow' ? 170 : 145;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const velocities = [];

    for (let i = 0; i < count; i++) {
      positions[i * 3] = origin.x; positions[i * 3 + 1] = origin.y; positions[i * 3 + 2] = origin.z;
      const mixCol = i % 3 === 0 ? colorB : colorA;
      colors[i * 3] = mixCol.r; colors[i * 3 + 1] = mixCol.g; colors[i * 3 + 2] = mixCol.b;
      let vx, vy, vz;
      if (pattern === 'ring') {
        const angle = (i / count) * Math.PI * 2;
        const speed = i % 2 === 0 ? 4.8 + Math.random() * 0.6 : 2.5 + Math.random() * 0.5;
        vx = Math.cos(angle) * speed; vy = Math.sin(angle) * speed; vz = (Math.random() - 0.5) * 0.9;
      } else if (pattern === 'willow') {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const speed = 2.0 + Math.random() * 3.8;
        vx = Math.sin(phi) * Math.cos(theta) * speed; vy = Math.sin(phi) * Math.sin(theta) * speed + 1.1; vz = Math.cos(phi) * speed;
      } else {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const speed = 2.8 + Math.random() * 4.9;
        vx = Math.sin(phi) * Math.cos(theta) * speed; vy = Math.sin(phi) * Math.sin(theta) * speed; vz = Math.cos(phi) * speed;
      }
      velocities.push(new THREE.Vector3(vx, vy, vz));
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const material = new THREE.PointsMaterial({ vertexColors: true, map: this.sparkTexture, size: pattern === 'willow' ? 0.24 : 0.22, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false });
    const points = new THREE.Points(geometry, material);
    this.scene.add(points);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.12, 0.21, 48),
      new THREE.MeshBasicMaterial({ color: colorA, side: THREE.DoubleSide, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    ring.position.copy(origin); this.scene.add(ring);

    const flash = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: this.sparkTexture, color: colorA, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    flash.position.copy(origin); flash.scale.set(2.4, 2.4, 1); this.scene.add(flash);

    this.bursts.push({ points, velocities, ring, flash, age: 0, maxAge: pattern === 'willow' ? 2.5 : 1.95, gravity: pattern === 'willow' ? -4.3 : -3.2 });
  }

  triggerShow(count = 6) {
    for (let i = 0; i < count; i++) setTimeout(() => this.launchRocket(), i * 260);
  }

  update(delta) {
    if (this.autoEnabled) {
      this.autoTimer += delta;
      if (this.autoTimer > 1.35) { this.autoTimer = 0; this.launchRocket(); }
    }
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i];
      r.pos.addScaledVector(r.vel, delta); r.vel.y -= 1.8 * delta;
      const posAttr = r.points.geometry.attributes.position;
      for (let j = r.trailCount - 1; j > 0; j--) {
        posAttr.array[j * 3] = posAttr.array[(j - 1) * 3];
        posAttr.array[j * 3 + 1] = posAttr.array[(j - 1) * 3 + 1];
        posAttr.array[j * 3 + 2] = posAttr.array[(j - 1) * 3 + 2];
      }
      posAttr.array[0] = r.pos.x; posAttr.array[1] = r.pos.y; posAttr.array[2] = r.pos.z;
      posAttr.needsUpdate = true;
      if (r.pos.y >= r.peakY || r.vel.y <= 0.6) {
        this.spawnAt(r.pos.clone(), r.color);
        this.scene.remove(r.points); r.points.geometry.dispose(); r.points.material.dispose();
        this.rockets.splice(i, 1);
      }
    }
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.age += delta; const progress = b.age / b.maxAge;
      const posAttr = b.points.geometry.attributes.position;
      for (let j = 0; j < b.velocities.length; j++) {
        const v = b.velocities[j]; v.y += b.gravity * delta; v.multiplyScalar(0.982);
        posAttr.array[j * 3] += v.x * delta; posAttr.array[j * 3 + 1] += v.y * delta; posAttr.array[j * 3 + 2] += v.z * delta;
      }
      posAttr.needsUpdate = true;
      const twinkle = 0.85 + 0.15 * Math.sin(b.age * 38);
      b.points.material.opacity = Math.max(0, (1 - Math.pow(progress, 1.35)) * twinkle);
      const scale = 1 + progress * 12; b.ring.scale.set(scale, scale, 1);
      b.ring.material.opacity = Math.max(0, (1 - progress * 2.4) * 0.72);
      const flashScale = 2.6 + progress * 3.8; b.flash.scale.set(flashScale, flashScale, 1);
      b.flash.material.opacity = Math.max(0, 1 - progress * 5.2);
      if (b.age >= b.maxAge) {
        this.scene.remove(b.points); this.scene.remove(b.ring); this.scene.remove(b.flash);
        b.points.geometry.dispose(); b.points.material.dispose();
        b.ring.geometry.dispose(); b.ring.material.dispose(); b.flash.material.dispose();
        this.bursts.splice(i, 1);
      }
    }
  }
}
