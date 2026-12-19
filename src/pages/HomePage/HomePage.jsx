import { useEffect, useState } from 'react';
import MovieList from '../../components/MovieList/MovieList.jsx';
import RequestState from '../../components/RequestState/RequestState.jsx';
import { getErrorMessage, getTrendingMovies } from '../../services/movies.js';
import css from './HomePage.module.css';

export default function HomePage() {
  const [movies, setMovies] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    async function loadTrending() {
      try {
        const data = await getTrendingMovies(controller.signal);
        if (!controller.signal.aborted) setMovies(data.results);
      } catch (requestError) {
        if (!controller.signal.aborted) setError(getErrorMessage(requestError));
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }
    void loadTrending();
    return () => controller.abort();
  }, []);

  return (
    <section>
      <div className={css.heading}>
        <h1>Trending today</h1>
        <p>Discover the movies people are watching and talking about.</p>
      </div>
      <RequestState
        loading={isLoading}
        error={error}
        empty={!movies.length ? 'No trending movies available.' : ''}
      />
      {movies.length > 0 && <MovieList movies={movies} />}
    </section>
  );
}
