export type TabId = 'home' | 'menu' | 'cart' | 'reserve' | 'admin';

export type MenuCategory =
  | 'breakfast'
  | 'mains'
  | 'craft'
  | 'woodfired'
  | 'beverages'
  | 'desserts';

export type HomeHighlightCategory = 'all' | 'primi' | 'woodfired' | 'dolci';

export type DietaryTag =
  | 'Gluten-Free'
  | 'Vegetarian'
  | 'Nut-Free'
  | 'Halal Friendly'
  | "Chef's Signature";

export interface MenuItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  price: number;
  category: MenuCategory;
  homeGroup?: 'primi' | 'woodfired' | 'dolci';
  portionLabel?: string;
  kcal?: number;
  rating: number;
  reviewCount: number;
  image: string;
  prepNote: string;
  station: string;
  stockCount: number;
  available: boolean;
  dietary: DietaryTag[];
  featuredHome?: boolean;
  badgeText?: string;
}

export interface CartItem {
  itemId: string;
  quantity: number;
  notes?: string;
}

export type OrderMode = 'delivery' | 'pickup';
export type PaymentMethod = 'apple' | 'card' | 'cash';
export type TicketStatus = 'pending' | 'preparing' | 'ready' | 'completed';

export interface OrderTicketItem {
  title: string;
  quantity: number;
  station: string;
}

export interface OrderTicket {
  id: string;
  customerName: string;
  tableOrType: string;
  timeAgo: string;
  total: number;
  status: TicketStatus;
  items: OrderTicketItem[];
  courierNote?: string;
}

export type ReservationStatus = 'Seated' | 'Confirmed' | 'Cancelled';

export interface Reservation {
  id: string;
  code: string;
  guestName: string;
  partySize: string;
  partyShort: string;
  date: string;
  time: string;
  seatingArea: string;
  tableLabel: string;
  occasion: string;
  notes: string;
  phone: string;
  email: string;
  status: ReservationStatus;
}

export interface DiningSpace {
  id: string;
  selectValue: string;
  tag: string;
  title: string;
  description: string;
  detailLabel: string;
  image: string;
}

export interface Testimonial {
  id: string;
  initials: string;
  name: string;
  role: string;
  dateLabel: string;
  quote: string;
  rating: number;
}
