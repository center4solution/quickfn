'use strict';

// Every function takes a collection: a JS array, or a plain object used as a map.
// A Set works like an array, and a Map (with string or number keys) like an object.
// Nothing here changes its input; results are new arrays or objects.

const I = require('./internal/array');
const { isA, isPlainObject, plain, entries, values: valuesOf, fromEntries, toNumber, toStr, compare, normKey, setKey } = require('./internal/core');
const { strnatcmp } = require('./internal/string');

const hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const same = (a, b) => a === b || (a !== a && b !== b); // eslint-disable-line no-self-compare
/**
 * Makes a function that turns a value into an identity key for unique/difference/intersection.
 * Primitives compare by value; arrays, objects, Maps, Sets, bytes, dates and regexes by content;
 * functions, symbols and objects with hidden contents only equal themselves.
 */
function idKeys() {
  const refs = new Map();
  const ref = (v) => { if (!refs.has(v)) refs.set(v, refs.size); return `ref:${refs.get(v)}`; };
  // Each distinct content gets a short number, and each object is read once, so shared objects stay cheap.
  const ids = new Map();
  const idOf = (text) => { if (!ids.has(text)) ids.set(text, `#${ids.size}`); return ids.get(text); };
  const nodes = new Map();
  const open = []; // objects still waiting for an id, because they may be part of a loop

  /** What an object is made of: a fixed part, and the values inside it. */
  const read = (v) => {
    if (Array.isArray(v)) return { head: 'list', kids: Array.from(v) };
    const tag = Object.prototype.toString.call(v);
    if (isA('ArrayBuffer', v)) return { head: `${tag}${new Uint8Array(v).join()}`, kids: [] };
    if (ArrayBuffer.isView(v)) return { head: `${tag}${new Uint8Array(v.buffer, v.byteOffset, v.byteLength).join()}`, kids: [] };
    if (typeof v.toJSON === 'function') return { head: tag, kids: [v.toJSON()] };
    if (isA('Map', v)) return { head: tag, kids: [...v] };
    if (isA('Set', v)) return { head: tag, kids: [...v], anyOrder: true };
    if (isA('RegExp', v)) return { head: `${tag}${String(v)}`, kids: [] };
    const names = Object.keys(v).sort();
    if (!isPlainObject(v) && (tag !== '[object Object]' || !names.length)) return { head: ref(v), kids: [] };
    return { head: `${isPlainObject(v) ? '' : ref(Object.getPrototypeOf(v))}{${JSON.stringify(names)}}`, kids: names.map((k) => v[k]) };
  };
  const describe = (node) => {
    const parts = node.kids.map((kid) => (typeof kid === 'string' ? kid : kid.id || kid.draft));
    return `${node.head}(${(node.anyOrder ? parts.sort() : parts).join()})`;
  };
  /**
   * Gives ids to objects that contain each other. They start out all alike, and every round tells apart the ones
   * whose contents differ, until a round finds nothing new. Equal loops go through the same rounds, so they get equal ids.
   */
  const closeLoop = (group) => {
    let rounds = 0;
    for (let kinds = 1, before = 0; kinds !== before; rounds++) {
      before = kinds;
      const drafts = group.map((node) => idOf(describe(node)));
      group.forEach((node, i) => { node.draft = drafts[i]; });
      kinds = new Set(drafts).size;
    }
    const all = idOf(`loop of ${[...new Set(group.map((node) => node.draft))].sort().join()}`);
    for (const node of group) node.id = idOf(`loop ${rounds} ${all} ${node.draft}`);
    // an object outside the loop with the same content is the same value
    for (const node of group) { const text = describe(node); if (!ids.has(text)) ids.set(text, node.id); }
  };
  const visit = (v) => {
    if (nodes.has(v)) return nodes.get(v);
    const at = open.length;
    const node = { ...read(v), first: at, id: '', draft: '?' };
    nodes.set(v, node);
    open.push(node);
    let looped = false;
    node.kids = node.kids.map((kid) => {
      const k = key(kid);
      if (typeof k !== 'string' && !k.id) { looped = true; node.first = Math.min(node.first, k.first); }
      return k;
    });
    if (node.first === at) { // nothing in here points further back
      const group = open.splice(at);
      if (looped) closeLoop(group); else node.id = idOf(describe(node));
      for (const done of group) done.kids = []; // free the memory
    }
    return node;
  };
  const key = (v) => {
    if (typeof v === 'string') return JSON.stringify(v);
    if (typeof v === 'function' || typeof v === 'symbol') return ref(v);
    if (v === null || typeof v !== 'object') return `${typeof v}:${String(v)}`;
    return visit(v);
  };
  return (v) => { const k = key(v); return typeof k === 'string' ? k : k.id; }; // called by map(), so ignore its other arguments
}
const getter = (by) => (typeof by === 'function' ? by : (item) => (item == null ? undefined : item[by]));

