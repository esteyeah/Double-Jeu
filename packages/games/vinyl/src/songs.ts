/**
 * Catalogue de Platine : des titres connus, avec leur année de sortie (le single, ou l'album
 * quand le titre n'est pas sorti à part ; pour les musiques de film, l'année du film).
 * Un même titre peut appartenir à plusieurs thèmes.
 */
export const THEMES = ['fr', 'intl', 'rap', 'film', 'dance', 'rock'] as const;
export type Theme = (typeof THEMES)[number];

export const THEME_LABEL: Record<Theme, { label: string; hint: string }> = {
  fr: { label: 'Chanson française', hint: 'De Piaf à Angèle.' },
  intl: { label: 'Tubes internationaux', hint: 'Pop et soul du monde entier, d’Elvis à Billie Eilish.' },
  rap: { label: 'Rap & hip-hop', hint: 'Rap français et américain.' },
  film: { label: 'Musiques de films', hint: 'L’année est celle du film.' },
  dance: { label: 'Disco, dance & électro', hint: 'Pour danser, des années 70 à aujourd’hui.' },
  rock: { label: 'Rock', hint: 'Du rock’n’roll au rock d’aujourd’hui.' },
};

export interface Song {
  id: string;
  year: number;
  artist: string;
  title: string;
  /** Pour une musique de film : le film. */
  film?: string;
  themes: Theme[];
  /** Recherche de l'extrait (par défaut « artiste titre »). */
  q?: string;
}

type Row = [year: number, artist: string, title: string, film?: string, q?: string];

