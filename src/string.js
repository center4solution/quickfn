'use strict';

const I = require('./internal/string');
const { isA, toStr, toNumber, values: valuesOf } = require('./internal/core');

const s = (v) => toStr(v);
const SIDES = { left: 0, right: 1, both: 2 };

// ---------------------------------------------------------------- case

/** "hello world" → "Hello world" */
const capitalize = (str) => I.ucfirst(str);
/** "Hello World" → "hello World" */
const uncapitalize = (str) => I.lcfirst(str);
/** "hello world" → "Hello World". Pass extra word separators as the second argument, e.g. " -_". */
const titleCase = (str, separators = ' \t\r\n\f\v') => I.ucwords(I.strtolower(str), separators);

const wordsOf = (str) => s(str)
  .replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, '$1 $2')
  .replace(/(\p{Lu})(?=\p{Lu}\p{Ll})/gu, '$1 ')
  .split(/[^\p{L}\p{N}\p{M}]+/u)
  .filter(Boolean);
/** "Hello world-foo" → "helloWorldFoo" */
const camelCase = (str) => wordsOf(str).map((w, i) => (i ? I.ucfirst(w.toLowerCase()) : w.toLowerCase())).join('');
/** "Hello world" → "HelloWorld" */
const pascalCase = (str) => wordsOf(str).map((w) => I.ucfirst(w.toLowerCase())).join('');
/** "helloWorld" → "hello_world" */
const snakeCase = (str) => wordsOf(str).map((w) => w.toLowerCase()).join('_');
/** "helloWorld" → "hello-world" */
const kebabCase = (str) => wordsOf(str).map((w) => w.toLowerCase()).join('-');
/** Latin letters that don't split into a base letter plus an accent. */
const LATIN = { ß: 'ss', æ: 'ae', œ: 'oe', ø: 'o', ł: 'l', đ: 'd', ð: 'd', þ: 'th', ı: 'i', ħ: 'h', ŧ: 't', ŋ: 'n' };
/** "Héllo, World!" → "hello-world", "Straße" → "strasse". Other alphabets are kept: "Привет мир" → "привет-мир". */
const slugify = (str, separator = '-') => (s(str)
  .toLowerCase().replace(/[ßæœøłđðþıħŧŋ]/g, (c) => LATIN[c])
  .normalize('NFKD').replace(/(\p{Script=Latin})[\u0300-\u036f]+/gu, '$1')
  .replace(/[\ufe00-\ufe0f\u20d0-\u20ff\u200d]/g, '') // emoji styling and joiners
  .match(/(?:[\p{L}\p{N}]\p{M}*)+/gu) || [])
  .join(separator).normalize('NFC');

// ---------------------------------------------------------------- trim & pad

/** Trims whitespace, or the given characters ("a..z" ranges work). */
const trim = (str, characters) => I.trim(str, characters);
const trimStart = (str, characters) => I.ltrim(str, characters);
const trimEnd = (str, characters) => I.rtrim(str, characters);

/** pad("7", 3, "0", "left") → "007". side: "right" (default), "left" or "both". */
function pad(str, length, padWith = ' ', side = 'right') {
  if (!(side in SIDES)) throw new RangeError('pad(): side must be "left", "right" or "both"');
  return I.str_pad(str, length, padWith, SIDES[side]);
}

/** Cuts at length without leaving half an emoji at the end. */
const cut = (str, length) => str.slice(0, Math.max(0, length)).replace(/[\ud800-\udbff]$/, '');
/** truncate("Hello world", 8) → "Hello..." (the ending counts towards the length, and is left out when it doesn't fit). */
function truncate(str, length, ending = '...') {
  str = s(str);
  if (str.length <= length) return str;
  return ending.length < length ? cut(str, length - ending.length) + ending : cut(str, length);
}

/** Cuts at a word boundary: limitWords("one two three", 2) → "one two..." */
function limitWords(str, count, ending = '...') {
  const words = s(str).trim().split(/\s+/);
  return words.length <= count ? s(str) : words.slice(0, count).join(' ') + ending;
}

// ---------------------------------------------------------------- search

/** The text helpers look for plain text. A pattern would silently never match, so say so. */
function noPattern(fn, search) {
  if ([].concat(search).some((v) => isA('RegExp', v))) throw new TypeError(`${fn}(): looks for plain text, not a pattern. Use JavaScript's own text.replace(), text.split() or text.match() with a RegExp`);
}

