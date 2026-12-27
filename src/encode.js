'use strict';

const E = require('./internal/encode');
const { toStr } = require('./internal/core');

// ---------------------------------------------------------------- JSON

/** Safe JSON.parse: returns fallback (null) instead of throwing. */
function parseJson(text, fallback = null) {
  try { return JSON.parse(String(text)); } catch { return fallback; }
}
/** JSON.stringify that never throws: returns undefined for circular data. { pretty: true } indents with 2 spaces. */
function toJson(value, options = {}) {
  try { return JSON.stringify(value, null, options.pretty ? 2 : undefined); } catch { return undefined; }
}
const isJson = (text) => E.json_validate(text);

// ---------------------------------------------------------------- URLs & query strings

/** toQueryString({ a: 1, tags: ["x", "y"], user: { name: "Bo" } }) → "a=1&tags%5B0%5D=x&tags%5B1%5D=y&user%5Bname%5D=Bo". null, undefined and links back to an outer object are skipped. */
const toQueryString = (data) => E.http_build_query(data, '', '&', E.QUERY_RFC3986);
/** parseQuery("a=1&tags[]=x&tags[]=y&user[name]=Bo") → { a: "1", tags: ["x", "y"], user: { name: "Bo" } } */
const parseQuery = (query) => E.parse_str(query);
/**
 * parseUrl("https://user:pw@example.com:8080/p?q=1#top")
 * → { scheme: "https", user: "user", pass: "pw", host: "example.com", port: 8080, path: "/p", query: "q=1", fragment: "top" }
 * Finds the same host as browsers in disguised links such as "https:/\\evil.com", but keeps the host as written.
 * To decide whether a link is safe, use new URL(link, yourSite) and compare its origin.
 * Unlike new URL(), works with relative URLs ("/path?x=1") and never throws (returns null if it can't parse).
 */
const parseUrl = (url) => { const r = E.parse_url(url); return r === false ? null : r; };

// ---------------------------------------------------------------- base64, hex, hashes

/** Unicode-safe base64 (btoa fails on "é"). { urlSafe: true } uses - and _ and drops the = padding. */
function base64Encode(text, options = {}) {
  const b = E.base64_encode(text);
  return options.urlSafe ? b.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : b;
}
/** Decodes normal and URL-safe base64. */
const base64Decode = (text) => E.base64_decode(toStr(text).replace(/-/g, '+').replace(/_/g, '/'));
/** Hex of the UTF-8 bytes: toHex("abc") → "616263" */
const toHex = (text) => E.bin2hex(text);
/** fromHex("616263") → "abc", or null for invalid hex. */
const fromHex = (hex) => { const r = E.hex2bin(hex); return r === false ? null : r; };
/** CRC32 checksum as an unsigned number. */
const crc32 = (text) => E.crc32(text);
/** md5 hex digest. Node.js only. */
const md5 = (text) => E.md5(text);
/** sha1 hex digest. Node.js only. */
const sha1 = (text) => E.sha1(text);
/** hash("sha256", text) → hex digest. Any algorithm Node supports. Node.js only. */
const hash = (algorithm, text) => E.hash(algorithm, text);

module.exports = {
  parseJson, toJson, isJson,
  toQueryString, parseQuery, parseUrl,
  base64Encode, base64Decode, toHex, fromHex, crc32, md5, sha1, hash,
};
