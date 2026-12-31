import * as THREE from 'three';
import { particleVertexShader } from '../shaders/particle.vert.js';
import { particleFragmentShader } from '../shaders/particle.frag.js';

export class ParticleMorph {
  constructor(scene, initialTarget = '2027') {
    this.scene = scene;
    this.particleCount = 12000;
    this.currentTargetText = initialTarget;
    this.blastValue = 0;

    this.uniforms = {
      uTime: { value: 0 }, uMorph: { value: 0 }, uExplode: { value: 0 }, uBlast: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uColorA: { value: new THREE.Color('#00e5ff') },
      uColorB: { value: new THREE.Color('#ffd166') },
      uColorAccent: { value: new THREE.Color('#ff5ea8') },
    };

    this._buildGeometry('2026', initialTarget);
  }

  _sampleTextCoordinates(text, count) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 1024; canvas.height = 320;
    ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    const fontSize = text.length > 8 ? 112 : 190;
    ctx.font = `700 ${fontSize}px "Space Grotesk", Arial, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff'; ctx.fillText(text, canvas.width / 2, canvas.height / 2);

    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    const validPixels = [];
    for (let y = 0; y < canvas.height; y += 3) {
      for (let x = 0; x < canvas.width; x += 3) {
        if (imgData[(y * canvas.width + x) * 4] > 140) {
          validPixels.push([(x / canvas.width - 0.5) * 10.6, -(y / canvas.height - 0.5) * 3.35]);
        }
      }
    }
    const positions = new Float32Array(count * 3);
    if (!validPixels.length) return positions;
    for (let i = 0; i < count; i++) {
      const sample = validPixels[i % validPixels.length];
      positions[i * 3] = sample[0] + (Math.random() - 0.5) * 0.045;
      positions[i * 3 + 1] = sample[1] + (Math.random() - 0.5) * 0.045;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 0.38;
    }
    return positions;
  }

  _buildGeometry(textFrom, textTo) {
    const startCoords = this._sampleTextCoordinates(textFrom, this.particleCount);
    const targetCoords = this._sampleTextCoordinates(textTo, this.particleCount);
    const randoms = new Float32Array(this.particleCount * 3);
    const sizes = new Float32Array(this.particleCount);
    for (let i = 0; i < this.particleCount; i++) {
      randoms[i * 3] = Math.random(); randoms[i * 3 + 1] = Math.random(); randoms[i * 3 + 2] = Math.random();
      sizes[i] = 0.065 + Math.random() * 0.135;
    }
    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(startCoords, 3));
    this.geometry.setAttribute('aTarget', new THREE.BufferAttribute(targetCoords, 3));
    this.geometry.setAttribute('aRandom', new THREE.BufferAttribute(randoms, 3));
    this.geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    this.material = new THREE.ShaderMaterial({
      vertexShader: particleVertexShader, fragmentShader: particleFragmentShader,
      uniforms: this.uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    this.points = new THREE.Points(this.geometry, this.material);
    this.scene.add(this.points);
  }

  setTargetText(newText) {
    this.geometry.attributes.aTarget.array.set(this._sampleTextCoordinates(newText, this.particleCount));
    this.geometry.attributes.aTarget.needsUpdate = true;
    this.currentTargetText = newText;
  }
  setMorph(v) { this.uniforms.uMorph.value = v; }
  setExplode(v) { this.uniforms.uExplode.value = v; }
  setThemeColors(a, b, c) {
    this.uniforms.uColorA.value.set(a);
    this.uniforms.uColorB.value.set(b);
    this.uniforms.uColorAccent.value.set(c);
  }
  triggerBlast() { this.blastValue = 1.0; }

  update(elapsed, delta, mouse) {
    this.uniforms.uTime.value = elapsed;
    this.uniforms.uMouse.value.lerp(mouse, 0.08);
    this.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio, 2);
    if (this.blastValue > 0.001) {
      this.blastValue = Math.max(0, this.blastValue - delta * 1.4);
      this.uniforms.uBlast.value = this.blastValue;
    }
    this.points.rotation.y = mouse.x * 0.14;
    this.points.rotation.x = -mouse.y * 0.09;
  }
}
