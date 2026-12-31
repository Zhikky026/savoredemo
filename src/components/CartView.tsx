import { useEffect, useMemo, useState } from 'react';
import {
  BadgeCheck,
  Check,
  ChefHat,
  CreditCard,
  Lock,
  Minus,
  Phone,
  Plus,
  ReceiptText,
  Smartphone,
  Store,
  Trash2,
  Truck,
  Utensils,
  Wallet,
  X,
} from 'lucide-react';
import {
  CartItem,
  MenuItem,
  OrderMode,
  OrderTicket,
  PaymentMethod,
} from '../types/savora';
import { ResilientImage } from './ResilientImage';

interface CartViewProps {
  cart: CartItem[];
  menuItems: MenuItem[];
  onUpdateQty: (itemId: string, delta: number) => void;
  onRemoveItem: (itemId: string) => void;
  onPlaceOrder: (order: OrderTicket) => void;
  onGoToMenu: () => void;
  onShowToast: (msg: string) => void;
}

const TAX_RATE = 0.085;
const DELIVERY_FEE = 3.99;

export function CartView({
  cart,
  menuItems,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
  onGoToMenu,
  onShowToast,
}: CartViewProps) {
  const [orderMode, setOrderMode] = useState<OrderMode>('delivery');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('apple');
  const [tipSelection, setTipSelection] = useState<15 | 20 | 25 | 'custom'>(20);
  const [customTipInput, setCustomTipInput] = useState('10.00');

  const [guestName, setGuestName] = useState('Elena Rostova');
  const [guestPhone, setGuestPhone] = useState('+1 (415) 892-3401');
  const [deliveryAddress, setDeliveryAddress] = useState(
    '742 Evergreen Terrace, Nob Hill'
  );
  const [deliveryApt, setDeliveryApt] = useState('Penthouse 4B (Dial 042)');
  const [kitchenNotes, setKitchenNotes] = useState('');

  const [activeOrderModal, setActiveOrderModal] = useState<{
    orderId: string;
    total: number;
    mode: OrderMode;
    itemsSummary: string[];
  } | null>(null);
  const [remainingMinutes, setRemainingMinutes] = useState(28);
  const [receiptDownloaded, setReceiptDownloaded] = useState(false);

  const resolvedItems = useMemo(() => {
    return cart
      .map((entry) => {
        const dish = menuItems.find((m) => m.id === entry.itemId);
        if (!dish) return null;
        return { ...entry, dish };
      })
      .filter((x): x is { itemId: string; quantity: number; dish: MenuItem } => x !== null);
  }, [cart, menuItems]);

  const totalDishesCount = useMemo(
    () => resolvedItems.reduce((acc, row) => acc + row.quantity, 0),
    [resolvedItems]
  );

  const subtotal = useMemo(
    () =>
      resolvedItems.reduce(
        (acc, row) => acc + row.dish.price * row.quantity,
        0
      ),
    [resolvedItems]
  );

  const appliedDeliveryFee =
    resolvedItems.length > 0 && orderMode === 'delivery' ? DELIVERY_FEE : 0;
  const tax = subtotal * TAX_RATE;
  const tipAmount = useMemo(() => {
    if (resolvedItems.length === 0 || orderMode !== 'delivery') return 0;
    if (tipSelection === 'custom') {
      const parsed = parseFloat(customTipInput);
      return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
    }
    return (subtotal * tipSelection) / 100;
  }, [resolvedItems.length, orderMode, tipSelection, customTipInput, subtotal]);

  const grandTotal = subtotal + appliedDeliveryFee + tax + tipAmount;

  useEffect(() => {
    if (!activeOrderModal) return;
    setRemainingMinutes(activeOrderModal.mode === 'delivery' ? 28 : 16);
    const interval = window.setInterval(() => {
      setRemainingMinutes((prev) => (prev > 1 ? prev - 1 : 1));
    }, 60000);
    return () => window.clearInterval(interval);
  }, [activeOrderModal]);

  const handleConfirmOrder = () => {
    if (resolvedItems.length === 0) return;
    const orderNumber = `#SAV-${Math.floor(8500 + Math.random() * 490)}`;
    const newTicket: OrderTicket = {
      id: orderNumber,
      customerName: guestName.trim() || 'Savora Guest',
      tableOrType:
        orderMode === 'delivery' ? 'Takeaway / Delivery' : 'Sommelier Pickup',
      timeAgo: 'Just now',
      total: Number(grandTotal.toFixed(2)),
      status: 'pending',
      items: resolvedItems.map((row) => ({
        title: row.dish.title,
        quantity: row.quantity,
        station: row.dish.station,
      })),
      courierNote:
        orderMode === 'delivery'
          ? `Courier assigned · ${deliveryAddress}`
          : 'Counter pickup · Sommelier Desk',
    };

    onPlaceOrder(newTicket);
    setReceiptDownloaded(false);
    setActiveOrderModal({
      orderId: orderNumber,
      total: grandTotal,
      mode: orderMode,
      itemsSummary: resolvedItems.map(
        (r) => `${r.quantity}x ${r.dish.title} ($${(r.dish.price * r.quantity).toFixed(2)})`
      ),
    });
  };

  const handleDownloadReceipt = () => {
    if (!activeOrderModal) return;
    const lines = [
      'SAVORA ARTISANAL KITCHEN & CELLAR',
      '428 Epicurean Blvd, Downtown',
      '----------------------------------------',
      `Order Reference: ${activeOrderModal.orderId}`,
      `Guest: ${guestName}`,
      `Service Mode: ${activeOrderModal.mode === 'delivery' ? 'White-Glove Delivery' : 'Sommelier Counter Pickup'}`,
      '----------------------------------------',
      ...activeOrderModal.itemsSummary,
      '----------------------------------------',
      `Total Investment: $${activeOrderModal.total.toFixed(2)}`,
      'Thank you for dining with Savora.',
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Savora-Receipt-${activeOrderModal.orderId.replace('#', '')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setReceiptDownloaded(true);
    onShowToast(`Receipt compiled for ${activeOrderModal.orderId}`);
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 md:px-8 pt-4 pb-12 space-y-6">
      {/* Mode Selector: Delivery vs Pickup */}
      <div className="max-w-xl bg-surface-container-low p-1.5 rounded-xl shadow-sm flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setOrderMode('delivery')}
          className={`flex-1 min-h-[44px] py-2 px-3 rounded-lg flex items-center justify-center gap-2 text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
            orderMode === 'delivery'
              ? 'bg-primary text-on-primary shadow-sm'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <Truck className="w-4 h-4" aria-hidden="true" />
          <span>Delivery</span>
          <span className="text-xs opacity-85 font-normal">· 30–40 min</span>
        </button>

        <button
          type="button"
          onClick={() => setOrderMode('pickup')}
          className={`flex-1 min-h-[44px] py-2 px-3 rounded-lg flex items-center justify-center gap-2 text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
            orderMode === 'pickup'
              ? 'bg-primary text-on-primary shadow-sm'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <Store className="w-4 h-4" aria-hidden="true" />
          <span>Pickup</span>
          <span className="text-xs opacity-85 font-normal">· 15–20 min</span>
        </button>
      </div>

      {/* Main 2-column Responsive Checkout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Items + Guest Particulars */}
        <div className="lg:col-span-7 space-y-6">
          {/* Your Tasting Selection */}
          <section className="bg-surface-container-lowest rounded-2xl shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Utensils className="w-5 h-5 text-primary" aria-hidden="true" />
                <h2 className="font-display text-xl font-semibold text-on-surface">
                  Your Tasting Selection
                </h2>
              </div>
              <span className="text-xs font-semibold text-secondary tabular-nums">
                {totalDishesCount} {totalDishesCount === 1 ? 'Dish' : 'Dishes'}
              </span>
            </div>

            {resolvedItems.length === 0 ? (
              <div className="py-10 flex flex-col items-center justify-center text-center space-y-3">
                <div className="w-14 h-14 rounded-full bg-surface-container-high flex items-center justify-center text-secondary">
                  <Utensils className="w-6 h-6" aria-hidden="true" />
                </div>
                <p className="font-display text-xl font-semibold text-on-surface">
                  Your basket is waiting
                </p>
                <p className="text-sm text-secondary max-w-xs">
                  Explore our seasonal menu to curate your bespoke culinary tasting experience.
                </p>
                <button
                  type="button"
                  onClick={onGoToMenu}
                  className="min-h-[44px] px-5 py-2.5 bg-primary text-on-primary rounded-xl text-sm font-semibold hover:bg-primary-container cursor-pointer"
                >
                  Return to Menu
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {resolvedItems.map(({ dish, quantity }) => (
                  <div
                    key={dish.id}
                    className="flex gap-3.5 items-center bg-surface-container-low/70 p-3 rounded-xl"
                  >
                    <div className="w-20 h-20 rounded-lg overflow-hidden bg-surface-container shrink-0">
                      <ResilientImage
                        src={dish.image}
                        alt={dish.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start gap-2">
                        <h3 className="font-sans text-sm md:text-base font-semibold text-on-surface truncate">
                          {dish.title}
                        </h3>
                        <span className="text-base font-bold text-primary shrink-0 tabular-nums">
                          ${(dish.price * quantity).toFixed(2)}
                        </span>
                      </div>
                      <p className="text-xs text-secondary truncate mt-0.5">
                        {dish.subtitle}
                      </p>

                      <div className="flex items-center justify-between mt-2.5">
                        <div className="inline-flex items-center gap-1 bg-surface-container rounded-lg p-0.5">
                          <button
                            type="button"
                            aria-label={`Decrease ${dish.title}`}
                            onClick={() => onUpdateQty(dish.id, -1)}
                            className="w-9 h-9 flex items-center justify-center text-on-surface-variant hover:text-primary active:scale-90 transition-transform cursor-pointer"
                          >
                            <Minus className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <span className="text-sm font-bold w-6 text-center tabular-nums">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase ${dish.title}`}
                            onClick={() => onUpdateQty(dish.id, 1)}
                            className="w-9 h-9 flex items-center justify-center text-on-surface-variant hover:text-primary active:scale-90 transition-transform cursor-pointer"
                          >
                            <Plus className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>

                        <button
                          type="button"
                          aria-label={`Remove ${dish.title}`}
                          onClick={() => onRemoveItem(dish.id)}
                          className="w-10 h-10 flex items-center justify-center text-outline hover:text-error transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Dining Particulars Form */}
          <section className="bg-surface-container-lowest rounded-2xl shadow-sm p-5 space-y-4">
            <h2 className="font-display text-xl font-semibold text-on-surface">
              Dining Particulars
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="cust-name"
                  className="block text-xs font-semibold text-secondary mb-1"
                >
                  Full Guest Name
                </label>
                <input
                  id="cust-name"
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="w-full min-h-[44px] bg-surface-container-low text-on-surface rounded-lg px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>

              <div>
                <label
                  htmlFor="cust-phone"
                  className="block text-xs font-semibold text-secondary mb-1"
                >
                  Contact Phone
                </label>
                <input
                  id="cust-phone"
                  type="tel"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  className="w-full min-h-[44px] bg-surface-container-low text-on-surface rounded-lg px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
            </div>

            {orderMode === 'delivery' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="cust-address"
                    className="block text-xs font-semibold text-secondary mb-1"
                  >
                    Delivery Destination
                  </label>
                  <input
                    id="cust-address"
                    type="text"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    className="w-full min-h-[44px] bg-surface-container-low text-on-surface rounded-lg px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
                <div>
                  <label
                    htmlFor="cust-apt"
                    className="block text-xs font-semibold text-secondary mb-1"
                  >
                    Apt, Suite, or Buzzer (Optional)
                  </label>
                  <input
                    id="cust-apt"
                    type="text"
                    value={deliveryApt}
                    onChange={(e) => setDeliveryApt(e.target.value)}
                    className="w-full min-h-[44px] bg-surface-container-low text-on-surface rounded-lg px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
              </div>
            ) : (
              <div className="bg-surface-container-low p-3.5 rounded-xl flex items-start gap-3">
                <Store className="w-5 h-5 text-primary mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-on-surface">
                    Savora Kitchen & Cellar
                  </p>
                  <p className="text-xs text-secondary">
                    428 Epicurean Blvd, Downtown · Dedicated Sommelier Counter
                  </p>
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="cust-notes"
                className="block text-xs font-semibold text-secondary mb-1"
              >
                Sommelier Notes & Kitchen Allergies
              </label>
              <textarea
                id="cust-notes"
                rows={2}
                value={kitchenNotes}
                onChange={(e) => setKitchenNotes(e.target.value)}
                placeholder="Gate code, sear preferences, or nut allergies..."
                className="w-full bg-surface-container-low text-on-surface rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
              />
            </div>
          </section>
        </div>

        {/* Right Column: Payment, Gratuity & Order Summary */}
        <div className="lg:col-span-5 space-y-6">
          {/* Payment Method */}
          <section className="bg-surface-container-lowest rounded-2xl shadow-sm p-5 space-y-3.5">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-primary" aria-hidden="true" />
              <h2 className="font-display text-xl font-semibold text-on-surface">
                Payment Method
              </h2>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('apple')}
                className={`min-h-[56px] py-2.5 px-2 rounded-xl flex flex-col items-center justify-center gap-1 text-xs font-semibold transition-colors cursor-pointer ${
                  paymentMethod === 'apple'
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <Smartphone className="w-4 h-4" aria-hidden="true" />
                <span>Apple Pay</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('card')}
                className={`min-h-[56px] py-2.5 px-2 rounded-xl flex flex-col items-center justify-center gap-1 text-xs font-semibold transition-colors cursor-pointer ${
                  paymentMethod === 'card'
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <CreditCard className="w-4 h-4" aria-hidden="true" />
                <span>Card ·· 8841</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('cash')}
                className={`min-h-[56px] py-2.5 px-2 rounded-xl flex flex-col items-center justify-center gap-1 text-xs font-semibold transition-colors cursor-pointer ${
                  paymentMethod === 'cash'
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <Wallet className="w-4 h-4" aria-hidden="true" />
                <span>In Person</span>
              </button>
            </div>
          </section>

          {/* Summary Breakdown */}
          <section className="bg-surface-container-lowest rounded-2xl shadow-sm p-5 space-y-5">
            {orderMode === 'delivery' && (
              <div className="space-y-2.5">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-semibold text-on-surface">
                    Curated Courier Gratuity
                  </span>
                  <span className="text-sm font-bold text-primary tabular-nums">
                    ${tipAmount.toFixed(2)}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {([15, 20, 25] as const).map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setTipSelection(pct)}
                      className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors cursor-pointer tabular-nums ${
                        tipSelection === pct
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high'
                      }`}
                    >
                      {pct}%
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setTipSelection('custom')}
                    className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      tipSelection === 'custom'
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high'
                    }`}
                  >
                    Custom
                  </button>
                </div>

                {tipSelection === 'custom' && (
                  <div className="flex items-center gap-2 pt-1">
                    <label
                      htmlFor="custom-tip-input"
                      className="text-xs text-secondary whitespace-nowrap"
                    >
                      Custom Tip ($):
                    </label>
                    <input
                      id="custom-tip-input"
                      type="number"
                      min="0"
                      step="0.5"
                      value={customTipInput}
                      onChange={(e) => setCustomTipInput(e.target.value)}
                      className="w-28 min-h-[38px] bg-surface-container-low rounded-lg px-3 text-sm font-semibold text-on-surface tabular-nums focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                  </div>
                )}
              </div>
            )}

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between items-center text-secondary">
                <span>Course Subtotal</span>
                <span className="text-on-surface font-semibold tabular-nums">
                  ${subtotal.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center text-secondary">
                <span className="inline-flex items-center gap-1">
                  White-Glove Delivery
                  <BadgeCheck className="w-3.5 h-3.5 text-tertiary" aria-hidden="true" />
                </span>
                <span className="text-on-surface font-semibold tabular-nums">
                  {appliedDeliveryFee === 0
                    ? 'FREE'
                    : `$${appliedDeliveryFee.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between items-center text-secondary">
                <span>Tax (8.5%)</span>
                <span className="text-on-surface font-semibold tabular-nums">
                  ${tax.toFixed(2)}
                </span>
              </div>
              {orderMode === 'delivery' && (
                <div className="flex justify-between items-center text-secondary">
                  <span>Courier Care</span>
                  <span className="text-on-surface font-semibold tabular-nums">
                    ${tipAmount.toFixed(2)}
                  </span>
                </div>
              )}
            </div>

            <div className="p-3.5 bg-surface-container-low rounded-xl flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-secondary">Total Investment</p>
                <p className="text-[11px] text-secondary">
                  All taxes & fees included
                </p>
              </div>
              <span className="text-2xl font-bold text-primary tabular-nums">
                ${grandTotal.toFixed(2)}
              </span>
            </div>

            <button
              type="button"
              disabled={resolvedItems.length === 0}
              onClick={handleConfirmOrder}
              className={`w-full min-h-[52px] px-5 py-3.5 rounded-xl flex items-center justify-between shadow-md transition-all cursor-pointer ${
                resolvedItems.length === 0
                  ? 'bg-surface-dim text-secondary cursor-not-allowed'
                  : 'bg-primary hover:bg-primary-container text-on-primary active:scale-[0.98]'
              }`}
            >
              <span className="text-base font-semibold">
                Confirm & Place Order
              </span>
              <span className="text-sm font-bold bg-white/20 px-3 py-1 rounded-lg tabular-nums">
                ${grandTotal.toFixed(2)}
              </span>
            </button>
          </section>
        </div>
      </div>

      {/* Live Order Status & Tracking Modal */}
      {activeOrderModal && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Order tracking status"
        >
          <div className="w-full max-w-md bg-surface rounded-2xl shadow-2xl p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center text-primary">
                  <ChefHat className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-semibold text-on-surface">
                    Order Received
                  </h3>
                  <p className="text-xs font-semibold text-secondary tabular-nums">
                    Order {activeOrderModal.orderId}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close tracking modal"
                onClick={() => setActiveOrderModal(null)}
                className="w-10 h-10 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="bg-surface-container-high rounded-xl p-5 text-center space-y-1">
              <p className="text-xs font-semibold text-secondary">
                Anticipated Service Time
              </p>
              <div className="flex items-baseline justify-center gap-1.5 text-primary">
                <span className="font-display text-4xl font-bold tabular-nums">
                  {remainingMinutes}
                </span>
                <span className="text-base font-semibold text-secondary">
                  min remaining
                </span>
              </div>
              <p className="text-xs text-on-surface">
                Executive Chef is firing your tasting selection.
              </p>
            </div>

            <div className="space-y-4 px-1">
              <div className="flex items-start gap-3">
                <div className="flex flex-col items-center">
                  <div className="w-7 h-7 rounded-full bg-primary text-on-primary flex items-center justify-center">
                    <Check className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div className="w-0.5 h-7 bg-primary mt-1" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-on-surface">
                    Order Received
                  </p>
                  <p className="text-xs text-secondary">
                    Tickets delivered to kitchen station
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex flex-col items-center">
                  <div className="w-7 h-7 rounded-full bg-primary text-on-primary flex items-center justify-center">
                    <ChefHat className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div className="w-0.5 h-7 bg-surface-container-highest mt-1" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-on-surface">
                    Kitchen Atelier Firing
                  </p>
                  <p className="text-xs text-secondary">
                    Hand-plating and temperature checks
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-full bg-surface-container-highest text-secondary flex items-center justify-center">
                  {activeOrderModal.mode === 'delivery' ? (
                    <Truck className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Store className="w-4 h-4" aria-hidden="true" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-semibold text-secondary">
                    {activeOrderModal.mode === 'delivery'
                      ? 'Out with Private Courier'
                      : 'Ready for Counter Pickup'}
                  </p>
                  <p className="text-xs text-secondary">
                    {activeOrderModal.mode === 'delivery'
                      ? 'Climate-sealed insulation case'
                      : 'Available at Sommelier Desk'}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-surface-container-low p-3.5 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-secondary-fixed text-primary font-bold text-xs flex items-center justify-center">
                  MV
                </div>
                <div>
                  <p className="text-sm font-semibold text-on-surface">
                    Mathieu V.
                  </p>
                  <p className="text-xs text-secondary">
                    Dedicated Courier · 4.9 ★
                  </p>
                </div>
              </div>
              <a
                href="tel:+14158923401"
                aria-label="Call courier"
                className="w-10 h-10 rounded-full bg-surface-container-high text-primary flex items-center justify-center hover:bg-surface-container-highest"
              >
                <Phone className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={handleDownloadReceipt}
                className="w-full min-h-[44px] bg-surface-container-high hover:bg-surface-container-highest text-on-surface rounded-xl flex items-center justify-center gap-2 text-sm font-semibold transition-colors cursor-pointer"
              >
                <ReceiptText className="w-4 h-4" aria-hidden="true" />
                <span>
                  {receiptDownloaded
                    ? 'Receipt Downloaded'
                    : 'Download Fine Dining Receipt'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setActiveOrderModal(null)}
                className="w-full min-h-[44px] bg-primary text-on-primary rounded-xl text-sm font-semibold hover:bg-primary-container cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
