
import { useState } from 'react';
import Dashboard from './Dashboard';
import './App.css';

function TaskFlowLogo() {
  return (
    <div className="tf-logo">
      <span className="logo-t">T</span>
      <span className="logo-f">F</span>
    </div>
  );
}

function App() {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [registrationComplete, setRegistrationComplete] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [isAuthenticated, setIsAuthenticated] = useState(
    !!localStorage.getItem('taskflow_token')
  );

  const [currentUser, setCurrentUser] = useState(() => {
    const savedUser = localStorage.getItem('taskflow_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setIsLoading(true);

    try {
      const endpoint = isLogin ? 'login' : 'register';

      const response = await fetch(
        `https://taskflow-backend-uk8x.onrender.com/api/auth/${endpoint}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(
            isLogin
              ? { email, password }
              : { name, email, password }
          ),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Something went wrong.');
      }

      if (isLogin) {
        localStorage.setItem('taskflow_token', data.token);
        localStorage.setItem('taskflow_user', JSON.stringify(data.user));

        setCurrentUser(data.user);
        setIsAuthenticated(true);
      } else {
        setMessage('Account created successfully!');
        setRegistrationComplete(true);
        setName('');
        setPassword('');
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('taskflow_token');
    localStorage.removeItem('taskflow_user');

    setCurrentUser(null);
    setIsAuthenticated(false);
    setIsLogin(true);
    setPassword('');
    setMessage('');
  };

  if (isAuthenticated && currentUser) {
    return (
      <Dashboard
        user={currentUser}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <div className="page-container">
      <nav className="navbar">
        <div className="brand">
          <TaskFlowLogo />
          <span>TaskFlow</span>
        </div>
        <span className="nav-caption">YOUR PERSONAL WORKSPACE</span>
      </nav>

      <main className="main-layout">
        <section className="hero-section">
          <div className="hero-tag">
            <span className="live-dot"></span>
            PRODUCTIVITY, REDEFINED
          </div>

          <h1>
            Make every
            <br />
            day <span>count.</span>
          </h1>

          <p className="hero-description">
            Bring your tasks, goals and ideas together.
            Focus on what matters and make progress every day.
          </p>

          <div className="feature-list">
            <div className="feature"><span>✓</span> Organize your daily tasks</div>
            <div className="feature"><span>✓</span> Track your productivity</div>
            <div className="feature"><span>✓</span> Stay focused on your goals</div>
          </div>

          <div className="hero-decoration">
            <div className="orbit orbit-one"></div>
            <div className="orbit orbit-two"></div>
            <div className="orbit-core"><TaskFlowLogo /></div>
          </div>
        </section>

        <section className="auth-section">
          <div className="auth-card">
            <div className="card-top">
              <TaskFlowLogo />
              <span>TASKFLOW MEMBERSHIP</span>
            </div>

            <h2>{isLogin ? 'Welcome back.' : 'Join TaskFlow.'}</h2>

            <p className="card-description">
              {isLogin
                ? 'Your next productive day starts here.'
                : 'Create your account and take control.'}
            </p>

            <div className="auth-tabs">
              <button
                type="button"
                className={isLogin ? 'active' : ''}
                onClick={() => {
                  setIsLogin(true);
                  setMessage('');
                  setRegistrationComplete(false);
                }}
              >
                Login
              </button>

              <button
                type="button"
                className={!isLogin ? 'active' : ''}
                onClick={() => {
                  setIsLogin(false);
                  setMessage('');
                  setRegistrationComplete(false);
                }}
              >
                Register
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              {!isLogin && (
                <div className="input-group">
                  <label>FULL NAME</label>
                  <input
                    type="text"
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              )}

              <div className="input-group">
                <label>EMAIL ADDRESS</label>
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="input-group">
                <label>PASSWORD</label>
                <input
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                />
              </div>

              <button
                type="submit"
                className="submit-btn"
                disabled={isLoading}
              >
                {isLoading
                  ? 'PLEASE WAIT...'
                  : isLogin
                    ? 'SIGN IN TO TASKFLOW'
                    : 'CREATE ACCOUNT'}
                <span> →</span>
              </button>
            </form>

            {message && (
              <p className="auth-message" role="status">
                {message}
              </p>
            )}

            {registrationComplete && !isLogin && (
              <button
                type="button"
                className="go-login-btn"
                onClick={() => {
                  setIsLogin(true);
                  setRegistrationComplete(false);
                  setMessage('');
                }}
              >
                GO TO LOGIN →
              </button>
            )}

            <div className="card-footer">
              {isLogin ? "Don't have an account?" : 'Already a member?'}
              <span
                onClick={() => {
                  setIsLogin(!isLogin);
                  setMessage('');
                  setRegistrationComplete(false);
                }}
              >
                {isLogin ? ' Register' : ' Login'}
              </span>
            </div>

            <div className="security-note">
              <span>◆</span> YOUR WORKSPACE. YOUR PROGRESS.
            </div>
          </div>
        </section>
      </main>

      <footer className="page-footer">
        <span>© 2026 TASKFLOW</span>
        <span>PLAN SMARTER. ACHIEVE MORE.</span>
      </footer>
    </div>
  );
}

export default App;
