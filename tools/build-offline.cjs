'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const cp = require('node:child_process');
const identity = require('../js/identity.js');
const root = path.resolve(__dirname, '..');
const read = name => JSON.parse(fs.readFileSync(path.join(root, 'data', name), 'utf8'));
const ledger = process.argv.includes('--published')
  ? JSON.parse(cp.execFileSync('git', ['show', 'HEAD:data/identity_events.json'], { cwd: root, encoding: 'utf8' }))
  : read('identity_events.json');
const view = identity.project(read('students.json'), read('results.json'), ledger);
const context = {};
const source = fs.readFileSync(path.join(root, 'site.js'), 'utf8');
vm.runInNewContext(source.slice(0, source.indexOf('\ninit();')), context);
context.applySchoolAliases(view.rows, read('school_aliases.json'));
context.contestPriorityRules = read('contest_priority.json');
const pinyin = read('pinyin.json');
const ranks = context.buildContestScoreRanks(view.rows);
const recordsBySid = new Map();
view.rows.slice().sort((a, b) => b.year - a.year ||
  context.getContestPriority(a.contest) - context.getContestPriority(b.contest) ||
  a.rank - b.rank).forEach(row => {
  if (!recordsBySid.has(row.student_id)) recordsBySid.set(row.student_id, []);
  recordsBySid.get(row.student_id).push([
    row.contest, row.school, row.award, row.contest_score ?? '', ranks.get(row) ?? row.rank
  ]);
});
const players = context.buildPlayerStats(view.rows, view.byId).map(person => {
  const pronunciation = pinyin[person.name] || {};
  return {
    ...person,
    search: [person.name, pronunciation.full, pronunciation.short,
      ...(view.byId[person.sid].school_history || [])].join(' ').toLowerCase(),
    records: recordsBySid.get(person.sid) || []
  };
});
const payload = JSON.stringify({ date: new Date().toISOString().slice(0, 10), players }).replace(/</g, '\\u003c');
const template = fs.readFileSync(path.join(__dirname, 'offline-template.html'), 'utf8');
const output = path.resolve(root, 'hfoi-offline.html');
fs.writeFileSync(output, template.replace('/* SNAPSHOT_DATA */null', () => payload));
console.log('离线快照：' + players.length + ' 位选手，' + view.rows.length + ' 条成绩，' + output);
