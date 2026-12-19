import axios from 'axios';

const API_ROOT = 'https://api.themoviedb.org/3';

function send(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(data));
}

export async function handleMovieRequest(req, res, token) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return send(res, 405, { message: 'Only GET requests are supported.' });
  }

  const { searchParams } = new URL(req.url, 'http://localhost');
  const resource = searchParams.get('resource');
  const movieId = searchParams.get('movieId') || '';
  const query = (searchParams.get('query') || '').trim();
  let endpoint;
  const params = { language: 'en-US' };

  if (resource === 'trending') {
    endpoint = '/trending/movie/day';
  } else if (resource === 'search' && query && query.length <= 200) {
    endpoint = '/search/movie';
    Object.assign(params, { query, include_adult: false, page: 1 });
  } else if (['details', 'cast', 'reviews'].includes(resource) && /^[1-9]\d{0,11}$/.test(movieId)) {
    const suffix = resource === 'cast' ? '/credits' : resource === 'reviews' ? '/reviews' : '';
    endpoint = `/movie/${movieId}${suffix}`;
    if (resource === 'reviews') params.page = 1;
  } else {
    return send(res, 400, { message: 'Invalid movie request.' });
  }

  if (!token?.trim()) {
    return send(res, 503, {
      message: 'TMDB is not configured. Set TMDB_READ_ACCESS_TOKEN on the server and restart.',
    });
  }

  try {
    const { data } = await axios.get(API_ROOT + endpoint, {
      headers: { Authorization: `Bearer ${token.trim()}`, Accept: 'application/json' },
      params,
      timeout: 12000,
    });
    return send(res, 200, data);
  } catch (error) {
    const status = error.response?.status;
    if (status === 404) return send(res, 404, { message: 'This movie was not found.' });
    if (status === 429) {
      return send(res, 429, { message: 'TMDB request limit reached. Please try again later.' });
    }
    if (status === 401 || status === 403) {
      return send(res, 502, {
        message: 'TMDB rejected the request. Check your API Read Access Token.',
      });
    }
    return send(res, 502, { message: 'Could not load movie data. Please try again.' });
  }
}
