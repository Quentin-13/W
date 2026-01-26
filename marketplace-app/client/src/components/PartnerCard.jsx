import { Link } from 'react-router-dom';
import { Star, MapPin, Clock, BadgeCheck } from 'lucide-react';

const PartnerCard = ({ partner }) => {
  const defaultImage = 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800';

  return (
    <Link to={`/partner/${partner.id}`} className="card">
      <div className="card-image">
        <img
          src={partner.images?.[0] || defaultImage}
          alt={partner.businessName}
          loading="lazy"
        />
        {partner.verified && (
          <span
            className="badge badge-verified"
            style={{
              position: 'absolute',
              top: '0.75rem',
              right: '0.75rem',
            }}
          >
            <BadgeCheck size={14} />
            Vérifié
          </span>
        )}
      </div>
      <div className="card-body">
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <div>
            <h3 className="card-title">{partner.businessName}</h3>
            <p className="card-subtitle">{partner.category?.name}</p>
          </div>
          <span
            style={{
              fontSize: '0.875rem',
              fontWeight: 500,
              color: 'var(--gray-600)',
            }}
          >
            {partner.priceRange}
          </span>
        </div>

        <div className="card-meta">
          <span className="rating">
            <Star size={14} fill="currentColor" className="rating-star" />
            <span className="rating-value">{partner.rating.toFixed(1)}</span>
            <span className="rating-count">({partner.reviewCount})</span>
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <MapPin size={14} />
            {partner.address?.split(',')[0]}
          </span>
        </div>
      </div>
    </Link>
  );
};

export default PartnerCard;
