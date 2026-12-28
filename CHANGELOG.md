# Changelog

## 1.0.3 (28 December 2026)

No code changes. Adds the author and a security policy (`SECURITY.md`).

## 1.0.2 (27 December 2026)

### Fixed

- `toQueryString` no longer crashes on data that contains itself. It skips the link back, like `null`.

## 1.0.1 (27 December 2026)

No code changes. First version published automatically from GitHub.

## 1.0.0 (27 December 2026)

Changes made after the four audits of 24 December 2026.

### Security

- `parseQuery`, `merge`, `mergeDeep` and every function that builds an object are safe with keys such as `__proto__`.
- `parseUrl` finds the host in disguised links such as `https://evil.com?@trusted.com`, `/\evil.com`, `https:///evil.com` and links with spaces, tabs or line breaks. It keeps the host as written, so use `new URL()` to decide whether a link is safe.
- `camelCase`, `pascalCase`, `snakeCase`, `kebabCase` and `stripTags` no longer slow down on text built to be slow.
- Date functions, `formatNumber`, `format` and `unique` stay quick on huge or heavily linked input. Date texts over 200 characters throw.
- `stripTags` removes tags that are never closed.

### Changed behaviour

- `sum`, `product` and `average` throw for anything that isn't a list or object. Before, `sum('123')` added the digits.
- `replace`, `split` and `countOf` throw for patterns such as `/b/g`. Before, they silently matched nothing.
- `contains('text', undefined)` and `containsIgnoreCase('text', undefined)` are `false`, and the same for `null`.
- `format('%s', true)` gives `'true'`, and `false` gives `'false'`.
- `sort`, `min`, `max`, `clamp` and `formatBytes` also read numbers with thousands commas.
- Impossible days such as `'2026/02/30'` and `'Feb 30 2026'` throw, like `'2026-02-30'`.
- Maps, Sets, dates and bytes from another window or iframe work.
- `formatDate(null)`, `formatDate(undefined)` and the other date functions throw for a missing date.
- Text that isn't a full date, such as `'order 7'`, `'12/25'` or `'1.2.3'`, throws. JavaScript would guess the year 2001.
- Numbers with thousands commas, such as `'1,234.5'` and `'12,34,567'`, are read in full. Before, `'1,234'` counted as 1.
- Text helpers write lists as `1,2` and objects as JSON, not as the word `Array`.
- `contains` on a string looks for text of any length.
- Empty slots in a list, as in `[, 1]`, count as `undefined`.
- `mergeDeep` includes the settings of class instances, and plain objects from another window or sandbox count as plain objects.
- `addDays` and `addMonths` accept numbers as text, and throw for anything that isn't a number.
- Date-only strings such as `'2026-12-25'` mean that day in local time.
- `timeAgo` counts completed units: 9 months is "9 months ago", not "1 year ago".
- `sort`, `min` and `max` order dates by time, and mixed lists as null, booleans, numbers, text.
- `slugify` keeps other alphabets and writes `ß`, `ø`, `ł` and similar as plain letters.
- `parseQuery` keeps dots and spaces in names. `toQueryString` writes dates as ISO text and skips invalid dates.
- `parseUrl` turns `\` into `/` for web links, and returns `null` when the port isn't a number.
- `camelCase`, `pascalCase`, `snakeCase` and `kebabCase` drop punctuation such as `–` and emoji, and split words in every alphabet.
- `toFloat`, `toInt` and `sum` read a date as its timestamp.
- Text helpers keep every digit of a number.
- `countBy` also counts booleans and `null`.
- `unique`, `difference`, `intersection` and `union` compare Maps, Sets, regexes and class instances properly, and ignore key order.
- `md5`, `sha1`, `hash`, `crc32`, `toHex` and `base64Encode` accept bytes and throw for objects.
- `baseConvert`, `chunk`, `chunkString`, `wrap` and `randomInt` throw a `RangeError` for invalid input.
- `format` rounds like `formatNumber`, and `%d %x %o %b` handle large numbers.
- `trim` removes every kind of whitespace, `unescapeHtml` decodes numeric entities, and `truncate` never exceeds the length.
- `length`, `charSlice`, `chunkString`, `reverse` and `shuffle` treat combined emoji as one character.
- `get` ignores inherited methods, and `toArray` always returns a new array.

### Fixed

- `round` and `formatNumber` for very large and very small numbers.
- `uniqueId` never repeats within a process.
- `randomInt` hung for ranges above 2^32.
- `groupBy` and `countBy` with names such as `constructor`.
- `formatNumber` for `NaN` and `Infinity`, `range` with very small steps, `sort` with `numeric` and `NaN`, and `trim` with emoji.
- `splice`, `charSlice`, `chunk`, `chunkString`, `randomInt`, `baseConvert` and `isValidDate` accept their numbers as text.
- `formatNumber` keeps every digit of large whole numbers given as text or BigInt.
- `parseUrl` for links with a line separator after the `#`.
- One badly encoded byte in `parseQuery` no longer garbles the rest of the value.
- `range` and `randomString` fail at once for endless sizes.
- `soundex` for letters around H and W, `formatBytes(1048575)`, `makeDate` for years below 100, `keyOf` with `NaN`, `hasKey` with `''`.
- `parseQuery` and `similarity` are much faster on long input.
- `mergeDeep`, `eachDeep` and `size` with `deep` no longer crash on objects that contain themselves.

### Added

- `Map` and `Set` support in the array and object functions, `shuffle` and `replaceMap`.
- Separate types for each group, and types that accept objects typed with an `interface`.

### Removed

- Unused internal functions.
