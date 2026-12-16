import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterTasks, nextTaskStatus, overviewStats, displayName, greeting, formPayload, authRedirectUrl,
  dayKey, addDays, weekKey, habitStreak, habitHistory, byDateDesc, workoutWeekStats, monthSummary, groupSets, formatSet,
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

const fields = [
  { name: 'title' },
  { name: 'description' },
  { name: 'content', emptyValue: '' },
  { name: 'is_active', type: 'boolean' },
];

test('formPayload omite vazios na criação para o banco usar os defaults', () => {
  assert.deepEqual(formPayload({ title: '  Ler  ', description: '   ', content: '', is_active: 'true' }, fields), { title: 'Ler', is_active: true });
});

test('formPayload limpa campos vazios na edição respeitando colunas not null', () => {
  assert.deepEqual(formPayload({ title: 'Ler', description: '', content: '', is_active: 'false' }, fields, true), { title: 'Ler', description: null, content: '', is_active: false });
});

test('authRedirectUrl preserva o subcaminho do GitHub Pages', () => {
  assert.equal(authRedirectUrl('https://michelrts-dev.github.io', '/LifeOS/'), 'https://michelrts-dev.github.io/LifeOS/');
  assert.equal(authRedirectUrl('http://localhost:5173', '/'), 'http://localhost:5173/');
});

test('dayKey usa a data local e addDays atravessa meses e anos', () => {
  assert.equal(dayKey(new Date(2026, 0, 5, 23, 30)), '2026-01-05');
  assert.equal(addDays('2026-03-01', -1), '2026-02-28');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
});

test('weekKey devolve a segunda-feira da semana', () => {
  assert.equal(weekKey('2026-12-15'), '2026-12-14'); // terça
  assert.equal(weekKey('2026-12-20'), '2026-12-14'); // domingo
  assert.equal(weekKey('2026-12-14'), '2026-12-14'); // segunda
});

test('habitStreak diário conta dias seguidos e não quebra antes de registrar hoje', () => {
  const today = '2026-12-15';
  assert.equal(habitStreak(['2026-12-15', '2026-12-14', '2026-12-13', '2026-12-11'], 'daily', today), 3);
  assert.equal(habitStreak(['2026-12-14', '2026-12-13'], 'daily', today), 2);
  assert.equal(habitStreak(['2026-12-12'], 'daily', today), 0);
  assert.equal(habitStreak([], 'daily', today), 0);
});

test('habitStreak semanal conta semanas seguidas com pelo menos um registro', () => {
  const today = '2026-12-15';
  assert.equal(habitStreak(['2026-12-15', '2026-12-09', '2026-12-01'], 'weekly', today), 3);
  assert.equal(habitStreak(['2026-12-10', '2026-12-02'], 'weekly', today), 2);
  assert.equal(habitStreak(['2026-11-20'], 'weekly', today), 0);
});

test('habitHistory lista os últimos dias em ordem marcando os registrados', () => {
  const history = habitHistory(['2026-12-15', '2026-12-13'], '2026-12-15', 3);
  assert.deepEqual(history, [
    { key: '2026-12-13', done: true },
    { key: '2026-12-14', done: false },
    { key: '2026-12-15', done: true },
  ]);
});

test('workoutWeekStats conta só a semana corrente', () => {
  const workouts = [
    { performed_on: '2026-12-14', duration_min: 60 }, // segunda
    { performed_on: '2026-12-16', duration_min: null },
    { performed_on: '2026-12-13', duration_min: 45 }, // domingo anterior
  ];
  assert.deepEqual(workoutWeekStats(workouts, '2026-12-16'), { count: 2, minutes: 60 });
});

test('monthSummary soma o mês em centavos', () => {
  const tx = [
    { occurred_on: '2026-12-01', kind: 'income', amount: '1000.10' },
    { occurred_on: '2026-12-10', kind: 'expense', amount: '0.20' },
    { occurred_on: '2026-12-11', kind: 'expense', amount: 0.1 },
    { occurred_on: '2026-11-30', kind: 'expense', amount: '500' },
  ];
  assert.deepEqual(monthSummary(tx, '2026-12-16'), { income: 1000.1, expense: 0.3, balance: 999.8 });
});

test('byDateDesc ordena pela data e desempata pela criação', () => {
  const rows = [
    { d: '2026-12-01', created_at: '1' },
    { d: '2026-12-05', created_at: '1' },
    { d: '2026-12-01', created_at: '2' },
  ];
  assert.deepEqual(byDateDesc(rows, 'd').map(r => r.d + r.created_at), ['2026-12-051', '2026-12-012', '2026-12-011']);
});

test('formPayload converte campos numéricos', () => {
  const numFields = [{ name: 'amount', type: 'number' }, { name: 'duration_min', type: 'number' }];
  assert.deepEqual(formPayload({ amount: '420.35', duration_min: '' }, numFields, true), { amount: 420.35, duration_min: null });
});

test('groupSets agrupa por exercício na ordem de lançamento', () => {
  const sets = [
    { exercise: 'Supino', reps: 8, created_at: '3' },
    { exercise: 'Remada', reps: 12, created_at: '2' },
    { exercise: 'Supino', reps: 10, created_at: '1' },
  ];
  assert.deepEqual(groupSets(sets).map(g => [g.exercise, g.sets.map(s => s.reps)]), [['Supino', [10, 8]], ['Remada', [12]]]);
});

test('formatSet mostra carga quando houver', () => {
  assert.equal(formatSet({ weight_kg: '62.5', reps: 10 }), '62,5 kg × 10');
  assert.equal(formatSet({ weight_kg: null, reps: 15 }), '15 reps');
});
