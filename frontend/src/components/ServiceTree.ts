import type { ServicePoint } from '@/services/serviceCatalog.service';

export class ServiceTree {
  static ancestry(
    pointId: string | null,
    points: ServicePoint[],
  ): ServicePoint[] {
    const point = points.find(({ id }) => id === pointId);
    if (!point) return [];
    return [...ServiceTree.ancestry(point.parentId, points), point];
  }
}
