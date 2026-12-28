# quickfn

Short helpers for strings, arrays, objects, numbers, dates and encoding. Each one replaces several lines of everyday JavaScript with one call.

```js
import { titleCase, pad, formatNumber, pluck, groupBy, formatDate, timeAgo } from 'quickfn';

titleCase('hello world');                // 'Hello World'
pad('7', 3, '0', 'left');                // '007'
formatNumber(1234567.891, 2);            // '1,234,567.89'
pluck(users, 'email');                   // ['a@x.com', 'b@x.com']
groupBy(users, 'role');                  // { admin: [...], user: [...] }
formatDate(new Date(), 'D, jS F Y');     // 'Tue, 22nd December 2026'
timeAgo(post.createdAt);                 // '5 minutes ago'
```

- 150+ functions with short, readable names.
- No dependencies. The download is under 50 kB (about 155 kB unpacked, with types and docs).
- Works in Node.js 16+, and in browsers through a bundler such as Vite or webpack (`md5`, `sha1` and `hash` need Node).
- Supports `require` and `import`, and includes TypeScript types.
- Never changes your data: results are new arrays, objects or strings (`each` and `eachDeep` hand back what you gave them).

## Install

```bash
npm install quickfn
```

## Usage

```js
// ES modules
import { slugify, chunk } from 'quickfn';

// CommonJS
const { slugify, chunk } = require('quickfn');

// everything under one name
import q from 'quickfn';
q.slugify('Hello World');

// one group only
import { slugify } from 'quickfn/string';
import { chunk } from 'quickfn/array';
```

The groups are `quickfn/string`, `quickfn/array` (arrays and objects), `quickfn/value` (checks, conversion, numbers), `quickfn/date` and `quickfn/encode` (JSON, URLs, base64, hashes).

## Strings

| Function | Example | Result |
| --- | --- | --- |
| `capitalize` | `capitalize('hello world')` | `'Hello world'` |
| `uncapitalize` | `uncapitalize('Hello')` | `'hello'` |
| `titleCase` | `titleCase('hello WORLD')` | `'Hello World'` |
| `camelCase` | `camelCase('user first-name')` | `'userFirstName'` |
| `pascalCase` | `pascalCase('user name')` | `'UserName'` |
| `snakeCase` | `snakeCase('userName')` | `'user_name'` |
| `kebabCase` | `kebabCase('User Name')` | `'user-name'` |
| `slugify` | `slugify('Héllo, Wörld!')` | `'hello-world'` (`'Привет мир'` → `'привет-мир'`) |
| `trim` | `trim('--hi--', '-')` | `'hi'` |
| `trimStart` / `trimEnd` | `trimEnd('1.500', '0')` | `'1.5'` |
| `pad` | `pad('7', 3, '0', 'left')` | `'007'` (side: `'left'`, `'right'`, `'both'`) |
| `truncate` | `truncate('Hello world', 8)` | `'Hello...'` |
| `limitWords` | `limitWords('one two three', 2)` | `'one two...'` |
| `countOf` | `countOf('a-b-c', '-')` | `2` |
| `after` / `before` | `after('user@mail.com', '@')` | `'mail.com'` |
| `afterLast` / `beforeLast` | `afterLast('a/b/c.txt', '/')` | `'c.txt'` |
| `between` | `between('[id]', '[', ']')` | `'id'` |
| `containsIgnoreCase` | `containsIgnoreCase('Hello', 'HELL')` | `true` |
| `replace` | `replace('abc', ['a', 'b'], ['1', '2'])` | `'12c'` (`{ ignoreCase: true }`) |
| `replaceMap` | `replaceMap('Hi all', { Hi: 'Hello', all: 'team' })` | `'Hello team'` |
| `splice` | `splice('Hello World', 6, 5, 'There')` | `'Hello There'` |
| `reverse` | `reverse('añb😀')` | `'😀bña'` (arrays too) |
| `split` | `split('a,b,c', ',', 2)` | `['a', 'b,c']` |
| `chunkString` | `chunkString('abcdefg', 3)` | `['abc', 'def', 'g']` |
| `wrap` | `wrap(text, 40)` | wrapped at 40 chars (`{ break, cut }`) |
| `naturalCompare` | `files.sort(naturalCompare)` | `img2` before `img10` |
| `distance` | `distance('kitten', 'sitting')` | `3` |
| `similarity` | `similarity('World', 'Word')` | `88.88…` (percent) |
| `soundex` | `soundex('Robert')` | `'R163'` |
| `format` | `format('%s: %05.2f', 'pi', 3.14159)` | `'pi: 03.14'` |
| `formatNumber` | `formatNumber(1234.5, 2, ',', '.')` | `'1.234,50'` |
| `formatBytes` | `formatBytes(1536)` | `'1.5 KB'` |
| `words` / `wordCount` | `wordCount("it's a test")` | `3` |
| `nl2br` | `nl2br('a\nb')` | `'a<br />\nb'` |
| `escapeHtml` / `unescapeHtml` | `escapeHtml('<b>"x"</b>')` | `'&lt;b&gt;&quot;x&quot;&lt;/b&gt;'` |
| `stripTags` | `stripTags('<p>Hi <b>you</b></p>', '<b>')` | `'Hi <b>you</b>'` (see the note on untrusted HTML) |
| `addSlashes` / `stripSlashes` | `addSlashes("O'Neil")` | `"O\\'Neil"` |
| `escapeRegExp` | `new RegExp(escapeRegExp('a.b'))` | matches `a.b` literally |
| `isDigits` `isAlpha` `isAlphanumeric` `isUpperCase` `isLowerCase` `isHex` | `isDigits('2026')` | `true` (`false` for `''`) |
| `length` | `length('😀a')` | `2` (emoji count as one) |
| `charSlice` | `charSlice('a😀b', 1, 1)` | `'😀'` |
| `shuffle` | `shuffle('abc')` | `'bca'` (arrays too) |
| `uniqueId` | `uniqueId('user_')` | `'user_676844b5a1c3f'` |
| `randomString` | `randomString(8)` | `'aZ3kP9qL'` (secure) |

