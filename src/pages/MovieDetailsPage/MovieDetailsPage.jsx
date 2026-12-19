import { Suspense, useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useParams } from 'react-router-dom';
import Poster from '../../components/Poster/Poster.jsx';
import RequestState from '../../components/RequestState/RequestState.jsx';
import { getErrorMessage, getMovieDetails } from '../../services/movies.js';
import css from './MovieDetailsPage.module.css';

function linkClass({ isActive }) {
  return isActive ? `${css.tab} ${css.active}` : css.tab;
}

export default function MovieDetailsPage() {
  const { movieId } = useParams();
  const location = useLocation();
  const backLink = useRef(location.state || '/movies');
  const [movie, setMovie] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setMovie(null);
    setError('');
    setIsLoading(true);
    async function loadMovie() {
      try {
        const data = await getMovieDetails(movieId, controller.signal);
        if (!controller.signal.aborted) setMovie(data);
      } catch (requestError) {
        if (!controller.signal.aborted) setError(getErrorMessage(requestError));
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }
    void loadMovie();
    return () => controller.abort();
  }, [movieId]);

  return (
    <section>
      <Link className={css.back} to={backLink.current}>
        ← Go back
      </Link>
      <RequestState loading={isLoading} error={error} />
      {movie && (
        <>
          <div className={css.hero}>
            <Poster path={movie.poster_path} title={`${movie.title} poster`} eager />
            <div className={css.info}>
              <h1>
                {movie.title}
                {movie.release_date && <span> ({movie.release_date.slice(0, 4)})</span>}
              </h1>
              <p className={css.score}>
                {movie.vote_count > 0
                  ? `User score: ${Math.round(movie.vote_average * 10)}%`
                  : 'User score: Not rated yet'}
              </p>
              <h2>Overview</h2>
              <p>{movie.overview || 'No overview available.'}</p>
              <h2>Genres</h2>
              <p>{movie.genres?.map(({ name }) => name).join(', ') || 'Not listed'}</p>
              {movie.runtime > 0 && <p className={css.runtime}>{movie.runtime} min</p>}
            </div>
          </div>
          <div className={css.additional}>
            <h2>Additional information</h2>
            <nav aria-label="Movie information" className={css.tabs}>
              <NavLink to="cast" state={backLink.current} className={linkClass}>
                Cast
              </NavLink>
              <NavLink to="reviews" state={backLink.current} className={linkClass}>
                Reviews
              </NavLink>
            </nav>
            <Suspense fallback={<RequestState loading />}>
              <Outlet />
            </Suspense>
          </div>
        </>
      )}
    </section>
  );
}
