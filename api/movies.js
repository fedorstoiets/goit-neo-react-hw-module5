import { handleMovieRequest } from '../server/movies.js';

export default function handler(req, res) {
  return handleMovieRequest(req, res, process.env.TMDB_READ_ACCESS_TOKEN);
}
