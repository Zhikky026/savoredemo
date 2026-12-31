import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Flower2,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Star,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { CartItem, DietaryTag, MenuCategory, MenuItem } from '../types/savora';
import { ResilientImage } from './ResilientImage';

interface MenuViewProps {
  menuItems: MenuItem[];
  cart: CartItem[];
  onAddToCart: (item: MenuItem) => void;
  onUpdateQty: (itemId: string, delta: number) => void;
  onGoToCart: () => void;
}

type CategoryFilter = 'all' | MenuCategory;
type SortOption = 'recommended' | 'price-asc' | 'price-desc' | 'popular';

const CATEGORY_TABS: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'All Offerings' },
  { id: 'breakfast', label: 'Breakfast & Brunch' },
  { id: 'mains', label: 'Main Courses' },
  { id: 'craft', label: 'Artisanal Grill' },
  { id: 'woodfired', label: 'Woodfired Pizza' },
  { id: 'beverages', label: 'Cellar & Cocktails' },
  { id: 'desserts', label: 'Dolci & Finishes' },
];

const DIETARY_OPTIONS: DietaryTag[] = [
  'Gluten-Free',
  'Vegetarian',
  'Nut-Free',
  'Halal Friendly',
  "Chef's Signature",
];

const SORT_OPTIONS: { id: SortOption; label: string }[] = [
  { id: 'recommended', label: 'Recommended' },
  { id: 'price-asc', label: 'Price: Low to High' },
  { id: 'price-desc', label: 'Price: High to Low' },
  { id: 'popular', label: 'Most Popular' },
];

