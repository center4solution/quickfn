import test from 'node:test';
import assert from 'node:assert';
import quickfn, { pad, pluck } from 'quickfn';
import { titleCase } from 'quickfn/string';
import { sum } from 'quickfn/array';
import { isEmpty } from 'quickfn/value';
import { formatDate } from 'quickfn/date';
import { parseJson } from 'quickfn/encode';

test('ES module named, default and group imports', () => {
  assert.strictEqual(pad('7', 3, '0', 'left'), '007');
  assert.deepStrictEqual(pluck([{ id: 1 }, { id: 2 }], 'id'), [1, 2]);
  assert.strictEqual(quickfn.capitalize('x'), 'X');
  assert.strictEqual(titleCase('a b'), 'A B');
  assert.strictEqual(sum([1, 2]), 3);
  assert.strictEqual(isEmpty({}), true);
  assert.strictEqual(formatDate(0, 'Y', { utc: true }), '1970');
  assert.deepStrictEqual(parseJson('[1]'), [1]);
});
