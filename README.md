# React Homework — Module 5: Routing

GoIT Neoversity • Topic 10: Routing

**Movie Finder** is a responsive React application for discovering trending
movies, searching by title, and viewing detailed movie information using the
TMDB API. It demonstrates React Router, URL-based search, nested routes,
asynchronous data fetching with Axios, and route-level code splitting.

## Submission links

- [GitHub repository](https://github.com/fedorstoiets/goit-neo-react-hw-module5)
- [Live application on Vercel](https://goit-neo-react-hw-module5-lime-nine.vercel.app/)
- [Download the latest repository ZIP](https://github.com/fedorstoiets/goit-neo-react-hw-module5/archive/refs/heads/main.zip)

## Implemented functionality

- Browse the daily trending movies on the home page.
- Search movies by title on a separate search page.
- Preserve the search query in the URL with `useSearchParams`.
- Reuse the same movie list component to display trending and search results.
- Open individual movies and display poster, title, year, overview, rating,
  genre information, and runtime when available.
- View cast and reviews through nested React Router routes.
- Return to the original home or search page with the Go back link, even
  after switching between cast and reviews.
- Use `/movies` as the back-link fallback when a movie is opened directly
  without a stored navigation origin.
- Display a NotFoundPage with a link home for unmatched routes.
- Lazy-load route modules with `React.lazy` and `Suspense`.
- Handle loading, empty results, missing poster images, HTTP errors, and
  obsolete requests.

## Routing

The entry point wraps the root `App` with `BrowserRouter`. The root component
defines the route tree using `Routes` and `Route`.

| Route                      | Component        | Responsibility                                  |
| -------------------------- | ---------------- | ----------------------------------------------- |
| `/`                        | HomePage         | Displays daily trending movies                  |
| `/movies`                  | MoviesPage       | Searches by title using `?query=`               |
| `/movies/:movieId`         | MovieDetailsPage | Displays detailed information about a movie     |
| `/movies/:movieId/cast`    | MovieCast        | Displays the cast using the parent Outlet       |
| `/movies/:movieId/reviews` | MovieReviews     | Displays user reviews using the parent Outlet   |
| `*`                        | NotFoundPage     | Displays an unknown-route message and Home link |

The `Navigation` component uses two `NavLink` elements with active styling.
`MovieList` uses `useLocation` and passes the originating location in the
state of each movie's `Link`. `MovieDetailsPage` stores that location in a ref
so its Go back link remains stable as nested links are opened. It renders
the Cast and Reviews navigation with relative `NavLink` destinations and an
`Outlet` for nested content.

All pages and nested cast/review modules are loaded with `React.lazy`.
Suspense displays a loading state while the appropriate route code loads.

## Components and pages

| Component or page | Responsibility                                                  |
| ----------------- | --------------------------------------------------------------- |
| App               | Shared layout, navigation, route configuration, and credits     |
| Navigation        | Main Home and Movies links                                      |
| HomePage          | Fetches and displays trending movies on mount                   |
| MoviesPage        | Manages URL search parameters and fetches matching movies       |
| MovieList         | Reusable list of links to movie details                         |
| MovieDetailsPage  | Reads `movieId`, fetches details, and renders nested navigation |
| MovieCast         | Fetches credits when `movieId` changes                          |
| MovieReviews      | Fetches reviews when `movieId` changes                          |
| Poster            | Builds TMDB image URLs and handles missing or failed images     |
| RequestState      | Displays loading, empty, and error states                       |
| NotFoundPage      | Displays a fallback for unmatched routes                        |

Every component in `src/components` and page in `src/pages` is stored in a
separate matching folder with its JSX and CSS Module file. All use default
exports.

## TMDB API integration

The browser uses Axios to call the same-origin `/api/movies` endpoint.
The shared `server/movies.js` proxy validates and maps requests to these
allowlisted TMDB API resources:

| Resource | TMDB endpoint              |
| -------- | -------------------------- |
| Trending | `/trending/movie/day`      |
| Search   | `/search/movie`            |
| Details  | `/movie/{movieId}`         |
| Cast     | `/movie/{movieId}/credits` |
| Reviews  | `/movie/{movieId}/reviews` |

Vite middleware serves the proxy locally, and `api/movies.js` serves it
as a serverless function on Vercel. The server attaches the API Read Access
Token using an Authorization Bearer header. Credentials are not included
in the browser bundle.

The pages and nested route components use `useState` for results, loaders,
and errors. Their `useEffect` hooks fetch data on mount or when URL
parameters change and cancel obsolete browser requests with AbortController.

Poster and actor image paths are converted to full TMDB image URLs. If an
image path is unavailable or fails to load, the UI displays a placeholder.

## Required TMDB configuration

1. Register or sign in at [TMDB](https://www.themoviedb.org/).
2. Open [API settings](https://www.themoviedb.org/settings/api) and register
   a non-commercial educational application.
3. Copy the **API Read Access Token**, not the shorter API Key.
4. Create `.env.local` from `.env.example` and set:

```dotenv
TMDB_READ_ACCESS_TOKEN=your_api_read_access_token
```

Do not add the `VITE_` prefix. Do not commit real credentials or
`.env.local`; the repository contains only the empty example file.
The backend reads the token server-side. No token is required to build or
run the automated tests, which use mocked API responses.

## Technology stack

- React 19 — functional components, hooks, JSX, and lazy code splitting.
- Vite 7 — development server, proxy middleware, and optimized builds.
- React Router — navigation, nested routes, and URL search parameters.
- Axios — HTTP requests in the browser and server.
- CSS Modules — scoped and responsive styling.
- ESLint and Prettier — code quality and formatting.
- Vitest and React Testing Library — automated tests.
- GitHub Actions — CI checks.
- Vercel — production hosting and serverless API functionality.

## Project structure

```text
goit-neo-react-hw-module5/
├── .github/
│   └── workflows/
│       └── ci.yml
├── api/
│   └── movies.js
├── server/
│   └── movies.js
├── public/
│   └── tmdb-logo.svg
├── src/
│   ├── components/
│   │   ├── App/
│   │   ├── Navigation/
│   │   ├── MovieList/
│   │   ├── MovieCast/
│   │   ├── MovieReviews/
│   │   ├── Poster/
│   │   └── RequestState/
│   ├── pages/
│   │   ├── HomePage/
│   │   ├── MoviesPage/
│   │   ├── MovieDetailsPage/
│   │   └── NotFoundPage/
│   ├── services/
│   │   └── movies.js
│   ├── index.css
│   └── main.jsx
├── tests/
│   ├── App.test.jsx
│   ├── fixtures.js
│   └── movies.test.js
├── .env.example
├── .prettierrc.json
├── eslint.config.js
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── vercel.json
└── README.md
```

Each component/page folder contains its matching `.jsx` and `.module.css`
files.

## Getting started

Use Node.js 22.12+ (or a compatible newer release) and npm.

```bash
git clone https://github.com/fedorstoiets/goit-neo-react-hw-module5.git
cd goit-neo-react-hw-module5
npm ci
```

In PowerShell, copy the example environment file and open it:

```powershell
Copy-Item .env.example .env.local
code .env.local
```

Insert your token, save, and start the development server:

```bash
npm run dev
```

Open the URL displayed by Vite (normally `http://localhost:5173/`).
Restart the server after editing the environment variables.

## Quality checks

```bash
npm run format:check
npm run lint
npm test
npm run build
```

| Command                | Purpose                                       |
| ---------------------- | --------------------------------------------- |
| `npm run dev`          | Start Vite and local API middleware           |
| `npm run format`       | Apply Prettier formatting                     |
| `npm run format:check` | Verify formatting without modifying files     |
| `npm run lint`         | Run ESLint                                    |
| `npm test`             | Run automated tests with mocked API responses |
| `npm run build`        | Generate production files in `dist/`          |
| `npm run preview`      | Preview the production build locally          |

All 23 automated tests pass. They verify navigation, search, details, nested
routes, back links, error and empty states, and the server API proxy.
The build generates separate route chunks. GitHub Actions checks
installation, formatting, lint, tests, and production build.

## Acceptance checklist

- [x] Repository is named `goit-neo-react-hw-module5`.
- [x] GitHub and Vercel submission links are provided.
- [x] The project uses Vite.
- [x] The live application was tested without browser console errors or warnings.
- [x] Each component has a matching folder, JSX file and CSS Module.
- [x] Each page has a matching folder, JSX file and CSS Module.
- [x] Components and pages use default exports.
- [x] JavaScript is clean and formatted with Prettier.
- [x] Component and page styling uses CSS Modules.
- [x] All required routes, search parameters, nested navigation, back-link
      behavior, and lazy loading are implemented.

## Live browser verification

The deployed Vercel page returned HTTP 200. A Chromium smoke test verified
20 trending movies, a real title search for Inception, movie details,
52 cast entries, nine reviews, and an originating search link restored by
Go back. Direct navigation and refresh on the nested Cast route worked,
including the default back link to /movies. An unmatched route rendered the
NotFoundPage and its Home link. All tested TMDB requests returned HTTP 200.
The page fit a 360-pixel mobile viewport without horizontal overflow. No
console errors, warnings, or failed network requests were observed.

## Deployment

The repository's `vercel.json` configures the Vite framework, build command
`npm run build`, and output directory `dist`. The single-page application
rewrite allows direct access to nested routes. The Vercel serverless
function handles the TMDB proxy endpoint.

Configure `TMDB_READ_ACCESS_TOKEN` under Environment Variables for the
Production environment and redeploy after changing the variable.

## Credits

This product uses the TMDB API but is not endorsed or certified by TMDB.

- [TMDB documentation](https://developer.themoviedb.org/docs/authentication-application)
- [TMDB image basics](https://developer.themoviedb.org/docs/image-basics)
- [TMDB attribution requirements](https://developer.themoviedb.org/docs/faq)
- Unmodified TMDB logo by Travis Bell, obtained via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Tmdb.new.logo.svg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