export function MenuView({
  menuItems,
  cart,
  onAddToCart,
  onUpdateQty,
  onGoToCart,
}: MenuViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDietary, setSelectedDietary] = useState<DietaryTag[]>([]);
  const [sortBy, setSortBy] = useState<SortOption>('recommended');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const qtyMap = useMemo(() => {
    const map = new Map<string, number>();
    cart.forEach((entry) => map.set(entry.itemId, entry.quantity));
    return map;
  }, [cart]);

  const { cartCount, cartSubtotal } = useMemo(() => {
    let count = 0;
    let total = 0;
    cart.forEach((entry) => {
      const dish = menuItems.find((m) => m.id === entry.itemId);
      if (dish) {
        count += entry.quantity;
        total += dish.price * entry.quantity;
      }
    });
    return { cartCount: count, cartSubtotal: total };
  }, [cart, menuItems]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = menuItems.filter((item) => {
      const matchesCat =
        selectedCategory === 'all' || item.category === selectedCategory;
      const matchesSearch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.subtitle.toLowerCase().includes(query);
      const matchesDiet =
        selectedDietary.length === 0 ||
        selectedDietary.every((tag) => item.dietary.includes(tag));
      return matchesCat && matchesSearch && matchesDiet;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'popular') {
      return [...list].sort((a, b) => b.reviewCount - a.reviewCount);
    }
    return list;
  }, [menuItems, selectedCategory, searchQuery, selectedDietary, sortBy]);

  const toggleDietary = (tag: DietaryTag) => {
    setSelectedDietary((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const resetAllFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    setSelectedDietary([]);
    setSortBy('recommended');
  };

  const activeFilterCount =
    selectedDietary.length + (sortBy !== 'recommended' ? 1 : 0);

  return (
    <div className="w-full max-w-6xl mx-auto px-4 md:px-8 pt-4 pb-12 space-y-5">
      {/* Search & Category Controls */}
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <div className="flex-1 flex items-center bg-surface-container-lowest rounded-xl px-4 min-h-[46px] shadow-sm border border-outline-variant/30 focus-within:border-primary transition-colors">
            <Search className="w-4 h-4 text-secondary mr-2.5 shrink-0" aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dishes, ingredients, cellar pairings..."
              aria-label="Search menu dishes"
              className="w-full bg-transparent text-sm text-on-surface placeholder:text-outline focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
                className="w-8 h-8 flex items-center justify-center text-secondary hover:text-primary cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            aria-label="Filter and sort dishes"
            className="relative min-h-[46px] px-4 rounded-xl bg-surface-container-high text-on-surface hover:bg-secondary-container hover:text-primary transition-colors flex items-center gap-2 text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Filter</span>
            {activeFilterCount > 0 && (
              <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-on-primary text-[10px] font-bold flex items-center justify-center tabular-nums">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Menu categories"
          className="flex gap-2 overflow-x-auto no-scrollbar pb-1"
        >
          {CATEGORY_TABS.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedCategory(cat.id)}
                className={`min-h-[40px] px-4 py-2 rounded-lg text-xs md:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-inverse-surface text-inverse-on-surface shadow-sm'
                    : 'bg-surface-container-low text-secondary hover:text-on-surface'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Autumn Harvest Tasting Note */}
      <div className="bg-surface-container-low rounded-xl p-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-secondary-container flex items-center justify-center text-primary shrink-0">
            <Flower2 className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-semibold text-on-surface">
              Autumn Harvest Tasting Menu
            </p>
            <p className="text-xs text-secondary">
              Locally foraged truffles and pasture-reared heirloom stock.
            </p>
          </div>
        </div>
        <span className="text-xs font-bold text-primary whitespace-nowrap shrink-0">
          Prix Fixe Available
        </span>
      </div>

      {/* Menu Grid or Empty State */}
      {filteredItems.length === 0 ? (
        <div className="py-16 flex flex-col items-center justify-center text-center">
          <div className="w-14 h-14 rounded-full bg-surface-container-high flex items-center justify-center text-secondary mb-4">
            <UtensilsCrossed className="w-6 h-6" aria-hidden="true" />
          </div>
          <h3 className="font-display text-xl font-semibold text-on-surface mb-1">
            No Culinary Match
          </h3>
          <p className="text-sm text-secondary max-w-xs mb-5">
            We could not find any dishes matching your current filters. Try adjusting your search or dietary selection.
          </p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="min-h-[44px] px-5 py-2.5 bg-inverse-surface text-inverse-on-surface rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredItems.map((dish) => {
            const qty = qtyMap.get(dish.id) || 0;
            return (
              <article
                key={dish.id}
                className={`bg-surface-container-lowest rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 ${
                  !dish.available ? 'opacity-75' : ''
                }`}
              >
                <div>
                  <div className="relative w-full aspect-[4/3] overflow-hidden bg-surface-container">
                    <ResilientImage
                      src={dish.image}
                      alt={dish.title}
                      className={`w-full h-full object-cover ${
                        !dish.available ? 'grayscale' : ''
                      }`}
                    />
                    <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/55 to-transparent" />
                    <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-xs text-white font-medium tabular-nums">
                      <span>{dish.badgeText || dish.station}</span>
                      <span className="inline-flex items-center gap-1">
                        <Star
                          className="w-3.5 h-3.5 text-tertiary-fixed-dim fill-tertiary-fixed-dim"
                          aria-hidden="true"
                        />
                        {dish.rating.toFixed(1)} ({dish.reviewCount})
                      </span>
                    </div>
                  </div>

                  <div className="p-4 space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-display text-xl font-semibold text-on-surface leading-snug">
                        {dish.title}
                      </h3>
                      <span className="text-lg font-bold text-primary shrink-0 tabular-nums">
                        ${dish.price.toFixed(2)}
                      </span>
                    </div>

                    <p className="text-xs text-secondary font-medium">
                      {dish.dietary.length > 0
                        ? dish.dietary.slice(0, 2).join(' · ')
                        : dish.prepNote}
                    </p>

                    <p className="text-sm text-on-surface-variant line-clamp-2 leading-relaxed">
                      {dish.description}
                    </p>
                  </div>
                </div>

                <div className="px-4 pb-4 pt-2 flex items-center justify-between gap-3">
                  <span className="text-xs text-secondary font-medium">
                    {dish.available ? dish.prepNote : 'Currently Sold Out'}
                  </span>

                  {!dish.available ? (
                    <span className="text-xs font-bold text-error px-3 py-2">
                      Unavailable
                    </span>
                  ) : qty === 0 ? (
                    <button
                      type="button"
                      onClick={() => onAddToCart(dish)}
                      className="min-h-[44px] px-4 py-2 bg-primary text-on-primary rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-primary-container active:scale-95 transition-all shadow-sm whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      <span>Add</span>
                    </button>
                  ) : (
                    <div className="inline-flex items-center bg-surface-container-high rounded-lg p-1 gap-1">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${dish.title}`}
                        onClick={() => onUpdateQty(dish.id, -1)}
                        className="w-9 h-9 flex items-center justify-center rounded-md text-on-surface hover:bg-surface-container-lowest transition-colors cursor-pointer"
                      >
                        <Minus className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <span className="text-sm font-bold text-on-surface w-6 text-center tabular-nums">
                        {qty}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase quantity of ${dish.title}`}
                        onClick={() => onUpdateQty(dish.id, 1)}
                        className="w-9 h-9 flex items-center justify-center rounded-md bg-primary text-on-primary hover:bg-primary-container transition-colors cursor-pointer"
                      >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Cart Quick-Bar */}
      {cartCount > 0 && (
        <aside className="pt-2">
          <div className="bg-inverse-surface text-inverse-on-surface rounded-2xl p-4 flex items-center justify-between gap-4 shadow-lg">
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center font-bold shrink-0">
                <ShoppingBag className="w-5 h-5" aria-hidden="true" />
                <span className="absolute -top-1.5 -right-1.5 bg-surface-container-lowest text-primary text-[11px] w-5 h-5 rounded-full flex items-center justify-center font-bold tabular-nums">
                  {cartCount}
                </span>
              </div>
              <div>
                <p className="text-xs text-surface-dim">Tasting Order Subtotal</p>
                <p className="text-lg font-bold text-inverse-on-surface tabular-nums">
                  ${cartSubtotal.toFixed(2)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onGoToCart}
              className="min-h-[44px] px-5 py-2.5 bg-primary hover:bg-primary-container text-on-primary rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 active:scale-95 transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>View Cart</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </aside>
      )}

      {/* Filter & Sort Slide-Up Drawer */}
      {isDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-label="Filter and sort menu"
        >
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setIsDrawerOpen(false)}
          />
          <div className="relative w-full md:max-w-lg bg-surface-container-lowest rounded-t-3xl md:rounded-2xl p-6 max-h-[85vh] overflow-y-auto shadow-2xl space-y-6">
            <div className="w-10 h-1.5 bg-surface-variant rounded-full mx-auto md:hidden" />
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-xl font-semibold text-on-surface">
                  Filter & Refine
                </h3>
                <p className="text-xs text-secondary">
                  Tailor the menu to your dietary preferences
                </p>
              </div>
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setIsDrawerOpen(false)}
                className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-primary cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-bold text-secondary">Dietary & Allergies</p>
              <div className="flex flex-wrap gap-2">
                {DIETARY_OPTIONS.map((tag) => {
                  const active = selectedDietary.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleDietary(tag)}
                      className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-container-low text-secondary hover:text-on-surface'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-bold text-secondary">Sort By</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {SORT_OPTIONS.map((option) => {
                  const active = sortBy === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setSortBy(option.id)}
                      className={`min-h-[44px] px-3.5 py-2.5 rounded-lg text-left text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                        active
                          ? 'bg-secondary-container text-on-surface'
                          : 'bg-surface-container text-secondary hover:bg-surface-container-high'
                      }`}
                    >
                      <span>{option.label}</span>
                      {active && (
                        <Check className="w-4 h-4 text-primary" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={resetAllFilters}
                className="flex-1 min-h-[44px] py-2.5 bg-surface-container text-secondary rounded-xl text-sm font-semibold hover:text-on-surface cursor-pointer"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setIsDrawerOpen(false)}
                className="flex-[2] min-h-[44px] py-2.5 bg-primary text-on-primary rounded-xl text-sm font-bold shadow-md hover:bg-primary-container cursor-pointer"
              >
                Show {filteredItems.length} Results
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