// ---------------------------------------------------------------- size & lookup

/** Number of items. size(obj) counts keys; { deep: true } also counts nested items. */
const size = (collection, options = {}) => I.count(collection, options.deep ? 1 : 0);

/** Does the collection contain value? Strict (===) unless { loose: true } ("1" equals 1). In a string it looks for text; null and undefined are never found. */
const contains = (collection, value, options = {}) => {
  if (typeof collection === 'string') return value !== null && value !== undefined && collection.includes(toStr(value));
  return options.loose ? I.in_array(value, collection) : valuesOf(collection).includes(value); // includes() finds NaN too
};

/** Key (or index) of the first matching value, or undefined. */
function keyOf(collection, value, options = {}) {
  const r = I.array_search(value, collection, !options.loose);
  return r === false ? undefined : r;
}

const hasKey = (collection, key) => I.array_key_exists(key, collection);
const firstKey = (collection) => I.array_key_first(collection) ?? undefined;
const lastKey = (collection) => I.array_key_last(collection) ?? undefined;
/** First value, or undefined. */
const first = (collection) => { const v = valuesOf(collection); return v[0]; };
/** Last value, or undefined. */
const last = (collection) => { const v = valuesOf(collection); return v[v.length - 1]; };
/** true for arrays, and for objects whose keys are exactly 0, 1, 2... */
const isList = (collection) => I.array_is_list(collection);

/** First value where fn(value, key) is truthy, or undefined. */
const find = (collection, fn) => { for (const [k, v] of entries(collection)) if (fn(v, k)) return v; return undefined; };
/** First key where fn(value, key) is truthy, or undefined. */
const findKey = (collection, fn) => { for (const [k, v] of entries(collection)) if (fn(v, k)) return k; return undefined; };
const some = (collection, fn) => I.array_any(collection, fn);
const every = (collection, fn) => I.array_all(collection, fn);

/**
 * get(obj, "user.address.city", fallback) — safe deep access, also with arrays ("items.0.name"), Maps and Sets.
 * Reads data only: inherited methods such as "constructor" give the fallback.
 */
function get(obj, path, fallback = undefined) {
  const parts = Array.isArray(path) ? path : String(path).split('.');
  let cur = obj;
  for (const p of parts) {
    if (cur == null) return fallback;
    if (isA('Map', cur)) { cur = cur.has(p) ? cur.get(p) : cur.get(normKey(p)); continue; } // the path part "1" also finds the key 1
    if (isA('Set', cur)) cur = [...cur];
    const own = hasOwn(cur, p);
    if (!own && String(p) === '__proto__') return fallback;
    cur = cur[p];
    if (!own && typeof cur === 'function') return fallback;
  }
  return cur === undefined ? fallback : cur;
}

// ---------------------------------------------------------------- keys & values

