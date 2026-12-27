'use strict';

const V = require('./internal/var');
const { isA, isPlainObject, is_numeric, toNumber } = require('./internal/core');
const { round: roundHalfUp } = require('./internal/string');

// ---------------------------------------------------------------- checks

/**
 * true for null, undefined, "", [], {} and empty Map/Set.
 * 0 and false are real values, so they are NOT empty.
 */
function isEmpty(value) {
  if (value === null || value === undefined || value === '') return true;
  if (Array.isArray(value)) return value.length === 0;
  if (isA('Map', value) || isA('Set', value)) return value.size === 0;
  if (isPlainObject(value)) return Object.keys(value).length === 0;
  return false;
}
/** Like isEmpty, and also true for strings with only whitespace. */
const isBlank = (value) => isEmpty(value) || (typeof value === 'string' && value.trim() === '');
/** true when every value is neither null nor undefined: isDefined(a, b.c) */
const isDefined = (...vals) => vals.length > 0 && vals.every((v) => v !== undefined && v !== null);
/** Numbers and numeric strings: "42", " 1.5", "1e5", ".5" → true; "0x1A", "", "abc" → false. */
const isNumeric = (value) => is_numeric(value);
/** Objects made with {} or Object.create(null). */
const isPlain = (value) => isPlainObject(value);
const isString = (value) => typeof value === 'string';
const isFunction = (value) => typeof value === 'function';

// ---------------------------------------------------------------- conversion

/**
 * toInt("42px") → 42, toInt("abc") → 0, toInt(4.9) → 4, toInt("ff", 16) → 255.
 * Base 0 detects 0x, 0b, 0o and leading-zero octal.
 */
const toInt = (value, base = 10) => V.intval(value, base);
/** toFloat("12.5kg") → 12.5, toFloat("abc") → 0 */
const toFloat = (value) => toNumber(value);
/**
 * Booleans from user input: "false", "0", "no", "off", "" (any case), null, undefined, 0, NaN → false.
 * "true", "1", "yes", "on" and other non-empty values → true.
 */
function toBool(value) {
  if (typeof value === 'string') return !['', '0', 'false', 'no', 'off', 'null', 'undefined'].includes(value.trim().toLowerCase());
  return Boolean(value);
}
/** Always returns a new array: toArray(null) → [], toArray(5) → [5], toArray({ a: 1 }) → [1], toArray("ab") → ["ab"]. */
function toArray(value) {
  if (value === null || value === undefined) return [];
  if (Array.isArray(value)) return [...value];
  if (isPlainObject(value)) return Object.values(value);
  if (typeof value !== 'string' && typeof value[Symbol.iterator] === 'function') return [...value];
  return [value];
}

// ---------------------------------------------------------------- math

/** round(2.5) → 3, round(1.955, 2) → 1.96, round(1234, -2) → 1200. Half away from zero, no float surprises. */
const round = (num, precision = 0) => roundHalfUp(num, precision);
const limit = (v) => (typeof v === 'string' ? toNumber(v) : v);
/** clamp(15, 0, 10) → 10 */
const clamp = (num, minValue, maxValue) => Math.min(Math.max(toNumber(num), limit(minValue)), limit(maxValue));
/** Integer division: intDiv(7, 2) → 3, intDiv(-7, 2) → -3. Throws on division by zero. */
const intDiv = (a, b) => V.intdiv(a, b);
/** percent(25, 200) → 12.5 */
const percent = (part, total, decimals = 2) => (toNumber(total) === 0 ? 0 : round((toNumber(part) / toNumber(total)) * 100, decimals));
/** Random integer from min to max (both included). Cryptographically secure. */
const randomInt = (minValue, maxValue) => V.random_int(minValue, maxValue);
/** Converts between bases 2–36: baseConvert("ff", 16, 2) → "11111111" (works for very large numbers). Throws for digits that don't belong to fromBase. */
const baseConvert = (num, fromBase, toBase) => V.base_convert(num, fromBase, toBase);

module.exports = {
  isEmpty, isBlank, isDefined, isNumeric, isPlain, isString, isFunction,
  toInt, toFloat, toBool, toArray,
  round, clamp, intDiv, percent, randomInt, baseConvert,
};
