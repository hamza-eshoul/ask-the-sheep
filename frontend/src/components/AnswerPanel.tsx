import { keyframes } from '@emotion/react';
import styled from '@emotion/styled';
import { COLORS } from '@/theme';

export interface AnswerItem {
  id: string;
  name: string;
  branchName: string | null;
  text: string;
}

export interface Answer {
  sourceLabel: string | null;
  rankedIds: string[];
  items: AnswerItem[];
}

interface AnswerPanelProps {
  answer: Answer;
  onClose: () => void;
}

export function AnswerPanel({ answer, onClose }: AnswerPanelProps) {
  const { sourceLabel, items } = answer;
  const isRanked = items.length > 1;

  return (
    <Panel aria-label="Answer">
      <CloseButton type="button" aria-label="Close" onClick={onClose}>
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
          <path d="M3,3 L13,13 M13,3 L3,13" stroke="currentColor" />
        </svg>
      </CloseButton>
      <Answers>
        {items.map(({ id, name, branchName, text }, index) => (
          <li key={id}>
            {index === 0 && (
              <Context>
                {sourceLabel && <Tag>{sourceLabel}</Tag>}
                {branchName}
              </Context>
            )}
            <Name data-best={index === 0}>
              {isRanked && <Rank>{index + 1}</Rank>}
              {name}
            </Name>
            <Reason>{text}</Reason>
          </li>
        ))}
      </Answers>
    </Panel>
  );
}

const open = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }
`;

const Panel = styled.section`
  position: relative;
  box-sizing: border-box;
  width: 100%;
  padding: 16px 20px 18px;
  border: 2px solid ${COLORS.ink};
  background: ${COLORS.surface};
  animation: ${open} 260ms ease-out;
`;

const CloseButton = styled.button`
  position: absolute;
  top: 4px;
  right: 4px;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: 0;
  background: none;
  color: ${COLORS.ink};
  stroke-width: 2.25;
  cursor: pointer;

  &:hover {
    color: ${COLORS.accentText};
  }

  &:focus-visible {
    outline: 2.5px solid ${COLORS.ink};
    outline-offset: -4px;
  }
`;

const Tag = styled.span`
  padding: 0 6px;
  background: ${COLORS.accent};
  font-weight: 600;
  white-space: nowrap;
  color: ${COLORS.ink};
`;

const Answers = styled.ol`
  display: grid;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
`;

const Context = styled.p`
  display: flex;
  flex-wrap: wrap;
  gap: 2px 10px;
  margin: 0 40px 4px 0;
  font-size: 14px;
  color: ${COLORS.accentText};
`;

const Name = styled.h2`
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 4px;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.25;
  color: ${COLORS.ink};

  &[data-best='true'] {
    font-size: 22px;
    letter-spacing: -0.01em;
  }
`;

const Rank = styled.span`
  display: grid;
  flex: none;
  place-items: center;
  width: 22px;
  height: 22px;
  background: ${COLORS.ink};
  font-size: 13px;
  letter-spacing: 0;
  color: ${COLORS.surface};
`;

const Reason = styled.p`
  margin: 0;
  font-size: 15px;
  line-height: 1.4;
  color: ${COLORS.text};
`;
