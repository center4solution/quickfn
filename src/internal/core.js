'use strict';

// Shared loose-typing rules for "truthy", numbers and comparison.

const isPlainObject = (v) =>
  v !== null && typeof v === 'object' && !Array.isArray(v) && isBaseProto(Object.getPrototypeOf(v));
/** Object.prototype, also the one of another window, iframe or test sandbox. */
const isBaseProto = (p) =>
  p === null || p === Object.prototype || (Object.getPrototypeOf(p) === null && Object.prototype.hasOwnProperty.call(p, 'hasOwnProperty'));
/** A plain object, or an instance of a class that has no text form of its own. */
const isRecord = (v) =>
  isPlainObject(v) || (Object.prototype.toString.call(v) === '[object Object]' && v.toString === Object.prototype.toString);

/** v instanceof Type, also when v comes from another window or iframe: isA("Map", v) */
const TYPES = { Map, Set, Date, RegExp, ArrayBuffer };
const isA = (name, v) => v !== null && typeof v === 'object'
  && (v instanceof TYPES[name] || (Object.prototype.toString.call(v) === `[object ${name}]` && !isPlainObject(v)));

/** A collection is a JS array (list) or a plain object (map). */
const isCollection = (v) => Array.isArray(v) || isPlainObject(v);

const NUMERIC_RE = /^\s*[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?\s*$/;

function is_numeric(v) {
  if (typeof v === 'number') return Number.isFinite(v);
  if (typeof v === 'bigint') return true;
  return typeof v === 'string' && NUMERIC_RE.test(v);
}

/** Loose boolean conversion: false, 0, 0.0, "", "0", null, [] and {} are false. */
function truthy(v) {
  if (v === undefined || v === null || v === false) return false;
  if (typeof v === 'number') return v !== 0 && !Number.isNaN(v);
  if (typeof v === 'string') return v !== '' && v !== '0';
  if (Array.isArray(v)) return v.length > 0;
  if (isPlainObject(v)) return Object.keys(v).length > 0;
  return true;
}

const GROUPED_RE = /^(\s*[+-]?)(\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})*,\d{3})(?!,?\d)/;
/** "1,234.5" → "1234.5" and "12,34,567" → "1234567". Other commas stay. */
const dropCommas = (text) => text.replace(GROUPED_RE, (m, sign, digits) => sign + digits.replace(/,/g, ''));

/** Arguments such as a length can come from a form field: "3" → 3. Anything else stays as it is. */
const num = (v) => (typeof v === 'string' && is_numeric(v) ? Number(v) : v);

