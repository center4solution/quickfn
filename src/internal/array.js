'use strict';

const { isCollection, num, toNumber, toStr, looseEquals, compare, plain, entries, nestedEntries, hasItems, values, fromEntries, assertArray, normKey, setKey } = require('./core');

const COUNT_NORMAL = 0;
const COUNT_RECURSIVE = 1;

const hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
/** Keys of a list are numbers, keys of an object are strings (as JS stores them). */
const keysOf = (c) => { const arr = plain(c); return Array.isArray(arr) ? arr.map((_, i) => i) : Object.keys(arr).map(normKey); };

// ---------------------------------------------------------------- check & find

function count(input, mode = COUNT_NORMAL) {
  const arr = plain(input);
  assertArray('size', arr);
  if (mode !== COUNT_RECURSIVE) return values(arr).length;
  const open = new Set(); // collections being counted: one that contains itself counts as an item, but isn't entered again
  const deep = (c) => {
    open.add(c);
    const n = nestedEntries(c).reduce((total, [, v]) => total + 1 + (hasItems(v) && !open.has(v) ? deep(v) : 0), 0);
    open.delete(c);
    return n;
  };
  return deep(input);
}

function in_array(needle, haystack, strict = false) {
  return values(haystack).some((v) => (strict ? v === needle : looseEquals(v, needle)));
}

/** Key of the first matching value, or false. */
function array_search(needle, haystack, strict = false) {
  for (const [k, v] of entries(haystack)) {
    if (strict ? v === needle || (v !== v && needle !== needle) : looseEquals(v, needle)) return k; // eslint-disable-line no-self-compare
  }
  return false;
}

function array_key_exists(key, arr) {
  arr = plain(arr);
  if (Array.isArray(arr)) return /^(0|[1-9]\d*)$/.test(String(key)) && Number(key) < arr.length;
  return arr != null && hasOwn(arr, key);
}

function array_key_first(arr) { const k = keysOf(arr); return k.length ? k[0] : null; }
function array_key_last(arr) { const k = keysOf(arr); return k.length ? k[k.length - 1] : null; }

function array_is_list(arr) {
  arr = plain(arr);
  if (Array.isArray(arr)) return true;
  return Object.keys(arr).every((k, i) => k === String(i));
}

const array_any = (arr, callback) => entries(arr).some(([k, v]) => callback(v, k));
const array_all = (arr, callback) => entries(arr).every(([k, v]) => callback(v, k));

// ---------------------------------------------------------------- keys & values

function array_keys(arr, filter_value, strict = false) {
  if (arguments.length < 2) return keysOf(arr);
  return entries(arr)
    .filter(([, v]) => (strict ? v === filter_value : looseEquals(v, filter_value)))
    .map(([k]) => k);
}

function array_flip(arr) {
  const out = {};
  for (const [k, v] of entries(arr)) setKey(out, toStr(v), k);
  return out;
}

function array_combine(keys, vals) {
  keys = values(keys); vals = values(vals);
  if (keys.length !== vals.length) {
    throw new RangeError('zipObject(): the lists of keys and values must have the same length');
  }
  const out = {};
  keys.forEach((k, i) => { setKey(out, toStr(k), vals[i]); });
  return out;
}

function array_fill_keys(keys, value) {
  const out = {};
  for (const k of values(keys)) setKey(out, toStr(k), value);
  return out;
}

/**
 * Pull one column out of a list of rows (arrays or objects).
 * column_key null = whole row. With index_key the result is an object keyed by that column.
 */
function array_column(rows, column_key, index_key = null) {
  const pick = (row, key) => (row !== null && typeof row === 'object' && hasOwn(row, key) ? row[key] : undefined);
  if (index_key === null || index_key === undefined) {
    const out = [];
    for (const row of values(rows)) {
      const v = column_key === null ? row : pick(row, column_key);
      if (v !== undefined) out.push(v);
    }
    return out;
  }
  const out = {};
  let next = 0;
  for (const row of values(rows)) {
    const v = column_key === null ? row : pick(row, column_key);
    if (v === undefined) continue;
    const k = pick(row, index_key);
    if (k === undefined) out[next++] = v;
    else { setKey(out, toStr(k), v); if (Number.isInteger(Number(k)) && Number(k) >= next) next = Number(k) + 1; }
  }
  return out;
}

