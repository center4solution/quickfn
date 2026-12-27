'use strict';

const { isA, toStr, toNumber, isCollection, values, plain, setKey, num: toArg, dropCommas } = require('./core');

const STR_PAD_LEFT = 0;
const STR_PAD_RIGHT = 1;
const STR_PAD_BOTH = 2;

const s = (v) => toStr(v);

// ---------------------------------------------------------------- case

const strtolower = (str) => s(str).toLowerCase();
const ucfirst = (str) => { str = s(str); return str.charAt(0).toUpperCase() + str.slice(1); };
const lcfirst = (str) => { str = s(str); return str.charAt(0).toLowerCase() + str.slice(1); };

function ucwords(str, delimiters = ' \t\r\n\f\v') {
  str = s(str);
  let out = '';
  let upNext = true;
  for (const ch of str) {
    out += upNext ? ch.toUpperCase() : ch;
    upNext = delimiters.includes(ch);
  }
  return out;
}

// ---------------------------------------------------------------- trim & pad

/** All whitespace JavaScript knows (non-breaking spaces too), plus NUL. */
const WHITESPACE = { has: (ch) => /[\s\0]/.test(ch) };

/** Expands character lists such as "a..z" into the full set of characters. */
function charSet(chars) {
  if (chars === undefined || chars === null) return WHITESPACE;
  const set = new Set();
  chars = Array.from(s(chars)); // whole characters, so half an emoji never matches
  for (let i = 0; i < chars.length; i++) {
    if (chars[i + 1] === '.' && chars[i + 2] === '.' && i + 3 < chars.length) {
      const from = chars[i].codePointAt(0), to = chars[i + 3].codePointAt(0);
      for (let c = from; c <= to; c++) set.add(String.fromCodePoint(c));
      i += 3;
    } else {
      set.add(chars[i]);
    }
  }
  return set;
}

function ltrim(str, characters) {
  str = s(str);
  const set = charSet(characters);
  let i = 0;
  for (const ch of str) { if (!set.has(ch)) break; i += ch.length; }
  return str.slice(i);
}

function rtrim(str, characters) {
  str = s(str);
  const set = charSet(characters);
  let i = str.length;
  while (i > 0) {
    const ch = /^[\ud800-\udbff][\udc00-\udfff]$/.test(str.slice(Math.max(0, i - 2), i)) ? str.slice(i - 2, i) : str[i - 1];
    if (!set.has(ch)) break;
    i -= ch.length;
  }
  return str.slice(0, i);
}

const trim = (str, characters) => ltrim(rtrim(str, characters), characters);

function str_pad(str, length, pad_string = ' ', pad_type = STR_PAD_RIGHT) {
  str = s(str);
  pad_string = s(pad_string);
  if (pad_string === '') throw new RangeError('pad(): padWith cannot be empty');
  const total = length - str.length;
  if (total <= 0) return str;
  const make = (n) => pad_string.repeat(Math.ceil(n / pad_string.length)).slice(0, n);
  if (pad_type === STR_PAD_LEFT) return make(total) + str;
  if (pad_type === STR_PAD_BOTH) {
    const left = Math.floor(total / 2);
    return make(left) + str + make(total - left);
  }
  return str + make(total);
}

// ---------------------------------------------------------------- search

function strstr(haystack, needle, before_needle = false) {
  haystack = s(haystack);
  const i = haystack.indexOf(s(needle));
  if (i === -1) return false;
  return before_needle ? haystack.slice(0, i) : haystack.slice(i);
}

function substr_count(haystack, needle, offset = 0, length = null) {
  haystack = s(haystack);
  needle = s(needle);
  if (needle === '') throw new RangeError('countOf(): needle cannot be empty');
  const part = substr(haystack, offset, length);
  let count = 0, i = 0;
  while ((i = part.indexOf(needle, i)) !== -1) { count++; i += needle.length; }
  return count;
}

// ---------------------------------------------------------------- cut & replace

function substr(str, offset, length = null) {
  str = s(str);
  const len = str.length;
  if (offset < 0) offset = Math.max(0, len + offset);
  if (offset > len) return '';
  let end;
  if (length === null || length === undefined) end = len;
  else if (length < 0) end = len + length;
  else end = offset + length;
  return end <= offset ? '' : str.slice(offset, end);
}

