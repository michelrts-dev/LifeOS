import { useState } from 'react';
import TaskList from '../components/TaskList.jsx';
import { NewButton, PageHeading } from '../components/ui.jsx';
import { filterTasks, TASK_FILTERS } from '../lib/domain.js';

export default function Tasks({ tasks, onNew, taskActions }) {
  const [filter, setFilter] = useState('all');
  return (
    <>
      <PageHeading kicker="ORGANIZAÇÃO" title="Tarefas" description="Tire as ideias da cabeça e coloque em movimento." action={<NewButton label="Nova tarefa" onClick={() => onNew('tasks')} />} />
      <section className="panel">
        <div className="filter-bar" role="group" aria-label="Filtrar tarefas">
          {TASK_FILTERS.map(([id, label]) => (
            <button key={id} type="button" className={`filter-chip ${filter === id ? 'selected' : ''}`} aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>
          ))}
        </div>
        <TaskList tasks={filterTasks(tasks, filter)} {...taskActions} />
      </section>
    </>
  );
}
