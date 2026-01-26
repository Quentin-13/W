import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { categoriesAPI } from '../services/api';
import { Mail, Lock, Building2, MapPin, Phone, Eye, EyeOff, Check } from 'lucide-react';

const PartnerRegister = () => {
  const [step, setStep] = useState(1);
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    businessName: '',
    email: '',
    phone: '',
    password: '',
    categoryId: '',
    description: '',
    address: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { registerPartner } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    categoriesAPI.getAll().then(setCategories).catch(console.error);
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (step === 1) {
      if (!formData.businessName || !formData.email || !formData.password || !formData.categoryId) {
        setError('Veuillez remplir tous les champs obligatoires');
        return;
      }
      setStep(2);
      return;
    }

    setLoading(true);

    try {
      await registerPartner(formData);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const plans = [
    { id: 'starter', name: 'Starter', price: 'Gratuit', commission: '5%', features: ['Visibilité basique', 'Jusqu\'à 50 réservations/mois'] },
    { id: 'standard', name: 'Standard', price: '49€/mois', commission: '3%', features: ['Visibilité améliorée', 'Réservations illimitées', 'Statistiques basiques'], recommended: true },
    { id: 'premium', name: 'Premium', price: '99€/mois', commission: '2%', features: ['Visibilité prioritaire', 'Badge vérifié', 'Statistiques avancées', 'Support prioritaire'] },
  ];

  return (
    <div className="auth-page">
      <div className="auth-container" style={{ maxWidth: step === 1 ? '480px' : '700px' }}>
        <div className="auth-header">
          <h1>Devenir Partenaire</h1>
          <p>Développez votre activité avec BookAll</p>
        </div>

        {/* Progress */}
        <div className="progress-steps">
          <div className={`progress-step ${step >= 1 ? 'active' : ''}`}>
            <span className="step-number">1</span>
            <span className="step-label">Informations</span>
          </div>
          <div className="progress-line" />
          <div className={`progress-step ${step >= 2 ? 'active' : ''}`}>
            <span className="step-number">2</span>
            <span className="step-label">Offre</span>
          </div>
        </div>

        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          {step === 1 ? (
            <>
              <div className="form-group">
                <label className="form-label">Nom de l'établissement *</label>
                <div className="input-with-icon">
                  <Building2 size={18} className="input-icon" />
                  <input
                    type="text"
                    name="businessName"
                    className="form-input"
                    placeholder="Mon Restaurant"
                    value={formData.businessName}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Catégorie *</label>
                <select
                  name="categoryId"
                  className="form-input form-select"
                  value={formData.categoryId}
                  onChange={handleChange}
                  required
                  style={{ paddingLeft: '1rem' }}
                >
                  <option value="">Sélectionner une catégorie</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Email professionnel *</label>
                <div className="input-with-icon">
                  <Mail size={18} className="input-icon" />
                  <input
                    type="email"
                    name="email"
                    className="form-input"
                    placeholder="contact@entreprise.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Téléphone</label>
                <div className="input-with-icon">
                  <Phone size={18} className="input-icon" />
                  <input
                    type="tel"
                    name="phone"
                    className="form-input"
                    placeholder="01 23 45 67 89"
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Adresse</label>
                <div className="input-with-icon">
                  <MapPin size={18} className="input-icon" />
                  <input
                    type="text"
                    name="address"
                    className="form-input"
                    placeholder="12 Rue de Paris, 75001 Paris"
                    value={formData.address}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Mot de passe *</label>
                <div className="input-with-icon">
                  <Lock size={18} className="input-icon" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    className="form-input"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleChange}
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

              <button type="submit" className="btn btn-primary btn-lg">
                Continuer
              </button>
            </>
          ) : (
            <>
              <div className="plans-grid">
                {plans.map((plan) => (
                  <div key={plan.id} className={`plan-card ${plan.recommended ? 'recommended' : ''}`}>
                    {plan.recommended && (
                      <span className="plan-badge">Recommandé</span>
                    )}
                    <h3 className="plan-name">{plan.name}</h3>
                    <div className="plan-price">{plan.price}</div>
                    <div className="plan-commission">Commission: {plan.commission}</div>
                    <ul className="plan-features">
                      {plan.features.map((feature, i) => (
                        <li key={i}>
                          <Check size={16} />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <p className="plan-note">
                Vous pourrez changer de formule à tout moment depuis votre dashboard.
                Commencez gratuitement avec la formule Starter.
              </p>

              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setStep(1)}
                >
                  Retour
                </button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Création...' : 'Créer mon compte partenaire'}
                </button>
              </div>
            </>
          )}
        </form>

        <div className="auth-footer">
          <p>
            Déjà partenaire ?{' '}
            <Link to="/login">Se connecter</Link>
          </p>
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
          background: white;
          border-radius: var(--radius-xl);
          padding: 2rem;
          box-shadow: var(--shadow-lg);
          transition: max-width 0.3s ease;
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

        .progress-steps {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .progress-step {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          opacity: 0.5;
        }

        .progress-step.active {
          opacity: 1;
        }

        .step-number {
          width: 1.75rem;
          height: 1.75rem;
          border-radius: 50%;
          background: var(--gray-200);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.75rem;
          font-weight: 600;
        }

        .progress-step.active .step-number {
          background: var(--primary);
          color: white;
        }

        .step-label {
          font-size: 0.875rem;
          font-weight: 500;
        }

        .progress-line {
          width: 3rem;
          height: 2px;
          background: var(--gray-200);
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

        .form-select {
          appearance: none;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 0.75rem center;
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

        .plans-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1rem;
          margin-bottom: 1rem;
        }

        @media (max-width: 640px) {
          .plans-grid {
            grid-template-columns: 1fr;
          }
        }

        .plan-card {
          position: relative;
          border: 1px solid var(--gray-200);
          border-radius: var(--radius-lg);
          padding: 1.25rem;
          text-align: center;
          transition: all var(--transition-fast);
        }

        .plan-card:hover {
          border-color: var(--primary-light);
        }

        .plan-card.recommended {
          border-color: var(--primary);
          background: rgba(99, 102, 241, 0.02);
        }

        .plan-badge {
          position: absolute;
          top: -0.625rem;
          left: 50%;
          transform: translateX(-50%);
          background: var(--primary);
          color: white;
          font-size: 0.625rem;
          font-weight: 600;
          padding: 0.25rem 0.75rem;
          border-radius: var(--radius-full);
          white-space: nowrap;
        }

        .plan-name {
          font-size: 1rem;
          font-weight: 600;
          margin-bottom: 0.5rem;
        }

        .plan-price {
          font-size: 1.25rem;
          font-weight: 700;
          color: var(--primary);
          margin-bottom: 0.25rem;
        }

        .plan-commission {
          font-size: 0.75rem;
          color: var(--gray-500);
          margin-bottom: 1rem;
        }

        .plan-features {
          list-style: none;
          text-align: left;
        }

        .plan-features li {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.8125rem;
          color: var(--gray-600);
          margin-bottom: 0.5rem;
        }

        .plan-features li svg {
          color: var(--success);
          flex-shrink: 0;
        }

        .plan-note {
          font-size: 0.8125rem;
          color: var(--gray-500);
          text-align: center;
          margin-bottom: 1.5rem;
        }

        .form-actions {
          display: flex;
          gap: 1rem;
        }

        .form-actions .btn {
          flex: 1;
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
      `}</style>
    </div>
  );
};

export default PartnerRegister;
