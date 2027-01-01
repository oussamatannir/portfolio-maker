// All texts, links and choices of the site. After a change: node build.mjs
const SITE = {
  name: 'Mira Fennwick',
  initials: 'MF',              // drawn as the logo; for a logo of your own: mark: { viewBox: '0 0 100 100', svg: '<path d="..."/>' }
  roles: ['Software Developer', 'Applied AI'],
  line: 'Example text: one sentence about the work, in plain words.',
  domain: '',                  // 'mirafennwick.dev' once it is bought
  testAddress: '',             // 'https://mirafennwick.name.workers.dev' while there is no domain
  lang: 'en',
  photo: null,                 // or { alt: 'Mira Fennwick, arms crossed, in a grey shirt', size: [782, 1129], small: 520 }; for an object instead of a person add object: true  (photo.py prints this line)
  offer: ['Available for freelance projects', 'Get in touch about a project'],   // null: no offer shown
  place: { name: 'Lisbon', lat: 38.72, lon: -9.14, zone: 'Europe/Lisbon' },      // null: no globe
  look: {
    show: 'cards',             // projects as 'laptops', 'prints' or 'cards'
    ending: 'night',           // Contact: 'globe' (needs a place), 'night' (the first screen at night) or 'plain'
    light: '',                 // time of day and palette, see world/moods.json
    colour: '',                // '#C4623F' moves the palette to this colour; empty: the palette as it is
    detail: '',                // for example the kind of window or land, see world/moods.json; empty: chosen from the name
    seed: '',                  // any word or number gives other shadows, edges and mountains; empty: from the name
    motion: 'full'             // or 'calm': nothing moves by itself
  },
  effects: { opening: true, lamp: true },
  words: {}                    // other wording or another language, e.g. { projects: 'Work', about: 'About me' } (full list: WORDS in site.js)
};

// media: 'clip' (id.mp4 and id-poster.webp), 'still' (id-poster.webp) or leave it out. note, tint, href and action are optional
const PROJECTS = [
  { id: 'first', name: 'First project', type: 'Web app', href: 'https://example.com/first' },
  { id: 'second', name: 'Second project', type: 'Command-line tool', href: 'https://example.com/second' }
];

const ABOUT = {
  // An opening sentence, then short parts, each with a heading
  profile: [
    'Example text: an opening sentence that says who this is and what the work is about.',
    ['Development', 'Example text: the kind of work and the part of it done personally.'],
    ['Foundation', 'Example text: the study or training behind it.']
  ],
  keys: [],                    // phrases of the profile shown bold
  skills: [
    ['Languages', 'Python, JavaScript, SQL'],
    ['Tools', 'Git, Docker']
  ],
  experience: [],              // ['Job title', 'Company or kind of place', '2024 to present']
  education: [
    ['Example degree', 'Example university']
  ]
  // orbit: ['Python', 'Git']  // the logos that travel around the figure; left out: the first five skills
};

const CONTACT = {
  email: 'hello@example.com',
  gmail: true,                 // the "Open Gmail" button
  links: [['LinkedIn', 'https://www.linkedin.com/in/example'], ['GitHub', 'https://github.com/example']]
};
