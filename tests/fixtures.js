export const movies = [
  {
    id: 101,
    title: 'The Mountain',
    poster_path: '/mountain.jpg',
    release_date: '2025-02-20',
    vote_average: 8.3,
    vote_count: 100,
  },
  {
    id: 202,
    title: 'Ocean Stories',
    poster_path: null,
    release_date: '2024-05-10',
    vote_average: 7.1,
    vote_count: 50,
  },
];

export const details = {
  ...movies[0],
  overview: 'An expedition into the mountains.',
  genres: [{ id: 12, name: 'Adventure' }],
  runtime: 115,
};

export const cast = [
  {
    id: 12,
    credit_id: 'credit-12',
    name: 'Maya Example',
    character: 'The Guide',
    profile_path: null,
  },
];

export const reviews = [
  {
    id: 'review-1',
    author: 'Film Reviewer',
    content: 'A thoughtful adventure.',
    author_details: { rating: 8 },
  },
];
