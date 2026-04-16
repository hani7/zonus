import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.username, form.password);
      toast.success('Connexion réussie !');
      navigate('/admin');
    } catch {
      setError('Identifiant ou mot de passe incorrect.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      {/* Left branding panel */}
      <div className="login-left">
        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>⚙️</div>
          <div className="login-logo">ZONETECHPRO</div>
          <div className="login-tagline">
            Système de gestion et de suivi des réparations Apple
          </div>
          <div style={{ marginTop: 40, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {['📱 iPhone', '💻 MacBook', '📟 iPad', '⌚ Apple Watch'].map(item => (
              <div key={item} style={{
                background: 'rgba(255,107,0,0.08)',
                border: '1px solid rgba(255,107,0,0.2)',
                borderRadius: 8,
                padding: '10px 20px',
                fontSize: 14,
                color: 'var(--text-secondary)',
              }}>
                {item}
              </div>
            ))}
          </div>
          <div style={{ marginTop: 32, fontSize: 12, color: 'var(--text-muted)' }}>
            +20 ans d'expertise  •  Kouba, Alger
          </div>
        </div>
      </div>

      {/* Right login form */}
      <div className="login-right">
        <div className="login-form-box">
          <h1 className="login-welcome">Bienvenue 👋</h1>
          <p className="login-sub">Connectez-vous à votre espace de gestion</p>

          {error && (
            <div className="alert alert-error">
              <span>⚠</span> {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="username">Nom d'utilisateur</label>
              <input
                id="username"
                type="text"
                className="form-control"
                placeholder="admin"
                value={form.username}
                onChange={e => setForm({ ...form, username: e.target.value })}
                required
                autoFocus
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="password">Mot de passe</label>
              <input
                id="password"
                type="password"
                className="form-control"
                placeholder="••••••••"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: 8, justifyContent: 'center' }}
              disabled={loading}
            >
              {loading ? 'Connexion...' : 'Se connecter'}
            </button>
          </form>

          <div className="divider" />
          <div style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-muted)' }}>
            <a href="/track" style={{ color: 'var(--accent)', textDecoration: 'none' }}>
              🔍 Suivi public des réparations
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
