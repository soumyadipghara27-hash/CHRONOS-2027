export class Terminal {
  constructor({ onThemeChange, onFireworks, onWish, onReset }) {
    this.panel = document.getElementById('dev-terminal');
    this.output = document.getElementById('terminal-output');
    this.form = document.getElementById('terminal-form');
    this.input = document.getElementById('terminal-input');
    this.toggleBtn = document.getElementById('terminal-toggle');
    this.closeBtn = document.getElementById('terminal-close');
    this.callbacks = { onThemeChange, onFireworks, onWish, onReset };
    this._bindEvents();
    this._printBootLog();
  }
  _bindEvents() {
    this.toggleBtn?.addEventListener('click', () => this.toggle());
    this.closeBtn?.addEventListener('click', () => this.toggle(false));
    window.addEventListener('keydown', (e) => {
      if (e.key === '`' || e.key === '~') { e.preventDefault(); this.toggle(); }
      else if (e.key === 'Escape' && !this.panel.classList.contains('hidden')) this.toggle(false);
    });
    this.form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const raw = this.input.value.trim();
      if (!raw) return;
      this.input.value = '';
      this._execute(raw);
    });
  }
  toggle(forceState) {
    const open = typeof forceState === 'boolean' ? forceState : this.panel.classList.contains('hidden');
    this.panel.classList.toggle('hidden', !open);
    if (open) setTimeout(() => this.input?.focus(), 60);
  }
  _append(text, cls = '') {
    const line = document.createElement('div');
    if (cls) line.className = cls;
    line.textContent = text;
    this.output.appendChild(line);
    this.output.scrollTop = this.output.scrollHeight;
  }
  _printBootLog() {
    this._append('CHRONOS Shell v2.0.27 — Ready.', 'line-ok');
    this._append("Type 'help' to see available commands.", 'line-dim');
  }
  _execute(raw) {
    this._append(`> ${raw}`, 'line-cmd');
    const [cmd, ...rest] = raw.toLowerCase().split(' ');
    const arg = rest.join(' ');
    switch (cmd) {
      case 'help': this._append('Commands: matrix | gold | cyber | fireworks | wish | reset | whoami | clear'); break;
      case 'matrix': this.callbacks.onThemeChange?.('#00ff88', '#39ff9f', '#b4ff00'); this._append('Matrix green shader profile activated.', 'line-ok'); break;
      case 'gold': this.callbacks.onThemeChange?.('#ffd166', '#ff9f1c', '#fff3b0'); this._append('Luxury Gold 2027 profile activated.', 'line-warn'); break;
      case 'cyber': this.callbacks.onThemeChange?.('#00e5ff', '#ff5ea8', '#9b5de5'); this._append('Cyberpunk Neon profile activated.', 'line-ok'); break;
      case 'fireworks': this.callbacks.onFireworks?.(); this._append('Launching 3D firework barrage...', 'line-warn'); break;
      case 'wish': this.callbacks.onWish?.(arg); this._append('Happy New Year 2027! Keep shipping awesome things.', 'line-ok'); break;
      case 'reset': this.callbacks.onReset?.(); this._append('Default Chronos palette restored.', 'line-dim'); break;
      case 'whoami': this._append('guest@chronos-2027 (built by SOUMYADIP.dev)', 'line-ok'); break;
      case 'clear': this.output.innerHTML = ''; break;
      default: this._append(`Command not found: '${cmd}'. Try 'help'.`, 'line-warn');
    }
  }
}
