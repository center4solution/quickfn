// Type definitions for quickfn

/** A collection is an array, a plain object used as a map, a Set (works like an array) or a Map (works like an object). */
export type Key = string | number;
export type Dict<T = unknown> = { [key: string]: T };
export type Collection<T = unknown> = readonly T[] | Dict<T> | ReadonlySet<T> | ReadonlyMap<Key, T>;
type AnyCollection = object; // not Collection, so that objects typed with an interface are accepted too
type IsAny<C> = 0 extends 1 & C ? true : false;
type ValueOf<C> = IsAny<C> extends true ? any
  : C extends readonly (infer T)[] ? T
  : C extends ReadonlyMap<any, infer T> ? T
  : C extends ReadonlySet<infer T> ? T
  : C extends object ? C[keyof C] : unknown;
/** Arrays and Sets give arrays, objects and Maps give objects. */
type Same<C, T> = C extends readonly unknown[] ? T[] : C extends ReadonlyMap<any, any> ? Dict<T> : C extends ReadonlySet<unknown> ? T[] : Dict<T>;
type By<T> = Key | ((value: T, key: Key) => unknown);
type Text = string | number | bigint | boolean | null | undefined;
type Bytes = ArrayBuffer | ArrayBufferView;
type DateInput = Date | number | string;

export interface SortOptions {
  /** Largest first. */
  desc?: boolean;
  /** "img2" before "img10". */
  natural?: boolean;
  ignoreCase?: boolean;
  /** Compare as numbers. */
  numeric?: boolean;
}

// ============================================================ strings

export function capitalize(str: Text): string;
export function uncapitalize(str: Text): string;
export function titleCase(str: Text, separators?: string): string;
export function camelCase(str: Text): string;
export function pascalCase(str: Text): string;
export function snakeCase(str: Text): string;
export function kebabCase(str: Text): string;
export function slugify(str: Text, separator?: string): string;

export function trim(str: Text, characters?: string): string;
export function trimStart(str: Text, characters?: string): string;
export function trimEnd(str: Text, characters?: string): string;
export function pad(str: Text, length: number, padWith?: string, side?: 'left' | 'right' | 'both'): string;
export function truncate(str: Text, length: number, ending?: string): string;
export function limitWords(str: Text, count: number, ending?: string): string;

export function countOf(str: Text, needle: Text): number;
export function after(str: Text, needle: Text): string;
export function before(str: Text, needle: Text): string;
export function afterLast(str: Text, needle: Text): string;
export function beforeLast(str: Text, needle: Text): string;
export function between(str: Text, start: Text, end: Text): string;
export function containsIgnoreCase(str: Text, needle: Text): boolean;

export function replace(text: Text, search: Text | readonly Text[], replacement: Text | readonly Text[], options?: { ignoreCase?: boolean }): string;
export function replace(text: readonly Text[], search: Text | readonly Text[], replacement: Text | readonly Text[], options?: { ignoreCase?: boolean }): string[];
export function replaceMap(str: Text, map: Dict<Text> | ReadonlyMap<string, Text>): string;
export function splice(str: Text, start: number, deleteCount?: number | null, insert?: Text): string;
export function reverse(value: Text): string;
export function reverse<T>(value: readonly T[]): T[];
export function split(str: Text, separator: string, limit?: number): string[];
export function chunkString(str: Text, size?: number): string[];
export function wrap(str: Text, width?: number, options?: { break?: string; cut?: boolean }): string;

export function naturalCompare(a: Text, b: Text, options?: { ignoreCase?: boolean }): -1 | 0 | 1;
export function distance(a: Text, b: Text): number;
export function similarity(a: Text, b: Text): number;
export function soundex(str: Text): string;

export function format(template: string, ...args: unknown[]): string;
export function formatNumber(num: number | bigint | string, decimals?: number, decimalPoint?: string, thousands?: string): string;
export function formatBytes(bytes: number, decimals?: number): string;
export function words(str: Text): string[];
export function wordCount(str: Text): number;
export function nl2br(str: Text, xhtml?: boolean): string;

export function escapeHtml(str: Text): string;
export function unescapeHtml(str: Text): string;
/** Not a sanitizer: allowed tags keep their attributes. Use escapeHtml for untrusted text. */
export function stripTags(str: Text, allowed?: string | string[] | null): string;
export function addSlashes(str: Text): string;
export function stripSlashes(str: Text): string;
export function escapeRegExp(str: Text): string;

export function isDigits(str: unknown): boolean;
export function isAlpha(str: unknown): boolean;
export function isAlphanumeric(str: unknown): boolean;
export function isUpperCase(str: unknown): boolean;
export function isLowerCase(str: unknown): boolean;
export function isHex(str: unknown): boolean;

export function length(str: Text): number;
export function charSlice(str: Text, start: number, count?: number | null): string;

