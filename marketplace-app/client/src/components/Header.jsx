import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, Menu, X, User, LogOut, LayoutDashboard, Grid3X3 } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const Header = ({ onSearch }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { user, isAuthenticated, isPartner, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="logo">
          <div className="logo-icon">
            <Grid3X3 size={18} />
          </div>
          <span>BookAll</span>
        </Link>

        <form className="search-bar" onSubmit={handleSearch}>
          <Search className="search-icon" size={18} />
          <input
            type="text"
            className="search-input"
            placeholder="Rechercher un service, un lieu..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>

        <nav className="header-nav">
          {isAuthenticated ? (
            <>
              {isPartner ? (
                <Link
                  to="/dashboard"
                  className={`nav-link ${location.pathname === '/dashboard' ? 'active' : ''}`}
                >
                  <LayoutDashboard size={18} />
                  <span>Dashboard</span>
                </Link>
              ) : (
                <Link
                  to="/bookings"
                  className={`nav-link ${location.pathname === '/bookings' ? 'active' : ''}`}
                >
                  Mes réservations
                </Link>
              )}
              <div className="user-menu" style={{ position: 'relative' }}>
                <button
                  className="btn btn-ghost"
                  onClick={() => setMenuOpen(!menuOpen)}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                >
                  <User size={18} />
                  <span>{isPartner ? user?.businessName : user?.name}</span>
                </button>
                {menuOpen && (
                  <div
                    className="dropdown-menu"
                    style={{
                      position: 'absolute',
                      top: '100%',
                      right: 0,
                      marginTop: '0.5rem',
                      background: 'white',
                      borderRadius: 'var(--radius)',
                      boxShadow: 'var(--shadow-lg)',
                      minWidth: '180px',
                      padding: '0.5rem',
                      zIndex: 100,
                    }}
                  >
                    <button
                      onClick={handleLogout}
                      className="btn btn-ghost"
                      style={{ width: '100%', justifyContent: 'flex-start' }}
                    >
                      <LogOut size={16} />
                      Déconnexion
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">
                Connexion
              </Link>
              <Link to="/register" className="btn btn-primary">
                S'inscrire
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;
