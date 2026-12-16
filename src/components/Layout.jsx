import { useState } from 'react';
import Icon from './Icon.jsx';
import { displayName } from '../lib/domain.js';

export const SECTIONS = [
  ['overview', 'Visão geral', 'grid'],
  ['tasks', 'Tarefas', 'check'],
  ['projects', 'Projetos', 'folder'],
  ['notes', 'Anotações', 'note'],
  ['habits', 'Hábitos', 'habit'],
  ['workouts', 'Treinos', 'dumbbell'],
  ['finance', 'Financeiro', 'wallet'],
];
const today = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());

export default function Layout({ user, section, onNavigate, onSignOut, openTasks, children }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const name = displayName(user);
  const current = SECTIONS.find(([id]) => id === section)?.[1] ?? 'Configurações';
  const go = id => { onNavigate(id); setMenuOpen(false); };

  const navButton = ([id, label, icon]) => (
    <button key={id} type="button" className={`nav-item ${section === id ? 'active' : ''}`} aria-current={section === id ? 'page' : undefined} onClick={() => go(id)}>
      <Icon name={icon} /><span>{label}</span>
      {id === 'tasks' && openTasks > 0 && <span className="nav-count">{openTasks}</span>}
    </button>
  );

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <div className="brand"><span className="brand-mark small">L</span><span>Life<span className="brand-light">OS</span></span></div>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="nav-list" aria-label="Seções">{SECTIONS.map(navButton)}</nav>
        <div className="sidebar-bottom">
          {navButton(['settings', 'Configurações', 'settings'])}
          <div className="profile">
            <div className="avatar">{name[0].toUpperCase()}</div>
            <div className="profile-info"><strong>{name}</strong><small>{user.email}</small></div>
            <button type="button" className="icon-btn" title="Sair" aria-label="Sair" onClick={onSignOut}><Icon name="logout" /></button>
          </div>
        </div>
      </aside>
      {menuOpen && <div className="sidebar-scrim" onClick={() => setMenuOpen(false)} />}
      <main className="main-area">
        <header className="topbar">
          <button type="button" className="mobile-menu" aria-label="Abrir menu" onClick={() => setMenuOpen(open => !open)}><Icon name="menu" /></button>
          <div className="breadcrumb">Workspace <span>/</span> <strong>{current}</strong></div>
          <span className="today-label">{today}</span>
        </header>
        <div className="page-content">{children}</div>
      </main>
    </div>
  );
}
