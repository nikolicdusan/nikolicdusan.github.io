// Fridgie. 1.0 is prepared but not on the App Store yet.
// The app and App Store Connect still point at the old GitHub Pages project
// (nikolicdusan.github.io/drawingstickers-site/..., which GitHub forwards to
// merglo.dev/drawingstickers-site/...). `redirects` below writes stand-ins for
// those addresses into this site; they take over only if that old repository's Pages is
// switched off. Until PRIVACY_POLICY_URL and App Store Connect are changed, leave it on.
//
// Fridgie Gold is not described here on purpose: the app's own site notes hold the Gold card
// back until the first build that sells Gold is on the App Store (see the comment in help.html).

const privacyDescription = 'Drawings, stickers and names stay on your phone. Fridgie has no accounts and no servers that receive your photos.';

export default {
  slug: 'fridgie',
  order: 2,
  featured: true,
  // Home page card only; the app page shows these inside the help text.
  cardShots: ['clean', 'fridge', 'pack'].map((n) => ({ src: `img/${n}.jpg`, w: 414, h: 900 })),
  status: 'soon',
  statusLong: 'Coming soon to the App Store',

  name: 'Fridgie',
  tagline: 'Turn drawings into stickers.',
  summary: 'Turns a photo of a drawing into a sticker, ready for WhatsApp and iMessage.',
  lede: 'Fridgie turns a photo of a drawing into a sticker, ready for WhatsApp and iMessage. Each artist gets their own sticker pack: your kids, grandkids, nieces and nephews, the kids you teach, or you.',
  title: 'Fridgie: turn drawings into stickers',
  description: 'Fridgie turns a photo of a drawing into a sticker, ready for WhatsApp and iMessage. Help and support.',

  email: 'hello.fridgie@gmail.com',
  mailCta: 'Write to us',
  supportNav: 'Help',

  iconAlt: 'Fridgie app icon: a sun with crayons for rays',
  font: 'rounded',
  theme: {
    accent: ['#1d2433', '#ffc83d'],
    onAccent: ['#ffffff', '#1d2433'],
    bg: ['#f3f5f9', '#12151c'],
    surface: ['#ffffff', '#1d222d'],
    glow: ['#ffc83d', '#ffc83d'],
  },

  facts: [
    ['Works on', 'iPhone, with iMessage stickers and a Home Screen widget'],
    ['Requires', 'iOS 18 or later'],
    ['Languages', 'English and Serbian'],
  ],

  features: [
    { title: 'Paper in, sticker out', text: 'Scan a drawing or pick a photo. Fridgie straightens it, removes the paper and the shadows, and cuts it out with a white sticker edge.' },
    { title: 'Many drawings, one scan', text: 'A page full of drawings becomes one sticker for each drawing.' },
    { title: 'A fridge for every artist', text: 'Each artist has their own fridge, with a month-by-month timeline of what they drew and how old they were.' },
    { title: 'WhatsApp and iMessage', text: 'Add the whole pack to WhatsApp, or use the stickers in iMessage.' },
    { title: 'A drawing a day', text: 'A Home Screen widget shows a different drawing every day.' },
    { title: 'Stays on your phone', text: 'No account and no ads. Drawings, stickers and names stay on your phone until you send a sticker yourself.' },
  ],

  help: 'help.html',

  legal: [
    {
      path: 'privacy/', file: 'privacy.html',
      title: 'Privacy policy', navLabel: 'Privacy', pageTitle: 'Privacy policy · Fridgie',
      dateLabel: 'Last updated: 13 December 2026',
      description: privacyDescription,
    },
  ],

  locales: {
    sr: {
      lang: 'sr-Latn', langName: 'Srpski', path: 'sr/',
      tagline: 'Dečji crteži postaju nalepnice.',
      lede: 'Fridgie od fotografije crteža pravi nalepnicu, spremnu za WhatsApp i iMessage. Svako ko crta dobija svoj paket nalepnica: tvoja deca, unuci, deca iz porodice ili iz vrtića, ili ti.',
      title: 'Fridgie: dečji crteži postaju nalepnice',
      statusLong: 'Uskoro u App Store-u',
      mailCta: 'Piši nam',
      supportNav: 'Pomoć',
      iconAlt: 'Ikona aplikacije Fridgie: sunce sa bojicama umesto zraka',
      help: 'help.sr.html',
      legal: [
        {
          path: 'privacy/', file: 'privacy.sr.html',
          title: 'Politika privatnosti', navLabel: 'Privatnost', pageTitle: 'Politika privatnosti · Fridgie',
          dateLabel: 'Poslednja izmena: 13. decembar 2026.',
        },
      ],
    },
  },

  redirects: {
    'drawingstickers-site/index.html': 'fridgie/',
    'drawingstickers-site/privacy.html': 'fridgie/privacy/',
    'drawingstickers-site/sr/index.html': 'fridgie/sr/',
    'drawingstickers-site/sr/privacy.html': 'fridgie/sr/privacy/',
  },
};
