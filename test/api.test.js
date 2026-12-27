'use strict';

const test = require('node:test');
const assert = require('node:assert');
const q = require('..');

const eq = assert.deepStrictEqual;
const is = assert.strictEqual;

test('case helpers', () => {
  is(q.capitalize('hello world'), 'Hello world');
  is(q.uncapitalize('Hello'), 'hello');
  is(q.titleCase('hello WORLD'), 'Hello World');
  is(q.titleCase('mary-jane o', ' -'), 'Mary-Jane O');
  is(q.camelCase('Hello world-foo_bar'), 'helloWorldFooBar');
  is(q.pascalCase('hello world'), 'HelloWorld');
  is(q.snakeCase('helloWorld XMLParser'), 'hello_world_xml_parser');
  is(q.kebabCase('Hello World'), 'hello-world');
  is(q.slugify('Héllo, Wörld! 2026'), 'hello-world-2026');
  is(q.slugify('  A  B ', '_'), 'a_b');
});

test('trim, pad, truncate', () => {
  is(q.trim('  hi  '), 'hi');
  is(q.trim('--hi--', '-'), 'hi');
  is(q.trim('abcHIcba', 'a..c'), 'HI');
  is(q.trimStart('0012', '0'), '12');
  is(q.trimEnd('1.500', '0'), '1.5');
  is(q.pad('7', 3, '0', 'left'), '007');
  is(q.pad('ab', 6, '*', 'both'), '**ab**');
  is(q.pad('ab', 4), 'ab  ');
  assert.throws(() => q.pad('a', 3, ' ', 'middle'), RangeError);
  is(q.truncate('Hello world', 8), 'Hello...');
  is(q.truncate('Hi', 8), 'Hi');
  is(q.truncate('Hello world', 6, '…'), 'Hello…');
  is(q.limitWords('one two three four', 2), 'one two...');
  is(q.limitWords('one two', 5), 'one two');
});

test('search helpers', () => {
  is(q.countOf('hello hello hello', 'hello'), 3);
  is(q.after('user@example.com', '@'), 'example.com');
  is(q.before('user@example.com', '@'), 'user');
  is(q.after('abc', 'x'), '');
  is(q.before('abc', 'x'), '');
  is(q.afterLast('a/b/c.txt', '/'), 'c.txt');
  is(q.beforeLast('a/b/c.txt', '/'), 'a/b');
  is(q.afterLast('abc', '/'), '');
  is(q.between('[a] and [b]', '[', ']'), 'a');
  is(q.between('no brackets', '[', ']'), '');
  is(q.containsIgnoreCase('Hello', 'hELL'), true);
});

test('replace, split, wrap, reverse', () => {
  is(q.replace('hello world, world', 'world', 'there'), 'hello there, there');
  is(q.replace('abc', ['a', 'b'], ['1', '2']), '12c');
  is(q.replace('Hello World', 'WORLD', 'there', { ignoreCase: true }), 'Hello there');
  eq(q.replace(['aa', 'ba'], 'a', 'x'), ['xx', 'bx']);
  is(q.replaceMap('Hi all, I said hello', { Hi: 'Hello', hello: 'hi', Hello: 'Hi' }), 'Hello all, I said hi');
  is(q.splice('Hello World', 6, 5, 'There'), 'Hello There');
  is(q.splice('Hello', -2, null, 'p!'), 'Help!');
  is(q.reverse('añb😀'), '😀bña');
  eq(q.reverse([1, 2, 3]), [3, 2, 1]);
  eq(q.split('a,b,c', ','), ['a', 'b', 'c']);
  eq(q.split('a,b,c', ',', 2), ['a', 'b,c']);
  eq(q.split('a,b,c', ',', -1), ['a', 'b']);
  eq(q.chunkString('abcdefg', 3), ['abc', 'def', 'g']);
  eq(q.chunkString('😀😀😀', 2), ['😀😀', '😀']);
  is(q.wrap('The quick brown fox sat over the lazy dog', 15), 'The quick brown\nfox sat over\nthe lazy dog');
  is(q.wrap('A very long woooooooooooord.', 8, { cut: true }), 'A very\nlong\nwooooooo\nooooord.');
  is(q.wrap('a b c', 1, { break: '<br>' }), 'a<br>b<br>c');
});

test('compare helpers', () => {
  eq(['img12', 'img10', 'img2', 'IMG1'].sort(q.naturalCompare), ['IMG1', 'img2', 'img10', 'img12']);
  eq(['b', 'A', 'c'].sort((a, b) => q.naturalCompare(a, b, { ignoreCase: true })), ['A', 'b', 'c']);
  is(q.distance('kitten', 'sitting'), 3);
  assert.ok(Math.abs(q.similarity('World', 'Word') - 88.888) < 0.01);
  is(q.soundex('Robert'), q.soundex('Rupert'));
});

test('format helpers', () => {
  is(q.format('%s is %d years', 'Tom', 30), 'Tom is 30 years');
  is(q.format('%05.2f', 3.14159), '03.14');
  is(q.format('%2$s %1$s', 'a', 'b'), 'b a');
  is(q.format("%'*8s|%-5s|", 'x', 'y'), '*******x|y    |');
  is(q.formatNumber(1234567.891), '1,234,568');
  is(q.formatNumber(1234567.891, 2), '1,234,567.89');
  is(q.formatNumber(1234567.891, 2, ',', '.'), '1.234.567,89');
  is(q.formatNumber(1.005, 2), '1.01');
  is(q.formatBytes(500), '500 B');
  is(q.formatBytes(1536), '1.5 KB');
  is(q.formatBytes(5 * 1024 ** 3, 2), '5 GB');
  eq(q.words("Hello there, you're great! Ça va?"), ['Hello', 'there', "you're", 'great', 'Ça', 'va']);
  is(q.wordCount('well-known fact'), 2);
  is(q.nl2br('a\nb'), 'a<br />\nb');
});

test('html and escaping', () => {
  is(q.escapeHtml('<a href="x">\'Tom\' & Jerry</a>'), '&lt;a href=&quot;x&quot;&gt;&#039;Tom&#039; &amp; Jerry&lt;/a&gt;');
  is(q.unescapeHtml('&lt;b&gt; &amp; &quot;'), '<b> & "');
  is(q.stripTags('<p>Hi <b>there</b><!-- x --></p>'), 'Hi there');
  is(q.stripTags('<p>Hi <b>there</b></p>', '<b>'), 'Hi <b>there</b>');
  is(q.addSlashes("O'Reilly"), "O\\'Reilly");
  is(q.stripSlashes("O\\'Reilly"), "O'Reilly");
  is(new RegExp(q.escapeRegExp('a.b*c')).test('a.b*c'), true);
});

test('character checks', () => {
  is(q.isDigits('1820'), true);
  is(q.isDigits('1.5'), false);
  is(q.isDigits(''), false);
  is(q.isAlpha('abcXYZ'), true);
  is(q.isAlphanumeric('abc123'), true);
  is(q.isUpperCase('ABC'), true);
  is(q.isLowerCase('abc'), true);
  is(q.isHex('ff00AA'), true);
});

test('unicode length and slicing', () => {
  is(q.length('😀a'), 2);
  is(q.charSlice('a😀b', 1, 1), '😀');
  is(q.charSlice('héllo', -3), 'llo');
});

test('random helpers', () => {
  is(q.shuffle('hello').split('').sort().join(''), 'ehllo');
  eq(q.shuffle([1, 2, 3, 4]).sort(), [1, 2, 3, 4]);
  const original = [1, 2, 3];
  q.shuffle(original);
  eq(original, [1, 2, 3]);
  assert.match(q.uniqueId(), /^[0-9a-f]{13}$/);
  assert.match(q.uniqueId('id_', true), /^id_[0-9a-f]{13}\.\d+$/);
  assert.match(q.randomString(), /^[A-Za-z0-9]{16}$/);
  assert.match(q.randomString(8, 'ab'), /^[ab]{8}$/);
  for (let i = 0; i < 100; i++) { const n = q.randomInt(1, 6); assert.ok(n >= 1 && n <= 6); }
  const one = q.sample([1, 2, 3]);
  assert.ok([1, 2, 3].includes(one));
  is(q.sample([1, 2, 3, 4], 2).length, 2);
  is(q.sample([]), undefined);
});

