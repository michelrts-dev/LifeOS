import { useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { authRedirectUrl } from '../lib/domain.js';

export default function AuthScreen() {
  const [mode, setMode] = useState('login');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const isSignup = mode === 'signup';

  async function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const credentials = { email: form.get('email'), password: form.get('password') };
    setBusy(true);
    setMessage(isSignup ? 'Criando sua conta…' : 'Entrando…');
    try {
      const { error } = isSignup
        ? await supabase.auth.signUp({ ...credentials, options: { emailRedirectTo: authRedirectUrl(window.location.origin, import.meta.env.BASE_URL) } })
        : await supabase.auth.signInWithPassword(credentials);
      if (error) setMessage(error.message);
      else setMessage(isSignup ? 'Cadastro iniciado. Confira seu e-mail para confirmar a conta.' : '');
    } catch {
      setMessage('Não foi possível conectar ao serviço de autenticação. Tente novamente.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-screen">
      <section className="auth-card">
        <div className="brand-mark">L</div>
        <p className="eyebrow">SEU SISTEMA PESSOAL</p>
        <h1>Mais clareza.<br /><span>Mais controle.</span></h1>
        <p className="muted">{isSignup ? 'Crie sua conta e organize o que importa em um só lugar.' : 'Entre no LifeOS e organize o que importa em um só lugar.'}</p>
        {!supabase && <div className="notice">Configure VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY para conectar o banco.</div>}
        <form className="stack" onSubmit={handleSubmit}>
          <label>E-mail<input name="email" type="email" placeholder="voce@email.com" required autoComplete="email" /></label>
          <label>Senha<input name="password" type="password" placeholder="Mínimo de 6 caracteres" required minLength={6} autoComplete={isSignup ? 'new-password' : 'current-password'} /></label>
          <button className="primary-btn" type="submit" disabled={!supabase || busy}>{isSignup ? 'Criar conta' : 'Entrar'} <span aria-hidden="true">→</span></button>
        </form>
        <button className="text-btn" type="button" onClick={() => { setMode(isSignup ? 'login' : 'signup'); setMessage(''); }}>
          {isSignup ? 'Já tem conta? Entrar' : 'Ainda não tem conta? Criar cadastro'}
        </button>
        <p className="form-message" role="status">{message}</p>
      </section>
      <div className="auth-decoration" aria-hidden="true"><div className="orb orb-one" /><div className="orb orb-two" /><span>PLAN · BUILD · LIVE</span></div>
    </main>
  );
}
