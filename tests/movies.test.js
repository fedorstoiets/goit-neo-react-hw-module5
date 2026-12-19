// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import axios from 'axios';
import { handleMovieRequest } from '../server/movies.js';

vi.mock('axios', () => ({ default: { get: vi.fn() } }));

async function request(url, token = 'test-only-token', method = 'GET') {
  const res = { setHeader: vi.fn(), end: vi.fn(), statusCode: 0 };
  await handleMovieRequest({ method, url }, res, token);
  return { status: res.statusCode, body: JSON.parse(res.end.mock.calls[0][0]) };
}

describe('TMDB server API proxy', () => {
  beforeEach(() => vi.resetAllMocks());

  it.each([
    ['resource=trending', '/trending/movie/day'],
    ['resource=search&query=mountain', '/search/movie'],
    ['resource=details&movieId=101', '/movie/101'],
    ['resource=cast&movieId=101', '/movie/101/credits'],
    ['resource=reviews&movieId=101', '/movie/101/reviews'],
  ])('maps %s to the correct endpoint and uses a Bearer token', async (query, endpoint) => {
    axios.get.mockResolvedValue({ data: { results: [] } });
    const result = await request('/api/movies?' + query);
    expect(result.status).toBe(200);
    expect(axios.get).toHaveBeenCalledWith(
      'https://api.themoviedb.org/3' + endpoint,
      expect.objectContaining({
        headers: { Authorization: 'Bearer test-only-token', Accept: 'application/json' },
      }),
    );
    expect(JSON.stringify(result)).not.toContain('test-only-token');
  });

  it.each(['resource=unknown', 'resource=search&query=', 'resource=details&movieId=abc'])(
    'rejects invalid input: %s',
    async (query) => {
      expect((await request('/api/movies?' + query)).status).toBe(400);
      expect(axios.get).not.toHaveBeenCalled();
    },
  );

  it('reports missing configuration without contacting TMDB', async () => {
    const result = await request('/api/movies?resource=trending', '');
    expect(result.status).toBe(503);
    expect(result.body.message).toContain('TMDB_READ_ACCESS_TOKEN');
    expect(axios.get).not.toHaveBeenCalled();
  });

  it('only supports GET requests', async () => {
    expect((await request('/api/movies?resource=trending', 'test-only-token', 'POST')).status).toBe(
      405,
    );
    expect(axios.get).not.toHaveBeenCalled();
  });

  it('maps movie-not-found and rate-limit errors safely', async () => {
    axios.get.mockRejectedValueOnce({ response: { status: 404 } });
    expect((await request('/api/movies?resource=details&movieId=101')).status).toBe(404);
    axios.get.mockRejectedValueOnce({ response: { status: 429 } });
    expect((await request('/api/movies?resource=trending')).status).toBe(429);
  });
});
