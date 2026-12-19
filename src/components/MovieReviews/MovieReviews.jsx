import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import RequestState from '../RequestState/RequestState.jsx';
import { getErrorMessage, getMovieReviews } from '../../services/movies.js';
import css from './MovieReviews.module.css';

export default function MovieReviews() {
  const { movieId } = useParams();
  const [reviews, setReviews] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setReviews([]);
    setError('');
    setIsLoading(true);
    async function loadReviews() {
      try {
        const data = await getMovieReviews(movieId, controller.signal);
        if (!controller.signal.aborted) setReviews(data.results);
      } catch (requestError) {
        if (!controller.signal.aborted) setError(getErrorMessage(requestError));
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }
    void loadReviews();
    return () => controller.abort();
  }, [movieId]);

  return (
    <section aria-label="Reviews">
      <RequestState
        loading={isLoading}
        error={error}
        empty={!reviews.length ? 'No reviews available for this movie.' : ''}
      />
      {reviews.length > 0 && (
        <ul className={css.list}>
          {reviews.map((review) => (
            <li key={review.id} className={css.review}>
              <div className={css.header}>
                <h3>{review.author}</h3>
                {review.author_details?.rating != null && (
                  <span>{review.author_details.rating}/10</span>
                )}
              </div>
              <p>{review.content}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