test('size and lookup', () => {
  const user = { name: 'Bo', tags: ['a', 'b'] };
  is(q.size([1, 2, 3]), 3);
  is(q.size(user), 2);
  is(q.size(user, { deep: true }), 4);
  is(q.contains([1, 2, 3], 2), true);
  is(q.contains([1, 2, 3], '2'), false);
  is(q.contains([1, 2, 3], '2', { loose: true }), true);
  is(q.contains([NaN], NaN), true);
  is(q.contains({ a: 'x' }, 'x'), true);
  is(q.keyOf(['a', 'b'], 'b'), 1);
  is(q.keyOf({ x: 'a', y: 'b' }, 'b'), 'y');
  is(q.keyOf(['a'], 'z'), undefined);
  is(q.hasKey({ a: null }, 'a'), true);
  is(q.hasKey(['x'], 3), false);
  is(q.firstKey({ x: 1, y: 2 }), 'x');
  is(q.lastKey(['a', 'b', 'c']), 2);
  is(q.firstKey([]), undefined);
  is(q.first({ x: 1, y: 2 }), 1);
  is(q.last([1, 2, 3]), 3);
  is(q.isList([1]), true);
  is(q.isList({ 1: 'a' }), false);
  is(q.find({ a: 'dog', b: 'cat' }, (v) => v.startsWith('c')), 'cat');
  is(q.find([1, 2], (v) => v > 5), undefined);
  is(q.findKey({ a: 'dog', b: 'cat' }, (v) => v === 'cat'), 'b');
  is(q.some({ a: 1, b: 2 }, (v) => v > 1), true);
  is(q.every([1, 2], (v) => v > 1), false);
  const data = { user: { address: { city: 'Pune' } }, items: [{ name: 'pen' }] };
  is(q.get(data, 'user.address.city'), 'Pune');
  is(q.get(data, 'items.0.name'), 'pen');
  is(q.get(data, 'user.phone.number', 'n/a'), 'n/a');
  is(q.get(null, 'a'), undefined);
});

test('keys and values', () => {
  eq(q.keys({ a: 1, b: 2, c: 1 }), ['a', 'b', 'c']);
  eq(q.keys({ a: 1, b: 2, c: 1 }, 1), ['a', 'c']);
  eq(q.keys(['x', 'y']), [0, 1]);
  eq(q.values({ a: 1, b: 2 }), [1, 2]);
  eq(q.invert({ a: 1, b: 2 }), { 1: 'a', 2: 'b' });
  eq(q.zipObject(['a', 'b'], [1, 2]), { a: 1, b: 2 });
  assert.throws(() => q.zipObject(['a'], [1, 2]), RangeError);
  eq(q.fromKeys(['a', 'b'], 0), { a: 0, b: 0 });
  eq(q.fill(3, 'x'), ['x', 'x', 'x']);
  eq(q.fill(3, (i) => i * 2), [0, 2, 4]);
  eq(q.countBy(['a', 'b', 'a']), { a: 2, b: 1 });
  eq(q.countBy([{ r: 'x' }, { r: 'y' }, { r: 'x' }], 'r'), { x: 2, y: 1 });
  eq(q.countBy([1.2, 1.8, 2.1], Math.floor), { 1: 2, 2: 1 });
});

test('pluck, keyBy, groupBy, pick, omit', () => {
  const users = [{ id: 1, name: 'A', role: 'admin' }, { id: 2, name: 'B', role: 'user' }, { id: 3, name: 'C', role: 'user' }];
  eq(q.pluck(users, 'name'), ['A', 'B', 'C']);
  eq(q.pluck(users, 'name', 'id'), { 1: 'A', 2: 'B', 3: 'C' });
  eq(q.pluck(users, null, 'id')[2], users[1]);
  eq(q.keyBy(users, 'name').B, users[1]);
  eq(q.keyBy(users, (u) => u.id * 10)[30], users[2]);
  eq(Object.keys(q.groupBy(users, 'role')), ['admin', 'user']);
  is(q.groupBy(users, 'role').user.length, 2);
  eq(q.pick({ a: 1, b: 2, c: 3 }, ['a', 'c', 'z']), { a: 1, c: 3 });
  eq(q.omit({ a: 1, password: 'x' }, ['password']), { a: 1 });
});

test('map, filter, reduce, each', () => {
  eq(q.map([1, 2], (v) => v * 2), [2, 4]);
  eq(q.map({ a: 1, b: 2 }, (v, k) => k + v), { a: 'a1', b: 'b2' });
  eq(q.mapKeys({ a: 1 }, (v, k) => k.toUpperCase()), { A: 1 });
  eq(q.filter([1, 2, 3, 4], (v) => v % 2), [1, 3]);
  eq(q.filter({ a: 1, b: 2 }, (v, k) => k === 'b'), { b: 2 });
  eq(q.reject([1, 2, 3, 4], (v) => v % 2), [2, 4]);
  eq(q.compact([0, 1, '', 'a', null, undefined, false, NaN, '0']), [1, 'a', '0']);
  eq(q.compact({ a: 0, b: 'x' }), { b: 'x' });
  is(q.reduce([1, 2, 3], (t, v) => t + v, 10), 16);
  is(q.reduce({ a: 1, b: 2 }, (t, v, k) => t + k + v, ''), 'a1b2');
  const seen = [];
  q.each([1, 2, 3, 4], (v) => { seen.push(v); if (v === 2) return false; });
  eq(seen, [1, 2]);
  const leaves = [];
  q.eachDeep({ a: 1, b: [2, { c: 3 }] }, (v) => leaves.push(v));
  eq(leaves, [1, 2, 3]);
  eq(q.zip([1, 2], ['a', 'b', 'c']), [[1, 'a'], [2, 'b'], [undefined, 'c']]);
  eq(q.flatten([1, [2, [3]]]), [1, 2, [3]]);
  eq(q.flatten([1, [2, [3]]], Infinity), [1, 2, 3]);
});

test('merge helpers', () => {
  eq(q.merge([1, 2], [3]), [1, 2, 3]);
  eq(q.merge({ a: 1, b: 1 }, { b: 2 }, { c: 3 }), { a: 1, b: 2, c: 3 });
  const defaults = { db: { host: 'localhost', port: 5432 }, debug: false, tags: ['a'] };
  const merged = q.mergeDeep(defaults, { db: { port: 6543 }, tags: ['b'] });
  eq(merged, { db: { host: 'localhost', port: 6543 }, debug: false, tags: ['b'] });
  is(defaults.db.port, 5432);
  merged.db.host = 'x';
  is(defaults.db.host, 'localhost');
  eq(q.padList([1, 2], 4, 0), [1, 2, 0, 0]);
  eq(q.padList([1, 2], -3, 0), [0, 1, 2]);
});

test('set operations', () => {
  eq(q.unique([1, 2, 2, '2', 1]), [1, 2, '2']);
  eq(q.unique([{ a: 1 }, { a: 1 }, { a: 2 }]), [{ a: 1 }, { a: 2 }]);
  eq(q.unique([{ id: 1, n: 'a' }, { id: 1, n: 'b' }], 'id'), [{ id: 1, n: 'a' }]);
  eq(q.unique({ a: 'x', b: 'x', c: 'y' }), { a: 'x', c: 'y' });
  eq(q.difference([1, 2, 3, 4], [2], [4]), [1, 3]);
  eq(q.intersection([1, 2, 3, 4], [2, 4, 6], [4, 2]), [2, 4]);
  eq(q.union([1, 2], [2, 3], [3, 4]), [1, 2, 3, 4]);
});

test('chunk, partition, take', () => {
  eq(q.chunk([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]]);
  eq(q.chunk({ a: 1, b: 2, c: 3 }, 2), [{ a: 1, b: 2 }, { c: 3 }]);
  eq(q.partition([1, 2, 3, 4], (n) => n % 2), [[1, 3], [2, 4]]);
  eq(q.take([1, 2, 3], 2), [1, 2]);
  eq(q.take([1, 2, 3], -2), [2, 3]);
});

test('sorting never changes the input', () => {
  const list = [10, 9, 2, '10', 1];
  eq(q.sort(list), [1, 2, 9, 10, '10']);
  eq(list, [10, 9, 2, '10', 1]);
  eq(q.sort(['b', 'a', 'c'], { desc: true }), ['c', 'b', 'a']);
  eq(q.sort(['img12', 'img10', 'IMG2', 'img1'], { natural: true, ignoreCase: true }), ['img1', 'IMG2', 'img10', 'img12']);
  eq(q.sort(['b', 'A', 'c', 'B'], { ignoreCase: true }), ['A', 'b', 'B', 'c']);
  eq(q.sort(['10', '9', '100'], { numeric: true }), ['9', '10', '100']);
  const users = [{ n: 'C', age: 30 }, { n: 'A', age: 25 }, { n: 'B', age: 35 }];
  eq(q.sortBy(users, 'age').map((u) => u.n), ['A', 'C', 'B']);
  eq(q.sortBy(users, (u) => u.n, { desc: true }).map((u) => u.n), ['C', 'B', 'A']);
  eq(Object.keys(q.sortValues({ x: 3, y: 1, z: 2 })), ['y', 'z', 'x']);
  eq(Object.keys(q.sortKeys({ b: 1, c: 2, a: 3 })), ['a', 'b', 'c']);
  eq(Object.keys(q.sortKeys({ b: 1, c: 2, a: 3 }, { desc: true })), ['c', 'b', 'a']);
});