export function shuffle(value: string): string;
export function shuffle<C extends AnyCollection>(value: C): ValueOf<C>[];
export function uniqueId(prefix?: string, moreEntropy?: boolean): string;
export function randomString(length?: number, alphabet?: string): string;

// ============================================================ arrays & objects

export function size(collection: AnyCollection, options?: { deep?: boolean }): number;
export function contains(collection: AnyCollection | string, value: unknown, options?: { loose?: boolean }): boolean;
export function keyOf(collection: AnyCollection, value: unknown, options?: { loose?: boolean }): Key | undefined;
export function hasKey(collection: AnyCollection, key: Key): boolean;
export function firstKey(collection: AnyCollection): Key | undefined;
export function lastKey(collection: AnyCollection): Key | undefined;
export function first<C extends AnyCollection>(collection: C): ValueOf<C> | undefined;
export function last<C extends AnyCollection>(collection: C): ValueOf<C> | undefined;
export function isList(collection: AnyCollection): boolean;
export function find<C extends AnyCollection>(collection: C, fn: (value: ValueOf<C>, key: Key) => unknown): ValueOf<C> | undefined;
export function findKey<C extends AnyCollection>(collection: C, fn: (value: ValueOf<C>, key: Key) => unknown): Key | undefined;
export function some<C extends AnyCollection>(collection: C, fn: (value: ValueOf<C>, key: Key) => unknown): boolean;
export function every<C extends AnyCollection>(collection: C, fn: (value: ValueOf<C>, key: Key) => unknown): boolean;
export function get<T = any>(obj: unknown, path: string | readonly Key[], fallback?: T): T;

export function keys(collection: AnyCollection, value?: unknown): Key[];
export function values<C extends AnyCollection>(collection: C): ValueOf<C>[];
export function invert(collection: Collection<Text>): Dict<Key>;
export function zipObject<T>(keys: readonly Text[], values: readonly T[]): Dict<T>;
export function fromKeys<T>(keys: readonly Text[], value: T): Dict<T>;
export function fill<T>(count: number, value: T | ((index: number) => T)): T[];
export function countBy<C extends AnyCollection>(collection: C, by?: By<ValueOf<C>>): Dict<number>;
export function pluck(rows: AnyCollection, column: Key | null): any[];
export function pluck(rows: AnyCollection, column: Key | null, indexBy: Key): Dict<any>;
export function keyBy<C extends AnyCollection>(collection: C, by: By<ValueOf<C>>): Dict<ValueOf<C>>;
export function groupBy<C extends AnyCollection>(collection: C, by: By<ValueOf<C>>): Dict<ValueOf<C>[]>;
export function pick<T extends object, K extends keyof T>(obj: T, keys: readonly K[]): Pick<T, K>;
export function omit<T extends object, K extends keyof T>(obj: T, keys: readonly K[]): Omit<T, K>;

export function map<C extends AnyCollection, R>(collection: C, fn: (value: ValueOf<C>, key: Key) => R): Same<C, R>;
export function mapKeys<C extends AnyCollection>(obj: C, fn: (value: ValueOf<C>, key: Key) => Key): Dict<ValueOf<C>>;
export function filter<C extends AnyCollection>(collection: C, fn: (value: ValueOf<C>, key: Key) => unknown): Same<C, ValueOf<C>>;
export function reject<C extends AnyCollection>(collection: C, fn: (value: ValueOf<C>, key: Key) => unknown): Same<C, ValueOf<C>>;
export function compact<C extends AnyCollection>(collection: C): Same<C, Exclude<ValueOf<C>, null | undefined | false | 0 | ''>>;
export function reduce<C extends AnyCollection, R>(collection: C, fn: (total: R, value: ValueOf<C>, key: Key) => R, initial: R): R;
export function each<C extends AnyCollection>(collection: C, fn: (value: ValueOf<C>, key: Key) => unknown): C;
export function eachDeep<C extends AnyCollection>(collection: C, fn: (value: any, key: Key) => unknown): C;
export function zip(...lists: AnyCollection[]): unknown[][];
export function flatten<T>(list: readonly T[], depth?: number): any[];

export function merge<T>(...lists: (readonly T[])[]): T[];
export function merge(...collections: (AnyCollection | null | undefined)[]): Dict<any>;
export function mergeDeep<T extends object = Dict>(...objects: object[]): T;
export function padList<T, P>(list: readonly T[], length: number, value: P): (T | P)[];

export function unique<C extends AnyCollection>(collection: C, by?: By<ValueOf<C>>): Same<C, ValueOf<C>>;
export function difference<C extends AnyCollection>(collection: C, ...others: AnyCollection[]): Same<C, ValueOf<C>>;
export function intersection<C extends AnyCollection>(collection: C, ...others: AnyCollection[]): Same<C, ValueOf<C>>;
export function union<T>(...collections: Collection<T>[]): T[];