// ---------------------------------------------------------------- transform

/** A collection that contains itself isn't entered again. */
function array_walk_recursive(arr, callback, arg, open = new Set()) {
  open.add(arr);
  for (const [k, v] of nestedEntries(arr)) {
    if (!hasItems(v)) callback(v, k, arg);
    else if (!open.has(v)) array_walk_recursive(v, callback, arg, open);
  }
  open.delete(arr);
  return true;
}

// ---------------------------------------------------------------- combine

/** Pads to size; a negative size pads at the front. */
function array_pad(arr, size, value) {
  const list = [...values(arr)];
  const n = Math.abs(size) - list.length;
  if (n <= 0) return list;
  const pad = Array(n).fill(value);
  return size > 0 ? list.concat(pad) : pad.concat(list);
}

// ---------------------------------------------------------------- split

function array_chunk(arr, size, preserve_keys = false) {
  size = num(size);
  if (!(Number.isInteger(size) && size >= 1) && size !== Infinity) throw new RangeError('chunk(): size must be a whole number of at least 1');
  const e = entries(arr);
  const out = [];
  for (let i = 0; i < e.length; i += size) {
    const part = e.slice(i, i + size);
    out.push(preserve_keys ? Object.fromEntries(part) : part.map(([, v]) => v));
  }
  return out;
}

// ---------------------------------------------------------------- math

const array_sum = (arr) => values(arr).reduce((sum, v) => sum + toNumber(v), 0);
const array_product = (arr) => values(arr).reduce((p, v) => p * toNumber(v), 1);

/** max(1, 5, 3) or max([1, 5, 3]). */
function max(...args) {
  const list = args.length === 1 && isCollection(plain(args[0])) ? values(args[0]) : args;
  if (!list.length) throw new RangeError('max(): needs at least one value');
  return list.reduce((m, v) => (compare(v, m) > 0 ? v : m));
}
function min(...args) {
  const list = args.length === 1 && isCollection(plain(args[0])) ? values(args[0]) : args;
  if (!list.length) throw new RangeError('min(): needs at least one value');
  return list.reduce((m, v) => (compare(v, m) < 0 ? v : m));
}

/** Digits after the decimal point: 0.25 → 2, 2.5e-7 → 8. */
function decimalsOf(n) {
  const [digits, exp = 0] = String(n).split('e');
  return Math.max(0, (digits.split('.')[1] || '').length - exp);
}

/** range(1, 5), range(0, 10, 5), range('a', 'e'), range(5, 1). */
function range(start, end, step = 1) {
  step = Math.abs(step);
  if (step === 0) throw new RangeError('range(): step cannot be 0');
  const isChar = (v) => typeof v === 'string' && v.length === 1 && !/\d/.test(v);
  if (isChar(start) && isChar(end)) {
    const a = start.charCodeAt(0), b = end.charCodeAt(0);
    return range(a, b, Math.max(1, Math.floor(step))).map((c) => String.fromCharCode(c));
  }
  start = toNumber(start); end = toNumber(end);
  const steps = Math.floor(Math.abs(end - start) / step + 1e-9); // 1e-9 hides float noise, as in 0.3 / 0.1 = 2.9999999999999996
  if (steps >= 1e8) throw new RangeError('range(): too many items');
  if (Number.isNaN(steps)) return [];
  const decimals = Math.min(100, Math.max(...[start, end, step].map(decimalsOf)));
  const sign = start <= end ? 1 : -1;
  return Array.from({ length: steps + 1 }, (_, i) => Number((start + sign * i * step).toFixed(decimals)));
}

module.exports = {
  count, in_array, array_search, array_key_exists, array_key_first, array_key_last, array_is_list,
  array_any, array_all, array_keys, array_flip, array_combine, array_fill_keys, array_column,
  array_walk_recursive, array_pad, array_chunk, array_sum, array_product, max, min, range,
};
