import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, TrendingUp, Shield, Clock } from 'lucide-react';
import { categoriesAPI, partnersAPI } from '../services/api';
import CategoryCard from '../components/CategoryCard';
import PartnerCard from '../components/PartnerCard';

const Home = () => {
  const [categories, setCategories] = useState([]);
  const [popularPartners, setPopularPartners] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [categoriesData, partnersData] = await Promise.all([
          categoriesAPI.getAll(),
          partnersAPI.getPopular(),
        ]);
        setCategories(categoriesData);
        setPopularPartners(partnersData);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1>Tous vos besoins, <span>un seul endroit</span></h1>
          <p>
            Restaurants, coiffeurs, spa, médecins, sport... Réservez en quelques clics
            auprès de milliers de professionnels près de chez vous.
          </p>
          <div className="hero-buttons">
            <Link to="/search" className="btn btn-primary btn-lg">
              Explorer les services
              <ArrowRight size={20} />
            </Link>
            <Link to="/partner/register" className="btn btn-secondary btn-lg">
              Devenir partenaire
            </Link>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-cards">
            <div className="floating-card card-1">
              <span className="emoji">🍽️</span>
              <span>Restaurants</span>
            </div>
            <div className="floating-card card-2">
              <span className="emoji">💇</span>
              <span>Coiffeurs</span>
            </div>
            <div className="floating-card card-3">
              <span className="emoji">🧘</span>
              <span>Bien-être</span>
            </div>
            <div className="floating-card card-4">
              <span className="emoji">🏋️</span>
              <span>Sport</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features">
        <div className="feature">
          <div className="feature-icon" style={{ background: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary)' }}>
            <Clock size={24} />
          </div>
          <h3>Réservation instantanée</h3>
          <p>Réservez 24h/24 en quelques clics, sans appeler</p>
        </div>
        <div className="feature">
          <div className="feature-icon" style={{ background: 'rgba(34, 197, 94, 0.1)', color: 'var(--success)' }}>
            <Shield size={24} />
          </div>
          <h3>100% gratuit</h3>
          <p>Aucun frais pour les utilisateurs, jamais</p>
        </div>
        <div className="feature">
          <div className="feature-icon" style={{ background: 'rgba(249, 115, 22, 0.1)', color: 'var(--secondary)' }}>
            <TrendingUp size={24} />
          </div>
          <h3>Avis vérifiés</h3>
          <p>Des avis authentiques pour bien choisir</p>
        </div>
      </section>

      {/* Categories */}
      <section className="section">
        <div className="section-header">
          <h2>Explorez par catégorie</h2>
          <Link to="/categories" className="section-link">
            Voir tout <ArrowRight size={16} />
          </Link>
        </div>
        {loading ? (
          <div className="loading-container">
            <div className="spinner" />
          </div>
        ) : (
          <div className="category-grid">
            {categories.map((category) => (
              <CategoryCard key={category.id} category={category} />
            ))}
          </div>
        )}
      </section>

      {/* Popular Partners */}
      <section className="section">
        <div className="section-header">
          <h2>Les mieux notés</h2>
          <Link to="/search" className="section-link">
            Voir tout <ArrowRight size={16} />
          </Link>
        </div>
        {loading ? (
          <div className="loading-container">
            <div className="spinner" />
          </div>
        ) : (
          <div className="partner-grid">
            {popularPartners.map((partner) => (
              <PartnerCard key={partner.id} partner={partner} />
            ))}
          </div>
        )}
      </section>

      {/* CTA for Partners */}
      <section className="cta-section">
        <div className="cta-content">
          <h2>Vous êtes professionnel ?</h2>
          <p>
            Rejoignez des milliers de partenaires et augmentez votre visibilité.
            Gérez vos réservations simplement et développez votre activité.
          </p>
          <Link to="/partner/register" className="btn btn-primary btn-lg">
            Commencer gratuitement
            <ArrowRight size={20} />
          </Link>
        </div>
      </section>

      <style>{`
        .home-page {
          padding-bottom: 4rem;
        }

        /* Hero */
        .hero {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 3rem;
          padding: 4rem 2rem;
          max-width: 1400px;
          margin: 0 auto;
          align-items: center;
        }

        @media (max-width: 968px) {
          .hero {
            grid-template-columns: 1fr;
            text-align: center;
            padding: 2rem 1rem;
          }
        }

        .hero-content h1 {
          font-size: 3rem;
          font-weight: 800;
          line-height: 1.1;
          color: var(--gray-900);
          margin-bottom: 1.5rem;
        }

        .hero-content h1 span {
          background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        @media (max-width: 640px) {
          .hero-content h1 {
            font-size: 2rem;
          }
        }

        .hero-content p {
          font-size: 1.125rem;
          color: var(--gray-600);
          margin-bottom: 2rem;
          max-width: 500px;
        }

        @media (max-width: 968px) {
          .hero-content p {
            margin: 0 auto 2rem;
          }
        }

        .hero-buttons {
          display: flex;
          gap: 1rem;
          flex-wrap: wrap;
        }

        @media (max-width: 968px) {
          .hero-buttons {
            justify-content: center;
          }
        }

        .hero-visual {
          display: flex;
          justify-content: center;
          align-items: center;
        }

        @media (max-width: 968px) {
          .hero-visual {
            display: none;
          }
        }

        .hero-cards {
          position: relative;
          width: 300px;
          height: 300px;
        }

        .floating-card {
          position: absolute;
          background: white;
          padding: 1rem 1.5rem;
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow-lg);
          display: flex;
          align-items: center;
          gap: 0.75rem;
          font-weight: 500;
          animation: float 3s ease-in-out infinite;
        }

        .floating-card .emoji {
          font-size: 1.5rem;
        }

        .card-1 { top: 0; left: 0; animation-delay: 0s; }
        .card-2 { top: 20%; right: 0; animation-delay: 0.5s; }
        .card-3 { bottom: 20%; left: 10%; animation-delay: 1s; }
        .card-4 { bottom: 0; right: 10%; animation-delay: 1.5s; }

        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }

        /* Features */
        .features {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 2rem;
          padding: 3rem 2rem;
          max-width: 1200px;
          margin: 0 auto;
          background: white;
          border-radius: var(--radius-xl);
          box-shadow: var(--shadow);
        }

        @media (max-width: 768px) {
          .features {
            grid-template-columns: 1fr;
            gap: 1.5rem;
            margin: 0 1rem;
          }
        }

        .feature {
          text-align: center;
        }

        .feature-icon {
          width: 3rem;
          height: 3rem;
          border-radius: var(--radius);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 1rem;
        }

        .feature h3 {
          font-size: 1rem;
          font-weight: 600;
          margin-bottom: 0.5rem;
        }

        .feature p {
          font-size: 0.875rem;
          color: var(--gray-500);
        }

        /* Sections */
        .section {
          padding: 3rem 2rem;
          max-width: 1400px;
          margin: 0 auto;
        }

        .section-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 1.5rem;
        }

        .section-header h2 {
          font-size: 1.5rem;
          font-weight: 700;
        }

        .section-link {
          display: flex;
          align-items: center;
          gap: 0.25rem;
          font-size: 0.875rem;
          font-weight: 500;
          color: var(--primary);
        }

        .section-link:hover {
          text-decoration: underline;
        }

        /* CTA */
        .cta-section {
          margin: 2rem;
          background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%);
          border-radius: var(--radius-xl);
          padding: 4rem 2rem;
          text-align: center;
        }

        .cta-content {
          max-width: 600px;
          margin: 0 auto;
        }

        .cta-content h2 {
          font-size: 2rem;
          font-weight: 700;
          color: white;
          margin-bottom: 1rem;
        }

        .cta-content p {
          color: rgba(255, 255, 255, 0.9);
          margin-bottom: 2rem;
        }

        .cta-content .btn {
          background: white;
          color: var(--primary);
        }

        .cta-content .btn:hover {
          background: var(--gray-100);
        }

        .loading-container {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 200px;
        }

        .spinner {
          width: 2.5rem;
          height: 2.5rem;
          border: 3px solid var(--gray-200);
          border-top-color: var(--primary);
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Home;
