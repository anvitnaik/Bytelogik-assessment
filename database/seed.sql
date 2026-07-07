INSERT INTO players (name, age, rating, country, email, phone) VALUES
  ('Magnus Carlsen',       35, 2830, 'Norway',        'magnus@chess.com',      '+47-555-0101'),
  ('Hikaru Nakamura',      38, 2760, 'United States', 'hikaru@chess.com',      '+1-555-0102'),
  ('Ding Liren',           33, 2780, 'China',         'dingliren@chess.com',   '+86-555-0103'),
  ('Fabiano Caruana',      33, 2790, 'United States', 'fabiano@chess.com',     '+1-555-0104'),
  ('Ian Nepomniachtchi',   35, 2770, 'Russia',        'nepo@chess.com',        '+7-555-0105'),
  ('Anish Giri',           31, 2740, 'Netherlands',   'anish@chess.com',       '+31-555-0106'),
  ('Alireza Firouzja',     22, 2750, 'France',        'alireza@chess.com',     '+33-555-0107'),
  ('Praggnanandhaa R',     20, 2720, 'India',         'pragg@chess.com',       '+91-555-0108'),
  ('Wei Yi',               26, 2710, 'China',         'weiyi@chess.com',       '+86-555-0109'),
  ('Nodirbek Abdusattorov',21, 2730, 'Uzbekistan',    'nodirbek@chess.com',    '+998-555-0110'),
  ('Gukesh D',             19, 2740, 'India',         'gukesh@chess.com',      '+91-555-0111'),
  ('Vincent Keymer',       20, 2700, 'Germany',       'vincent@chess.com',     '+49-555-0112');

INSERT INTO tournaments (name, location, start_date, end_date, status, max_players, description) VALUES
  (
    'World Blitz Championship 2026',
    'Dubai, UAE',
    '2026-07-01', '2026-07-10',
    'active',
    16,
    'The premier blitz chess event featuring top grandmasters from around the globe.'
  ),
  (
    'Candidates Tournament 2026',
    'Toronto, Canada',
    '2026-09-15', '2026-10-05',
    'upcoming',
    8,
    'Eight elite players compete for the right to challenge the World Champion.'
  ),
  (
    'Tata Steel Masters 2026',
    'Wijk aan Zee, Netherlands',
    '2026-01-10', '2026-01-26',
    'completed',
    14,
    'One of the strongest and most traditional round-robin tournaments in the world.'
  );

INSERT INTO tournament_players (tournament_id, player_id) VALUES
  (1, 1),
  (1, 2),
  (1, 3),
  (1, 4),
  (1, 7),
  (1, 8),
  (1, 10),
  (1, 11);

INSERT INTO tournament_players (tournament_id, player_id) VALUES
  (2, 4),
  (2, 5),
  (2, 8),
  (2, 11);

INSERT INTO tournament_players (tournament_id, player_id) VALUES
  (3, 1),
  (3, 3),
  (3, 6),
  (3, 9),
  (3, 11),
  (3, 12);

INSERT INTO matches (tournament_id, player1_id, player2_id, winner_id, round) VALUES
  (1, 1,  2,  1,  1),
  (1, 3,  4,  4,  1),
  (1, 7,  8,  7,  1),
  (1, 10, 11, 11, 1);

INSERT INTO matches (tournament_id, player1_id, player2_id, winner_id, round) VALUES
  (1, 1, 4, NULL, 2),
  (1, 7, 11, NULL, 2);
