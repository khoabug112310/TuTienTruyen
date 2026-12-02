export interface MobileControlsInput {
  moveX: number;
  moveY: number;
}

export class MobileControlsUI {
  private container: HTMLElement;
  public enabled = false;
  public input: MobileControlsInput = { moveX: 0, moveY: 0 };

  private onAttack: () => void;
  private onDash: () => void;
  private onInteract: () => void;
  private onSkill0: () => void;

  constructor(
    container: HTMLElement,
    callbacks: {
      onAttack: () => void;
      onDash: () => void;
      onInteract: () => void;
      onSkill0: () => void;
    },
  ) {
    this.container = container;
    this.onAttack = callbacks.onAttack;
    this.onDash = callbacks.onDash;
    this.onInteract = callbacks.onInteract;
    this.onSkill0 = callbacks.onSkill0;

    if (typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0)) {
      this.enabled = true;
    }
    this.render();
  }

  public setEnabled(val: boolean): void {
    this.enabled = val;
    this.input.moveX = 0;
    this.input.moveY = 0;
    this.render();
  }

  public render(): void {
    if (!this.enabled) {
      this.container.innerHTML = '';
      return;
    }

    this.container.innerHTML = `
      <div class="mobile-joystick-zone" id="mj-zone">
        <div class="mobile-joystick-knob" id="mj-knob"></div>
      </div>
      <div class="mobile-actions">
        <button class="mobile-btn" id="mb-skill">Võ Kỹ</button>
        <button class="mobile-btn" id="mb-interact">Nhặt/Nói</button>
        <button class="mobile-btn" id="mb-dash">Lướt</button>
        <button class="mobile-btn" id="mb-atk" style="background:rgba(130,35,35,0.85);">Đánh</button>
      </div>
    `;

    const zone = this.container.querySelector('#mj-zone') as HTMLElement;
    const knob = this.container.querySelector('#mj-knob') as HTMLElement;
    let activePointerId: number | null = null;

    const updateStick = (clientX: number, clientY: number) => {
      const rect = zone.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const maxR = rect.width * 0.36;
      const dx = clientX - cx;
      const dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      const clamped = Math.min(dist, maxR);
      const angle = Math.atan2(dy, dx);
      const kx = Math.cos(angle) * clamped;
      const ky = Math.sin(angle) * clamped;

      knob.style.left = `${38 + kx}px`;
      knob.style.top = `${38 + ky}px`;

      if (dist > 6) {
        this.input.moveX = kx / maxR;
        this.input.moveY = ky / maxR;
      } else {
        this.input.moveX = 0;
        this.input.moveY = 0;
      }
    };

    const resetStick = () => {
      activePointerId = null;
      this.input.moveX = 0;
      this.input.moveY = 0;
      knob.style.left = '38px';
      knob.style.top = '38px';
    };

    zone.addEventListener('pointerdown', (e) => {
      activePointerId = e.pointerId;
      zone.setPointerCapture(e.pointerId);
      updateStick(e.clientX, e.clientY);
    });
    zone.addEventListener('pointermove', (e) => {
      if (e.pointerId === activePointerId) {
        updateStick(e.clientX, e.clientY);
      }
    });
    zone.addEventListener('pointerup', resetStick);
    zone.addEventListener('pointercancel', resetStick);

    this.container.querySelector('#mb-atk')?.addEventListener('click', this.onAttack);
    this.container.querySelector('#mb-dash')?.addEventListener('click', this.onDash);
    this.container.querySelector('#mb-interact')?.addEventListener('click', this.onInteract);
    this.container.querySelector('#mb-skill')?.addEventListener('click', this.onSkill0);
  }
}
