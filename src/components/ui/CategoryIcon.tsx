import {
  Backpack,
  BookOpen,
  CreditCard,
  Headphones,
  KeyRound,
  Package,
  Shirt,
  Watch,
} from 'lucide-react';
import { CategoryId } from '../../types';

export function CategoryIcon({
  category,
  className = 'h-4 w-4',
}: {
  category: CategoryId;
  className?: string;
}) {
  switch (category) {
    case 'electronics':
      return <Headphones className={className} aria-hidden="true" />;
    case 'keys':
      return <KeyRound className={className} aria-hidden="true" />;
    case 'id-cards':
      return <CreditCard className={className} aria-hidden="true" />;
    case 'bags':
      return <Backpack className={className} aria-hidden="true" />;
    case 'clothing':
      return <Shirt className={className} aria-hidden="true" />;
    case 'books':
      return <BookOpen className={className} aria-hidden="true" />;
    case 'accessories':
      return <Watch className={className} aria-hidden="true" />;
    default:
      return <Package className={className} aria-hidden="true" />;
  }
}
