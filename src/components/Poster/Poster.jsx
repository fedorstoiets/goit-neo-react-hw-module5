import { useState } from 'react';
import { getImageUrl } from '../../services/movies.js';
import css from './Poster.module.css';

export default function Poster({ path, title, size = 'w500', eager = false }) {
  const [failedImage, setFailedImage] = useState(null);
  const hasImage = path && failedImage !== path;

  return (
    <div className={css.poster}>
      {hasImage ? (
        <img
          src={getImageUrl(path, size)}
          alt={title}
          loading={eager ? 'eager' : 'lazy'}
          onError={() => setFailedImage(path)}
        />
      ) : (
        <span className={css.placeholder}>No image available</span>
      )}
    </div>
  );
}
