import axios from 'axios';

async function request(resource, params, signal) {
  const { data } = await axios.get('/api/movies', {
    params: { resource, ...params },
    signal,
    timeout: 15000,
  });
  return data;
}

export function getTrendingMovies(signal) {
  return request('trending', {}, signal);
}

export function searchMovies(query, signal) {
  return request('search', { query }, signal);
}

export function getMovieDetails(movieId, signal) {
  return request('details', { movieId }, signal);
}

export function getMovieCast(movieId, signal) {
  return request('cast', { movieId }, signal);
}

export function getMovieReviews(movieId, signal) {
  return request('reviews', { movieId }, signal);
}

export function getErrorMessage(error) {
  return error.response?.data?.message || 'Could not load movie data. Please try again.';
}

export function getImageUrl(path, size = 'w500') {
  return path ? `https://image.tmdb.org/t/p/${size}${path}` : '';
}
