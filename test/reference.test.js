'use strict';

// Checks the internal engines (used by the public functions) against stored known-good results.
const test = require('node:test');
const assert = require('node:assert');
const engine = Object.assign({}, ...['string', 'array', 'var', 'date', 'encode'].map((m) => require(`../src/internal/${m}`)));
const cases = require('./reference-cases');
const results = require('./reference-results.json');

const norm = (v) => JSON.parse(JSON.stringify(v === undefined ? null : v));

test('reference cases and results line up', () => assert.strictEqual(cases.length, results.length));

cases.forEach(([fn, args, opts = {}], i) => {
  const expected = results[i];
  test(`engine ${fn}(${JSON.stringify(args).slice(1, -1).slice(0, 70)})`, () => {
    assert.strictEqual(typeof engine[fn], 'function', fn);
    const input = JSON.parse(JSON.stringify(args));
    if (!expected.ok) { assert.throws(() => engine[fn](...input)); return; }
    let actual = engine[fn](...input);
    if (opts.values && actual && typeof actual === 'object' && !Array.isArray(actual)) actual = Object.values(actual);
    assert.deepStrictEqual(norm(actual), norm(expected.result));
  });
});
