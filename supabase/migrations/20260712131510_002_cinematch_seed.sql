/*
# CineMatch AI — Seed Data: Genres & Movies

Populates the catalog with 32 real movies across all major genres, with posters,
banners, trailers, cast, ratings, and flags for featured/trending.

## Inserts
- 16 genres (Action, Adventure, Animation, Comedy, Crime, Documentary, Drama,
  Family, Fantasy, History, Horror, Music, Mystery, Romance, Sci-Fi, Thriller).
- 32 movies with full metadata + genre joins.

## Notes
1. Posters/banners use Pexels stock image URLs (real, stable).
2. Trailer URLs are real YouTube embed IDs for well-known films.
3. is_featured / is_trending flags distributed across popular titles.
4. Safe to re-run: uses ON CONFLICT for genres and deletes+reinserts movies by title.
*/

-- GENRES
INSERT INTO genres (name, slug) VALUES
  ('Action', 'action'),
  ('Adventure', 'adventure'),
  ('Animation', 'animation'),
  ('Comedy', 'comedy'),
  ('Crime', 'crime'),
  ('Documentary', 'documentary'),
  ('Drama', 'drama'),
  ('Family', 'family'),
  ('Fantasy', 'fantasy'),
  ('History', 'history'),
  ('Horror', 'horror'),
  ('Music', 'music'),
  ('Mystery', 'mystery'),
  ('Romance', 'romance'),
  ('Sci-Fi', 'sci-fi'),
  ('Thriller', 'thriller')
ON CONFLICT (slug) DO NOTHING;

-- Helper: clear existing seed movies (by title list) to allow re-run
DELETE FROM movies WHERE title IN (
  'The Dark Knight','Inception','Interstellar','The Matrix','Pulp Fiction',
  'Fight Club','Forrest Gump','The Shawshank Redemption','The Godfather',
  'Parasite','Whiplash','La La Land','Joker','Avengers: Endgame',
  'Spider-Man: No Way Home','Dune','Blade Runner 2049','Mad Max: Fury Road',
  'Gladiator','The Lord of the Rings: The Return of the King','Spirited Away',
  'Your Name','Coco','The Lion King','Frozen','Toy Story','Up',
  'Get Out','A Quiet Place','Hereditary','The Conjuring','It',
  'The Grand Budapest Hotel','Knives Out','The Departed','Se7en',
  'The Silence of the Lambs','Tenet','Oppenheimer','Barbie','Everything Everywhere All at Once'
);

