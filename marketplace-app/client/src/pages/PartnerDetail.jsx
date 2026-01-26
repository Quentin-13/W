import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Star,
  MapPin,
  Phone,
  Clock,
  BadgeCheck,
  Calendar,
  ChevronRight,
  X
} from 'lucide-react';
import { partnersAPI, bookingsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const PartnerDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, isUser } = useAuth();

  const [partner, setPartner] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('');
  const [guests, setGuests] = useState(1);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  useEffect(() => {
    const fetchPartner = async () => {
      try {
        const data = await partnersAPI.getById(id);
        setPartner(data);
      } catch (error) {
        console.error('Error fetching partner:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchPartner();
  }, [id]);

  const handleBookService = (service) => {
    if (!isAuthenticated) {
      navigate('/login?redirect=' + encodeURIComponent(window.location.pathname));
      return;
    }
    if (!isUser) {
      alert('Seuls les utilisateurs peuvent effectuer des réservations');
      return;
    }
    setSelectedService(service);
    setShowBookingModal(true);
  };

  const handleSubmitBooking = async (e) => {
    e.preventDefault();
    if (!selectedService || !bookingDate || !bookingTime) return;

    setBookingLoading(true);
    try {
      await bookingsAPI.create({
        partnerId: partner.id,
        serviceId: selectedService.id,
        date: bookingDate,
        time: bookingTime,
        guests,
      });
      setBookingSuccess(true);
      setTimeout(() => {
        setShowBookingModal(false);
        setBookingSuccess(false);
        setSelectedService(null);
        setBookingDate('');
        setBookingTime('');
        setGuests(1);
      }, 2000);
    } catch (error) {
      alert(error.message);
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container" style={{ minHeight: '60vh' }}>
        <div className="spinner" />
      </div>
    );
  }

  if (!partner) {
    return (
      <div className="empty-state" style={{ minHeight: '60vh' }}>
        <h3>Établissement non trouvé</h3>
        <p>Cet établissement n'existe pas ou a été supprimé.</p>
      </div>
    );
  }

  const defaultImage = 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200';

  return (
    <div className="partner-detail">
      {/* Hero Image */}
      <div className="partner-hero">
        <img src={partner.images?.[0] || defaultImage} alt={partner.businessName} />
        <div className="partner-hero-overlay" />
      </div>

      <div className="partner-content">
        {/* Header Info */}
        <div className="partner-header">
          <div className="partner-info">
            <div className="partner-badges">
              {partner.verified && (
                <span className="badge badge-verified">
                  <BadgeCheck size={14} />
                  Vérifié
                </span>
              )}
              <span className="badge badge-primary">{partner.category?.name}</span>
            </div>
            <h1>{partner.businessName}</h1>
            <div className="partner-meta">
              <span className="rating">
                <Star size={16} fill="currentColor" style={{ color: 'var(--warning)' }} />
                <strong>{partner.rating.toFixed(1)}</strong>
                <span>({partner.reviewCount} avis)</span>
              </span>
              <span className="meta-item">
                <MapPin size={16} />
                {partner.address}
              </span>
              <span className="meta-item">
                <Phone size={16} />
                {partner.phone}
              </span>
            </div>
          </div>
          <div className="partner-price">
            <span className="price-label">Gamme de prix</span>
            <span className="price-value">{partner.priceRange}</span>
          </div>
        </div>

        {/* Description */}
        <section className="partner-section">
          <h2>À propos</h2>
          <p>{partner.description}</p>
        </section>

        {/* Services */}
        <section className="partner-section">
          <h2>Services & Prestations</h2>
          <div className="services-list">
            {partner.services?.map((service) => (
              <div
                key={service.id}
                className="service-item"
                onClick={() => handleBookService(service)}
              >
                <div className="service-info">
                  <h4>{service.name}</h4>
                  <p>
                    <Clock size={14} />
                    {service.duration} min
                  </p>
                </div>
                <div className="service-action">
                  <span className="service-price">
                    {service.price === 0 ? 'Gratuit' : `${service.price}€`}
                  </span>
                  <ChevronRight size={20} />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Opening Hours */}
        <section className="partner-section">
          <h2>Horaires d'ouverture</h2>
          <div className="hours-list">
            {Object.entries(partner.openingHours || {}).map(([day, hours]) => (
              <div key={day} className="hours-item">
                <span className="hours-day">{day.charAt(0).toUpperCase() + day.slice(1)}</span>
                <span className={`hours-time ${hours === 'Fermé' ? 'closed' : ''}`}>
                  {hours}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Booking Modal */}
      {showBookingModal && (
        <div className="modal-overlay" onClick={() => setShowBookingModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                {bookingSuccess ? 'Réservation confirmée !' : 'Réserver'}
              </h3>
              <button className="modal-close" onClick={() => setShowBookingModal(false)}>
                <X size={20} />
              </button>
            </div>

            {bookingSuccess ? (
              <div className="modal-body" style={{ textAlign: 'center', padding: '3rem' }}>
                <div
                  style={{
                    width: '4rem',
                    height: '4rem',
                    background: 'rgba(34, 197, 94, 0.1)',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 1rem',
                    color: 'var(--success)',
                  }}
                >
                  <BadgeCheck size={32} />
                </div>
                <h4 style={{ marginBottom: '0.5rem' }}>Votre réservation est confirmée</h4>
                <p style={{ color: 'var(--gray-500)' }}>
                  Vous recevrez un email de confirmation.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmitBooking}>
                <div className="modal-body">
                  <div className="selected-service">
                    <span className="selected-label">Service sélectionné</span>
                    <div className="selected-service-info">
                      <span>{selectedService?.name}</span>
                      <span>
                        {selectedService?.price === 0
                          ? 'Gratuit'
                          : `${selectedService?.price}€`}
                      </span>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Date</label>
                    <input
                      type="date"
                      className="form-input"
                      value={bookingDate}
                      onChange={(e) => setBookingDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Heure</label>
                    <select
                      className="form-input form-select"
                      value={bookingTime}
                      onChange={(e) => setBookingTime(e.target.value)}
                      required
                    >
                      <option value="">Sélectionner une heure</option>
                      {['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30'].map((time) => (
                        <option key={time} value={time}>
                          {time}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Nombre de personnes</label>
                    <select
                      className="form-input form-select"
                      value={guests}
                      onChange={(e) => setGuests(Number(e.target.value))}
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                        <option key={n} value={n}>
                          {n} personne{n > 1 ? 's' : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowBookingModal(false)}
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={bookingLoading}
                  >
                    {bookingLoading ? 'Réservation...' : 'Confirmer'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      <style>{`
        .partner-detail {
          min-height: 100vh;
        }

        .partner-hero {
          position: relative;
          height: 350px;
          overflow: hidden;
        }

        .partner-hero img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .partner-hero-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(to bottom, transparent 50%, rgba(0,0,0,0.3));
        }

        .partner-content {
          max-width: 900px;
          margin: -4rem auto 0;
          padding: 0 1.5rem 3rem;
          position: relative;
        }

        .partner-header {
          background: white;
          border-radius: var(--radius-xl);
          padding: 2rem;
          box-shadow: var(--shadow-lg);
          display: flex;
          justify-content: space-between;
          gap: 2rem;
          margin-bottom: 2rem;
        }

        @media (max-width: 640px) {
          .partner-header {
            flex-direction: column;
          }
        }

        .partner-badges {
          display: flex;
          gap: 0.5rem;
          margin-bottom: 0.75rem;
        }

        .partner-info h1 {
          font-size: 1.75rem;
          font-weight: 700;
          margin-bottom: 1rem;
        }

        .partner-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 1rem;
          font-size: 0.875rem;
          color: var(--gray-600);
        }

        .partner-meta .rating {
          display: flex;
          align-items: center;
          gap: 0.25rem;
        }

        .meta-item {
          display: flex;
          align-items: center;
          gap: 0.375rem;
        }

        .partner-price {
          text-align: right;
        }

        .price-label {
          font-size: 0.75rem;
          color: var(--gray-500);
          display: block;
          margin-bottom: 0.25rem;
        }

        .price-value {
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--gray-900);
        }

        .partner-section {
          background: white;
          border-radius: var(--radius-lg);
          padding: 1.5rem;
          margin-bottom: 1.5rem;
          box-shadow: var(--shadow);
        }

        .partner-section h2 {
          font-size: 1.125rem;
          font-weight: 600;
          margin-bottom: 1rem;
        }

        .partner-section p {
          color: var(--gray-600);
          line-height: 1.7;
        }

        .services-list {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .service-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1rem;
          border: 1px solid var(--gray-200);
          border-radius: var(--radius);
          cursor: pointer;
          transition: all var(--transition-fast);
        }

        .service-item:hover {
          border-color: var(--primary);
          background: rgba(99, 102, 241, 0.02);
        }

        .service-info h4 {
          font-size: 0.9375rem;
          font-weight: 500;
          margin-bottom: 0.25rem;
        }

        .service-info p {
          display: flex;
          align-items: center;
          gap: 0.25rem;
          font-size: 0.8125rem;
          color: var(--gray-500);
        }

        .service-action {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .service-price {
          font-size: 1rem;
          font-weight: 600;
          color: var(--gray-900);
        }

        .hours-list {
          display: grid;
          gap: 0.5rem;
        }

        .hours-item {
          display: flex;
          justify-content: space-between;
          padding: 0.5rem 0;
          border-bottom: 1px solid var(--gray-100);
        }

        .hours-item:last-child {
          border-bottom: none;
        }

        .hours-day {
          font-weight: 500;
        }

        .hours-time {
          color: var(--gray-600);
        }

        .hours-time.closed {
          color: var(--danger);
        }

        /* Modal */
        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 1rem;
        }

        .modal {
          background: white;
          border-radius: var(--radius-xl);
          max-width: 450px;
          width: 100%;
          max-height: 90vh;
          overflow-y: auto;
        }

        .modal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1.25rem 1.5rem;
          border-bottom: 1px solid var(--gray-100);
        }

        .modal-title {
          font-size: 1.125rem;
          font-weight: 600;
        }

        .modal-close {
          background: none;
          border: none;
          padding: 0.5rem;
          cursor: pointer;
          color: var(--gray-400);
          border-radius: var(--radius);
        }

        .modal-close:hover {
          background: var(--gray-100);
        }

        .modal-body {
          padding: 1.5rem;
        }

        .modal-footer {
          display: flex;
          justify-content: flex-end;
          gap: 0.75rem;
          padding: 1rem 1.5rem;
          border-top: 1px solid var(--gray-100);
        }

        .selected-service {
          background: var(--gray-50);
          border-radius: var(--radius);
          padding: 1rem;
          margin-bottom: 1.5rem;
        }

        .selected-label {
          font-size: 0.75rem;
          color: var(--gray-500);
          display: block;
          margin-bottom: 0.5rem;
        }

        .selected-service-info {
          display: flex;
          justify-content: space-between;
          font-weight: 500;
        }

        .form-group {
          margin-bottom: 1rem;
        }

        .form-label {
          display: block;
          font-size: 0.875rem;
          font-weight: 500;
          color: var(--gray-700);
          margin-bottom: 0.375rem;
        }

        .form-input {
          width: 100%;
          padding: 0.625rem 1rem;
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

        .form-select {
          appearance: none;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 0.75rem center;
          padding-right: 2.5rem;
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

        .empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 3rem;
        }
      `}</style>
    </div>
  );
};

export default PartnerDetail;
