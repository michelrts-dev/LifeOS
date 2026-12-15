import Icon from './Icon.jsx';

export function PageHeading({ kicker, title, description, action }) {
  return (
    <div className="page-heading">
      <div><p className="eyebrow">{kicker}</p><h1>{title}</h1><p className="muted">{description}</p></div>
      {action}
    </div>
  );
}

export function NewButton({ label, onClick }) {
  return <button className="primary-btn compact" type="button" onClick={onClick}><Icon name="plus" /> {label}</button>;
}

export function EmptyState({ title, text, icon }) {
  return (
    <div className="empty-state">
      {icon && <div className="empty-icon">{icon}</div>}
      <strong>{title}</strong>
      <p>{text}</p>
    </div>
  );
}

export function DeleteButton({ label, onConfirm }) {
  return (
    <button className="icon-btn" type="button" title={label} aria-label={label} onClick={() => window.confirm(`${label}?`) && onConfirm()}>
      <Icon name="trash" />
    </button>
  );
}

export function EditButton({ label, onClick }) {
  return (
    <button className="icon-btn" type="button" title={label} aria-label={label} onClick={onClick}>
      <Icon name="edit" />
    </button>
  );
}