`format` supports `%s %d %f %e %g %x %X %o %b %c %u %%`, flags (`-` `+` `0` space and `'char` for a custom pad), width, `.precision` and `%1$s` positions.

## Arrays and objects

Every function takes an array or a plain object. Objects keep their keys. A `Set` works like an array, and a `Map` with string or number keys works like an object; results are always plain arrays and objects. `get`, `eachDeep` and `size` with `deep` also read Maps and Sets inside your data.

| Function | Example | Result |
| --- | --- | --- |
| `size` | `size({ a: 1, b: 2 })` | `2` (`{ deep: true }` counts nested) |
| `contains` | `contains([1, 2], 2)` | `true` (`{ loose: true }`: `'2'` matches `2`; in a string it looks for text) |
| `keyOf` | `keyOf({ x: 'a', y: 'b' }, 'b')` | `'y'` (or `undefined`) |
| `hasKey` | `hasKey({ a: null }, 'a')` | `true` |
| `first` / `last` | `last([1, 2, 3])` | `3` |
| `firstKey` / `lastKey` | `firstKey({ x: 1, y: 2 })` | `'x'` |
| `find` / `findKey` | `find(obj, v => v > 1)` | first match |
| `some` / `every` | `every({ a: 1, b: 2 }, v => v > 0)` | `true` |
| `get` | `get(data, 'user.address.city', 'n/a')` | safe deep read |
| `isList` | `isList({ 0: 'a', 1: 'b' })` | `true` |
| `keys` / `values` | `keys({ a: 1, b: 2, c: 1 }, 1)` | `['a', 'c']` |
| `invert` | `invert({ a: 1, b: 2 })` | `{ 1: 'a', 2: 'b' }` |
| `zipObject` | `zipObject(['a', 'b'], [1, 2])` | `{ a: 1, b: 2 }` |
| `fromKeys` | `fromKeys(['a', 'b'], 0)` | `{ a: 0, b: 0 }` |
| `fill` | `fill(3, i => i * 2)` | `[0, 2, 4]` |
| `countBy` | `countBy(['a', 'b', 'a'])` | `{ a: 2, b: 1 }` |
| `pluck` | `pluck(users, 'name', 'id')` | `{ 1: 'Ann', 2: 'Bo' }` |
| `keyBy` | `keyBy(users, 'id')` | `{ 1: user1, 2: user2 }` |
| `groupBy` | `groupBy(users, 'role')` | `{ admin: [...], user: [...] }` |
| `pick` / `omit` | `omit(user, ['password'])` | copy without those keys |
| `map` / `mapKeys` | `map({ a: 1 }, v => v * 2)` | `{ a: 2 }` |
| `filter` / `reject` | `filter({ a: 1, b: 2 }, v => v > 1)` | `{ b: 2 }` |
| `compact` | `compact([0, 1, '', 'a', null])` | `[1, 'a']` |
| `reduce` | `reduce({ a: 1, b: 2 }, (t, v) => t + v, 0)` | `3` |
| `each` / `eachDeep` | `each(list, v => { if (done) return false; })` | stops early on `false` |
| `zip` | `zip([1, 2], ['a', 'b'])` | `[[1, 'a'], [2, 'b']]` |
| `flatten` | `flatten([1, [2, [3]]], Infinity)` | `[1, 2, 3]` |
| `merge` | `merge({ a: 1 }, { b: 2 })` | `{ a: 1, b: 2 }` (arrays are joined) |
| `mergeDeep` | `mergeDeep(defaults, options)` | nested plain objects merged |
| `padList` | `padList([1, 2], 4, 0)` | `[1, 2, 0, 0]` |
| `unique` | `unique(users, 'email')` | first of each |
| `difference` / `intersection` / `union` | `difference([1, 2, 3], [2])` | `[1, 3]` |
| `chunk` | `chunk([1, 2, 3, 4, 5], 2)` | `[[1, 2], [3, 4], [5]]` |
| `partition` | `partition([1, 2, 3, 4], n => n % 2)` | `[[1, 3], [2, 4]]` |
| `take` | `take([1, 2, 3], -2)` | `[2, 3]` |
| `sort` | `sort(files, { natural: true })` | sorted copy |
| `sortBy` | `sortBy(users, 'age', { desc: true })` | sorted copy |
| `sortKeys` / `sortValues` | `sortKeys({ b: 1, a: 2 })` | `{ a: 2, b: 1 }` |
| `sum` / `product` / `average` | `sum(cart, 'price')` | total |
| `max` / `min` | `max([1, 5, 3])` | `5` |
| `range` | `range('a', 'e')` | `['a', 'b', 'c', 'd', 'e']` |
| `sample` | `sample(list, 2)` | two random items |

