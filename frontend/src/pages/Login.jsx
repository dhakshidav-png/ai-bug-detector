import { useState } from 'react';
import { useApp } from '../App.jsx';
import { loginUser, registerUser } from '../services/api.js';

export default function Login() {
  const { login, showToast } = useApp();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = mode === 'login'
        ? await loginUser(username, password)
        : await registerUser(username, password, name, email);

      login(user);
      showToast(mode === 'login' ? `Welcome back, ${user.name}!` : `Account created — welcome, ${user.name}!`);
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '70vh' }}>
      <div className="panel" style={{ width: '100%', maxWidth: 380, padding: 32 }}>
        <div className="panel-header" style={{ marginBottom: 20 }}>
          <h3>{mode === 'login' ? 'Log in' : 'Create an account'}</h3>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <div className="setting-label" style={{ marginBottom: 6 }}>Username</div>
            <input
              className="settings-input"
              style={{ width: '100%' }}
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoFocus
              required
            />
          </div>

          <div>
            <div className="setting-label" style={{ marginBottom: 6 }}>Password</div>
            <input
              className="settings-input"
              style={{ width: '100%' }}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {mode === 'register' && (
            <>
              <div>
                <div className="setting-label" style={{ marginBottom: 6 }}>Full name</div>
                <input
                  className="settings-input"
                  style={{ width: '100%' }}
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div>
                <div className="setting-label" style={{ marginBottom: 6 }}>Email</div>
                <input
                  className="settings-input"
                  style={{ width: '100%' }}
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </>
          )}

          {error && <div style={{ color: 'var(--critical)', fontSize: '0.85rem' }}>{error}</div>}

          <button className="btn btn-primary" type="submit" disabled={loading} style={{ marginTop: 6 }}>
            {loading ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create account'}
          </button>
        </form>

        <div style={{ marginTop: 16, fontSize: '0.85rem', textAlign: 'center' }}>
          {mode === 'login' ? (
            <>Don't have an account?{' '}
              <a href="#" onClick={(e) => { e.preventDefault(); setError(''); setMode('register'); }}>Sign up</a>
            </>
          ) : (
            <>Already have an account?{' '}
              <a href="#" onClick={(e) => { e.preventDefault(); setError(''); setMode('login'); }}>Log in</a>
            </>
          )}
        </div>

        {mode === 'login' && (
          <div className="setting-desc" style={{ marginTop: 14, textAlign: 'center' }}>
            Demo account: <strong>demo</strong> / <strong>demo123</strong>
          </div>
        )}
      </div>
    </div>
  );
}
