import { Link } from 'react-router-dom';
import {
  Utensils,
  Scissors,
  Sparkles,
  Stethoscope,
  Dumbbell,
  Heart,
  Car,
  Calendar
} from 'lucide-react';

const iconMap = {
  utensils: Utensils,
  scissors: Scissors,
  sparkles: Sparkles,
  stethoscope: Stethoscope,
  dumbbell: Dumbbell,
  heart: Heart,
  car: Car,
  calendar: Calendar,
};

const CategoryCard = ({ category }) => {
  const Icon = iconMap[category.icon] || Calendar;

  return (
    <Link to={`/category/${category.id}`} className="category-card">
      <div
        className="category-icon"
        style={{ backgroundColor: `${category.color}15`, color: category.color }}
      >
        <Icon size={28} />
      </div>
      <span className="category-name">{category.name}</span>
      {category.partnerCount !== undefined && (
        <span className="category-count">
          {category.partnerCount} établissement{category.partnerCount > 1 ? 's' : ''}
        </span>
      )}
    </Link>
  );
};

export default CategoryCard;
