import { describe, expect, it } from 'vitest';
import { MAP_LAYOUT } from '@/components/mapLayout';
import { SheepRoute } from '@/components/SheepRoute';
import { SERVICE_POINTS as points } from '@/testData/servicePoints';

const home = SheepRoute.rest(null, points);

describe('SheepRoute', () => {
  it('has a map position for every point', () => {
    expect(points).toHaveLength(20);
    expect(Object.keys(MAP_LAYOUT).toSorted()).toEqual(
      points.map(({ id }) => id).toSorted(),
    );
  });

  it('starts at the centre and ends beside the service', () => {
    const run = SheepRoute.plan(home, 'channels', points);
    const start = run.frameAt(0);

    expect([start.x, start.y]).toEqual([home.x, home.y]);
    expect(run.frameAt(1)).toEqual(SheepRoute.rest('channels', points));
  });

  it('lights the path only as far as the sheep has run', () => {
    const run = SheepRoute.plan(home, 'channels', points);
    const early = run.frameAt(0.3).lit;
    const late = run.frameAt(0.9).lit;

    expect(early['market-access']).toBeGreaterThan(0);
    expect(early['market-access']).toBeLessThan(1);
    expect(early['channels']).toBe(0);
    expect(late['market-access']).toBe(1);
    expect(late['channels']).toBeGreaterThan(0);
  });

  it('keeps a shared path lit when moving between neighbours', () => {
    const start = SheepRoute.rest('research', points);
    const middle = SheepRoute.plan(start, 'channels', points).frameAt(0.5);

    expect(middle.lit['market-access']).toBe(1);
    expect(middle.lit['research']).toBeUndefined();
  });

  it('never jumps, whatever the start and target', () => {
    const stops = [null, ...points.map(({ id }) => id)];

    for (const from of stops) {
      for (const to of stops) {
        const start = SheepRoute.rest(from, points);
        const run = SheepRoute.plan(start, to, points);
        let previous = start;

        for (let step = 0; step <= 200; step += 1) {
          const frame = run.frameAt(step / 200);
          const jump = Math.hypot(frame.x - previous.x, frame.y - previous.y);
          expect(jump, `${from} to ${to}`).toBeLessThan(15);
          previous = frame;
        }
      }
    }
  });

  it('continues from where it was when the target changes mid-run', () => {
    const interrupted = SheepRoute.plan(home, 'channels', points).frameAt(0.6);
    const next = SheepRoute.plan(interrupted, 'compliance', points).frameAt(0);

    expect(next.x).toBeCloseTo(interrupted.x);
    expect(next.y).toBeCloseTo(interrupted.y);
  });
});
