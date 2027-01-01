import { keyframes } from '@emotion/react';
import styled from '@emotion/styled';
import { Link } from 'react-router';
import { LABEL_LINE_HEIGHT, MapGeometry } from '@/components/MapGeometry';
import { MAP_CENTER, MAP_LAYOUT } from '@/components/mapLayout';
import { PointState } from '@/components/PointState';
import type { ServicePoint } from '@/services/serviceCatalog.service';
import { COLORS } from '@/theme';

interface MapPointProps {
  point: ServicePoint;
  selectedId: string | null;
  rankedIds: string[];
  onSelect: () => void;
}

const MIN_HIT_HEIGHT = 54;
const RANK_WIDTH = 26;
const HALF_SPACE = 2;

export function MapPoint({
  point,
  selectedId,
  rankedIds,
  onSelect,
}: MapPointProps) {
  const layout = MAP_LAYOUT[point.id];
  if (!layout) return null;

  const { isSelected, isLit, rank, label } = PointState.describe(
    point,
    selectedId,
    rankedIds,
  );
  const plate = MapGeometry.plate(point);
  const lines = MapGeometry.labelLines(point);
  const hitHeight = Math.max(MIN_HIT_HEIGHT, plate.height * 2);
  const rankX =
    layout.x < MAP_CENTER.x ? -plate.width - RANK_WIDTH : plate.width;

  return (
    <g transform={`translate(${layout.x} ${layout.y})`}>
      <PointLink
        id={PointState.elementId(point.id)}
        to={`?service=${point.id}`}
        onClick={onSelect}
        aria-current={isSelected || undefined}
        aria-label={label}
        data-lit={isLit}
        data-branch={!point.parentId}
      >
        <HitArea
          x={-plate.width}
          y={-hitHeight / 2}
          width={plate.width * 2}
          height={hitHeight}
        />
        <Plate
          className="plate"
          x={-plate.width}
          y={-plate.height}
          width={plate.width * 2}
          height={plate.height * 2}
        />
        {rank && (
          <>
            <rect
              x={rankX}
              y={-plate.height - 1.5}
              width={RANK_WIDTH}
              height={plate.height * 2 + 3}
            />
            <Rank x={rankX + RANK_WIDTH / 2 + HALF_SPACE} y={6}>
              {`${rank} `}
            </Rank>
          </>
        )}
        <Label className="label">
          {lines.map((line, index) => (
            <tspan
              key={line}
              x={line.endsWith(' ') ? HALF_SPACE : 0}
              y={(index - (lines.length - 1) / 2) * LABEL_LINE_HEIGHT + 7.5}
            >
              {line}
            </tspan>
          ))}
        </Label>
      </PointLink>
    </g>
  );
}

const appear = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const HitArea = styled.rect`
  fill: transparent;
`;

const Plate = styled.rect`
  fill: transparent;
  stroke: transparent;
  stroke-width: 3;
  transition: fill 150ms ease-out;
`;

const Rank = styled.text`
  fill: ${COLORS.surface};
  font-size: 17px;
  text-anchor: middle;
`;

const Label = styled.text`
  fill: ${COLORS.ink};
  font-size: 21px;
  letter-spacing: -0.02em;
  text-anchor: middle;
  text-transform: uppercase;
`;

const PointLink = styled(Link)`
  text-decoration: none;
  outline: none;
  animation: ${appear} 400ms 500ms ease-out backwards;

  &[data-branch='true'] .label {
    fill: ${COLORS.accentText};
    font-size: 23px;
  }

  &:hover .plate {
    stroke: ${COLORS.accent};
  }

  &[data-lit='true'] .plate {
    fill: ${COLORS.accent};
    stroke: ${COLORS.accent};
  }

  &[data-lit='true'] .label {
    fill: ${COLORS.ink};
  }

  &:focus-visible .plate {
    stroke: ${COLORS.ink};
  }
`;
