export class URLParams {
  constructor() {
    const params = new URLSearchParams(window.location.search);
    this.recipientName = this._sanitize(params.get('to') || '');
  }
  _sanitize(input) { return input.replace(/[<>"'&]/g, '').trim().slice(0, 18); }
  getRecipient() { return this.recipientName; }
  applyToUI(bannerEl, nameEl) {
    if (!this.recipientName || !bannerEl || !nameEl) return;
    nameEl.textContent = this.recipientName.toUpperCase();
    bannerEl.classList.remove('hidden');
  }
  buildShareLink(name) {
    const clean = this._sanitize(name);
    const url = new URL(window.location.href);
    if (clean) url.searchParams.set('to', clean);
    else url.searchParams.delete('to');
    return url.toString();
  }
}