/** Number of times needle appears: countOf("hello hello", "hello") → 2 */
const countOf = (str, needle) => { noPattern('countOf', needle); return I.substr_count(str, needle); };

/** Text after the first needle, or "" when it's missing. */
function after(str, needle) { const r = I.strstr(str, needle); return r === false ? '' : r.slice(s(needle).length); }
/** Text before the first needle, or "" when it's missing. */
function before(str, needle) { const r = I.strstr(str, needle, true); return r === false ? '' : r; }
/** Text after the last needle, or "" when it's missing. */
function afterLast(str, needle) {
  str = s(str); needle = s(needle);
  const i = str.lastIndexOf(needle);
  return i === -1 || needle === '' ? '' : str.slice(i + needle.length);
}
/** Text before the last needle, or "" when it's missing. */
function beforeLast(str, needle) {
  str = s(str); needle = s(needle);
  const i = str.lastIndexOf(needle);
  return i === -1 || needle === '' ? '' : str.slice(0, i);
}
/** between("[a] and [b]", "[", "]") → "a" */
function between(str, start, end) {
  const rest = after(str, start);
  const i = rest.indexOf(s(end));
  return i === -1 ? '' : rest.slice(0, i);
}

/** Case-insensitive includes. A missing needle (null or undefined) is never found. */
const containsIgnoreCase = (str, needle) => needle !== null && needle !== undefined && s(str).toLowerCase().includes(s(needle).toLowerCase());

// ---------------------------------------------------------------- replace & cut

/**
 * replace(text, search, replacement, { ignoreCase })
 * search and replacement can be arrays; text can be an array of strings. Patterns (RegExp) throw.
 */
function replace(text, search, replacement, options = {}) {
  noPattern('replace', search);
  return options.ignoreCase ? I.str_ireplace(search, replacement, text) : I.str_replace(search, replacement, text);
}

/** replaceMap("Hi all", { Hi: "Hello", all: "everyone" }) — longest match first, no double replacing. */
const replaceMap = (str, map) => I.strtr(str, map);

/** splice("Hello World", 6, 5, "There") → "Hello There". Negative start counts from the end. */
const splice = (str, start, deleteCount = null, insert = '') => I.substr_replace(str, insert, start, deleteCount);

/** Reverses a string (emoji-safe) or returns a reversed copy of an array. */
function reverse(value) {
  if (Array.isArray(value)) return [...value].reverse();
  return I.mb_strrev(value);
}

/**
 * split("a,b,c", ",", 2) → ["a", "b,c"]. Unlike String#split, the last piece keeps the rest.
 * A negative limit drops that many pieces from the end.
 */
const split = (str, separator, limit) => { noPattern('split', separator); return I.explode(separator, str, limit === undefined ? Number.MAX_SAFE_INTEGER : limit); };

/** chunkString("abcdefg", 3) → ["abc", "def", "g"] (emoji-safe) */
const chunkString = (str, size = 1) => I.mb_str_split(str, size);

/** Wraps text at width. options: { break: "\n", cut: false } */
const wrap = (str, width = 75, options = {}) => I.wordwrap(str, width, options.break ?? '\n', !!options.cut);

// ---------------------------------------------------------------- compare

/** -1, 0 or 1 in natural order ("img2" before "img10"). For use with Array#sort. */
const naturalCompare = (a, b, options = {}) => I.strnatcmp(a, b, !!options.ignoreCase);
/** Edit distance between two strings: distance("kitten", "sitting") → 3 */
const distance = (a, b) => I.levenshtein(a, b);
/** How alike two strings are, 0–100: similarity("World", "Word") → 88.9 */
const similarity = (a, b) => I.similar_text(a, b, true);
/** Sound-alike code: soundex("Robert") === soundex("Rupert") → true */
const soundex = (str) => I.soundex(str);

// ---------------------------------------------------------------- format

/**
 * format("%s is %05.2f", "pi", 3.14159) → "pi is 03.14"
 * Supports %s %d %f %e %g %x %X %o %b %c %u %%, flags (- + 0 space 'char), width, .precision, %1$s positions.
 */
const format = (template, ...args) => I.sprintf(template, ...args);

/** formatNumber(1234567.891, 2) → "1,234,567.89". Rounds half away from zero. */
const formatNumber = (num, decimals = 0, decimalPoint = '.', thousands = ',') => I.number_format(num, decimals, decimalPoint, thousands);

