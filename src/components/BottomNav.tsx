import {
  BookOpen,
  CalendarDays,
  Home,
  ShoppingBag,
  SlidersHorizontal,
} from 'lucide-react';
import { TabId } from '../types/savora';

interface BottomNavProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  cartCount: number;
}

const TABS: {
  id: TabId;
  label: string;
  Icon: typeof Home;
}[] = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'menu', label: 'Menu', Icon: BookOpen },
  { id: 'cart', label: 'Cart', Icon: ShoppingBag },
  { id: 'reserve', label: 'Reserve', Icon: CalendarDays },
  { id: 'admin', label: 'Admin', Icon: SlidersHorizontal },
];

export function BottomNav({ activeTab, onSelectTab, cartCount }: BottomNavProps) {
  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 pb-safe bg-surface/95 backdrop-blur-xl border-t border-outline-variant/30 shadow-[0_-4px_20px_rgba(36,20,14,0.05)]"
    >
      <div className="grid grid-cols-5 items-center h-16 px-1">
        {TABS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center min-w-[44px] min-h-[48px] gap-0.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'text-primary font-semibold'
                  : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              <div className="relative flex items-center justify-center">
                <Icon className="w-5 h-5" strokeWidth={isActive ? 2.25 : 1.75} aria-hidden="true" />
                {id === 'cart' && cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 bg-primary text-on-primary text-[10px] font-bold rounded-full flex items-center justify-center leading-none tabular-nums">
                    {cartCount}
                  </span>
                )}
              </div>
              <span className="text-[11px] leading-tight tracking-tight">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