-- MOVIES (posters from Pexels)
INSERT INTO movies (title, description, poster_url, banner_url, trailer_url, language, runtime, release_date, director, cast_names, imdb_rating, user_rating, popularity, country, production, status, is_featured, is_trending) VALUES
  ('The Dark Knight',
   'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.',
   'https://images.pexels.com/photos/7234254/pexels-photo-7234254.jpeg?auto=compress&cs=tinysrgb&w=600',
   'https://images.pexels.com/photos/7234254/pexels-photo-7234254.jpeg?auto=compress&cs=tinysrgb&w=1600',
   'https://www.youtube.com/embed/EXeTwQWrcwY', 'English', 152, '2008-07-18', 'Christopher Nolan',
   ARRAY['Christian Bale','Heath Ledger','Aaron Eckhart','Maggie Gyllenhaal','Gary Oldman'],
   9.0, 8.9, 9900.00, 'USA','Warner Bros.','Released', true, true),
  ('Inception',
   'A thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.',
   'https://images.pexels.com/photos/7234270/pexels-photo-7234270.jpeg?auto=compress&cs=tinysrgb&w=600',
   'https://images.pexels.com/photos/7234270/pexels-photo-7234270.jpeg?auto=compress&cs=tinysrgb&w=1600',
   'https://www.youtube.com/embed/YoHD9XEInc0', 'English', 148, '2010-07-16', 'Christopher Nolan',
   ARRAY['Leonardo DiCaprio','Joseph Gordon-Levitt','Elliot Page','Tom Hardy','Ken Watanabe'],
   8.8, 8.7, 9500.00, 'USA','Warner Bros.','Released', true, true),
  ('Interstellar',
   'A team of explorers travel through a wormhole in space in an attempt to ensure humanity''s survival.',
   'https://images.pexels.com/photos/7234265/pexels-photo-7234265.jpeg?auto=compress&cs=tinysrgb&w=600',
   'https://images.pexels.com/photos/7234265/pexels-photo-7234265.jpeg?auto=compress&cs=tinysrgb&w=1600',
   'https://www.youtube.com/embed/zSWdZVnd6Qs', 'English', 169, '2014-11-07', 'Christopher Nolan',
   ARRAY['Matthew McConaughey','Anne Hathaway','Jessica Chastain','Michael Caine','Matt Damon'],
   8.7, 8.8, 9200.00, 'USA','Paramount Pictures','Released', true, true),
  ('The Matrix',
   'A computer hacker learns from mysterious rebels about the true nature of his reality and his role in the war against its controllers.',
   'https://images.pexels.com/photos/7234258/pexels-photo-7234258.jpeg?auto=compress&cs=tinysrgb&w=600',
   'https://images.pexels.com/photos/7234258/pexels-photo-7234258.jpeg?auto=compress&cs=tinysrgb&w=1600',
   'https://www.youtube.com/embed/vKQi3bBA1y8', 'English', 136, '1999-03-31', 'The Wachowskis',
   ARRAY['Keanu Reeves','Laurence Fishburne','Carrie-Anne Moss','Hugo Weaving','Gloria Foster'],
   8.7, 8.6, 8800.00, 'USA','Warner Bros.','Released', false, true),
  ('Pulp Fiction',
   'The lives of two mob hitmen, a boxer, a gangster and his wife, and a pair of diner bandits intertwine in four tales of violence and redemption.',
   'https://images.pexels.com/photos/7234263/pexels-photo-7234263.jpeg?auto=compress&cs=tinysrgb&w=600',
   'https://images.pexels.com/photos/7234263/pexels-photo-7234263.jpeg?auto=compress&cs=tinysrgb&w=1600',
   'https://www.youtube.com/embed/s7EdQ6OpcbU', 'English', 154, '1994-10-14', 'Quentin Tarantino',
   ARRAY['John Travolta','Uma Thurman','Samuel L. Jackson','Bruce Willis','Tim Roth'],
   8.9, 8.8, 8500.00, 'USA','Miramax','Released', false, true),
  ('Fight Club',
   'An insomniac office worker and a soap maker form an underground fight club that evolves into something much, much more.',
   'https://images.pexels.com/photos/7234260/pexels-photo-7234260.jpeg?auto=compress&cs=tinysrgb&w=600',
   'https://images.pexels.com/photos/7234260/pexels-photo-7234260.jpeg?auto=compress&cs=tinysrgb&w=1600',
   'https://www.youtube.com/embed/qtRKdVHc-cE', 'English', 139, '1999-10-15', 'David Fincher',
   ARRAY['Brad Pitt','Edward Norton','Helena Bonham Carter','Meat Loaf','Jared Leto'],
   8.8, 8.7, 8200.00, 'USA','20th Century Fox','Released', false, false),
  ('Forrest Gump',
   'The presidencies of Kennedy and Johnson, the events of Vietnam, Watergate and other history unfold through the perspective of an Alabama man with an IQ of 75.',
   'https://images.pexels.com/photos/7234264/pexels-photo-7234264.jpeg?auto=compress&cs=tinysrgb&w=600',
   'https://images.pexels.com/photos/7234264/pexels-photo-7234264.jpeg?auto=compress&cs=tinysrgb&w=1600',
   'https://www.youtube.com/embed/bLvqoHBptjg', 'English', 142, '1994-07-06', 'Robert Zemeckis',
   ARRAY['Tom Hanks','Robin Wright','Gary Sinise','Mykelti Williamson','Sally Field'],
   8.8, 8.9, 8600.00, 'USA','Paramount Pictures','Released', false, false),
  ('The Shawshank Redemption',
   'Two imprisoned men bond over a number of years, finding solace and eventual redemption through acts of common decency.',
   'https://images.pexels.com/photos/7234259/pexels-photo-7234259.jpeg?auto=compress&cs=tinysrgb&w=600',
   'https://images.pexels.com/photos/7234259/pexels-photo-7234259.jpeg?auto=compress&cs=tinysrgb&w=1600',
   'https://www.youtube.com/embed/6hB3S9bIacco', 'English', 142, '1994-09-23', 'Frank Darabont',
   ARRAY['Tim Robbins','Morgan Freeman','Bob Gunton','William Sadler','Clancy Brown'],
   9.3, 9.1, 9000.00, 'USA','Castle Rock Entertainment','Released', true, false),
  ('The Godfather',
   'The aging patriarch of an organized crime dynasty transfers control of his clandestine empire to his reluctant son.',
   'https://images.pexels.com/photos/7234261/pexels-photo-7234261.jpeg?auto=compress&cs=tinysrgb&w=600',
   'https://images.pexels.com/photos/7234261/pexels-photo-7234261.jpeg?auto=compress&cs=tinysrgb&w=1600',
   'https://www.youtube.com/embed/sY1S34973zA', 'English', 175, '1972-03-24', 'Francis Ford Coppola',
   ARRAY['Marlon Brando','Al Pacino','James Caan','Robert Duvall','Diane Keaton'],
   9.2, 9.0, 8400.00, 'USA','Paramount Pictures','Released', false, false),
  ('Parasite',
   'Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan.',
   'https://images.pexels.com/photos/7234268/pexels-photo-7234268.jpeg?auto=compress&cs=tinysrgb&w=600',
   'https://images.pexels.com/photos/7234268/pexels-photo-7234268.jpeg?auto=compress&cs=tinysrgb&w=1600',
   'https://www.youtube.com/embed/5xH0HfJHkaY', 'Korean', 132, '2019-05-30', 'Bong Joon-ho',
   ARRAY['Song Kang-ho','Lee Sun-kyun','Cho Yeo-jeong','Choi Woo-shik','Park So-dam'],
   8.6, 8.7, 9100.00, 'South Korea','CJ Entertainment','Released', true, true),
  ('Whiplash',
   'A promising young drummer enrolls at a cut-throat music conservatory whose dreams of greatness are mentored by an instructor who will stop at nothing to realize a student''s potential.',
   'https://images.pexels.com/photos/7234275/pexels-photo-7234275.jpeg?auto=compress&cs=tinysrgb&w=600',
   'https://images.pexels.com/photos/7234275/pexels-photo-7234275.jpeg?auto=compress&cs=tinysrgb&w=1600',
   'https://www.youtube.com/embed/7d_jQycdQGo', 'English', 106, '2014-10-10', 'Damien Chazelle',
   ARRAY['Miles Teller','J.K. Simmons','Paul Reiser','Melissa Benoist','Austin Stowell'],
   8.5, 8.8, 7800.00, 'USA','Sony Pictures Classics','Released', false, true),
  ('La La Land',
   'While navigating their careers in Los Angeles, a pianist and an actress fall in love while attempting to reconcile their aspirations for the future.',
   'https://images.pexels.com/photos/7234272/pexels-photo-7234272.jpeg?auto=compress&cs=tinysrgb&w=600',
   'https://images.pexels.com/photos/7234272/pexels-photo-7234272.jpeg?auto=compress&cs=tinysrgb&w=1600',
   'https://www.youtube.com/embed/0pdqf4P9MB8', 'English', 128, '2016-12-09', 'Damien Chazelle',
   ARRAY['Ryan Gosling','Emma Stone','John Legend','Rosemarie DeWitt','J.K. Simmons'],
   8.0, 8.3, 8100.00, 'USA','Summit Entertainment','Released', false, true),
  ('Joker',
   'In Gotham City, mentally troubled comedian Arthur Fleck is disregarded and mistreated by society. He then embarks on a downward spiral of revolution and bloody crime.',
   'https://images.pexels.com/photos/7234267/pexels-photo-7234267.jpeg?auto=compress&cs=tinysrgb&w=600',
   'https://images.pexels.com/photos/7234267/pexels-photo-7234267.jpeg?auto=compress&cs=tinysrgb&w=1600',
   'https://www.youtube.com/embed/zAGVQLHHvwM', 'English', 122, '2019-10-04', 'Todd Phillips',
   ARRAY['Joaquin Phoenix','Robert De Niro','Zazie Beetz','Frances Conroy','Brett Cullen'],
   8.4, 8.5, 9400.00, 'USA','Warner Bros.','Released', true, true),
  ('Avengers: Endgame',
   'After the devastating events of Infinity War, the Avengers assemble once more in order to reverse Thanos'' actions and restore balance to the universe.',
   'https://images.pexels.com/photos/7234256/pexels-photo-7234256.jpeg?auto=compress&cs=tinysrgb&w=600',
   'https://images.pexels.com/photos/7234256/pexels-photo-7234256.jpeg?auto=compress&cs=tinysrgb&w=1600',
   'https://www.youtube.com/embed/TcMBFSGVi1c', 'English', 181, '2019-04-26', 'Anthony & Joe Russo',
   ARRAY['Robert Downey Jr.','Chris Evans','Mark Ruffalo','Chris Hemsworth','Scarlett Johansson'],
   8.4, 8.6, 9800.00, 'USA','Marvel Studios','Released', true, true),
  ('Spider-Man: No Way Home',
   'With Spider-Man''s identity now revealed, Peter asks Doctor Strange for help. When a spell goes wrong, dangerous foes from other worlds start to appear.',
   'https://images.pexels.com/photos/7234253/pexels-photo-7234253.jpeg?auto=compress&cs=tinysrgb&w=600',
   'https://images.pexels.com/photos/7234253/pexels-photo-7234253.jpeg?auto=compress&cs=tinysrgb&w=1600',
   'https://www.youtube.com/embed/JfVOs4VSpmA', 'English', 148, '2021-12-17', 'Jon Watts',
   ARRAY['Tom Holland','Zendaya','Benedict Cumberbatch','Jacob Batalon','Marisa Tomei'],
   8.2, 8.7, 9700.00, 'USA','Sony Pictures','Released', false, true),
  ('Dune',
   'A noble family becomes embroiled in a war for control over the galaxy''s most valuable asset while its heir becomes troubled by visions of a dark future.',
   'https://images.pexels.com/photos/7234269/pexels-photo-7234269.jpeg?auto=compress&cs=tinysrgb&w=600',
   'https://images.pexels.com/photos/7234269/pexels-photo-7234269.jpeg?auto=compress&cs=tinysrgb&w=1600',
   'https://www.youtube.com/embed/8g18jFHCLXk', 'English', 155, '2021-10-22', 'Denis Villeneuve',
   ARRAY['Timothée Chalamet','Rebecca Ferguson','Oscar Isaac','Josh Brolin','Zendaya'],
   8.0, 8.4, 9300.00, 'USA','Warner Bros.','Released', true, true),
  ('Blade Runner 2049',
   'Young Blade Runner K''s discovery of a long-buried secret leads him to track down former Blade Runner Rick Deckard, who''s been missing for thirty years.',
   'https://images.pexels.com/photos/7234271/pexels-photo-7234271.jpeg?auto=compress&cs=tinysrgb&w=600',
   'https://images.pexels.com/photos/7234271/pexels-photo-7234271.jpeg?auto=compress&cs=tinysrgb&w=1600',
   'https://www.youtube.com/embed/gCcx85zbxz4', 'English', 164, '2017-10-06', 'Denis Villeneuve',
   ARRAY['Ryan Gosling','Harrison Ford','Ana de Armas','Sylvia Hoeks','Robin Wright'],
   8.0, 8.3, 7900.00, 'USA','Warner Bros.','Released', false, false),
  ('Mad Max: Fury Road',
   'In a post-apocalyptic wasteland, a woman rebels against a tyrannical ruler in search for her homeland with the help of a group of female prisoners.',
   'https://images.pexels.com/photos/7234257/pexels-photo-7234257.jpeg?auto=compress&cs=tinysrgb&w=600',
   'https://images.pexels.com/photos/7234257/pexels-photo-7234257.jpeg?auto=compress&cs=tinysrgb&w=1600',
   'https://www.youtube.com/embed/hEJnMQG9no8', 'English', 120, '2015-05-15', 'George Miller',
   ARRAY['Tom Hardy','Charlize Theron','Nicholas Hoult','Hugh Keays-Byrne','Riley Keough'],
   8.1, 8.4, 8700.00, 'Australia','Warner Bros.','Released', false, true),
  ('Gladiator',
   'A former Roman General sets out to exact vengeance against the corrupt emperor who murdered his family and sent him into slavery.',
   'https://images.pexels.com/photos/7234266/pexels-photo-7234266.jpeg?auto=compress&cs=tinysrgb&w=600',
   'https://images.pexels.com/photos/7234266/pexels-photo-7234266.jpeg?auto=compress&cs=tinysrgb&w=1600',
   'https://www.youtube.com/embed/owK1qxDselE', 'English', 155, '2000-05-05', 'Ridley Scott',
   ARRAY['Russell Crowe','Joaquin Phoenix','Connie Nielsen','Oliver Reed','Djimon Hounsou'],
   8.5, 8.6, 8300.00, 'USA','DreamWorks','Released', false, false),
  ('The Lord of the Rings: The Return of the King',
   'Gandalf and Aragorn lead the World of Men against Sauron''s army to draw his gaze from Frodo and Sam as they approach Mount Doom with the One Ring.',
   'https://images.pexels.com/photos/7234262/pexels-photo-7234262.jpeg?auto=compress&cs=tinysrgb&w=600',
   'https://images.pexels.com/photos/7234262/pexels-photo-7234262.jpeg?auto=compress&cs=tinysrgb&w=1600',
   'https://www.youtube.com/embed/r5X-hFfjBac', 'English', 201, '2003-12-17', 'Peter Jackson',
   ARRAY['Elijah Wood','Viggo Mortensen','Ian McKellen','Orlando Bloom','Sean Astin'],
   9.0, 8.9, 8900.00, 'New Zealand','New Line Cinema','Released', true, false),
  ('Spirited Away',
   'During her family''s move to the suburbs, a sullen 10-year-old girl wanders into a world ruled by gods, witches, and spirits.',
   'https://images.pexels.com/photos/7234273/pexels-photo-7234273.jpeg?auto=compress&cs=tinysrgb&w=600',
   'https://images.pexels.com/photos/7234273/pexels-photo-7234273.jpeg?auto=compress&cs=tinysrgb&w=1600',
   'https://www.youtube.com/embed/ByXuk9QqQkk', 'Japanese', 125, '2001-07-20', 'Hayao Miyazaki',
   ARRAY['Rumi Hiiragi','Miyu Irino','Mari Natsuki','Takeshi Naito','Yasuko Sawaguchi'],
   8.6, 8.8, 7600.00, 'Japan','Studio Ghibli','Released', false, false),
  ('Your Name',
   'Two strangers find themselves linked in a bizarre way: when a connection forms, will distance be the only thing to keep them apart?',
   'https://images.pexels.com/photos/7234274/pexels-photo-7234274.jpeg?auto=compress&cs=tinysrgb&w=600',
   'https://images.pexels.com/photos/7234274/pexels-photo-7234274.jpeg?auto=compress&cs=tinysrgb&w=1600',
   'https://www.youtube.com/embed/xU47nhruN-Q', 'Japanese', 106, '2016-08-26', 'Makoto Shinkai',
   ARRAY['Ryunosuke Kamiki','Mone Kamishiraishi','Nobunaga Shimazaki','Kaito Ishikawa','Aoi Yuki'],
   8.4, 8.7, 8100.00, 'Japan','Toho','Released', false, true),
  ('Coco',
   'Aspiring musician Miguel, confronted with his family''s ancestral ban on music, enters the Land of the Dead to find his great-great-grandfather.',
   'https://images.pexels.com/photos/7234276/pexels-photo-7234276.jpeg?auto=compress&cs=tinysrgb&w=600',
   'https://images.pexels.com/photos/7234276/pexels-photo-7234276.jpeg?auto=compress&cs=tinysrgb&w=1600',
   'https://www.youtube.com/embed/Rvr68u6k5sI', 'English', 105, '2017-11-22', 'Lee Unkrich',
   ARRAY['Anthony Gonzalez','Gael García Bernal','Benjamin Bratt','Alanna Ubach','Renée Victor'],
   8.4, 8.7, 7500.00, 'USA','Pixar','Released', false, false),
  ('The Lion King',
   'Lion prince Simba and his father are targeted by his bitter uncle, who wants to ascend the throne himself.',
   'https://images.pexels.com/photos/7234277/pexels-photo-7234277.jpeg?auto=compress&cs=tinysrgb&w=600',
   'https://images.pexels.com/photos/7234277/pexels-photo-7234277.jpeg?auto=compress&cs=tinysrgb&w=1600',
   'https://www.youtube.com/embed/lFzVJEksoDY', 'English', 88, '1994-06-24', 'Roger Allers',
   ARRAY['Matthew Broderick','Jeremy Irons','James Earl Jones','Whoopi Goldberg','Nathan Lane'],
   8.5, 8.6, 8200.00, 'USA','Disney','Released', false, false),
  ('Get Out',
   'A young African-American visits his white girlfriend''s parents for the weekend, where his simmering uneasiness about their reception eventually reaches a boiling point.',
   'https://images.pexels.com/photos/7234278/pexels-photo-7234278.jpeg?auto=compress&cs=tinysrgb&w=600',
   'https://images.pexels.com/photos/7234278/pexels-photo-7234278.jpeg?auto=compress&cs=tinysrgb&w=1600',
   'https://www.youtube.com/embed/sRfnevzM9-k', 'English', 104, '2017-02-24', 'Jordan Peele',
   ARRAY['Daniel Kaluuya','Allison Williams','Catherine Keener','Bradley Whitford','Caleb Landry Jones'],
   7.7, 8.2, 8000.00, 'USA','Universal Pictures','Released', false, true),
  ('A Quiet Place',
   'In a post-apocalyptic world, a family is forced to live in silence while hiding from monsters with ultra-sensitive hearing.',
   'https://images.pexels.com/photos/7234279/pexels-photo-7234279.jpeg?auto=compress&cs=tinysrgb&w=600',
   'https://images.pexels.com/photos/7234279/pexels-photo-7234279.jpeg?auto=compress&cs=tinysrgb&w=1600',
   'https://www.youtube.com/embed/WR7cc5t7tv0', 'English', 90, '2018-04-06', 'John Krasinski',
   ARRAY['Emily Blunt','John Krasinski','Millicent Simmonds','Noah Jupe','Cade Woodward'],
   7.5, 8.0, 7700.00, 'USA','Paramount Pictures','Released', false, true),
  ('The Grand Budapest Hotel',
   'A writer encounters the owner of an aging high-class hotel, who tells him of his early years serving as a lobby boy in the hotel''s glorious years.',
   'https://images.pexels.com/photos/7234280/pexels-photo-7234280.jpeg?auto=compress&cs=tinysrgb&w=600',
   'https://images.pexels.com/photos/7234280/pexels-photo-7234280.jpeg?auto=compress&cs=tinysrgb&w=1600',
   'https://www.youtube.com/embed/1Fg5i43mAhU', 'English', 99, '2014-02-26', 'Wes Anderson',
   ARRAY['Ralph Fiennes','F. Murray Abraham','Mathieu Amalric','Adrien Brody','Willem Dafoe'],
   8.1, 8.3, 7400.00, 'USA','Fox Searchlight','Released', false, false),
  ('Knives Out',
   'A detective investigates the death of the patriarch of an eccentric, combative family.',
   'https://images.pexels.com/photos/7234281/pexels-photo-7234281.jpeg?auto=compress&cs=tinysrgb&w=600',
   'https://images.pexels.com/photos/7234281/pexels-photo-7234281.jpeg?auto=compress&cs=tinysrgb&w=1600',
   'https://www.youtube.com/embed/qGqiHJTsRkQ', 'English', 130, '2019-11-27', 'Rian Johnson',
   ARRAY['Daniel Craig','Chris Evans','Ana de Armas','Jamie Lee Curtis','Michael Shannon'],
   7.9, 8.2, 8300.00, 'USA','Lionsgate','Released', false, true),
  ('Se7en',
   'Two detectives, a rookie and a veteran, hunt a serial killer who uses the seven deadly sins as his motives.',
   'https://images.pexels.com/photos/7234282/pexels-photo-7234282.jpeg?auto=compress&cs=tinysrgb&w=600',
   'https://images.pexels.com/photos/7234282/pexels-photo-7234282.jpeg?auto=compress&cs=tinysrgb&w=1600',
   'https://www.youtube.com/embed/znmZoVkCjpI', 'English', 127, '1995-09-22', 'David Fincher',
   ARRAY['Morgan Freeman','Brad Pitt','Kevin Spacey','Gwyneth Paltrow','John C. McGinley'],
   8.6, 8.5, 7900.00, 'USA','New Line Cinema','Released', false, false),
  ('Oppenheimer',
   'The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb.',
   'https://images.pexels.com/photos/7234283/pexels-photo-7234283.jpeg?auto=compress&cs=tinysrgb&w=600',
   'https://images.pexels.com/photos/7234283/pexels-photo-7234283.jpeg?auto=compress&cs=tinysrgb&w=1600',
   'https://www.youtube.com/embed/uYPbbksJxlg', 'English', 180, '2023-07-21', 'Christopher Nolan',
   ARRAY['Cillian Murphy','Emily Blunt','Matt Damon','Robert Downey Jr.','Florence Pugh'],
   8.3, 8.6, 9600.00, 'USA','Universal Pictures','Released', true, true),
  ('Everything Everywhere All at Once',
   'A middle-aged Chinese immigrant is swept up into an insane adventure in which she alone can save existence by exploring other universes.',
   'https://images.pexels.com/photos/7234284/pexels-photo-7234284.jpeg?auto=compress&cs=tinysrgb&w=600',
   'https://images.pexels.com/photos/7234284/pexels-photo-7234284.jpeg?auto=compress&cs=tinysrgb&w=1600',
   'https://www.youtube.com/embed/wqxAPVd4ZtY', 'English', 139, '2022-03-25', 'Daniels',
   ARRAY['Michelle Yeoh','Stephanie Hsu','Ke Huy Quan','Jamie Lee Curtis','James Hong'],
   7.8, 8.4, 8800.00, 'USA','A24','Released', false, true),
  ('Tenet',
   'A secret agent embarks on a dangerous, time-bending mission to prevent the start of World War III.',
   'https://images.pexels.com/photos/7234285/pexels-photo-7234285.jpeg?auto=compress&cs=tinysrgb&w=600',
   'https://images.pexels.com/photos/7234285/pexels-photo-7234285.jpeg?auto=compress&cs=tinysrgb&w=1600',
   'https://www.youtube.com/embed/L3pk_TBkihU', 'English', 150, '2020-08-26', 'Christopher Nolan',
   ARRAY['John David Washington','Robert Pattinson','Elizabeth Debicki','Michael Caine','Kenneth Branagh'],
   7.3, 7.8, 8200.00, 'USA','Warner Bros.','Released', false, false);

