import { useRef } from 'react';
import { LiveRegion } from '@/components/LiveRegion';
import { NeedForm } from '@/components/NeedForm';
import { PageFrame } from '@/components/PageFrame';
import { ServiceExplorer } from '@/components/ServiceExplorer';
import { useNeedSearch } from '@/hooks/useNeedSearch';
import { useServiceSelection } from '@/hooks/useServiceSelection';
import { useServicesQuery } from '@/hooks/useServices.query';

export function MapPage() {
  const frameRef = useRef<HTMLDivElement>(null);
  const needBoxRef = useRef<HTMLDivElement>(null);
  const services = useServicesQuery();
  const search = useNeedSearch();
  const selection = useServiceSelection(services.data, search);

  const handleSubmit = (need: string) =>
    search.submit(need, {
      onStart: selection.clear,
      onFound: selection.select,
    });

  return (
    <PageFrame frameRef={frameRef}>
      <NeedForm
        search={search}
        boxRef={needBoxRef}
        isReady={services.isSuccess}
        onSubmit={handleSubmit}
      />
      <LiveRegion>{search.message ?? selection.spokenAnswer}</LiveRegion>
      <ServiceExplorer
        services={services}
        selection={selection}
        isThinking={search.isThinking}
        frameRef={frameRef}
        homeRef={needBoxRef}
        onSelect={search.startOver}
      />
    </PageFrame>
  );
}
