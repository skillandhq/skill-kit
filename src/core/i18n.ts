export const LOCALES = ["en", "zh", "ja", "ko"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";
export type LocalizedText = Record<Locale, string>;
