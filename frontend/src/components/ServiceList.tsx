import styled from '@emotion/styled';
import { type RefObject, useRef } from 'react';
import {
  ServiceLevel,
  type ServiceLevelProps,
} from '@/components/ServiceLevel';
import { ServiceTree } from '@/components/ServiceTree';
import { SheepBesideList } from '@/components/SheepBesideList';

interface ServiceListProps extends Omit<
  ServiceLevelProps,
  'parentId' | 'litIds' | 'selectedRowRef'
> {
  isThinking: boolean;
  frameRef: RefObject<HTMLElement | null>;
  homeRef: RefObject<HTMLElement | null>;
  onArrivalChange: (arrivedId: string | null) => void;
}

export function ServiceList({
  isThinking,
  frameRef,
  homeRef,
  onArrivalChange,
  ...levelProps
}: ServiceListProps) {
  const { points, selectedId, rankedIds } = levelProps;
  const selectedRowRef = useRef<HTMLAnchorElement>(null);
  const litIds = new Set(
    [selectedId, ...rankedIds]
      .flatMap((id) => ServiceTree.ancestry(id, points))
      .map(({ id }) => id),
  );

  return (
    <Area>
      <nav aria-label="Map of services">
        <ServiceLevel
          {...levelProps}
          parentId={null}
          litIds={litIds}
          selectedRowRef={selectedRowRef}
        />
      </nav>
      <SheepBesideList
        frameRef={frameRef}
        homeRef={homeRef}
        selectedRowRef={selectedRowRef}
        targetId={selectedId}
        isThinking={isThinking}
        onArrivalChange={onArrivalChange}
      />
    </Area>
  );
}

const Area = styled.div`
  margin-top: 24px;
`;
