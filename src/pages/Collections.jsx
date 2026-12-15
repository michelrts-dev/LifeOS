import Icon from '../components/Icon.jsx';
import { DeleteButton, EmptyState, NewButton, PageHeading } from '../components/ui.jsx';
import { FREQUENCY_LABELS, PROJECT_STATUS_LABELS } from '../lib/domain.js';

const date = value => new Date(value).toLocaleDateString('pt-BR');

export function Projects({ projects, onNew, onDelete }) {
  return (
    <>
      <PageHeading kicker="PLANEJAMENTO" title="Projetos" description="Acompanhe suas iniciativas do início à conclusão." action={<NewButton label="Novo projeto" onClick={() => onNew('projects')} />} />
      {projects.length ? (
        <div className="card-grid">
          {projects.map(project => (
            <article key={project.id} className="panel project-card">
              <div className="card-top"><span className="project-dot" style={{ background: project.color || '#6d8cff' }} /><span className="status-tag">{PROJECT_STATUS_LABELS[project.status]}</span><DeleteButton label="Excluir projeto" onConfirm={() => onDelete(project)} /></div>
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

export function Notes({ notes, onNew, onDelete }) {
  return (
    <>
      <PageHeading kicker="IDEIAS E REGISTROS" title="Anotações" description="Guarde referências, pensamentos e aprendizados." action={<NewButton label="Nova anotação" onClick={() => onNew('notes')} />} />
      {notes.length ? (
        <div className="card-grid">
          {notes.map(note => (
            <article key={note.id} className="panel note-card">
              <div className="card-top"><span className="note-meta">{(note.category || 'Geral').toUpperCase()}{note.is_pinned && ' · FIXADA'}</span><DeleteButton label="Excluir anotação" onConfirm={() => onDelete(note)} /></div>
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

export function Habits({ habits, onNew, onDelete }) {
  return (
    <>
      <PageHeading kicker="CONSTÂNCIA" title="Hábitos" description="Pequenas ações repetidas constroem grandes resultados." action={<NewButton label="Novo hábito" onClick={() => onNew('habits')} />} />
      <section className="panel">
        {habits.length ? (
          <ul className="habit-list">
            {habits.map(habit => (
              <li key={habit.id} className="habit-row">
                <div className="habit-symbol"><Icon name="habit" /></div>
                <div className="habit-copy"><strong>{habit.name}</strong><small>{habit.description || FREQUENCY_LABELS[habit.frequency]}</small></div>
                <span className="status-tag">{habit.is_active ? 'Ativo' : 'Pausado'}</span>
                <DeleteButton label="Excluir hábito" onConfirm={() => onDelete(habit)} />
              </li>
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
