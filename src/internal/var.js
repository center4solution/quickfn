'use strict';

const { num: toArg, toNumber, toStr } = require('./core');

// ---------------------------------------------------------------- conversion

/** intval("12abc") = 12, intval("0x1A", 16) = 26, intval("012", 0) = 10. */
function intval(v, base = 10) {
  base = toArg(base);
  if (typeof v === 'string') {
    let str = v.trim();
    if (base === 10) return Math.trunc(toNumber(str));
    const neg = str.startsWith('-');
    if (/^[+-]/.test(str)) str = str.slice(1);
    if (base === 0) {
      if (/^0x/i.test(str)) { base = 16; str = str.slice(2); }
      else if (/^0b/i.test(str)) { base = 2; str = str.slice(2); }
      else if (/^0o/i.test(str)) { base = 8; str = str.slice(2); }
      else if (/^0\d/.test(str)) { base = 8; str = str.slice(1); }
      else base = 10;
    } else if (base === 16 && /^0x/i.test(str)) str = str.slice(2);
    else if (base === 2 && /^0b/i.test(str)) str = str.slice(2);
    else if (base === 8 && /^0o/i.test(str)) str = str.slice(2);
    const n = parseInt(str, base);
    return Number.isNaN(n) ? 0 : neg ? -n : n;
  }
  const n = Math.trunc(toNumber(v));
  return Number.isFinite(n) ? n : 0;
}

// ---------------------------------------------------------------- math

function intdiv(a, b) {
  if (toNumber(b) === 0) throw new RangeError('intDiv(): cannot divide by zero');
  return Math.trunc(toNumber(a) / toNumber(b));
}

/** Cryptographically secure random integer from min to max, both included. */
function random_int(min, max) {
  min = toArg(min); max = toArg(max);
  if (!Number.isSafeInteger(min) || !Number.isSafeInteger(max)) throw new RangeError('randomInt(): min and max must be safe integers');
  if (min > max) throw new RangeError('randomInt(): min must be less than or equal to max');
  if (max - min > Number.MAX_SAFE_INTEGER) throw new RangeError('randomInt(): the range from min to max is too large');
  const c = globalThis.crypto || require('crypto').webcrypto; // Node 16 has no global crypto
  const span = max - min + 1;
  const limit = Math.floor(2 ** 53 / span) * span;
  const buf = new Uint32Array(2);
  let n;
  do {
    c.getRandomValues(buf);
    n = (buf[0] >>> 11) * 0x100000000 + buf[1]; // 53 random bits
  } while (n >= limit);
  return min + (n % span);
}

// ---------------------------------------------------------------- base conversion

function base_convert(num, from_base, to_base) {
  from_base = toArg(from_base); to_base = toArg(to_base);
  for (const base of [from_base, to_base]) {
    if (!Number.isInteger(base) || base < 2 || base > 36) throw new RangeError('baseConvert(): bases must be whole numbers from 2 to 36');
  }
  const text = (Number.isInteger(num) ? String(BigInt(num)) : toStr(num)).trim().toLowerCase();
  const prefix = { 2: '0b', 8: '0o', 16: '0x' }[from_base];
  const negative = text.startsWith('-');
  let clean = text.replace(/^[+-]/, '');
  if (prefix && clean.startsWith(prefix)) clean = clean.slice(2);
  const digits = '0123456789abcdefghijklmnopqrstuvwxyz'.slice(0, from_base);
  if (!clean || [...clean].some((ch) => !digits.includes(ch))) throw new RangeError(`baseConvert(): "${text}" is not a whole number in base ${from_base}`);
  let n = 0n;
  for (const ch of clean) n = n * BigInt(from_base) + BigInt(digits.indexOf(ch));
  return (negative ? -n : n).toString(to_base);
}

module.exports = {
  intval, intdiv, random_int, base_convert,
};
