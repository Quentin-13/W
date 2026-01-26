import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CalendarDays, Clock, MapPin, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { bookingsAPI } from '../services/api';

const UserBookings = () => {
  const navigate = useNavigate();
  const { isAuthenticated, isUser, loading: authLoading } = useAuth();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('upcoming');

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/login');
    }
  }, [authLoading, isAuthenticated, navigate]);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const data = await bookingsAPI.getUserBookings();
        setBookings(data);
      } catch (error) {
        console.error('Error fetching bookings:', error);
      } finally {
        setLoading(false);
      }
    };

    if (isUser) {
      fetchBookings();
    }
  }, [isUser]);

  const handleCancel = async (bookingId) => {
    if (!confirm('Êtes-vous sûr de vouloir annuler cette réservation ?')) return;

    try {
      await bookingsAPI.cancel(bookingId);
      setBookings(bookings.map(b =>
        b.id === bookingId ? { ...b, status: 'cancelled' } : b
      ));
    } catch (error) {
      console.error('Error cancelling booking:', error);
    }
  };

  const upcomingBookings = bookings.filter(b => b.status === 'confirmed');
  const pastBookings = bookings.filter(b => b.status !== 'confirmed');

  const displayedBookings = activeTab === 'upcoming' ? upcomingBookings : pastBookings;

  const statusLabels = {
    confirmed: 'Confirmée',
    completed: 'Terminée',
    cancelled: 'Annulée',
    'no-show': 'Non-venue',
  };

  const statusColors = {
    confirmed: { bg: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' },
    completed: { bg: 'rgba(34, 197, 94, 0.1)', color: '#22c55e' },
    cancelled: { bg: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' },
    'no-show': { bg: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' },
  };

  if (authLoading || loading) {
    return (
      <div className="loading-container" style={{ minHeight: '60vh' }}>
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div className="bookings-page">
      <div className="bookings-header">
        <h1>Mes réservations</h1>
        <p>Gérez vos réservations passées et à venir</p>
      </div>

      <div className="bookings-content">
        <div className="tabs">
          <button
            className={`tab ${activeTab === 'upcoming' ? 'active' : ''}`}
            onClick={() => setActiveTab('upcoming')}
          >
            À venir ({upcomingBookings.length})
          </button>
          <button
            className={`tab ${activeTab === 'past' ? 'active' : ''}`}
            onClick={() => setActiveTab('past')}
          >
            Historique ({pastBookings.length})
          </button>
        </div>

        {displayedBookings.length > 0 ? (
          <div className="bookings-list">
            {displayedBookings.map((booking) => (
              <div key={booking.id} className="booking-card">
                <div className="booking-image">
                  <img
                    src={booking.partner?.images?.[0] || 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=400'}
                    alt={booking.partner?.businessName}
                  />
                </div>
                <div className="booking-details">
                  <div className="booking-header">
                    <div>
                      <Link to={`/partner/${booking.partner?.id}`} className="booking-business">
                        {booking.partner?.businessName}
                      </Link>
                      <span className="booking-service">{booking.service?.name}</span>
                    </div>
                    <span
                      className="booking-status"
                      style={{
                        background: statusColors[booking.status]?.bg,
                        color: statusColors[booking.status]?.color,
                      }}
                    >
                      {statusLabels[booking.status]}
                    </span>
                  </div>

                  <div className="booking-meta">
                    <span className="meta-item">
                      <CalendarDays size={16} />
                      {new Date(booking.date).toLocaleDateString('fr-FR', {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long',
                      })}
                    </span>
                    <span className="meta-item">
                      <Clock size={16} />
                      {booking.time}
                    </span>
                    <span className="meta-item">
                      <MapPin size={16} />
                      {booking.partner?.address?.split(',')[0]}
                    </span>
                  </div>

                  <div className="booking-footer">
                    <span className="booking-price">
                      {booking.totalPrice === 0 ? 'Gratuit' : `${booking.totalPrice}€`}
                    </span>
                    {booking.status === 'confirmed' && (
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => handleCancel(booking.id)}
                      >
                        <X size={16} />
                        Annuler
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">
              <CalendarDays size={48} />
            </div>
            <h3>
              {activeTab === 'upcoming'
                ? 'Aucune réservation à venir'
                : 'Aucune réservation passée'}
            </h3>
            <p>
              {activeTab === 'upcoming'
                ? 'Découvrez nos partenaires et réservez votre premier rendez-vous'
                : 'Vos réservations passées apparaîtront ici'}
            </p>
            {activeTab === 'upcoming' && (
              <Link to="/search" className="btn btn-primary">
                Explorer les services
              </Link>
            )}
          </div>
        )}
      </div>

      <style>{`
        .bookings-page {
          min-height: calc(100vh - 4rem);
          padding-bottom: 3rem;
        }

        .bookings-header {
          background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%);
          padding: 3rem 1.5rem;
          color: white;
        }

        .bookings-header h1 {
          font-size: 2rem;
          font-weight: 700;
          margin-bottom: 0.5rem;
        }

        .bookings-header p {
          opacity: 0.9;
        }

        .bookings-content {
          max-width: 800px;
          margin: 0 auto;
          padding: 1.5rem;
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

        .bookings-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .booking-card {
          display: flex;
          background: white;
          border-radius: var(--radius-lg);
          overflow: hidden;
          box-shadow: var(--shadow);
        }

        @media (max-width: 640px) {
          .booking-card {
            flex-direction: column;
          }
        }

        .booking-image {
          width: 160px;
          flex-shrink: 0;
        }

        @media (max-width: 640px) {
          .booking-image {
            width: 100%;
            height: 150px;
          }
        }

        .booking-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .booking-details {
          flex: 1;
          padding: 1.25rem;
          display: flex;
          flex-direction: column;
        }

        .booking-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 1rem;
        }

        .booking-business {
          font-weight: 600;
          color: var(--gray-900);
          display: block;
          margin-bottom: 0.25rem;
        }

        .booking-business:hover {
          color: var(--primary);
        }

        .booking-service {
          font-size: 0.875rem;
          color: var(--gray-500);
        }

        .booking-status {
          font-size: 0.75rem;
          font-weight: 500;
          padding: 0.25rem 0.75rem;
          border-radius: var(--radius-full);
        }

        .booking-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 1rem;
          margin-bottom: 1rem;
        }

        .meta-item {
          display: flex;
          align-items: center;
          gap: 0.375rem;
          font-size: 0.8125rem;
          color: var(--gray-600);
        }

        .booking-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: auto;
          padding-top: 1rem;
          border-top: 1px solid var(--gray-100);
        }

        .booking-price {
          font-size: 1.125rem;
          font-weight: 600;
          color: var(--gray-900);
        }

        .btn-sm {
          padding: 0.375rem 0.75rem;
          font-size: 0.8125rem;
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

        .empty-icon {
          width: 5rem;
          height: 5rem;
          background: var(--gray-100);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--gray-400);
          margin-bottom: 1.5rem;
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

export default UserBookings;
