import { FormEvent, useMemo, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  ChefHat,
  Clock,
  CreditCard,
  Play,
  Plus,
  Printer,
  RefreshCw,
  Send,
  Thermometer,
  Utensils,
  X,
} from 'lucide-react';
import {
  MenuCategory,
  MenuItem,
  OrderTicket,
  Reservation,
  ReservationStatus,
  TicketStatus,
} from '../types/savora';
import { ResilientImage } from './ResilientImage';

interface AdminViewProps {
  orders: OrderTicket[];
  reservations: Reservation[];
  menuItems: MenuItem[];
  onUpdateOrderStatus: (orderId: string, status: TicketStatus) => void;
  onUpdateReservationStatus: (resId: string, status: ReservationStatus) => void;
  onUpdateMenuItemPrice: (itemId: string, price: number) => void;
  onToggleMenuItemAvailability: (itemId: string) => void;
  onAddMenuItem: (item: MenuItem) => void;
  onShowToast: (msg: string) => void;
}

type AdminTab = 'orders' | 'reservations' | 'menu';
type MenuFilter = 'all' | 'starters' | 'mains' | 'cellar';

export function AdminView({
  orders,
  reservations,
  menuItems,
  onUpdateOrderStatus,
  onUpdateReservationStatus,
  onUpdateMenuItemPrice,
  onToggleMenuItemAvailability,
  onAddMenuItem,
  onShowToast,
}: AdminViewProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('orders');
  const [menuFilter, setMenuFilter] = useState<MenuFilter>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [newDishTitle, setNewDishTitle] = useState('');
  const [newDishStation, setNewDishStation] = useState('Mains · Rotisserie');
  const [newDishPrice, setNewDishPrice] = useState('48.00');

  const dayRevenue = useMemo(() => {
    const base = 4290.0;
    const liveTotal = orders.reduce((acc, ord) => acc + ord.total, 0);
    return base + liveTotal;
  }, [orders]);

  const activeOrdersCount = orders.filter(
    (o) => o.status !== 'completed'
  ).length;
  const activeReservationsCount = reservations.filter(
    (r) => r.status !== 'Cancelled'
  ).length;

  const filteredMenuItems = useMemo(() => {
    if (menuFilter === 'all') return menuItems;
    if (menuFilter === 'starters') {
      return menuItems.filter(
        (m) => m.category === 'breakfast' || m.station === 'Cold Larder'
      );
    }
    if (menuFilter === 'mains') {
      return menuItems.filter(
        (m) =>
          m.category === 'mains' ||
          m.category === 'craft' ||
          m.category === 'woodfired'
      );
    }
    return menuItems.filter(
      (m) => m.category === 'beverages' || m.category === 'desserts'
    );
  }, [menuItems, menuFilter]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    window.setTimeout(() => {
      setIsRefreshing(false);
      onShowToast('Kitchen queue synchronized');
    }, 500);
  };

  const handleCreateDish = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newDishTitle.trim();
    if (!trimmed) return;
    const parsedPrice = parseFloat(newDishPrice);
    const price = Number.isFinite(parsedPrice) && parsedPrice > 0 ? parsedPrice : 36;

    let category: MenuCategory = 'mains';
    let station = 'Rotisserie';
    if (newDishStation.includes('Starter')) {
      category = 'breakfast';
      station = 'Cold Larder';
    } else if (newDishStation.includes('Dessert')) {
      category = 'desserts';
      station = 'Pastry';
    } else if (newDishStation.includes('Cellar')) {
      category = 'beverages';
      station = 'Cellar Bar';
    }

    const newItem: MenuItem = {
      id: `custom-${Date.now()}`,
      title: trimmed,
      subtitle: `${station} · Seasonal Kitchen Feature`,
      description: `Chef curated ${trimmed.toLowerCase()} prepared fresh to order from the ${station} station.`,
      price,
      category,
      portionLabel: 'Chef Special',
      kcal: 520,
      rating: 4.9,
      reviewCount: 1,
      image: '/src/assets/images/dish_short_rib_1795644507952.jpg',
      prepNote: '18 min prep',
      station,
      stockCount: 12,
      available: true,
      dietary: ["Chef's Signature"],
      badgeText: 'New Addition',
    };

    onAddMenuItem(newItem);
    setNewDishTitle('');
    setNewDishPrice('48.00');
    setIsAddModalOpen(false);
    onShowToast(`${trimmed} added to Savora menu`);
  };

  return (
    <div className="w-full pb-12 space-y-6">
      {/* Executive Kitchen Status Bar */}
      <div className="bg-inverse-surface text-inverse-on-surface py-4 shadow-md">
        <div className="max-w-6xl mx-auto px-4 md:px-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold text-secondary-fixed uppercase tracking-wider">
              Kitchen Status
            </p>
            <p className="text-base font-semibold text-surface-bright">
              Live Service · Peak Tempo
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm font-medium text-surface-container-high tabular-nums">
            <Thermometer className="w-4 h-4 text-tertiary-fixed" aria-hidden="true" />
            <span>Station 1: 420°F</span>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 md:px-8 space-y-6">
        {/* 4-Card Quick Metrics Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="bg-surface-container-lowest p-4 md:p-5 rounded-2xl shadow-sm space-y-2">
            <div className="flex items-center justify-between text-secondary">
              <span className="text-xs font-semibold">Day Revenue</span>
              <CreditCard className="w-4 h-4 text-primary" aria-hidden="true" />
            </div>
            <div className="text-xl md:text-2xl font-bold text-on-surface tabular-nums">
              ${dayRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <p className="text-xs font-semibold text-primary">
              +14% vs 30-day average
            </p>
          </div>

          <div className="bg-surface-container-lowest p-4 md:p-5 rounded-2xl shadow-sm space-y-2">
            <div className="flex items-center justify-between text-secondary">
              <span className="text-xs font-semibold">Live Orders</span>
              <ChefHat className="w-4 h-4 text-primary-container" aria-hidden="true" />
            </div>
            <div className="text-xl md:text-2xl font-bold text-on-surface tabular-nums">
              {activeOrdersCount}{' '}
              <span className="text-sm font-normal text-secondary">in queue</span>
            </div>
            <p className="text-xs text-on-surface-variant">
              Active across 4 stations
            </p>
          </div>

          <div className="bg-surface-container-lowest p-4 md:p-5 rounded-2xl shadow-sm space-y-2">
            <div className="flex items-center justify-between text-secondary">
              <span className="text-xs font-semibold">Bookings</span>
              <Utensils className="w-4 h-4 text-tertiary" aria-hidden="true" />
            </div>
            <div className="text-xl md:text-2xl font-bold text-on-surface tabular-nums">
              {activeReservationsCount + 25}{' '}
              <span className="text-sm font-normal text-secondary">tables</span>
            </div>
            <p className="text-xs font-semibold text-tertiary">
              92% Dining Hall capacity
            </p>
          </div>

          <div className="bg-surface-container-lowest p-4 md:p-5 rounded-2xl shadow-sm space-y-2">
            <div className="flex items-center justify-between text-secondary">
              <span className="text-xs font-semibold">Avg Prep Time</span>
              <Clock className="w-4 h-4 text-secondary" aria-hidden="true" />
            </div>
            <div className="text-xl md:text-2xl font-bold text-on-surface tabular-nums">
              18 <span className="text-sm font-normal text-secondary">mins</span>
            </div>
            <p className="text-xs text-secondary">Target: 20 mins or less</p>
          </div>
        </div>

        {/* Pacing Velocity Bar + Tab Switcher */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="bg-surface-container-low px-4 py-3 rounded-xl flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-on-surface">
              <BarChart3 className="w-4 h-4 text-primary" aria-hidden="true" />
              <span>Pacing Velocity</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-3.5 bg-primary/40 rounded-full" />
              <div className="w-1.5 h-5 bg-primary/60 rounded-full" />
              <div className="w-1.5 h-7 bg-primary rounded-full" />
              <div className="w-1.5 h-5 bg-primary/70 rounded-full" />
              <div className="w-1.5 h-3 bg-primary/30 rounded-full" />
              <span className="text-xs text-secondary ml-2 tabular-nums">
                Peak: 7:30 PM
              </span>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Admin sections"
            className="flex items-center bg-surface-container-high p-1 rounded-xl"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'orders'}
              onClick={() => setActiveTab('orders')}
              className={`min-h-[40px] px-4 py-1.5 rounded-lg text-xs md:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                activeTab === 'orders'
                  ? 'bg-inverse-surface text-inverse-on-surface shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Orders ({orders.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'reservations'}
              onClick={() => setActiveTab('reservations')}
              className={`min-h-[40px] px-4 py-1.5 rounded-lg text-xs md:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                activeTab === 'reservations'
                  ? 'bg-inverse-surface text-inverse-on-surface shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Tables ({reservations.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'menu'}
              onClick={() => setActiveTab('menu')}
              className={`min-h-[40px] px-4 py-1.5 rounded-lg text-xs md:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                activeTab === 'menu'
                  ? 'bg-inverse-surface text-inverse-on-surface shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Menu ({menuItems.length})
            </button>
          </div>
        </div>

        {/* SECTION 1: LIVE ORDERS */}
        {activeTab === 'orders' && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-secondary">Live Queue</p>
                <h2 className="font-display text-2xl font-semibold text-on-surface">
                  Incoming Culinary Tickets
                </h2>
              </div>
              <button
                type="button"
                aria-label="Refresh kitchen queue"
                onClick={handleRefresh}
                className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface hover:bg-surface-container-high cursor-pointer"
              >
                <RefreshCw
                  className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {orders.map((ticket) => (
                <article
                  key={ticket.id}
                  className="bg-surface-container-lowest rounded-2xl p-5 shadow-sm flex flex-col justify-between gap-4 border border-outline-variant/25"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-base font-bold text-on-surface tabular-nums">
                          {ticket.id}
                        </p>
                        <p className="text-xs text-secondary mt-0.5">
                          {ticket.customerName} · {ticket.tableOrType} · {ticket.timeAgo}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-base font-bold text-on-surface block tabular-nums">
                          ${ticket.total.toFixed(2)}
                        </span>
                        <span className="text-[11px] font-bold text-primary uppercase">
                          {ticket.status}
                        </span>
                      </div>
                    </div>

                    <div className="bg-surface-container-low p-3 rounded-xl space-y-1.5">
                      {ticket.items.map((item, idx) => (
                        <div
                          key={`${ticket.id}-${idx}`}
                          className="flex items-center justify-between text-xs gap-2"
                        >
                          <span className="text-on-surface font-medium truncate">
                            {item.quantity}x {item.title}
                          </span>
                          <span className="text-secondary shrink-0">
                            {item.station}
                          </span>
                        </div>
                      ))}
                      {ticket.courierNote && (
                        <p className="text-[11px] text-secondary pt-1 border-t border-outline-variant/20">
                          {ticket.courierNote}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <select
                      aria-label={`Order status for ${ticket.id}`}
                      value={ticket.status}
                      onChange={(e) =>
                        onUpdateOrderStatus(
                          ticket.id,
                          e.target.value as TicketStatus
                        )
                      }
                      className="min-h-[40px] bg-surface-container-high text-on-surface text-xs font-semibold rounded-lg px-2.5 focus:outline-none cursor-pointer"
                    >
                      <option value="pending">Pending</option>
                      <option value="preparing">Preparing</option>
                      <option value="ready">Ready</option>
                      <option value="completed">Completed</option>
                    </select>

                    {ticket.status === 'pending' && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateOrderStatus(ticket.id, 'preparing')
                        }
                        className="flex-1 min-h-[40px] bg-inverse-surface text-inverse-on-surface text-xs font-bold px-3 rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Acknowledge & Fire</span>
                      </button>
                    )}

                    {ticket.status === 'preparing' && (
                      <button
                        type="button"
                        onClick={() => onUpdateOrderStatus(ticket.id, 'ready')}
                        className="flex-1 min-h-[40px] bg-primary text-on-primary text-xs font-bold px-3 rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Mark as Ready</span>
                      </button>
                    )}

                    {ticket.status === 'ready' && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateOrderStatus(ticket.id, 'completed')
                        }
                        className="flex-1 min-h-[40px] bg-secondary text-on-secondary text-xs font-bold px-3 rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Dispatch Driver</span>
                      </button>
                    )}

                    {ticket.status === 'completed' && (
                      <span className="flex-1 text-center text-xs font-semibold text-secondary">
                        Fulfilled
                      </span>
                    )}

                    <button
                      type="button"
                      aria-label={`Print ticket ${ticket.id}`}
                      onClick={() =>
                        onShowToast(`Kitchen ticket ${ticket.id} sent to printer`)
                      }
                      className="w-10 h-10 bg-surface-container flex items-center justify-center text-on-surface rounded-lg hover:bg-surface-container-high cursor-pointer"
                    >
                      <Printer className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* SECTION 2: RESERVATIONS */}
        {activeTab === 'reservations' && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-secondary">
                  Floor & Seating
                </p>
                <h2 className="font-display text-2xl font-semibold text-on-surface">
                  Dining Room Manifest
                </h2>
              </div>
              <span className="text-xs font-bold text-on-surface">
                Evening Shift
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {reservations.map((res) => (
                <article
                  key={res.id}
                  className="bg-surface-container-lowest rounded-2xl p-5 shadow-sm flex flex-col justify-between gap-4 border border-outline-variant/25"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center font-bold text-xs shrink-0">
                          {res.partyShort}
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-on-surface font-sans">
                            {res.guestName}
                          </h3>
                          <p className="text-xs text-secondary tabular-nums">
                            {res.time} · {res.seatingArea}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-on-surface">
                        {res.tableLabel}
                      </span>
                    </div>

                    <div className="bg-surface-container-low p-3 rounded-xl text-xs text-on-surface-variant leading-relaxed">
                      {res.notes}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateReservationStatus(res.id, 'Seated')
                        }
                        className={`min-h-[36px] px-3 rounded-lg text-xs font-bold cursor-pointer ${
                          res.status === 'Seated'
                            ? 'bg-inverse-surface text-inverse-on-surface'
                            : 'bg-surface-container text-on-surface'
                        }`}
                      >
                        Seated
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateReservationStatus(res.id, 'Confirmed')
                        }
                        className={`min-h-[36px] px-3 rounded-lg text-xs font-bold cursor-pointer ${
                          res.status === 'Confirmed'
                            ? 'bg-primary-fixed text-on-primary-fixed'
                            : 'bg-surface-container text-on-surface'
                        }`}
                      >
                        Confirmed
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateReservationStatus(res.id, 'Cancelled')
                        }
                        className={`min-h-[36px] px-2.5 rounded-lg text-xs font-semibold cursor-pointer ${
                          res.status === 'Cancelled'
                            ? 'bg-error-container text-error'
                            : 'text-secondary hover:text-error'
                        }`}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* SECTION 3: MENU INVENTORY */}
        {activeTab === 'menu' && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-secondary">
                  Tasting & A La Carte
                </p>
                <h2 className="font-display text-2xl font-semibold text-on-surface">
                  Menu Inventory
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(true)}
                className="min-h-[44px] bg-primary text-on-primary px-4 py-2 rounded-xl text-xs md:text-sm font-bold flex items-center gap-1.5 shadow-sm hover:bg-primary-container active:scale-95 transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Add Dish</span>
              </button>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {(
                [
                  { id: 'all', label: `All Items (${menuItems.length})` },
                  { id: 'starters', label: 'Starters & Brunch' },
                  { id: 'mains', label: 'Mains & Hearth' },
                  { id: 'cellar', label: 'Cellar & Dolci' },
                ] as const
              ).map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setMenuFilter(chip.id)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    menuFilter === chip.id
                      ? 'bg-inverse-surface text-inverse-on-surface'
                      : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredMenuItems.map((dish) => (
                <article
                  key={dish.id}
                  className={`bg-surface-container-lowest rounded-2xl p-4 shadow-sm flex flex-col justify-between gap-3 border border-outline-variant/25 ${
                    !dish.available ? 'opacity-80' : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <ResilientImage
                      src={dish.image}
                      alt={dish.title}
                      className={`w-16 h-16 rounded-xl object-cover shrink-0 ${
                        !dish.available ? 'grayscale' : ''
                      }`}
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-bold text-on-surface truncate font-sans">
                        {dish.title}
                      </h3>
                      <p className="text-xs text-secondary mt-0.5">
                        {dish.station} ·{' '}
                        {dish.available
                          ? `In Stock (${dish.stockCount} left)`
                          : 'Sold Out'}
                      </p>
                    </div>
                  </div>

                  <div className="bg-surface-container-low p-3 rounded-xl flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <label
                        htmlFor={`price-${dish.id}`}
                        className="text-xs font-semibold text-secondary"
                      >
                        Price ($):
                      </label>
                      <input
                        id={`price-${dish.id}`}
                        type="number"
                        min="1"
                        step="0.5"
                        value={dish.price}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value);
                          if (Number.isFinite(val) && val > 0) {
                            onUpdateMenuItemPrice(dish.id, val);
                          }
                        }}
                        className="w-20 min-h-[36px] bg-surface-container-lowest text-on-surface font-bold text-sm px-2 rounded-lg text-center tabular-nums focus:outline-none focus:ring-2 focus:ring-primary/30"
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-semibold ${
                          dish.available ? 'text-on-surface' : 'text-error'
                        }`}
                      >
                        {dish.available ? 'Available' : 'Sold Out'}
                      </span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={dish.available}
                        aria-label={`Toggle availability for ${dish.title}`}
                        onClick={() => onToggleMenuItemAvailability(dish.id)}
                        className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer ${
                          dish.available ? 'bg-primary' : 'bg-surface-dim'
                        }`}
                      >
                        <span
                          className={`w-5 h-5 bg-on-primary rounded-full block transition-transform shadow-sm ${
                            dish.available ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Add Dish Modal */}
      {isAddModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Add menu dish"
        >
          <form
            onSubmit={handleCreateDish}
            className="bg-surface-container-lowest rounded-2xl w-full max-w-sm p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-semibold text-on-surface">
                Add Menu Item
              </h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setIsAddModalOpen(false)}
                className="w-9 h-9 rounded-full flex items-center justify-center text-secondary hover:bg-surface-container cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label
                  htmlFor="new-dish-title"
                  className="text-xs font-semibold text-secondary block mb-1"
                >
                  Dish Name
                </label>
                <input
                  id="new-dish-title"
                  type="text"
                  required
                  value={newDishTitle}
                  onChange={(e) => setNewDishTitle(e.target.value)}
                  placeholder="e.g., Braised Wagyu Cheek"
                  className="w-full min-h-[42px] bg-surface-container-low text-on-surface px-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>

              <div>
                <label
                  htmlFor="new-dish-station"
                  className="text-xs font-semibold text-secondary block mb-1"
                >
                  Course & Station
                </label>
                <select
                  id="new-dish-station"
                  value={newDishStation}
                  onChange={(e) => setNewDishStation(e.target.value)}
                  className="w-full min-h-[42px] bg-surface-container-low text-on-surface px-3 rounded-lg text-sm focus:outline-none"
                >
                  <option>Starter · Cold Larder</option>
                  <option>Mains · Rotisserie</option>
                  <option>Dessert · Pastry</option>
                  <option>Cellar Selection</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="new-dish-price"
                  className="text-xs font-semibold text-secondary block mb-1"
                >
                  Base Price ($ USD)
                </label>
                <input
                  id="new-dish-price"
                  type="number"
                  min="1"
                  step="0.5"
                  required
                  value={newDishPrice}
                  onChange={(e) => setNewDishPrice(e.target.value)}
                  className="w-full min-h-[42px] bg-surface-container-low text-on-surface px-3 rounded-lg text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="flex-1 min-h-[44px] rounded-xl bg-surface-container text-on-surface text-sm font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 min-h-[44px] rounded-xl bg-primary text-on-primary text-sm font-bold shadow-sm hover:bg-primary-container cursor-pointer"
              >
                Save Dish
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
