import styled from '@emotion/styled';
import type { ReactNode, RefObject } from 'react';
import { COLORS, DESKTOP_QUERY } from '@/theme';

interface PageFrameProps {
  children: ReactNode;
  frameRef: RefObject<HTMLDivElement | null>;
}

export function PageFrame({ children, frameRef }: PageFrameProps) {
  return (
    <Frame ref={frameRef}>
      <Brand>Ask the Sheep</Brand>
      <main>{children}</main>
      <Notice>
        Service descriptions are sample text. Suggestions come from AI and are
        not advice.
      </Notice>
    </Frame>
  );
}

const Frame = styled.div`
  position: relative;
  box-sizing: border-box;
  max-width: 600px;
  min-height: 100dvh;
  margin: 0 auto;
  padding: 20px 16px 24px;

  @media ${DESKTOP_QUERY} {
    max-width: 1360px;
    padding: 24px 40px 20px;
  }
`;

const Brand = styled.header`
  margin: 0 0 28px;
  font-size: 16px;
  font-weight: 600;
  color: ${COLORS.ink};

  @media ${DESKTOP_QUERY} {
    margin: 0 0 16px;
  }
`;

const Notice = styled.footer`
  margin-top: 24px;
  font-size: 14px;
  line-height: 1.5;
  color: ${COLORS.text};

  @media ${DESKTOP_QUERY} {
    position: absolute;
    top: 24px;
    right: 40px;
    margin: 0;
  }
`;