/** formatBytes(1536) → "1.5 KB" */
function formatBytes(bytes, decimals = 1) {
  const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];
  let n = (typeof bytes === 'string' ? toNumber(bytes) : Number(bytes)) || 0;
  let i = 0;
  while (Math.abs(n) >= 1024 && i < units.length - 1) { n /= 1024; i++; }
  if (i && i < units.length - 1 && Math.abs(Number(n.toFixed(decimals))) >= 1024) { n /= 1024; i++; } // 1023.99 KB → 1 MB
  return `${i ? String(Number(n.toFixed(decimals))) : n} ${units[i]}`;
}

/** words("Hello there, you're great") → ["Hello", "there", "you're", "great"] */
const words = (str) => s(str).match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) || [];
const wordCount = (str) => words(str).length;

/** Puts <br /> before every line break. */
const nl2br = (str, xhtml = true) => I.nl2br(str, xhtml);

// ---------------------------------------------------------------- html & escaping

/** Escapes & < > " ' for safe HTML. */
const escapeHtml = (str) => I.htmlspecialchars(str);
const unescapeHtml = (str) => I.htmlspecialchars_decode(str);
/**
 * Removes HTML tags and comments. allowed: "<b><i>" or ["b", "i"].
 * Allowed tags keep their attributes (onclick too), so this does not make untrusted HTML safe. Use escapeHtml for that.
 */
const stripTags = (str, allowed = null) => I.strip_tags(str, allowed);
/** Escapes ' " \ and NUL with backslashes. */
const addSlashes = (str) => I.addslashes(str);
const stripSlashes = (str) => I.stripslashes(str);
/** Escapes a string for use inside new RegExp(). */
const escapeRegExp = (str) => s(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// ---------------------------------------------------------------- character checks (false for "")

const isDigits = (str) => I.ctype_digit(str);
const isAlpha = (str) => I.ctype_alpha(str);
const isAlphanumeric = (str) => I.ctype_alnum(str);
const isUpperCase = (str) => I.ctype_upper(str);
const isLowerCase = (str) => I.ctype_lower(str);
const isHex = (str) => I.ctype_xdigit(str);

// ---------------------------------------------------------------- unicode-safe length & slicing

/** Counts emoji and accented letters as one character: length("😀a") → 2 */
const length = (str) => I.mb_strlen(str);
/** Like substr, but emoji-safe: charSlice("a😀b", 1, 1) → "😀". Negative start counts from the end. */
const charSlice = (str, start, count = null) => I.mb_substr(str, start, count);

// ---------------------------------------------------------------- random

/** Random order of the characters, or a shuffled copy of an array or Set (or of the values of an object or Map). */
function shuffle(value) {
  if (typeof value === 'string') return I.str_shuffle(value);
  const a = [...valuesOf(value)];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Time-based unique id: 13 hex characters (23 with moreEntropy), plus an optional prefix. */
const uniqueId = (prefix = '', moreEntropy = false) => I.uniqid(prefix, moreEntropy);

/** Cryptographically random string from the given alphabet (letters and digits by default). */
function randomString(len = 16, alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789') {
  const { randomInt } = require('./value');
  const letters = I.chars(alphabet);
  if (!letters.length) throw new RangeError('randomString(): alphabet cannot be empty');
  if (!Number.isFinite(Number(len))) throw new RangeError('randomString(): length must be a number');
  let out = '';
  for (let i = 0; i < len; i++) out += letters[randomInt(0, letters.length - 1)];
  return out;
}

module.exports = {
  capitalize, uncapitalize, titleCase, camelCase, pascalCase, snakeCase, kebabCase, slugify,
  trim, trimStart, trimEnd, pad, truncate, limitWords,
  countOf, after, before, afterLast, beforeLast, between, containsIgnoreCase,
  replace, replaceMap, splice, reverse, split, chunkString, wrap,
  naturalCompare, distance, similarity, soundex,
  format, formatNumber, formatBytes, words, wordCount, nl2br,
  escapeHtml, unescapeHtml, stripTags, addSlashes, stripSlashes, escapeRegExp,
  isDigits, isAlpha, isAlphanumeric, isUpperCase, isLowerCase, isHex,
  length, charSlice, shuffle, uniqueId, randomString,
};
