import { useState } from 'react';
import AuthScreen from './components/AuthScreen.jsx';
import RecordModal from './components/RecordModal.jsx';
import Layout from './components/Layout.jsx';
import Overview from './pages/Overview.jsx';
import Tasks from './pages/Tasks.jsx';
import { Habits, Notes, Projects, Settings } from './pages/Collections.jsx';
import { Finance, Workouts } from './pages/Tracking.jsx';
import { useSession } from './hooks/useSession.js';
import { useWorkspace } from './hooks/useWorkspace.js';
import { dayKey, nextTaskStatus } from './lib/domain.js';
import { supabase } from './lib/supabase.js';

function Splash() {
  return <main className="auth-screen"><p className="muted" role="status">Carregando sua sessão…</p></main>;
}

export default function App() {
  const session = useSession();
  if (session === undefined) return <Splash />;
  if (!session) return <AuthScreen />;
  // key: trocar de conta remonta o workspace e descarta os dados da conta anterior.
  return <Workspace key={session.user.id} user={session.user} />;
}

function Workspace({ user }) {
  const { data, loading, error, setError, create, update, remove } = useWorkspace(user.id);
  const [section, setSection] = useState('overview');
  const [editor, setEditor] = useState(null); // { table, row? }

  // Ações que falham mostram o erro no topo em vez de um alert().
  const guard = action => async (...args) => {
    try { setError(''); await action(...args); } catch (err) { setError(err.message || 'A operação falhou.'); }
  };
  const taskActions = {
    onToggle: guard(task => update('tasks', task.id, { status: nextTaskStatus(task.status) })),
    onDelete: guard(task => remove('tasks', task.id)),
  };
  const recordActions = table => ({
    onNew: () => setEditor({ table }),
    onEdit: row => setEditor({ table, row }),
    onDelete: guard(row => remove(table, row.id)),
  });
  const openNew = table => setEditor({ table });
  // Hábitos com gravação em andamento: um segundo clique antes da resposta é ignorado.
  const [savingHabits, setSavingHabits] = useState(() => new Set());
  const toggleHabitToday = guard(async habit => {
    if (savingHabits.has(habit.id)) return;
    setSavingHabits(prev => new Set(prev).add(habit.id));
    try {
      const today = dayKey();
      const log = data.habit_logs.find(item => item.habit_id === habit.id && item.completed_on === today);
      await (log ? remove('habit_logs', log.id) : create('habit_logs', { habit_id: habit.id, completed_on: today }));
    } finally {
      setSavingHabits(prev => { const next = new Set(prev); next.delete(habit.id); return next; });
    }
  });
  const saveRecord = values => (editor.row ? update(editor.table, editor.row.id, values) : create(editor.table, values));

  const pages = {
    overview: <Overview user={user} data={data} onNew={openNew} onNavigate={setSection} taskActions={taskActions} />,
    tasks: <Tasks tasks={data.tasks} onNew={openNew} taskActions={taskActions} />,
    projects: <Projects projects={data.projects} {...recordActions('projects')} />,
    notes: <Notes notes={data.notes} {...recordActions('notes')} />,
    habits: <Habits habits={data.habits} logs={data.habit_logs} onToggleToday={toggleHabitToday} savingHabits={savingHabits} {...recordActions('habits')} />,
    workouts: <Workouts workouts={data.workouts} sets={data.workout_sets} onAddSet={guard(values => create('workout_sets', values))} onDeleteSet={guard(set => remove('workout_sets', set.id))} {...recordActions('workouts')} />,
    finance: <Finance transactions={data.transactions} {...recordActions('transactions')} />,
    settings: <Settings user={user} />,
  };

  return (
    <Layout user={user} section={section} onNavigate={setSection} onSignOut={() => supabase.auth.signOut()} openTasks={data.tasks.filter(t => t.status !== 'done').length}>
      {error && <div className="notice" role="alert">{error}</div>}
      {loading ? <p className="muted" role="status">Carregando seus dados…</p> : pages[section]}
      {editor && <RecordModal table={editor.table} row={editor.row} onSave={saveRecord} onClose={() => setEditor(null)} />}
    </Layout>
  );
}
