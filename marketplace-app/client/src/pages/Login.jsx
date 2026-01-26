import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';

const Login = () => {
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';

  const [isPartner, setIsPartner] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { loginUser, loginPartner } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isPartner) {
        await loginPartner(email, password);
        navigate('/dashboard');
      } else {
        await loginUser(email, password);
        navigate(redirect);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-header">
          <h1>Connexion</h1>
          <p>Connectez-vous pour réserver vos services préférés</p>
        </div>

        <div className="tabs">
          <button
            className={`tab ${!isPartner ? 'active' : ''}`}
            onClick={() => setIsPartner(false)}
          >
            Utilisateur
          </button>
          <button
            className={`tab ${isPartner ? 'active' : ''}`}
            onClick={() => setIsPartner(true)}
          >
            Partenaire Pro
          </button>
        </div>

        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label className="form-label">Email</label>
            <div className="input-with-icon">
              <Mail size={18} className="input-icon" />
              <input
                type="email"
                className="form-input"
                placeholder="votre@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Mot de passe</label>
            <div className="input-with-icon">
              <Lock size={18} className="input-icon" />
              <input
                type={showPassword ? 'text' : 'password'}
                className="form-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="input-action"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Pas encore de compte ?{' '}
            <Link to={isPartner ? '/partner/register' : '/register'}>
              {isPartner ? 'Devenir partenaire' : "S'inscrire gratuitement"}
            </Link>
          </p>
        </div>

        {/* Demo credentials */}
        <div className="demo-credentials">
          <p><strong>Comptes de démo :</strong></p>
          <p>Utilisateur : user@test.com / password</p>
          <p>Partenaire : restaurant@test.com / password</p>
        </div>
      </div>

      <style>{`
        .auth-page {
          min-height: calc(100vh - 4rem);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2rem 1rem;
        }

        .auth-container {
          width: 100%;
          max-width: 420px;
          background: white;
          border-radius: var(--radius-xl);
          padding: 2rem;
          box-shadow: var(--shadow-lg);
        }

        .auth-header {
          text-align: center;
          margin-bottom: 1.5rem;
        }

        .auth-header h1 {
          font-size: 1.5rem;
          font-weight: 700;
          margin-bottom: 0.5rem;
        }

        .auth-header p {
          font-size: 0.875rem;
          color: var(--gray-500);
        }

        .tabs {
          display: flex;
          gap: 0.25rem;
          background: var(--gray-100);
          padding: 0.25rem;
          border-radius: var(--radius);
          margin-bottom: 1.5rem;
        }

        .tab {
          flex: 1;
          padding: 0.625rem 1rem;
          font-size: 0.875rem;
          font-weight: 500;
          color: var(--gray-600);
          background: transparent;
          border: none;
          border-radius: var(--radius-sm);
          cursor: pointer;
          transition: all var(--transition-fast);
        }

        .tab:hover {
          color: var(--gray-900);
        }

        .tab.active {
          background: white;
          color: var(--gray-900);
          box-shadow: var(--shadow-sm);
        }

        .alert {
          padding: 0.875rem 1rem;
          border-radius: var(--radius);
          margin-bottom: 1.5rem;
          font-size: 0.875rem;
        }

        .alert-error {
          background: rgba(239, 68, 68, 0.1);
          color: var(--danger);
          border: 1px solid rgba(239, 68, 68, 0.2);
        }

        .auth-form {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 0.375rem;
        }

        .form-label {
          font-size: 0.875rem;
          font-weight: 500;
          color: var(--gray-700);
        }

        .input-with-icon {
          position: relative;
          display: flex;
          align-items: center;
        }

        .input-icon {
          position: absolute;
          left: 1rem;
          color: var(--gray-400);
          pointer-events: none;
        }

        .form-input {
          width: 100%;
          padding: 0.75rem 1rem 0.75rem 2.75rem;
          font-size: 0.9375rem;
          border: 1px solid var(--gray-200);
          border-radius: var(--radius);
          background: white;
          outline: none;
          transition: all var(--transition-fast);
        }

        .form-input:focus {
          border-color: var(--primary);
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
        }

        .input-action {
          position: absolute;
          right: 0.75rem;
          background: none;
          border: none;
          padding: 0.25rem;
          color: var(--gray-400);
          cursor: pointer;
        }

        .input-action:hover {
          color: var(--gray-600);
        }

        .auth-form .btn {
          width: 100%;
          margin-top: 0.5rem;
        }

        .auth-footer {
          text-align: center;
          margin-top: 1.5rem;
          padding-top: 1.5rem;
          border-top: 1px solid var(--gray-100);
        }

        .auth-footer p {
          font-size: 0.875rem;
          color: var(--gray-600);
        }

        .auth-footer a {
          color: var(--primary);
          font-weight: 500;
        }

        .auth-footer a:hover {
          text-decoration: underline;
        }

        .demo-credentials {
          margin-top: 1.5rem;
          padding: 1rem;
          background: var(--gray-50);
          border-radius: var(--radius);
          font-size: 0.75rem;
          color: var(--gray-600);
        }

        .demo-credentials p {
          margin-bottom: 0.25rem;
        }
      `}</style>
    </div>
  );
};

export default Login;
