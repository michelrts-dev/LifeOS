import { useEffect, useRef, useState } from 'react';
import { cleanPayload } from '../lib/domain.js';

// Campos de cada tipo de registro. As validações finais ficam nos checks do banco.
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
    fields: [
      { name: 'name', label: 'Nome', required: true, maxLength: 120, placeholder: 'Nome do projeto' },
      { name: 'description', label: 'Descrição', type: 'textarea' },
      { name: 'color', label: 'Cor', type: 'color', defaultValue: '#6d8cff' },
    ],
  },
  notes: {
    title: 'Nova anotação',
    fields: [
      { name: 'title', label: 'Título', required: true, maxLength: 200, placeholder: 'Título' },
      { name: 'category', label: 'Categoria', placeholder: 'Ex.: Estudos, Ideias, Trabalho' },
      { name: 'content', label: 'Conteúdo', type: 'textarea', rows: 6, placeholder: 'Escreva aqui…' },
    ],
  },
  habits: {
    title: 'Novo hábito',
    fields: [
      { name: 'name', label: 'Nome', required: true, maxLength: 120, placeholder: 'Ex.: Ler 20 minutos' },
      { name: 'description', label: 'Descrição', placeholder: 'Opcional' },
      { name: 'frequency', label: 'Frequência', type: 'select', defaultValue: 'daily', options: [['daily', 'Diária'], ['weekly', 'Semanal']] },
    ],
  },
};

function Field({ field }) {
  const { type = 'text', options, label, ...props } = field;
  let control;
  if (type === 'textarea') control = <textarea rows={field.rows ?? 3} {...props} />;
  else if (type === 'select') control = <select {...props}>{options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}</select>;
  else control = <input type={type} {...props} />;
  return <label>{label}{control}</label>;
}

export default function CreateModal({ table, onCreate, onClose }) {
  const config = FORMS[table];
  const dialogRef = useRef(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { dialogRef.current?.showModal(); }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await onCreate(table, cleanPayload(Object.fromEntries(new FormData(event.currentTarget))));
      onClose();
    } catch (err) {
      setError(err.message || 'Não foi possível salvar.');
      setBusy(false);
    }
  }

  return (
    <dialog ref={dialogRef} className="modal" onClose={onClose} onClick={event => event.target === dialogRef.current && onClose()}>
      <form className="modal-card" onSubmit={handleSubmit}>
        <div className="modal-heading">
          <div><p className="eyebrow">LIFEOS / NOVO REGISTRO</p><h2>{config.title}</h2></div>
          <button type="button" className="icon-btn" aria-label="Fechar" onClick={onClose}>×</button>
        </div>
        <div className="stack">{config.fields.map(field => <Field key={field.name} field={field} />)}</div>
        <div className="modal-actions">
          <button type="button" className="secondary-btn" onClick={onClose}>Cancelar</button>
          <button className="primary-btn" type="submit" disabled={busy}>{busy ? 'Salvando…' : 'Salvar'}</button>
        </div>
        <p className="form-message" role="alert">{error}</p>
      </form>
    </dialog>
  );
}
