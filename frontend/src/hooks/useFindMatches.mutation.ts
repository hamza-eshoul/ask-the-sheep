import { useMutation } from '@tanstack/react-query';
import { useRef } from 'react';
import { SAVED_EXAMPLES } from '@/hooks/savedExamples';
import matchService, { type MatchResult } from '@/services/match.service';

export type MatchSource = 'example' | 'ai';

export interface SourcedMatchResult extends MatchResult {
  source: MatchSource;
}

const MIN_SEARCHING_MS = 600;

export function useFindMatchesMutation() {
  const request = useRef<AbortController>(null);

  const search = useMutation({
    mutationFn: async (need: string) => {
      request.current?.abort();
      request.current = new AbortController();
      const sheepHasLookedAround = new Promise((resolve) =>
        setTimeout(resolve, MIN_SEARCHING_MS),
      );

      try {
        return await findMatches(need, request.current.signal);
      } finally {
        await sheepHasLookedAround;
      }
    },
    networkMode: 'always',
    retry: false,
  });

  const reset = () => {
    request.current?.abort();
    search.reset();
  };

  return { ...search, reset };
}

async function findMatches(
  need: string,
  signal: AbortSignal,
): Promise<SourcedMatchResult> {
  const example = SAVED_EXAMPLES.find((saved) => saved.need === need);
  if (example) return { matches: example.matches, source: 'example' };

  const { matches } = await matchService.findMatches(need, signal);
  return { matches, source: 'ai' };
}
