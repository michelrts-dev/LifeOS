import { PRIORITY_LABELS } from '../lib/domain.js';
import { DeleteButton, EmptyState } from './ui.jsx';

export default function TaskList({ tasks, onToggle, onDelete }) {
  if (!tasks.length) return <EmptyState icon="✓" title="Nenhuma tarefa por aqui" text="Adicione uma tarefa para começar a organizar seu dia." />;
  return (
    <ul className="task-list">
      {tasks.map(task => {
        const done = task.status === 'done';
        return (
          <li key={task.id} className="task-row">
            <button type="button" className={`task-check ${done ? 'checked' : ''}`} aria-pressed={done} aria-label={done ? 'Reabrir tarefa' : 'Concluir tarefa'} onClick={() => onToggle(task)}>{done ? '✓' : ''}</button>
            <div className="task-copy">
              <strong className={done ? 'completed' : ''}>{task.title}</strong>
              <small>
                {task.description || 'Sem descrição'}
                {task.due_at && ` · até ${new Date(task.due_at).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}`}
              </small>
            </div>
            <span className={`priority priority-${task.priority}`}>{PRIORITY_LABELS[task.priority]}</span>
            <DeleteButton label="Excluir tarefa" onConfirm={() => onDelete(task)} />
          </li>
        );
      })}
    </ul>
  );
}
