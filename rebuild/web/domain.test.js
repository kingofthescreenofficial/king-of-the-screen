import test from 'node:test';
import assert from 'node:assert/strict';
import { nextPrice, captureDemo, createDemoState, validateContent, GOAL } from './domain.js';
const content = { nickname: 'First king', message: 'Hello, world.', link: '' };
test('price ladder boundaries and half-up rounding', () => {
  for (const [price, expected] of [[1,2],[9,10],[10,15],[95,100],[100,110],[105,116]]) assert.equal(nextPrice(price), expected);
});
test('captures preserve history and send the full amount to demo treasury', () => {
  const initial = createDemoState();
  const first = captureDemo(initial, content);
  const second = captureDemo(first, { ...content, nickname: 'Second king' });
  assert.equal(initial.captures.length, 0);
  assert.equal(first.captures[0].nickname, 'First king');
  assert.equal(second.treasury, 3);
  assert.equal(second.price, 3);
  assert.equal(second.captures.length, 2);
});
test('the goal-reaching capture closes succession', () => {
  const final = captureDemo({ ...createDemoState(), treasury: GOAL - 1 }, content);
  assert.equal(final.closed, true);
  assert.throws(() => captureDemo(final, content), /final/);
});
test('unsafe links and empty content are rejected', () => {
  for (const link of ['javascript:alert(1)', 'http://example.com', 'https://user:pass@example.com', 'broken']) {
    assert.throws(() => validateContent({ ...content, link }));
  }
  assert.throws(() => validateContent({ ...content, nickname: '   ' }));
  assert.throws(() => validateContent({ ...content, message: 'x'.repeat(141) }));
  assert.equal(validateContent({ ...content, link: 'https://example.com' }).link, 'https://example.com/');
});
test('the original ladder reaches the goal on capture 100', () => {
  let state = createDemoState();
  while (!state.closed) state = captureDemo(state, content);
  assert.equal(state.captures.length, 100);
  assert.equal(state.treasury, 1_059_358);
});