function substr_replace(str, replace, offset, length = null) {
  offset = toArg(offset); length = toArg(length);
  if (Array.isArray(str)) return str.map((x) => substr_replace(x, replace, offset, length));
  str = s(str);
  const len = str.length;
  let start = offset < 0 ? Math.max(0, len + offset) : Math.min(offset, len);
  let end;
  if (length === null || length === undefined) end = len;
  else if (length < 0) end = Math.max(start, len + length);
  else end = Math.min(len, start + length);
  return str.slice(0, start) + s(replace) + str.slice(end);
}

function replaceAll(subject, search, replace, ci) {
  if (search === '') return subject;
  if (!ci) return subject.split(search).join(replace);
  const re = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
  return subject.replace(re, () => replace);
}

function doReplace(search, replace, subject, ci) {
  subject = plain(subject);
  if (Array.isArray(subject)) return subject.map((x) => doReplace(search, replace, x, ci));
  if (subject !== null && typeof subject === 'object' && !isA('Date', subject)) {
    const out = {};
    for (const [k, v] of Object.entries(subject)) setKey(out, k, doReplace(search, replace, v, ci));
    return out;
  }
  let result = s(subject);
  if (isCollection(search)) {
    const searches = values(search);
    const replaces = isCollection(replace) ? values(replace) : null;
    searches.forEach((needle, i) => {
      const rep = replaces ? (i < replaces.length ? s(replaces[i]) : '') : s(replace);
      result = replaceAll(result, s(needle), rep, ci);
    });
    return result;
  }
  return replaceAll(result, s(search), s(replace), ci);
}

/** Replace all occurrences. search/replace may be arrays; subject may be an array. */
const str_replace = (search, replace, subject) => doReplace(search, replace, subject, false);
const str_ireplace = (search, replace, subject) => doReplace(search, replace, subject, true);

/** strtr(str, from, to) or strtr(str, { from: to, ... }) — longest match first, no re-replacing. */
function strtr(str, from, to) {
  str = s(str);
  if (to !== undefined) {
    from = s(from); to = s(to);
    const n = Math.min(from.length, to.length);
    const map = new Map();
    for (let i = 0; i < n; i++) map.set(from[i], to[i]);
    let out = '';
    for (const ch of str) out += map.has(ch) ? map.get(ch) : ch;
    return out;
  }
  const pairs = Object.entries(plain(from) || {}).filter(([k]) => k !== '');
  if (!pairs.length) return str;
  pairs.sort((a, b) => b[0].length - a[0].length);
  let out = '';
  let i = 0;
  outer: while (i < str.length) {
    for (const [k, v] of pairs) {
      if (str.startsWith(k, i)) { out += s(v); i += k.length; continue outer; }
    }
    out += str[i++];
  }
  return out;
}

function wordwrap(str, width = 75, brk = '\n', cut_long_words = false) {
  str = s(str);
  if (str === '') return '';
  if (cut_long_words && !(width >= 1)) throw new RangeError('wrap(): width must be at least 1 when cut is true');
  return str.split(brk).map((para) => {
    const lines = [];
    let line = null;
    for (let word of para.split(' ')) {
      if (line === null) line = '';
      else if ((line + ' ' + word).length <= width) { line += ' '; }
      else { lines.push(line); line = ''; }
      if (line === '' && cut_long_words) {
        while (word.length > width) { lines.push(word.slice(0, width)); word = word.slice(width); }
      }
      line += word;
    }
    lines.push(line === null ? '' : line);
    return lines.join(brk);
  }).join(brk);
}

// ---------------------------------------------------------------- split & join

function explode(separator, string, limit = Number.MAX_SAFE_INTEGER) {
  separator = s(separator);
  string = s(string);
  if (separator === '') throw new RangeError('split(): separator cannot be empty');
  const parts = string.split(separator);
  if (limit > 0) {
    if (parts.length <= limit) return parts;
    return [...parts.slice(0, limit - 1), parts.slice(limit - 1).join(separator)];
  }
  if (limit < 0) return parts.slice(0, limit);
  return [parts.join(separator)]; // limit 0 behaves as 1
}

// ---------------------------------------------------------------- compare

const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

/** Natural order: "img12" comes after "img10". */
function strnatcmp(a, b, ci = false) {
  a = s(a); b = s(b);
  if (ci) { a = a.toLowerCase(); b = b.toLowerCase(); }
  const re = /(\d+|\D+)/g;
  const pa = a.match(re) || [], pb = b.match(re) || [];
  for (let i = 0; i < Math.min(pa.length, pb.length); i++) {
    const x = pa[i], y = pb[i];
    const nx = /^\d/.test(x), ny = /^\d/.test(y);
    let r;
    if (nx && ny) {
      r = cmp(Number(x), Number(y)) || cmp(x.length, y.length);
    } else {
      r = cmp(x, y);
    }
    if (r) return r;
  }
  return cmp(pa.length, pb.length);
}

