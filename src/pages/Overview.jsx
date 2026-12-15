import Icon from '../components/Icon.jsx';
import TaskList from '../components/TaskList.jsx';
import { NewButton, PageHeading } from '../components/ui.jsx';
import { displayName, greeting, overviewStats } from '../lib/domain.js';

const pad = n => String(n).padStart(2, '0');

export default function Overview({ user, data, onNew, onNavigate, taskActions }) {
  const stats = overviewStats(data);
  const cards = [
    ['Tarefas em aberto', stats.pending, 'O que ainda precisa da sua atenção', 'check', 'blue'],
    ['Concluídas', stats.done, 'Pequenas vitórias acumuladas', 'check', 'green'],
    ['Projetos ativos', stats.activeProjects, 'Frentes em andamento', 'folder', 'purple'],
    ['Hábitos ativos', stats.activeHabits, 'Consistência gera resultado', 'habit', 'orange'],
  ];
  const pendingFirst = [...data.tasks].sort((a, b) => (a.status === 'done') - (b.status === 'done')).slice(0, 5);

  return (
    <>
      <PageHeading kicker="HOJE · FOCO NO QUE IMPORTA" title={`${greeting()}, ${displayName(user)}.`} description="Um passo de cada vez. Veja o que está acontecendo no seu workspace." action={<NewButton label="Nova tarefa" onClick={() => onNew('tasks')} />} />
      <section className="welcome-panel">
        <div><p className="eyebrow">SEU ESPAÇO, SUAS REGRAS</p><h2>Transforme planos<br />em <span>progresso real.</span></h2><p>Organize suas prioridades e mantenha o ritmo.</p></div>
        <div className="welcome-art" aria-hidden="true"><div className="art-ring" /><div className="art-core">L.</div><span className="art-tag">LIFE / 01</span></div>
      </section>
      <div className="stats-grid">
        {cards.map(([label, value, hint, icon, color]) => (
          <article key={label} className="stat-card"><span>{label}</span><strong>{pad(value)}</strong><small>{hint}</small><div className={`stat-icon ${color}`}><Icon name={icon} /></div></article>
        ))}
      </div>
      <div className="content-grid">
        <section className="panel">
          <div className="panel-heading"><div><h3>Suas tarefas</h3><p>Prioridades para acompanhar</p></div><button type="button" className="link-btn" onClick={() => onNavigate('tasks')}>Ver todas →</button></div>
          <TaskList tasks={pendingFirst} {...taskActions} />
        </section>
        <section className="panel progress-panel">
          <div className="panel-heading"><div><h3>Seu progresso</h3><p>Visão geral das tarefas</p></div></div>
          <div className="progress-circle" style={{ '--progress': `${stats.progress * 3.6}deg` }} role="img" aria-label={`${stats.progress}% das tarefas concluídas`}>
            <div><strong>{stats.progress}%</strong><small>concluído</small></div>
          </div>
          <div className="progress-legend"><span><i className="dot dot-blue" /> Concluídas <b>{stats.done}</b></span><span><i className="dot dot-muted" /> Em aberto <b>{stats.pending}</b></span></div>
        </section>
      </div>
    </>
  );
}
