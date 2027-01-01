import { createServer, type RequestListener } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import apiClient from '@/services/apiClient';
import matchService, { MatchError } from '@/services/match.service';
import serviceCatalogService from '@/services/serviceCatalog.service';
import { SERVICE_POINTS } from '@/testData/servicePoints';

const defaults = { ...apiClient.defaults };
let respond: RequestListener;
const server = createServer((request, response) => respond(request, response));

const answerWith =
  (status: number, body: string): RequestListener =>
  (_, response) => {
    response.writeHead(status, { 'Content-Type': 'application/json' });
    response.end(body);
  };

const neverAnswer: RequestListener = () => {};

const getErrorCode = async () => {
  const error = await matchService.findMatches('Sell pasta').catch((e) => e);
  expect(error).toBeInstanceOf(MatchError);
  return error.code;
};

beforeEach(async () => {
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  apiClient.defaults.adapter = 'http';
  apiClient.defaults.baseURL = `http://127.0.0.1:${port}/api`;
});

afterEach(async () => {
  Object.assign(apiClient.defaults, defaults);
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
});

describe('apiClient', () => {
  it('calls the same address and gives up after 10 seconds', () => {
    expect(defaults).toMatchObject({ baseURL: '/api', timeout: 10_000 });
  });
});

describe('serviceCatalogService', () => {
  it('reads the services', async () => {
    let called = '';
    respond = (request, response) => {
      called = `${request.method} ${request.url}`;
      answerWith(200, JSON.stringify(SERVICE_POINTS))(request, response);
    };

    expect(await serviceCatalogService.getServices()).toEqual(SERVICE_POINTS);
    expect(called).toBe('GET /api/services');
  });

  it('fails when the answer is a web page instead of data', async () => {
    respond = answerWith(200, '<!doctype html>');
    await expect(serviceCatalogService.getServices()).rejects.toThrow();
  });
});

describe('matchService', () => {
  it('sends the need and returns the matches', async () => {
    const result = { matches: [{ serviceId: 'channels', reason: 'Fits.' }] };
    let sent = '';
    respond = async (request, response) => {
      sent = `${request.method} ${request.url} `;
      for await (const chunk of request) sent += chunk;
      answerWith(200, JSON.stringify(result))(request, response);
    };

    expect(await matchService.findMatches('Sell pasta')).toEqual(result);
    expect(sent).toBe('POST /api/matches {"need":"Sell pasta"}');
  });

  it.each([
    [422, '{"code":"invalid_need"}', 'invalid_need'],
    [422, '{"title":"Validation Failed","status":422}', 'invalid_need'],
    [429, '{"code":"visitor_limit"}', 'visitor_limit'],
    [503, '{"code":"busy"}', 'busy'],
    [503, '{"code":"daily_limit"}', 'daily_limit'],
    [503, '{"code":"ai_unavailable"}', 'ai_unavailable'],
    [503, '{"code":"something_new"}', 'ai_unavailable'],
    [500, '{"title":"Internal Server Error"}', 'ai_unavailable'],
    [502, '<html>Bad gateway</html>', 'ai_unavailable'],
    [200, '<!doctype html>', 'ai_unavailable'],
  ])('maps %i %s to %s', async (status, body, code) => {
    respond = answerWith(status, body);
    expect(await getErrorCode()).toBe(code);
  });

  it('maps a timeout to ai_unavailable', async () => {
    respond = neverAnswer;
    apiClient.defaults.timeout = 50;
    expect(await getErrorCode()).toBe('ai_unavailable');
  });

  it('maps a network failure to ai_unavailable', async () => {
    apiClient.defaults.baseURL = 'http://127.0.0.1:1/api';
    expect(await getErrorCode()).toBe('ai_unavailable');
  });

  it('stops an aborted request without reporting a match error', async () => {
    const controller = new AbortController();
    const closed = Promise.withResolvers<void>();
    respond = (request) => {
      request.on('close', () => closed.resolve());
      controller.abort();
    };

    const error = await matchService
      .findMatches('Sell pasta', controller.signal)
      .catch((e) => e);

    expect(error).not.toBeInstanceOf(MatchError);
    expect(error.code).toBe('ERR_CANCELED');
    await closed.promise;
  });
});
