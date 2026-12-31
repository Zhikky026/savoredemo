import { ShoppingBag } from 'lucide-react';
import { TabId } from '../types/savora';

interface HeaderProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  cartCount: number;
}

const DESKTOP_NAV_ITEMS: { id: TabId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'menu', label: 'Menu' },
  { id: 'reserve', label: 'Reserve' },
  { id: 'admin', label: 'Admin' },
];

export function Header({ activeTab, onSelectTab, cartCount }: HeaderProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 pt-safe bg-surface/90 backdrop-blur-xl border-b border-outline-variant/30">
      <div className="max-w-6xl mx-auto h-14 md:h-16 px-4 md:px-8 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="font-display text-2xl font-semibold tracking-tight text-on-surface whitespace-nowrap shrink-0 hover:text-primary transition-colors focus-visible:outline-2 focus-visible:outline-primary rounded-sm"
        >
          Savora
        </button>

        {/* Zone 2: Clean single-line typography navigation links on tablet/desktop */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {DESKTOP_NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-primary border-primary font-semibold'
                    : 'text-on-surface-variant border-transparent hover:text-on-surface hover:border-outline-variant'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary Cart Action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => onSelectTab('cart')}
            aria-label={`Open cart with ${cartCount} items`}
            className="relative min-h-[44px] min-w-[44px] px-3 rounded-lg flex items-center justify-center gap-2 text-sm font-semibold text-on-surface hover:bg-surface-container-low hover:text-primary transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-5 h-5" aria-hidden="true" />
            <span className="hidden sm:inline">Cart</span>
            <span className="min-w-[20px] h-5 px-1.5 bg-primary text-on-primary text-[11px] font-bold rounded-full flex items-center justify-center tabular-nums">
              {cartCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