/** Keys (numbers for array indexes and integer-like keys). keys(obj, value) = only keys holding value. */
function keys(collection, ...value) {
  if (!value.length) return I.array_keys(collection);
  return entries(collection).filter(([, v]) => same(v, value[0])).map(([k]) => k);
}
const values = (collection) => [...valuesOf(collection)];
/** Swaps keys and values: invert({ a: 1, b: 2 }) → { 1: "a", 2: "b" } */
const invert = (collection) => I.array_flip(collection);
/** zipObject(["a", "b"], [1, 2]) → { a: 1, b: 2 } */
const zipObject = (keyList, valueList) => I.array_combine(keyList, valueList);
/** fromKeys(["a", "b"], 0) → { a: 0, b: 0 } */
const fromKeys = (keyList, value) => I.array_fill_keys(keyList, value);
/** fill(3, "x") → ["x", "x", "x"]. A function is called with each index. */
const fill = (count, value) => Array.from({ length: count }, (_, i) => (typeof value === 'function' ? value(i) : value));
/** How often each value appears: countBy(["a", "b", "a"]) → { a: 2, b: 1 }. Optional fn or property name to group by. */
function countBy(collection, by) {
  const g = by === undefined ? (v) => v : getter(by);
  const counts = new Map(); // a Map, so keys like "constructor" are safe
  for (const [k, v] of entries(collection)) { const key = String(g(v, k)); counts.set(key, (counts.get(key) || 0) + 1); }
  return Object.fromEntries(counts);
}

/**
 * pluck(users, "email") → ["a@x.com", ...]
 * pluck(users, "email", "id") → { 1: "a@x.com", ... }
 * pluck(users, null, "id") → users keyed by id.
 */
const pluck = (rows, column, indexBy = null) => I.array_column(rows, column, indexBy);

/** keyBy(users, "id") → { 1: user1, 2: user2 } (fn or property name). */
function keyBy(collection, by) {
  const g = getter(by);
  const out = {};
  for (const [k, v] of entries(collection)) setKey(out, String(g(v, k)), v);
  return out;
}
/** groupBy(users, "role") → { admin: [...], user: [...] } (fn or property name). */
function groupBy(collection, by) {
  const g = getter(by);
  const groups = new Map(); // a Map, so keys like "constructor" are safe
  for (const [k, v] of entries(collection)) {
    const key = String(g(v, k));
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(v);
  }
  return Object.fromEntries(groups);
}

const keysIn = (keyList) => (typeof keyList === 'string' ? [keyList] : [...keyList]);
/** pick(obj, ["a", "c"]) → only those keys. */
function pick(obj, keyList) {
  obj = plain(obj);
  const out = {};
  for (const k of keysIn(keyList)) if (obj != null && hasOwn(obj, k)) setKey(out, String(k), obj[k]);
  return out;
}
/** omit(obj, ["password"]) → every key except those. */
function omit(obj, keyList) {
  const drop = new Set(keysIn(keyList).map(String));
  return Object.fromEntries(Object.entries(plain(obj) || {}).filter(([k]) => !drop.has(k)));
}

// ---------------------------------------------------------------- transform

/** Like Array#map, but objects keep their keys. fn(value, key). */
function map(collection, fn) {
  return fromEntries(collection, entries(collection).map(([k, v]) => [k, fn(v, k)]));
}
/** mapKeys({ a: 1 }, (v, k) => k.toUpperCase()) → { A: 1 } */
const mapKeys = (obj, fn) => Object.fromEntries(entries(obj).map(([k, v]) => [fn(v, k), v]));

/** Like Array#filter, but objects keep their keys. fn(value, key). */
const filter = (collection, fn) => fromEntries(collection, entries(collection).filter(([k, v]) => fn(v, k)));
/** Opposite of filter. */
const reject = (collection, fn) => fromEntries(collection, entries(collection).filter(([k, v]) => !fn(v, k)));
/** Removes null, undefined, false, 0, NaN and "" (objects keep their other keys). */
const compact = (collection) => fromEntries(collection, entries(collection).filter(([, v]) => Boolean(v)));

/** reduce(collection, (total, value, key) => ..., initial) */
const reduce = (collection, fn, initial) => entries(collection).reduce((acc, [k, v]) => fn(acc, v, k), initial);
/** Runs fn(value, key) for each item. Return false to stop early. */
function each(collection, fn) {
  for (const [k, v] of entries(collection)) if (fn(v, k) === false) break;
  return collection;
}
/** Runs fn(value, key) for every non-collection value, at any depth. */
const eachDeep = (collection, fn) => { I.array_walk_recursive(collection, fn); return collection; };

