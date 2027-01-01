import styled from '@emotion/styled';
import type { ReactNode } from 'react';
import { MapLine } from '@/components/MapLine';
import { Sheep } from '@/components/Sheep';
import { useSheepRun } from '@/components/useSheepRun';
import type { ServicePoint } from '@/services/serviceCatalog.service';

interface SheepOnMapProps {
  children: ReactNode;
  points: ServicePoint[];
  targetId: string | null;
  isThinking: boolean;
  onArrivalChange: (arrivedId: string | null) => void;
}

export function SheepOnMap({
  children,
  points,
  targetId,
  isThinking,
  onArrivalChange,
}: SheepOnMapProps) {
  const frame = useSheepRun(targetId, points, onArrivalChange);
  const restingMood = isThinking ? 'searching' : 'idle';

  return (
    <>
      {points
        .filter(({ id }) => frame.lit[id])
        .map((point) => (
          <MapLine
            key={point.id}
            point={point}
            points={points}
            variant="trail"
            drawn={frame.lit[point.id]}
          />
        ))}
      {children}
      <Figure
        data-testid="sheep"
        transform={`translate(${frame.x} ${frame.y}) scale(${frame.scale})`}
      >
        <Sheep
          mood={frame.isRunning ? 'running' : restingMood}
          facing={frame.facing}
        />
      </Figure>
    </>
  );
}

const Figure = styled.g`
  pointer-events: none;
`;