test('math on collections', () => {
  is(q.sum([1, 2, 3]), 6);
  is(q.sum(['1.5', 2]), 3.5);
  is(q.sum([{ p: 2 }, { p: 3 }], 'p'), 5);
  is(q.product([2, 3, 4]), 24);
  is(q.average([1, 2, 3, 4]), 2.5);
  is(q.average([{ p: 2 }, { p: 4 }], 'p'), 3);
  assert.ok(Number.isNaN(q.average([])));
  is(q.max([1, 5, 3]), 5);
  is(q.max(1, 5, 3), 5);
  is(q.min({ a: 4, b: 2 }), 2);
  eq(q.range(1, 5), [1, 2, 3, 4, 5]);
  eq(q.range(0, 10, 5), [0, 5, 10]);
  eq(q.range('a', 'e'), ['a', 'b', 'c', 'd', 'e']);
  eq(q.range(5, 1, 2), [5, 3, 1]);
  eq(q.range(0, 1, 0.25), [0, 0.25, 0.5, 0.75, 1]);
});

test('value checks', () => {
  for (const v of [null, undefined, '', [], {}, new Map(), new Set()]) is(q.isEmpty(v), true);
  for (const v of [0, false, ' ', '0', [0], { a: 1 }, NaN]) is(q.isEmpty(v), false);
  is(q.isBlank('  \n'), true);
  is(q.isBlank(' a '), false);
  is(q.isDefined(0, '', false), true);
  is(q.isDefined(1, null), false);
  is(q.isNumeric('42'), true);
  is(q.isNumeric(' 1.5'), true);
  is(q.isNumeric('1e5'), true);
  is(q.isNumeric('0x1A'), false);
  is(q.isNumeric(''), false);
  is(q.isNumeric(NaN), false);
  is(q.isPlain({}), true);
  is(q.isPlain(new Date()), false);
  is(q.isString('x'), true);
  is(q.isFunction(() => 1), true);
});

test('conversion', () => {
  is(q.toInt('42px'), 42);
  is(q.toInt('abc'), 0);
  is(q.toInt(4.9), 4);
  is(q.toInt(-4.9), -4);
  is(q.toInt('ff', 16), 255);
  is(q.toInt('0x1A', 0), 26);
  is(q.toInt('101', 2), 5);
  is(q.toFloat('12.5kg'), 12.5);
  is(q.toFloat('abc'), 0);
  for (const v of ['false', 'FALSE', '0', 'no', 'off', '', ' ', null, undefined, 0, NaN]) is(q.toBool(v), false, String(v));
  for (const v of ['true', '1', 'yes', 'on', 'x', 1, [], {}]) is(q.toBool(v), true, String(v));
  eq(q.toArray(null), []);
  eq(q.toArray(5), [5]);
  eq(q.toArray('ab'), ['ab']);
  eq(q.toArray({ a: 1 }), [1]);
  eq(q.toArray(new Set([1, 2])), [1, 2]);
});

test('number helpers', () => {
  is(q.round(2.5), 3);
  is(q.round(-2.5), -3);
  is(q.round(1.955, 2), 1.96);
  is(q.round(1.005, 2), 1.01);
  is(q.round(1234, -2), 1200);
  is(q.clamp(15, 0, 10), 10);
  is(q.clamp(-5, 0, 10), 0);
  is(q.intDiv(7, 2), 3);
  is(q.intDiv(-7, 2), -3);
  assert.throws(() => q.intDiv(1, 0), RangeError);
  is(q.percent(25, 200), 12.5);
  is(q.percent(1, 3), 33.33);
  is(q.percent(1, 0), 0);
  is(q.baseConvert('ff', 16, 2), '11111111');
  is(q.baseConvert('zz', 36, 10), '1295');
  is(q.baseConvert('123456789012345678901234567890', 10, 16), '18ee90ff6c373e0ee4e3f0ad2');
});

test('dates', () => {
  const d = new Date(2026, 11, 22, 9, 7, 3);
  is(q.formatDate(d, 'Y-m-d H:i:s'), '2026-12-22 09:07:03');
  is(q.formatDate(d, 'D, jS F Y g:i a'), 'Tue, 22nd December 2026 9:07 am');
  is(q.formatDate(d.getTime(), 'd/m/y'), '22/12/26');
  is(q.formatDate(d, '\\T\\o\\d\\a\\y \\i\\s l'), 'Today is Tuesday');
  is(q.formatDate(Date.UTC(2023, 10, 14, 22, 13, 20), 'c', { utc: true }), '2023-11-14T22:13:20+00:00');
  is(q.formatDate('2024-02-29T00:00:00Z', 'L t', { utc: true }), '1 29');
  assert.match(q.formatDate(), /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/);
  assert.throws(() => q.formatDate('not a date'), RangeError);
  assert.ok(Math.abs(q.unixTime() - Date.now() / 1000) < 2);
  eq(q.makeDate(2026, 12, 25), new Date(2026, 11, 25));
  eq(q.makeDate(2026, 13, 1), new Date(2027, 0, 1));
  is(q.isValidDate(2026, 2, 29), false);
  is(q.isValidDate(2028, 2, 29), true);
  is(q.isValidDate(2026, 13, 1), false);
  is(q.isLeapYear(2000), true);
  is(q.isLeapYear(1900), false);
  is(q.daysInMonth(2028, 2), 29);
  is(q.daysInMonth(2026, 4), 30);
  eq(q.addDays(new Date(2026, 11, 30), 3), new Date(2027, 0, 2));
  eq(q.addMonths(new Date(2026, 0, 31), 1), new Date(2026, 1, 28));
  eq(q.addMonths(new Date(2026, 0, 15), -1), new Date(2025, 11, 15));
  is(q.diffInDays(new Date(2026, 0, 1), new Date(2026, 2, 1)), 59);
  is(q.diffInDays(new Date(2026, 2, 1), new Date(2026, 0, 1)), -59);
  const now = new Date(2026, 5, 15, 12, 0, 0);
  is(q.timeAgo(new Date(now - 10 * 1000), now), 'just now');
  is(q.timeAgo(new Date(now - 5 * 60 * 1000), now), '5 minutes ago');
  is(q.timeAgo(new Date(now - 60 * 60 * 1000), now), '1 hour ago');
  is(q.timeAgo(new Date(now.getTime() + 2 * 86400 * 1000), now), 'in 2 days');
  is(q.timeAgo(new Date(2023, 5, 15), now), '3 years ago');
});

test('JSON helpers', () => {
  eq(q.parseJson('{"a":1}'), { a: 1 });
  is(q.parseJson('{bad'), null);
  eq(q.parseJson('{bad', {}), {});
  is(q.toJson({ a: 'x/y' }), '{"a":"x/y"}');
  is(q.toJson({ a: 1 }, { pretty: true }), '{\n  "a": 1\n}');
  const circ = {}; circ.self = circ;
  is(q.toJson(circ), undefined);
  is(q.isJson('[1]'), true);
  is(q.isJson('{a:1}'), false);
});

test('URL helpers', () => {
  is(q.toQueryString({ a: 1, tags: ['x', 'y'], user: { name: 'Bo Li' }, skip: null, ok: true }),
    'a=1&tags%5B0%5D=x&tags%5B1%5D=y&user%5Bname%5D=Bo%20Li&ok=1');
  eq(q.parseQuery('?a=1&tags[]=x&tags[]=y&user[name]=Bo+Li'), { a: '1', tags: ['x', 'y'], user: { name: 'Bo Li' } });
  eq(q.parseUrl('https://user:pw@example.com:8080/p?q=1#top'),
    { scheme: 'https', host: 'example.com', port: 8080, user: 'user', pass: 'pw', path: '/p', query: 'q=1', fragment: 'top' });
  eq(q.parseUrl('/path?x=1'), { path: '/path', query: 'x=1' });
});

test('encoding helpers', () => {
  is(q.base64Encode('héllo'), 'aMOpbGxv');
  is(q.base64Decode('aMOpbGxv'), 'héllo');
  is(q.base64Encode('??>>', { urlSafe: true }), 'Pz8-Pg');
  is(q.base64Decode('Pz8-Pg'), '??>>');
  is(q.toHex('abc'), '616263');
  is(q.fromHex('616263'), 'abc');
  is(q.fromHex('xyz'), null);
  is(q.crc32('The quick brown fox jumped over the lazy dog.'), 2191738434);
  is(q.md5('apple'), '1f3870be274f6c49b3e31a0c6728957f');
  is(q.sha1('apple'), 'd0be2dc421be4fcd0172e5afceea3970e2f3d940');
  is(q.hash('sha256', 'apple'), '3a7bd3e2360a3d29eea436fcfb7e44c735d117c42d1c1835420b6b9942dd4f1b');
});

