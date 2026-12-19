import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import MovieList from '../../components/MovieList/MovieList.jsx';
import RequestState from '../../components/RequestState/RequestState.jsx';
import { getErrorMessage, searchMovies } from '../../services/movies.js';
import css from './MoviesPage.module.css';

export default function MoviesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = (searchParams.get('query') || '').trim();
  const [movies, setMovies] = useState([]);
  const [isLoading, setIsLoading] = useState(Boolean(query));
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setMovies([]);
    setError('');
    setIsLoading(Boolean(query));
    if (!query) return () => controller.abort();

    async function loadMovies() {
      try {
        const data = await searchMovies(query, controller.signal);
        if (!controller.signal.aborted) setMovies(data.results);
      } catch (requestError) {
        if (!controller.signal.aborted) setError(getErrorMessage(requestError));
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }
    void loadMovies();
    return () => controller.abort();
  }, [query]);

  function handleSubmit(event) {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get('query').trim();
    setSearchParams(value ? { query: value } : {});
  }

  return (
    <section>
      <h1 className={css.heading}>Find a movie</h1>
      <form className={css.form} onSubmit={handleSubmit}>
        <input
          key={query}
          type="search"
          name="query"
          aria-label="Search movies"
          placeholder="Enter a movie title"
          autoComplete="off"
          defaultValue={query}
          maxLength={200}
        />
        <button type="submit">Search</button>
      </form>
      {!query ? (
        <p className={css.prompt}>Enter a movie title to start searching.</p>
      ) : (
        <>
          <RequestState
            loading={isLoading}
            error={error}
            empty={!movies.length ? 'No movies match your search.' : ''}
          />
          {movies.length > 0 && <MovieList movies={movies} />}
        </>
      )}
    </section>
  );
}
