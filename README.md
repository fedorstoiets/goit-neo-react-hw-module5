# Movie Finder

Neoversity React homework: Theme 10 (Routing), Module 5.

A React + Vite application for trending movies, movie search and detailed movie information, powered by TMDB and Axios. React Router provides navigation, URL-based search and nested cast/review routes, with React.lazy and Suspense for route-level code splitting.

## Configure TMDB

1. Register or sign in at [TMDB](https://www.themoviedb.org/).
2. Open [API settings](https://www.themoviedb.org/settings/api) and request access for a non-commercial educational application.
3. Copy the **API Read Access Token**.
4. Copy `.env.example` to `.env.local` and fill in `TMDB_READ_ACCESS_TOKEN`.

Do not commit the token, the API key or `.env.local`. The local Vite middleware and Vercel function share a server-side proxy that attaches the Bearer token only to authorized, allowlisted TMDB requests. No credentials are bundled in the browser.

PowerShell:

```powershell
Copy-Item .env.example .env.local
code .env.local
npm ci
npm run dev
```

Use Node.js 22.12+ (or a compatible newer release). Open the local URL printed by Vite. Restart the dev server after editing environment variables.

## Routes

| Route                      | UI                                                  |
| -------------------------- | --------------------------------------------------- |
| `/`                        | HomePage — daily trending movies                    |
| `/movies`                  | MoviesPage — search using `?query=`                 |
| `/movies/:movieId`         | MovieDetailsPage — overview, rating, genres, poster |
| `/movies/:movieId/cast`    | MovieCast — nested cast list                        |
| `/movies/:movieId/reviews` | MovieReviews — nested reviews                       |
| `*`                        | NotFoundPage — unknown route and Home link          |

MovieList passes the originating location through link state. MovieDetailsPage keeps that location in a ref so Go back restores the originating search or home page; direct links use /movies. Cast and reviews use the parent Outlet.

Every page and component has its own JSX and CSS Module file and a default export. The UI handles loading, missing images, empty responses, HTTP failures and stale requests.

## Quality checks

```bash
npm run format:check
npm run lint
npm test
npm run build
```

Tests mock the TMDB API, so no token or live quota is required.

## Deploy on Vercel

Import the repository with the Vite preset. Add `TMDB_READ_ACCESS_TOKEN` under the project's Environment Variables and deploy. The output directory is `dist`; the SPA rewrite enables direct access to nested routes. The serverless endpoint is `api/movies.js`. Live API access and deployment remain pending.

## Credits

This product uses the TMDB API but is not endorsed or certified by TMDB.

- [TMDB documentation](https://developer.themoviedb.org/docs/authentication-application)
- [TMDB image basics](https://developer.themoviedb.org/docs/image-basics)
- [TMDB attribution requirements](https://developer.themoviedb.org/docs/faq)
- Unmodified TMDB logo by Travis Bell, obtained via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Tmdb.new.logo.svg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
