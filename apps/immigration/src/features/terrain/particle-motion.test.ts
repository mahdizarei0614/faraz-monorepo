import { describe, expect, it } from 'vitest';
import { ParticleMotion } from './particle-motion';

function advanceFrames(motion: ParticleMotion, frames: number) {
  for (let frame = 0; frame < frames; frame++) motion.advance(1 / 60);
}

describe('particle language motion', () => {
  it('keeps the incoming and outgoing formations moving beyond the layout animation', () => {
    const motion = new ParticleMotion(true);
    motion.setDirection(false, true);
    advanceFrames(motion, 63);
    expect(motion.ltr.growth.value).toBeGreaterThan(0.5);
    expect(motion.ltr.growth.value).toBeLessThan(0.9);
    expect(motion.rtl.departure.value).toBeLessThan(0.9);
    advanceFrames(motion, 360);
    expect(motion.ltr.growth.value).toBe(1);
    expect(motion.rtl.departure.value).toBe(1);
    expect(motion.angle).toBe(0);
  });

  it('carries velocity through a reversal and retains both partial shapes', () => {
    const motion = new ParticleMotion(false);
    motion.setDirection(true, true);
    advanceFrames(motion, 30);
    const before = motion.angle;
    const growth = motion.rtl.growth.value;
    const departure = motion.ltr.departure.value;
    motion.setDirection(false, true);
    expect(motion.angle).toBe(before);
    expect(motion.rtl.growth.value).toBe(growth);
    expect(motion.ltr.departure.value).toBe(departure);
    motion.advance(1 / 240);
    expect(motion.angle).toBeGreaterThan(before);
    advanceFrames(motion, 60);
    expect(motion.angle).toBeLessThan(before);
  });

  it('sprouts again after the old layer becomes invisible', () => {
    const motion = new ParticleMotion(true);
    motion.setDirection(false, true);
    advanceFrames(motion, 155);
    expect(motion.rtl.release).toBe(1);
    expect(motion.rtl.departure.value).toBeLessThan(1);
    motion.setDirection(true, true);
    expect(motion.rtl.growth.value).toBe(0);
    expect(motion.rtl.release).toBe(0);
  });

  it('bounds a stalled frame and settles immediately for reduced motion', () => {
    const motion = new ParticleMotion(false);
    motion.setDirection(true, true);
    motion.advance(2);
    expect(motion.rtl.growth.value).toBeLessThan(0.02);
    motion.setDirection(true, false);
    expect(motion.angle).toBe(Math.PI);
    expect(motion.rtl.growth.value).toBe(1);
    expect(motion.ltr.departure.value).toBe(1);
    motion.setDirection(false, true);
    expect(motion.ltr.growth.value).toBe(0);
    advanceFrames(motion, 1);
    expect(motion.ltr.growth.value).toBeGreaterThan(0);
  });
});
