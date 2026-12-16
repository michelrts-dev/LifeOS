// Regras puras do LifeOS, sem React nem Supabase, para poderem ser testadas com node --test.

export const PRIORITY_LABELS = { low: 'Baixa', medium: 'Média', high: 'Alta', urgent: 'Urgente' };
export const PROJECT_STATUS_LABELS = { active: 'Ativo', paused: 'Pausado', completed: 'Concluído', archived: 'Arquivado' };
export const FREQUENCY_LABELS = { daily: 'Todos os dias', weekly: 'Toda semana' };
export const TASK_FILTERS = [
  ['all', 'Todas'],
  ['todo', 'A fazer'],
  ['in_progress', 'Em andamento'],
  ['done', 'Concluídas'],
];

export function filterTasks(tasks, filter) {
  return filter === 'all' ? tasks : tasks.filter(task => task.status === filter);
}

export function nextTaskStatus(status) {
  return status === 'done' ? 'todo' : 'done';
}

export function overviewStats({ tasks, projects, habits }) {
  const done = tasks.filter(task => task.status === 'done').length;
  return {
    pending: tasks.length - done,
    done,
    activeProjects: projects.filter(project => project.status === 'active').length,
    activeHabits: habits.filter(habit => habit.is_active).length,
    progress: tasks.length ? Math.round((done / tasks.length) * 100) : 0,
  };
}

export function displayName(user) {
  return user?.email?.split('@')[0] || 'usuário';
}

export function greeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return 'Bom dia';
  if (hour < 18) return 'Boa tarde';
  return 'Boa noite';
}

// Converte os valores do formulário no payload do banco.
// Na criação, campos vazios são omitidos para o banco aplicar os defaults.
// Na edição, viram o valor vazio do campo (null, ou '' quando a coluna é not null).
export function formPayload(values, fields, editing = false) {
  const payload = {};
  for (const field of fields) {
    let value = values[field.name];
    if (typeof value === 'string') value = value.trim();
    if (value === '' || value === undefined) {
      if (editing) payload[field.name] = field.emptyValue ?? null;
      continue;
    }
    if (field.type === 'boolean') value = value === 'true';
    else if (field.type === 'number') value = Number(value);
    payload[field.name] = value;
  }
  return payload;
}

// URL de retorno da confirmação de e-mail: precisa manter o subcaminho /LifeOS/ do Pages.
export function authRedirectUrl(origin, baseUrl) {
  return new URL(baseUrl || '/', origin).href;
}

// Datas de hábitos como texto YYYY-MM-DD no fuso do usuário, igual à coluna date do banco.
export function dayKey(date = new Date()) {
  const pad = n => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function addDays(key, days) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

// Segunda-feira da semana do dia, como chave da semana.
export function weekKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  const weekday = (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7;
  return addDays(key, -weekday);
}

// Sequência atual: dias (ou semanas) seguidos com registro. O período corrente
// ainda sem registro não quebra a sequência, só não conta.
export function habitStreak(days, frequency, today) {
  const done = new Set(frequency === 'weekly' ? [...days].map(weekKey) : days);
  const step = frequency === 'weekly' ? 7 : 1;
  let cursor = frequency === 'weekly' ? weekKey(today) : today;
  if (!done.has(cursor)) cursor = addDays(cursor, -step);
  let streak = 0;
  while (done.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -step);
  }
  return streak;
}

// Últimos `count` dias, do mais antigo ao mais recente, marcando os registrados.
export function habitHistory(days, today, count = 14) {
  const done = new Set(days);
  return Array.from({ length: count }, (_, i) => {
    const key = addDays(today, i - count + 1);
    return { key, done: done.has(key) };
  });
}

export const WORKOUT_KIND_LABELS = { strength: 'Musculação', cardio: 'Cardio', sport: 'Esporte', mobility: 'Mobilidade', other: 'Outro' };
export const TRANSACTION_KIND_LABELS = { income: 'Entrada', expense: 'Saída' };

export const formatMoney = value => Number(value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

// Registros com data (YYYY-MM-DD) do mais recente ao mais antigo.
export function byDateDesc(rows, field) {
  return [...rows].sort((a, b) => b[field].localeCompare(a[field]) || b.created_at.localeCompare(a.created_at));
}

// Treinos da semana corrente (segunda a domingo) e minutos somados.
export function workoutWeekStats(workouts, today) {
  const week = weekKey(today);
  const current = workouts.filter(w => weekKey(w.performed_on) === week);
  return { count: current.length, minutes: current.reduce((sum, w) => sum + (w.duration_min || 0), 0) };
}

// Entradas, saídas e saldo do mês de `today`. Soma em centavos para não acumular erro de ponto flutuante.
export function monthSummary(transactions, today) {
  const month = today.slice(0, 7);
  let income = 0;
  let expense = 0;
  for (const t of transactions) {
    if (t.occurred_on.slice(0, 7) !== month) continue;
    const cents = Math.round(Number(t.amount) * 100);
    if (t.kind === 'income') income += cents; else expense += cents;
  }
  return { income: income / 100, expense: expense / 100, balance: (income - expense) / 100 };
}

// Séries de um treino agrupadas por exercício, na ordem em que foram lançadas.
export function groupSets(sets) {
  const groups = new Map();
  for (const set of [...sets].sort((a, b) => a.created_at.localeCompare(b.created_at))) {
    if (!groups.has(set.exercise)) groups.set(set.exercise, []);
    groups.get(set.exercise).push(set);
  }
  return [...groups].map(([exercise, items]) => ({ exercise, sets: items }));
}

export const formatSet = set => (set.weight_kg != null ? `${Number(set.weight_kg).toLocaleString('pt-BR')} kg × ${set.reps}` : `${set.reps} reps`);
