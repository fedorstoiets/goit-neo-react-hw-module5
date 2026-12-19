import css from './RequestState.module.css';

export default function RequestState({ loading = false, error = '', empty = '' }) {
  if (loading) {
    return (
      <p className={css.loading} role="status">
        <span className={css.spinner} aria-hidden="true" />
        Loading…
      </p>
    );
  }
  if (error) {
    return (
      <p className={css.error} role="alert">
        {error}
      </p>
    );
  }
  return empty ? (
    <p className={css.empty} role="status">
      {empty}
    </p>
  ) : null;
}