// ---- regressions found in the 2026-12-24 audit

test('parseQuery cannot pollute Object.prototype', () => {
  for (const query of ['__proto__[polluted]=1', 'a[__proto__][polluted]=1', 'a[][__proto__][polluted]=1',
    '%5F_proto__[polluted]=1', 'constructor[prototype][polluted]=1', 'a[constructor][prototype][polluted]=1', '__proto__=1']) {
    const r = q.parseQuery(query);
    is({}.polluted, undefined, query);
    is(Object.getPrototypeOf(r), Object.prototype, query);
  }
  eq(q.parseQuery('__proto__[x]=1&ok=2'), { ok: '2' });
  eq(q.parseQuery('constructor=x&toString[a]=1'), { constructor: 'x', toString: { a: '1' } });
});

test('parseUrl finds the same host as new URL()', () => {
  for (const url of ['https://evil.com?@trusted.com', 'https://evil.com#@trusted.com', 'https://evil.com\\@trusted.com',
    'https://site.com?email=a@b.com', 'https://u:p@trusted.com:80@evil.com', 'https://x@trusted.com@evil.com',
    'https://trusted.com:80@evil.com/', 'https://user:pw@example.com:8080/p@q', 'https://example.com/a@b']) {
    is(q.parseUrl(url).host, new URL(url).hostname, url);
  }
});

test('invalid sizes throw instead of hanging', () => {
  for (const size of [0, -1, NaN]) {
    assert.throws(() => q.chunkString('abc', size), RangeError);
    assert.throws(() => q.wrap('abc def', size, { cut: true }), RangeError);
  }
});

test('randomInt handles large ranges and rejects bad ones', () => {
  for (const [lo, hi] of [[0, 2 ** 32], [0, Date.now()], [0, Number.MAX_SAFE_INTEGER], [-(2 ** 40), 2 ** 40], [5, 5]]) {
    for (let i = 0; i < 50; i++) { const n = q.randomInt(lo, hi); assert.ok(Number.isSafeInteger(n) && n >= lo && n <= hi); }
  }
  const seen = new Set();
  for (let i = 0; i < 1000; i++) seen.add(q.randomInt(1, 6));
  eq([...seen].sort(), [1, 2, 3, 4, 5, 6]);
  for (const args of [[2, 1], [1.5, 3], [1], [0, Infinity], [-Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER]]) {
    assert.throws(() => q.randomInt(...args), RangeError);
  }
});

test('round and formatNumber keep very large and very small numbers', () => {
  is(q.round(1e21), 1e21);
  is(q.round(-1e21, 2), -1e21);
  is(q.round(1.5e-7, 8), 1.5e-7);
  is(q.round(1.5e-7, 7), 2e-7);
  is(q.round(1.5e-7, 2), 0);
  is(q.round(1234567890123456), 1234567890123456);
  is(q.round(Number.MAX_SAFE_INTEGER), Number.MAX_SAFE_INTEGER);
  is(q.round(1.5, 400), 1.5);
  is(q.round(2.4999999999999996), 3); // float noise is still hidden
  is(q.formatNumber(12345678901234.56, 2), '12,345,678,901,234.56');
  is(q.formatNumber(1234567890123456), '1,234,567,890,123,456');
  is(q.formatNumber(-1e21, 2), '-1,000,000,000,000,000,000,000.00');
});

test('uniqueId never repeats within a process', () => {
  const ids = new Set();
  for (let i = 0; i < 100000; i++) ids.add(q.uniqueId());
  is(ids.size, 100000);
  for (const id of ids) assert.match(id, /^[0-9a-f]{13}$/);
});

test('dates sort by time', () => {
  const [a, b, c, d] = [new Date(2025, 5, 1), new Date(2026, 0, 2), new Date(2026, 0, 5), new Date(2026, 0, 7)];
  eq(q.sort([c, d, a, b]), [a, b, c, d]);
  eq(q.sort([c, d, a, b], { desc: true }), [d, c, b, a]);
  eq(q.sort([c, d, a, b], { numeric: true }), [a, b, c, d]);
  eq(q.sortBy([{ at: c }, { at: a }, { at: b }], 'at'), [{ at: a }, { at: b }, { at: c }]);
  eq(Object.keys(q.sortValues({ x: c, y: a, z: b })), ['y', 'z', 'x']);
  is(q.max([b, c, a]), c);
  is(q.min([b, c, a]), a);
  const before1970 = new Date(-1000);
  eq(q.sort([a, null, before1970]), [null, before1970, a]);
});

test('groupBy and countBy accept names that exist on every object', () => {
  const names = ['constructor', 'toString', '__proto__', 'constructor'];
  const counts = q.countBy(names);
  eq(Object.entries(counts), [['constructor', 2], ['toString', 1], ['__proto__', 1]]);
  eq(Object.entries(q.countBy(names.map((r) => ({ r })), 'r')), Object.entries(counts));
  const groups = q.groupBy(names, (v) => v);
  eq(Object.entries(groups), [['constructor', ['constructor', 'constructor']], ['toString', ['toString']], ['__proto__', ['__proto__']]]);
  is(Object.getPrototypeOf(groups), Object.prototype);
});

test('group type files list exactly the functions in that group', () => {
  const fs = require('node:fs');
  for (const g of ['string', 'array', 'value', 'date', 'encode']) {
    const types = fs.readFileSync(require.resolve(`../types/${g}.d.ts`), 'utf8');
    const listed = [.../^export \{\r?\n([^}]*)\}/m.exec(types)[1].matchAll(/\w+/g)].map((m) => m[0]);
    eq(listed, Object.keys(require(`../src/${g}`)), g);
  }
});

test('missing dates throw instead of meaning now', () => {
  for (const missing of [null, undefined]) {
    for (const fn of [() => q.formatDate(missing), () => q.formatDate(missing, 'Y'), () => q.addDays(missing, 1), () => q.addMonths(missing, 1),
      () => q.diffInDays(missing, new Date()), () => q.diffInDays(new Date(), missing), () => q.timeAgo(missing)]) assert.throws(fn, RangeError);
  }
  is(q.formatDate(0, 'Y', { utc: true }), '1970');
});

test('date-only strings mean that day in every time zone', () => {
  const { spawnSync } = require('node:child_process');
  const code = `const q = require(${JSON.stringify(require.resolve('..'))}); const f = 'Y-m-d H:i';
    console.log(JSON.stringify([new Date(0).getTimezoneOffset(), q.formatDate('2026-12-25', f), q.formatDate('2026-12', f), q.formatDate('2026', f),
      q.formatDate('2026-12-25', f, { utc: true }), q.diffInDays('2026-12-25', q.makeDate(2026, 12, 25)), q.formatDate(q.addDays('2026-12-25', 7), f)]))`;
  for (const [TZ, offset] of [['America/New_York', 300], ['Asia/Kolkata', -330], ['UTC', 0]]) {
    const r = spawnSync(process.execPath, ['-e', code], { env: { ...process.env, TZ }, encoding: 'utf8' });
    eq(JSON.parse(r.stdout), [offset, '2026-12-25 00:00', '2026-12-01 00:00', '2026-01-01 00:00', '2026-12-25 00:00', 0, '2027-01-01 00:00'], TZ);
  }
  assert.throws(() => q.formatDate('2026-02-30'), RangeError);
  assert.throws(() => q.formatDate('2026-13-01'), RangeError);
  is(q.formatDate('0050-03-04', 'Y-m-d'), '0050-03-04');
});

test('merge and mergeDeep ignore __proto__ keys', () => {
  const evil = () => JSON.parse('{"__proto__":{"isAdmin":true},"a":{"__proto__":{"isAdmin":true},"b":1}}');
  for (const r of [q.merge({}, evil()), q.mergeDeep({}, evil()), q.mergeDeep({ a: { c: 2 } }, evil())]) {
    is(r.isAdmin, undefined);
    is(Object.getPrototypeOf(r), Object.prototype);
  }
  is(q.mergeDeep({}, evil()).a.isAdmin, undefined);
  is({}.isAdmin, undefined);
  eq(q.merge({ a: 1 }, null, undefined, ['x']), { 0: 'x', a: 1 });
});

test('parseQuery handles long and deep input', () => {
  const started = Date.now();
  is(q.parseQuery('a[]=1&'.repeat(50000)).a.length, 50000);
  assert.ok(Date.now() - started < 5000);
  let node = q.parseQuery('a' + '[x]'.repeat(20000) + '=1').a;
  let depth = 0;
  while (typeof node === 'object') { node = node.x; depth++; }
  is(depth, 20000);
  eq(q.parseQuery('a[5]=x&a[]=y&b[1]=q&b[0]=p&c[][]=1&c[][]=2'), { a: { 5: 'x', 6: 'y' }, b: ['p', 'q'], c: [['1'], ['2']] });
});

