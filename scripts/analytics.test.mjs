import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bands, risk, retail, groups, records, pct, formatCSV } from '../assets/da/analysis.mjs';
import data from '../assets/da/data/projects.mjs';

const sum = (rows, field) => rows.reduce((total, row) => total + row[field], 0);
const near = (a, b, tolerance) => assert.ok(Math.abs(a - b) <= tolerance, `${a} differs from ${b}`);

test('four-month risk results distinguish coverage, workload and default rate', () => {
  const r = risk(0)[3];
  assert.deepEqual([r.total, r.defaults, r.flagged, r.included, r.added, r.extra],
    [30000, 6636, 7409, 3682, 748, 200]);
  assert.deepEqual([r.coverage, r.workload, r.rate].map(pct), ['55.5%', '24.7%', '49.7%']);
});

test('every credit band reconciles to its incremental and aggregate totals', () => {
  const [all, ...parts] = bands.map((_, i) => risk(i));
  assert.equal(data.credit.rows.length, 24);
  assert.equal(parts.length, 4);
  for (const series of [all, ...parts]) {
    assert.equal(series.length, 6);
    series.forEach((r, i) => {
      assert.equal(r.months, i + 1);
      assert.equal(r.flagged, (series[i - 1]?.flagged ?? 0) + r.added);
      assert.equal(r.included, (series[i - 1]?.included ?? 0) + r.extra);
      assert.ok(r.added >= r.extra && r.extra >= 0);
      assert.ok(r.flagged <= r.total && r.included <= r.defaults);
      assert.equal(r.coverage, r.included / r.defaults);
      assert.equal(r.workload, r.flagged / r.total);
      assert.equal(r.rate, r.included / r.flagged);
    });
  }
  all.forEach((r, i) => {
    for (const key of ['total', 'defaults', 'flagged', 'included']) {
      assert.equal(r[key], sum(parts.map(series => series[i]), key));
    }
  });
});

test('retail shares reconcile to customer counts and gross sales', () => {
  assert.equal(retail.length, 4);
  assert.equal(sum(retail, 'customers'), 4338);
  assert.equal(data.retail.customers, 4338);
  near(sum(retail, 'grossGBP'), data.retail.grossGBP, 0.005);
  assert.deepEqual([retail[0].label, retail[0].customers, pct(retail[0].salesShare)],
    ['High frequency', 694, '64.1%']);
  for (const s of retail) {
    near(s.customerShare, s.customers / data.retail.customers, 1e-8);
    near(s.salesShare, s.grossGBP / data.retail.grossGBP, 1e-8);
  }
});

test('AI task groups reconcile using completed answers for quality scores', () => {
  const [all, ...tasks] = records;
  assert.deepEqual(records.map(r => r.bucket), groups.map((g, i) => i ? g.toLowerCase().replaceAll(' ', '_') : 'all'));
  assert.equal(all.wayfinder.completed, 40);
  assert.equal(all.baseline.completed, 34);
  assert.equal(tasks.find(r => r.bucket === 'bug_localization').baseline.completed, 4);
  for (const model of ['wayfinder', 'baseline']) {
    const rows = tasks.map(task => task[model]);
    assert.equal(all[model].attempts, 40);
    for (const key of ['attempts', 'completed', 'recordedTokens']) {
      assert.equal(all[model][key], sum(rows, key));
    }
    for (const key of ['factualScore', 'citationScore']) {
      const weighted = rows.reduce((total, r) => total + r.completed * r[key], 0);
      near(all[model][key], weighted / all[model].completed, 1e-6);
    }
  }
});

test('CSV preserves quotes, commas, currency and embedded newlines', () => {
  assert.equal(formatCSV([['A "label"', '£1,200'], ['one\ntwo', 0]]),
    '"A ""label""","£1,200"\r\n"one\ntwo","0"\r\n');
});
