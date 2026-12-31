import { useCallback, useMemo, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { AdminView } from './components/AdminView';
import { BottomNav } from './components/BottomNav';
import { CartView } from './components/CartView';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { MenuView } from './components/MenuView';
import { ReserveView } from './components/ReserveView';
import {
  INITIAL_CART,
  INITIAL_MENU_ITEMS,
  INITIAL_ORDERS,
  INITIAL_RESERVATIONS,
} from './data/savoraData';
import {
  CartItem,
  MenuItem,
  OrderTicket,
  Reservation,
  ReservationStatus,
  TabId,
  TicketStatus,
} from './types/savora';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [menuItems, setMenuItems] = useState<MenuItem[]>(INITIAL_MENU_ITEMS);
  const [cart, setCart] = useState<CartItem[]>(INITIAL_CART);
  const [orders, setOrders] = useState<OrderTicket[]>(INITIAL_ORDERS);
  const [reservations, setReservations] =
    useState<Reservation[]>(INITIAL_RESERVATIONS);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2400);
  }, []);

  const handleSelectTab = useCallback((tab: TabId) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const handleAddToCart = useCallback(
    (dish: MenuItem) => {
      if (!dish.available) return;
      setCart((prev) => {
        const existing = prev.find((entry) => entry.itemId === dish.id);
        if (existing) {
          return prev.map((entry) =>
            entry.itemId === dish.id
              ? { ...entry, quantity: entry.quantity + 1 }
              : entry
          );
        }
        return [...prev, { itemId: dish.id, quantity: 1 }];
      });
      showToast(`${dish.title} ($${dish.price.toFixed(2)}) added to bag`);
    },
    [showToast]
  );

  const handleUpdateQty = useCallback((itemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((entry) =>
          entry.itemId === itemId
            ? { ...entry, quantity: entry.quantity + delta }
            : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((itemId: string) => {
    setCart((prev) => prev.filter((entry) => entry.itemId !== itemId));
  }, []);

  const handlePlaceOrder = useCallback((newOrder: OrderTicket) => {
    setOrders((prev) => [newOrder, ...prev]);
  }, []);

  const handleCreateReservation = useCallback((newRes: Reservation) => {
    setReservations((prev) => [newRes, ...prev]);
  }, []);

  const handleUpdateOrderStatus = useCallback(
    (orderId: string, status: TicketStatus) => {
      setOrders((prev) =>
        prev.map((ord) => (ord.id === orderId ? { ...ord, status } : ord))
      );
      showToast(`Ticket ${orderId} updated to ${status}`);
    },
    [showToast]
  );

  const handleUpdateReservationStatus = useCallback(
    (resId: string, status: ReservationStatus) => {
      setReservations((prev) =>
        prev.map((res) => (res.id === resId ? { ...res, status } : res))
      );
      showToast(`Table status set to ${status}`);
    },
    [showToast]
  );

  const handleUpdateMenuItemPrice = useCallback(
    (itemId: string, price: number) => {
      setMenuItems((prev) =>
        prev.map((item) => (item.id === itemId ? { ...item, price } : item))
      );
    },
    []
  );

  const handleToggleMenuItemAvailability = useCallback((itemId: string) => {
    setMenuItems((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, available: !item.available } : item
      )
    );
  }, []);

  const handleAddMenuItem = useCallback((newItem: MenuItem) => {
    setMenuItems((prev) => [newItem, ...prev]);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <Header
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        cartCount={cartCount}
      />

      <main className="flex-1 pt-14 md:pt-16 pb-20 md:pb-8">
        {activeTab === 'home' && (
          <HomeView
            menuItems={menuItems}
            onAddToCart={handleAddToCart}
            onNavigate={handleSelectTab}
          />
        )}

        {activeTab === 'menu' && (
          <MenuView
            menuItems={menuItems}
            cart={cart}
            onAddToCart={handleAddToCart}
            onUpdateQty={handleUpdateQty}
            onGoToCart={() => handleSelectTab('cart')}
          />
        )}

        {activeTab === 'cart' && (
          <CartView
            cart={cart}
            menuItems={menuItems}
            onUpdateQty={handleUpdateQty}
            onRemoveItem={handleRemoveItem}
            onPlaceOrder={handlePlaceOrder}
            onGoToMenu={() => handleSelectTab('menu')}
            onShowToast={showToast}
          />
        )}

        {activeTab === 'reserve' && (
          <ReserveView
            onCreateReservation={handleCreateReservation}
            onShowToast={showToast}
          />
        )}

        {activeTab === 'admin' && (
          <AdminView
            orders={orders}
            reservations={reservations}
            menuItems={menuItems}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onUpdateReservationStatus={handleUpdateReservationStatus}
            onUpdateMenuItemPrice={handleUpdateMenuItemPrice}
            onToggleMenuItemAvailability={handleToggleMenuItemAvailability}
            onAddMenuItem={handleAddMenuItem}
            onShowToast={showToast}
          />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        cartCount={cartCount}
      />

      {/* Global Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-inverse-surface text-inverse-on-surface shadow-xl text-xs md:text-sm font-semibold whitespace-nowrap"
        >
          <CheckCircle2
            className="w-4 h-4 text-tertiary-fixed shrink-0"
            aria-hidden="true"
          />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
