'use strict';

// Dates can be given as a Date, a millisecond timestamp (like Date.now()) or a date string.
// Date-only strings ("2026-12-25") mean that day in local time.

const D = require('./internal/date');
const { isA, is_numeric } = require('./internal/core');

/** "2026-12-25", "2026-12" or "2026" as local midnight. JavaScript itself reads these as UTC, which can show the previous day. */
function localDateOnly(text) {
  const m = /^\s*(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?\s*$/.exec(text);
  if (!m) return null;
  const [year, month, day] = [Number(m[1]), Number(m[2] || 1), Number(m[3] || 1)];
  const d = new Date(2000, 0, 1);
  d.setFullYear(year, month - 1, day); // unlike new Date(), keeps years below 100
  return d.getMonth() === month - 1 && d.getDate() === day ? d : new Date(NaN);
}

const DATE_WORDS = new RegExp(`^(${[
  'jan(uary)?|feb(ruary)?|mar(ch)?|apr(il)?|may|june?|july?|aug(ust)?|sept?(ember)?|oct(ober)?|nov(ember)?|dec(ember)?',
  'mon(day)?|tue(s|sday)?|wed(nesday)?|thu(r|rs|rsday)?|fri(day)?|sat(urday)?|sun(day)?',
  'am|pm|t|z|utc?|gmt|[ecmp][sd]t',
].join('|')})$`, 'i');
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
/** JavaScript turns "2026/02/30" and "Feb 30 2026" into 2 March. True when the month in the text isn't the month it was read as. */
function rollsOver(text) {
  let month;
  // without a time zone, so that the zone can't move the date into another month
  const day = text.replace(/([a-z]+)\.?(\s*[+-]\d{1,2}(:?\d{2})?(?!\d))?/gi, (match, word) => {
    const i = MONTHS.indexOf(word.slice(0, 3).toLowerCase());
    if (i !== -1) { month = i + 1; return match; }
    return /^(mon|tue|wed|thu|fri|sat|sun)/i.test(word) ? match : ' ';
  });
  if (month === undefined) {
    const numbers = day.match(/\d+/g) || [];
    month = Number(numbers[/^\d{4}$/.test(numbers[0]) ? 1 : 0]);
  }
  const read = new Date(day).getMonth() + 1;
  return month >= 1 && month <= 12 && read >= 1 && read !== month;
}
/** JavaScript turns nearly any text with a number into a date ("order 7" → July 2001). Only accept text that has a year and no other words. */
function looksLikeDate(text) {
  if (text.length > 200) return false; // no date is this long, and reading huge texts is slow
  const iso = /^\s*(\d{4})-(\d{2})-(\d{2})/.exec(text);
  if (iso && iso[1] > 0 && !D.checkdate(Number(iso[2]), Number(iso[3]), Number(iso[1]))) return false; // 30 February
  const plain = text.replace(/\([^()]*\)/g, ' '); // "(India Standard Time)"
  if (!(plain.match(/[^\d\s,.:/+-]+/g) || []).every((word) => DATE_WORDS.test(word))) return false;
  const day = plain.replace(/\d+:\d+(:\d+([.,]\d+)?)?(\s*[+-]\d{2}:?\d{2})?/g, ' ');
  if (!iso && !/^\s*\d{4}(-\d{2})?\s*$|[+-]\d{6}-/.test(day) && rollsOver(day)) return false;
  if (/(^|\D)\d{4}(\D|$)|[+-]\d{6}-/.test(day)) return true;
  return !/\d\.\d/.test(day) && (day.match(/\d+/g) || []).length >= 3; // "12/25/26", but not the version number "1.2.3"
}

function toDate(value, utc = false) {
  // a missing date is an error: it must not quietly turn into "now" or 1970
  if (value === undefined || value === null || typeof value === 'boolean') throw new RangeError(`Invalid date: ${value}`);
  if (typeof value === 'string' && !looksLikeDate(value)) throw new RangeError(`Invalid date: ${value.length > 200 ? `${value.slice(0, 50)}...` : value}`);
  const d = isA('Date', value) ? value : (!utc && typeof value === 'string' && localDateOnly(value)) || new Date(value);
  if (Number.isNaN(d.getTime())) throw new RangeError(`Invalid date: ${String(value)}`);
  return d;
}

/**
 * formatDate(new Date(), "Y-m-d H:i:s") → "2026-12-22 22:07:00"
 * formatDate(Date.now(), "D, jS F Y") → "Tue, 22nd December 2026"
 * formatDate() with no arguments formats the current time; null or undefined throws.
 * Options: { utc: true } formats in UTC instead of local time (and reads "2026-12-25" as UTC).
 * Letters: see the README table. Put \ before a letter to print it as is.
 */
function formatDate(date, format = 'Y-m-d H:i:s', options = {}) {
  const d = arguments.length ? toDate(date, options.utc) : new Date();
  return options.utc ? D.gmdate(format, d) : D.date(format, d);
}

/** Current Unix time in seconds. */
const unixTime = () => D.time();

/** makeDate(2026, 12, 25) → Date for 25 Dec 2026, local time. Months are 1–12; overflow rolls over (month 13 = January next year). */
function makeDate(year, month = 1, day = 1, hour = 0, minute = 0, second = 0) {
  if (!(year >= 0 && year < 100)) return new Date(year, month - 1, day, hour, minute, second);
  const d = new Date(2000, 0, 1); // new Date(50, ...) would mean 1950
  d.setFullYear(year, month - 1, day);
  d.setHours(hour, minute, second);
  return d;
}

/** isValidDate(2026, 2, 29) → false. Months are 1–12. */
const isValidDate = (year, month, day) => D.checkdate(month, day, year);

const isLeapYear = (year) => (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
/** daysInMonth(2028, 2) → 29. Months are 1–12. */
const daysInMonth = (year, month) => makeDate(year, Number(month) + 1, 0).getDate();

/** Numbers from form fields arrive as text: "7" must add 7, not be glued onto the day. */
function amount(fn, n) {
  if (!is_numeric(n)) throw new RangeError(`${fn}(): "${String(n)}" is not a number`);
  return Number(n);
}
/** addDays(date, 7) → new Date a week later (negative goes back). Keeps the local time across DST changes. */
function addDays(date, days) { const d = new Date(toDate(date)); d.setDate(d.getDate() + amount('addDays', days)); return d; }
/** addMonths(new Date(2026, 0, 31), 1) → 28 Feb 2026 (stays on the last day instead of spilling over). */
function addMonths(date, months) {
  const d = new Date(toDate(date));
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + amount('addMonths', months));
  d.setDate(Math.min(day, daysInMonth(d.getFullYear(), d.getMonth() + 1)));
  return d;
}
const dayNumber = (d) => D.utcTime(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
/** Whole calendar days from a to b (negative if b is earlier). */
function diffInDays(a, b) {
  return dayNumber(toDate(b)) - dayNumber(toDate(a)) || 0;
}

/** timeAgo(date) → "just now", "5 minutes ago", "in 2 days", "3 years ago". Counts completed units: 23 hours is not yet "1 day ago". */
function timeAgo(date, now = new Date()) {
  const sec = Math.round((toDate(now) - toDate(date)) / 1000);
  const abs = Math.abs(sec);
  const units = [['year', 31536000], ['month', 2629800], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]];
  for (const [name, secs] of units) {
    const n = Math.floor(abs / secs);
    if (n >= 1) {
      const label = `${n} ${name}${n === 1 ? '' : 's'}`;
      return sec > 0 ? `${label} ago` : `in ${label}`;
    }
  }
  return 'just now';
}

module.exports = {
  formatDate, unixTime, makeDate, isValidDate, isLeapYear, daysInMonth,
  addDays, addMonths, diffInDays, timeAgo,
};