In a mixed list, `sort` puts `null` first, then booleans, numbers (with numeric strings and dates), then text. Sort options are `desc`, `natural` (`img2` before `img10`), `ignoreCase` and `numeric`. Functions that take a "by" argument (`sortBy`, `groupBy`, `keyBy`, `countBy`, `unique`, `sum`, `average`) accept a property name or a function.

## Values and numbers

| Function | Example | Result |
| --- | --- | --- |
| `isEmpty` | `isEmpty({})` | `true` (also `null`, `''`, `[]`; not `0` or `false`) |
| `isBlank` | `isBlank('   ')` | `true` |
| `isDefined` | `isDefined(a, b)` | `true` if none is `null`/`undefined` |
| `isNumeric` | `isNumeric('1.5e3')` | `true` |
| `isPlain` `isString` `isFunction` | `isPlain({})` | `true` |
| `toInt` | `toInt('42px')` | `42` (`toInt('ff', 16)` → `255`) |
| `toFloat` | `toFloat('12.5kg')` | `12.5` |
| `toBool` | `toBool('off')` | `false` (`'false'`, `'0'`, `'no'`, `''` too) |
| `toArray` | `toArray(null)` | `[]` |
| `round` | `round(1.005, 2)` | `1.01` (no float surprises) |
| `clamp` | `clamp(15, 0, 10)` | `10` |
| `intDiv` | `intDiv(7, 2)` | `3` |
| `percent` | `percent(25, 200)` | `12.5` |
| `randomInt` | `randomInt(1, 6)` | secure random number |
| `baseConvert` | `baseConvert('ff', 16, 2)` | `'11111111'` (throws for digits outside the base) |

## Dates

Dates can be a `Date`, a millisecond timestamp like `Date.now()`, or a date string. A date without a time, such as `'2026-12-25'`, means that day in local time (or in UTC for `formatDate` with `{ utc: true }`). `formatDate()` with no arguments uses the current time; `null`, `undefined`, invalid dates and text that isn't a full date (such as `'order 7'`) throw a `RangeError`.

| Function | Example | Result |
| --- | --- | --- |
| `formatDate` | `formatDate(date, 'd/m/Y H:i')` | `'22/12/2026 22:07'` (`{ utc: true }`) |
| `timeAgo` | `timeAgo(date)` | `'5 minutes ago'`, `'in 2 days'` |
| `makeDate` | `makeDate(2026, 12, 25)` | Date (months are 1–12) |
| `addDays` / `addMonths` | `addMonths(new Date(2026, 0, 31), 1)` | 28 Feb 2026 |
| `diffInDays` | `diffInDays(start, end)` | whole days |
| `isValidDate` | `isValidDate(2026, 2, 29)` | `false` |
| `isLeapYear` / `daysInMonth` | `daysInMonth(2028, 2)` | `29` |
| `unixTime` | `unixTime()` | seconds since 1970 |

### Format letters

