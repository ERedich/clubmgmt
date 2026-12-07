import { de } from './de';

export const SUPPORTED_LOCALES = ['de'] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'de';

export const resources = { de: { translation: de } };
export { de };
