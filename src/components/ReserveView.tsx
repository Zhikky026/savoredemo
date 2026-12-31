import { FormEvent, useState } from 'react';
import {
  Briefcase,
  Cake,
  Calendar,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Heart,
  Moon,
  PartyPopper,
  ShieldCheck,
  Sun,
  Users,
  Utensils,
  Wine,
  X,
} from 'lucide-react';
import { DINING_SPACES } from '../data/savoraData';
import { Reservation } from '../types/savora';
import { ResilientImage } from './ResilientImage';

interface ReserveViewProps {
  onCreateReservation: (reservation: Reservation) => void;
  onShowToast: (msg: string) => void;
}

const PARTY_OPTIONS = [
  { value: '1 Guest', short: '1P', label: '1 Guest' },
  { value: '2 Guests', short: '2P', label: '2 Guests' },
  { value: '4 Guests', short: '4P', label: '4 Guests' },
  { value: '6 Guests', short: '6P', label: '6 Guests' },
  { value: '8+ Guests', short: '8+', label: '8+ Large Party' },
];

const QUICK_DATES = [
  { chip: 'Today', full: 'Today, May 17' },
  { chip: 'Tomorrow', full: 'Tomorrow, May 18' },
  { chip: 'Fri, May 23', full: 'Friday, May 23' },
  { chip: 'Sat, May 24', full: 'Saturday, May 24' },
  { chip: 'Sun, May 25', full: 'Sunday, May 25' },
];

const LUNCH_SLOTS = [
  { time: '12:00 PM', status: 'Available' },
  { time: '1:00 PM', status: 'Few left' },
  { time: '2:00 PM', status: 'Available' },
];

const DINNER_SLOTS = [
  { time: '6:00 PM', status: 'Early Dinner' },
  { time: '7:00 PM', status: 'Filling fast' },
  { time: '8:30 PM', status: '2 Tables left' },
  { time: '9:30 PM', status: 'Late Seating' },
];

const OCCASIONS = [
  { label: 'Anniversary', Icon: Heart },
  { label: 'Birthday', Icon: Cake },
  { label: 'Business', Icon: Briefcase },
  { label: 'Casual Dining', Icon: Wine },
];

