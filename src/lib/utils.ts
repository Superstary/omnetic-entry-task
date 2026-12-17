import {clsx, type ClassValue} from 'clsx';
import {extendTailwindMerge} from 'tailwind-merge';

// tailwind-merge has to know about the custom token utilities from `tailwind.config.ts`,
// otherwise e.g. `text-h1` (font size) and `text-primary` (color) are treated as conflicting.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [{text: ['h1', 'h2', 'h3', 'small']}],
      'font-weight': [{font: ['base', 'alt', 'h1', 'h2', 'h3']}],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
