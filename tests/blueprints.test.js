import test from 'node:test';
import assert from 'node:assert/strict';
import { levels } from '../src/levels.js';
import { COMPONENTS } from '../src/architecture.js';
import { blueprintFor } from '../src/blueprints.js';

test('every lesson has a valid, distinct architecture-building objective', () => {
  const known = new Set(COMPONENTS.map(({ type }) => type));
  const topologies = new Set();
  for (const level of levels) {
    const blueprint = blueprintFor(level.moduleIndex - 1, (level.number - 1) % 5);
    assert.ok(blueprint?.goal, `${level.id} needs a clear build objective`);
    assert.ok(blueprint.requiredNodes.length > 0, `${level.id} needs components`);
    for (const type of blueprint.requiredNodes) assert.ok(known.has(type), `${level.id}: unknown ${type}`);
    for (const { from, to } of blueprint.requiredLinks) {
      assert.ok(known.has(from) && known.has(to), `${level.id}: invalid connection ${from} -> ${to}`);
    }
    topologies.add(JSON.stringify([blueprint.requiredNodes, blueprint.requiredLinks]));
  }
  assert.equal(levels.length, 50);
  assert.ok(topologies.size >= 40, `Expected varied designs; got ${topologies.size}`);
});