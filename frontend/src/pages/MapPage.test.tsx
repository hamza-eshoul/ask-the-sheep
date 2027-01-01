import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter, useLocation, useNavigate } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SAVED_EXAMPLES } from '@/hooks/savedExamples';
import { MapPage } from '@/pages/MapPage';
import matchService, {
  MatchError,
  type MatchErrorCode,
  type MatchResult,
} from '@/services/match.service';
import serviceCatalogService from '@/services/serviceCatalog.service';
import { SERVICE_POINTS } from '@/testData/servicePoints';
import { DESKTOP_QUERY, REDUCED_MOTION_QUERY } from '@/theme';

const PRIVACY_NOTICE =
  /^\s*Your text is sent to an AI service to find a match\. Please don't include personal details\.$/;

type User = ReturnType<typeof userEvent.setup>;

const channelsAndResearch: MatchResult = {
  matches: [
    { serviceId: 'channels', reason: 'Reason for channels.' },
    { serviceId: 'research', reason: 'Reason for research.' },
  ],
};

function RouterProbe() {
  const location = useLocation();
  const navigate = useNavigate();
  return (
    <>
      <span data-testid="search">{location.search}</span>
      <button type="button" onClick={() => navigate(-1)}>
        Browser back
      </button>
    </>
  );
}

function stubMedia(initial: string[]) {
  let matching = initial;
  const listeners = new Set<() => void>();
  vi.stubGlobal('matchMedia', (query: string) => ({
    get matches() {
      return matching.includes(query);
    },
    addEventListener: (_: string, listener: () => void) =>
      listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) =>
      listeners.delete(listener),
  }));

  return (next: string[]) => {
    matching = next;
    act(() => listeners.forEach((listener) => listener()));
  };
}

function renderPage(url = '/') {
  window.history.pushState(null, '', url);
  render(
    <QueryClientProvider client={new QueryClient()}>
      <BrowserRouter>
        <MapPage />
        <RouterProbe />
      </BrowserRouter>
    </QueryClientProvider>,
  );
  return userEvent.setup();
}

function holdTheRun() {
  vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'performance'] });
  return () => act(() => vi.advanceTimersByTime(2000));
}

const currentSearch = () => screen.getByTestId('search').textContent;
const findAnswer = () => screen.findByRole('region', { name: 'Answer' });
const queryAnswer = () => screen.queryByRole('region', { name: 'Answer' });
const sheepMood = () =>
  document.querySelector('[data-mood]')?.getAttribute('data-mood');
const clickPoint = async (user: User, name: string) =>
  user.click(await screen.findByRole('link', { name }));
const expectStatus = (text: string) =>
  waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(text));
const formControls = () => [
  textBox(),
  screen.getByRole('button', { name: 'Find a service' }),
  screen.getByRole('button', { name: SAVED_EXAMPLES[0]?.need }),
];
const textBox = () =>
  screen.getByRole('textbox', { name: 'What do you need help with?' });

async function search(user: User, need: string) {
  await screen.findByRole('link', { name: 'Channels' });
  await user.type(textBox(), need);
  await user.click(screen.getByRole('button', { name: 'Find a service' }));
}

