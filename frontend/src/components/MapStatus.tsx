import { keyframes } from '@emotion/react';
import styled from '@emotion/styled';
import { MAP_CENTER, MAP_LAYOUT, MAP_VIEW } from '@/components/mapLayout';
import { COLORS } from '@/theme';

const PLACEHOLDER_ROWS = ['62%', '78%', '48%', '56%', '72%'];

export function MapPlaceholder({ isDesktop }: { isDesktop: boolean }) {
  if (isDesktop) {
    return (
      <PlaceholderMap
        viewBox={`0 0 ${MAP_VIEW.width} ${MAP_VIEW.height}`}
        role="img"
        aria-label="Loading the map"
      >
        <circle cx={MAP_CENTER.x} cy={MAP_CENTER.y} r="70" />
        {Object.entries(MAP_LAYOUT).map(([id, { x, y }]) => (
          <rect key={id} x={x - 55} y={y - 9} width="110" height="18" />
        ))}
      </PlaceholderMap>
    );
  }

  return (
    <PlaceholderList role="img" aria-label="Loading the map">
      {PLACEHOLDER_ROWS.map((width) => (
        <Bar key={width} style={{ width }} />
      ))}
    </PlaceholderList>
  );
}

export function MapLoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <LoadError role="alert">
      <p>The map could not be loaded.</p>
      <RetryButton type="button" onClick={onRetry}>
        Try again
      </RetryButton>
    </LoadError>
  );
}

const pulse = keyframes`
  50% { opacity: 0.45; }
`;

const PlaceholderMap = styled.svg`
  display: block;
  width: 100%;
  max-height: calc(100dvh - 309px);
  fill: ${COLORS.hairline};
  animation: ${pulse} 1.6s ease-in-out infinite;
`;

const PlaceholderList = styled.div`
  display: grid;
  gap: 32px;
  padding: 24px 0;
`;

const Bar = styled.span`
  height: 18px;
  background: ${COLORS.hairline};
  animation: ${pulse} 1.6s ease-in-out infinite;
`;

const LoadError = styled.div`
  padding: 40px 0;
  text-align: center;
  color: ${COLORS.ink};
`;

const RetryButton = styled.button`
  min-height: 48px;
  padding: 0 20px;
  border: 0;
  background: ${COLORS.ink};
  font: inherit;
  font-weight: 600;
  color: ${COLORS.surface};
  cursor: pointer;

  &:hover {
    background: ${COLORS.accent};
    color: ${COLORS.ink};
  }

  &:focus-visible {
    outline: 3px solid ${COLORS.accentText};
    outline-offset: 2px;
  }
`;
