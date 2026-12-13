// Keyboard (WASD / arrows) + floating touch/mouse joystick. move = {x, y} with length <= 1 (y = screen down).
export class Input {
  constructor(el, ui) {
    this.keys = new Set();
    this.move = { x: 0, y: 0 };
    this.joy = null; // {id, ox, oy, x, y}
    this.radius = 60;
    this.base = ui && ui.querySelector('.joy');
    this.knob = ui && ui.querySelector('.joy .knob');
    addEventListener('keydown', e => { this.keys.add(e.code); if (e.code.startsWith('Arrow')) e.preventDefault(); });
    addEventListener('keyup', e => this.keys.delete(e.code));
    addEventListener('blur', () => { this.keys.clear(); this.joy = null; this._show(false); });
    el.addEventListener('pointerdown', e => {
      if (this.joy) return;
      el.setPointerCapture && el.setPointerCapture(e.pointerId);
      this.joy = { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY };
      this.anyInput = true;
      this._show(true);
    });
    el.addEventListener('pointermove', e => { if (this.joy && e.pointerId === this.joy.id) { this.joy.x = e.clientX; this.joy.y = e.clientY; } });
    const end = e => { if (this.joy && e.pointerId === this.joy.id) { this.joy = null; this._show(false); } };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  }
  _show(on) { if (this.base) this.base.style.display = on ? 'block' : 'none'; }
  update() {
    let x = 0, y = 0;
    const k = this.keys;
    if (k.has('KeyA') || k.has('ArrowLeft')) x -= 1;
    if (k.has('KeyD') || k.has('ArrowRight')) x += 1;
    if (k.has('KeyW') || k.has('ArrowUp')) y -= 1;
    if (k.has('KeyS') || k.has('ArrowDown')) y += 1;
    if (x || y) this.anyInput = true;
    if (this.joy) {
      let dx = this.joy.x - this.joy.ox, dy = this.joy.y - this.joy.oy;
      const l = Math.hypot(dx, dy);
      if (l > this.radius) { this.joy.ox = this.joy.x - dx / l * this.radius; this.joy.oy = this.joy.y - dy / l * this.radius; dx = dx / l * this.radius; dy = dy / l * this.radius; }
      if (l > 6) { x = dx / this.radius; y = dy / this.radius; }
      if (this.base) {
        this.base.style.transform = `translate(${this.joy.ox}px,${this.joy.oy}px)`;
        this.knob.style.transform = `translate(${dx}px,${dy}px)`;
      }
    }
    const l = Math.hypot(x, y);
    if (l > 1) { x /= l; y /= l; }
    this.move.x = x; this.move.y = y;
    return this.move;
  }
}