/** zip([1, 2], ["a", "b"]) → [[1, "a"], [2, "b"]]. Missing values are undefined. */
function zip(...lists) {
  const vals = lists.map(valuesOf);
  const len = Math.max(0, ...vals.map((l) => l.length));
  return Array.from({ length: len }, (_, i) => vals.map((l) => l[i]));
}
/** flatten([1, [2, [3]]]) → [1, 2, [3]]; flatten(list, Infinity) for all levels. */
const flatten = (list, depth = 1) => valuesOf(list).flat(depth);

// ---------------------------------------------------------------- combine

/** Arrays are joined end to end; objects are combined with later keys winning. */
function merge(...collections) {
  collections = collections.map(plain);
  if (collections.every(Array.isArray)) return [].concat(...collections);
  const out = {};
  for (const c of collections) {
    const { __proto__: ignored, ...safe } = c ?? {}; // a "__proto__" key from parsed JSON would replace the result's prototype
    Object.assign(out, safe);
  }
  return out;
}

/**
 * Deep merge of objects: nested plain objects merge, everything else (arrays and class instances too) is replaced by the later value.
 * A link from an object back to one it is inside of is kept as it is, not copied.
 */
const mergeDeep = (...objects) => mergeAll(objects, new Set());
/** open: the objects being merged right now, to stop at loops. */
function mergeAll(objects, open) {
  const out = {};
  for (const obj of objects.map(plain)) {
    if (obj === null || typeof obj !== 'object' || Array.isArray(obj)) continue; // class instances count: their settings must not get lost
    const inside = open.has(obj); // reached again through a loop: whoever opened it closes it
    open.add(obj);
    for (const [k, v] of Object.entries(obj)) {
      if (k === '__proto__') continue;
      if (!isPlainObject(v) || open.has(v)) out[k] = v;
      else out[k] = mergeAll(isPlainObject(out[k]) ? [out[k], v] : [v], open);
    }
    if (!inside) open.delete(obj);
  }
  return out;
}

/** padList([1, 2], 4, 0) → [1, 2, 0, 0]. A negative size pads at the front. */
const padList = (list, length, value) => I.array_pad(list, length, value);

// ---------------------------------------------------------------- set operations

/** unique([1, 2, 2, "2"]) → [1, 2, "2"]. Objects are compared by content. Optional fn or property name. */
function unique(collection, by) {
  const g = by === undefined ? (v) => v : getter(by);
  const idKey = idKeys();
  const seen = new Set();
  return fromEntries(collection, entries(collection).filter(([k, v]) => {
    const key = idKey(g(v, k));
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }));
}
/** Values of the first collection that are in none of the others. */
function difference(collection, ...others) {
  const idKey = idKeys();
  const ex = new Set(others.flatMap((o) => valuesOf(o).map(idKey)));
  return fromEntries(collection, entries(collection).filter(([, v]) => !ex.has(idKey(v))));
}
/** Values of the first collection that are in all of the others. */
function intersection(collection, ...others) {
  const idKey = idKeys();
  const sets = others.map((o) => new Set(valuesOf(o).map(idKey)));
  return fromEntries(collection, entries(collection).filter(([, v]) => sets.every((st) => st.has(idKey(v)))));
}
/** All distinct values from every collection. */
const union = (...collections) => unique([].concat(...collections.map(valuesOf)));

// ---------------------------------------------------------------- split

/** chunk([1, 2, 3, 4, 5], 2) → [[1, 2], [3, 4], [5]]. Objects give chunks of objects. */
const chunk = (collection, size) => I.array_chunk(collection, size, !Array.isArray(plain(collection)));
/** partition([1, 2, 3, 4], n => n % 2) → [[1, 3], [2, 4]] */
function partition(collection, fn) {
  const yes = [], no = [];
  for (const [k, v] of entries(collection)) (fn(v, k) ? yes : no).push(v);
  return [yes, no];
}
/** take(list, 2) → first two values; a negative count takes from the end. */
const take = (collection, count) => { const v = valuesOf(collection); return count < 0 ? v.slice(count) : v.slice(0, count); };

