import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import App from '../src/components/App/App.jsx';
import {
  getMovieCast,
  getMovieDetails,
  getMovieReviews,
  getTrendingMovies,
  searchMovies,
} from '../src/services/movies.js';
import { movies, details, cast, reviews } from './fixtures.js';

vi.mock('../src/services/movies.js', async (importOriginal) => ({
  ...(await importOriginal()),
  getMovieCast: vi.fn(),
  getMovieDetails: vi.fn(),
  getMovieReviews: vi.fn(),
  getTrendingMovies: vi.fn(),
  searchMovies: vi.fn(),
}));

function LocationDisplay() {
  const location = useLocation();
  return <output data-testid="location">{location.pathname + location.search}</output>;
}

function openApp(path = '/') {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
      <LocationDisplay />
    </MemoryRouter>,
  );
}

function clickLink(name) {
  fireEvent.click(screen.getByRole('link', { name }));
}

function submitSearch(query) {
  fireEvent.change(screen.getByRole('searchbox', { name: 'Search movies' }), {
    target: { value: query },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Search' }));
}

describe('Movie Finder routes', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    getTrendingMovies.mockResolvedValue({ results: movies });
    searchMovies.mockResolvedValue({ results: [movies[0]] });
    getMovieDetails.mockResolvedValue(details);
    getMovieCast.mockResolvedValue({ cast });
    getMovieReviews.mockResolvedValue({ results: reviews });
  });

  afterEach(cleanup);

  it('loads trending movies on the home route and uses the correct poster URL', async () => {
    openApp();
    expect(await screen.findByRole('heading', { name: 'Trending today' })).toBeTruthy();
    expect(await screen.findByText('The Mountain')).toBeTruthy();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByRole('img', { name: 'The Mountain poster' }).getAttribute('src')).toBe(
      'https://image.tmdb.org/t/p/w500/mountain.jpg',
    );
    expect(screen.getByText('No image available')).toBeTruthy();
    expect(getTrendingMovies).toHaveBeenCalledWith(expect.any(AbortSignal));
  });

  it('does not search when the Movies page has no query', async () => {
    openApp('/movies');
    await screen.findByRole('heading', { name: 'Find a movie' });
    expect(searchMovies).not.toHaveBeenCalled();
    expect(screen.getByText('Enter a movie title to start searching.')).toBeTruthy();
  });

  it('writes the search term to the URL and fetches matching movies', async () => {
    openApp('/movies');
    await screen.findByRole('heading', { name: 'Find a movie' });
    submitSearch('  The Mountain  ');
    await screen.findByText('The Mountain');
    expect(screen.getByTestId('location').textContent).toBe('/movies?query=The+Mountain');
    expect(searchMovies).toHaveBeenCalledWith('The Mountain', expect.any(AbortSignal));
  });

  it('restores the search results when a URL already has a query parameter', async () => {
    openApp('/movies?query=mountain');
    await screen.findByText('The Mountain');
    expect(screen.getByRole('searchbox').value).toBe('mountain');
    expect(searchMovies).toHaveBeenCalledWith('mountain', expect.any(AbortSignal));
  });

  it('opens movie details, switches nested routes and returns to the home page', async () => {
    openApp();
    await screen.findByText('The Mountain');
    clickLink(/The Mountain poster/);
    expect(await screen.findByRole('heading', { name: 'The Mountain (2025)' })).toBeTruthy();
    expect(screen.getByText('User score: 83%')).toBeTruthy();
    expect(screen.getByText('Adventure')).toBeTruthy();
    clickLink('Cast');
    expect(await screen.findByText('Maya Example')).toBeTruthy();
    expect(screen.getByTestId('location').textContent).toBe('/movies/101/cast');
    expect(screen.getByRole('heading', { name: 'The Mountain (2025)' })).toBeTruthy();
    clickLink('Reviews');
    expect(await screen.findByText('A thoughtful adventure.')).toBeTruthy();
    expect(screen.getByTestId('location').textContent).toBe('/movies/101/reviews');
    clickLink(/Go back/);
    expect(await screen.findByRole('heading', { name: 'Trending today' })).toBeTruthy();
    expect(screen.getByTestId('location').textContent).toBe('/');
  });

  it('preserves the search URL when returning from a nested details route', async () => {
    openApp('/movies?query=mountain');
    await screen.findByText('The Mountain');
    clickLink(/The Mountain poster/);
    await screen.findByRole('heading', { name: 'The Mountain (2025)' });
    clickLink('Reviews');
    await screen.findByText('Film Reviewer');
    clickLink(/Go back/);
    expect(await screen.findByRole('heading', { name: 'Find a movie' })).toBeTruthy();
    expect(screen.getByTestId('location').textContent).toBe('/movies?query=mountain');
    expect(await screen.findByText('The Mountain')).toBeTruthy();
  });

  it('supports a direct nested route with no navigation state and falls back to /movies', async () => {
    openApp('/movies/101/cast');
    expect(await screen.findByText('Maya Example')).toBeTruthy();
    expect(getMovieDetails).toHaveBeenCalledWith('101', expect.any(AbortSignal));
    expect(getMovieCast).toHaveBeenCalledWith('101', expect.any(AbortSignal));
    clickLink(/Go back/);
    expect(await screen.findByRole('heading', { name: 'Find a movie' })).toBeTruthy();
    expect(screen.getByTestId('location').textContent).toBe('/movies');
  });

  it('shows the no-results state for an empty search', async () => {
    searchMovies.mockResolvedValue({ results: [] });
    openApp('/movies?query=unknown');
    expect(await screen.findByText('No movies match your search.')).toBeTruthy();
    expect(screen.queryByRole('list')).toBeNull();
  });

  it('shows empty cast and review states', async () => {
    getMovieCast.mockResolvedValue({ cast: [] });
    getMovieReviews.mockResolvedValue({ results: [] });
    openApp('/movies/101/cast');
    expect(await screen.findByText('No cast information available.')).toBeTruthy();
    clickLink('Reviews');
    expect(await screen.findByText('No reviews available for this movie.')).toBeTruthy();
  });

  it('shows errors from the API without crashing the page', async () => {
    getTrendingMovies.mockRejectedValue({
      response: { data: { message: 'TMDB is not configured.' } },
    });
    openApp();
    expect(await screen.findByText('TMDB is not configured.')).toBeTruthy();
  });

  it('handles a missing movie and still provides a back link', async () => {
    getMovieDetails.mockRejectedValue({
      response: { data: { message: 'This movie was not found.' } },
    });
    openApp('/movies/999');
    expect(await screen.findByText('This movie was not found.')).toBeTruthy();
    expect(screen.getByRole('link', { name: /Go back/ }).getAttribute('href')).toBe('/movies');
  });

  it('shows NotFoundPage for an unknown route and links to Home', async () => {
    openApp('/not-a-real-route');
    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeTruthy();
    clickLink('Go to Home');
    expect(await screen.findByRole('heading', { name: 'Trending today' })).toBeTruthy();
    await waitFor(() => expect(screen.getByTestId('location').textContent).toBe('/'));
  });
});