const RAW: Record<Theme, Row[]> = {
  fr: [
    [1946, 'Charles Trenet', 'La Mer'],
    [1947, 'Édith Piaf', 'La Vie en rose'],
    [1956, 'Dalida', 'Bambino'],
    [1959, 'Jacques Brel', 'Ne me quitte pas'],
    [1960, 'Édith Piaf', 'Non, je ne regrette rien'],
    [1961, 'Gilbert Bécaud', 'Et maintenant'],
    [1962, 'Françoise Hardy', 'Tous les garçons et les filles'],
    [1963, 'Sheila', 'L’école est finie'],
    [1963, 'Serge Gainsbourg', 'La Javanaise'],
    [1964, 'Georges Brassens', 'Les Copains d’abord'],
    [1964, 'Jacques Brel', 'Amsterdam'],
    [1965, 'Charles Aznavour', 'La Bohème'],
    [1967, 'Claude François', 'Comme d’habitude'],
    [1968, 'Jacques Dutronc', 'Il est cinq heures, Paris s’éveille'],
    [1969, 'Joe Dassin', 'Les Champs-Élysées'],
    [1969, 'Johnny Hallyday', 'Que je t’aime'],
    [1969, 'Jane Birkin & Serge Gainsbourg', 'Je t’aime… moi non plus'],
    [1970, 'Barbara', 'L’Aigle noir'],
    [1972, 'Michel Polnareff', 'On ira tous au paradis'],
    [1973, 'Dalida & Alain Delon', 'Paroles, paroles'],
    [1975, 'Joe Dassin', 'L’Été indien'],
    [1975, 'Nino Ferrer', 'Le Sud'],
    [1975, 'Gérard Lenorman', 'La Ballade des gens heureux'],
    [1977, 'Plastic Bertrand', 'Ça plane pour moi'],
    [1979, 'Francis Cabrel', 'Je l’aime à mourir'],
    [1980, 'Pierre Bachelet', 'Elle est d’ailleurs'],
    [1981, 'Michel Sardou', 'Les Lacs du Connemara'],
    [1982, 'Indochine', 'L’Aventurier'],
    [1982, 'Jean-Jacques Goldman', 'Quand la musique est bonne'],
    [1984, 'Téléphone', 'Un autre monde'],
    [1984, 'Les Rita Mitsouko', 'Marcia Baila'],
    [1984, 'Étienne Daho', 'Week-end à Rome'],
    [1985, 'Renaud', 'Mistral gagnant'],
    [1985, 'Daniel Balavoine', 'L’Aziza'],
    [1985, 'Jean-Jacques Goldman', 'Je te donne'],
    [1986, 'Desireless', 'Voyage, voyage'],
    [1987, 'France Gall', 'Ella, elle l’a'],
    [1987, 'Vanessa Paradis', 'Joe le taxi'],
    [1988, 'Patricia Kaas', 'Mon mec à moi'],
    [1991, 'Mylène Farmer', 'Désenchantée'],
    [1991, 'Alain Bashung', 'Osez Joséphine'],
    [1991, 'Yannick Noah', 'Saga Africa'],
    [1993, 'Alain Souchon', 'Foule sentimentale'],
    [1995, 'Céline Dion', 'Pour que tu m’aimes encore'],
    [1997, 'Louise Attaque', 'J’t’emmène au vent'],
    [1998, 'Matmatah', 'Lambé an dro'],
    [1998, 'Tryo', 'L’Hymne de nos campagnes'],
    [2001, 'Noir Désir', 'Le vent nous portera'],
    [2002, 'Indochine', 'J’ai demandé à la lune'],
    [2002, 'Calogero', 'En apesanteur'],
    [2009, 'Stromae', 'Alors on danse'],
    [2010, 'Zaz', 'Je veux'],
    [2010, 'Ben l’Oncle Soul', 'Soulman'],
    [2013, 'Stromae', 'Papaoutai'],
    [2013, 'Indila', 'Dernière danse'],
    [2014, 'Christine and the Queens', 'Christine'],
    [2014, 'Vianney', 'Pas là'],
    [2014, 'Kendji Girac', 'Color Gitano'],
    [2016, 'Christophe Maé', 'Il est où le bonheur'],
    [2016, 'Amir', 'J’ai cherché'],
    [2018, 'Clara Luciani', 'La Grenade'],
    [2018, 'Aya Nakamura', 'Djadja'],
    [2019, 'Angèle', 'Balance ton quoi'],
  ],
  intl: [
    [1956, 'Elvis Presley', 'Heartbreak Hotel'],
    [1958, 'Chuck Berry', 'Johnny B. Goode'],
    [1961, 'Ben E. King', 'Stand by Me'],
    [1963, 'The Beatles', 'She Loves You'],
    [1966, 'The Beach Boys', 'Good Vibrations'],
    [1967, 'Aretha Franklin', 'Respect'],
    [1968, 'The Beatles', 'Hey Jude'],
    [1968, 'Simon & Garfunkel', 'Mrs. Robinson'],
    [1970, 'Simon & Garfunkel', 'Bridge Over Troubled Water'],
    [1970, 'Elton John', 'Your Song'],
    [1971, 'John Lennon', 'Imagine'],
    [1971, 'Marvin Gaye', 'What’s Going On'],
    [1972, 'Stevie Wonder', 'Superstition'],
    [1974, 'ABBA', 'Waterloo'],
    [1975, 'Queen', 'Bohemian Rhapsody'],
    [1976, 'ABBA', 'Dancing Queen'],
    [1977, 'David Bowie', 'Heroes'],
    [1978, 'Gloria Gaynor', 'I Will Survive'],
    [1980, 'Bob Marley & The Wailers', 'Could You Be Loved'],
    [1982, 'Toto', 'Africa'],
    [1983, 'Michael Jackson', 'Billie Jean'],
    [1983, 'Cyndi Lauper', 'Girls Just Want to Have Fun'],
    [1983, 'David Bowie', 'Let’s Dance'],
    [1984, 'Madonna', 'Like a Virgin'],
    [1984, 'Prince', 'Purple Rain'],
    [1984, 'George Michael', 'Careless Whisper'],
    [1984, 'Tina Turner', 'What’s Love Got to Do with It'],
    [1985, 'a-ha', 'Take On Me'],
    [1987, 'Whitney Houston', 'I Wanna Dance with Somebody'],
    [1989, 'Madonna', 'Like a Prayer'],
    [1992, 'Whitney Houston', 'I Will Always Love You'],
    [1996, 'Spice Girls', 'Wannabe'],
    [1997, 'Céline Dion', 'My Heart Will Go On'],
    [1998, 'Britney Spears', '…Baby One More Time'],
    [1999, 'Backstreet Boys', 'I Want It That Way'],
    [1999, 'Ricky Martin', 'Livin’ la Vida Loca'],
    [2000, 'Coldplay', 'Yellow'],
    [2001, 'Shakira', 'Whenever, Wherever'],
    [2003, 'Beyoncé', 'Crazy in Love'],
    [2003, 'OutKast', 'Hey Ya!'],
    [2006, 'Shakira', 'Hips Don’t Lie'],
    [2006, 'Amy Winehouse', 'Rehab'],
    [2007, 'Rihanna', 'Umbrella'],
    [2008, 'Lady Gaga', 'Poker Face'],
    [2008, 'Coldplay', 'Viva la Vida'],
    [2010, 'Adele', 'Rolling in the Deep'],
    [2011, 'Adele', 'Someone Like You'],
    [2011, 'Gotye', 'Somebody That I Used to Know'],
    [2013, 'Pharrell Williams', 'Happy'],
    [2013, 'Daft Punk', 'Get Lucky'],
    [2014, 'Mark Ronson & Bruno Mars', 'Uptown Funk'],
    [2017, 'Ed Sheeran', 'Shape of You'],
    [2017, 'Luis Fonsi & Daddy Yankee', 'Despacito'],
    [2019, 'Billie Eilish', 'Bad Guy'],
    [2019, 'The Weeknd', 'Blinding Lights'],
    [2020, 'Dua Lipa', 'Levitating'],
    [2021, 'Olivia Rodrigo', 'drivers license'],
    [2022, 'Harry Styles', 'As It Was'],
    [2023, 'Miley Cyrus', 'Flowers'],
  ],
  rap: [
    [1979, 'The Sugarhill Gang', 'Rapper’s Delight'],
    [1982, 'Grandmaster Flash & The Furious Five', 'The Message'],
    [1986, 'Run-DMC', 'Walk This Way'],
    [1989, 'Public Enemy', 'Fight the Power'],
    [1990, 'MC Hammer', 'U Can’t Touch This'],
    [1990, 'Vanilla Ice', 'Ice Ice Baby'],
    [1992, 'House of Pain', 'Jump Around'],
    [1993, 'Cypress Hill', 'Insane in the Brain'],
    [1994, 'The Notorious B.I.G.', 'Juicy'],
    [1994, 'Wu-Tang Clan', 'C.R.E.A.M.'],
    [1994, 'MC Solaar', 'Nouveau western'],
    [1994, 'IAM', 'Je danse le Mia'],
    [1995, 'Coolio', 'Gangsta’s Paradise'],
    [1995, 'Alliance Ethnik', 'Simple et funky'],
    [1996, 'Fugees', 'Killing Me Softly'],
    [1998, '2Pac', 'Changes'],
    [1998, 'Suprême NTM', 'Ma Benz'],
    [1998, 'Suprême NTM', 'Laisse pas traîner ton fils'],
    [1998, 'Manau', 'La Tribu de Dana'],
    [1999, 'Eminem', 'My Name Is'],
    [2000, 'OutKast', 'Ms. Jackson'],
    [2000, 'Disiz', 'J’pète les plombs'],
    [2001, 'Missy Elliott', 'Get Ur Freak On'],
    [2002, 'Eminem', 'Lose Yourself'],
    [2002, 'Eminem', 'Without Me'],
    [2002, 'Nelly', 'Hot in Herre'],
    [2003, '50 Cent', 'In da Club'],
    [2003, 'Diam’s', 'DJ'],
    [2004, 'Snoop Dogg & Pharrell', 'Drop It Like It’s Hot'],
    [2005, 'Kanye West', 'Gold Digger'],
    [2006, 'Diam’s', 'La Boulette'],
    [2006, 'Booba', 'Boulbi'],
    [2007, 'Kanye West', 'Stronger'],
    [2009, 'Jay-Z & Alicia Keys', 'Empire State of Mind'],
    [2012, 'Sexion d’Assaut', 'Avant qu’elle parte'],
    [2013, 'Maître Gims', 'Bella'],
    [2015, 'Kendrick Lamar', 'Alright'],
    [2015, 'Drake', 'Hotline Bling'],
    [2015, 'Maître Gims', 'Sapés comme jamais'],
    [2015, 'Nekfeu', 'On verra'],
    [2016, 'Jul', 'Tchikita'],
    [2016, 'Soprano', 'Cosmo'],
    [2017, 'Kendrick Lamar', 'HUMBLE.'],
    [2017, 'Post Malone', 'Rockstar'],
    [2017, 'Orelsan', 'Basique'],
    [2017, 'Bigflo & Oli', 'Dommage'],
    [2017, 'Damso', 'Macarena'],
    [2018, 'Drake', 'God’s Plan'],
    [2018, 'Travis Scott', 'Sicko Mode'],
    [2018, 'Aya Nakamura', 'Djadja'],
    [2019, 'PNL', 'Au DD'],
  ],
  film: [
    [1960, 'Bernard Herrmann', 'Prélude', 'Psychose', 'Bernard Herrmann Psycho prelude'],
    [1961, 'Audrey Hepburn', 'Moon River', 'Diamants sur canapé', 'Audrey Hepburn Moon River'],
    [1962, 'Monty Norman', 'James Bond Theme', 'James Bond 007 contre Dr. No', 'James Bond Theme Dr. No'],
    [1963, 'Henry Mancini', 'La Panthère rose', 'La Panthère rose', 'Henry Mancini The Pink Panther Theme'],
    [1966, 'Ennio Morricone', 'Thème principal', 'Le Bon, la Brute et le Truand', 'Ennio Morricone The Good the Bad and the Ugly'],
    [1968, 'Ennio Morricone', 'L’Homme à l’harmonica', 'Il était une fois dans l’Ouest', 'Ennio Morricone Man with a Harmonica'],
    [1972, 'Nino Rota', 'Love Theme', 'Le Parrain', 'Nino Rota Godfather Love Theme'],
    [1975, 'John Williams', 'Thème principal', 'Les Dents de la mer', 'John Williams Jaws main title'],
    [1976, 'Bill Conti', 'Gonna Fly Now', 'Rocky', 'Bill Conti Gonna Fly Now'],
    [1977, 'John Williams', 'Main Title', 'La Guerre des étoiles', 'John Williams Star Wars Main Title'],
    [1978, 'John Williams', 'Thème de Superman', 'Superman', 'John Williams Superman Theme'],
    [1978, 'John Travolta & Olivia Newton-John', 'You’re the One That I Want', 'Grease'],
    [1980, 'Richard Sanderson', 'Reality', 'La Boum'],
    [1981, 'Vangelis', 'Chariots of Fire', 'Les Chariots de feu'],
    [1981, 'John Williams', 'Raiders March', 'Les Aventuriers de l’arche perdue', 'John Williams Raiders March'],
    [1982, 'John Williams', 'Flying Theme', 'E.T. l’extra-terrestre', 'John Williams E.T. Flying Theme'],
    [1982, 'Survivor', 'Eye of the Tiger', 'Rocky III'],
    [1983, 'Irene Cara', 'Flashdance… What a Feeling', 'Flashdance'],
    [1984, 'Ray Parker Jr.', 'Ghostbusters', 'S.O.S. Fantômes'],
    [1984, 'Harold Faltermeyer', 'Axel F', 'Le Flic de Beverly Hills'],
    [1984, 'Kenny Loggins', 'Footloose', 'Footloose'],
    [1985, 'Alan Silvestri', 'Thème principal', 'Retour vers le futur', 'Alan Silvestri Back to the Future'],
    [1986, 'Kenny Loggins', 'Danger Zone', 'Top Gun'],
    [1987, 'Bill Medley & Jennifer Warnes', '(I’ve Had) The Time of My Life', 'Dirty Dancing'],
    [1988, 'Éric Serra', 'The Big Blue Overture', 'Le Grand Bleu', 'Eric Serra Big Blue'],
    [1992, 'Whitney Houston', 'I Will Always Love You', 'Bodyguard'],
    [1993, 'John Williams', 'Thème principal', 'Jurassic Park', 'John Williams Jurassic Park Theme'],
    [1994, 'Elton John', 'Circle of Life', 'Le Roi lion'],
    [1994, 'Alan Silvestri', 'Feather Theme', 'Forrest Gump', 'Alan Silvestri Forrest Gump Suite'],
    [1994, 'Dick Dale', 'Misirlou', 'Pulp Fiction'],
    [1997, 'Céline Dion', 'My Heart Will Go On', 'Titanic'],
    [1997, 'Will Smith', 'Men in Black', 'Men in Black'],
    [1998, 'Aerosmith', 'I Don’t Want to Miss a Thing', 'Armageddon'],
    [2000, 'Hans Zimmer & Lisa Gerrard', 'Now We Are Free', 'Gladiator'],
    [2001, 'Yann Tiersen', 'Comptine d’un autre été', 'Le Fabuleux Destin d’Amélie Poulain', 'Yann Tiersen Comptine d un autre ete'],
    [2001, 'John Williams', 'Hedwig’s Theme', 'Harry Potter à l’école des sorciers', 'John Williams Hedwig s Theme'],
    [2001, 'Howard Shore', 'Concerning the Hobbits', 'Le Seigneur des anneaux', 'Howard Shore Concerning the Hobbits'],
    [2003, 'Klaus Badelt', 'He’s a Pirate', 'Pirates des Caraïbes', 'Klaus Badelt He s a Pirate'],
    [2004, 'Les Petits Chanteurs de Saint-Marc', 'Vois sur ton chemin', 'Les Choristes'],
    [2010, 'Hans Zimmer', 'Time', 'Inception', 'Hans Zimmer Time Inception'],
    [2012, 'Adele', 'Skyfall', 'Skyfall'],
    [2013, 'Idina Menzel', 'Let It Go', 'La Reine des neiges'],
    [2014, 'Hans Zimmer', 'Cornfield Chase', 'Interstellar', 'Hans Zimmer Cornfield Chase'],
    [2016, 'Ryan Gosling & Emma Stone', 'City of Stars', 'La La Land'],
    [2021, 'Encanto (distribution)', 'We Don’t Talk About Bruno', 'Encanto', 'We Don t Talk About Bruno Encanto'],
    [2022, 'Lady Gaga', 'Hold My Hand', 'Top Gun : Maverick'],
    [2023, 'Billie Eilish', 'What Was I Made For?', 'Barbie'],
  ],
  dance: [
    [1977, 'Donna Summer', 'I Feel Love'],
    [1978, 'Village People', 'Y.M.C.A.'],
    [1978, 'Boney M.', 'Rasputin'],
    [1978, 'Chic', 'Le Freak'],
    [1978, 'Earth, Wind & Fire', 'September'],
    [1978, 'Gloria Gaynor', 'I Will Survive'],
    [1979, 'Michael Jackson', 'Don’t Stop ’Til You Get Enough'],
    [1980, 'Kool & The Gang', 'Celebration'],
    [1983, 'New Order', 'Blue Monday'],
    [1987, 'Rick Astley', 'Never Gonna Give You Up'],
    [1989, 'Technotronic', 'Pump Up the Jam'],
    [1992, 'Snap!', 'Rhythm Is a Dancer'],
    [1992, 'Dr. Alban', 'It’s My Life'],
    [1993, '2 Unlimited', 'No Limit'],
    [1993, 'Haddaway', 'What Is Love'],
    [1996, 'Gala', 'Freed from Desire'],
    [1997, 'Daft Punk', 'Around the World'],
    [1998, 'Stardust', 'Music Sounds Better with You'],
    [1999, 'Darude', 'Sandstorm'],
    [2000, 'Daft Punk', 'One More Time'],
    [2000, 'Modjo', 'Lady (Hear Me Tonight)'],
    [2001, 'Kylie Minogue', 'Can’t Get You Out of My Head'],
    [2002, 'Benny Benassi', 'Satisfaction'],
    [2005, 'Bob Sinclar', 'Love Generation'],
    [2005, 'Madonna', 'Hung Up'],
    [2007, 'Justice', 'D.A.N.C.E.'],
    [2009, 'The Black Eyed Peas', 'I Gotta Feeling'],
    [2009, 'David Guetta & Kelly Rowland', 'When Love Takes Over'],
    [2011, 'David Guetta & Sia', 'Titanium'],
    [2011, 'Avicii', 'Levels'],
    [2011, 'Rihanna & Calvin Harris', 'We Found Love'],
    [2011, 'LMFAO', 'Party Rock Anthem'],
    [2012, 'Swedish House Mafia', 'Don’t You Worry Child'],
    [2013, 'Avicii', 'Wake Me Up'],
    [2013, 'Martin Garrix', 'Animals'],
    [2013, 'DJ Snake & Lil Jon', 'Turn Down for What'],
    [2013, 'Daft Punk', 'Get Lucky'],
    [2014, 'Calvin Harris', 'Summer'],
    [2014, 'Kygo', 'Firestone'],
    [2014, 'Lost Frequencies', 'Are You with Me'],
    [2018, 'DJ Snake', 'Taki Taki'],
    [2019, 'Dua Lipa', 'Don’t Start Now'],
  ],
  rock: [
    [1954, 'Bill Haley & His Comets', 'Rock Around the Clock'],
    [1958, 'Chuck Berry', 'Johnny B. Goode'],
    [1964, 'The Kinks', 'You Really Got Me'],
    [1965, 'The Rolling Stones', '(I Can’t Get No) Satisfaction'],
    [1965, 'The Who', 'My Generation'],
    [1967, 'The Doors', 'Light My Fire'],
    [1967, 'The Jimi Hendrix Experience', 'Purple Haze'],
    [1969, 'Led Zeppelin', 'Whole Lotta Love'],
    [1972, 'Deep Purple', 'Smoke on the Water'],
    [1974, 'Lynyrd Skynyrd', 'Sweet Home Alabama'],
    [1975, 'Queen', 'Bohemian Rhapsody'],
    [1976, 'Eagles', 'Hotel California'],
    [1977, 'Queen', 'We Will Rock You'],
    [1977, 'Sex Pistols', 'God Save the Queen'],
    [1978, 'The Police', 'Roxanne'],
    [1978, 'Dire Straits', 'Sultans of Swing'],
    [1979, 'AC/DC', 'Highway to Hell'],
    [1979, 'The Clash', 'London Calling'],
    [1979, 'Pink Floyd', 'Another Brick in the Wall, Part 2'],
    [1980, 'AC/DC', 'Back in Black'],
    [1983, 'The Police', 'Every Breath You Take'],
    [1984, 'Téléphone', 'Un autre monde'],
    [1985, 'Dire Straits', 'Money for Nothing'],
    [1986, 'Bon Jovi', 'Livin’ on a Prayer'],
    [1986, 'Europe', 'The Final Countdown'],
    [1987, 'U2', 'With or Without You'],
    [1987, 'Guns N’ Roses', 'Sweet Child o’ Mine'],
    [1991, 'Nirvana', 'Smells Like Teen Spirit'],
    [1991, 'R.E.M.', 'Losing My Religion'],
    [1992, 'The Cure', 'Friday I’m in Love'],
    [1992, 'Radiohead', 'Creep'],
    [1994, 'Green Day', 'Basket Case'],
    [1995, 'Oasis', 'Wonderwall'],
    [1998, 'The Offspring', 'Pretty Fly (for a White Guy)'],
    [1999, 'Red Hot Chili Peppers', 'Scar Tissue'],
    [2001, 'Noir Désir', 'Le vent nous portera'],
    [2003, 'The White Stripes', 'Seven Nation Army'],
    [2003, 'Linkin Park', 'Numb'],
    [2004, 'Franz Ferdinand', 'Take Me Out'],
    [2004, 'The Killers', 'Somebody Told Me'],
    [2009, 'Muse', 'Uprising'],
    [2012, 'Imagine Dragons', 'Radioactive'],
    [2013, 'Arctic Monkeys', 'Do I Wanna Know?'],
    [2021, 'Måneskin', 'Zitti e buoni'],
  ],
};

/** Identifiant court et stable (le même d'une version à l'autre du catalogue). */
function hashId(s: string): string {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

const norm = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

function build(): Song[] {
  const byKey = new Map<string, Song>();
  for (const theme of THEMES) {
    for (const [year, artist, title, film, q] of RAW[theme]) {
      const key = `${norm(artist)}|${norm(title)}`;
      const found = byKey.get(key);
      if (found) {
        if (!found.themes.includes(theme)) found.themes.push(theme);
        continue;
      }
      byKey.set(key, { id: hashId(key), year, artist, title, ...(film ? { film } : {}), ...(q ? { q } : {}), themes: [theme] });
    }
  }
  return [...byKey.values()];
}

export const SONGS: readonly Song[] = build();
const BY_ID = new Map(SONGS.map((s) => [s.id, s]));

export function songById(id: string): Song | undefined {
  return BY_ID.get(id);
}

export function songsFor(themes: readonly Theme[]): Song[] {
  return SONGS.filter((s) => s.themes.some((t) => themes.includes(t)));
}

/** Texte de recherche de l'extrait. */
export function clipQuery(s: Song): string {
  return s.q ?? `${s.artist} ${s.title}`;
}
