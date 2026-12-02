// Exact critically damped response over one rendered frame. Keeping velocity
// across a reversal lets a moving formation slow down before changing course.
class DampedValue {
  private velocity = 0;
  target: number;

  constructor(public value: number) {
    this.target = value;
  }

  snap(value: number) {
    this.value = this.target = value;
    this.velocity = 0;
  }

  advance(seconds: number, rate: number) {
    const offset = this.value - this.target;
    if (offset === 0 && this.velocity === 0) return;
    const decay = Math.exp(-rate * seconds);
    const impulse = this.velocity + rate * offset;
    this.value = this.target + (offset + impulse * seconds) * decay;
    this.velocity = (this.velocity - rate * impulse * seconds) * decay;
    if (
      Math.abs(this.value - this.target) < 0.0004 &&
      Math.abs(this.velocity) < 0.0015
    )
      this.snap(this.target);
  }
}

class FormationLayer {
  readonly growth: DampedValue;
  readonly departure: DampedValue;

  constructor(visible: boolean) {
    this.growth = new DampedValue(Number(visible));
    this.departure = new DampedValue(Number(!visible));
  }

  // Reserve the quiet tail for the last glints. Once it is fully dark,
  // another switch can start a fresh bud while the other layer is settling.
  get release() {
    return Math.min(1, this.departure.value / 0.96);
  }

  show(visible: boolean, animate: boolean) {
    if (!animate) {
      this.growth.snap(Number(visible));
      this.departure.snap(Number(!visible));
      return;
    }
    if (visible && this.release === 1) {
      // Reset a completely invisible silhouette before planting the next one.
      this.growth.snap(0);
      this.departure.snap(0);
    }
    if (visible) this.growth.target = 1;
    this.departure.target = Number(!visible);
  }
}

export class ParticleMotion {
  readonly ltr: FormationLayer;
  readonly rtl: FormationLayer;
  readonly turn: DampedValue;

  constructor(rtl: boolean) {
    this.ltr = new FormationLayer(!rtl);
    this.rtl = new FormationLayer(rtl);
    this.turn = new DampedValue(Number(rtl));
  }

  setDirection(rtl: boolean, animate: boolean) {
    if (animate && this.turn.target === Number(rtl)) return;
    this.ltr.show(!rtl, animate);
    this.rtl.show(rtl, animate);
    if (animate) this.turn.target = Number(rtl);
    else this.turn.snap(Number(rtl));
  }

  advance(seconds: number) {
    // A long layout or background-tab frame should never skip the unfurling.
    const dt = Math.min(seconds, 1 / 24);
    this.turn.advance(dt, 3.65);
    this.ltr.growth.advance(dt, 2.45);
    this.rtl.growth.advance(dt, 2.45);
    this.ltr.departure.advance(dt, 2.15);
    this.rtl.departure.advance(dt, 2.15);
  }

  get angle() {
    return this.turn.value * Math.PI;
  }
}
