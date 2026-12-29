// Koverta. Live on the App Store.
// These URLs are compiled into shipped builds and registered in App Store Connect; keep them:
//   /koverta/            support and marketing URL (the FAQ is at #support)
//   /koverta/privacy/    privacy policy
//   /koverta/icon.png    social preview image

const shot = (file, alt) => ({ src: `shots/${file}.jpg`, w: 660, h: 1434, alt });

export default {
  slug: 'koverta',
  order: 1,
  featured: true,
  status: 'live',

  name: 'Koverta',
  tagline: 'Envelope budgeting for couples.',
  summary: 'Give every bit of your income a job, share one budget with your partner, and always know what\'s left to spend.',
  lede: "Give every bit of your income a job, share one budget with your partner, and always know what's left to spend. No bank logins, no ads, no tracking.",
  title: 'Koverta: envelope budgeting for couples',
  description: 'Koverta is a simple envelope budget for couples. Give every bit of your income a job, share one budget with your partner, and stay in sync through iCloud.',
  ogDescription: 'Give every bit of your income a job, and share one budget with your partner.',

  appStoreId: '6839163230',
  appStoreUrl: 'https://apps.apple.com/app/id6839163230',
  appStoreBadge: 'https://toolbox.marketingtools.apple.com/api/v2/badges/download-on-the-app-store/black/en-us?releaseDate=1797292800',

  iconAlt: 'Koverta app icon: a folded paper K',
  font: 'sans',
  theme: {
    accent: ['#d6338c', '#ff73bd'],
    accent2: ['#7329a8', '#b98cff'],
    bg: ['#faf6f9', '#120b13'],
    surface: ['#ffffff', '#1c131d'],
  },

  facts: [
    ['Works on', 'iPhone and iPad'],
    ['Requires', 'iOS 27.2 or later'],
    ['Price', 'Free, with optional Koverta Pro'],
    ['Language', 'English'],
  ],

  shots: [
    shot('01-budget', "Know what's left to spend: the Budget screen with this month's envelopes."),
    shot('05-together', 'One budget, two phones: the Activity list shows who spent what.'),
    shot('02-money-date', 'A money date, every month: a guided check-in for the two of you.'),
    shot('06-add', 'Add an expense in seconds: the quick keypad.'),
    shot('03-savings', 'Savings that stay saved: savings split into goals.'),
    shot('04-plan', 'Plan your month in a minute: filling envelopes from income.'),
    shot('07-insights', 'See where your money goes: spending by month and by envelope.'),
    shot('08-widget', 'Your budget on the Home Screen: the Koverta widget.'),
  ],

  features: [
    { emoji: '✉️', title: 'Envelopes that make sense', text: "Split your income into envelopes like Rent, Groceries and Fun. Spend from them, and see at a glance what's left." },
    { emoji: '💞', title: 'One budget, two people', text: 'Invite your partner and you both see the same budget, updated live on both phones through iCloud.' },
    { emoji: '☕️', title: 'A monthly money date', text: "A short guided check-in for the two of you: how last month went, what's coming up, and one thing to focus on." },
    { emoji: '🎯', title: 'Savings goals', text: 'Split your savings into goals like a rainy-day fund or a summer trip, and see how far along each one is.' },
    { emoji: '⚡️', title: 'Add spending in seconds', text: 'A quick keypad that remembers your usual places, plus Siri and Shortcuts: “Add an expense in Koverta”.' },
    { emoji: '🌍', title: 'Multiple currencies', text: 'Budget in your home currency and still track an account in another one, like savings in euros or dollars. Koverta remembers the rate you used.' },
    { emoji: '🔒', title: 'Private by design', text: 'Your budget lives on your devices and in your own iCloud. We never see it.' },
    { emoji: '📤', title: 'Your data, your way', text: 'Export every transaction to CSV whenever you like.' },
  ],

  support: 'support.html',

  legal: [
    {
      path: 'privacy/', file: 'privacy.html',
      title: 'Privacy Policy', navLabel: 'Privacy',
      dateLabel: 'Effective 19 November 2026',
      description: 'Koverta collects no personal data. Your budget stays on your devices and in your own iCloud.',
    },
  ],
  footerLinks: [
    { label: 'Terms of Use (EULA)', href: 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/' },
  ],
};
