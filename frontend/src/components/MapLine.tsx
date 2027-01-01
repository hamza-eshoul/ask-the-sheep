import { keyframes } from '@emotion/react';
import styled from '@emotion/styled';
import { MapGeometry } from '@/components/MapGeometry';
import type { ServicePoint } from '@/services/serviceCatalog.service';
import { COLORS } from '@/theme';

interface MapLineProps {
  point: ServicePoint;
  points: ServicePoint[];
  variant: 'idle' | 'match' | 'trail';
  drawn?: number;
}

export function MapLine({ point, points, variant, drawn = 1 }: MapLineProps) {
  const { from, to } = MapGeometry.line(point, points);
  const radius = variant === 'idle' ? 5.5 : 8;
  const trail =
    variant === 'trail' ? { strokeDashoffset: 1 - drawn } : undefined;

  return (
    <Group data-variant={variant} data-branch={!point.parentId}>
      <path
        d={`M${from.x},${from.y} L${to.x},${to.y}`}
        pathLength={1}
        style={trail}
      />
      <circle cx={from.x} cy={from.y} r={radius} />
      {drawn === 1 && <circle cx={to.x} cy={to.y} r={radius} />}
    </Group>
  );
}

const draw = keyframes`
  from { stroke-dashoffset: 1; }
  to { stroke-dashoffset: 0; }
`;

const appear = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const Group = styled.g`
  path {
    stroke: ${COLORS.accent};
    stroke-width: 6;
    stroke-dasharray: 1;
  }

  circle {
    fill: ${COLORS.accent};
  }

  &[data-variant='idle'] path {
    stroke: ${COLORS.line};
    stroke-width: 3;
    animation: ${draw} 450ms 400ms ease-out backwards;
  }

  &[data-variant='idle'][data-branch='true'] path {
    animation-delay: 0ms;
  }

  &[data-variant='idle'] circle {
    fill: ${COLORS.line};
    animation: ${appear} 300ms 500ms ease-out backwards;
  }

  &[data-variant='match'] path {
    animation: ${draw} 450ms ease-out backwards;
  }
`;
