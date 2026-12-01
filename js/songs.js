// Song library. All music is WRITTEN pitch for B♭ clarinet, in ABC notation
// (https://abcnotation.com). `key` is the key each song is written in here;
// `toC` is the number of semitones that moves it to written C major / A minor,
// which is what the "No sharps or flats" toggle uses.
// `level`: 1 = first week, 2 = getting comfy, 3 = a stretch.

const SONGS = [
  {
    id: 'hot-cross-buns',
    title: 'Hot Cross Buns',
    origin: 'Traditional',
    level: 1,
    key: 'C',
    toC: 0,
    tip: 'Only three notes: E, D and C. Take a breath at the end of every line.',
    abc: `M:4/4
L:1/4
Q:1/4=80
K:C
E D C2 | E D C2 | C/C/C/C/ D/D/D/D/ | E D C2 |]`,
  },
  {
    id: 'mary-lamb',
    title: 'Mary Had a Little Lamb',
    origin: 'Traditional',
    level: 1,
    key: 'C',
    toC: 0,
    tip: 'Adds open G, which uses no fingers at all. It\'s the easiest note on the clarinet!',
    abc: `M:4/4
L:1/4
Q:1/4=90
K:C
E D C D | E E E2 | D D D2 | E G G2 |
E D C D | E E E E | D D E D | C4 |]`,
  },
  {
    id: 'aunt-rhody',
    title: 'Go Tell Aunt Rhody',
    origin: 'Traditional',
    level: 1,
    key: 'C',
    toC: 0,
    tip: 'Watch for the jump from D up to G in the last line. Keep your fingers close to the holes.',
    abc: `M:4/4
L:1/4
Q:1/4=90
K:C
E2 E D | C2 C2 | D2 D F | E2 D2 |
E2 E D | C2 C2 | D2 G E | D2 C2 |]`,
  },
  {
    id: 'au-clair',
    title: 'Au Clair de la Lune',
    origin: 'French folk song',
    level: 2,
    key: 'C',
    toC: 0,
    tip: 'The third line goes down low to A and G. Cover the holes fully with the pads of your fingers; a little leak makes a squeak.',
    abc: `M:4/4
L:1/4
Q:1/4=90
K:C
C C C D | E2 D2 | C E D D | C4 |
C C C D | E2 D2 | C E D D | C4 |
D D D D | A,2 A,2 | D C B, A, | G,4 |
C C C D | E2 D2 | C E D D | C4 |]`,
  },
  {
    id: 'lightly-row',
    title: 'Lightly Row',
    origin: 'German folk song',
    level: 2,
    key: 'G',
    toC: 5,
    tip: 'A classic from beginner method books. Play it smoothly, connecting each note to the next.',
    abc: `M:4/4
L:1/4
Q:1/4=96
K:G
D B, B,2 | C A, A,2 | G, A, B, C | D D D2 |
D B, B,2 | C A, A,2 | G, B, D D | G,4 |
A, A, A, A, | A, B, C2 | B, B, B, B, | B, C D2 |
D B, B,2 | C A, A,2 | G, B, D D | G,4 |]`,
  },
  {
    id: 'twinkle',
    title: 'Twinkle Twinkle Little Star',
    origin: 'Traditional',
    level: 2,
    key: 'G',
    toC: 5,
    tip: 'The jump at the start is a big one. Count "1 2 3 4" in your head to keep a steady beat.',
    abc: `M:4/4
L:1/4
Q:1/4=90
K:G
G, G, D D | E E D2 | C C B, B, | A, A, G,2 |
D D C C | B, B, A,2 | D D C C | B, B, A,2 |
G, G, D D | E E D2 | C C B, B, | A, A, G,2 |]`,
  },
  {
    id: 'frere-jacques',
    title: 'Frère Jacques',
    origin: 'French round',
    level: 2,
    key: 'C',
    toC: 0,
    tip: 'Line three has quick eighth notes. Practise it slowly with the tempo control first.',
    abc: `M:4/4
L:1/4
Q:1/4=90
K:C
C D E C | C D E C | E F G2 | E F G2 |
G/A/G/F/ E C | G/A/G/F/ E C | C G, C2 | C G, C2 |]`,
  },
  {
    id: 'london-bridge',
    title: 'London Bridge',
    origin: 'Traditional',
    level: 2,
    key: 'C',
    toC: 0,
    tip: 'A dotted quarter is longer than a quarter: "Lon-(hold)don bridge".',
    abc: `M:4/4
L:1/4
Q:1/4=96
K:C
G3/2 A/ G F | E F G2 | D E F2 | E F G2 |
G3/2 A/ G F | E F G2 | D2 G2 | E C3 |]`,
  },
  {
    id: 'happy-birthday',
    title: 'Happy Birthday',
    origin: 'Mildred & Patty Hill',
    level: 2,
    key: 'C',
    toC: 0,
    tip: 'It\'s in 3/4: count "1 2 3". It starts with a short pickup ("Hap-py"), and the big leap up to G is on "Happy BIRTH-day dear...".',
    abc: `M:3/4
L:1/4
Q:1/4=100
K:C
G,3/4G,/4 | A, G, C | B,2 G,3/4G,/4 | A, G, D | C2 G,3/4G,/4 |
G E C | B, A, F3/4F/4 | E C D | C3 |]`,
  },
  {
    id: 'ode-to-joy',
    title: 'Ode to Joy',
    origin: 'Beethoven, Symphony No. 9',
    level: 2,
    key: 'C',
    toC: 0,
    tip: 'Mostly stepwise. Keep the air steady and even, as if you\'re blowing through a straw.',
    abc: `M:4/4
L:1/4
Q:1/4=100
K:C
E E F G | G F E D | C C D E | E3/2 D/ D2 |
E E F G | G F E D | C C D E | D3/2 C/ C2 |]`,
  },
  {
    id: 'saints',
    title: 'When the Saints Go Marching In',
    origin: 'Traditional spiritual',
    level: 3,
    key: 'G',
    toC: 5,
    tip: 'Each phrase starts on beat 2 after a rest. Breathe in during the rest.',
    abc: `M:4/4
L:1/4
Q:1/4=110
K:G
z G, B, C | D4 | z G, B, C | D4 | z G, B, C | D2 B,2 | G,2 B,2 | A,4 |
z B, B, A, | G,3 G, | B,2 D2 | D2 C2 | z B, C D | B,2 G,2 | A,2 A,2 | G,4 |]`,
  },
  {
    id: 'jingle-bells',
    title: 'Jingle Bells (chorus)',
    origin: 'James Lord Pierpont',
    level: 3,
    key: 'F',
    toC: -5,
    tip: 'In its usual key (turn off "No sharps or flats") this crosses the break. In C it stays nice and low.',
    abc: `M:4/4
L:1/4
Q:1/4=110
K:F
A A A2 | A A A2 | A c F3/2 G/ | A4 |
B B B3/2 B/ | B A A A/A/ | A G G A | G2 c2 |
A A A2 | A A A2 | A c F3/2 G/ | A4 |
B B B B | B A A A/A/ | c c B G | F4 |]`,
  },
  {
    id: 'iron-man',
    title: 'Iron Man (main riff)',
    origin: 'Black Sabbath, 1970',
    level: 3,
    key: 'C#m',
    toC: -4,
    excerpt: true,
    tip: 'Play it heavy and slow! Make the first two notes long and loud. With sharps on, it\'s written in C♯ minor so it matches the record.',
    abc: `M:4/4
L:1/8
Q:1/4=76
K:C#m
|: C4 E4 | E2 F6 | A G A G A G E2 | E2 F2 F4 :|`,
  },
];

if (typeof module !== 'undefined') module.exports = SONGS;
