import { useEffect, useEffectEvent, useState } from 'react';
import { useSearchParams } from 'react-router';
import { PointState } from '@/components/PointState';
import { AnswerMapper } from '@/hooks/AnswerMapper';
import type { SourcedMatchResult } from '@/hooks/useFindMatches.mutation';
import type { ServicePoint } from '@/services/serviceCatalog.service';

interface NeedSearch {
  result: SourcedMatchResult | undefined;
  isThinking: boolean;
  cancel: () => void;
}

export function useServiceSelection(
  points: ServicePoint[] = [],
  search: NeedSearch,
) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [arrivedId, setArrivedId] = useState<string | null>(null);

  const urlId = searchParams.get('service');
  const isKnown = points.some(({ id }) => id === urlId);
  const selectedId = isKnown && !search.isThinking ? urlId : null;
  const hasArrived = selectedId !== null && arrivedId === selectedId;
  const answer = selectedId
    ? AnswerMapper.toAnswer(points, selectedId, search.result)
    : null;
  const spokenAnswer =
    hasArrived && answer ? AnswerMapper.toSpeech(answer) : '';

  const select = (serviceId: string) => setSearchParams({ service: serviceId });

  const clear = () => {
    if (urlId !== null) setSearchParams({});
  };

  const close = () => {
    search.cancel();
    clear();
    if (selectedId) PointState.element(selectedId)?.focus();
  };

  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === 'Escape' && !event.isComposing) close();
  });

  useEffect(() => {
    if (!hasArrived) return;
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [hasArrived]);

  return {
    selectedId,
    hasArrived,
    answer,
    spokenAnswer,
    select,
    clear,
    close,
    setArrivedId,
  };
}
