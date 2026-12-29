// Halyard. In development, not on the App Store. No legal pages written yet.
// "Halyard" is the working name. icon.png (512 px) and icon-256.png are a placeholder drawn
// for this site, not the app's icon: replace both when the real icon exists.
// Recovery is always described as an "estimate".

export default {
  slug: 'halyard',
  order: 4,
  status: 'dev',

  name: 'Halyard',
  tagline: 'Your workout, built for today.',
  summary: "Builds today's gym session around your goal, equipment, time and an estimate of which muscles have recovered.",
  lede: "Halyard is a strength-training app for iPhone that builds today's gym session around your goal, equipment, time and an estimate of which muscles have recovered, and moves your weights forward with a reason you can read.",
  description: "Halyard is a strength-training app for iPhone that builds today's gym session around your goal, equipment and time.",

  iconAlt: 'Halyard placeholder icon: the letter H',
  font: 'rounded',
  theme: {
    accent: ['#00706a', '#3ddbc8'],
    onAccent: ['#ffffff', '#03201d'],
    bg: ['#f2f7f7', '#06141f'],
    surface: ['#ffffff', '#0e2230'],
  },

  facts: [
    ['Works on', 'iPhone'],
    ['Requires', 'iOS 27 or later'],
    ['Language', 'English'],
  ],

  features: [
    { title: 'Built for today', text: "Tell it your goal, your experience, the equipment you have and how much time you've got. Halyard puts together a balanced strength session that fits." },
    { title: 'A reason you can read', text: 'Each choice in the plan comes with a short explanation, and so does each change to your weights.' },
    { title: 'Quick to log', text: 'Weight and rep steppers, a keypad made for the job, and undo. Every change is saved, so an open workout picks up where you left it.' },
    { title: 'Rest timer on the Lock Screen', text: 'The countdown shows on the Lock Screen and in the Dynamic Island, with +15 s, Skip and Log.' },
    { title: 'Estimated recovery', text: 'A front-and-back figure shows an estimate of which muscles are still recovering.' },
    { title: 'Your gym, your weights', text: 'Gym profiles with the equipment and weights you actually have, in kg or lb.' },
    { title: 'Stays on your iPhone', text: 'No account and no server. Your workouts stay on your iPhone, with a backup file you can export and import.' },
  ],
};
