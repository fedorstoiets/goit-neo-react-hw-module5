import { Link, useLocation } from 'react-router-dom';
import Poster from '../Poster/Poster.jsx';
import css from './MovieList.module.css';

export default function MovieList({ movies }) {
  const location = useLocation();

  return (
    <ul className={css.list}>
      {movies.map((movie) => (
        <li key={movie.id}>
          <Link to={`/movies/${movie.id}`} state={location} className={css.card}>
            <Poster path={movie.poster_path} title={`${movie.title} poster`} />
            <div className={css.details}>
              <span className={css.title}>{movie.title}</span>
              <div className={css.metadata}>
                <span>{movie.release_date?.slice(0, 4) || 'Year unknown'}</span>
                {movie.vote_count > 0 && <span>{Math.round(movie.vote_average * 10)}%</span>}
              </div>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
