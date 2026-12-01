import { useMemo, useState } from 'react';
import { useAppSelector } from '../app/hooks';
import { isoDate, monthLabel, parseLocal, todayISO } from '../utils/dates';
import type { LeaveRequest } from '../features/leave/leaveTypes';

function covers(request: LeaveRequest, iso: string) {
  return (request.status === 'APPROVED' || request.status === 'PENDING') &&
    iso >= request.startDate && iso <= request.endDate;
}

export default function TeamCalendar() {
  const requests = useAppSelector((s) => s.leave.requests);
  const role = useAppSelector((s) => s.auth.role);
  const userId = useAppSelector((s) => s.auth.id);
  const now = new Date();
  const [cursor, setCursor] = useState({ year: now.getFullYear(), month: now.getMonth() });

  const days = useMemo(() => {
    const first = new Date(cursor.year, cursor.month, 1);
    const startWeekday = first.getDay();
    const lastDate = new Date(cursor.year, cursor.month + 1, 0).getDate();
    const cells: (string | null)[] = [];
    for (let i = 0; i < startWeekday; i += 1) cells.push(null);
    for (let d = 1; d <= lastDate; d += 1) {
      cells.push(isoDate(new Date(cursor.year, cursor.month, d)));
    }
    return cells;
  }, [cursor]);

  const visible = role === 'MANAGER' ? requests : requests.filter((r) => r.employeeId === userId);

  const shift = (delta: number) => {
    const d = new Date(cursor.year, cursor.month + delta, 1);
    setCursor({ year: d.getFullYear(), month: d.getMonth() });
  };

  return (
    <section className="panel calendar-panel">
      <div className="panel-heading">
        <div>
          <h2>{role === 'MANAGER' ? 'Team calendar' : 'My leave calendar'}</h2>
          <p>Approved and pending time off for {monthLabel(cursor.year, cursor.month)}</p>
        </div>
        <div className="cal-nav">
          <button type="button" className="ghost compact" onClick={() => shift(-1)}>Previous</button>
          <button type="button" className="ghost compact" onClick={() => setCursor({ year: now.getFullYear(), month: now.getMonth() })}>Today</button>
          <button type="button" className="ghost compact" onClick={() => shift(1)}>Next</button>
        </div>
      </div>
      <div className="cal-grid">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <div key={d} className="cal-dow">{d}</div>)}
        {days.map((iso, idx) => {
          if (!iso) return <div key={`e-${idx}`} className="cal-cell empty-cell" />;
          const hits = visible.filter((r) => covers(r, iso));
          const weekend = parseLocal(iso).getDay() === 0 || parseLocal(iso).getDay() === 6;
          const isToday = iso === todayISO();
          return (
            <div key={iso} className={`cal-cell ${weekend ? 'weekend' : ''} ${isToday ? 'today' : ''}`}>
              <span>{parseLocal(iso).getDate()}</span>
              {hits.map((r) => (
                <small key={r.id} className={`cal-chip ${r.status.toLowerCase()}`}>
                  {r.employeeName.split(' ')[0]} · {r.leaveType.split(' ')[0]}
                </small>
              ))}
            </div>
          );
        })}
      </div>
    </section>
  );
}