test('mixed lists sort the same from any starting order', () => {
  const sorted = [null, false, true, -Infinity, -5, 9, '10', 100, Infinity, '', '1a', '9a', 'b'];
  for (let i = 0; i < 200; i++) eq(q.sort(q.shuffle(sorted)), sorted);
});

test('timeAgo counts completed units', () => {
  const now = new Date(2026, 11, 1);
  const ago = (days) => q.timeAgo(new Date(now - days * 864e5), now);
  eq([18 / 24, 1.5 / 24, 5.3, 23, 30, 31, 274, 364, 365, 548].map(ago), ['18 hours ago', '1 hour ago', '5 days ago', '3 weeks ago',
    '4 weeks ago', '1 month ago', '9 months ago', '11 months ago', '1 year ago', '1 year ago']);
  is(q.timeAgo(new Date(now - 59000), now), 'just now');
});

test('slugify keeps other alphabets', () => {
  is(q.slugify('Straße Łódź Øre'), 'strasse-lodz-ore');
  is(q.slugify('Привет, мир! Й'), 'привет-мир-й');
  is(q.slugify('हिन्दी भाषा'), 'हिन्दी-भाषा');
  is(q.slugify('日本 2026'), '日本-2026');
  is(q.slugify('I ❤️ JS 👨‍👩‍👧'), 'i-js');
  is(q.slugify('İstanbul'), 'istanbul');
  eq(['b', 'd', '$&', ''].map((x) => q.slugify('2026 plan 7', x)), ['2026bplanb7', '2026dpland7', '2026$&plan$&7', '2026plan7']);
});

test('query strings keep names and values', () => {
  eq(q.parseQuery('utm.source=x&first name=y'), { 'utm.source': 'x', 'first name': 'y' });
  const data = { 'a.b': '12.345678901234567', n: ['1', '2'] };
  eq(q.parseQuery(q.toQueryString(data)), data);
  is(q.toQueryString({ lat: 12.345678901234567, at: new Date(0) }), 'lat=12.345678901234567&at=1970-01-01T00%3A00%3A00.000Z');
  is(q.toQueryString({ a: new Set([1]), b: new Map([['x', 2]]) }), 'a%5B0%5D=1&b%5Bx%5D=2');
});

test('format handles large numbers and rounds like formatNumber', () => {
  is(q.format('%x %X %o %b', 2 ** 32, 255, 2 ** 33, 2 ** 32), `100000000 FF 100000000000 1${'0'.repeat(32)}`);
  is(q.format('%x %d', -1, -7), 'ffffffff -7');
  is(q.format('%d %d', 1e21, 2n ** 70n), '1000000000000000000000 1180591620717411303424');
  is(q.format('%.2f', 1.005), q.formatNumber(1.005, 2));
  is(q.format('%c', 0x1f600), '😀');
  assert.throws(() => q.format('100% sure'), /format\(\)/);
});

test('baseConvert rejects digits outside the base', () => {
  is(q.baseConvert('-ff', 16, 10), '-255');
  is(q.baseConvert('0xFF', 16, 10), '255');
  is(q.baseConvert(1e21, 10, 10), '1000000000000000000000');
  for (const args of [['12', 2, 10], ['1.5', 10, 2], ['', 10, 2], ['1', 10, 37]]) assert.throws(() => q.baseConvert(...args), RangeError);
});

test('hashing takes text or bytes, not objects', () => {
  const bytes = Buffer.from([255, 254]);
  is(q.md5(bytes), require('node:crypto').createHash('md5').update(bytes).digest('hex'));
  is(q.toHex(new Uint8Array([255, 1])), 'ff01');
  is(q.base64Encode(bytes), '//4=');
  for (const fn of [q.md5, q.sha1, q.crc32, q.toHex, q.base64Encode, (x) => q.hash('sha256', x)]) {
    for (const bad of [{ a: 1 }, [1], new Map()]) assert.throws(() => fn(bad), TypeError);
  }
});

test('unique and friends compare objects by content', () => {
  class P { constructor(x) { this.x = x; } }
  const p = Promise.resolve();
  is(q.unique([new Map([[1, 1]]), new Map([[2, 2]]), new Set([1]), new Set([2]), /a/, /b/, new P(1), new P(2), { x: 1 }, {}, []]).length, 11);
  is(q.unique([new Map([[1, { a: 1 }]]), new Map([[1, { a: 1 }]])]).length, 1);
  is(q.unique([new P(1), new P(1)]).length, 1);
  is(q.unique([{ a: 1, b: 2 }, { b: 2, a: 1 }]).length, 1);
  is(q.unique([new Date(5), new Date(5), new Date(6), new Date(5).toISOString()]).length, 3);
  is(q.unique([p, p, Promise.resolve()]).length, 2);
  is(q.unique([{ a: 1n }, { a: 1 }, { a: '1' }]).length, 3);
  const loop = { a: 1 }; loop.self = loop;
  is(q.unique([loop, loop]).length, 1);
  eq(q.difference([new Set([1]), 1], [new Set([2]), '1']), [new Set([1]), 1]);
});

test('Maps and Sets work as collections', () => {
  const m = new Map([['a', 1], ['b', 2]]);
  const st = new Set([3, 1, 2]);
  eq([q.size(m), q.size(st), q.values(m), q.keys(st), q.first(st), q.lastKey(m)], [2, 3, [1, 2], [0, 1, 2], 3, 'b']);
  eq(q.map(m, (v) => v * 2), { a: 2, b: 4 });
  eq(q.map(st, (v) => v * 2), [6, 2, 4]);
  eq(q.filter(st, (v) => v > 1), [3, 2]);
  eq([q.pick(m, ['a']), q.omit(m, ['a']), q.merge(m, { c: 3 }), q.mergeDeep({ a: 0 }, m)], [{ a: 1 }, { b: 2 }, { a: 1, b: 2, c: 3 }, { a: 1, b: 2 }]);
  eq([q.chunk(st, 2), q.chunk(m, 1)], [[[3, 1], [2]], [{ a: 1 }, { b: 2 }]]);
  eq([q.sort(st), q.max(st), q.min(m), q.sum(m), q.hasKey(m, 'a'), q.isList(st), q.isList(m)], [[1, 2, 3], 3, 1, 3, true, true, false]);
  assert.throws(() => q.values(new Map([[{}, 1]])), TypeError);
});

test('object builders accept a __proto__ key', () => {
  for (const r of [q.keyBy([{ id: '__proto__', x: 1 }], 'id'), q.zipObject(['__proto__'], [{ x: 1 }]), q.fromKeys(['__proto__'], { x: 1 }),
    q.pluck([{ id: '__proto__', x: 1 }], null, 'id'), q.pick(JSON.parse('{"__proto__":{"x":1}}'), ['__proto__'])]) {
    is(Object.getPrototypeOf(r), Object.prototype);
    is(r.x, undefined);
    eq(Object.keys(r), ['__proto__']);
  }
});

test('stripTags removes unclosed tags', () => {
  is(q.stripTags('hi <img src=x onerror=alert(1) '), 'hi ');
  is(q.stripTags('hi <!-- x'), 'hi ');
  is(q.stripTags('1 < 2 and 3 > 2'), '1 < 2 and 3 > 2');
});

test('similarity is fast and unchanged', () => {
  const started = Date.now();
  is(q.similarity('a'.repeat(3000), 'a'.repeat(2999) + 'b'), (2999 * 200) / 6000);
  assert.ok(Date.now() - started < 3000);
  is(q.similarity('', ''), 0);
});

