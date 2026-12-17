import { test } from 'node:test';
import assert from 'node:assert';
import { assessIssue, relatedJql } from '../src/lib/risk.mjs';

const now = new Date('2026-12-17T12:00:00Z');
const base = { key: 'DEMO-1', fields: {
  summary: 'Ship it', status: { name: 'In Progress', statusCategory: { key: 'indeterminate' } },
  priority: { name: 'High' }, assignee: { displayName: 'Ada' }, duedate: '2026-12-30',
  updated: '2026-12-17T09:00:00Z', labels: ['backend'], components: [], issuelinks: [],
  subtasks: [], description: { type: 'doc' }, project: { key: 'DEMO' } } };

test('healthy issue scores low', () => {
  const r = assessIssue(base, [{ id: '1' }], now);
  assert.equal(r.band, 'Healthy'); assert.ok(r.score < 25);
});
test('stale unassigned overdue blocked issue is at risk', () => {
  const bad = structuredClone(base);
  Object.assign(bad.fields, { assignee: null, duedate: '2026-12-01', updated: '2026-11-20T00:00:00Z',
    labels: [], description: null,
    issuelinks: [{ type: { inward: 'is blocked by' }, inwardIssue: { key: 'DEMO-2' } }] });
  const r = assessIssue(bad, [], now);
  assert.equal(r.band, 'At risk'); assert.ok(r.score >= 50);
  assert.ok(r.nextActions.length === 3);
});
test('related JQL is scoped and safe', () => {
  assert.match(relatedJql(base), /project = "DEMO".*labels IN \("backend"\)/);
});
