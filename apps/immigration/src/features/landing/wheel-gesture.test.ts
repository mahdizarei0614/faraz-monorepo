import { expect, it } from 'vitest';
import { WheelGesture } from './wheel-gesture';
function burst(
  gesture: WheelGesture,
  values: number[],
  start = 0,
  gap = 16,
  mode = 0,
) {
  return values.flatMap((delta, index) => {
    const result = gesture.feed({ delta, time: start + index * gap, mode });
    return result.step ? [result.step] : [];
  });
}
it('consumes one long pixel-mode swipe, including regular 100 ms gaps', () => {
  const gesture = new WheelGesture();
  expect(burst(gesture, Array(25).fill(100), 0, 100)).toEqual([1]);
});
it('does not turn extra pages for deceleration, small late bumps, or a two-sample batching spike', () => {
  const gesture = new WheelGesture();
  expect(
    burst(
      gesture,
      [15, 40, 100, 75, 49, 25, 12, 6, 3, 14, 7, 16, 4, 32, 30, 22, 5, 2],
    ),
  ).toEqual([1]);
});
it('accepts three separate swipes without any animation-completion lock', () => {
  const gesture = new WheelGesture();
  expect(
    [0, 320, 640].flatMap((time) => burst(gesture, [12, 24, 42], time)),
  ).toEqual([1, 1, 1]);
});
it('recognizes a strong new push while the old gesture is coasting', () => {
  const gesture = new WheelGesture();
  expect(burst(gesture, [20, 50, 80, 55, 30, 15, 6, 3, 4, 28, 50])).toEqual([
    1, 1,
  ]);
});
it('recognizes a gentle rising new push without dropping its first samples', () => {
  const gesture = new WheelGesture();
  expect(burst(gesture, [20, 40, 25, 13, 5, 2, 18, 20, 25])).toEqual([1, 1]);
});
it('requires a deliberate reversal rather than a single noisy negative sample', () => {
  const gesture = new WheelGesture();
  expect(burst(gesture, [24, 40, 25, 10, -3, 8, 5, -12, -12])).toEqual([1, -1]);
});
it('treats line-mode wheel detents as independent input, regardless of animation state', () => {
  expect(burst(new WheelGesture(), [24, 24, 24], 0, 70, 1)).toEqual([1, 1, 1]);
});
it('ignores old and invalid samples, and bounds a single huge delta to one turn', () => {
  const gesture = new WheelGesture();
  expect(gesture.feed({ delta: 2000, time: 200, mode: 0 }).step).toBe(1);
  expect(gesture.feed({ delta: 100, time: 100, mode: 0 }).step).toBe(0);
  expect(gesture.feed({ delta: NaN, time: 300, mode: 0 }).step).toBe(0);
});