test('small fixes', () => {
  eq([q.truncate('Hello world', 2), q.truncate('abc😀def', 7), q.truncate('Hello', 0)], ['He', 'abc...', '']);
  eq([q.length('e\u0301'), q.length('👨‍👩‍👧'), q.length('🇮🇳'), q.length('é\r\n')], [1, 1, 1, 3]);
  is(q.reverse('a👨‍👩‍👧b'), 'b👨‍👩‍👧a');
  eq(Array.from(q.shuffle('😀ab')).sort(), ['a', 'b', '😀']);
  is(q.randomString(4, '😀'), '😀😀😀😀');
  assert.throws(() => q.randomString(4, ''), RangeError);
  is(q.keyOf([1, NaN], NaN), 1);
  eq([q.hasKey(['x'], ''), q.hasKey(['x'], null), q.hasKey(['x'], '0'), q.hasKey(['x'], '1.0')], [false, false, true, false]);
  for (const size of [undefined, 0, 1.5, NaN]) assert.throws(() => q.chunk([1, 2], size), RangeError);
  eq([q.formatBytes(1048575), q.formatBytes(1023), q.formatBytes(-1048575)], ['1 MB', '1023 B', '-1 MB']);
  eq([q.makeDate(50, 1, 1).getFullYear(), q.makeDate(1950, 1, 1).getFullYear(), q.daysInMonth(2028, 2)], [50, 1950, 29]);
  is(q.trim('\u00a0\ufeffhi\u2003'), 'hi');
  is(q.unescapeHtml('&#x27;&#39;&#x2F;&amp;lt;&#99999999;'), "''/&lt;&#99999999;");
  eq([q.get({}, 'constructor.name', 'no'), q.get({}, '__proto__', 'no'), q.get({ constructor: 1 }, 'constructor'), q.get('abc', 'length')], ['no', 'no', 1, 3]);
  is(q.get(new (class { get full() { return 'x'; } })(), 'full'), 'x');
  eq(q.countBy([true, false, true, null]), { true: 2, false: 1, null: 1 });
  is(q.trim(0.1 + 0.2), '0.30000000000000004');
  const list = [1];
  assert.notStrictEqual(q.toArray(list), list);
  eq([q.soundex('Ashcraft'), q.soundex('Pfister'), q.soundex('Tymczak'), q.soundex('Honeyman')], ['A261', 'P236', 'T522', 'H555']);
  for (const [fn, name] of [[() => q.pad('a', 3, ''), 'pad'], [() => q.max([]), 'max'], [() => q.countOf('a', ''), 'countOf'], [() => q.split('a', ''), 'split'],
    [() => q.zipObject([1], []), 'zipObject'], [() => q.size(5), 'size']]) assert.throws(fn, new RegExp(`^\\w*Error: ${name}\\(\\)`));
});

test('parseUrl finds the host in disguised links', () => {
  for (const u of ['/\\evil.com', '//evil.com', '\\\\evil.com', '///evil.com', 'https:/\\evil.com/x', 'https:///evil.com', 'https:evil.com', ' https://evil.com', '\x01https://evil.com', 'ht\ntps://ev\til.com']) {
    is(q.parseUrl(u).host, 'evil.com', JSON.stringify(u));
  }
  is(q.parseUrl('https://evil.com\\@good.com').host, 'evil.com');
  is(q.parseUrl(' java\tscript:alert(1)').scheme, 'javascript');
  is(q.parseUrl('https://a.com:80abc/'), null);
  eq(q.parseUrl('file:///C:/x'), { scheme: 'file', path: '/C:/x' });
  eq(q.parseUrl('/a//b?x=\\y'), { path: '/a//b', query: 'x=\\y' });
  eq(q.parseUrl('mailto:a\\b@c.d'), { scheme: 'mailto', path: 'a\\b@c.d' });
});

test('hostile text stays fast', () => {
  const started = Date.now();
  for (const fn of [q.camelCase, q.pascalCase, q.snakeCase, q.kebabCase]) fn('A'.repeat(200000));
  for (const part of ['<a', '<!--', '<?', '<']) q.stripTags(part.repeat(100000) + 'b>'.repeat(50000));
  let shared = { v: 1 };
  for (let i = 0; i < 60; i++) shared = { l: shared, r: shared };
  is(q.unique([shared, shared]).length, 1);
  const a = Array.from({ length: 1500 }, (_, i) => String.fromCharCode(300 + i)).join('');
  is(q.similarity(a, Array.from(a, (c, i) => (i % 2 ? c : '-')).join('')), 50);
  assert.ok(Date.now() - started < 5000);
  assert.throws(() => q.range(0, Infinity), RangeError);
  assert.throws(() => q.randomString(Infinity), RangeError);
});

test('case functions split words in every alphabet and drop punctuation', () => {
  eq(['XMLHttpRequest', 'hello – world', 'приветМир', 'a × “b”', 'user2Name'].map((x) => q.kebabCase(x)), ['xml-http-request', 'hello-world', 'привет-мир', 'a-b', 'user2-name']);
});

test('date arithmetic accepts numbers as text', () => {
  const d = new Date(2026, 11, 25);
  is(q.formatDate(q.addDays(d, '7'), 'Y-m-d'), '2027-01-01');
  is(q.formatDate(q.addMonths(d, '1'), 'Y-m-d'), '2027-01-25');
  is(q.daysInMonth(2026, '2'), 28);
  for (const bad of [undefined, null, '', 'x', NaN]) {
    assert.throws(() => q.addDays(d, bad), RangeError);
    assert.throws(() => q.addMonths(d, bad), RangeError);
  }
});

test('dates must be full dates', () => {
  for (const bad of ['order 7', '5', '12/25', 'hello 1', 'item 2026', '25 December', '2026-02-30T10:00', true]) assert.throws(() => q.formatDate(bad), RangeError, String(bad));
  for (const good of ['December 25, 2026', '25 Dec 2026', '12/25/2026', '12/25/26', 'Fri, 25 Dec 2026 00:00:00', '2026-12-25T00:00:00', '2026/12/25', String(new Date(2026, 11, 25))]) {
    is(q.formatDate(good, 'Y-m-d'), '2026-12-25', good);
  }
  is(q.formatDate('Fri, 25 Dec 2026 10:00:00 GMT', 'c', { utc: true }), '2026-12-25T10:00:00+00:00');
  is(q.formatDate('2026-12-25T10:00:00.123+05:30', 'H:i', { utc: true }), '04:30');
  is(q.daysInMonth(0, 2), 29);
  is(q.diffInDays(q.makeDate(50, 1, 1), q.makeDate(150, 1, 1)), 36524);
  eq([q.formatDate(new Date(2026, 0, 1, 11, 59), 'a A g'), q.formatDate(new Date(2026, 0, 1, 12), 'a A g'), q.formatDate(new Date(2026, 0, 1), 'a A g')], ['am AM 11', 'pm PM 12', 'am AM 12']);
});

test('Maps and Sets inside data', () => {
  const data = { users: new Map([['bo', { tags: new Set(['x', 'y']) }], [7, 'seven']]) };
  eq([q.get(data, 'users.bo.tags.1'), q.get(data, 'users.7'), q.get(data, 'users.size', 'no')], ['y', 'seven', 'no']);
  is(q.size([1, new Set([2, new Map([[{}, 3]])])], { deep: true }), 5);
  const seen = [];
  q.eachDeep([1, new Set([2]), new Map([['a', 3]])], (v) => { seen.push(v); });
  eq(seen, [1, 2, 3]);
  eq(q.shuffle(new Set([1, 2, 3])).sort(), [1, 2, 3]);
  is(q.replaceMap('ab', new Map([['a', 'b'], ['b', 'a']])), 'ba');
  eq(q.omit({ a: 1, b: 2 }, new Set(['a'])), { b: 2 });
  eq(q.pick({ ab: 1, a: 2 }, 'ab'), { ab: 1 });
});

test('unique handles loops, bytes and shared parts', () => {
  const ring = (n) => { const x = { n, kids: [{ m: 1 }, { m: 2 }] }; x.kids.forEach((k) => { k.up = x; }); return x; };
  is(q.unique([ring(1), ring(1), ring(2)]).length, 2);
  is(q.unique([new Uint8Array([1]), new Uint8Array([1]), new Uint8Array([2])]).length, 2);
  is(q.unique([[1, 2], [[1], 2], { 0: 1, 1: 2 }, '[1,2]', '#0', '#1']).length, 6);
});

test('numbers that are not finite', () => {
  eq([q.formatNumber(NaN, 2), q.formatNumber(Infinity, 2), q.formatNumber(-Infinity)], ['NaN', 'Infinity', '-Infinity']);
  eq(q.sort([3, NaN, 1, 2], { numeric: true }), [1, 2, 3, NaN]);
  assert.throws(() => q.format('%c', NaN), /format\(\): %c/);
});

test('range with small and uneven steps', () => {
  eq(q.range(0, 1e-6, 2.5e-7), [0, 2.5e-7, 5e-7, 7.5e-7, 1e-6]);
  eq(q.range(1, 0, 0.25), [1, 0.75, 0.5, 0.25, 0]);
  eq([q.range(0, 1, 0.3), q.range(3, 3), q.range('a', 'g', 2)], [[0, 0.3, 0.6, 0.9], [3], ['a', 'c', 'e', 'g']]);
});

test('odd encodings', () => {
  eq(q.parseQuery('a=%ff%20%E2%9C%93&b=%E9'), { a: 'ÿ ✓', b: 'é' });
  is(q.toQueryString({ a: 1, d: new Date(NaN) }), 'a=1');
  is(q.base64Decode(null), '');
  is(q.unescapeHtml('&#55357;&#x1F600;'), '&#55357;😀');
  is(q.trim('😀hi😀', '😁'), '😀hi😀');
  is(q.trim('😀hi😁😀', '😀'), 'hi😁');
  const r = q.replace(JSON.parse('{"__proto__":{"admin":"x"}}'), 'x', 'y');
  is(r.admin, undefined);
});

