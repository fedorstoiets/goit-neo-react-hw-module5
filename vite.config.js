import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { handleMovieRequest } from './server/movies.js';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const token = process.env.TMDB_READ_ACCESS_TOKEN || env.TMDB_READ_ACCESS_TOKEN;

  function movieMiddleware(server) {
    server.middlewares.use('/api/movies', (req, res) => {
      void handleMovieRequest(req, res, token);
    });
  }

  return {
    plugins: [
      react(),
      {
        name: 'local-movie-api',
        configureServer: movieMiddleware,
        configurePreviewServer: movieMiddleware,
      },
    ],
    test: { environment: 'jsdom' },
  };
});
