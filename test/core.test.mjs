import test from 'node:test';
import assert from 'node:assert/strict';
import {createRing, enqueue, extract, wrapExample} from '../core.mjs';

test('empty extraction preserves pointers, counters and contents', () => {
  const a = createRing(2), b = extract(a);
  for (const key of ['slots', 'fill', 'extract', 'count', 'sent', 'blocked', 'nextId']) assert.deepEqual(b[key], a[key]);
});
test('full ring blocks without overwriting or assigning a new message ID', () => {
  const full = enqueue(enqueue(createRing(2), 1), 1006);
  const after = enqueue(full, 70);
  assert.deepEqual(after.slots, full.slots); assert.equal(after.nextId, 3); assert.equal(after.blocked, 1);
  assert.equal(after.fill, 0); assert.equal(after.extract, 0); assert.equal(after.count, 2);
});
test('invalid input is rejected even when the queue is full', () => {
  const state = enqueue(enqueue(createRing(2), 1), 1);
  for (const payload of [0, -1, 1007, 2.5, NaN, Infinity, '2', undefined]) assert.throws(() => enqueue(state, payload), RangeError);
});
test('capacity bounds prevent unusable or excessive rings', () => {
  for (const value of [0, 1, 9, 2.5, '3', NaN]) assert.throws(() => createRing(value), RangeError);
  assert.equal(createRing(8).slots.length, 8);
});
test('maximum payload fits a buffer with fourteen bytes spare', () => {
  const r = enqueue(createRing(), 1006); assert.equal(r.slots[0].bytes, 1010); assert.equal(1024-r.slots[0].bytes, 14);
});
test('wraparound preserves FIFO order instead of physical slot order', () => {
  let state = wrapExample();
  assert.deepEqual(state.slots.map(x => x.id), [4, 2, 3]);
  assert.equal(state.fill, state.extract); assert.equal(state.count, 3);
  for (const expected of [2,3,4]) { assert.equal(state.slots[state.extract].id, expected); state = extract(state); }
  assert.equal(state.count, 0); assert.equal(state.sent, 4); assert.equal(state.fill, state.extract);
});
test('state snapshots stay intact through later operations', () => {
  const empty = createRing(), first = enqueue(empty, 8), second = enqueue(first, 16), drained = extract(second);
  assert.equal(empty.count, 0); assert.equal(first.slots[1], null); assert.equal(second.slots[0].payload, 8); assert.equal(drained.slots[0], null);
});
test('repeated cycles never lose, duplicate or reorder accepted messages', () => {
  let state = createRing(5), reference = [], nextId = 1;
  for (let i = 0; i < 600; i++) {
    if (i % 7 < 4) {
      const accepted = reference.length < 5;
      state = enqueue(state, (i % 1006) + 1);
      if (accepted) reference.push(nextId++);
    } else {
      if (reference.length) assert.equal(state.slots[state.extract].id, reference.shift());
      state = extract(state);
    }
    assert.equal(state.count, reference.length);
    assert.equal(state.slots.filter(Boolean).length, reference.length);
    assert.ok(state.fill >= 0 && state.fill < 5 && state.extract >= 0 && state.extract < 5);
  }
});