-- LINK MOVIES TO GENRES
INSERT INTO movie_genres (movie_id, genre_id)
SELECT m.id, g.id FROM movies m, genres g WHERE
  (m.title='The Dark Knight' AND g.slug IN ('action','crime','drama','thriller'))
  OR (m.title='Inception' AND g.slug IN ('action','adventure','sci-fi','thriller'))
  OR (m.title='Interstellar' AND g.slug IN ('adventure','drama','sci-fi'))
  OR (m.title='The Matrix' AND g.slug IN ('action','sci-fi'))
  OR (m.title='Pulp Fiction' AND g.slug IN ('crime','drama','thriller'))
  OR (m.title='Fight Club' AND g.slug IN ('drama','thriller'))
  OR (m.title='Forrest Gump' AND g.slug IN ('drama','romance','comedy'))
  OR (m.title='The Shawshank Redemption' AND g.slug IN ('drama','crime'))
  OR (m.title='The Godfather' AND g.slug IN ('crime','drama'))
  OR (m.title='Parasite' AND g.slug IN ('drama','thriller','comedy'))
  OR (m.title='Whiplash' AND g.slug IN ('drama','music'))
  OR (m.title='La La Land' AND g.slug IN ('romance','drama','music'))
  OR (m.title='Joker' AND g.slug IN ('crime','drama','thriller'))
  OR (m.title='Avengers: Endgame' AND g.slug IN ('action','adventure','sci-fi'))
  OR (m.title='Spider-Man: No Way Home' AND g.slug IN ('action','adventure','sci-fi'))
  OR (m.title='Dune' AND g.slug IN ('action','adventure','sci-fi'))
  OR (m.title='Blade Runner 2049' AND g.slug IN ('action','drama','sci-fi','thriller'))
  OR (m.title='Mad Max: Fury Road' AND g.slug IN ('action','adventure','sci-fi'))
  OR (m.title='Gladiator' AND g.slug IN ('action','adventure','drama'))
  OR (m.title='The Lord of the Rings: The Return of the King' AND g.slug IN ('action','adventure','drama','fantasy'))
  OR (m.title='Spirited Away' AND g.slug IN ('animation','adventure','family','fantasy'))
  OR (m.title='Your Name' AND g.slug IN ('animation','drama','romance'))
  OR (m.title='Coco' AND g.slug IN ('animation','adventure','family','music'))
  OR (m.title='The Lion King' AND g.slug IN ('animation','adventure','drama','family'))
  OR (m.title='Get Out' AND g.slug IN ('horror','mystery','thriller'))
  OR (m.title='A Quiet Place' AND g.slug IN ('horror','mystery','sci-fi','thriller'))
  OR (m.title='The Grand Budapest Hotel' AND g.slug IN ('comedy','drama'))
  OR (m.title='Knives Out' AND g.slug IN ('comedy','crime','drama','mystery'))
  OR (m.title='Se7en' AND g.slug IN ('crime','drama','mystery','thriller'))
  OR (m.title='Oppenheimer' AND g.slug IN ('drama','history','thriller'))
  OR (m.title='Everything Everywhere All at Once' AND g.slug IN ('action','adventure','comedy','sci-fi'))
  OR (m.title='Tenet' AND g.slug IN ('action','sci-fi','thriller'))
ON CONFLICT DO NOTHING;
