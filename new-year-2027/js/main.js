import * as THREE from 'three';
import { SceneManager } from './scene/SceneManager.js';
import { ParticleMorph } from './scene/ParticleMorph.js';
import { Fireworks3D } from './scene/Fireworks3D.js';
import { WarpTunnel } from './scene/WarpTunnel.js';
import { ScrollController } from './interactions/ScrollController.js';
import { Terminal } from './interactions/Terminal.js';
import { URLParams } from './interactions/URLParams.js';
import { AudioManager } from './utils/AudioManager.js';

class ChronosApp {
  constructor() {
    this.canvas = document.getElementById('webgl-canvas');
    this.toastEl = document.getElementById('toast');
    this.clock = new THREE.Clock();
    this.mouse = new THREE.Vector2(0, 0);
    this.urlParams = new URLParams();
    this.recipient = this.urlParams.getRecipient();
    this.audio = new AudioManager();

    this.sceneManager = new SceneManager(this.canvas);
    this.particleMorph = new ParticleMorph(this.sceneManager.scene, this.recipient ? this.recipient.toUpperCase() : '2027');
    this.fireworks = new Fireworks3D(this.sceneManager.scene, this.sceneManager.camera);
    this.warpTunnel = new WarpTunnel(this.sceneManager.scene);

    this.urlParams.applyToUI(document.getElementById('greeting-banner'), document.getElementById('greeting-name'));

    this.scrollController = new ScrollController({
      camera: this.sceneManager.camera, particleMorph: this.particleMorph, warpTunnel: this.warpTunnel,
      progressBar: document.getElementById('scroll-progress-bar'), kickerEl: document.getElementById('stage-kicker'),
      titleEl: document.getElementById('stage-title'), hasCustomName: Boolean(this.recipient),
    });

    this.terminal = new Terminal({
      onThemeChange: (cA, cB, cAccent) => {
        this.particleMorph.setThemeColors(cA, cB, cAccent);
        this.sceneManager.setAccentColors(cA, cB);
        this.warpTunnel.setColors(cA, cB);
        this.fireworks.setPalette([cA, cB, cAccent]);
      },
      onFireworks: () => { this.fireworks.triggerShow(7); this.particleMorph.triggerBlast(); this.audio.playFirework(); },
      onWish: (customName) => {
        if (customName) { this.particleMorph.setTargetText(customName.toUpperCase()); this.particleMorph.setMorph(1.0); }
        this.fireworks.triggerShow(5); this.audio.playChime();
      },
      onReset: () => {
        this.particleMorph.setThemeColors('#00e5ff', '#ffd166', '#ff5ea8');
        this.sceneManager.setAccentColors('#00e5ff', '#ffd166');
        this.warpTunnel.setColors('#00e5ff', '#ffd166');
        this.fireworks.setPalette(['#00e5ff', '#ffd166', '#ff5ea8', '#39ff9f']);
      },
    });

    this._bindInteractions();
    this._hidePreloader();
    this._startLoop();
  }

  _bindInteractions() {
    window.addEventListener('pointermove', (e) => {
      this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    });
    this.canvas.addEventListener('pointerdown', (e) => {
      this.fireworks.spawnAtScreenPoint((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
      this.audio.playFirework();
    });
    const audioLabel = document.getElementById('audio-label');
    document.getElementById('audio-toggle')?.addEventListener('click', () => {
      const on = this.audio.toggle();
      if (audioLabel) audioLabel.textContent = on ? 'SFX: ON' : 'SFX: OFF';
      if (on) this.audio.playChime();
    });
    document.getElementById('firework-btn')?.addEventListener('click', () => {
      this.fireworks.triggerShow(6); this.particleMorph.triggerBlast(); this.audio.playFirework();
    });
    document.getElementById('share-btn')?.addEventListener('click', async () => {
      const name = window.prompt('Enter your friend or client name for ?to=Name link:', this.recipient || '');
      if (name === null) return;
      const link = this.urlParams.buildShareLink(name);
      try { await navigator.clipboard.writeText(link); this._showToast('Personalized link copied!'); }
      catch { this._showToast(link); }
    });
  }

  _showToast(message) {
    if (!this.toastEl) return;
    this.toastEl.textContent = message; this.toastEl.classList.remove('hidden');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => this.toastEl.classList.add('hidden'), 3200);
  }

  _hidePreloader() {
    const preloader = document.getElementById('preloader');
    if (!preloader) return;
    setTimeout(() => {
      preloader.classList.add('fade-out');
      setTimeout(() => preloader.remove(), 700);
      this.fireworks.triggerShow(6);
      this.particleMorph.triggerBlast();
    }, 750);
  }

  _startLoop() {
    const tick = () => {
      const delta = Math.min(this.clock.getDelta(), 0.05);
      const elapsed = this.clock.elapsedTime;
      this.particleMorph.update(elapsed, delta, this.mouse);
      this.warpTunnel.update(elapsed, delta);
      this.fireworks.update(delta);
      this.sceneManager.update(elapsed, this.mouse);
      this.sceneManager.render();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}

window.addEventListener('DOMContentLoaded', () => { new ChronosApp(); });
