import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { categoriesAPI } from '../services/api';
import PartnerCard from '../components/PartnerCard';

const Category = () => {
  const { id } = useParams();
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategory = async () => {
      try {
        const data = await categoriesAPI.getById(id);
        setCategory(data);
      } catch (error) {
        console.error('Error fetching category:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchCategory();
  }, [id]);

  if (loading) {
    return (
      <div className="loading-container" style={{ minHeight: '60vh' }}>
        <div className="spinner" />
      </div>
    );
  }

  if (!category) {
    return (
      <div className="empty-state" style={{ minHeight: '60vh' }}>
        <h3>Catégorie non trouvée</h3>
        <Link to="/" className="btn btn-primary">
          Retour à l'accueil
        </Link>
      </div>
    );
  }

  return (
    <div className="category-page">
      <div
        className="category-header"
        style={{ background: `linear-gradient(135deg, ${category.color}dd 0%, ${category.color} 100%)` }}
      >
        <div className="category-header-content">
          <Link to="/" className="back-link">
            <ArrowLeft size={20} />
            Retour
          </Link>
          <h1>{category.name}</h1>
          <p>{category.description}</p>
          <span className="category-count">
            {category.partners?.length || 0} établissement{category.partners?.length > 1 ? 's' : ''}
          </span>
        </div>
      </div>

      <div className="category-content">
        {category.partners?.length > 0 ? (
          <div className="partner-grid">
            {category.partners.map((partner) => (
              <PartnerCard key={partner.id} partner={{ ...partner, category }} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h3>Aucun établissement</h3>
            <p>Il n'y a pas encore d'établissement dans cette catégorie.</p>
            <Link to="/" className="btn btn-primary">
              Explorer d'autres catégories
            </Link>
          </div>
        )}
      </div>

      <style>{`
        .category-page {
          min-height: 100vh;
        }

        .category-header {
          padding: 3rem 1.5rem;
          color: white;
        }

        .category-header-content {
          max-width: 1200px;
          margin: 0 auto;
        }

        .back-link {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          color: rgba(255, 255, 255, 0.9);
          font-size: 0.875rem;
          margin-bottom: 1rem;
        }

        .back-link:hover {
          color: white;
        }

        .category-header h1 {
          font-size: 2.5rem;
          font-weight: 700;
          margin-bottom: 0.5rem;
        }

        .category-header p {
          font-size: 1.125rem;
          opacity: 0.9;
          margin-bottom: 1rem;
        }

        .category-count {
          font-size: 0.875rem;
          background: rgba(255, 255, 255, 0.2);
          padding: 0.375rem 0.875rem;
          border-radius: var(--radius-full);
        }

        .category-content {
          max-width: 1200px;
          margin: 0 auto;
          padding: 2rem 1.5rem;
        }

        .partner-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.5rem;
        }

        @media (max-width: 1024px) {
          .partner-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 640px) {
          .partner-grid {
            grid-template-columns: 1fr;
          }
        }

        .empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 4rem 1.5rem;
          text-align: center;
          background: white;
          border-radius: var(--radius-lg);
        }

        .empty-state h3 {
          font-size: 1.125rem;
          font-weight: 600;
          margin-bottom: 0.5rem;
        }

        .empty-state p {
          font-size: 0.875rem;
          color: var(--gray-500);
          max-width: 300px;
          margin-bottom: 1.5rem;
        }

        .loading-container {
          display: flex;
          align-items: center;
          justify-content: center;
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

export default Category;
