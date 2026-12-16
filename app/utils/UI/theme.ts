// Shared class names for the game's look: navy outlines, yellow highlights,
// rounded pills. Matches the landing page and How To screen.

const pillBase =
  'inline-flex items-center justify-center gap-1.5 rounded-full border-2 border-blue-900 px-4 py-1.5 text-sm font-extrabold uppercase tracking-wider shadow-sm transition active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-400 disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100';

export const theme = {
  // Main call to action (Buy, Heal, Close).
  buttonPrimary: `${pillBase} bg-yellow-300 text-blue-900 hover:bg-yellow-200 disabled:hover:bg-yellow-300`,
  // Secondary action next to a primary one.
  buttonSecondary: `${pillBase} bg-white text-blue-900 hover:bg-yellow-50 disabled:hover:bg-white`,
  // Selling, resetting and other actions that cost the player something.
  buttonDanger: `${pillBase} border-red-800 bg-red-500 text-white hover:bg-red-400 disabled:hover:bg-red-500`,

  // Small all-caps label in a pill, e.g. "Trainer tips".
  tag: 'inline-flex w-fit items-center rounded-full border-2 border-blue-900 bg-yellow-300 px-3 py-0.5 text-[0.65rem] font-extrabold uppercase tracking-widest text-blue-900',
  // Section heading inside a modal.
  heading: 'text-xs font-extrabold uppercase tracking-widest text-blue-900',

  // Card used for shop items, party members and similar tiles.
  card: 'rounded-2xl border-2 border-blue-900/80 bg-white shadow-[0_3px_0_rgba(30,58,138,0.25)]',
  // Highlighted strip, e.g. the money line at the top of the shop.
  banner: 'flex items-center justify-between rounded-xl border-2 border-blue-900 bg-yellow-100 px-3 py-2 text-sm font-bold text-blue-900',
};
