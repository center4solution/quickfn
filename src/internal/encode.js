'use strict';

const { isA, toStr, isCollection, isRecord, plain, entries } = require('./core');

const QUERY_RFC1738 = 1;
const QUERY_RFC3986 = 2;

// ---------------------------------------------------------------- JSON

const json_validate = (json) => { if (json !== null && typeof json === 'object') return false; try { JSON.parse(toStr(json)); return true; } catch { return false; } };

// ---------------------------------------------------------------- URL

const hex = (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0');

/** Spaces become +, like a form submission. */
const urlencode = (str) => encodeURIComponent(toStr(str)).replace(/[!'()*~]/g, hex).replace(/%20/g, '+');
const urldecode = (str) => safeDecode(toStr(str).replace(/\+/g, '%20'));
/** RFC 3986: spaces become %20. */
const rawurlencode = (str) => encodeURIComponent(toStr(str)).replace(/[!'()*]/g, hex);

function safeDecode(str) {
  try { return decodeURIComponent(str); } catch {
    // decode every valid character on its own; bytes that aren't UTF-8 are read as Latin-1
    return str.replace(/%[cd][\da-f]%[89ab][\da-f]|%e[\da-f](?:%[89ab][\da-f]){2}|%f[0-7](?:%[89ab][\da-f]){3}|%[\da-f]{2}/gi, (m) => {
      try { return decodeURIComponent(m); } catch { return m.replace(/%(..)/g, (x, h) => String.fromCharCode(parseInt(h, 16))); }
    });
  }
}

/** http_build_query({ a: 1, b: [1, 2], c: { d: 'x' } }) → "a=1&b%5B0%5D=1&b%5B1%5D=2&c%5Bd%5D=x". */
function http_build_query(data, numeric_prefix = '', arg_separator = '&', encoding_type = QUERY_RFC1738) {
  const enc = encoding_type === QUERY_RFC3986 ? rawurlencode : urlencode;
  const parts = [];
  const open = new Set([data]); // collections being written: a link back to one of them is skipped
  const walk = (item, prefix) => {
    if (item === null || item === undefined || open.has(item)) return;
    const value = plain(item);
    if (isA('Date', value) && Number.isNaN(value.getTime())) return; // an invalid date is a missing value
    if (isCollection(value) || (typeof value === 'object' && isRecord(value))) {
      open.add(item);
      for (const [k, v] of entries(value)) walk(v, `${prefix}[${k}]`);
      open.delete(item);
      return;
    }
    const v = value === false ? '0' : isA('Date', value) ? value.toISOString() : toStr(value);
    parts.push(`${enc(prefix)}=${enc(v)}`);
  };
  for (const [k, v] of entries(data)) {
    const key = typeof k === 'number' || /^\d+$/.test(k) ? numeric_prefix + k : k;
    walk(v, String(key));
  }
  return parts.join(arg_separator);
}

/** Parses a query string into an object, with a[]=1&b[x]=2 nesting. */
function parse_str(query) {
  const out = {};
  const nextIndex = new Map(); // object → index for its next "[]" item
  for (const pair of toStr(query).replace(/^\?/, '').split('&')) {
    if (!pair) continue;
    const eq = pair.indexOf('=');
    const rawKey = urldecode(eq === -1 ? pair : pair.slice(0, eq));
    const value = eq === -1 ? '' : urldecode(pair.slice(eq + 1));
    const m = /^([^[]+)((?:\[[^\]]*\])*)/.exec(rawKey);
    if (!m) continue;
    const path = [m[1], ...[...m[2].matchAll(/\[([^\]]*)\]/g)].map((x) => x[1])];
    if (path.includes('__proto__')) continue; // would write to Object.prototype
    let node = out;
    for (let i = 0; i < path.length; i++) {
      let key = path[i];
      const last = i === path.length - 1;
      if (key === '') key = nextIndex.get(node) || 0;
      if (/^\d+$/.test(key)) nextIndex.set(node, Math.max(nextIndex.get(node) || 0, Number(key) + 1));
      if (last) node[key] = value;
      else {
        if (!Object.prototype.hasOwnProperty.call(node, key) || typeof node[key] !== 'object') node[key] = {};
        node = node[key];
      }
    }
  }
  return toLists(out);
}

/** Objects whose keys are 0..n-1 become arrays, at any depth. Uses a loop, so deep nesting can't overflow the stack. */
function toLists(root) {
  const holder = { root };
  const found = [[holder, 'root']];
  for (let i = 0; i < found.length; i++) {
    const [parent, key] = found[i];
    const obj = parent[key];
    for (const k of Object.keys(obj)) if (typeof obj[k] === 'object') found.push([obj, k]);
  }
  // children come after their parents, so go backwards: inner lists first
  for (let i = found.length - 1; i >= 0; i--) {
    const [parent, key] = found[i];
    const obj = parent[key];
    const keys = Object.keys(obj);
    if (keys.length && keys.every((k, n) => k === String(n))) parent[key] = keys.map((k) => obj[k]);
  }
  return holder.root;
}

const URL_PARTS = ['scheme', 'host', 'port', 'user', 'pass', 'path', 'query', 'fragment'];

/**
 * Rewrites a URL the way browsers read it, so that a disguised host is still found: spaces and control characters around it
 * and tabs and line breaks inside it are ignored, \ counts as /, and extra slashes before the host are skipped.
 */
function cleanUrl(url) {
  url = url.replace(/[\t\n\r]/g, '');
  let from = 0, to = url.length;
  while (from < to && url.charCodeAt(from) <= 32) from++;
  while (to > from && url.charCodeAt(to - 1) <= 32) to--;
  url = url.slice(from, to);
  const scheme = (/^([a-z][a-z\d+.-]*):/i.exec(url) || ['', ''])[1].toLowerCase();
  const web = ['http', 'https', 'ws', 'wss', 'ftp'].includes(scheme);
  if (scheme && !web && scheme !== 'file') return url;
  url = url.replace(/^[^?#]+/, (start) => start.replace(/\\/g, '/'));
  if (web) return url.replace(/^([^:]+:)\/*/, '$1//');
  return scheme ? url : url.replace(/^\/{2,}/, '//');
}

/** parse_url('https://user:pw@host:8080/p?q=1#f') → { scheme, host, port, user, pass, path, query, fragment }. */
function parse_url(url, component = -1) {
  // user:pass ends at the LAST @ before any / ? # or \, as in browsers, so the host can't be spoofed
  const re = /^(?:([a-zA-Z][a-zA-Z\d+.-]*):)?(?:\/\/(?:([^:/?#\\]*)(?::([^/?#\\]*))?@)?(\[[^\]]+\]|[^:/?#\\]*)(?::(\d*))?)?([^?#]*)(?:\?([^#]*))?(?:#([\s\S]*))?$/;
  const m = re.exec(cleanUrl(toStr(url)));
  if (!m) return false;
  const res = {};
  const [, scheme, user, pass, host, port, path, query, fragment] = m;
  if (host && path && path[0] !== '/') return false; // a port that isn't a number, such as host:80abc
  if (scheme !== undefined) res.scheme = scheme;
  if (host !== undefined && host !== '') res.host = host;
  if (port !== undefined && port !== '') res.port = Number(port);
  if (user !== undefined) res.user = user;
  if (pass !== undefined) res.pass = pass;
  if (path) res.path = path;
  if (query !== undefined) res.query = query;
  if (fragment !== undefined) res.fragment = fragment;
  if (component === -1) return res;
  const v = res[URL_PARTS[component]];
  return v === undefined ? null : v;
}

// ---------------------------------------------------------------- base64 & hashes

const hasBuffer = typeof Buffer !== 'undefined';

/** Bytes of a Uint8Array/Buffer/ArrayBuffer, or the UTF-8 bytes of a text. Objects throw: they have no single text form. */
function toBytes(fn, data) {
  if (ArrayBuffer.isView(data)) return new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
  if (isA('ArrayBuffer', data)) return new Uint8Array(data);
  if (data !== null && (typeof data === 'object' || typeof data === 'function')) throw new TypeError(`${fn}(): expects text or bytes; turn objects into text first, for example with toJson()`);
  return new TextEncoder().encode(toStr(data));
}

function base64_encode(str) {
  const bytes = toBytes('base64Encode', str);
  if (hasBuffer) return Buffer.from(bytes).toString('base64');
  let bin = '';
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin);
}

/** Returns false for invalid input when strict is true. */
function base64_decode(str, strict = false) {
  str = toStr(str);
  if (strict && !/^[A-Za-z0-9+/]*={0,2}$/.test(str.replace(/\s/g, ''))) return false;
  let clean = str.replace(/[^A-Za-z0-9+/]/g, '');
  if (clean.length % 4 === 1) clean = clean.slice(0, -1); // one leftover character holds no whole byte
  if (hasBuffer) return Buffer.from(clean, 'base64').toString('utf8');
  const bin = atob(clean + '==='.slice((clean.length + 3) % 4));
  return new TextDecoder('utf-8', { ignoreBOM: true }).decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

let CRC_TABLE = null;
/** CRC32 checksum of the UTF-8 bytes, as an unsigned integer. */
function crc32(str) {
  if (!CRC_TABLE) {
    CRC_TABLE = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      CRC_TABLE[n] = c >>> 0;
    }
  }
  const bytes = toBytes('crc32', str);
  let crc = 0xffffffff;
  for (const b of bytes) crc = CRC_TABLE[(crc ^ b) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

const nodeHash = (algo, data) => {
  let crypto;
  try { crypto = require('crypto'); } catch { /* reported below */ }
  if (!crypto || typeof crypto.createHash !== 'function') throw new Error(`${algo}() needs Node.js (the crypto module is not available here)`);
  return crypto.createHash(algo).update(toBytes('hash', data)).digest('hex');
};
/** Node.js only. */
const md5 = (str) => nodeHash('md5', str);
/** Node.js only. */
const sha1 = (str) => nodeHash('sha1', str);
/** hash('sha256', 'text'). Node.js only. */
const hash = (algo, str) => nodeHash(algo, str);

/** Hex string of the UTF-8 bytes. */
const bin2hex = (str) => Array.from(toBytes('toHex', str), (b) => b.toString(16).padStart(2, '0')).join('');
function hex2bin(str) {
  str = toStr(str);
  if (str.length % 2 || /[^0-9a-fA-F]/.test(str)) return false;
  const bytes = new Uint8Array(str.length / 2);
  for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(str.substr(i * 2, 2), 16);
  return new TextDecoder('utf-8', { ignoreBOM: true }).decode(bytes);
}

module.exports = {
  QUERY_RFC3986, json_validate, http_build_query, parse_str, parse_url, base64_encode, base64_decode,
  crc32, md5, sha1, hash, bin2hex, hex2bin,
};
