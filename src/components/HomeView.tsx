import { useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  Bike,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Leaf,
  MapPin,
  Phone,
  Plus,
  Star,
  Utensils,
  Wine,
} from 'lucide-react';
import {
  HERO_IMAGE,
  TASTING_ROOM_IMAGE,
  TESTIMONIALS,
} from '../data/savoraData';
import { HomeHighlightCategory, MenuItem, TabId } from '../types/savora';
import { ResilientImage } from './ResilientImage';

interface HomeViewProps {
  menuItems: MenuItem[];
  onAddToCart: (item: MenuItem) => void;
  onNavigate: (tab: TabId) => void;
}

const HOME_FILTER_TABS: { id: HomeHighlightCategory; label: string }[] = [
  { id: 'all', label: 'All Signatures' },
  { id: 'primi', label: 'Primi & Pasta' },
  { id: 'woodfired', label: 'Wood-Fired' },
  { id: 'dolci', label: 'Dolci' },
];

export function HomeView({ menuItems, onAddToCart, onNavigate }: HomeViewProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<HomeHighlightCategory>('all');
  const reviewsTrackRef = useRef<HTMLDivElement>(null);

  const signatureDishes = menuItems.filter((item) => item.featuredHome);
  const filteredDishes =
    selectedCategory === 'all'
      ? signatureDishes
      : signatureDishes.filter((dish) => dish.homeGroup === selectedCategory);

  const scrollReviews = (direction: 'prev' | 'next') => {
    if (!reviewsTrackRef.current) return;
    const offset = direction === 'prev' ? -300 : 300;
    reviewsTrackRef.current.scrollBy({ left: offset, behavior: 'smooth' });
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 md:px-8 pt-4 pb-10 space-y-8 md:space-y-12">
      {/* Unboxed Quiet Kitchen Metadata Line + Hero Section */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-secondary">
          <div className="flex items-center gap-2 font-medium">
            <span className="text-on-surface font-semibold">Kitchen Open Now</span>
            <span aria-hidden="true">·</span>
            <span>Downtown Kitchen</span>
          </div>
          <div className="flex items-center gap-1.5 text-on-surface font-medium tabular-nums">
            <Star className="w-3.5 h-3.5 text-tertiary fill-tertiary" aria-hidden="true" />
            <span className="font-bold">4.9</span>
            <span className="text-secondary">(1.4k guest reviews)</span>
          </div>
        </div>

        {/* Editorial Hero Card */}
        <div className="relative rounded-2xl overflow-hidden shadow-lg bg-inverse-surface min-h-[380px] md:min-h-[460px] flex flex-col justify-end p-5 md:p-10">
          <div className="absolute inset-0 z-0">
            <ResilientImage
              src={HERO_IMAGE}
              alt="Artisanal handmade truffle pappardelle pasta with black Perigord truffles"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/15" />
          </div>

          <div className="relative z-10 max-w-xl space-y-3">
            <p className="text-xs font-semibold tracking-wide text-tertiary-fixed flex items-center gap-1.5">
              <Leaf className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Farm-to-Table Autumn · Artisanal Fine Dining</span>
            </p>
            <h1 className="font-display text-[36px] md:text-[52px] leading-[1.1] tracking-tight text-white text-balance">
              Good Food, <span className="italic font-normal">Great Moments.</span>
            </h1>
            <p className="text-sm md:text-base text-surface-container-low/90 max-w-md leading-relaxed">
              Experience culinary artistry crafted from organic heirloom ingredients, imbued with warm Mediterranean soul.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('menu')}
                className="min-h-[48px] px-6 py-3 bg-primary text-on-primary rounded-xl font-semibold text-sm md:text-base shadow-md hover:bg-primary-container active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                Explore Menu
              </button>
              <button
                type="button"
                onClick={() => onNavigate('cart')}
                className="min-h-[48px] px-6 py-3 bg-surface-bright text-on-surface rounded-xl font-semibold text-sm md:text-base shadow-md hover:bg-surface-container-low active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                Order Now
              </button>
            </div>
          </div>
        </div>

        {/* Value Props Strip */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-surface-container-low rounded-xl p-3.5 md:p-4 flex flex-col items-center text-center">
            <div className="w-9 h-9 rounded-full bg-secondary-fixed flex items-center justify-center text-primary mb-2">
              <Leaf className="w-4 h-4" aria-hidden="true" />
            </div>
            <span className="text-xs md:text-sm font-bold text-on-surface">100% Organic</span>
            <span className="text-[11px] md:text-xs text-on-surface-variant mt-0.5">
              Heirloom produce
            </span>
          </div>
          <div className="bg-surface-container-low rounded-xl p-3.5 md:p-4 flex flex-col items-center text-center">
            <div className="w-9 h-9 rounded-full bg-secondary-fixed flex items-center justify-center text-primary mb-2">
              <Award className="w-4 h-4" aria-hidden="true" />
            </div>
            <span className="text-xs md:text-sm font-bold text-on-surface">Michelin Craft</span>
            <span className="text-[11px] md:text-xs text-on-surface-variant mt-0.5">
              Trained masters
            </span>
          </div>
          <div className="bg-surface-container-low rounded-xl p-3.5 md:p-4 flex flex-col items-center text-center">
            <div className="w-9 h-9 rounded-full bg-secondary-fixed flex items-center justify-center text-primary mb-2">
              <Bike className="w-4 h-4" aria-hidden="true" />
            </div>
            <span className="text-xs md:text-sm font-bold text-on-surface">25-Min Delivery</span>
            <span className="text-[11px] md:text-xs text-on-surface-variant mt-0.5">
              Heated cloches
            </span>
          </div>
        </div>
      </section>

      {/* Popular Dishes Section */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-wide text-primary">
              Culinary Highlights
            </p>
            <h2 className="font-display text-2xl md:text-3xl font-semibold text-on-surface">
              Popular Dishes
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('menu')}
            className="min-h-[44px] inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>See Full Menu</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Category Filter Controls */}
        <div
          role="tablist"
          aria-label="Popular dish categories"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
        >
          {HOME_FILTER_TABS.map((tab) => {
            const isSelected = selectedCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedCategory(tab.id)}
                className={`min-h-[40px] px-4 py-2 rounded-lg text-xs md:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-inverse-surface text-inverse-on-surface shadow-sm'
                    : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Horizontal Carousel on mobile, 4-col grid on desktop */}
        <div className="flex lg:grid lg:grid-cols-4 gap-4 overflow-x-auto lg:overflow-visible no-scrollbar snap-x snap-mandatory pb-2">
          {filteredDishes.map((dish) => (
            <article
              key={dish.id}
              className="snap-start min-w-[260px] max-w-[280px] lg:min-w-0 lg:max-w-none bg-surface-container-lowest rounded-2xl p-3.5 shadow-sm flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div>
                <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden mb-3 bg-surface-container">
                  <ResilientImage
                    src={dish.image}
                    alt={dish.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex items-center gap-2 text-xs text-secondary mb-1 tabular-nums">
                  <span className="inline-flex items-center gap-1 font-semibold text-on-surface">
                    <Star
                      className="w-3.5 h-3.5 text-tertiary fill-tertiary"
                      aria-hidden="true"
                    />
                    {dish.rating.toFixed(1)}
                  </span>
                  {dish.kcal && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{dish.kcal} kcal</span>
                    </>
                  )}
                </div>
                <h3 className="font-display text-lg font-semibold text-on-surface leading-snug mb-1">
                  {dish.title}
                </h3>
                <p className="text-xs md:text-sm text-on-surface-variant line-clamp-2 leading-relaxed mb-3">
                  {dish.description}
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-outline-variant/25">
                <div>
                  <span className="text-[11px] text-outline block">
                    {dish.portionLabel || 'Tasting Portion'}
                  </span>
                  <span className="text-lg font-bold text-primary tabular-nums">
                    ${dish.price.toFixed(2)}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={!dish.available}
                  onClick={() => onAddToCart(dish)}
                  aria-label={`Add ${dish.title} to cart`}
                  className={`min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                    dish.available
                      ? 'bg-primary text-on-primary shadow-sm hover:bg-primary-container active:scale-95'
                      : 'bg-surface-dim text-secondary cursor-not-allowed'
                  }`}
                >
                  <Plus className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Private Tasting Room Showcase (2-col split on desktop) */}
      <section className="bg-surface-container rounded-2xl p-5 md:p-8 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        <div className="flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-bold tracking-wide text-primary">
              Atmospheric Dining
            </p>
            <h2 className="font-display text-2xl md:text-3xl font-semibold text-on-surface text-balance">
              The Private Tasting Room
            </h2>
            <p className="text-sm md:text-base text-on-surface-variant leading-relaxed">
              Immerse in an eight-course sensory journey orchestrated tableside by Executive Chef Mateo Valli, paired with rare vintage cellared reserves. Only 12 seats per evening.
            </p>
          </div>

          <div className="flex items-center justify-between gap-4 pt-2">
            <div>
              <span className="text-xs text-secondary block">
                Reservations open for
              </span>
              <span className="text-base font-bold text-on-surface">
                This Weekend
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('reserve')}
              className="min-h-[44px] px-5 py-2.5 bg-inverse-surface text-inverse-on-surface rounded-xl text-sm font-semibold shadow-sm hover:opacity-95 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              Reserve Table
            </button>
          </div>
        </div>

        <div className="relative w-full aspect-[16/9] md:aspect-auto md:min-h-[260px] rounded-xl overflow-hidden shadow-sm">
          <ResilientImage
            src={TASTING_ROOM_IMAGE}
            alt="Candlelit private dining hall with brass chandeliers and fine stemware"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
          <p className="absolute bottom-3 left-3.5 text-xs font-semibold text-white">
            12 seats nightly · Sommelier cellar pairing
          </p>
        </div>
      </section>

      {/* Guest Testimonials */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-bold tracking-wide text-primary">
              Word of Mouth
            </p>
            <h2 className="font-display text-2xl md:text-3xl font-semibold text-on-surface">
              Guest Impressions
            </h2>
          </div>
          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              aria-label="Previous review"
              onClick={() => scrollReviews('prev')}
              className="w-11 h-11 rounded-full bg-surface-container flex items-center justify-center text-on-surface active:scale-95 transition-transform cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Next review"
              onClick={() => scrollReviews('next')}
              className="w-11 h-11 rounded-full bg-surface-container flex items-center justify-center text-on-surface active:scale-95 transition-transform cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
          ref={reviewsTrackRef}
          className="flex md:grid md:grid-cols-3 gap-4 overflow-x-auto md:overflow-visible no-scrollbar snap-x snap-mandatory pb-2"
        >
          {TESTIMONIALS.map((review) => (
            <article
              key={review.id}
              className="snap-start min-w-[280px] max-w-[320px] md:min-w-0 md:max-w-none bg-surface-container-lowest p-5 rounded-2xl shadow-sm flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-outline">
                  <div className="flex items-center gap-0.5 text-tertiary" aria-label={`${review.rating} out of 5 stars`}>
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="w-3.5 h-3.5 fill-tertiary"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <span>{review.dateLabel}</span>
                </div>
                <p className="text-sm text-on-surface italic leading-relaxed">
                  “{review.quote}”
                </p>
              </div>
              <div className="flex items-center gap-3 pt-2 border-t border-outline-variant/20">
                <div className="w-9 h-9 rounded-full bg-secondary-fixed flex items-center justify-center text-primary font-bold text-xs shrink-0">
                  {review.initials}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-on-surface font-sans">
                    {review.name}
                  </h3>
                  <p className="text-xs text-secondary">{review.role}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Location, Hours & Savora Promise Footer */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        <div className="bg-surface-container-lowest p-5 md:p-6 rounded-2xl shadow-sm flex flex-col justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-surface-container flex items-center justify-center text-primary shrink-0">
              <MapPin className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-bold text-outline">Find & Visit Us</p>
              <p className="text-base font-bold text-on-surface">
                428 Epicurean Blvd, Downtown
              </p>
              <p className="text-xs md:text-sm text-secondary mt-0.5">
                Valet parking & courtyard entrance available
              </p>
            </div>
          </div>

          <div className="h-px bg-surface-container w-full" />

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-secondary shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-xs md:text-sm font-bold text-on-surface">
                  Mon – Sun · 11:00 AM – 11:00 PM
                </p>
                <p className="text-xs text-on-surface-variant">
                  Late night dining until 12:30 AM Fri–Sat
                </p>
              </div>
            </div>
            <a
              href="tel:+15554387286"
              className="min-h-[44px] px-4 py-2 rounded-lg bg-surface-container text-on-surface text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-surface-container-high active:scale-95 transition-all whitespace-nowrap shrink-0"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              <span>Call</span>
            </a>
          </div>
        </div>

        <footer className="bg-surface-container-low p-6 rounded-2xl flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 rounded-full bg-secondary-container/70 flex items-center justify-center text-primary mb-3">
            <Utensils className="w-5 h-5" aria-hidden="true" />
          </div>
          <h3 className="font-display text-xl font-semibold text-on-surface">
            The Savora Promise
          </h3>
          <p className="text-xs md:text-sm text-secondary max-w-sm mt-1.5 leading-relaxed">
            Every harvest is sourced from certified organic regenerative regional farms. Savor with peace of mind.
          </p>
          <div className="flex items-center justify-center gap-3 mt-4 text-xs font-semibold text-secondary">
            <button
              type="button"
              onClick={() => onNavigate('menu')}
              className="min-h-[40px] px-2 hover:text-primary transition-colors cursor-pointer"
            >
              Tasting Menu
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => onNavigate('reserve')}
              className="min-h-[40px] px-2 hover:text-primary transition-colors cursor-pointer"
            >
              Private Dining
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="min-h-[40px] px-2 hover:text-primary transition-colors cursor-pointer"
            >
              Staff Portal
            </button>
          </div>
          <div className="flex items-center gap-3 mt-2 text-secondary">
            <button
              type="button"
              aria-label="Explore wine pairings on Menu"
              onClick={() => onNavigate('menu')}
              className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center hover:text-primary transition-colors cursor-pointer"
            >
              <Wine className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Reserve dining experience"
              onClick={() => onNavigate('reserve')}
              className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center hover:text-primary transition-colors cursor-pointer"
            >
              <Compass className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          <p className="text-[11px] text-outline mt-3">
            © Savora Epicurean Group · All Rights Reserved
          </p>
        </footer>
      </section>
    </div>
  );
}