/** Number conversion: leading numeric part of a string, otherwise 0. */
function toNumber(v) {
  if (typeof v === 'number') return v;
  if (typeof v === 'boolean') return v ? 1 : 0;
  if (v === null || v === undefined) return 0;
  if (typeof v === 'bigint') return Number(v);
  if (typeof v === 'string') {
    const m = /^\s*[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?/.exec(dropCommas(v));
    return m ? parseFloat(m[0]) : 0;
  }
  if (isA('Date', v)) return v.getTime();
  if (Array.isArray(v)) return v.length ? 1 : 0;
  return 1;
}

/** String conversion: true → "1", false/null → "", [1, 2] → "1,2", objects and nested lists → JSON. */
function toStr(v) {
  if (v === null || v === undefined || v === false) return '';
  if (v === true) return '1';
  if (typeof v !== 'object') return String(v);
  try {
    const c = plain(v);
    if (Array.isArray(c) && !c.some((x) => typeof x === 'object' && x !== null && !isA('Date', x))) return Array.from(c, toStr).join();
    return Array.isArray(c) || isRecord(c) ? JSON.stringify(c) ?? '' : String(c);
  } catch { return Object.prototype.toString.call(v); } // circular data
}

const sign = (n) => (n < 0 ? -1 : n > 0 ? 1 : 0);

/** Loose comparison. */
function looseEquals(a, b) {
  if (a === b) return true;
  if (a === undefined) a = null;
  if (b === undefined) b = null;
  if (a === null && b === null) return true;
  if (typeof a === 'boolean' || typeof b === 'boolean' || a === null || b === null) {
    if (a === null && typeof b === 'string') return b === '';
    if (b === null && typeof a === 'string') return a === '';
    return truthy(a) === truthy(b);
  }
  if (typeof a === 'number' && typeof b === 'string') return is_numeric(b) ? a === Number(b) : toStr(a) === b;
  if (typeof a === 'string' && typeof b === 'number') return looseEquals(b, a);
  if (typeof a === 'string' && typeof b === 'string') {
    return is_numeric(a) && is_numeric(b) ? Number(a) === Number(b) : false;
  }
  if (isCollection(a) && isCollection(b)) {
    const ka = Object.keys(a), kb = Object.keys(b);
    return ka.length === kb.length && ka.every((k) => Object.prototype.hasOwnProperty.call(b, k) && looseEquals(a[k], b[k]));
  }
  return a == b; // eslint-disable-line eqeqeq
}

/** Kinds of values in sort order: nothing, booleans, numbers (and numeric strings and dates), NaN, text. */
function sortRank(v) {
  if (v === null || v === undefined) return 0;
  if (typeof v === 'boolean') return 1;
  if (typeof v === 'number') return Number.isNaN(v) ? 3 : 2;
  return is_numeric(v) ? 2 : 4;
}
/** Dates compare by time, not by their text ("Fri..." < "Mon..."), and "1,000" compares as 1000. */
function sortable(v) {
  if (typeof v !== 'string') return isA('Date', v) ? v.getTime() : v;
  const digits = v.includes(',') ? dropCommas(v) : v;
  return is_numeric(digits) ? digits : v;
}
/** Default ordering used by sort(), min(), max(). Different kinds never mix, so the result doesn't depend on the starting order. */
function compare(a, b) {
  a = sortable(a);
  b = sortable(b);
  const rank = sortRank(a);
  const diff = rank - sortRank(b);
  if (diff) return sign(diff);
  if (rank === 0 || rank === 3) return 0;
  const [x, y] = rank === 4 ? [toStr(a), toStr(b)] : [a, b].map((v) => (typeof v === 'bigint' ? v : Number(v)));
  return x < y ? -1 : x > y ? 1 : 0;
}

/** "3" → 3 turns integer-like string keys into int keys. */
const isIntKey = (k) => typeof k === 'number' || /^(0|-?[1-9]\d*)$/.test(k);
const normKey = (k) => (typeof k === 'string' && isIntKey(k) && Number.isSafeInteger(Number(k)) ? Number(k) : k);

/** A Set counts as a list, a Map as an object. Everything else is returned as it is. */
function plain(c) {
  if (isA('Set', c)) return [...c];
  if (!isA('Map', c)) return c;
  for (const k of c.keys()) {
    if (typeof k !== 'string' && typeof k !== 'number') throw new TypeError('Maps can only be used here when all keys are strings or numbers');
  }
  return Object.fromEntries(c);
}

/** Entries at a deeper level, where a Map may have any kind of key. */
const nestedEntries = (v) => (isA('Map', v) ? [...v] : entries(v));
const hasItems = (v) => isCollection(v) || isA('Map', v) || isA('Set', v);

/** Entries of a list or an associative array (integer-like keys come back as numbers). */
const entries = (c) => entriesOf(plain(c));
const entriesOf = (arr) => (Array.isArray(arr) ? Array.from(arr, (v, i) => [i, v]) : Object.entries(arr).map(([k, v]) => [normKey(k), v]));

const values = (c) => { const arr = plain(c); return Array.isArray(arr) ? arr : Object.values(arr); };

/** obj[key] = value, but a key named "__proto__" becomes an ordinary key instead of replacing the prototype. */
function setKey(obj, key, value) {
  if (key === '__proto__') Object.defineProperty(obj, key, { value, writable: true, enumerable: true, configurable: true });
  else obj[key] = value;
}

/** Build a result of the same shape as the input from [key, value] pairs. */
const fromEntries = (input, pairs) =>
  Array.isArray(input) || isA('Set', input) ? pairs.map((p) => p[1]) : Object.fromEntries(pairs);

const assertArray = (fn, v) => {
  if (!isCollection(v)) throw new TypeError(`${fn}(): expects an array, plain object, Map or Set`);
};

module.exports = {
  isA, isPlainObject, isCollection, isRecord, is_numeric, dropCommas, num, toNumber, toStr, looseEquals, compare, plain, entries, nestedEntries, hasItems,
  values, fromEntries, assertArray, normKey, setKey,
};
