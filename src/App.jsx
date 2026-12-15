import { useState } from 'react';
import AuthScreen from './components/AuthScreen.jsx';
import CreateModal from './components/CreateModal.jsx';
import Layout from './components/Layout.jsx';
import Overview from './pages/Overview.jsx';
import Tasks from './pages/Tasks.jsx';
import { Habits, Notes, Projects, Settings } from './pages/Collections.jsx';
import { useSession } from './hooks/useSession.js';
import { useWorkspace } from './hooks/useWorkspace.js';
import { nextTaskStatus } from './lib/domain.js';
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
  const [creating, setCreating] = useState(null);

  // Ações que falham mostram o erro no topo em vez de um alert().
  const guard = action => async (...args) => {
    try { setError(''); await action(...args); } catch (err) { setError(err.message || 'A operação falhou.'); }
  };
  const taskActions = {
    onToggle: guard(task => update('tasks', task.id, { status: nextTaskStatus(task.status) })),
    onDelete: guard(task => remove('tasks', task.id)),
  };
  const deleteFrom = table => guard(row => remove(table, row.id));

  const pages = {
    overview: <Overview user={user} data={data} onNew={setCreating} onNavigate={setSection} taskActions={taskActions} />,
    tasks: <Tasks tasks={data.tasks} onNew={setCreating} taskActions={taskActions} />,
    projects: <Projects projects={data.projects} onNew={setCreating} onDelete={deleteFrom('projects')} />,
    notes: <Notes notes={data.notes} onNew={setCreating} onDelete={deleteFrom('notes')} />,
    habits: <Habits habits={data.habits} onNew={setCreating} onDelete={deleteFrom('habits')} />,
    settings: <Settings user={user} />,
  };

  return (
    <Layout user={user} section={section} onNavigate={setSection} onSignOut={() => supabase.auth.signOut()} openTasks={data.tasks.filter(t => t.status !== 'done').length}>
      {error && <div className="notice" role="alert">{error}</div>}
      {loading ? <p className="muted" role="status">Carregando seus dados…</p> : pages[section]}
      {creating && <CreateModal table={creating} onCreate={create} onClose={() => setCreating(null)} />}
    </Layout>
  );
}
