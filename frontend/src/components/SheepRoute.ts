import { MapGeometry } from '@/components/MapGeometry';
import { MAP_CENTER, type MapPosition } from '@/components/mapLayout';
import { ServiceTree } from '@/components/ServiceTree';
import type { ServicePoint } from '@/services/serviceCatalog.service';

export interface SheepFrame extends MapPosition {
  pointId: string | null;
  progress: number;
  scale: number;
  facing: 1 | -1;
  isRunning: boolean;
  lit: Record<string, number>;
}

interface RouteSegment {
  point: ServicePoint;
  from: number;
  to: number;
}

interface RouteSample extends MapPosition {
  progress: number;
  segment: number;
  distance: number;
}

export interface SheepRun {
  length: number;
  frameAt: (share: number) => SheepFrame;
}

const SAMPLES_PER_SEGMENT = 40;
const LINE_END = 1;
const ON_PLATE = 2;
const HOME_LIFT = 78;
const HOME_SCALE = 1.56;
const TRAVEL_SCALE = 0.62;

export class SheepRoute {
  static rest(targetId: string | null, points: ServicePoint[]): SheepFrame {
    const chain = ServiceTree.ancestry(targetId, points);
    const point = chain.at(-1);
    if (!point) {
      return {
        x: MAP_CENTER.x,
        y: MAP_CENTER.y + HOME_LIFT,
        scale: HOME_SCALE,
        pointId: null,
        progress: 0,
        facing: 1,
        isRunning: false,
        lit: {},
      };
    }

    const position = MapGeometry.standingPlace(point);
    return {
      ...position,
      pointId: point.id,
      progress: ON_PLATE,
      scale: TRAVEL_SCALE,
      facing: position.x < MAP_CENTER.x ? -1 : 1,
      isRunning: false,
      lit: Object.fromEntries(chain.map(({ id }) => [id, 1])),
    };
  }

  static plan(
    start: SheepFrame,
    targetId: string | null,
    points: ServicePoint[],
  ): SheepRun {
    const target = ServiceTree.ancestry(targetId, points);
    const segments = SheepRoute.segments(start, target, points);
    const samples = SheepRoute.sample(segments, points);
    const end = SheepRoute.rest(targetId, points);
    const length = samples.at(-1)?.distance ?? 0;

    const frameAt = (share: number): SheepFrame => {
      if (share >= 1 || length === 0) return end;

      const index = samples.findIndex(
        ({ distance }) => distance >= share * length,
      );
      const next = samples[index];
      const previous = samples[index - 1] ?? next;
      if (!next || !previous) return end;

      const gap = next.distance - previous.distance;
      const ratio = gap ? (share * length - previous.distance) / gap : 0;
      const mix = (from: number, to: number) => from + (to - from) * ratio;
      const progress =
        previous.segment === next.segment
          ? mix(previous.progress, next.progress)
          : next.progress;
      const settled = end.pointId ? 1 - (1 - share) ** 3 : share ** 3;
      const lift =
        (1 - settled) * SheepRoute.lift(start, points) +
        settled * SheepRoute.lift(end, points);
      const dx = next.x - previous.x;

      return {
        pointId: segments[next.segment]?.point.id ?? null,
        progress,
        x: mix(previous.x, next.x),
        y: mix(previous.y, next.y) + lift,
        scale: start.scale + (end.scale - start.scale) * settled,
        facing: Math.abs(dx) < 0.5 ? start.facing : dx < 0 ? -1 : 1,
        isRunning: true,
        lit: SheepRoute.litAt(
          target,
          segments,
          { segment: next.segment, progress },
          points,
        ),
      };
    };

    return { length, frameAt };
  }

  private static segments(
    start: SheepFrame,
    target: ServicePoint[],
    points: ServicePoint[],
  ): RouteSegment[] {
    const current = ServiceTree.ancestry(start.pointId, points);
    const split = target.findIndex((point, index) => point !== current[index]);
    const shared = split === -1 ? target.length : split;
    const forward = (from: number, first: number) =>
      target.slice(first).map((point, index, rest) => ({
        point,
        from: index === 0 ? from : 0,
        to: index === rest.length - 1 ? ON_PLATE : LINE_END,
      }));

    if (current.length > 0 && shared === current.length) {
      return forward(start.progress, shared - 1);
    }

    const backward = current
      .slice(shared)
      .map((point, index, rest) => ({
        point,
        from: index === rest.length - 1 ? start.progress : LINE_END,
        to: 0,
      }))
      .toReversed();

    if (target.length > 0 && shared === target.length) {
      return [...backward, ...forward(LINE_END, shared - 1)];
    }

    return [...backward, ...forward(0, shared)];
  }

  private static sample(
    segments: RouteSegment[],
    points: ServicePoint[],
  ): RouteSample[] {
    let distance = 0;
    let last: MapPosition | undefined;

    return segments.flatMap(({ point, from, to }, segment) =>
      Array.from({ length: SAMPLES_PER_SEGMENT + 1 }, (_, step) => {
        const progress = from + ((to - from) * step) / SAMPLES_PER_SEGMENT;
        const position = MapGeometry.positionAt(point, points, progress);
        distance += last
          ? Math.hypot(position.x - last.x, position.y - last.y)
          : 0;
        last = position;
        return { ...position, progress, segment, distance };
      }),
    );
  }

  private static litAt(
    target: ServicePoint[],
    segments: RouteSegment[],
    current: { segment: number; progress: number },
    points: ServicePoint[],
  ): Record<string, number> {
    return Object.fromEntries(
      target.map((point) => {
        const index = segments.findIndex((segment) => segment.point === point);
        const segment = segments[index];
        const isAlreadyLit =
          !segment || segment.from >= LINE_END || index < current.segment;
        if (isAlreadyLit) return [point.id, 1];

        const progress =
          index === current.segment ? current.progress : segment.from;
        return [point.id, MapGeometry.litShare(point, points, progress)];
      }),
    );
  }

  private static lift(frame: SheepFrame, points: ServicePoint[]): number {
    const point = points.find(({ id }) => id === frame.pointId);
    if (!point) return frame.y - MAP_CENTER.y;
    return frame.y - MapGeometry.positionAt(point, points, frame.progress).y;
  }
}
