// Savr. Not released yet; listed on the home page as coming soon.
// When it ships: status 'live', plus appStoreId, appStoreUrl and appStoreBadge (see koverta).
//
// These URLs are compiled into the app and registered on the Google OAuth consent screen; keep them:
//   /savr/            home page; the app opens /savr/#support
//   /savr/privacy/    privacy policy

export default {
  slug: 'savr',
  order: 3,
  status: 'soon',
  statusLong: 'Coming to the App Store',

  name: 'Savr',
  tagline: 'Everything you saved, in one place.',
  summary: 'Collects the posts you saved or liked on social networks, so you can find them again.',
  lede: 'Savr is an iPhone app that collects the posts you saved or liked on social networks, so you can find them again: search, tag, sort into collections and share. No account, no ads, no tracking.',
  title: 'Savr: everything you saved, in one place',
  description: 'Savr is an iPhone app that collects the posts you saved or liked on social networks, so you can search, tag and share them. No account, no servers: your library stays on your iPhone and in your own iCloud.',
  ogDescription: 'Collect, search, tag and share the posts you saved on social networks.',

  iconAlt: 'Savr app icon: a red card on a stack of cards',
  font: 'sans',
  theme: {
    accent: ['#c93a1e', '#ff6b4a'],
    bg: ['#f6f3ee', '#141312'],
    surface: ['#ffffff', '#211f1d'],
  },

  facts: [
    ['Works on', 'iPhone'],
    ['Requires', 'iOS 27.2 or later'],
    ['Language', 'English'],
  ],

  features: [
    { title: 'Save from any app', text: 'Tap Share in Instagram, YouTube, X, TikTok, Facebook, LinkedIn, Bluesky, Threads, Pinterest, Reddit or your browser, and choose Savr. Any link works.' },
    { title: 'Bring in what you already saved', text: "Import your saved posts from Instagram's own export file. Connect YouTube or Bluesky and your likes come in and stay up to date." },
    { title: 'Find it again', text: 'Search everything at once, add your own notes and tags, and filter by network.' },
    { title: 'Collections', text: 'Group posts from different networks, put them in order, and share a collection as a simple list of links.' },
    { title: 'Private by design', text: 'Your library lives on your iPhone and in your own iCloud. There are no servers of ours, so we never see it.' },
    { title: 'Yours to take with you', text: 'Export the whole library to one file whenever you like, and restore from it later.' },
  ],

  support: 'support.html',

  legal: [
    {
      path: 'privacy/', file: 'privacy.html',
      title: 'Privacy Policy', navLabel: 'Privacy',
      dateLabel: 'Effective 25 December 2026',
      description: 'Savr collects no personal data. Your library stays on your iPhone and in your own iCloud.',
    },
  ],
};
