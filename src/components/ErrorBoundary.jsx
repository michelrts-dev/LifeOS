import { Component } from 'react';

export default class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error, info) { console.error('Erro no LifeOS:', error, info); }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <main className="auth-screen">
        <section className="auth-card">
          <div className="brand-mark">L</div>
          <h1>Algo deu errado.</h1>
          <p className="muted">Atualize a página. Se continuar, envie a mensagem abaixo.</p>
          <p className="notice">{String(this.state.error.message || this.state.error)}</p>
          <button className="primary-btn" type="button" onClick={() => window.location.reload()}>Recarregar</button>
        </section>
      </main>
    );
  }
}
