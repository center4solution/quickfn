// Compile-only check of index.d.ts: npm run test:types
import quickfn, { pad, pluck, map, filter, groupBy, pick, sortBy, formatDate, parseJson, range, parseUrl, keyOf, chunk, shuffle, size, max, min, values, unique, sum, md5, mapKeys, merge, reduce } from './../index';
import strings, { titleCase } from '../types/string';
import { sum as sumOnly, type SortOptions } from '../types/array';
import { isEmpty } from '../types/value';
import { addDays } from '../types/date';
import { parseQuery } from '../types/encode';
// @ts-expect-error pluck is in quickfn/array, not quickfn/string
import { pluck as wrongGroup } from '../types/string';

const a: string = pad('7', 3, '0', 'left');
const names: any[] = pluck([{ id: 1 }], 'id');
const doubled: number[] = map([1, 2, 3], (x) => x * 2);
const upper: { [k: string]: string } = map({ a: 'x' }, (x) => x.toUpperCase());
const odd: number[] = filter([1, 2, 3], (x) => x % 2);
const groups = groupBy([{ role: 'a' }], 'role');
const g: { role: string }[] | undefined = groups['a'];
const picked: { a: number } = pick({ a: 1, b: 2 }, ['a']);
const sorted = sortBy([{ n: 1 }], 'n');
const d: string = formatDate(new Date(), 'Y-m-d');
const j = parseJson<{ a: number }>('{"a":1}', { a: 0 });
const letters: string[] = range('a', 'e');
const url = parseUrl('https://x.com');
const host = url?.host;
const k = keyOf(['a'], 'a');
const parts: number[][] = chunk([1, 2, 3], 2);
const s: string = shuffle('abc');
const viaDefault: string = quickfn.titleCase('hello world');
void [a, names, doubled, upper, odd, g, picked, sorted, d, j.a, letters, host, k, parts, s, viaDefault];

// @ts-expect-error a missing date throws, so null is not accepted
void (() => formatDate(null, 'Y'));
void formatDate();

interface User { id: number; name: string }
declare const user: User;
declare const users: User[];
declare const loose: any;
const n1: number = size(user);
const n2: string | number = max(user);
const n3: number[] = values(new Map([['a', 1]]));
const n4: string[] = unique(new Set(['a']));
const n5: Record<string, number> = map(new Map([['a', 1]]), (v) => v + 1);
const n6: number = sum([[1, 2], [3, 4]], 0);
const n7: string[] = sortBy(users, 'name').map((u) => u.name);
const n8: Record<string, string | number>[] = chunk(user, 1);
const n9: Record<string, User[]> = groupBy(users, (u) => u.name);
const n10: number = max([1, 2]) + max(1, 2) + min({ a: 1 });
const n11: string = md5(new Uint8Array([1])) + mapKeys(user, (v, k) => k).id;
void [n1, n2, n3, n4, n5, n6, n7, n8, n9, n10, n11, merge(user, user).id, map(loose, (v) => v.anything), reduce(users, (t, u) => t + u.id, 0)];

const opts: SortOptions = { desc: true };
void [strings.slugify('a'), titleCase('a'), sumOnly([1]), isEmpty(''), addDays(0, 1), parseQuery('a=1'), wrongGroup, opts];
// @ts-expect-error the default export of a group has only that group's functions
void strings.pluck;
