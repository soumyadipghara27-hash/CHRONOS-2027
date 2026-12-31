export class ScrollController {
  constructor({ camera, particleMorph, warpTunnel, progressBar, kickerEl, titleEl, hasCustomName }) {
    this.camera = camera; this.particleMorph = particleMorph; this.warpTunnel = warpTunnel;
    this.progressBar = progressBar; this.kickerEl = kickerEl; this.titleEl = titleEl; this.hasCustomName = hasCustomName;
    this.state = { morph: 0, explode: 0, warp: 0, camZ: 11.5 };
    this._init();
  }
  _init() {
    if (!window.gsap || !window.ScrollTrigger) return;
    window.gsap.registerPlugin(window.ScrollTrigger);
    const tl = window.gsap.timeline({
      scrollTrigger: {
        trigger: '.scroll-spacer', start: 'top top', end: 'bottom bottom', scrub: 1.1,
        onUpdate: (self) => {
          if (this.progressBar) this.progressBar.style.width = `${(self.progress * 100).toFixed(1)}%`;
          this._updateStageLabels(self.progress);
        },
      },
    });
    tl.to(this.state, { explode: 1.0, warp: 1.0, camZ: 7.4, duration: 0.38, ease: 'power2.inOut', onUpdate: () => this._applyState() })
      .to(this.state, { morph: 1.0, explode: 0.15, warp: 0.35, camZ: 10.6, duration: 0.42, ease: 'power3.out', onUpdate: () => this._applyState() })
      .to(this.state, { explode: 0.0, warp: 0.08, camZ: 9.8, duration: 0.2, ease: 'power2.out', onUpdate: () => this._applyState() });
  }
  _applyState() {
    this.particleMorph.setMorph(this.state.morph);
    this.particleMorph.setExplode(this.state.explode);
    this.warpTunnel.setIntensity(this.state.warp);
    this.camera.position.z = this.state.camZ;
  }
  _updateStageLabels(p) {
    if (!this.kickerEl || !this.titleEl) return;
    if (p < 0.22) {
      this.kickerEl.textContent = 'PHASE 01 // ECHOES OF 2026';
      this.titleEl.textContent = 'Scroll Through The Quantum Portal';
    } else if (p < 0.58) {
      this.kickerEl.textContent = 'PHASE 02 // WARP TRANSITION';
      this.titleEl.textContent = 'Breaking Time Into Pure Light';
    } else {
      this.kickerEl.textContent = this.hasCustomName ? 'PHASE 03 // PERSONALIZED TRANSMISSION' : 'PHASE 03 // WELCOME TO 2027';
      this.titleEl.textContent = 'May Your Code & Dreams Compile Cleanly';
    }
  }
}
