import {
  MAP_CENTER,
  MAP_LAYOUT,
  type MapPosition,
} from '@/components/mapLayout';
import type { ServicePoint } from '@/services/serviceCatalog.service';

interface HalfSize {
  width: number;
  height: number;
}

interface Line {
  from: MapPosition;
  to: MapPosition;
}

const SERVICE_CHARACTER_WIDTH = 11.6;
const BRANCH_CHARACTER_WIDTH = 12.8;
const PLATE_PADDING = { x: 10, y: 6 };
const LINE_GAP = 11;
const SHEEP_HALF_SIZE: HalfSize = { width: 106, height: 98 };
const HOP_RATIO = 0.3;

export const LABEL_LINE_HEIGHT = 22;

export class MapGeometry {
  static labelLines({ id, name }: ServicePoint): string[] {
    if (!MAP_LAYOUT[id]?.wraps) return [name];
    const lastSpace = name.lastIndexOf(' ');
    return [name.slice(0, lastSpace + 1), name.slice(lastSpace + 1)];
  }

  static plate(point: ServicePoint): HalfSize {
    const lines = MapGeometry.labelLines(point);
    const characters = Math.max(...lines.map((line) => line.trim().length));
    const characterWidth = point.parentId
      ? SERVICE_CHARACTER_WIDTH
      : BRANCH_CHARACTER_WIDTH;

    return {
      width: (characters * characterWidth) / 2 + PLATE_PADDING.x,
      height: (lines.length * LABEL_LINE_HEIGHT) / 2 + PLATE_PADDING.y,
    };
  }

  static line(point: ServicePoint, points: ServicePoint[]): Line {
    const parent = points.find(({ id }) => id === point.parentId);
    const start = MapGeometry.centre(parent);
    const end = MapGeometry.centre(point);
    const startSize = parent ? MapGeometry.plate(parent) : SHEEP_HALF_SIZE;

    return {
      from: MapGeometry.edgeTowards(start, startSize, end),
      to: MapGeometry.edgeTowards(end, MapGeometry.plate(point), start),
    };
  }

  static standingPlace(point: ServicePoint): MapPosition {
    const { x, y } = MapGeometry.centre(point);
    return { x, y: y - MapGeometry.plate(point).height };
  }

  static positionAt(
    point: ServicePoint,
    points: ServicePoint[],
    progress: number,
  ): MapPosition {
    const { from, to } = MapGeometry.line(point, points);
    if (progress > 1) {
      const place = MapGeometry.standingPlace(point);
      return MapGeometry.hop(to, place, progress - 1);
    }

    const approach = MapGeometry.approachShare(point, points);
    if (progress >= approach) {
      const share = (progress - approach) / (1 - approach);
      return MapGeometry.between(from, to, share);
    }

    const start = MapGeometry.approachStart(point, points);
    const share = progress / approach;
    return point.parentId
      ? MapGeometry.hop(start, from, share)
      : MapGeometry.between(start, from, share);
  }

  static litShare(
    point: ServicePoint,
    points: ServicePoint[],
    progress: number,
  ): number {
    const approach = MapGeometry.approachShare(point, points);
    return Math.min(1, Math.max(0, (progress - approach) / (1 - approach)));
  }

  private static approachStart(
    point: ServicePoint,
    points: ServicePoint[],
  ): MapPosition {
    const parent = points.find(({ id }) => id === point.parentId);
    return parent ? MapGeometry.line(parent, points).to : MAP_CENTER;
  }

  private static approachShare(
    point: ServicePoint,
    points: ServicePoint[],
  ): number {
    const { from, to } = MapGeometry.line(point, points);
    const start = MapGeometry.approachStart(point, points);
    const approach = Math.hypot(from.x - start.x, from.y - start.y);
    return approach / (approach + Math.hypot(to.x - from.x, to.y - from.y));
  }

  private static centre(point: ServicePoint | undefined): MapPosition {
    return (point && MAP_LAYOUT[point.id]) ?? MAP_CENTER;
  }

  private static edgeTowards(
    centre: MapPosition,
    size: HalfSize,
    target: MapPosition,
  ): MapPosition {
    const share = Math.min(
      (size.width + LINE_GAP) / Math.abs(target.x - centre.x),
      (size.height + LINE_GAP) / Math.abs(target.y - centre.y),
    );
    return MapGeometry.between(centre, target, share);
  }

  private static hop(
    from: MapPosition,
    to: MapPosition,
    share: number,
  ): MapPosition {
    const { x, y } = MapGeometry.between(from, to, share);
    const height = Math.hypot(to.x - from.x, to.y - from.y) * HOP_RATIO;
    return { x, y: y - Math.sin(Math.PI * share) * height };
  }

  private static between(
    from: MapPosition,
    to: MapPosition,
    share: number,
  ): MapPosition {
    return {
      x: from.x + (to.x - from.x) * share,
      y: from.y + (to.y - from.y) * share,
    };
  }
}
