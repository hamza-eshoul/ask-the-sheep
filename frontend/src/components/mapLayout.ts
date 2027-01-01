export interface MapPosition {
  x: number;
  y: number;
}

interface PointLayout extends MapPosition {
  wraps?: true;
}

export const MAP_VIEW = { width: 1400, height: 690 };

export const MAP_CENTER: MapPosition = { x: 700, y: 385 };

export const MAP_LAYOUT: Record<string, PointLayout> = {
  'market-access': { x: 660, y: 186, wraps: true },
  research: { x: 435, y: 104 },
  'business-planning': { x: 652, y: 66, wraps: true },
  channels: { x: 890, y: 104 },
  'entrepreneurial-finance': { x: 1030, y: 322, wraps: true },
  valuations: { x: 990, y: 210 },
  issuance: { x: 1210, y: 210 },
  'venture-capital': { x: 1285, y: 92, wraps: true },
  'private-placements': { x: 1318, y: 312, wraps: true },
  'mergers-and-acquisitions': { x: 1205, y: 440, wraps: true },
  talents: { x: 965, y: 540 },
  'technical-recruiting': { x: 1180, y: 596, wraps: true },
  'global-mobility': { x: 995, y: 656, wraps: true },
  operations: { x: 425, y: 535 },
  'intellectual-property': { x: 190, y: 596, wraps: true },
  'dispute-resolution': { x: 385, y: 656, wraps: true },
  'fiduciary-management': { x: 370, y: 332, wraps: true },
  'fractional-cfo': { x: 205, y: 222 },
  administration: { x: 125, y: 332 },
  compliance: { x: 185, y: 448 },
};
