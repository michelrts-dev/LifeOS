import Icon from '../components/Icon.jsx';
import { EmptyState, NewButton, PageHeading } from '../components/ui.jsx';
import { byDateDesc, dayKey, formatMoney, monthSummary, TRANSACTION_KIND_LABELS, WORKOUT_KIND_LABELS, workoutWeekStats } from '../lib/domain.js';
import { RowActions } from './Collections.jsx';

const shortDate = key => new Date(`${key}T12:00:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });

function StatCard({ label, value, hint, icon, color }) {
  return <article className="stat-card"><span>{label}</span><strong>{value}</strong><small>{hint}</small><div className={`stat-icon ${color}`}><Icon name={icon} /></div></article>;
}

export function Workouts({ workouts, onNew, onEdit, onDelete }) {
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
              <li key={w.id} className="entry-row">
                <span className="entry-date">{shortDate(w.performed_on)}</span>
                <div className="entry-copy">
                  <strong>{w.title}</strong>
                  <small>{WORKOUT_KIND_LABELS[w.kind]}{w.duration_min ? ` · ${w.duration_min} min` : ''}{w.notes ? ` · ${w.notes}` : ''}</small>
                </div>
                <RowActions noun="treino" row={w} onEdit={onEdit} onDelete={onDelete} />
              </li>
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
