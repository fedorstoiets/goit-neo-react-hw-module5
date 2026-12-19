import { NavLink } from 'react-router-dom';
import css from './Navigation.module.css';

function linkClass({ isActive }) {
  return isActive ? `${css.link} ${css.active}` : css.link;
}

export default function Navigation() {
  return (
    <header className={css.header}>
      <div className={css.inner}>
        <span className={css.brand}>Movie Finder</span>
        <nav aria-label="Main navigation" className={css.nav}>
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>
          <NavLink to="/movies" className={linkClass}>
            Movies
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