beforeEach(() => {
  stubMedia([DESKTOP_QUERY, REDUCED_MOTION_QUERY]);
  vi.spyOn(serviceCatalogService, 'getServices').mockResolvedValue(
    SERVICE_POINTS,
  );
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe.each([
  ['desktop', [DESKTOP_QUERY, REDUCED_MOTION_QUERY]],
  ['phone', [REDUCED_MOTION_QUERY]],
])('MapPage on %s', (_, media) => {
  beforeEach(() => stubMedia(media));

  it('shows 20 points in branch order and no answer', async () => {
    renderPage();

    await screen.findByRole('link', { name: 'Channels' });
    const names = screen.getAllByRole('link').map((link) => link.textContent);
    expect(names).toHaveLength(20);
    expect(names.slice(0, 5)).toEqual([
      'Market Access',
      'Research',
      'Business Planning',
      'Channels',
      'Entrepreneurial Finance',
    ]);
    expect(queryAnswer()).not.toBeInTheDocument();
  });

  it('shows the fixed sentence of a clicked point and puts it in the URL', async () => {
    const user = renderPage();

    await user.click(await screen.findByRole('link', { name: 'Valuations' }));

    expect(await findAnswer()).toHaveTextContent(
      'Estimating what a company is worth.',
    );
    expect(currentSearch()).toBe('?service=valuations');
  });

  it('shows every match, best first, with the reasons kept out of the URL', async () => {
    vi.spyOn(matchService, 'findMatches').mockResolvedValue(
      channelsAndResearch,
    );
    const user = renderPage();

    await search(user, 'Sell pasta abroad');

    const answer = await findAnswer();
    const names = within(answer).getAllByRole('heading');
    expect(names.map((name) => name.textContent)).toEqual([
      '1Channels',
      '2Research',
    ]);
    expect(answer).toHaveTextContent('Reason for channels.');
    expect(answer).toHaveTextContent('Suggested by AI');
    expect(answer).not.toHaveTextContent('Saved example');
    expect(
      screen.getByRole('link', { name: '2 Research, match 2 of 2' }),
    ).toBeVisible();
    expect(screen.getByRole('status')).toHaveTextContent(
      'Channels. Reason for channels. Research. Reason for research.',
    );
    expect(currentSearch()).toBe('?service=channels');
  });
});

describe('MapPage', () => {
  it('opens the point named in the URL', async () => {
    renderPage('/?service=compliance');
    expect(await findAnswer()).toHaveTextContent('Compliance');
  });

  it('shows the plain map for an unknown point', async () => {
    renderPage('/?service=unknown');
    await screen.findByRole('link', { name: 'Channels' });
    expect(queryAnswer()).not.toBeInTheDocument();
  });

  it.each(SAVED_EXAMPLES)(
    'answers the saved example "$need"',
    async (saved) => {
      const findMatches = vi.spyOn(matchService, 'findMatches');
      const user = renderPage();

      await user.click(await screen.findByRole('button', { name: saved.need }));

      const answer = await screen.findByRole(
        'region',
        { name: 'Answer' },
        { timeout: 2000 },
      );
      expect(answer).toHaveTextContent('Saved example');
      expect(within(answer).getAllByRole('heading')).toHaveLength(
        saved.matches.length,
      );
      expect(textBox()).toHaveValue(saved.need);
      expect(answer).not.toHaveTextContent('Suggested by AI');
      expect(findMatches).not.toHaveBeenCalled();
    },
  );

  it('tells visitors where their text goes and that answers are not advice', async () => {
    renderPage();
    await screen.findByRole('link', { name: 'Channels' });

    expect(textBox()).toHaveAccessibleDescription(PRIVACY_NOTICE);
    expect(
      screen.getByText(
        'Service descriptions are sample text. Suggestions come from AI and are not advice.',
      ),
    ).toBeVisible();
  });

  it('does not label a clicked point as suggested by AI', async () => {
    const user = renderPage();

    await clickPoint(user, 'Valuations');

    expect(await findAnswer()).not.toHaveTextContent('Suggested by AI');
  });

  it('keeps the sheep searching long enough to be seen', async () => {
    vi.spyOn(matchService, 'findMatches').mockResolvedValue(
      channelsAndResearch,
    );
    const user = renderPage();

    await search(user, 'Sell pasta abroad');
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(sheepMood()).toBe('searching');

    expect(await findAnswer()).toHaveTextContent('Channels');
  });

  it('asks the AI once, without retrying a failure', async () => {
    const findMatches = vi
      .spyOn(matchService, 'findMatches')
      .mockRejectedValue(new MatchError('ai_unavailable'));
    const user = renderPage();

    await search(user, '  Sell pasta abroad  ');
    await expectStatus('Suggestions are unavailable right now.');

    expect(findMatches).toHaveBeenCalledExactlyOnceWith(
      'Sell pasta abroad',
      expect.any(AbortSignal),
    );
  });

  it.each([
    ['another search', 'button', SAVED_EXAMPLES[0]?.need],
    ['a clicked point', 'link', 'Valuations'],
  ])('aborts a running request for %s', async (_, role, name) => {
    const findMatches = vi
      .spyOn(matchService, 'findMatches')
      .mockReturnValue(new Promise(() => {}));
    const user = renderPage();

    await search(user, 'Sell pasta abroad');
    const signal = findMatches.mock.calls[0]?.[1];
    expect(signal?.aborted).toBe(false);
    await user.click(screen.getByRole(role, { name }));

    expect(signal?.aborted).toBe(true);
  });

  it('marks the button as busy while searching', async () => {
    vi.spyOn(matchService, 'findMatches').mockReturnValue(
      new Promise(() => {}),
    );
    const user = renderPage();

    await search(user, 'Sell pasta abroad');

    expect(screen.getByRole('button', { name: 'Searching' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    expect(screen.getByRole('status')).toHaveTextContent(
      'Looking for a matching service',
    );
  });

  it.each<[MatchErrorCode, string]>([
    [
      'visitor_limit',
      'You have reached the limit for now. Please try again later, or explore the map.',
    ],
    ['busy', 'The service is busy. Please try again in a minute.'],
    [
      'daily_limit',
      "Today's limit has been reached. You can still explore the map.",
    ],
    [
      'ai_unavailable',
      'Suggestions are unavailable right now. You can still explore the map.',
    ],
    ['invalid_need', 'Please describe your need in 1 to 300 characters.'],
  ])('explains the %s error and keeps the text', async (code, message) => {
    vi.spyOn(matchService, 'findMatches').mockRejectedValue(
      new MatchError(code),
    );
    const user = renderPage();

    await search(user, 'Sell pasta abroad');

    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent(message),
    );
    expect(textBox()).toHaveValue('Sell pasta abroad');
    await user.click(screen.getByRole('link', { name: 'Research' }));
    expect(await findAnswer()).toHaveTextContent('Research');
    expect(screen.queryByText(message)).not.toBeInTheDocument();
  });

  it('says when nothing matches', async () => {
    vi.spyOn(matchService, 'findMatches').mockResolvedValue({ matches: [] });
    const user = renderPage();

    await search(user, 'What is the weather');

    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent(
        'No matching service found. Try rephrasing, or explore the map.',
      ),
    );
  });

  it('rejects empty and overlong text without sending it', async () => {
    const findMatches = vi.spyOn(matchService, 'findMatches');
    const user = renderPage();

    await search(user, '   ');
    expect(textBox()).toBeInvalid();
    expect(textBox()).toHaveAccessibleDescription(
      /^Please describe what you need\./,
    );

    await user.clear(textBox());
    await user.click(textBox());
    await user.paste('a'.repeat(301));
    await user.keyboard('{Enter}');
    expect(textBox()).toHaveAccessibleDescription(
      /^Please use 300 characters or fewer\. You have used 301\./,
    );
    expect(findMatches).not.toHaveBeenCalled();
  });

  it('keeps only the newest request', async () => {
    const first = Promise.withResolvers<MatchResult>();
    vi.spyOn(matchService, 'findMatches').mockReturnValue(first.promise);
    const user = renderPage();

    await search(user, 'First');
    await user.click(
      screen.getByRole('button', { name: SAVED_EXAMPLES[0]?.need }),
    );
    expect(await findAnswer()).toHaveTextContent('Saved example');
    await act(async () =>
      first.resolve({
        matches: [{ serviceId: 'compliance', reason: 'Too late.' }],
      }),
    );

    expect(currentSearch()).toBe('?service=channels');
    expect(await findAnswer()).toHaveTextContent('Saved example');
  });

  it('drops a running search when a point is clicked', async () => {
    const pending = Promise.withResolvers<MatchResult>();
    vi.spyOn(matchService, 'findMatches').mockReturnValue(pending.promise);
    const user = renderPage();

    await search(user, 'Sell pasta abroad');
    await user.click(screen.getByRole('link', { name: 'Valuations' }));
    pending.resolve(channelsAndResearch);

    expect(await findAnswer()).toHaveTextContent('Valuations');
    expect(currentSearch()).toBe('?service=valuations');
  });

  it('closes the answer and returns focus to its point', async () => {
    const user = renderPage('/?service=channels');

    await findAnswer();
    await user.click(screen.getByRole('button', { name: 'Close' }));

    expect(queryAnswer()).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Channels' })).toHaveFocus();
    expect(currentSearch()).toBe('');
  });

  it('follows the browser back button', async () => {
    const user = renderPage();

    await user.click(await screen.findByRole('link', { name: 'Channels' }));
    await user.click(screen.getByRole('link', { name: 'Research' }));
    await user.click(screen.getByRole('button', { name: 'Browser back' }));

    await waitFor(async () =>
      expect(await findAnswer()).toHaveTextContent('Channels'),
    );
  });

  it('shows the answer only once the sheep has arrived', async () => {
    const finishTheRun = holdTheRun();
    stubMedia([DESKTOP_QUERY]);
    const user = renderPage();

    await user.click(await screen.findByRole('link', { name: 'Channels' }));
    expect(queryAnswer()).not.toBeInTheDocument();

    finishTheRun();
    expect(await findAnswer()).toBeVisible();
  });

  it('shows a placeholder while the map loads', () => {
    vi.spyOn(serviceCatalogService, 'getServices').mockReturnValue(
      new Promise(() => {}),
    );
    renderPage();
    expect(screen.getByRole('img', { name: 'Loading the map' })).toBeVisible();
  });

  it('offers a retry when the map fails to load', async () => {
    vi.spyOn(serviceCatalogService, 'getServices').mockRejectedValueOnce(
      new Error('offline'),
    );
    const user = renderPage();

    await user.click(await screen.findByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('link', { name: 'Channels' })).toBeVisible();
  });

  it('opens the form only once the services are loaded', async () => {
    const services = Promise.withResolvers<never>();
    vi.spyOn(serviceCatalogService, 'getServices').mockReturnValueOnce(
      services.promise,
    );
    const user = renderPage();

    formControls().forEach((control) => expect(control).toBeDisabled());
    services.reject(new Error('offline'));
    const retry = await screen.findByRole('button', { name: 'Try again' });
    formControls().forEach((control) => expect(control).toBeDisabled());

    await user.click(retry);
    await screen.findByRole('link', { name: 'Channels' });
    formControls().forEach((control) => expect(control).toBeEnabled());
  });

  it('ignores Enter during a search and keeps focus on the button', async () => {
    const findMatches = vi
      .spyOn(matchService, 'findMatches')
      .mockReturnValue(new Promise(() => {}));
    const user = renderPage();

    await search(user, 'Sell pasta abroad');
    const button = screen.getByRole('button', { name: 'Searching' });
    expect(button).toBeEnabled();
    expect(button).toHaveFocus();
    await user.keyboard('{Enter}');
    await user.click(textBox());
    await user.keyboard('{Enter}');

    expect(findMatches).toHaveBeenCalledTimes(1);
  });

  it('removes the old answer when a new search fails', async () => {
    vi.spyOn(matchService, 'findMatches').mockRejectedValue(
      new MatchError('busy'),
    );
    const user = renderPage('/?service=channels');

    await findAnswer();
    await search(user, 'Sell pasta abroad');

    await expectStatus('The service is busy.');
    expect(queryAnswer()).not.toBeInTheDocument();
  });

  it('drops an old error when going back to an answer', async () => {
    vi.spyOn(matchService, 'findMatches').mockRejectedValue(
      new MatchError('busy'),
    );
    const user = renderPage();

    await clickPoint(user, 'Channels');
    await search(user, 'Sell pasta abroad');
    await expectStatus('The service is busy.');
    await user.click(screen.getByRole('button', { name: 'Browser back' }));

    expect(await findAnswer()).toHaveTextContent('Channels');
    expect(screen.getByRole('status')).toHaveTextContent('Channels.');
    expect(screen.queryByText(/The service is busy/)).not.toBeInTheDocument();
  });

  it('cancels a running search when going back', async () => {
    const pending = Promise.withResolvers<MatchResult>();
    vi.spyOn(matchService, 'findMatches').mockReturnValue(pending.promise);
    const user = renderPage();

    await clickPoint(user, 'Valuations');
    await search(user, 'Sell pasta abroad');
    await user.click(screen.getByRole('button', { name: 'Browser back' }));
    expect(await findAnswer()).toHaveTextContent('Valuations');
    await act(async () => pending.resolve(channelsAndResearch));

    expect(currentSearch()).toBe('?service=valuations');
    expect(await findAnswer()).toHaveTextContent('Valuations');
  });

  it('does not bring an old error back after an empty submit', async () => {
    vi.spyOn(matchService, 'findMatches').mockRejectedValue(
      new MatchError('busy'),
    );
    const user = renderPage();

    await search(user, 'Sell pasta abroad');
    await expectStatus('The service is busy.');
    await user.clear(textBox());
    await user.keyboard('{Enter}');
    await user.type(textBox(), 'a');

    expect(textBox()).toHaveAccessibleDescription(PRIVACY_NOTICE);
  });

  it('closes the answer with Escape and returns focus to its point', async () => {
    const user = renderPage('/?service=channels');

    await findAnswer();
    await user.keyboard('{Escape}');

    expect(queryAnswer()).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Channels' })).toHaveFocus();
  });

  it.each([
    ['smooth', [DESKTOP_QUERY]],
    ['auto', [DESKTOP_QUERY, REDUCED_MOTION_QUERY]],
  ])('brings the map answer into view (%s)', async (behavior, media) => {
    stubMedia(media);
    const scroll = vi.spyOn(Element.prototype, 'scrollIntoView');
    renderPage('/?service=channels');

    await findAnswer();

    await waitFor(() =>
      expect(scroll).toHaveBeenCalledExactlyOnceWith({
        behavior,
        block: 'nearest',
      }),
    );
  });

  it('switches to the list when the window becomes narrow', async () => {
    const changeMedia = stubMedia([DESKTOP_QUERY, REDUCED_MOTION_QUERY]);
    renderPage('/?service=channels');
    await findAnswer();
    expect(
      screen.getByRole('group', { name: 'Map of services' }),
    ).toBeVisible();

    changeMedia([REDUCED_MOTION_QUERY]);

    expect(
      screen.getByRole('navigation', { name: 'Map of services' }),
    ).toBeVisible();
    expect(await findAnswer()).toHaveTextContent('Channels');
  });
});

describe('MapPage on a phone', () => {
  it('runs to the row, scrolls once, then opens the answer', async () => {
    const finishTheRun = holdTheRun();
    stubMedia([]);
    const scroll = vi.spyOn(Element.prototype, 'scrollIntoView');
    const user = renderPage();

    await clickPoint(user, 'Compliance');
    expect(sheepMood()).toBe('running');
    expect(queryAnswer()).not.toBeInTheDocument();

    finishTheRun();
    expect(await findAnswer()).toBeVisible();
    expect(sheepMood()).toBe('idle');
    expect(scroll).toHaveBeenCalledExactlyOnceWith({
      behavior: 'smooth',
      block: 'start',
    });
  });

  it('waits for the sheep when the visitor changes their mind', async () => {
    holdTheRun();
    stubMedia([]);
    const user = renderPage('/?service=channels');

    await findAnswer();
    await clickPoint(user, 'Compliance');
    await clickPoint(user, 'Channels');

    expect(queryAnswer()).not.toBeInTheDocument();
    expect(sheepMood()).toBe('running');
  });

  it('skips the run and the smooth scroll with reduced motion', async () => {
    stubMedia([REDUCED_MOTION_QUERY]);
    const scroll = vi.spyOn(Element.prototype, 'scrollIntoView');
    const user = renderPage();

    await clickPoint(user, 'Compliance');

    expect(screen.getByRole('region', { name: 'Answer' })).toBeVisible();
    expect(sheepMood()).toBe('idle');
    expect(scroll).toHaveBeenCalledExactlyOnceWith({
      behavior: 'auto',
      block: 'start',
    });
  });
});