export function chunk<T>(list: readonly T[], size: number): T[][];
export function chunk<T>(set: ReadonlySet<T>, size: number): T[][];
export function chunk<C extends AnyCollection>(obj: C, size: number): Dict<ValueOf<C>>[];
export function partition<C extends AnyCollection>(collection: C, fn: (value: ValueOf<C>, key: Key) => unknown): [ValueOf<C>[], ValueOf<C>[]];
export function take<C extends AnyCollection>(collection: C, count: number): ValueOf<C>[];

export function sort<C extends AnyCollection>(collection: C, options?: SortOptions): ValueOf<C>[];
export function sortBy<C extends AnyCollection>(collection: C, by: Key | ((value: ValueOf<C>) => unknown), options?: SortOptions): ValueOf<C>[];
export function sortValues<C extends AnyCollection>(obj: C, options?: SortOptions): Dict<ValueOf<C>>;
export function sortKeys<C extends AnyCollection>(obj: C, options?: SortOptions): Dict<ValueOf<C>>;

export function sum<C extends AnyCollection>(collection: C, by?: By<ValueOf<C>>): number;
export function product(collection: AnyCollection): number;
export function average<C extends AnyCollection>(collection: C, by?: By<ValueOf<C>>): number;
export function max<C extends AnyCollection>(values: C): ValueOf<C>;
export function max<T>(...values: T[]): T;
export function min<C extends AnyCollection>(values: C): ValueOf<C>;
export function min<T>(...values: T[]): T;
export function range(start: number, end: number, step?: number): number[];
export function range(start: string, end: string, step?: number): string[];
export function sample<C extends AnyCollection>(collection: C): ValueOf<C> | undefined;
export function sample<C extends AnyCollection>(collection: C, count: number): ValueOf<C>[];

// ============================================================ values & numbers

export function isEmpty(value: unknown): boolean;
export function isBlank(value: unknown): boolean;
export function isDefined(...values: unknown[]): boolean;
export function isNumeric(value: unknown): boolean;
export function isPlain(value: unknown): value is Dict;
export function isString(value: unknown): value is string;
export function isFunction(value: unknown): value is (...args: any[]) => any;

export function toInt(value: unknown, base?: number): number;
export function toFloat(value: unknown): number;
export function toBool(value: unknown): boolean;
export function toArray<T>(value: readonly T[] | Dict<T> | Iterable<T> | T | null | undefined): T[];

export function round(num: number | string, precision?: number): number;
export function clamp(num: number | string, min: number, max: number): number;
export function intDiv(a: number, b: number): number;
export function percent(part: number, total: number, decimals?: number): number;
export function randomInt(min: number, max: number): number;
export function baseConvert(num: string | number, fromBase: number, toBase: number): string;

// ============================================================ dates

/** Format letters are listed in the README. Options: { utc: true }. */
export function formatDate(): string;
export function formatDate(date: DateInput, format?: string, options?: { utc?: boolean }): string;
export function unixTime(): number;
export function makeDate(year: number, month?: number, day?: number, hour?: number, minute?: number, second?: number): Date;
export function isValidDate(year: number, month: number, day: number): boolean;
export function isLeapYear(year: number): boolean;
export function daysInMonth(year: number, month: number): number;
export function addDays(date: DateInput, days: number): Date;
export function addMonths(date: DateInput, months: number): Date;
export function diffInDays(a: DateInput, b: DateInput): number;
export function timeAgo(date: DateInput, now?: DateInput): string;

// ============================================================ JSON, URLs, encoding

export function parseJson<T = any>(text: unknown, fallback?: T): T;
export function toJson(value: unknown, options?: { pretty?: boolean }): string | undefined;
export function isJson(text: unknown): boolean;

export function toQueryString(data: AnyCollection): string;
export function parseQuery(query: string): Dict<any>;
export interface UrlParts {
  scheme?: string; host?: string; port?: number; user?: string;
  pass?: string; path?: string; query?: string; fragment?: string;
}
/** Keeps the host as written. To decide whether a link is safe, use new URL(link, yourSite) and compare its origin. */
export function parseUrl(url: string): UrlParts | null;

export function base64Encode(data: Text | Bytes, options?: { urlSafe?: boolean }): string;
export function base64Decode(text: Text): string;
export function toHex(data: Text | Bytes): string;
export function fromHex(hex: string): string | null;
export function crc32(data: Text | Bytes): number;
/** Node.js only. */
export function md5(data: Text | Bytes): string;
/** Node.js only. */
export function sha1(data: Text | Bytes): string;
/** Node.js only. */
export function hash(algorithm: string, data: Text | Bytes): string;

declare const quickfn: {
  [K in keyof typeof import('./index')]: (typeof import('./index'))[K];
};
export default quickfn;
