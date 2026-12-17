import type {Config} from 'tailwindcss';
import {colors, fontFamily, fontSizes, fontWeights, radii} from './src/theme/tokens';

// Design tokens from `src/theme/tokens.ts` are the single source of truth.
// Resulting utilities: `text-primary`, `text-brand` (links), `border-divider`, `bg-brand`, `hover:bg-brand-hover`, `border-gray`,
// `ring-brand`, `text-h1` (size + weight), `text-small`, `font-alt`, `font-h1`, `rounded-button`.

const kebab = (key: string) => key.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`);

const kebabKeys = (tokens: Record<string, string>) =>
  Object.fromEntries(Object.entries(tokens).map(([key, value]) => [kebab(key), value]));

export default {
  content: [],
  theme: {
    extend: {
      textColor: {...kebabKeys(colors.text), brand: colors.fill.brand},
      backgroundColor: kebabKeys(colors.fill),
      borderColor: {...kebabKeys(colors.border), divider: colors.fill.grayHover},
      ringColor: kebabKeys(colors.border),
      fontFamily: {sans: fontFamily},
      fontSize: {
        h1: [fontSizes.heading[1], {fontWeight: String(fontWeights.heading[1])}],
        h2: [fontSizes.heading[2], {fontWeight: String(fontWeights.heading[2])}],
        h3: [fontSizes.heading[3], {fontWeight: String(fontWeights.heading[3])}],
        base: fontSizes.text.base,
        small: fontSizes.text.small,
      },
      fontWeight: {
        base: String(fontWeights.text.base),
        alt: String(fontWeights.text.alternative),
        h1: String(fontWeights.heading[1]),
        h2: String(fontWeights.heading[2]),
        h3: String(fontWeights.heading[3]),
      },
      borderRadius: {button: radii.button},
    },
  },
} satisfies Config;
