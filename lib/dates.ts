// Article dates, written out by hand rather than with the browser's Intl.
// Engines format Arabic dates differently (Safari adds an Arabic comma before
// the year), so the server and the browser would disagree and React would
// throw a hydration error. Fixed month names give one answer everywhere.
type Locale = 'en' | 'ar';

const EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

// iso: 'YYYY-MM-DD'. short: abbreviated English month ('12 Aug 2026').
export function formatDate(iso: string, locale: Locale, short = false): string {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  if (!y || !m || !d) return iso;
  if (locale === 'ar') return `${d} ${AR[m - 1]} ${y}`;
  return short ? `${d} ${EN[m - 1].slice(0, 3)} ${y}` : `${EN[m - 1]} ${d}, ${y}`;
}
