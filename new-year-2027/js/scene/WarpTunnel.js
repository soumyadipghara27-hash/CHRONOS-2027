import * as THREE from 'three';

export class WarpTunnel {
  constructor(scene) {
    this.scene = scene; this.group = new THREE.Group(); this.rings = []; this.intensity = 0;
    this._buildTunnel(); this.scene.add(this.group);
  }
  _buildTunnel() {
    const baseGeo = new THREE.TorusGeometry(6.8, 0.025, 8, 64);
    for (let i = 0; i < 26; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x00e5ff : 0xffd166, transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending });
      const ring = new THREE.Mesh(baseGeo, mat);
      ring.position.z = -i * 2.6 + 8; ring.rotation.z = i * 0.25;
      this.group.add(ring); this.rings.push(ring);
    }
  }
  setIntensity(v) { this.intensity = v; }
  setColors(p, s) { this.rings.forEach((r, i) => r.material.color.set(i % 2 === 0 ? p : s)); }
  update(elapsed, delta) {
    const speed = 1.6 + this.intensity * 26.0;
    this.rings.forEach((ring, i) => {
      ring.position.z += speed * delta;
      ring.rotation.z += delta * (0.12 + this.intensity * 0.65) * (i % 2 === 0 ? 1 : -1);
      if (ring.position.z > 14) ring.position.z = -52;
      const fade = Math.max(0.03, Math.min(0.55, 0.05 + this.intensity * 0.45));
      ring.material.opacity = fade * (0.65 + 0.35 * Math.sin(elapsed * 3 + i));
    });
  }
}
