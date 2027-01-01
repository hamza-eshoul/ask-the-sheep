import '@fontsource-variable/open-sans';
import '@fontsource/saira-semi-condensed/latin-700.css';
import { css, Global } from '@emotion/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { MapPage } from '@/pages/MapPage';
import { COLORS, TEXT_FONT, REDUCED_MOTION_QUERY } from '@/theme';

const queryClient = new QueryClient();

const globalStyles = css`
  :root {
    color-scheme: light;
  }

  body {
    margin: 0;
    background: ${COLORS.paper};
    font-family: ${TEXT_FONT};
    color: ${COLORS.text};
    -webkit-font-smoothing: antialiased;
    text-size-adjust: 100%;
  }

  @media ${REDUCED_MOTION_QUERY} {
    * {
      animation: none !important;
      transition: none !important;
    }
  }
`;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Global styles={globalStyles} />
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<MapPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
);
