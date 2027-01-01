import { useEffect, useEffectEvent, useState } from 'react';
import { useFindMatchesMutation } from '@/hooks/useFindMatches.mutation';
import { MatchError, type MatchErrorCode } from '@/services/match.service';

interface SubmitCallbacks {
  onStart: () => void;
  onFound: (bestServiceId: string) => void;
}

const MAX_NEED_LENGTH = 300;

const ERROR_MESSAGES: Record<MatchErrorCode, string> = {
  invalid_need: 'Please describe your need in 1 to 300 characters.',
  visitor_limit:
    'You have reached the limit for now. Please try again later, or explore the map.',
  busy: 'The service is busy. Please try again in a minute.',
  daily_limit: "Today's limit has been reached. You can still explore the map.",
  ai_unavailable:
    'Suggestions are unavailable right now. You can still explore the map.',
};

export function useNeedSearch() {
  const [need, setNeed] = useState('');
  const [invalidMessage, setInvalidMessage] = useState<string | null>(null);
  const search = useFindMatchesMutation();
  const errorCode = getErrorCode(search.error);

  const changeNeed = (nextNeed: string) => {
    setNeed(nextNeed);
    setInvalidMessage(null);
  };

  const submit = (
    submittedNeed: string,
    { onStart, onFound }: SubmitCallbacks,
  ) => {
    const trimmedNeed = submittedNeed.trim();
    const problem = findProblem(trimmedNeed);
    setNeed(submittedNeed);
    setInvalidMessage(problem);
    if (problem) return dropUnanswered();

    onStart();
    search.mutate(trimmedNeed, {
      onSuccess: ({ matches: [best] }) => {
        if (best) onFound(best.serviceId);
      },
    });
  };

  const startOver = () => {
    setInvalidMessage(null);
    search.reset();
  };

  const dropUnanswered = () => {
    if (!search.data?.matches.length) search.reset();
  };

  const handleHistoryMove = useEffectEvent(() => {
    setInvalidMessage(null);
    dropUnanswered();
  });

  useEffect(() => {
    window.addEventListener('popstate', handleHistoryMove);
    return () => window.removeEventListener('popstate', handleHistoryMove);
  }, []);

  const searchMessage = () => {
    if (search.isPending) return 'Looking for a matching service';
    if (errorCode) return ERROR_MESSAGES[errorCode];
    if (search.data?.matches.length === 0) {
      return 'No matching service found. Try rephrasing, or explore the map.';
    }
    return null;
  };

  return {
    need,
    result: search.data,
    message: invalidMessage ?? searchMessage(),
    isInvalid: invalidMessage !== null || errorCode === 'invalid_need',
    isThinking: search.isPending,
    changeNeed,
    submit,
    startOver,
    cancel: search.reset,
  };
}

function findProblem(trimmedNeed: string): string | null {
  if (!trimmedNeed) return 'Please describe what you need.';
  if (trimmedNeed.length <= MAX_NEED_LENGTH) return null;
  return `Please use ${MAX_NEED_LENGTH} characters or fewer. You have used ${trimmedNeed.length}.`;
}

function getErrorCode(error: Error | null): MatchErrorCode | null {
  if (!error) return null;
  return error instanceof MatchError ? error.code : 'ai_unavailable';
}
