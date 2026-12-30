export const localeTransitionDuration = 1.05;
export const localeTransitionEase = 'power2.inOut';
export type Locale = 'fa' | 'en';
export const localeCookie = 'faraz-locale';
export const localeWillChange = 'faraz-locale-will-change';
export const localeDidChange = 'faraz-locale-did-change';
export const localeTransitionEnd = 'faraz-locale-transition-end';
export { catalogues, navigation, translate } from '@faraz/contracts';
export function directionFor(locale: Locale): 'rtl' | 'ltr' {
  return locale === 'fa' ? 'rtl' : 'ltr';
}
export function isLocale(value: unknown): value is Locale {
  return value === 'fa' || value === 'en';
}
export function numberFor(
  value: number,
  locale: Locale,
  minimumIntegerDigits = 1,
) {
  return new Intl.NumberFormat(locale, {
    minimumIntegerDigits,
    useGrouping: false,
  }).format(value);
}
// Localize embedded digits without losing leading zeroes or altering stored values.
export function digitsFor(text: string, locale: Locale) {
  const digits = locale === 'fa' ? '۰۱۲۳۴۵۶۷۸۹' : '0123456789';
  return text.replace(/[0-9٠-٩۰-۹]/g, (digit) =>
    digits.charAt(digit.charCodeAt(0) % 16),
  );
}
export function dateFor(value: string, locale: Locale) {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeZone: 'UTC',
  }).format(new Date(value.length === 10 ? value + 'T12:00:00Z' : value));
}
