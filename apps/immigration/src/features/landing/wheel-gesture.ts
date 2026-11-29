export type WheelSample = { delta: number; time: number; mode: number };
export type GestureDecision = { fresh: boolean; step: -1 | 0 | 1 };
// Pixel-mode wheel events have no standard gesture-end event. A burst owns one
// page turn until silence, a deliberate reversal, or a confirmed new push after
// substantial deceleration. Animation state is deliberately absent from this model.
export class WheelGesture {
  private lastTime = -Infinity;
  private last = 0;
  private peak = 0;
  private floor = Infinity;
  private decays = 0;
  private coasted = false;
  private candidate = 0;
  private candidateAt = 0;
  private candidateSamples = 0;
  private candidateTravel = 0;
  private reverseTravel = 0;
  private reverseSamples = 0;
  private direction = 0;
  private travel = 0;
  private spent = false;
  reset() {
    this.lastTime = -Infinity;
    this.last = 0;
    this.peak = 0;
    this.floor = Infinity;
    this.decays = 0;
    this.coasted = false;
    this.candidate = 0;
    this.candidateSamples = 0;
    this.candidateTravel = 0;
    this.reverseTravel = 0;
    this.reverseSamples = 0;
    this.direction = 0;
    this.travel = 0;
    this.spent = false;
  }
  feed({ delta, time, mode }: WheelSample): GestureDecision {
    if (!Number.isFinite(delta) || !Number.isFinite(time) || delta === 0)
      return { fresh: false, step: 0 };
    if (time < this.lastTime) return { fresh: false, step: 0 };
    const magnitude = Math.abs(delta);
    const sign = Math.sign(delta);
    const gap = time - this.lastTime;
    let priorTravel = 0;
    let fresh = gap >= 260 || (mode !== 0 && gap >= 45);
    if (!fresh && this.spent && sign !== this.direction) {
      this.reverseTravel += magnitude;
      this.reverseSamples++;
      fresh = this.reverseSamples >= 2 && this.reverseTravel >= 24;
      if (fresh) priorTravel = sign * (this.reverseTravel - magnitude);
    } else if (sign === this.direction) {
      this.reverseTravel = 0;
      this.reverseSamples = 0;
    }
    if (!fresh && this.spent && sign === this.direction && this.coasted) {
      const threshold = Math.max(
        18,
        Math.min(24, this.peak * 0.24),
        this.floor * 2.4,
      );
      if (
        this.candidate > 0 &&
        time - this.candidateAt <= 90 &&
        magnitude >= Math.max(12, this.candidate * 0.8)
      ) {
        this.candidateSamples++;
        this.candidateTravel += magnitude;
        fresh =
          (this.candidateSamples >= 2 &&
            magnitude >= this.candidate * 1.2 &&
            this.candidateTravel >= 42) ||
          (this.candidateSamples >= 3 &&
            magnitude >= this.candidate &&
            this.candidateTravel >= 48);
      } else if (
        magnitude >= threshold &&
        magnitude >= this.last * 1.2 &&
        magnitude - this.last >= 3
      ) {
        this.candidate = magnitude;
        this.candidateAt = time;
        this.candidateSamples = 1;
        this.candidateTravel = magnitude;
      } else {
        this.candidate = 0;
        this.candidateSamples = 0;
        this.candidateTravel = 0;
      }
    }

    if (fresh) {
      this.travel = priorTravel;
      this.spent = false;
      this.direction = sign;
      this.peak = magnitude;
      this.floor = magnitude;
      this.decays = 0;
      this.coasted = false;
      this.candidate = 0;
      this.candidateSamples = 0;
      this.candidateTravel = 0;
      this.reverseTravel = 0;
      this.reverseSamples = 0;
    } else if (sign === this.direction) {
      if (magnitude < this.last) {
        this.decays++;
        this.floor = Math.min(this.floor, magnitude);
      }
      if (magnitude > this.peak) {
        this.peak = magnitude;
        this.floor = magnitude;
        this.decays = 0;
      }
      if (this.decays >= 3 && magnitude <= this.peak * 0.35)
        this.coasted = true;
    }
    this.last = magnitude;
    this.lastTime = time;
    if (this.spent) return { fresh, step: 0 };
    this.travel += delta;
    if (Math.abs(this.travel) < 18) return { fresh, step: 0 };
    this.spent = true;
    return { fresh, step: Math.sign(this.travel) as -1 | 1 };
  }
}
