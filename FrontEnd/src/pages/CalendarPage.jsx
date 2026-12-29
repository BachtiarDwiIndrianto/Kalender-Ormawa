import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import EventCard from '../components/EventCard.jsx';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PlusCircleIcon,
} from '../components/Icons.jsx';
import {
  EventSticker,
  ImportantSticker,
  PastSticker,
  SelectedSticker,
  TodaySticker,
} from '../components/DaySticker.jsx';
import {
  HARI_SINGKAT,
  buildMonthGrid,
  formatBulanTahun,
  formatTanggalID,
  getTodayISO,
  isDateInRange,
} from '../utils/calendar.js';

export default function CalendarPage() {
  const { jadwalList, tanggalPentingList, ormawaList } = useApp();
  const todayISO = getTodayISO();
  const [todayYear, todayMonth] = todayISO.split('-').map(Number);

  const [viewYear, setViewYear] = useState(todayYear);
  const [viewMonth, setViewMonth] = useState(todayMonth - 1);
  const [selectedDate, setSelectedDate] = useState(todayISO);
  const [filterOrmawa, setFilterOrmawa] = useState('ALL');
  const [monthDirection, setMonthDirection] = useState('today');
  const detailPanelRef = useRef(null);

  const handleSelectDate = (iso) => {
    setSelectedDate(iso);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setTimeout(() => {
        detailPanelRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }, 40);
    }
  };

  const registeredOrmawaNames = useMemo(
    () => new Set(ormawaList.map((o) => o.nama.toLowerCase())),
    [ormawaList],
  );

  const filteredSchedules = useMemo(() => {
    return jadwalList
      .filter((item) => {
        if (filterOrmawa === 'ALL') return true;
        if (filterOrmawa === 'LAINNYA') {
          return !registeredOrmawaNames.has(item.ormawa.trim().toLowerCase());
        }
        return item.ormawa.trim().toLowerCase() === filterOrmawa.toLowerCase();
      })
      .sort((a, b) => a.mulai.localeCompare(b.mulai));
  }, [jadwalList, filterOrmawa, registeredOrmawaNames]);

  const eventsByDate = useMemo(() => {
    const map = new Map();
    for (const ev of filteredSchedules) {
      const list = map.get(ev.tanggal) || [];
      list.push(ev);
      map.set(ev.tanggal, list);
    }
    return map;
  }, [filteredSchedules]);

  const gridCells = useMemo(
    () => buildMonthGrid(viewYear, viewMonth),
    [viewYear, viewMonth],
  );

  const handlePrevMonth = () => {
    setMonthDirection('prev');
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    setMonthDirection('next');
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleGoToday = () => {
    setMonthDirection('today');
    setViewYear(todayYear);
    setViewMonth(todayMonth - 1);
    setSelectedDate(todayISO);
  };

  const selectedEvents = eventsByDate.get(selectedDate) || [];
  const selectedImportantDates = tanggalPentingList.filter((tp) =>
    isDateInRange(selectedDate, tp.tanggal_mulai, tp.tanggal_selesai),
  );

  return (
    <main className="page-container">
      <div className="calendar-toolbar">
        <div className="filter-ormawa-box">
          <label htmlFor="filter-ormawa">Filter Ormawa:</label>
          <select
            id="filter-ormawa"
            className="form-control"
            value={filterOrmawa}
            onChange={(e) => setFilterOrmawa(e.target.value)}
          >
            <option value="ALL">Semua Ormawa</option>
            {ormawaList.map((o) => (
              <option key={o.id} value={o.nama}>
                {o.nama}
              </option>
            ))}
            <option value="LAINNYA">Lainnya (Di luar daftar)</option>
          </select>
        </div>

        <Link to="/ajukan" className="btn btn-primary">
          <PlusCircleIcon size={18} />
          Ajukan Kegiatan
        </Link>
      </div>

      <div className="calendar-layout">
        <div>
          <section className="calendar-poster" aria-label="Kalender bulanan">
            <div className="calendar-poster-header">
              <button
                type="button"
                className="month-nav-btn"
                onClick={handlePrevMonth}
                aria-label="Bulan sebelumnya"
              >
                <ChevronLeftIcon />
              </button>

              <div className="month-heading-wrap">
                <h1 className="month-title">
                  {formatBulanTahun(viewYear, viewMonth)}
                </h1>
                <button
                  type="button"
                  className="month-today-pill"
                  onClick={handleGoToday}
                >
                  Hari Ini
                </button>
              </div>

              <button
                type="button"
                className="month-nav-btn"
                onClick={handleNextMonth}
                aria-label="Bulan berikutnya"
              >
                <ChevronRightIcon />
              </button>
            </div>

            <div className="calendar-weekdays" aria-hidden="true">
              {HARI_SINGKAT.map((h) => (
                <div key={h} className="weekday-pill">
                  {h}
                </div>
              ))}
            </div>

            <div
              key={`${viewYear}-${viewMonth}`}
              className={`calendar-grid calendar-grid-${monthDirection}`}
              role="grid"
            >
              {gridCells.map((cell, idx) => {
                if (!cell) {
                  return (
                    <div
                      key={`empty-${idx}`}
                      className="day-cell day-empty"
                      aria-hidden="true"
                    />
                  );
                }

                const dayEvents = eventsByDate.get(cell.iso) || [];
                const dayImportant = tanggalPentingList.filter((tp) =>
                  isDateInRange(cell.iso, tp.tanggal_mulai, tp.tanggal_selesai),
                );
                const isToday = cell.iso === todayISO;
                const isPast = cell.iso < todayISO;
                const isSelected = cell.iso === selectedDate;
                const isImportant = dayImportant.length > 0;

                const classes = [
                  'day-cell',
                  isPast ? 'day-past' : '',
                  dayEvents.length > 0 && !isImportant && !isSelected && !isPast
                    ? 'day-has-events'
                    : '',
                  isImportant ? 'day-important' : '',
                  isToday ? 'day-today' : '',
                  isSelected ? 'day-selected' : '',
                ]
                  .filter(Boolean)
                  .join(' ');

                return (
                  <button
                    key={cell.iso}
                    type="button"
                    className={classes}
                    onClick={() => handleSelectDate(cell.iso)}
                    aria-label={`${formatTanggalID(cell.iso)}, ${dayEvents.length} kegiatan`}
                    aria-pressed={isSelected}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 3,
                        width: '100%',
                      }}
                    >
                      <span className="day-number">{cell.day}</span>
                      <div className="day-stickers-row" aria-hidden="true">
                        {isSelected && <SelectedSticker size={15} />}
                        {isToday && <TodaySticker size={15} />}
                        {isImportant && <ImportantSticker size={15} />}
                        {!isPast && dayEvents.length > 0 && <EventSticker size={15} />}
                        {isPast && <PastSticker size={15} />}
                      </div>
                    </div>

                    {isImportant && (
                      <span
                        className="day-important-tag"
                        title={dayImportant[0].judul}
                      >
                        {dayImportant[0].judul}
                      </span>
                    )}

                    {/* HP: titik penanda maks 3 */}
                    {dayEvents.length > 0 && (
                      <div className="day-dots" aria-hidden="true">
                        {dayEvents.slice(0, 3).map((ev) => (
                          <span key={ev.id} className="day-dot" />
                        ))}
                      </div>
                    )}

                    {/* Desktop: maks 2 judul kegiatan + "+n lagi" */}
                    {dayEvents.length > 0 && (
                      <div className="day-events-desktop">
                        {dayEvents.slice(0, 2).map((ev) => (
                          <div key={ev.id} className="day-event-chip" title={`${ev.mulai} ${ev.nama}`}>
                            {ev.mulai} {ev.nama}
                          </div>
                        ))}
                        {dayEvents.length > 2 && (
                          <span className="day-more-label">
                            +{dayEvents.length - 2} lagi
                          </span>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
            {/* Keterangan warna & stiker di dalam bagian bawah poster */}
            <div className="calendar-legend" aria-label="Keterangan warna kalender">
              <div className="legend-item">
                <span className="legend-swatch today" />
                <TodaySticker size={18} />
                <span>Hari ini</span>
              </div>
              <div className="legend-item">
                <span className="legend-swatch selected" />
                <SelectedSticker size={18} />
                <span>Tanggal dipilih</span>
              </div>
              <div className="legend-item">
                <span className="legend-swatch important" />
                <ImportantSticker size={18} />
                <span>Tanggal penting (BEM/Kampus)</span>
              </div>
              <div className="legend-item">
                <span className="legend-swatch has-event" />
                <EventSticker size={18} />
                <span>Ada kegiatan</span>
              </div>
              <div className="legend-item">
                <span className="legend-swatch past" />
                <PastSticker size={18} />
                <span>Sudah terlewat</span>
              </div>
            </div>

            <div className="poster-footer-wordmark" aria-hidden="true">
              KALENDER
            </div>
          </section>
        </div>

        {/* Panel detail tanggal: di bawah kalender (HP) / sisi kanan 320px (Desktop) */}
        <aside
          ref={detailPanelRef}
          className="detail-panel"
          aria-label="Detail kegiatan tanggal terpilih"
        >
          <div key={`${selectedDate}-${filterOrmawa}`} className="detail-panel-animated">
            <div className="card">
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: 'var(--color-text-muted)',
                }}
              >
                Jadwal pada tanggal
              </div>
              <h2 style={{ fontSize: 20, marginTop: 2 }}>
                {formatTanggalID(selectedDate)}
              </h2>
            </div>

            {selectedImportantDates.map((tp) => (
              <div
                key={tp.id}
                className="card"
                style={{
                  background: 'var(--color-lime)',
                  borderColor: '#95B844',
                }}
              >
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 700,
                    color: 'var(--color-navy)',
                  }}
                >
                  Tanggal Penting
                </div>
                <h3 style={{ fontSize: 17, marginTop: 2 }}>{tp.judul}</h3>
                {tp.keterangan && (
                  <p style={{ fontSize: 14, marginTop: 6, color: 'var(--color-text)' }}>
                    {tp.keterangan}
                  </p>
                )}
              </div>
            ))}

            {selectedEvents.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: '24px 16px' }}>
                <p style={{ color: 'var(--color-text-muted)', marginBottom: selectedDate >= todayISO ? 12 : 0 }}>
                  {selectedDate < todayISO
                    ? 'Tanggal ini sudah terlewat dan tidak dapat diajukan.'
                    : 'Belum ada kegiatan terjadwal pada tanggal ini.'}
                </p>
                {selectedDate >= todayISO && (
                  <Link
                    to={`/ajukan?tanggal=${selectedDate}`}
                    className="btn btn-outline btn-sm"
                  >
                    Ajukan untuk tanggal ini
                  </Link>
                )}
              </div>
            ) : (
              selectedEvents.map((ev, idx) => (
                <div
                  key={ev.id}
                  className="event-card-stagger"
                  style={{ animationDelay: `${Math.min(idx, 6) * 40}ms` }}
                >
                  <EventCard event={ev} />
                </div>
              ))
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}
