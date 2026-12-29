// Site-wide settings. Everything on the home page that is not about one app lives here.

export default {
  // Where the site is published. Used for canonical links and social previews only;
  // every link inside the site is relative, so the pages work on any host or sub-path.
  baseUrl: 'https://nikolicdusan.github.io',

  // The site is about the apps, not the person: no developer name anywhere on it.
  name: 'Apps',
  title: 'Apps for iPhone',
  description: 'Small, focused apps for iPhone. No accounts, no ads, and what you put in them stays on your devices or in your own iCloud.',

  // Public contact address. Also fills {{CONTACT_EMAIL}} in legal pages of apps without their own.
  email: 'daftkeed@gmail.com',

  headline: 'Small, focused apps for iPhone.',
  intro: 'No accounts, no ads, and what you put in them stays on your devices or in your own iCloud.',

  // Home page sections, in order. An app marked `featured` gets the large card on top instead.
  groups: [
    { title: 'On the App Store', statuses: ['live'] },
    { title: 'Also in the works', statuses: ['soon', 'dev'] },
  ],
};
