import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterTasks, nextTaskStatus, overviewStats, displayName, greeting, cleanPayload, authRedirectUrl,
} from '../src/lib/domain.js';

const tasks = [
  { id: 1, status: 'todo' },
  { id: 2, status: 'done' },
  { id: 3, status: 'in_progress' },
  { id: 4, status: 'done' },
];

test('filterTasks devolve todas ou só o status pedido', () => {
  assert.equal(filterTasks(tasks, 'all').length, 4);
  assert.deepEqual(filterTasks(tasks, 'done').map(t => t.id), [2, 4]);
  assert.deepEqual(filterTasks(tasks, 'in_progress').map(t => t.id), [3]);
});

test('nextTaskStatus alterna entre concluída e a fazer', () => {
  assert.equal(nextTaskStatus('done'), 'todo');
  assert.equal(nextTaskStatus('todo'), 'done');
  assert.equal(nextTaskStatus('in_progress'), 'done');
});

test('overviewStats calcula indicadores e progresso', () => {
  const stats = overviewStats({
    tasks,
    projects: [{ status: 'active' }, { status: 'paused' }],
    habits: [{ is_active: true }, { is_active: false }, { is_active: true }],
  });
  assert.deepEqual(stats, { pending: 2, done: 2, activeProjects: 1, activeHabits: 2, progress: 50 });
  assert.equal(overviewStats({ tasks: [], projects: [], habits: [] }).progress, 0);
});

test('displayName usa a parte local do e-mail', () => {
  assert.equal(displayName({ email: 'michel@exemplo.com' }), 'michel');
  assert.equal(displayName(null), 'usuário');
});

test('greeting muda com a hora do dia', () => {
  assert.equal(greeting(new Date(2026, 0, 1, 8)), 'Bom dia');
  assert.equal(greeting(new Date(2026, 0, 1, 14)), 'Boa tarde');
  assert.equal(greeting(new Date(2026, 0, 1, 21)), 'Boa noite');
});

test('cleanPayload remove campos vazios e espaços', () => {
  assert.deepEqual(cleanPayload({ title: '  Ler  ', description: '   ', priority: 'high' }), { title: 'Ler', priority: 'high' });
});

test('authRedirectUrl preserva o subcaminho do GitHub Pages', () => {
  assert.equal(authRedirectUrl('https://michelrts-dev.github.io', '/LifeOS/'), 'https://michelrts-dev.github.io/LifeOS/');
  assert.equal(authRedirectUrl('http://localhost:5173', '/'), 'http://localhost:5173/');
});