export function ReserveView({
  onCreateReservation,
  onShowToast,
}: ReserveViewProps) {
  const [partySize, setPartySize] = useState('2 Guests');
  const [partyShort, setPartyShort] = useState('2P');
  const [selectedDate, setSelectedDate] = useState('Tomorrow, May 18');
  const [customDateISO, setCustomDateISO] = useState('2026-05-18');
  const [selectedTime, setSelectedTime] = useState('7:00 PM');
  const [seatingArea, setSeatingArea] = useState('Main Dining Hall (Standard)');
  const [occasion, setOccasion] = useState('Anniversary');
  const [guestName, setGuestName] = useState('Julian Vance');
  const [guestPhone, setGuestPhone] = useState('+1 (555) 382-9014');
  const [guestEmail, setGuestEmail] = useState('julian.vance@vanguard.io');
  const [specialNotes, setSpecialNotes] = useState('');

  const [confirmedBooking, setConfirmedBooking] = useState<Reservation | null>(
    null
  );
  const [calendarSaved, setCalendarSaved] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const code = `#TAB-${Math.floor(205 + Math.random() * 790)}`;
    const newReservation: Reservation = {
      id: `res-${Date.now()}`,
      code,
      guestName: guestName.trim() || 'Savora Guest',
      partySize,
      partyShort,
      date: selectedDate,
      time: selectedTime,
      seatingArea,
      tableLabel: seatingArea.includes('Counter')
        ? 'Counter 1-2'
        : seatingArea.includes('Terrace')
        ? 'Terrace 05'
        : 'Table 08',
      occasion,
      notes:
        specialNotes.trim() ||
        `${occasion} seating preference (${seatingArea}).`,
      phone: guestPhone,
      email: guestEmail,
      status: 'Confirmed',
    };

    onCreateReservation(newReservation);
    setCalendarSaved(false);
    setConfirmedBooking(newReservation);
  };

  const handleCustomDateChange = (isoValue: string) => {
    setCustomDateISO(isoValue);
    if (!isoValue) return;
    const parsed = new Date(`${isoValue}T12:00:00`);
    if (!Number.isNaN(parsed.getTime())) {
      const formatted = parsed.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });
      setSelectedDate(formatted);
    }
  };

  const handleAddToCalendar = () => {
    if (!confirmedBooking) return;
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Savora//Reservation//EN',
      'BEGIN:VEVENT',
      `SUMMARY:Savora Dinner Reservation (${confirmedBooking.partySize})`,
      'LOCATION:428 Epicurean Blvd, Downtown',
      `DESCRIPTION:Booking ${confirmedBooking.code} · ${confirmedBooking.seatingArea} · ${confirmedBooking.time}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Savora-${confirmedBooking.code.replace('#', '')}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setCalendarSaved(true);
    onShowToast('Reservation calendar pass downloaded');
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 md:px-8 pt-6 pb-12 space-y-8">
      {/* Intro Header */}
      <section className="max-w-2xl space-y-2">
        <p className="text-xs font-bold text-primary tracking-wide flex items-center gap-1.5">
          <Utensils className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Michelin Selected · Table Reservations</span>
        </p>
        <h1 className="font-display text-3xl md:text-4xl font-semibold text-on-surface text-balance">
          Reserve Your Experience
        </h1>
        <p className="text-sm md:text-base text-secondary leading-relaxed">
          Indulge in an exquisite culinary journey at Savora. Intimate dining, garden terrace seating, and the Chef&apos;s counter available nightly.
        </p>
      </section>

      {/* Curated Ambiances Showcase */}
      <section className="space-y-3">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-bold text-primary">Atmosphere</p>
            <h2 className="font-display text-xl md:text-2xl font-semibold text-on-surface">
              Curated Ambiances
            </h2>
          </div>
          <span className="text-xs text-secondary">
            Select a space to pre-fill seating
          </span>
        </div>

        <div className="flex md:grid md:grid-cols-3 gap-4 overflow-x-auto md:overflow-visible no-scrollbar snap-x snap-mandatory pb-2">
          {DINING_SPACES.map((space) => {
            const isSelected = seatingArea === space.selectValue;
            return (
              <button
                key={space.id}
                type="button"
                onClick={() => setSeatingArea(space.selectValue)}
                className={`snap-start min-w-[270px] md:min-w-0 text-left bg-surface-container-lowest rounded-2xl overflow-hidden shadow-sm flex flex-col transition-all cursor-pointer border ${
                  isSelected
                    ? 'border-primary ring-2 ring-primary/20'
                    : 'border-transparent hover:-translate-y-0.5'
                }`}
              >
                <div className="relative h-40 w-full overflow-hidden bg-surface-container">
                  <ResilientImage
                    src={space.image}
                    alt={space.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/65 to-transparent" />
                  <span className="absolute bottom-2.5 left-3 text-xs font-semibold text-white">
                    {space.tag}
                  </span>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-on-surface">
                      {space.title}
                    </h3>
                    <p className="text-xs text-secondary line-clamp-2 mt-1 leading-relaxed">
                      {space.description}
                    </p>
                  </div>
                  <p className="text-xs font-semibold text-primary">
                    {space.detailLabel}
                    {isSelected ? ' · Selected' : ''}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Reservation Form */}
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        <div className="lg:col-span-7 space-y-5">
          {/* Party Size */}
          <div className="bg-surface-container-lowest p-5 rounded-2xl shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-on-surface flex items-center gap-2">
                <Users className="w-4 h-4 text-primary" aria-hidden="true" />
                Party Size
              </span>
              <span className="text-xs font-semibold text-secondary">
                {partySize} Selected
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {PARTY_OPTIONS.map((opt) => {
                const active = partySize === opt.value;
                const isLarge = opt.short === '8+';
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setPartySize(opt.value);
                      setPartyShort(opt.short);
                    }}
                    className={`${
                      isLarge ? 'col-span-2' : ''
                    } min-h-[44px] py-2 px-3 rounded-lg text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      active
                        ? 'bg-inverse-surface text-inverse-on-surface shadow-sm'
                        : 'bg-surface-container-low text-on-surface hover:bg-surface-container-high'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {isLarge && (
                      <PartyPopper className="w-4 h-4 text-tertiary" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dining Date */}
          <div className="bg-surface-container-lowest p-5 rounded-2xl shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-on-surface flex items-center gap-2">
                <Calendar className="w-4 h-4 text-primary" aria-hidden="true" />
                Dining Date
              </span>
              <span className="text-xs font-bold text-primary">
                {selectedDate}
              </span>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {QUICK_DATES.map((d) => {
                const active = selectedDate === d.full;
                return (
                  <button
                    key={d.full}
                    type="button"
                    onClick={() => setSelectedDate(d.full)}
                    className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-inverse-surface text-inverse-on-surface'
                        : 'bg-surface-container text-on-surface-variant hover:bg-surface-variant'
                    }`}
                  >
                    {d.chip}
                  </button>
                );
              })}
            </div>

            <div className="bg-surface-container-low rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-on-surface">
                Custom Calendar Date
              </span>
              <input
                type="date"
                aria-label="Choose custom dining date"
                value={customDateISO}
                onChange={(e) => handleCustomDateChange(e.target.value)}
                className="bg-transparent text-xs font-semibold text-primary focus:outline-none cursor-pointer"
              />
            </div>
          </div>

          {/* Time Slot Selection */}
          <div className="bg-surface-container-lowest p-5 rounded-2xl shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-on-surface flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary" aria-hidden="true" />
                Dining Time
              </span>
              <span className="text-xs font-bold text-primary">
                {selectedTime} Selected
              </span>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-secondary flex items-center gap-1.5">
                <Sun className="w-3.5 h-3.5 text-tertiary" aria-hidden="true" />
                Midday Degustation (Lunch)
              </p>
              <div className="grid grid-cols-3 gap-2">
                {LUNCH_SLOTS.map((slot) => {
                  const active = selectedTime === slot.time;
                  return (
                    <button
                      key={slot.time}
                      type="button"
                      onClick={() => setSelectedTime(slot.time)}
                      className={`min-h-[54px] p-2.5 rounded-xl text-center transition-all cursor-pointer ${
                        active
                          ? 'bg-primary text-on-primary shadow-md'
                          : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                      }`}
                    >
                      <span className="text-sm font-bold block tabular-nums">
                        {slot.time}
                      </span>
                      <span
                        className={`text-[11px] ${
                          active ? 'text-primary-fixed' : 'text-secondary'
                        }`}
                      >
                        {slot.status}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-secondary flex items-center gap-1.5">
                <Moon className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                Evening Service (Dinner)
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {DINNER_SLOTS.map((slot) => {
                  const active = selectedTime === slot.time;
                  return (
                    <button
                      key={slot.time}
                      type="button"
                      onClick={() => setSelectedTime(slot.time)}
                      className={`min-h-[54px] p-2.5 rounded-xl text-center transition-all cursor-pointer ${
                        active
                          ? 'bg-primary text-on-primary shadow-md'
                          : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                      }`}
                    >
                      <span className="text-sm font-bold block tabular-nums">
                        {slot.time}
                      </span>
                      <span
                        className={`text-[11px] ${
                          active ? 'text-primary-fixed' : 'text-secondary'
                        }`}
                      >
                        {slot.status}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Seating, Occasion, Guest Info & Submit */}
        <div className="lg:col-span-5 space-y-5">
          {/* Seating & Occasion */}
          <div className="bg-surface-container-lowest p-5 rounded-2xl shadow-sm space-y-4">
            <div>
              <label
                htmlFor="seating-area"
                className="text-sm font-semibold text-on-surface block mb-2"
              >
                Seating Preference
              </label>
              <select
                id="seating-area"
                value={seatingArea}
                onChange={(e) => setSeatingArea(e.target.value)}
                className="w-full min-h-[46px] bg-surface-container-low text-on-surface text-sm rounded-xl px-3.5 focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                <option value="Main Dining Hall (Standard)">
                  Main Dining Hall (Standard)
                </option>
                <option value="Romantic Garden Terrace">
                  Romantic Garden Terrace
                </option>
                <option value="Quiet Leather Booth">Quiet Leather Booth</option>
                <option value="Window Table (River View)">
                  Window Table (River View)
                </option>
                <option value="Chef's Omakase Counter">
                  Chef&apos;s Omakase Counter
                </option>
              </select>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-semibold text-secondary block">
                Special Occasion
              </span>
              <div className="flex flex-wrap gap-2">
                {OCCASIONS.map(({ label, Icon }) => {
                  const active = occasion === label;
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setOccasion(label)}
                      className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                        active
                          ? 'bg-primary-container text-on-primary'
                          : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Guest Details */}
          <div className="bg-surface-container-lowest p-5 rounded-2xl shadow-sm space-y-3.5">
            <h3 className="font-display text-lg font-semibold text-on-surface">
              Guest Information
            </h3>

            <div>
              <label
                htmlFor="guest-name"
                className="block text-xs font-semibold text-secondary mb-1"
              >
                Full Name
              </label>
              <input
                id="guest-name"
                type="text"
                required
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className="w-full min-h-[44px] bg-surface-container-low text-on-surface text-sm rounded-lg px-3.5 focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>

            <div>
              <label
                htmlFor="guest-phone"
                className="block text-xs font-semibold text-secondary mb-1"
              >
                Phone Number (SMS confirmation)
              </label>
              <input
                id="guest-phone"
                type="tel"
                required
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                className="w-full min-h-[44px] bg-surface-container-low text-on-surface text-sm rounded-lg px-3.5 focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>

            <div>
              <label
                htmlFor="guest-email"
                className="block text-xs font-semibold text-secondary mb-1"
              >
                Email Address
              </label>
              <input
                id="guest-email"
                type="email"
                required
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                className="w-full min-h-[44px] bg-surface-container-low text-on-surface text-sm rounded-lg px-3.5 focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>

            <div>
              <label
                htmlFor="special-notes"
                className="block text-xs font-semibold text-secondary mb-1"
              >
                Special Requests & Dietary Notes (Optional)
              </label>
              <textarea
                id="special-notes"
                rows={2}
                value={specialNotes}
                onChange={(e) => setSpecialNotes(e.target.value)}
                placeholder="Allergies, anniversary champagne surprise, quiet table..."
                className="w-full bg-surface-container-low text-on-surface text-sm rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
              />
            </div>
          </div>

          {/* Policy & Submit */}
          <div className="p-4 rounded-xl bg-surface-container-high flex items-start gap-3">
            <ShieldCheck
              className="w-5 h-5 text-secondary shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-semibold text-on-surface">
                No pre-payment required
              </p>
              <p className="text-xs text-on-surface-variant leading-relaxed mt-0.5">
                Your table is held for 15 minutes past reservation time. Free cancellation up to 4 hours before service.
              </p>
            </div>
          </div>

          <button
            type="submit"
            className="w-full min-h-[52px] bg-primary text-on-primary rounded-xl font-semibold text-base flex items-center justify-center gap-2 shadow-lg hover:bg-primary-container active:scale-[0.98] transition-all cursor-pointer"
          >
            <span>Confirm Table Reservation</span>
          </button>
        </div>
      </form>

      {/* Instant Booking Confirmation Modal */}
      {confirmedBooking && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Reservation confirmation"
        >
          <div className="w-full max-w-md bg-surface rounded-t-3xl sm:rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="bg-primary p-6 text-on-primary text-center relative">
              <div className="w-12 h-12 rounded-full bg-surface-container-lowest text-primary mx-auto flex items-center justify-center shadow-md mb-2">
                <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
              </div>
              <p className="text-xs font-semibold text-primary-fixed">
                Reservation Confirmed
              </p>
              <h2 className="font-display text-2xl font-semibold text-on-primary mt-0.5">
                Table Awaits You
              </h2>
              <p className="text-xs text-primary-fixed mt-1">
                We look forward to welcoming you to Savora.
              </p>
              <button
                type="button"
                aria-label="Close confirmation modal"
                onClick={() => setConfirmedBooking(null)}
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/20 text-on-primary flex items-center justify-center hover:bg-black/35 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="bg-surface-container-low p-4 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-secondary block">
                    Booking Reference
                  </span>
                  <span className="text-lg font-bold text-primary tabular-nums">
                    {confirmedBooking.code}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[11px] text-secondary block">
                    Party & Area
                  </span>
                  <span className="text-sm font-semibold text-on-surface">
                    {confirmedBooking.partySize} · {confirmedBooking.seatingArea}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-surface-container-lowest rounded-xl shadow-sm flex items-center gap-2.5">
                  <CalendarDays className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <span className="text-[11px] text-secondary block">Date</span>
                    <span className="text-xs font-semibold text-on-surface truncate block">
                      {confirmedBooking.date}
                    </span>
                  </div>
                </div>
                <div className="p-3 bg-surface-container-lowest rounded-xl shadow-sm flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <span className="text-[11px] text-secondary block">Time</span>
                    <span className="text-xs font-semibold text-on-surface truncate block tabular-nums">
                      {confirmedBooking.time}
                    </span>
                  </div>
                </div>
              </div>

              {/* Digital Check-In QR Pass */}
              <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex items-center gap-4">
                <div className="w-20 h-20 bg-inverse-surface p-2 rounded-lg flex items-center justify-center shrink-0">
                  <svg
                    className="w-full h-full text-inverse-on-surface"
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2.5"
                    viewBox="0 0 48 48"
                    aria-hidden="true"
                  >
                    <rect height="14" rx="2" strokeWidth="3" width="14" x="4" y="4" />
                    <rect fill="currentColor" height="6" width="6" x="8" y="8" />
                    <rect height="14" rx="2" strokeWidth="3" width="14" x="30" y="4" />
                    <rect fill="currentColor" height="6" width="6" x="34" y="8" />
                    <rect height="14" rx="2" strokeWidth="3" width="14" x="4" y="30" />
                    <rect fill="currentColor" height="6" width="6" x="8" y="34" />
                    <path d="M24 6v8M24 18v6M32 24h10M24 30h8M32 38v4M40 34v6M24 38v4M30 30v4" />
                  </svg>
                </div>
                <div>
                  <p className="text-xs font-bold text-primary">Fast Check-In</p>
                  <p className="text-xs text-secondary mt-0.5 leading-relaxed">
                    Show this digital pass to the Maitre d&apos; upon arriving at reception.
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleAddToCalendar}
                  className={`w-full min-h-[44px] rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    calendarSaved
                      ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                      : 'bg-surface-container-high text-on-surface hover:bg-surface-variant'
                  }`}
                >
                  {calendarSaved ? (
                    <Check className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Calendar className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>
                    {calendarSaved
                      ? 'Saved to Calendar'
                      : 'Add to Apple / Google Calendar'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setConfirmedBooking(null)}
                  className="w-full min-h-[44px] rounded-xl bg-primary text-on-primary font-semibold text-sm hover:bg-primary-container cursor-pointer"
                >
                  Done & Return to Dining
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
