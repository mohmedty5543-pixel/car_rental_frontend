import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/ar";

dayjs.extend(relativeTime);

/**
 * Format currency amount based on current language
 * @param {number|string} amount
 * @param {string} lang - 'en' or 'ar'
 * @returns {string}
 */
export function formatCurrency(amount, lang = "en") {
  const numericAmount = Number(amount || 0);
  if (lang === "ar") {
    const formattedNum = new Intl.NumberFormat("ar-EG", {
      useGrouping: true,
    }).format(numericAmount);
    return `${formattedNum} دولار`;
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(numericAmount);
}

/**
 * Format date based on current language and format string
 * @param {string|Date} date
 * @param {string} formatStr
 * @param {string} lang
 * @returns {string}
 */
export function formatDate(date, formatStr = "DD MMM YYYY", lang = "en") {
  if (!date) return "";
  const d = dayjs(date);
  if (!d.isValid()) return "";
  return d.locale(lang).format(formatStr);
}

/**
 * Format date time based on current language
 * @param {string|Date} date
 * @param {string} formatStr
 * @param {string} lang
 * @returns {string}
 */
export function formatDateTime(date, formatStr = "DD MMM YYYY, hh:mm A", lang = "en") {
  if (!date) return "";
  const d = dayjs(date);
  if (!d.isValid()) return "";
  return d.locale(lang).format(formatStr);
}

/**
 * Get relative time string (e.g. '3 hours ago') based on language
 * @param {string|Date} date
 * @param {string} lang
 * @returns {string}
 */
export function fromNow(date, lang = "en") {
  if (!date) return "";
  const d = dayjs(date);
  if (!d.isValid()) return "";
  return d.locale(lang).fromNow();
}
