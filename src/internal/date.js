'use strict';

// Internal date helpers. Timestamps here are in seconds.

const { isA, num } = require('./core');

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
  'August', 'September', 'October', 'November', 'December'];
const pad = (n, w = 2) => String(Math.abs(n)).padStart(w, '0');

/** Current Unix timestamp in seconds. */
const time = () => Math.floor(Date.now() / 1000);

/** Date.UTC, but years 0–99 stay as they are instead of becoming 1900–1999. */
const utcTime = (y, m, d) => new Date(0).setUTCFullYear(y, m, d);

const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

function checkdate(month, day, year) {
  month = num(month); day = num(day); year = num(year);
  if (!Number.isInteger(month) || !Number.isInteger(day) || !Number.isInteger(year)) return false;
  if (month < 1 || month > 12 || day < 1 || year < 1 || year > 32767) return false;
  return day <= new Date(utcTime(year, month, 0)).getUTCDate();
}

function toDate(timestamp) {
  if (isA('Date', timestamp)) return timestamp;
  if (timestamp === null || timestamp === undefined) return new Date();
  return new Date(Number(timestamp) * 1000);
}

function format(fmt, d, utc) {
  const g = (m) => (utc ? d[`getUTC${m}`]() : d[`get${m}`]());
  const Y = g('FullYear'), m = g('Month'), j = g('Date'), w = g('Day');
  const H = g('Hours'), i = g('Minutes'), sec = g('Seconds'), ms = g('Milliseconds');
  const offsetMin = utc ? 0 : -Math.trunc(d.getTimezoneOffset()); // browsers give fractions for dates before about 1900
  const start = utcTime(Y, 0, 1);
  const z = Math.round((utcTime(Y, m, j) - start) / 86400000);

  // ISO-8601 week number and year
  const isoDate = new Date(utcTime(Y, m, j));
  const isoDay = (w + 6) % 7; // Monday = 0
  isoDate.setUTCDate(isoDate.getUTCDate() - isoDay + 3);
  const isoYear = isoDate.getUTCFullYear();
  const W = 1 + Math.floor((isoDate - utcTime(isoYear, 0, 1)) / 86400000 / 7);

  const tz = (colon) => {
    const sign = offsetMin >= 0 ? '+' : '-';
    const a = Math.abs(offsetMin);
    return sign + pad(Math.floor(a / 60)) + (colon ? ':' : '') + pad(a % 60);
  };
  const suffix = (n) => (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
  const h12 = H % 12 || 12;

  const map = {
    d: () => pad(j), D: () => DAYS[w].slice(0, 3), j: () => String(j), l: () => DAYS[w],
    N: () => String(isoDay + 1), S: () => suffix(j), w: () => String(w), z: () => String(z),
    W: () => pad(W), F: () => MONTHS[m], m: () => pad(m + 1), M: () => MONTHS[m].slice(0, 3),
    n: () => String(m + 1), t: () => String(new Date(utcTime(Y, m + 1, 0)).getUTCDate()),
    L: () => (isLeap(Y) ? '1' : '0'), o: () => String(isoYear), X: () => (Y >= 0 ? '+' : '-') + pad(Y, 4),
    x: () => (Y >= 10000 ? '+' : '') + String(Y), Y: () => (Y < 0 ? '-' : '') + pad(Y, 4), y: () => pad(Y % 100),
    a: () => (H < 12 ? 'am' : 'pm'), A: () => (H < 12 ? 'AM' : 'PM'),
    B: () => pad(Math.floor((((d.getUTCHours() + 1) % 24) * 3600 + d.getUTCMinutes() * 60 + d.getUTCSeconds()) / 86.4) % 1000, 3),
    g: () => String(h12), G: () => String(H), h: () => pad(h12), H: () => pad(H), i: () => pad(i), s: () => pad(sec),
    u: () => pad(ms * 1000, 6), v: () => pad(ms, 3),
    e: () => (utc ? 'UTC' : Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'),
    I: () => {
      if (utc) return '0';
      const jan = new Date(Y, 0, 1).getTimezoneOffset(), jul = new Date(Y, 6, 1).getTimezoneOffset();
      return d.getTimezoneOffset() < Math.max(jan, jul) ? '1' : '0';
    },
    O: () => tz(false), P: () => tz(true), p: () => (offsetMin === 0 ? 'Z' : tz(true)),
    T: () => (utc ? 'GMT' : tz(true)), Z: () => String(offsetMin * 60),
    c: () => format('Y-m-d\\TH:i:sP', d, utc), r: () => format('D, d M Y H:i:s O', d, utc),
    U: () => String(Math.floor(d.getTime() / 1000)),
  };

  let out = '';
  for (let k = 0; k < fmt.length; k++) {
    const ch = fmt[k];
    if (ch === '\\') { out += fmt[++k] ?? ''; continue; }
    out += map[ch] ? map[ch]() : ch;
  }
  return out;
}

/** date('Y-m-d H:i:s'), date('jS F Y', 1700000000). Local time zone. */
const date = (fmt, timestamp = null) => format(String(fmt), toDate(timestamp), false);
/** Same as date() but in UTC. */
const gmdate = (fmt, timestamp = null) => format(String(fmt), toDate(timestamp), true);

module.exports = {
  time, checkdate, utcTime, date, gmdate,
};
