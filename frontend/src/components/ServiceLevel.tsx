import styled from '@emotion/styled';
import type { ReactNode, RefObject } from 'react';
import { Link } from 'react-router';
import { PointState } from '@/components/PointState';
import type { ServicePoint } from '@/services/serviceCatalog.service';
import { COLORS, MAP_FONT } from '@/theme';

export interface ServiceLevelProps {
  points: ServicePoint[];
  parentId: string | null;
  selectedId: string | null;
  hasArrived: boolean;
  rankedIds: string[];
  litIds: Set<string>;
  answerPanel: ReactNode;
  selectedRowRef: RefObject<HTMLAnchorElement | null>;
  onSelect: () => void;
}

export function ServiceLevel(props: ServiceLevelProps) {
  const { points, parentId, selectedId, rankedIds, litIds } = props;
  const siblings = points.filter((point) => point.parentId === parentId);
  const lastLit = siblings.findLastIndex(({ id }) => litIds.has(id));
  const isRoot = parentId === null;
  if (siblings.length === 0) return null;

  return (
    <Level data-root={isRoot}>
      {siblings.map((point, index) => {
        const { isSelected, isLit, rank, label } = PointState.describe(
          point,
          selectedId,
          rankedIds,
        );

        return (
          <Item
            key={point.id}
            data-reached={!isRoot && index <= lastLit}
            data-passed={!isRoot && index < lastLit}
            data-lit={litIds.has(point.id)}
          >
            <Row
              id={PointState.elementId(point.id)}
              to={`?service=${point.id}`}
              ref={isSelected ? props.selectedRowRef : undefined}
              onClick={props.onSelect}
              aria-current={isSelected || undefined}
              aria-label={label}
              data-active={isLit}
            >
              <Dot>{rank && `${rank} `}</Dot>
              {point.name}
            </Row>
            {isSelected && (
              <AnswerSlot data-waiting={!props.hasArrived}>
                {props.answerPanel}
              </AnswerSlot>
            )}
            <ServiceLevel {...props} parentId={point.id} />
          </Item>
        );
      })}
    </Level>
  );
}

const Level = styled.ul`
  margin: 0;
  padding: 0 0 0 10px;
  list-style: none;

  &[data-root='true'] {
    padding: 0;
  }

  &[data-root='true'] > li {
    padding: 8px 0;
    border-top: 2px solid ${COLORS.hairline};
  }
`;

const Item = styled.li`
  position: relative;

  ul:not([data-root='true']) > &::before,
  ul:not([data-root='true']) > &:not(:last-child)::after {
    content: '';
    position: absolute;
    left: 0;
    border: 0 solid ${COLORS.line};
    border-left-width: 2px;
  }

  ul:not([data-root='true']) > &::before {
    top: 0;
    width: 18px;
    height: 24px;
    border-bottom-width: 2px;
  }

  ul:not([data-root='true']) > &:not(:last-child)::after {
    top: 0;
    bottom: 0;
  }

  ul > &[data-reached='true']::before {
    z-index: 1;
    left: -1px;
    border-left-color: ${COLORS.accent};
    border-left-width: 4px;
  }

  ul > &[data-lit='true']::before {
    border-bottom-color: ${COLORS.accent};
    border-bottom-width: 4px;
  }

  ul > &[data-passed='true']:not(:last-child)::after {
    left: -1px;
    border-left-color: ${COLORS.accent};
    border-left-width: 4px;
  }
`;

const Dot = styled.span`
  display: grid;
  flex: none;
  place-items: center;
  width: 10px;
  height: 10px;
  margin: 0 6px;
  border-radius: 50%;
  background: ${COLORS.line};
  color: ${COLORS.surface};

  [data-active='true'] > & {
    background: ${COLORS.ink};
  }

  [data-active='true'] > &:not(:empty) {
    width: 22px;
    height: 22px;
    margin: 0;
    border-radius: 0;
  }
`;

const Row = styled(Link)`
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 48px;
  margin-left: 14px;
  font-family: ${MAP_FONT};
  font-size: 18px;
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.01em;
  text-transform: uppercase;
  color: ${COLORS.ink};
  text-decoration: none;
  scroll-margin-top: 88px;

  ul[data-root='true'] > li > & {
    margin-left: -1px;
    font-size: 21px;
    color: ${COLORS.accentText};
  }

  ul > li > &[data-active='true'] {
    background: ${COLORS.accent};
    color: ${COLORS.ink};
  }

  &[aria-current='true'] {
    padding-right: 76px;
  }

  &:focus-visible {
    outline: 3px solid ${COLORS.ink};
  }
`;

const AnswerSlot = styled.div`
  padding: 0 0 12px 14px;

  &[data-waiting='true'] {
    visibility: hidden;
  }

  &[data-waiting='true'] > section {
    animation: none;
  }
`;
