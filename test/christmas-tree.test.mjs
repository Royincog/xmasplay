import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createState } from '../scripts/christmas-tree-state.js';

test('slot compatibility and invalid input never mutate state', () => {
  const s = createState();
  assert.equal(s.place(0, 'star'), false);
  assert.equal(s.place(24, 'gold'), false);
  assert.equal(s.place(-1, 'gold'), false);
  assert.equal(s.place(1, 'unknown'), false);
  assert.equal(s.canUndo, false);
  assert.equal(s.place(24, 'star'), true);
});
test('replacement, removal and undo preserve the correct sequence', () => {
  const s = createState();
  s.place(0, 'cherry');
  s.place(0, 'gold');
  s.place(0, null);
  s.undo();
  assert.equal(s.slots[0], 'gold');
  s.undo();
  assert.equal(s.slots[0], 'cherry');
  s.undo();
  assert.equal(s.slots[0], null);
  assert.equal(s.canUndo, false);
});
test('reset clears history and instances start independently', () => {
  const s = createState();
  s.place(0, 'bow');
  assert.equal(createState().slots[0], null);
  s.reset();
  s.undo();
  assert.equal(s.slots.some(Boolean), false);
  assert.equal(s.canUndo, false);
});
