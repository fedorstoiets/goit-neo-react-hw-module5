import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Poster from '../Poster/Poster.jsx';
import RequestState from '../RequestState/RequestState.jsx';
import { getErrorMessage, getMovieCast } from '../../services/movies.js';
import css from './MovieCast.module.css';

export default function MovieCast() {
  const { movieId } = useParams();
  const [cast, setCast] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setCast([]);
    setError('');
    setIsLoading(true);
    async function loadCast() {
      try {
        const data = await getMovieCast(movieId, controller.signal);
        if (!controller.signal.aborted) setCast(data.cast);
      } catch (requestError) {
        if (!controller.signal.aborted) setError(getErrorMessage(requestError));
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }
    void loadCast();
    return () => controller.abort();
  }, [movieId]);

  return (
    <section aria-label="Cast">
      <RequestState
        loading={isLoading}
        error={error}
        empty={!cast.length ? 'No cast information available.' : ''}
      />
      {cast.length > 0 && (
        <ul className={css.list}>
          {cast.map((actor) => (
            <li key={actor.credit_id || actor.id} className={css.card}>
              <Poster path={actor.profile_path} title={actor.name} size="w185" />
              <div>
                <h3>{actor.name}</h3>
                <p>{actor.character || 'Role not listed'}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