| Letter | Meaning | Example |
| --- | --- | --- |
| `d` / `j` | Day with / without leading zero | `05` / `5` |
| `D` / `l` | Short / full weekday | `Tue` / `Tuesday` |
| `S` | Day suffix | `st`, `nd`, `rd`, `th` |
| `N` / `w` | Weekday number (1 = Monday) / (0 = Sunday) | `2` |
| `z` | Day of the year (from 0) | `355` |
| `W` / `o` | ISO week number / ISO week year | `52` / `2026` |
| `m` / `n` | Month with / without leading zero | `01` / `1` |
| `M` / `F` | Short / full month | `Dec` / `December` |
| `t` | Days in the month | `31` |
| `L` | Leap year (1 or 0) | `0` |
| `Y` / `y` | 4-digit / 2-digit year | `2026` / `26` |
| `x` / `X` | Year with `+` from 10000 on / always with a sign | `2026` / `+2026` |
| `H` / `G` | 24-hour with / without leading zero | `09` / `9` |
| `h` / `g` | 12-hour with / without leading zero | `09` / `9` |
| `a` / `A` | am/pm / AM/PM | `pm` |
| `i` / `s` | Minutes / seconds | `07` / `03` |
| `v` / `u` | Milliseconds / microseconds | `123` / `123000` |
| `B` | Swatch Internet Time (000–999) | `734` |
| `e` / `T` | Time zone name / offset | `Asia/Kolkata` / `+05:30` |
| `O` / `P` | UTC offset | `+0530` / `+05:30` |
| `p` | Like `P`, but `Z` when the offset is zero | `+05:30` |
| `Z` | Offset in seconds | `19800` |
| `I` | Daylight saving time (1 or 0) | `0` |
| `c` | ISO 8601 | `2026-12-22T22:07:03+05:30` |
| `r` | RFC 2822 | `Tue, 22 Dec 2026 22:07:03 +0530` |
| `U` | Unix seconds | `1797957423` |

Put `\` before a letter to print it as is: `formatDate(d, '\\T\\o\\d\\a\\y \\i\\s l')` gives `'Today is Tuesday'`.

## JSON, URLs and encoding

| Function | Example | Result |
| --- | --- | --- |
| `parseJson` | `parseJson('{bad', {})` | `{}` (never throws) |
| `toJson` | `toJson(data, { pretty: true })` | string, or `undefined` for circular data |
| `isJson` | `isJson('[1]')` | `true` |
| `toQueryString` | `toQueryString({ a: 1, tags: ['x', 'y'] })` | `'a=1&tags%5B0%5D=x&tags%5B1%5D=y'` |
| `parseQuery` | `parseQuery('a=1&tags[]=x&tags[]=y')` | `{ a: '1', tags: ['x', 'y'] }` |
| `parseUrl` | `parseUrl('/p?x=1')` | `{ path: '/p', query: 'x=1' }` (relative URLs work; see the note on links) |
| `base64Encode` / `base64Decode` | `base64Encode('héllo')` | `'aMOpbGxv'` (`{ urlSafe: true }`) |
| `toHex` / `fromHex` | `toHex('abc')` | `'616263'` |
| `crc32` | `crc32('hello')` | `907060870` |
| `md5` / `sha1` / `hash` | `hash('sha256', 'apple')` | hex digest (Node.js only) |

## Notes

- **Not found:** lookups (`find`, `findKey`, `keyOf`, `first`, `last`) give `undefined`, and text helpers (`after`, `before`, `between`) give `''`.
- **Objects with number-like keys:** JavaScript always lists keys like `"1"` and `"2"` first and in ascending order, so `sortKeys` and `sortValues` can only reorder text keys.
- **Text length:** `length`, `charSlice`, `chunkString`, `reverse` and `shuffle` count emoji and accented letters as one character. Other helpers use normal JavaScript string positions.
- **Untrusted HTML:** `stripTags` is not a sanitizer. Allowed tags keep their attributes, including ones like `onclick`. Use `escapeHtml` to show untrusted text, or a dedicated sanitizer to keep some of its HTML.
- **Numbers as text:** functions that calculate or compare (`sum`, `round`, `formatNumber`, `toFloat`, `max`, `sort`, `formatBytes`) read `'1,234.5'` and `'12,34,567'` as numbers with thousands commas. A decimal comma is not supported: `'1,5'` is read as `1`. `isNumeric('1,234')` is `false`.
- **Lists and objects as text:** text helpers turn `[1, 2]` into `'1,2'`, and objects into JSON.
- **Patterns:** `replace`, `split` and `countOf` look for plain text, and throw for a `RegExp`. Use JavaScript's own `text.replace(/b/g, 'x')` for patterns.
- **Checking links:** `parseUrl` finds the host in disguised links such as `https:/\evil.com`, but keeps it as written (`%65vil.com` stays that way). To decide whether a link or redirect is safe, use `new URL(link, 'https://your-site.com')` and compare its `origin`.
- **Hashing:** `md5`, `sha1`, `hash`, `crc32`, `toHex` and `base64Encode` take text or bytes (`Uint8Array`, `Buffer`). Objects throw; turn them into text first, for example with `toJson`.
- **Unique ids:** `uniqueId` never repeats within one running program. For ids shared between machines, use `crypto.randomUUID()`.

## Testing

```bash
npm test             # about 330 tests
npm run test:types   # checks the TypeScript types
```

## Security

To report a security problem privately, see [SECURITY.md](https://github.com/center4solution/quickfn/blob/main/SECURITY.md).

## License

MIT
