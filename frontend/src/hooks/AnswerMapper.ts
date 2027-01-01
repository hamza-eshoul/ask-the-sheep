import type { Answer, AnswerItem } from '@/components/AnswerPanel';
import type {
  MatchSource,
  SourcedMatchResult,
} from '@/hooks/useFindMatches.mutation';
import type { ServicePoint } from '@/services/serviceCatalog.service';

const SOURCE_LABELS: Record<MatchSource, string> = {
  example: 'Saved example',
  ai: 'Suggested by AI',
};

export class AnswerMapper {
  static toAnswer(
    points: ServicePoint[],
    selectedId: string,
    result: SourcedMatchResult | undefined,
  ): Answer {
    if (result?.matches[0]?.serviceId !== selectedId) {
      return {
        sourceLabel: null,
        rankedIds: [],
        items: AnswerMapper.toItems(points, selectedId),
      };
    }

    return {
      sourceLabel: SOURCE_LABELS[result.source],
      rankedIds: result.matches.map(({ serviceId }) => serviceId),
      items: result.matches.flatMap(({ serviceId, reason }) =>
        AnswerMapper.toItems(points, serviceId, reason),
      ),
    };
  }

  static toSpeech({ sourceLabel, items }: Answer): string {
    const sentences = items.map(({ name, text }) => `${name}. ${text}`);
    if (!sourceLabel) return sentences.join(' ');
    return [`${sourceLabel}.`, ...sentences].join(' ');
  }

  private static toItems(
    points: ServicePoint[],
    serviceId: string,
    reason?: string,
  ): AnswerItem[] {
    const point = points.find(({ id }) => id === serviceId);
    if (!point) return [];

    const parent = points.find(({ id }) => id === point.parentId);
    return [
      {
        id: point.id,
        name: point.name,
        branchName: parent?.name ?? null,
        text: reason ?? point.description,
      },
    ];
  }
}
