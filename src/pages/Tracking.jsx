import { useState } from 'react';
import Icon from '../components/Icon.jsx';
import { DeleteButton, EmptyState, NewButton, PageHeading } from '../components/ui.jsx';
import { byDateDesc, dayKey, formatMoney, formatSet, groupSets, monthSummary, TRANSACTION_KIND_LABELS, WORKOUT_KIND_LABELS, workoutWeekStats } from '../lib/domain.js';
import { RowActions } from './Collections.jsx';

const shortDate = key => new Date(`${key}T12:00:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });

function StatCard({ label, value, hint, icon, color }) {
  return <article className="stat-card"><span>{label}</span><strong>{value}</strong><small>{hint}</small><div className={`stat-icon ${color}`}><Icon name={icon} /></div></article>;
}

// Lança uma série. Exercício e carga ficam preenchidos para a próxima série sair num toque.
function SetForm({ workoutId, exercises, onAddSet }) {
  const [values, setValues] = useState({ exercise: '', weight_kg: '', reps: '' });
  const [busy, setBusy] = useState(false);
  const change = event => setValues(prev => ({ ...prev, [event.target.name]: event.target.value }));
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    await onAddSet({ workout_id: workoutId, exercise: values.exercise.trim(), weight_kg: values.weight_kg === '' ? null : Number(values.weight_kg), reps: Number(values.reps) });
    setBusy(false);
  }
  const listId = `exercises-${workoutId}`;
  return (
    <form className="set-form" onSubmit={submit}>
      <label>Exercício<input name="exercise" required maxLength={120} list={listId} value={values.exercise} onChange={change} placeholder="Ex.: Supino reto" /></label>
      <datalist id={listId}>{exercises.map(name => <option key={name} value={name} />)}</datalist>
      <label>Peso (kg)<input name="weight_kg" type="number" inputMode="decimal" min="0" max="2000" step="0.5" value={values.weight_kg} onChange={change} placeholder="Opcional" /></label>
      <label>Repetições<input name="reps" type="number" inputMode="numeric" required min="1" max="1000" step="1" value={values.reps} onChange={change} /></label>
      <button className="primary-btn compact" type="submit" disabled={busy}><Icon name="plus" /> Adicionar série</button>
    </form>
  );
}

function WorkoutRow({ workout, sets, exercises, onAddSet, onDeleteSet, onEdit, onDelete }) {
  const [open, setOpen] = useState(false);
  const groups = groupSets(sets);
  const w = workout;
  return (
    <li className="entry-row workout-row">
      <span className="entry-date">{shortDate(w.performed_on)}</span>
      <div className="entry-copy">
        <strong>{w.title}</strong>
        <small>{WORKOUT_KIND_LABELS[w.kind]}{w.duration_min ? ` · ${w.duration_min} min` : ''}{w.notes ? ` · ${w.notes}` : ''}</small>
      </div>
      <button type="button" className="secondary-btn compact" aria-expanded={open} onClick={() => setOpen(v => !v)}>
        {sets.length ? `${groups.length} exerc. · ${sets.length} séries` : 'Lançar séries'}
      </button>
      <RowActions noun="treino" row={w} onEdit={onEdit} onDelete={onDelete} />
      {open && (
        <div className="workout-sets">
          {groups.map(group => (
            <div key={group.exercise} className="exercise-group">
              <strong>{group.exercise}</strong>
              <ol>
                {group.sets.map((set, i) => (
                  <li key={set.id} className="set-chip">
                    <span>{i + 1}ª · {formatSet(set)}</span>
                    <DeleteButton label={`Excluir série ${i + 1} de ${group.exercise}`} onConfirm={() => onDeleteSet(set)} />
                  </li>
                ))}
              </ol>
            </div>
          ))}
          <SetForm workoutId={w.id} exercises={exercises} onAddSet={onAddSet} />
        </div>
      )}
    </li>
  );
}

export function Workouts({ workouts, sets, onAddSet, onDeleteSet, onNew, onEdit, onDelete }) {
  const exercises = [...new Set(sets.map(set => set.exercise))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const today = dayKey();
  const week = workoutWeekStats(workouts, today);
  const last = byDateDesc(workouts, 'performed_on');
  return (
    <>
      <PageHeading kicker="CORPO EM MOVIMENTO" title="Treinos" description="Registre cada treino e acompanhe sua frequência." action={<NewButton label="Novo treino" onClick={onNew} />} />
      <div className="stats-grid three">
        <StatCard label="Treinos nesta semana" value={week.count} hint="De segunda a domingo" icon="dumbbell" color="green" />
        <StatCard label="Minutos nesta semana" value={week.minutes} hint="Soma das durações informadas" icon="flame" color="orange" />
        <StatCard label="Total registrado" value={workouts.length} hint="Todos os treinos" icon="check" color="blue" />
      </div>
      <section className="panel">
        {last.length ? (
          <ul className="entry-list">
            {last.map(w => (
              <WorkoutRow key={w.id} workout={w} sets={sets.filter(set => set.workout_id === w.id)} exercises={exercises} onAddSet={onAddSet} onDeleteSet={onDeleteSet} onEdit={onEdit} onDelete={onDelete} />
            ))}
          </ul>
        ) : <EmptyState title="Comece pelo treino de hoje." text="Registre o que fez, o tipo e a duração." />}
      </section>
    </>
  );
}

export function Finance({ transactions, onNew, onEdit, onDelete }) {
  const today = dayKey();
  const month = monthSummary(transactions, today);
  const monthName = new Date(`${today}T12:00:00`).toLocaleDateString('pt-BR', { month: 'long' });
  const last = byDateDesc(transactions, 'occurred_on');
  return (
    <>
      <PageHeading kicker="DINHEIRO SOB CONTROLE" title="Financeiro" description="Entradas e saídas do mês, num só lugar." action={<NewButton label="Nova movimentação" onClick={onNew} />} />
      <div className="stats-grid three">
        <StatCard label={`Entradas em ${monthName}`} value={formatMoney(month.income)} hint="Tudo que entrou no mês" icon="plus" color="green" />
        <StatCard label={`Saídas em ${monthName}`} value={formatMoney(month.expense)} hint="Tudo que saiu no mês" icon="wallet" color="orange" />
        <StatCard label="Saldo do mês" value={formatMoney(month.balance)} hint={month.balance < 0 ? 'Gastou mais do que entrou' : 'Entradas menos saídas'} icon="grid" color={month.balance < 0 ? 'orange' : 'blue'} />
      </div>
      <section className="panel">
        {last.length ? (
          <ul className="entry-list">
            {last.map(t => (
              <li key={t.id} className="entry-row">
                <span className="entry-date">{shortDate(t.occurred_on)}</span>
                <div className="entry-copy">
                  <strong>{t.description}</strong>
                  <small>{TRANSACTION_KIND_LABELS[t.kind]}{t.category ? ` · ${t.category}` : ''}</small>
                </div>
                <span className={`amount ${t.kind}`}>{t.kind === 'expense' ? '−' : '+'} {formatMoney(t.amount)}</span>
                <RowActions noun="movimentação" row={t} onEdit={onEdit} onDelete={onDelete} />
              </li>
            ))}
          </ul>
        ) : <EmptyState title="Seu controle financeiro começa aqui." text="Lance uma entrada ou saída para ver o saldo do mês." />}
      </section>
    </>
  );
}
