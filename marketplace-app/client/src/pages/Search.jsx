import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search as SearchIcon, SlidersHorizontal, X } from 'lucide-react';
import { partnersAPI, categoriesAPI } from '../services/api';
import PartnerCard from '../components/PartnerCard';

const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const initialCategory = searchParams.get('category') || '';

  const [query, setQuery] = useState(initialQuery);
  const [categoryId, setCategoryId] = useState(initialCategory);
  const [partners, setPartners] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    rating: '',
    priceRange: '',
  });

  useEffect(() => {
    categoriesAPI.getAll().then(setCategories).catch(console.error);
  }, []);

  useEffect(() => {
    const fetchPartners = async () => {
      setLoading(true);
      try {
        const params = {};
        if (query) params.search = query;
        if (categoryId) params.categoryId = categoryId;
        if (filters.rating) params.rating = filters.rating;
        if (filters.priceRange) params.priceRange = filters.priceRange;

        const data = await partnersAPI.getAll(params);
        setPartners(data);
      } catch (error) {
        console.error('Error fetching partners:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPartners();
  }, [query, categoryId, filters]);

  const handleSearch = (e) => {
    e.preventDefault();
    const newParams = new URLSearchParams();
    if (query) newParams.set('q', query);
    if (categoryId) newParams.set('category', categoryId);
    setSearchParams(newParams);
  };

  const clearFilters = () => {
    setQuery('');
    setCategoryId('');
    setFilters({ rating: '', priceRange: '' });
    setSearchParams({});
  };

  const hasActiveFilters = query || categoryId || filters.rating || filters.priceRange;

  return (
    <div className="search-page">
      <div className="search-header">
        <div className="search-header-content">
          <h1>Rechercher</h1>
          <p>Trouvez le professionnel idéal près de chez vous</p>
        </div>
      </div>

      <div className="search-content">
        {/* Search & Filters Bar */}
        <div className="search-controls">
          <form className="search-form" onSubmit={handleSearch}>
            <SearchIcon size={20} className="search-form-icon" />
            <input
              type="text"
              placeholder="Restaurant, coiffeur, spa..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="search-form-input"
            />
            <button type="submit" className="btn btn-primary">
              Rechercher
            </button>
          </form>

          <button
            className={`btn btn-secondary filter-toggle ${showFilters ? 'active' : ''}`}
            onClick={() => setShowFilters(!showFilters)}
          >
            <SlidersHorizontal size={18} />
            Filtres
          </button>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="filters-panel">
            <div className="filter-group">
              <label>Catégorie</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="form-input form-select"
              >
                <option value="">Toutes les catégories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label>Note minimum</label>
              <select
                value={filters.rating}
                onChange={(e) => setFilters({ ...filters, rating: e.target.value })}
                className="form-input form-select"
              >
                <option value="">Toutes les notes</option>
                <option value="4.5">4.5+ étoiles</option>
                <option value="4">4+ étoiles</option>
                <option value="3.5">3.5+ étoiles</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Gamme de prix</label>
              <select
                value={filters.priceRange}
                onChange={(e) => setFilters({ ...filters, priceRange: e.target.value })}
                className="form-input form-select"
              >
                <option value="">Tous les prix</option>
                <option value="€">€ - Économique</option>
                <option value="€€">€€ - Modéré</option>
                <option value="€€€">€€€ - Élevé</option>
                <option value="€€€€">€€€€ - Luxe</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button className="btn btn-ghost clear-filters" onClick={clearFilters}>
                <X size={16} />
                Effacer les filtres
              </button>
            )}
          </div>
        )}

        {/* Results */}
        <div className="search-results">
          <div className="results-header">
            <span className="results-count">
              {loading ? 'Recherche...' : `${partners.length} résultat${partners.length > 1 ? 's' : ''}`}
            </span>
          </div>

          {loading ? (
            <div className="loading-container">
              <div className="spinner" />
            </div>
          ) : partners.length > 0 ? (
            <div className="partner-grid">
              {partners.map((partner) => (
                <PartnerCard key={partner.id} partner={partner} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon">
                <SearchIcon size={32} />
              </div>
              <h3>Aucun résultat</h3>
              <p>Essayez de modifier vos critères de recherche ou explorez nos catégories</p>
              <button className="btn btn-primary" onClick={clearFilters}>
                Voir tous les établissements
              </button>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .search-page {
          min-height: 100vh;
        }

        .search-header {
          background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%);
          padding: 3rem 1.5rem;
          color: white;
        }

        .search-header-content {
          max-width: 1200px;
          margin: 0 auto;
        }

        .search-header h1 {
          font-size: 2rem;
          font-weight: 700;
          margin-bottom: 0.5rem;
        }

        .search-header p {
          opacity: 0.9;
        }

        .search-content {
          max-width: 1200px;
          margin: 0 auto;
          padding: 1.5rem;
        }

        .search-controls {
          display: flex;
          gap: 1rem;
          margin-bottom: 1.5rem;
        }

        @media (max-width: 640px) {
          .search-controls {
            flex-direction: column;
          }
        }

        .search-form {
          flex: 1;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: white;
          border: 1px solid var(--gray-200);
          border-radius: var(--radius-lg);
          padding: 0.5rem 0.5rem 0.5rem 1rem;
        }

        .search-form-icon {
          color: var(--gray-400);
          flex-shrink: 0;
        }

        .search-form-input {
          flex: 1;
          border: none;
          outline: none;
          font-size: 0.9375rem;
          padding: 0.5rem;
        }

        .filter-toggle {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .filter-toggle.active {
          background: var(--primary);
          color: white;
          border-color: var(--primary);
        }

        .filters-panel {
          display: flex;
          flex-wrap: wrap;
          gap: 1rem;
          padding: 1.5rem;
          background: white;
          border-radius: var(--radius-lg);
          margin-bottom: 1.5rem;
          box-shadow: var(--shadow);
        }

        .filter-group {
          flex: 1;
          min-width: 180px;
        }

        .filter-group label {
          display: block;
          font-size: 0.8125rem;
          font-weight: 500;
          color: var(--gray-700);
          margin-bottom: 0.375rem;
        }

        .form-input {
          width: 100%;
          padding: 0.625rem 1rem;
          font-size: 0.875rem;
          border: 1px solid var(--gray-200);
          border-radius: var(--radius);
          background: white;
          outline: none;
        }

        .form-select {
          appearance: none;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 0.75rem center;
          padding-right: 2.5rem;
        }

        .clear-filters {
          align-self: flex-end;
        }

        .results-header {
          margin-bottom: 1rem;
        }

        .results-count {
          font-size: 0.875rem;
          color: var(--gray-500);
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

        .loading-container {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 300px;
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

        .empty-state-icon {
          width: 4rem;
          height: 4rem;
          background: var(--gray-100);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--gray-400);
          margin-bottom: 1rem;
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
      `}</style>
    </div>
  );
};

export default Search;
