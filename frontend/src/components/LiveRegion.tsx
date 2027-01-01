import styled from '@emotion/styled';
import type { ReactNode } from 'react';

export function LiveRegion({ children }: { children: ReactNode }) {
  return <HiddenText role="status">{children}</HiddenText>;
}

const HiddenText = styled.p`
  position: absolute;
  width: 1px;
  height: 1px;
  margin: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`;
