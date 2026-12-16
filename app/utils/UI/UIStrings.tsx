import { theme } from './theme';

// Older button names, kept so existing imports still work. They now use the
// shared game theme in ./theme.ts.
export const blueButton = `${theme.buttonSecondary} text-xs`;

export const blueButtonSmall =
  'flex h-8 w-8 items-center justify-center rounded-full border-2 border-blue-900 bg-white text-blue-900 shadow-sm transition hover:bg-yellow-50';

export const yellowButton = `${theme.buttonPrimary}`;

export const silverButton = `${theme.buttonSecondary} text-xs`;
