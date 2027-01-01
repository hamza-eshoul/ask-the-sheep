import { useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import { SheepRoute } from '@/components/SheepRoute';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import type { ServicePoint } from '@/services/serviceCatalog.service';
import { REDUCED_MOTION_QUERY } from '@/theme';

const MS_PER_UNIT = 2.1;
const MIN_RUN_MS = 550;
const MAX_RUN_MS = 1500;

export function useSheepRun(
  targetId: string | null,
  points: ServicePoint[],
  onArrivalChange: (arrivedId: string | null) => void,
) {
  const prefersReducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const [frame, setFrame] = useState(() => SheepRoute.rest(targetId, points));
  const latestFrame = useRef(frame);
  const reportArrival = useEffectEvent(onArrivalChange);

  useLayoutEffect(() => {
    const show = (share: number) => {
      latestFrame.current = run.frameAt(share);
      setFrame(latestFrame.current);
    };
    const run = SheepRoute.plan(latestFrame.current, targetId, points);

    if (prefersReducedMotion || run.length === 0) {
      show(1);
      reportArrival(targetId);
      return;
    }

    reportArrival(null);
    const duration = Math.min(
      MAX_RUN_MS,
      Math.max(MIN_RUN_MS, run.length * MS_PER_UNIT),
    );
    const startedAt = performance.now();
    let request = requestAnimationFrame(function step(now) {
      const time = Math.min(1, Math.max(0, now - startedAt) / duration);
      show(-(Math.cos(Math.PI * time) - 1) / 2);
      if (time === 1) return reportArrival(targetId);
      request = requestAnimationFrame(step);
    });

    return () => cancelAnimationFrame(request);
  }, [targetId, points, prefersReducedMotion]);

  return frame;
}