test('loose contains', () => {
  const pairs = [['2', 2, true], [0, '', false], [0, false, true], [null, false, true], [null, '', true], ['a', 0, false], ['1e1', '10', true], ['', null, true],
    ['x', null, false], [[1, '2'], ['1', 2], true], [[1], [1, 2], false], [[], false, true], [{ a: 1 }, { b: 1 }, false], ['0', false, true], ['a', true, true], [{}, false, true]];
  for (const [a, b, want] of pairs) is(q.contains([a], b, { loose: true }), want, JSON.stringify([a, b]));
});

test('shuffle and sample are fair', () => {
  for (const pickOne of [() => q.shuffle([0, 1, 2])[0], () => q.shuffle([0, 1, 2])[2], () => q.sample([0, 1, 2]), () => q.sample([0, 1, 2], 1)[0], () => Number(q.shuffle('012')[0])]) {
    const counts = [0, 0, 0];
    for (let i = 0; i < 6000; i++) counts[pickOne()]++;
    for (const n of counts) assert.ok(n > 1700 && n < 2300, String(counts));
  }
  eq(q.sample([1, 2, 3], 3).sort(), [1, 2, 3]);
});

test('numeric arguments can be text', () => {
  eq([q.splice('hello', '1', '2', 'X'), q.splice('hello', '-3', '1', 'X'), q.charSlice('hello', '1', '2'), q.charSlice('hello', '-3', '2')], ['hXlo', 'heXlo', 'el', 'll']);
  eq([q.chunk([1, 2, 3], '2'), q.chunkString('abc', '2')], [[[1, 2], [3]], ['ab', 'c']]);
  for (let i = 0; i < 50; i++) assert.ok([1, 2, 3].includes(q.randomInt('1', '3')));
  eq([q.baseConvert('ff', '16', '2'), q.toInt('0xff', '16'), q.isValidDate('2026', '2', '28'), q.isValidDate('2026', '2', '29')], ['11111111', 255, true, false]);
  is(q.round(1.55e-7, '8'), 1.6e-7);
  assert.throws(() => q.chunk([1], 'x'), RangeError);
  assert.throws(() => q.randomInt('a', 3), RangeError);
});

test('mergeDeep keeps class settings and objects from other contexts', () => {
  class Settings { constructor() { this.debug = true; this.log = { level: 2 }; } }
  const foreign = require('node:vm').runInNewContext('({ debug: true, log: { level: 3 } })');
  eq(q.mergeDeep({ debug: false, log: { level: 1, file: 'a' } }, new Settings()), { debug: true, log: { level: 2, file: 'a' } });
  eq(q.mergeDeep({ log: { file: 'a' } }, foreign), { debug: true, log: { level: 3, file: 'a' } });
  eq([q.size(foreign), q.isPlain(foreign), q.isEmpty(require('node:vm').runInNewContext('({})'))], [2, true, true]);
  const s = new Settings();
  is(q.mergeDeep({ s: { a: 1 } }, { s }).s, s);
  eq([q.isPlain(s), q.isPlain(Object.create({})), q.isPlain(Object.create(Object.create(null)))], [false, false, false]);
  eq(q.mergeDeep({ a: 1 }, null, undefined, [5]), { a: 1 });
  is(q.toQueryString({ s }), 's%5Bdebug%5D=1&s%5Blog%5D%5Blevel%5D=2');
});

test('thousands commas', () => {
  is(q.sum(['1,000', '2,000']), 3000);
  is(q.formatNumber('1,234.5', 1), '1,234.5');
  eq(['1,234.5kg', '-1,234', '12,34,567', '1,234,567.89', '1,5', '1,2345', '1,234,5', '1234,567', ',5', '1,000e3'].map(q.toFloat), [1234.5, -1234, 1234567, 1234567.89, 1, 1, 1, 1234, 0, 1000000]);
  is(q.toInt('1,999.9'), 1999);
  is(q.isNumeric('1,000'), false);
});

test('lists and objects as text', () => {
  eq([q.escapeHtml(['<a>', null, 2]), q.format('%s', [1, 2]), q.format('%s', { a: 1 }), q.escapeHtml([[1], 2]), q.capitalize(new Set(['a', 'b'])), q.trim([])], ['&lt;a&gt;,,2', '1,2', '{"a":1}', '[[1],2]', 'A,b', '']);
  const loop = { a: 1 }; loop.loop = loop;
  is(q.format('%s', loop), '[object Object]');
  is(q.trim(new URL('https://a.com/')), 'https://a.com/');
  eq([q.isJson({ a: 1 }), q.isJson([1]), q.isJson('{"a":1}')], [false, false, true]);
});

test('lists with empty slots', () => {
  const gap = [, 1]; // eslint-disable-line no-sparse-arrays
  is(q.find(gap, (v) => v), 1);
  eq([q.groupBy(gap, (v) => v), q.countBy(gap), q.keyBy(gap, (v) => v)], [{ undefined: [undefined], 1: [1] }, { undefined: 1, 1: 1 }, { undefined, 1: 1 }]);
  let n = 0; q.each(gap, () => { n++; });
  is(n, 2);
  eq(q.map(Array(2), (v, i) => i), [0, 1]);
  eq([q.contains(gap, undefined), q.keyOf(gap, undefined), q.sum(gap)], [true, 0, 1]);
});

test('large whole numbers keep every digit', () => {
  eq([q.formatNumber('12345678901234567890'), q.formatNumber(-12345678901234567890n, 2), q.formatNumber('9007199254740993'), q.formatNumber('12,345,678,901,234,567,891'), q.formatNumber(10n, 1), q.formatNumber('9'.repeat(400)).length],
    ['12,345,678,901,234,567,890', '-12,345,678,901,234,567,890.00', '9,007,199,254,740,993', '12,345,678,901,234,567,891', '10.0', 533]);
});

test('text search, version numbers and line separators', () => {
  eq([q.contains('hello', 'ell'), q.contains('hello', 'x'), q.contains(['hello'], 'ell'), q.contains('a1b', 1)], [true, false, false, true]);
  for (const bad of ['1.2.3', '99999', '10.20.30']) assert.throws(() => q.formatDate(bad), RangeError, bad);
  is(q.formatDate('12.25.2026', 'Y-m-d'), '2026-12-25');
  is(q.formatDate('+012026-01-01T00:00:00Z', 'Y', { utc: true }), '12026');
  eq(q.parseUrl('https://a.com/#x\u2028y'), { scheme: 'https', host: 'a.com', path: '/', fragment: 'x\u2028y' });
});

test('edges the earlier tests missed', () => {
  eq([q.isValidDate(2026, 13, 1), q.isValidDate(2026, 0, 1), q.isValidDate(2026, 1, 0), q.isValidDate(2026, 1, 31), q.isValidDate(2026, 12, 31), q.isValidDate(2026, 1, 32), q.isValidDate(0, 1, 1), q.isValidDate(1, 1, 1), q.isValidDate(2026, 1.5, 1), q.isValidDate(2026, 1, 1.5)],
    [false, false, false, true, true, false, false, true, false, false]);
  eq([q.formatBytes(1024 ** 5), q.formatBytes(1024 ** 6), q.formatBytes(1024 ** 5 - 1), q.formatBytes(1024)], ['1 PB', '1024 PB', '1 PB', '1 KB']);
  is(q.isDefined(), false);
  eq([1900, 2000, 2024, 2026, 2100].map(q.isLeapYear), [false, true, true, false, false]);
  eq([q.take([1, 2], 0), q.padList([1], 0, 9), q.padList([1], 1, 9)], [[], [1], [1]]);
  eq([q.isNumeric(1n), q.splice('abc', 3, 0, 'd'), q.charSlice('abc', 3), q.charSlice('abc', 0, 0), q.charSlice('abc', 0, -1)], [true, 'abcd', '', '', 'ab']);
  eq([q.format('%u', 5), q.format('%u', -1), q.format('%+.1f', 0), q.format('%3s', 'abc'), q.format('%2s', 'abc')], ['5', '18446744073709551615', '+0.0', 'abc', 'abc']);
  assert.throws(() => q.wrap('abc', 0, { cut: true }), RangeError);
  for (const [a, b] of [[1, 2], [37, 2], [2, 1], [2, 37], [2.5, 2]]) assert.throws(() => q.baseConvert('1', a, b), /whole numbers from 2 to 36/);
  assert.throws(() => q.chunkString('abc', 1.5), RangeError);
  eq([q.toInt('0b101', 2), q.toInt('0o17', 8), q.unescapeHtml('&#0;&#1114111;')], [5, 15, '&#0;\u{10ffff}']);
  const [from, at, to] = [Date.now(), q.unixTime(), Date.now()];
  assert.ok(at >= Math.floor(from / 1000) && at <= Math.floor(to / 1000));
  is(q.formatDate(new Date(1999), 'U', { utc: true }), '1');
  is(q.trim('a..', '.'), 'a');
  is(q.parseUrl('  /a  ').path, '/a');
  const offsets = require('node:child_process').execFileSync(process.execPath, ['-e', `const q=require(${JSON.stringify(require.resolve('../src/index.js'))});console.log([6,0].map((m)=>q.formatDate(new Date(2026,m,1),'I P O T p e Z')).join('|'))`], { env: { ...process.env, TZ: 'America/St_Johns' }, encoding: 'utf8' }).trim();
  is(offsets, '1 -02:30 -0230 -02:30 -02:30 America/St_Johns -9000|0 -03:30 -0330 -03:30 -03:30 America/St_Johns -12600');
});

