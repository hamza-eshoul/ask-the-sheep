import { isAxiosError, isCancel } from 'axios';
import apiClient from '@/services/apiClient';

export interface ServiceMatch {
  serviceId: string;
  reason: string;
}

export interface MatchResult {
  matches: ServiceMatch[];
}

export type MatchErrorCode =
  'invalid_need' | 'visitor_limit' | 'busy' | 'daily_limit' | 'ai_unavailable';

export class MatchError extends Error {
  readonly code: MatchErrorCode;

  constructor(code: MatchErrorCode) {
    super(code);
    this.code = code;
  }
}

const ERROR_CODES = new Map<unknown, MatchErrorCode>([
  [422, 'invalid_need'],
  ['invalid_need', 'invalid_need'],
  ['visitor_limit', 'visitor_limit'],
  ['busy', 'busy'],
  ['daily_limit', 'daily_limit'],
  ['ai_unavailable', 'ai_unavailable'],
]);

class MatchService {
  async findMatches(need: string, signal?: AbortSignal): Promise<MatchResult> {
    try {
      const { data } = await apiClient.post<MatchResult>(
        '/matches',
        { need },
        { signal },
      );
      return data;
    } catch (error) {
      if (isCancel(error)) throw error;
      throw this.toMatchError(error);
    }
  }

  private toMatchError(error: unknown): MatchError {
    const response = isAxiosError(error) ? error.response : undefined;
    const reported = response?.data?.code ?? response?.status;
    return new MatchError(ERROR_CODES.get(reported) ?? 'ai_unavailable');
  }
}

export default new MatchService();
