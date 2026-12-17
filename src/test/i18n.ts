import type {TOptions} from 'i18next';
import i18n from '@/i18n/i18n';

/**
 * The text of a translation key. Tests assert on the texts of `en.json` through their keys,
 * so changing a wording does not break them, while a wrong or missing key does.
 */
export const t = (key: string, options?: TOptions): string => String(i18n.t(key, options));

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Matches a text that contains the translation, e.g. a label with its "*" or a button with an icon. */
export const tPart = (key: string, options?: TOptions): RegExp =>
  new RegExp(escapeRegExp(t(key, options)));
