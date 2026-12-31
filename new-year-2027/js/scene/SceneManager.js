import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export class SceneManager {
  constructor(canvas) {
    this.canvas = canvas;
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.pixelRatio = Math.min(window.devicePixelRatio, 2);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#03040a');
    this.scene.fog = new THREE.FogExp2('#03040a', 0.042);

    this.camera = new THREE.PerspectiveCamera(50, this.width / this.height, 0.1, 140);
    this.camera.position.set(0, 0, 11.5);

    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;

    this._setupLights();
    this._setupPostProcessing();
    this._setupAmbientStarfield();
    this._setupGlassCore();
    this._setupHorizonGrid();

    window.addEventListener('resize', () => this.onResize());
  }

  _setupLights() {
    this.scene.add(new THREE.AmbientLight(0x88bbff, 0.45));
    this.keyLight = new THREE.PointLight(0x00e5ff, 4.5, 45);
    this.keyLight.position.set(6, 5, 8);
    this.scene.add(this.keyLight);
    this.rimLight = new THREE.PointLight(0xffd166, 3.8, 40);
    this.rimLight.position.set(-7, -4, 6);
    this.scene.add(this.rimLight);
  }

  _setupPostProcessing() {
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(this.width, this.height), 0.96, 0.66, 0.16);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());
  }

  _setupAmbientStarfield() {
    const starCount = 1800;
    const positions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 18 + Math.random() * 55;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({ color: 0xaad8ff, size: 0.08, transparent: true, opacity: 0.55, depthWrite: false });
    this.starfield = new THREE.Points(geo, mat);
    this.scene.add(this.starfield);
  }

  _setupGlassCore() {
    const coreGeo = new THREE.TorusKnotGeometry(1.15, 0.26, 140, 24);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b1a36, metalness: 0.2, roughness: 0.08, transmission: 0.88,
      thickness: 1.6, ior: 1.45, iridescence: 0.8, iridescenceIOR: 1.3, transparent: true, opacity: 0.65,
    });
    this.glassCore = new THREE.Mesh(coreGeo, coreMat);
    this.glassCore.position.z = -3.8;
    this.scene.add(this.glassCore);
  }

  _setupHorizonGrid() {
    this.horizonGrid = new THREE.GridHelper(68, 42, 0x00e5ff, 0x162447);
    this.horizonGrid.position.y = -4.3;
    this.horizonGrid.material.transparent = true;
    this.horizonGrid.material.opacity = 0.24;
    this.scene.add(this.horizonGrid);
  }

  setAccentColors(primaryHex, secondaryHex) {
    this.keyLight.color.set(primaryHex);
    this.rimLight.color.set(secondaryHex);
    this.starfield.material.color.set(primaryHex);
  }

  update(elapsed, mouse) {
    this.starfield.rotation.y = elapsed * 0.015;
    this.starfield.rotation.x = Math.sin(elapsed * 0.05) * 0.05;
    this.glassCore.rotation.x = elapsed * 0.18 + mouse.y * 0.35;
    this.glassCore.rotation.y = elapsed * 0.24 + mouse.x * 0.45;
    if (this.horizonGrid) this.horizonGrid.position.z = (elapsed * 2.2) % 1.62;
  }

  render() { this.composer.render(); }

  onResize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.pixelRatio = Math.min(window.devicePixelRatio, 2);
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(this.pixelRatio);
    this.composer.setSize(this.width, this.height);
  }
}
