import styled from '@emotion/styled';
import { type ReactNode, useEffect, useEffectEvent, useRef } from 'react';
import { MAP_VIEW } from '@/components/mapLayout';
import { MapLine } from '@/components/MapLine';
import { MapPoint } from '@/components/MapPoint';
import { SheepOnMap } from '@/components/SheepOnMap';
import { ServiceTree } from '@/components/ServiceTree';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import type { ServicePoint } from '@/services/serviceCatalog.service';
import { MAP_FONT, REDUCED_MOTION_QUERY } from '@/theme';

interface ServiceMapProps {
  points: ServicePoint[];
  selectedId: string | null;
  hasArrived: boolean;
  rankedIds: string[];
  answerPanel: ReactNode;
  isThinking: boolean;
  onSelect: () => void;
  onArrivalChange: (arrivedId: string | null) => void;
}

export function ServiceMap({
  points,
  selectedId,
  hasArrived,
  rankedIds,
  answerPanel,
  isThinking,
  onSelect,
  onArrivalChange,
}: ServiceMapProps) {
  const otherMatchLines = new Set(
    rankedIds.slice(1).flatMap((id) => ServiceTree.ancestry(id, points)),
  );

  const centerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);

  const bringAnswerIntoView = useEffectEvent(() => {
    centerRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'nearest',
    });
  });

  useEffect(() => {
    if (hasArrived) bringAnswerIntoView();
  }, [hasArrived]);

  return (
    <Area>
      <Canvas
        viewBox={`0 0 ${MAP_VIEW.width} ${MAP_VIEW.height}`}
        role="group"
        aria-label="Map of services"
      >
        {points.map((point) => (
          <MapLine
            key={point.id}
            point={point}
            points={points}
            variant="idle"
          />
        ))}
        {[...otherMatchLines].map((point) => (
          <MapLine
            key={point.id}
            point={point}
            points={points}
            variant="match"
          />
        ))}
        <SheepOnMap
          points={points}
          targetId={selectedId}
          isThinking={isThinking}
          onArrivalChange={onArrivalChange}
        >
          {points.map((point) => (
            <MapPoint
              key={point.id}
              point={point}
              selectedId={selectedId}
              rankedIds={rankedIds}
              onSelect={onSelect}
            />
          ))}
        </SheepOnMap>
      </Canvas>
      <Center ref={centerRef}>{hasArrived && answerPanel}</Center>
    </Area>
  );
}

const Area = styled.div`
  position: relative;
  width: min(100%, calc((100dvh - 329px) * 2.029));
  min-width: 1200px;
  aspect-ratio: 1400 / 690;
  margin: 20px auto 0;
`;

const Canvas = styled.svg`
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
  font-family: ${MAP_FONT};
  font-weight: 700;
`;

const Center = styled.div`
  position: absolute;
  top: 31.5%;
  left: 50%;
  width: 28.5%;
  scroll-margin: 16px;
  transform: translateX(-50%);
`;
