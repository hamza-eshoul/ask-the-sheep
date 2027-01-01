import type { ComponentProps } from 'react';
import { AnswerPanel } from '@/components/AnswerPanel';
import { MapLoadError, MapPlaceholder } from '@/components/MapStatus';
import { ServiceList } from '@/components/ServiceList';
import { ServiceMap } from '@/components/ServiceMap';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import type { useServiceSelection } from '@/hooks/useServiceSelection';
import type { useServicesQuery } from '@/hooks/useServices.query';
import { DESKTOP_QUERY } from '@/theme';

interface ServiceExplorerProps extends Pick<
  ComponentProps<typeof ServiceList>,
  'isThinking' | 'frameRef' | 'homeRef' | 'onSelect'
> {
  services: ReturnType<typeof useServicesQuery>;
  selection: ReturnType<typeof useServiceSelection>;
}

export function ServiceExplorer({
  services,
  selection,
  isThinking,
  frameRef,
  homeRef,
  onSelect,
}: ServiceExplorerProps) {
  const isDesktop = useMediaQuery(DESKTOP_QUERY);

  if (services.isPending) return <MapPlaceholder isDesktop={isDesktop} />;
  if (services.isError) {
    return <MapLoadError onRetry={() => services.refetch()} />;
  }

  const { selectedId, hasArrived, answer } = selection;
  const viewProps = {
    points: services.data,
    selectedId,
    hasArrived,
    rankedIds: hasArrived && answer ? answer.rankedIds : [],
    answerPanel: answer && (
      <AnswerPanel answer={answer} onClose={selection.close} />
    ),
    isThinking,
    onSelect,
    onArrivalChange: selection.setArrivedId,
  };

  if (isDesktop) return <ServiceMap {...viewProps} />;
  return <ServiceList {...viewProps} frameRef={frameRef} homeRef={homeRef} />;
}
