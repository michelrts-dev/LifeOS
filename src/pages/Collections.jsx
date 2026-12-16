import Icon from '../components/Icon.jsx';
import { DeleteButton, EditButton, EmptyState, NewButton, PageHeading } from '../components/ui.jsx';
import { dayKey, FREQUENCY_LABELS, habitHistory, habitStreak, PROJECT_STATUS_LABELS } from '../lib/domain.js';

const date = value => new Date(value).toLocaleDateString('pt-BR');
const shortDate = key => new Date(`${key}T12:00:00`).toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' });

export function RowActions({ noun, row, onEdit, onDelete }) {
  return (
    <div className="row-actions">
      <EditButton label={`Editar ${noun}`} onClick={() => onEdit(row)} />
      <DeleteButton label={`Excluir ${noun}`} onConfirm={() => onDelete(row)} />
    </div>
  );
}

export function Projects({ projects, onNew, onEdit, onDelete }) {
  return (
    <>
      <PageHeading kicker="PLANEJAMENTO" title="Projetos" description="Acompanhe suas iniciativas do início à conclusão." action={<NewButton label="Novo projeto" onClick={onNew} />} />
      {projects.length ? (
        <div className="card-grid">
          {projects.map(project => (
            <article key={project.id} className="panel project-card">
              <div className="card-top"><span className="project-dot" style={{ background: project.color || '#6d8cff' }} /><span className="status-tag">{PROJECT_STATUS_LABELS[project.status]}</span><RowActions noun="projeto" row={project} onEdit={onEdit} onDelete={onDelete} /></div>
              <h3>{project.name}</h3>
              <p>{project.description || 'Sem descrição'}</p>
              <small>Criado em {date(project.created_at)}</small>
            </article>
          ))}
        </div>
      ) : <div className="panel"><EmptyState title="Seu próximo grande projeto começa aqui." text="Crie um projeto para organizar tarefas relacionadas." /></div>}
    </>
  );
}

export function Notes({ notes, onNew, onEdit, onDelete }) {
  return (
    <>
      <PageHeading kicker="IDEIAS E REGISTROS" title="Anotações" description="Guarde referências, pensamentos e aprendizados." action={<NewButton label="Nova anotação" onClick={onNew} />} />
      {notes.length ? (
        <div className="card-grid">
          {notes.map(note => (
            <article key={note.id} className="panel note-card">
              <div className="card-top"><span className="note-meta">{(note.category || 'Geral').toUpperCase()}{note.is_pinned && ' · FIXADA'}</span><RowActions noun="anotação" row={note} onEdit={onEdit} onDelete={onDelete} /></div>
              <h3>{note.title}</h3>
              <p>{note.content.slice(0, 240)}</p>
              <small>{date(note.updated_at)}</small>
            </article>
          ))}
        </div>
      ) : <div className="panel"><EmptyState title="Um lugar para suas ideias." text="Crie sua primeira anotação." /></div>}
    </>
  );
}

function HabitRow({ habit, days, today, saving, onToggleToday, onEdit, onDelete }) {
  const doneToday = days.includes(today);
  const streak = habitStreak(days, habit.frequency, today);
  const unit = habit.frequency === 'weekly' ? (streak === 1 ? 'semana' : 'semanas') : (streak === 1 ? 'dia' : 'dias');
  return (
    <li className="habit-row">
      <button type="button" className={`habit-check ${doneToday ? 'checked' : ''}`} aria-pressed={doneToday} disabled={!habit.is_active || saving} onClick={() => onToggleToday(habit)}>
        {doneToday ? '✓ Feito hoje' : 'Marcar hoje'}
      </button>
      <div className="habit-copy">
        <strong>{habit.name}</strong>
        <small>{habit.description || FREQUENCY_LABELS[habit.frequency]}{!habit.is_active && ' · Pausado'}</small>
        <ol className="habit-history" aria-label="Últimos 14 dias">
          {habitHistory(days, today).map(day => (
            <li key={day.key} className={day.done ? 'done' : ''} title={`${shortDate(day.key)}: ${day.done ? 'feito' : 'sem registro'}`} />
          ))}
        </ol>
      </div>
      <span className={`streak ${streak ? 'active' : ''}`} title="Sequência atual"><Icon name="flame" /> {streak} {unit}</span>
      <RowActions noun="hábito" row={habit} onEdit={onEdit} onDelete={onDelete} />
    </li>
  );
}

export function Habits({ habits, logs, savingHabits, onNew, onEdit, onDelete, onToggleToday }) {
  const today = dayKey();
  return (
    <>
      <PageHeading kicker="CONSTÂNCIA" title="Hábitos" description="Pequenas ações repetidas constroem grandes resultados." action={<NewButton label="Novo hábito" onClick={onNew} />} />
      <section className="panel">
        {habits.length ? (
          <ul className="habit-list">
            {habits.map(habit => (
              <HabitRow
                key={habit.id}
                habit={habit}
                days={logs.filter(log => log.habit_id === habit.id).map(log => log.completed_on)}
                today={today}
                saving={savingHabits.has(habit.id)}
                onToggleToday={onToggleToday}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </ul>
        ) : <EmptyState title="Construa sua rotina." text="Cadastre hábitos que deseja acompanhar." />}
      </section>
    </>
  );
}

export function Settings({ user }) {
  return (
    <>
      <PageHeading kicker="PREFERÊNCIAS" title="Configurações" description="Gerencie sua conta e as preferências do LifeOS." />
      <section className="panel settings-card">
        <h3>Conta</h3>
        <p className="muted">{user.email}</p>
        <p className="muted">Seus dados são privados e protegidos pelas políticas de acesso do banco.</p>
      </section>
    </>
  );
}