// ---------------------------------------------------------------- sort (always returns a new array or object)

function comparator(options) {
  let base;
  if (options.natural) base = (a, b) => strnatcmp(a, b, !!options.ignoreCase);
  else if (options.numeric) {
    base = (a, b) => {
      const x = toNumber(a), y = toNumber(b);
      return x < y ? -1 : x > y ? 1 : Number(Number.isNaN(x)) - Number(Number.isNaN(y)); // NaN goes last
    };
  } else if (options.ignoreCase) {
    base = (a, b) => { const x = String(a).toLowerCase(), y = String(b).toLowerCase(); return x < y ? -1 : x > y ? 1 : 0; };
  } else base = compare;
  return options.desc ? (a, b) => base(b, a) : base;
}

/**
 * sort(list, { desc, natural, ignoreCase, numeric }) — returns a sorted copy.
 * Numbers and numeric strings sort as numbers, dates by time, everything else as text.
 * In a mixed list the order is null/undefined, booleans, numbers and dates, then text.
 */
const sort = (collection, options = {}) => [...valuesOf(collection)].sort(comparator(options));

/** sortBy(users, "age") or sortBy(users, u => u.name, { desc: true }) */
function sortBy(collection, by, options = {}) {
  const g = getter(by);
  const cmp = comparator(options);
  return [...valuesOf(collection)].sort((a, b) => cmp(g(a), g(b)));
}

/** Object sorted by its values (keys kept). Integer-like keys always come first in JS objects. */
function sortValues(obj, options = {}) {
  const cmp = comparator(options);
  return Object.fromEntries(entries(obj).sort((a, b) => cmp(a[1], b[1])));
}
/** Object sorted by its keys. */
function sortKeys(obj, options = {}) {
  const cmp = comparator(options);
  return Object.fromEntries(entries(obj).sort((a, b) => cmp(a[0], b[0])));
}

// ---------------------------------------------------------------- math

/** sum("123") would add up the digits, and sum(1, 2) would ignore both numbers. */
function needsList(fn, collection) {
  if (collection === null || typeof collection !== 'object') throw new TypeError(`${fn}(): expects a list, plain object, Map or Set, such as ${fn}([1, 2])`);
}
/** sum([1, 2, 3]) → 6. Numeric strings count; optional fn or property name. */
function sum(collection, by) {
  needsList('sum', collection);
  return by === undefined ? I.array_sum(collection) : valuesOf(collection).reduce((t, v, i) => t + toNumber(getter(by)(v, i)), 0);
}
const product = (collection) => { needsList('product', collection); return I.array_product(collection); };
/** average([1, 2, 3, 4]) → 2.5 (NaN for an empty collection). */
const average = (collection, by) => { needsList('average', collection); const n = valuesOf(collection).length; return n ? sum(collection, by) / n : NaN; };
/** max([1, 5, 3]) or max(1, 5, 3). Numeric strings compare as numbers. */
const max = (...args) => I.max(...args);
const min = (...args) => I.min(...args);

/** range(1, 5) → [1..5]; range(0, 10, 5) → [0, 5, 10]; range("a", "e"); range(5, 1). */
const range = (start, end, step = 1) => I.range(start, end, step);

/** One random value, or an array of `count` random values (no repeats). */
function sample(collection, count) {
  const v = valuesOf(collection);
  if (count === undefined) return v.length ? v[Math.floor(Math.random() * v.length)] : undefined;
  const a = [...v];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, Math.max(0, count));
}

module.exports = {
  size, contains, keyOf, hasKey, firstKey, lastKey, first, last, isList, find, findKey, some, every, get,
  keys, values, invert, zipObject, fromKeys, fill, countBy, pluck, keyBy, groupBy, pick, omit,
  map, mapKeys, filter, reject, compact, reduce, each, eachDeep, zip, flatten,
  merge, mergeDeep, padList,
  unique, difference, intersection, union,
  chunk, partition, take,
  sort, sortBy, sortValues, sortKeys,
  sum, product, average, max, min, range, sample,
};
