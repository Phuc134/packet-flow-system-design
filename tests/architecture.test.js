import test from 'node:test';
import assert from 'node:assert/strict';
import { createArchitecture, runCommand, evaluateDesign, moveNode } from '../src/architecture.js';

const goal = {
  requiredNodes: ['client', 'load_balancer', 'api', 'database'],
  requiredLinks: [
    { from: 'client', to: 'load_balancer' },
    { from: 'load_balancer', to: 'api' },
    { from: 'api', to: 'database' },
  ],
};

test('player can assemble a connected system with terminal commands', () => {
  let state = createArchitecture();
  for (const command of [
    'add client',
    'add load_balancer',
    'thêm api',
    'add database',
    'connect client load_balancer',
    'connect load_balancer api',
    'nối api database',
  ]) {
    const result = runCommand(state, command);
    assert.equal(result.ok, true, result.message);
    state = result.state;
  }
  assert.equal(evaluateDesign(state, goal).complete, true);
});

test('design evaluation reports missing components and connections', () => {
  let state = createArchitecture();
  state = runCommand(state, 'add client').state;
  state = runCommand(state, 'add api').state;
  const result = evaluateDesign(state, goal);
  assert.equal(result.complete, false);
  assert.deepEqual(result.missingNodes, ['load_balancer', 'database']);
  assert.equal(result.missingLinks.length, 3);
});

test('dragging a node updates its position without breaking links', () => {
  let state = createArchitecture();
  state = runCommand(state, 'add client').state;
  state = runCommand(state, 'add api').state;
  state = runCommand(state, 'connect client api').state;
  const moved = moveNode(state, 'client-1', 0.72, 0.38);
  assert.equal(moved.nodes[0].x, 0.72);
  assert.equal(moved.nodes[0].y, 0.38);
  assert.equal(moved.links.length, 1);
});

test('adding after removing a repeated component never creates duplicate ids', () => {
  let state = createArchitecture();
  state = runCommand(state, 'add api').state;
  state = runCommand(state, 'add api').state;
  state = runCommand(state, 'remove api-1').state;
  state = runCommand(state, 'add api').state;
  assert.deepEqual(state.nodes.map((node) => node.id), ['api-2', 'api-3']);
});