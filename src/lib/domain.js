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

// Remove campos vazios do formulário para o banco aplicar os defaults e os checks.
export function cleanPayload(values) {
  return Object.fromEntries(
    Object.entries(values)
      .map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value])
      .filter(([, value]) => value !== ''),
  );
}

// URL de retorno da confirmação de e-mail: precisa manter o subcaminho /LifeOS/ do Pages.
export function authRedirectUrl(origin, baseUrl) {
  return new URL(baseUrl || '/', origin).href;
}