function levenshtein(a, b, insertion_cost = 1, replacement_cost = 1, deletion_cost = 1) {
  a = s(a); b = s(b);
  if (a === b) return 0;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j * insertion_cost);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i * deletion_cost];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(
        prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : replacement_cost),
        prev[j] + deletion_cost,
        cur[j - 1] + insertion_cost,
      );
    }
    prev = cur;
  }
  return prev[b.length];
}

/**
 * Longest common piece of a[aFrom..aTo] and b[bFrom..bTo] (the first one, when several are equally long).
 * It is known to be at most `limit` long, so the search stops at the first piece of that length.
 */
function longestCommon(a, aFrom, aTo, b, bFrom, bTo, limit) {
  let max = 0, pa = 0, pb = 0;
  let prev = new Uint32Array(bTo - bFrom + 1); // prev[j + 1]: length of the match ending at the previous character of a and b[j]
  for (let i = aFrom; i < aTo && max < limit; i++) {
    const cur = new Uint32Array(prev.length);
    for (let j = bFrom; j < bTo; j++) {
      if (a[i] !== b[j]) continue;
      const k = prev[j - bFrom] + 1;
      cur[j - bFrom + 1] = k;
      if (k > max) { max = k; pa = i - k + 1; pb = j - k + 1; }
    }
    prev = cur;
  }
  return [max, pa, pb];
}

function simTextCount(a, b) {
  let total = 0;
  const todo = [[0, a.length, 0, b.length, Infinity]];
  while (todo.length) {
    const [a0, a1, b0, b1, limit] = todo.pop();
    if (a0 >= a1 || b0 >= b1) continue;
    const [max, pa, pb] = longestCommon(a, a0, a1, b, b0, b1, limit);
    if (!max) continue;
    total += max;
    todo.push([a0, pa, b0, pb, max], [pa + max, a1, pb + max, b1, max]); // no smaller part can hold a longer piece
  }
  return total;
}

/**
 * Number of matching characters (Oliver's algorithm). Pass `true` as the third argument for a percentage.
 */
function similar_text(a, b, percent = false) {
  a = s(a); b = s(b);
  const sim = simTextCount(a, b);
  if (!percent) return sim;
  const total = a.length + b.length;
  return total ? (sim * 2 * 100) / total : 0;
}

function soundex(str) {
  str = s(str).toUpperCase().replace(/[^A-Z]/g, '');
  if (!str) return '';
  const codes = { B: 1, F: 1, P: 1, V: 1, C: 2, G: 2, J: 2, K: 2, Q: 2, S: 2, X: 2, Z: 2, D: 3, T: 3, L: 4, M: 5, N: 5, R: 6 };
  let out = str[0];
  let last = codes[str[0]] || 0;
  for (let i = 1; i < str.length && out.length < 4; i++) {
    const ch = str[i];
    if (ch === 'H' || ch === 'W') continue; // letters around H and W count as neighbours
    const code = codes[ch] || 0;
    if (code && code !== last) out += code;
    last = code;
  }
  return out.padEnd(4, '0');
}

// ---------------------------------------------------------------- format

/** Whole part as a BigInt, so large numbers keep every digit. NaN and Infinity stay as they are. */
function toInteger(value) {
  if (typeof value === 'bigint') return value;
  const n = Math.trunc(toNumber(value));
  return Number.isFinite(n) ? BigInt(n) : n;
}
/** Text in the given base. Negative numbers are shown as 32-bit, or 64-bit when they don't fit. */
function unsignedText(value, base) {
  const n = toInteger(value);
  if (typeof n !== 'bigint') return '0';
  return (n >= 0n ? n : BigInt.asUintN(n >= -(2n ** 31n) ? 32 : 64, n)).toString(base);
}

/**
 * printf-style formatting: %s %d %u %f %F %e %E %g %G %x %X %o %b %c %%,
 * flags (- + space 0 'char), width, .precision and argnum$ positions.
 */
