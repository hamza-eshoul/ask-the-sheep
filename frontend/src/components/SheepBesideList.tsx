import styled from '@emotion/styled';
import {
  type RefObject,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { Sheep } from '@/components/Sheep';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { REDUCED_MOTION_QUERY } from '@/theme';

interface SheepBesideListProps {
  frameRef: RefObject<HTMLElement | null>;
  homeRef: RefObject<HTMLElement | null>;
  selectedRowRef: RefObject<HTMLElement | null>;
  targetId: string | null;
  isThinking: boolean;
  onArrivalChange: (arrivedId: string | null) => void;
}

interface Position {
  x: number;
  y: number;
}

const SHEEP_WIDTH = 64;
const SHEEP_HEIGHT = 56;
const HOME_INSET = 12;
const RUN_MS = 850;
const MAX_RUN_MS = 1600;

export function SheepBesideList({
  frameRef,
  homeRef,
  selectedRowRef,
  targetId,
  isThinking,
  onArrivalChange,
}: SheepBesideListProps) {
  const prefersReducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const [position, setPosition] = useState<Position>();
  const [isRunning, setIsRunning] = useState(false);
  const latestPosition = useRef<Position>(undefined);
  const settledId = useRef<string | null>(undefined);
  const reportArrival = useEffectEvent(onArrivalChange);
  const restingMood = isThinking ? 'searching' : 'idle';

  const scrollToRow = useEffectEvent(() => {
    selectedRowRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  });

  useLayoutEffect(() => {
    if (targetId) scrollToRow();
  }, [targetId]);

  useLayoutEffect(() => {
    const container = frameRef.current;
    const place = targetId ? selectedRowRef.current : homeRef.current;
    if (!container || !place) return;

    const containerTop = () => container.getBoundingClientRect().top;

    const destination = (): Position => {
      const frame = container.getBoundingClientRect();
      const box = place.getBoundingClientRect();
      const inset = targetId ? 0 : HOME_INSET;
      const feet = targetId ? box.bottom - 2 : box.top + 2;
      return {
        x: box.right - frame.left - SHEEP_WIDTH - inset,
        y: feet - frame.top - SHEEP_HEIGHT,
      };
    };

    const moveTo = (next: Position) => {
      latestPosition.current = next;
      setPosition(next);
    };

    const settle = () => {
      settledId.current = targetId;
      moveTo(destination());
      setIsRunning(false);
      reportArrival(targetId);
    };

    const observer = new ResizeObserver(() => {
      if (settledId.current === targetId) moveTo(destination());
    });
    observer.observe(container);

    const start = latestPosition.current;
    if (prefersReducedMotion || !start || settledId.current === targetId) {
      settle();
      return () => observer.disconnect();
    }

    settledId.current = undefined;
    setIsRunning(true);
    reportArrival(null);

    const startTop = keepOnScreen(start.y + containerTop());
    const startedAt = performance.now();
    let request = requestAnimationFrame(function step(now) {
      const elapsed = Math.max(0, now - startedAt);
      const end = destination();
      const top = containerTop();
      const endTop = end.y + top;
      const isLate = elapsed >= MAX_RUN_MS;
      const canSettle = !targetId || isLate || endTop === keepOnScreen(endTop);
      if (elapsed >= RUN_MS && canSettle) return settle();

      const time = Math.min(1, elapsed / RUN_MS);
      const share = (1 - Math.cos(Math.PI * time)) / 2;
      const currentTop = startTop + (endTop - startTop) * share;
      moveTo({
        x: start.x + (end.x - start.x) * share,
        y: (targetId ? keepOnScreen(currentTop) : currentTop) - top,
      });
      request = requestAnimationFrame(step);
    });

    return () => {
      observer.disconnect();
      cancelAnimationFrame(request);
    };
  }, [frameRef, homeRef, selectedRowRef, targetId, prefersReducedMotion]);

  if (!position) return null;

  return (
    <Figure
      viewBox="-64 -106 128 110"
      width={SHEEP_WIDTH}
      height={SHEEP_HEIGHT}
      style={{ transform: `translate(${position.x}px, ${position.y}px)` }}
    >
      <Sheep mood={isRunning ? 'running' : restingMood} facing={-1} />
    </Figure>
  );
}

function keepOnScreen(top: number): number {
  return Math.max(0, Math.min(top, window.innerHeight - SHEEP_HEIGHT));
}

const Figure = styled.svg`
  position: absolute;
  top: 0;
  left: 0;
  z-index: 3;
  pointer-events: none;
`;
