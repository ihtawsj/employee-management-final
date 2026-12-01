import { useMemo } from 'react';
import { useAppSelector } from '../app/hooks';
import LeaveTable from '../components/LeaveTable';
import { todayISO } from '../utils/dates';

export default function ManagerDashboard() {
  const requests = useAppSelector((s) => s.leave.requests);
  const today = todayISO();
  const pending = requests.filter((r) => r.status === 'PENDING').length;
  const approved = requests.filter((r) => r.status === 'APPROVED').length;
  const rejected = requests.filter((r) => r.status === 'REJECTED').length;
  const urgent = requests.filter((r) => r.status === 'PENDING' && r.urgent).length;
  const away = useMemo(
    () => requests.filter((r) => r.status === 'APPROVED' && r.startDate <= today && r.endDate >= today),
    [requests, today]
  );
  const upcoming = useMemo(
    () => requests
      .filter((r) => r.status === 'APPROVED' && r.startDate > today)
      .sort((a, b) => a.startDate.localeCompare(b.startDate))
      .slice(0, 3),
    [requests, today]
  );

  return (
    <>
      <div className="welcome">
        <div>
          <p className="eyebrow">MANAGER WORKSPACE</p>
          <h1>Team leave overview</h1>
          <p>Review requests and keep your team’s leave organized.</p>
        </div>
      </div>
      <div className="cards">
        <div className="balance-card">
          <span>Pending approvals</span>
          <strong>{pending}</strong>
          <small>{urgent} marked urgent</small>
        </div>
        <div className="balance-card">
          <span>Approved</span>
          <strong>{approved}</strong>
          <small>requests</small>
        </div>
        <div className="balance-card">
          <span>Rejected</span>
          <strong>{rejected}</strong>
          <small>requests</small>
        </div>
        <div className="balance-card total">
          <span>Total requests</span>
          <strong>{requests.length}</strong>
          <small>across employees</small>
        </div>
      </div>
      <div className="content-grid manager-grid">
        <aside className="panel side-widgets">
          <h2>Away today</h2>
          {away.length === 0 && <p className="empty">Everyone is in today.</p>}
          {away.map((r) => (
            <div key={r.id} className="away-row">
              <strong>{r.employeeName}</strong>
              <span>{r.leaveType} · until {r.endDate}</span>
            </div>
          ))}
          <h2>Upcoming</h2>
          {upcoming.length === 0 && <p className="empty">No upcoming approved leave.</p>}
          {upcoming.map((r) => (
            <div key={r.id} className="away-row">
              <strong>{r.employeeName}</strong>
              <span>{r.startDate} · {r.leaveType}</span>
            </div>
          ))}
        </aside>
        <LeaveTable manager />
      </div>
    </>
  );
}