function sprintf(format, ...args) {
  format = s(format);
  let next = 0;
  const re = /%(?:(\d+)\$)?((?:[-+ 0]|'.)*)([1-9]\d*)?(?:\.(\d+))?([bcdeEfFgGosuxX%])/g;
  return format.replace(re, (m, argnum, flags, width, precision, type) => {
    if (type === '%') return '%';
    let value;
    if (argnum) {
      value = args[Number(argnum) - 1];
      if (Number(argnum) > args.length) throw new RangeError(`format(): value ${argnum} is missing`);
    } else {
      if (next >= args.length) throw new RangeError(`format(): the template needs more than the ${args.length} value(s) given (write %% for a percent sign)`);
      value = args[next++];
    }
    let left = false, plus = false, padChar = ' ';
    for (let i = 0; i < flags.length; i++) {
      const f = flags[i];
      if (f === '-') left = true;
      else if (f === '+') plus = true;
      else if (f === '0') padChar = '0';
      else if (f === ' ') padChar = ' ';
      else if (f === "'") { padChar = flags[++i]; }
    }
    const prec = precision === undefined ? undefined : Number(precision);
    let out;
    switch (type) {
      case 's': out = typeof value === 'boolean' ? String(value) : s(value); if (prec !== undefined) out = out.slice(0, prec); break;
      case 'd': {
        const n = toInteger(value);
        out = String(n);
        if (plus && n >= 0) out = '+' + out;
        break;
      }
      case 'u': { const n = toInteger(value); out = String(typeof n === 'bigint' ? BigInt.asUintN(64, n) : n); break; }
      case 'f': case 'F': {
        const n = toNumber(value);
        out = fixed(Math.abs(n), prec === undefined ? 6 : prec);
        if (n < 0 && Number(out) !== 0) out = '-' + out; else if (plus) out = '+' + out;
        break;
      }
      case 'e': case 'E': {
        const n = toNumber(value);
        out = n.toExponential(prec === undefined ? 6 : prec).replace(/e([+-])(\d)$/, 'e$1$2');
        if (plus && n >= 0) out = '+' + out;
        if (type === 'E') out = out.toUpperCase();
        break;
      }
      case 'g': case 'G': {
        const n = toNumber(value);
        out = formatG(n, prec === undefined ? 6 : prec || 1);
        if (plus && n >= 0) out = '+' + out;
        if (type === 'G') out = out.toUpperCase();
        break;
      }
      case 'x': out = unsignedText(value, 16); break;
      case 'X': out = unsignedText(value, 16).toUpperCase(); break;
      case 'o': out = unsignedText(value, 8); break;
      case 'b': out = unsignedText(value, 2); break;
      case 'c': {
        const code = Math.trunc(toNumber(value));
        if (!(code >= 0 && code <= 0x10ffff)) throw new RangeError(`format(): %c needs a character code, not ${s(value)}`);
        return String.fromCodePoint(code);
      }
      default: out = '';
    }
    const w = width === undefined ? 0 : Number(width);
    if (out.length < w) {
      if (left) out = out + (padChar === '0' ? ' ' : padChar).repeat(w - out.length);
      else if (padChar === '0' && /^[+-]/.test(out) && 'dfFeE'.includes(type)) out = out[0] + '0'.repeat(w - out.length) + out.slice(1);
      else out = padChar.repeat(w - out.length) + out;
    }
    return out;
  });
}

/** %g: plain notation, or 1.5e+6 style when the exponent is < -4 or >= precision. */
function formatG(n, p) {
  if (n === 0) return '0';
  const [mant, e] = Math.abs(n).toExponential(p - 1).split('e');
  const exp = Number(e);
  const sign = n < 0 ? '-' : '';
  if (exp < -4 || exp >= p) {
    let m = mant.includes('.') ? mant.replace(/0+$/, '').replace(/\.$/, '') : mant;
    if (!m.includes('.')) m += '.0';
    return sign + m + 'e' + (exp < 0 ? '-' : '+') + Math.abs(exp);
  }
  return sign + String(parseFloat(Math.abs(n).toPrecision(p)));
}

/** Moves the decimal point: shiftExp(1.005, 2) = 100.5. Avoids 1.005 * 100 = 100.49999 errors. */
function shiftExp(n, places) {
  const [mantissa, exp = '0'] = String(n).split('e');
  return Number(`${mantissa}e${Number(exp) + Number(places)}`);
}

/** Rounds half away from zero. */
function round(num, precision = 0) {
  num = toNumber(num);
  if (!Number.isFinite(num)) return num;
  const sgn = num < 0 ? -1 : 1;
  const abs = Math.abs(num);
  const shifted = shiftExp(abs, precision);
  if (!Number.isFinite(shifted)) return num; // more decimals than a number can hold
  // 15 digits hides float noise (2.4999999999999996 → 2.5); from 1e15 up it would drop real digits
  const r = Math.round(shifted < 1e15 ? Number(shifted.toPrecision(15)) : shifted);
  return sgn * shiftExp(r, -precision) || 0;
}

/** Like toFixed for numbers >= 0, but rounds 1.005 to 1.01 and never switches to 1e+21 notation. */
function fixed(num, decimals) {
  const r = round(num, decimals);
  if (r >= 1e21 && Number.isFinite(r)) return String(BigInt(r)) + (decimals ? '.' + '0'.repeat(decimals) : '');
  return r.toFixed(decimals);
}

/** The digits of a BigInt or of text holding a whole number, otherwise null. */
function wholeNumber(value) {
  const text = typeof value === 'bigint' ? String(value) : typeof value === 'string' ? dropCommas(value).trim() : '';
  return /^[+-]?\d+$/.test(text) ? text.replace(/^[+-]?0*(?=\d)/, '') : null;
}

/** "1234567" → "1,234,567" */
function group(digits, separator) {
  const parts = [];
  for (let end = digits.length; end > 0; end -= 3) parts.push(digits.slice(Math.max(0, end - 3), end));
  return parts.reverse().join(separator);
}

function number_format(num, decimals = 0, decimal_separator = '.', thousands_separator = ',') {
  decimals = Math.max(0, decimals | 0);
  const whole = wholeNumber(num);
  num = toNumber(num);
  if (!Number.isFinite(num) && whole === null) return String(num);
  // past 2^53 a JS number no longer holds every digit, so format those from the original
  const exact = whole !== null && !Number.isSafeInteger(num);
  const r = exact ? num : round(num, decimals);
  const [int, frac] = exact ? [whole, '0'.repeat(decimals)] : fixed(Math.abs(r), decimals).split('.');
  const grouped = group(int, thousands_separator);
  const neg = r < 0 ? '-' : '';
  return neg + grouped + (decimals ? decimal_separator + frac : '');
}

const nl2br = (str, use_xhtml = true) => s(str).replace(/(\r\n|\n\r|\n|\r)/g, (use_xhtml ? '<br />' : '<br>') + '$1');

// ---------------------------------------------------------------- html & escaping

const ENT_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };

function htmlspecialchars(str, double_encode = true) {
  str = s(str);
  const re = double_encode ? /[&<>"']/g : /&(?!(?:[a-zA-Z][a-zA-Z0-9]*|#\d+|#x[0-9a-fA-F]+);)|[<>"']/g;
  return str.replace(re, (c) => ENT_MAP[c]);
}

function htmlspecialchars_decode(str) {
  return s(str).replace(/&(?:(amp|lt|gt|quot|apos)|#(\d+)|#[xX]([\da-fA-F]+));/g, (m, name, dec, hex) => {
    if (name) return { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }[name];
    const code = dec ? parseInt(dec, 10) : parseInt(hex, 16);
    return code > 0 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff) ? String.fromCodePoint(code) : m;
  });
}

/** Removes <!-- --> and <? ?> blocks. Looks for each missing end only once, so many unclosed ones aren't slow. */
function dropComments(str) {
  const re = /<!--|<\?/g;
  const missing = new Set();
  let out = '', from = 0, m;
  while ((m = re.exec(str))) {
    const close = m[0] === '<?' ? '?>' : '-->';
    const end = missing.has(close) ? -1 : str.indexOf(close, re.lastIndex);
    if (end === -1) { missing.add(close); continue; }
    out += str.slice(from, m.index);
    from = re.lastIndex = end + close.length;
  }
  return out + str.slice(from);
}

/** Removes HTML tags and comments. allowed_tags: "<a><b>" or ["a", "b"]. Allowed tags keep their attributes, so this is not a sanitizer. */
function strip_tags(str, allowed_tags = null) {
  str = s(str);
  let allowed = [];
  if (Array.isArray(allowed_tags)) allowed = allowed_tags.map((t) => t.toLowerCase().replace(/[<>/]/g, ''));
  else if (allowed_tags) allowed = (s(allowed_tags).toLowerCase().match(/<[a-z][a-z0-9]*>/g) || []).map((t) => t.slice(1, -1));
  // removing a tag can join the text around it into a new one, so repeat until nothing changes
  for (let round = 0, prev; str !== prev; round++) {
    if (round === 50) return str.replace(/</g, ''); // only text built to be slow nests this deep
    prev = str;
    str = dropComments(str);
    const end = str.lastIndexOf('>') + 1; // nothing after the last > can be a whole tag
    str = str.slice(0, end).replace(/<\/?([a-z][a-z0-9]*)\b[^>]*>/gi, (tag, name) => (allowed.includes(name.toLowerCase()) ? tag : '')) + str.slice(end);
  }
  // a tag that is never closed would swallow (or run in) whatever comes after it
  const tail = str.lastIndexOf('>') + 1;
  const open = str.slice(tail).search(/<[a-z/!?]/i);
  return open === -1 ? str : str.slice(0, tail + open);
}

const addslashes = (str) => s(str).replace(/[\\'"\0]/g, (c) => (c === '\0' ? '\\0' : '\\' + c));
const stripslashes = (str) => s(str).replace(/\\(.?)/g, (m, c) => (c === '0' ? '\0' : c));

// ---------------------------------------------------------------- character checks

const ctype = (re) => (text) => typeof text === 'string' && text !== '' && re.test(text);
const ctype_digit = ctype(/^\d+$/);
const ctype_alpha = ctype(/^[A-Za-z]+$/);
const ctype_alnum = ctype(/^[A-Za-z0-9]+$/);
const ctype_upper = ctype(/^[A-Z]+$/);
const ctype_lower = ctype(/^[a-z]+$/);
const ctype_xdigit = ctype(/^[0-9A-Fa-f]+$/);

// ---------------------------------------------------------------- multibyte (counts emoji/accents as one character)

let segmenter;
/** Splits into characters as people see them, so "👨‍👩‍👧" and "e" + accent are one each. */
function chars(str) {
  str = s(str);
  if (/^[\0-\u02ff]*$/.test(str)) return str.split('');
  if (typeof Intl === 'undefined' || !Intl.Segmenter) return Array.from(str);
  segmenter = segmenter || new Intl.Segmenter();
  return Array.from(segmenter.segment(str), (x) => x.segment).flatMap((c) => (c === '\r\n' ? ['\r', '\n'] : c));
}
const mb_strlen = (str) => chars(str).length;
function mb_substr(str, start, length = null) {
  start = toArg(start); length = toArg(length);
  const c = chars(str);
  const len = c.length;
  if (start < 0) start = Math.max(0, len + start);
  if (start > len) return '';
  const end = length === null || length === undefined ? len : length < 0 ? len + length : start + length;
  return end <= start ? '' : c.slice(start, end).join('');
}
const mb_str_split = (str, length = 1) => {
  length = toArg(length);
  if (!(Number.isInteger(length) && length >= 1) && length !== Infinity) throw new RangeError('chunkString(): size must be a whole number of at least 1');
  const c = chars(str), out = [];
  for (let i = 0; i < c.length; i += length) out.push(c.slice(i, i + length).join(''));
  return out;
};
const mb_strrev = (str) => chars(str).reverse().join('');

// ---------------------------------------------------------------- random

function str_shuffle(str) {
  const a = chars(str);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.join('');
}

let lastUniqid = 0;
/** 13 hex characters based on the current time (23 with more_entropy). Always increases, so it never repeats within a process. */
function uniqid(prefix = '', more_entropy = false) {
  const now = Math.max(Date.now() * 1000 + Math.floor(Math.random() * 1000), lastUniqid + 1);
  lastUniqid = now;
  const sec = Math.floor(now / 1e6), usec = now % 1e6;
  let id = s(prefix) + sec.toString(16).padStart(8, '0') + usec.toString(16).padStart(5, '0');
  if (more_entropy) id += '.' + (Math.random() * 10).toFixed(8).replace('.', '').slice(0, 9);
  return id;
}

module.exports = {
  strtolower, ucfirst, lcfirst, ucwords, trim, ltrim, rtrim, str_pad, strstr, substr_count, substr,
  substr_replace, str_replace, str_ireplace, strtr, wordwrap, explode, strnatcmp, levenshtein,
  similar_text, soundex, sprintf, number_format, nl2br, round, htmlspecialchars,
  htmlspecialchars_decode, strip_tags, addslashes, stripslashes, ctype_digit, ctype_alpha, ctype_alnum,
  ctype_upper, ctype_lower, ctype_xdigit, mb_strlen, mb_substr, mb_str_split, mb_strrev, chars,
  str_shuffle, uniqid,
};
