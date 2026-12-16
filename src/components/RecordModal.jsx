import { useEffect, useRef, useState } from 'react';
import { dayKey, formPayload } from '../lib/domain.js';

// Campos de cada tipo de registro. As validações finais ficam nos checks do banco.
// editOnly: só aparece ao editar. emptyValue: valor gravado quando o campo é apagado.
const FORMS = {
  tasks: {
    title: 'Nova tarefa',
    fields: [
      { name: 'title', label: 'Título', required: true, maxLength: 200, placeholder: 'O que precisa ser feito?' },
      { name: 'description', label: 'Descrição', type: 'textarea', placeholder: 'Detalhes (opcional)' },
      { name: 'priority', label: 'Prioridade', type: 'select', defaultValue: 'medium', options: [['low', 'Baixa'], ['medium', 'Média'], ['high', 'Alta'], ['urgent', 'Urgente']] },
      { name: 'due_at', label: 'Prazo', type: 'date' },
    ],
  },
  projects: {
    title: 'Novo projeto',
    editTitle: 'Editar projeto',
    fields: [
      { name: 'name', label: 'Nome', required: true, maxLength: 120, placeholder: 'Nome do projeto' },
      { name: 'description', label: 'Descrição', type: 'textarea' },
      { name: 'color', label: 'Cor', type: 'color', defaultValue: '#6d8cff' },
      { name: 'status', label: 'Status', type: 'select', editOnly: true, options: [['active', 'Ativo'], ['paused', 'Pausado'], ['completed', 'Concluído'], ['archived', 'Arquivado']] },
    ],
  },
  notes: {
    title: 'Nova anotação',
    editTitle: 'Editar anotação',
    fields: [
      { name: 'title', label: 'Título', required: true, maxLength: 200, placeholder: 'Título' },
      { name: 'category', label: 'Categoria', placeholder: 'Ex.: Estudos, Ideias, Trabalho' },
      { name: 'content', label: 'Conteúdo', type: 'textarea', rows: 6, placeholder: 'Escreva aqui…', emptyValue: '' },
    ],
  },
  habits: {
    title: 'Novo hábito',
    editTitle: 'Editar hábito',
    fields: [
      { name: 'name', label: 'Nome', required: true, maxLength: 120, placeholder: 'Ex.: Ler 20 minutos' },
      { name: 'description', label: 'Descrição', placeholder: 'Opcional' },
      { name: 'frequency', label: 'Frequência', type: 'select', defaultValue: 'daily', options: [['daily', 'Diária'], ['weekly', 'Semanal']] },
      { name: 'is_active', label: 'Situação', type: 'boolean', editOnly: true, options: [['true', 'Ativo'], ['false', 'Pausado']] },
    ],
  },
  workouts: {
    title: 'Novo treino',
    editTitle: 'Editar treino',
    fields: [
      { name: 'title', label: 'Treino', required: true, maxLength: 120, placeholder: 'Ex.: Peito e tríceps, Corrida 5 km' },
      { name: 'kind', label: 'Tipo', type: 'select', defaultValue: 'strength', options: [['strength', 'Musculação'], ['cardio', 'Cardio'], ['sport', 'Esporte'], ['mobility', 'Mobilidade'], ['other', 'Outro']] },
      { name: 'performed_on', label: 'Data', type: 'date', required: true, defaultValue: dayKey },
      { name: 'duration_min', label: 'Duração (min)', type: 'number', min: 1, max: 1440, step: 1, placeholder: 'Opcional' },
      { name: 'notes', label: 'Observações', type: 'textarea', placeholder: 'Exercícios, cargas, como se sentiu (opcional)' },
    ],
  },
  transactions: {
    title: 'Nova movimentação',
    editTitle: 'Editar movimentação',
    fields: [
      { name: 'kind', label: 'Tipo', type: 'select', defaultValue: 'expense', options: [['expense', 'Saída'], ['income', 'Entrada']] },
      { name: 'description', label: 'Descrição', required: true, maxLength: 200, placeholder: 'Ex.: Mercado, Salário' },
      { name: 'amount', label: 'Valor (R$)', type: 'number', required: true, min: '0.01', step: '0.01', placeholder: '0,00' },
      { name: 'occurred_on', label: 'Data', type: 'date', required: true, defaultValue: dayKey },
      { name: 'category', label: 'Categoria', placeholder: 'Ex.: Alimentação, Moradia, Lazer' },
    ],
  },
};

function Field({ field, value }) {
  const { type = 'text', options, label, editOnly, emptyValue, rows, ...props } = field;
  if (value !== undefined && value !== null) props.defaultValue = String(value);
  else if (typeof props.defaultValue === 'function') props.defaultValue = props.defaultValue(); // ex.: data de hoje ao abrir
  let control;
  if (type === 'textarea') control = <textarea rows={rows ?? 3} {...props} />;
  else if (type === 'select' || type === 'boolean') control = <select {...props}>{options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}</select>;
  else control = <input type={type} {...props} />;
  return <label>{label}{control}</label>;
}

// Cria um registro, ou edita `row` quando ele é passado.
export default function RecordModal({ table, row, onSave, onClose }) {
  const config = FORMS[table];
  const fields = config.fields.filter(field => row || !field.editOnly);
  const dialogRef = useRef(null);
  const pressedBackdrop = useRef(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { dialogRef.current?.showModal(); }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await onSave(formPayload(Object.fromEntries(new FormData(event.currentTarget)), fields, Boolean(row)));
      onClose();
    } catch (err) {
      setError(err.message || 'Não foi possível salvar.');
      setBusy(false);
    }
  }

  return (
    <dialog ref={dialogRef} className="modal" onClose={onClose} 
      // Fecha só quando o clique começa e termina no fundo, não ao arrastar uma seleção de texto até ele.
      onMouseDown={event => { pressedBackdrop.current = event.target === dialogRef.current; }}
      onClick={event => pressedBackdrop.current && event.target === dialogRef.current && onClose()}>
      <form className="modal-card" onSubmit={handleSubmit}>
        <div className="modal-heading">
          <div><p className="eyebrow">LIFEOS / {row ? 'EDITAR' : 'NOVO'} REGISTRO</p><h2>{row ? config.editTitle : config.title}</h2></div>
          <button type="button" className="icon-btn" aria-label="Fechar" onClick={onClose}>×</button>
        </div>
        <div className="stack">{fields.map(field => <Field key={field.name} field={field} value={row?.[field.name]} />)}</div>
        <div className="modal-actions">
          <button type="button" className="secondary-btn" onClick={onClose}>Cancelar</button>
          <button className="primary-btn" type="submit" disabled={busy}>{busy ? 'Salvando…' : 'Salvar'}</button>
        </div>
        <p className="form-message" role="alert">{error}</p>
      </form>
    </dialog>
  );
}
