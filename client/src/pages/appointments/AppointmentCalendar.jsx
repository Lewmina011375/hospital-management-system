import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, List, Plus } from 'lucide-react';
import appointmentService from '../../services/appointmentService';
import { extractError } from '../../services/api';
import { formatTime, todayISO } from '../../utils/formatDate';
import Loader from '../../components/common/Loader';
import Button from '../../components/common/Button';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function AppointmentCalendar() {
  const [appointments, setAppointments] = useState([]);
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    appointmentService
      .getAll()
      .then(setAppointments)
      .catch((err) => setError(extractError(err)))
      .finally(() => setLoading(false));
  }, []);

  const cells = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDayIndex = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const items = [];

    for (let i = 0; i < firstDayIndex; i += 1) {
      items.push({ key: `pad-${i}`, muted: true, day: null, dateStr: null });
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      items.push({ key: dateStr, muted: false, day: d, dateStr });
    }
    return items;
  }, [currentMonth]);

  const byDate = useMemo(() => {
    const map = {};
    for (const apt of appointments) {
      const key = String(apt.appointment_date).slice(0, 10);
      if (!map[key]) map[key] = [];
      map[key].push(apt);
    }
    return map;
  }, [appointments]);

  const monthLabel = currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const today = todayISO();

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Appointment Calendar</h1>
          <p>Monthly overview of scheduled clinical appointments.</p>
        </div>
        <div className="header-actions">
          <Link to="/appointments" className="btn btn-secondary"><List size={15} /> List View</Link>
          <Link to="/appointments/book" className="btn btn-primary"><Plus size={15} /> Book Appointment</Link>
        </div>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}

      <div className="card">
        <div className="card-header">
          <div className="row-gap">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setCurrentMonth((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1))}
            >
              <ChevronLeft size={16} />
            </Button>
            <h3 style={{ minWidth: 160, textAlign: 'center' }}>{monthLabel}</h3>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setCurrentMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1))}
            >
              <ChevronRight size={16} />
            </Button>
          </div>
          <span style={{ fontSize: 12, color: '#64748b' }}>
            {appointments.length} total appointments loaded
          </span>
        </div>

        <div className="card-body">
          {loading ? (
            <Loader label="Loading calendar..." />
          ) : (
            <div className="calendar-grid">
              {WEEKDAYS.map((day) => (
                <div key={day} className="calendar-weekday">{day}</div>
              ))}
              {cells.map((cell) => {
                const dayEvents = cell.dateStr ? byDate[cell.dateStr] || [] : [];
                return (
                  <div
                    key={cell.key}
                    className={`calendar-day ${cell.muted ? 'muted' : ''} ${cell.dateStr === today ? 'today' : ''}`}
                  >
                    {cell.day && <div className="calendar-day-num">{cell.day}</div>}
                    {dayEvents.slice(0, 3).map((ev) => (
                      <div key={ev.id} className="calendar-event" title={`${ev.patient_name} — Dr. ${ev.doctor_name}`}>
                        {formatTime(ev.appointment_time)} {ev.patient_name}
                      </div>
                    ))}
                    {dayEvents.length > 3 && (
                      <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>
                        +{dayEvents.length - 3} more
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
