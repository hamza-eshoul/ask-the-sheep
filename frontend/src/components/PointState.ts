import type { ServicePoint } from '@/services/serviceCatalog.service';

export class PointState {
  static elementId(pointId: string): string {
    return `point-${pointId}`;
  }

  static element(pointId: string): HTMLElement | null {
    return document.getElementById(PointState.elementId(pointId));
  }

  static describe(
    { id, name }: ServicePoint,
    selectedId: string | null,
    rankedIds: string[],
  ) {
    const isSelected = id === selectedId;
    const isMatch = rankedIds.includes(id);
    const rank =
      isMatch && rankedIds.length > 1 ? rankedIds.indexOf(id) + 1 : null;

    return {
      isSelected,
      isLit: isSelected || isMatch,
      rank,
      label: rank
        ? `${rank} ${name}, match ${rank} of ${rankedIds.length}`
        : undefined,
    };
  }
}