test('fix 4.1: dates from huge texts fail fast', () => {
  const start = Date.now();
  for (const fn of [q.formatDate, q.timeAgo, (d) => q.addDays(d, 1)]) assert.throws(() => fn('1'.repeat(100000)), (e) => e instanceof RangeError && e.message.length < 200);
  assert.ok(Date.now() - start < 1000);
  is(q.formatDate(new Date(2026, 11, 25, 10).toString()), '2026-12-25 10:00:00');
});

test('fix 4.2: formatNumber is quick on huge numbers', () => {
  const start = Date.now();
  is(q.formatNumber('1'.repeat(100000)).length, 133333);
  assert.ok(Date.now() - start < 1000);
  eq([q.formatNumber('00012345678901234567890'), q.formatNumber('-12345678901234567890', 1), q.formatNumber(1234567, 0, '.', '$&'), q.formatNumber(123), q.formatNumber('+0')],
    ['12,345,678,901,234,567,890', '-12,345,678,901,234,567,890.0', '1$&234$&567', '123', '0']);
});

test('fix 4.3: a missing search text is never found', () => {
  eq([q.contains('hello', undefined), q.contains('hello', null), q.containsIgnoreCase('hello', undefined), q.containsIgnoreCase('hello', null)], [false, false, false, false]);
  eq([q.contains('hello', ''), q.contains([null], null), q.containsIgnoreCase('hello', 'ELL')], [true, true, true]);
});

test('fix 4.4: thousands commas compare as numbers', () => {
  eq([q.max(['1,000', '2000']), q.min(['1,000', '2000']), q.max(['1,000', 999]), q.formatBytes('1,536'), q.clamp(1500, '1,000', '1,200')], ['2000', '1,000', '1,000', '1.5 KB', 1200]);
  eq(q.sort(['1,000', '200', '3000', '1,5', 'a,b']), ['200', '1,000', '3000', '1,5', 'a,b']);
});

test('fix 4.5: unique is quick on linked objects', () => {
  const start = Date.now();
  const root = { kids: [] };
  for (let i = 0; i < 4000; i++) root.kids.push({ i: i % 2000, up: root });
  is(q.unique(root.kids).length, 2000);
  const ring = (n, mark) => { const all = Array.from({ length: n }, (_, i) => ({ i: i ? 0 : mark })); all.forEach((x, i) => { x.a = all[(i + 1) % n]; x.b = new Set([all[(i + 2) % n], 1]); }); return all[0]; };
  is(q.unique([ring(40, 1), ring(40, 2), ring(40, 1)]).length, 2);
  assert.ok(Date.now() - start < 3000);
  const self = { n: 1 }; self.me = self;
  is(q.unique([self, { n: 1, me: self }, { n: 2, me: self }]).length, 2);
});

test('fix 4.6: impossible days throw in every date format', () => {
  for (const bad of ['2026/02/30', '2/30/2026', '02-30-26', 'Feb 30 2026', '31 April 2026', 'April 31, 2026 10:00 PM', '2/29/2026 23:00:00 -0800']) assert.throws(() => q.formatDate(bad), RangeError, bad);
  for (const [text, day] of [['2028/02/29', '2028-02-29'], ['Dec 2026', '2026-12-01'], ['2026-12', '2026-12-01'], ['Dec-25-2026', '2026-12-25'], ['Friday, 25 Dec 2026', '2026-12-25'], ['2026/3', '2026-03-01']]) is(q.formatDate(text, 'Y-m-d'), day, text);
  is(q.formatDate('Fri, 01 Jan 2027 00:30:00 +1200', 'Y-m-d', { utc: true }), '2026-12-31');
});

test('fix 4.7: patterns throw instead of never matching', () => {
  for (const fn of [() => q.replace('abc', /b/g, 'x'), () => q.replace('abc', ['a', /b/], 'x'), () => q.split('abc', /b/), () => q.countOf('abc', /b/)]) assert.throws(fn, /plain text, not a pattern/);
});

test('fix 4.8: sum, product and average need a list', () => {
  for (const fn of [q.sum, q.product, q.average]) for (const bad of ['123', 5, null, undefined]) assert.throws(() => fn(bad), /expects a list/);
  eq([q.sum(new Set([1, 2])), q.product({ a: 2, b: 3 }), q.average(new Map([['a', 4]]))], [3, 6, 4]);
});

test('fix 4.9: format writes true and false', () => {
  is(q.format('%s %s %5s', true, false, true), 'true false  true');
});

test('fix 4.10: time zones with a fraction of a minute', () => {
  class Old extends Date { getTimezoneOffset() { return -353.46666666666664; } } // what browsers give for India before 1906
  is(q.formatDate(new Old(0), 'P O Z'), '+05:53 +0553 21180');
});

test('fix 4.11: Map, Set, Date and bytes from another window', () => {
  const [map, none, set, date, bytes, pattern] = require('node:vm').runInNewContext('[new Map([["a", 1]]), new Map(), new Set([1, 1, 2]), new Date(0), new Uint8Array([104, 105]).buffer, /b/]');
  eq([q.size(map), q.isEmpty(none), q.isEmpty(map), q.sum(set), q.get(map, 'a'), q.toQueryString({ date }), q.base64Encode(bytes)], [1, true, false, 3, 1, 'date=1970-01-01T00%3A00%3A00.000Z', 'aGk=']);
  eq([q.filter(set, (v) => v > 1), q.unique([map, new Map([['a', 1]])]).length, q.max([date, new Date(-5)]).getTime(), q.formatDate(date, 'Y', { utc: true })], [[2], 1, 0, '1970']);
  assert.throws(() => q.split('abc', pattern), /not a pattern/);
  is(q.isEmpty({ [Symbol.toStringTag]: 'Map', a: 1 }), false);
});

test('objects that contain themselves', () => {
  const loop = { a: 1, list: [2] }; loop.self = loop; loop.list.push(loop);
  is(q.size(loop, { deep: true }), 5);
  const map = new Map([['a', 1]]); map.set('self', map);
  const set = new Set([1]); set.add(set);
  eq([q.size(map, { deep: true }), q.size(set, { deep: true })], [2, 2]);
  const seen = [];
  for (const c of [loop, map, set]) q.eachDeep(c, (v) => { seen.push(v); });
  eq(seen, [1, 2, 1, 1]);
  const other = { b: 2, self: { c: 3 } }; other.self.up = other;
  const merged = q.mergeDeep(loop, other);
  eq([merged.a, merged.b, merged.self.c], [1, 2, 3]);
  is(merged.self.up, other);
  is(q.mergeDeep(loop).self, loop);
  eq(Object.keys(loop), ['a', 'list', 'self']);
  const shared = { n: 1 }; // used twice, but not a loop
  is(q.size([shared, shared], { deep: true }), 4);
  const copy = q.mergeDeep({ x: shared, y: { z: shared } });
  eq(copy, { x: { n: 1 }, y: { z: { n: 1 } } });
  assert.notStrictEqual(copy.y.z, shared);
});

test('toQueryString skips links back to an outer object', () => {
  const loop = { a: 1, list: [2], in: {} }; loop.self = loop; loop.list.push(loop.list); loop.in.up = loop;
  is(decodeURIComponent(q.toQueryString(loop)), 'a=1&list[0]=2');
  const map = new Map([['a', 1]]); map.set('self', map);
  is(decodeURIComponent(q.toQueryString({ map })), 'map[a]=1');
  const shared = { n: 1 }; // used twice, but not a loop
  is(decodeURIComponent(q.toQueryString({ x: shared, y: shared })), 'x[n]=1&y[n]=1');
});

test('every export comes from exactly one group', () => {
  const groups = ['string', 'array', 'value', 'date', 'encode'].map((g) => require(`../src/${g}`));
  for (const name of Object.keys(q)) is(groups.filter((g) => name in g).length, 1, name);
});
