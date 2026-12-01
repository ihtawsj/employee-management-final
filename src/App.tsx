import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from './app/hooks';
import { setRole } from './features/auth/authSlice';
import { fetchLeaves, resetDemo } from './features/leave/leaveSlice';
import EmployeeDashboard from './pages/EmployeeDashboard';
import ManagerDashboard from './pages/ManagerDashboard';
import TeamCalendar from './pages/TeamCalendar';
import LeavePolicy from './pages/LeavePolicy';
import LeaveTable from './components/LeaveTable';
import NotificationBell from './components/NotificationBell';
import ThemeToggle from './components/ThemeToggle';

type Page = 'dashboard' | 'requests' | 'calendar' | 'policy';

export default function App() {
  const dispatch = useAppDispatch();
  const role = useAppSelector((s) => s.auth.role);
  const error = useAppSelector((s) => s.leave.error);
  const [page, setPage] = useState<Page>('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchLeaves());
  }, [dispatch]);

  const manager = role === 'MANAGER';

  const navigate = (nextPage: Page) => {
    setPage(nextPage);
    setMobileOpen(false);
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="brand">
          <span className="brand-mark">L</span>
          <div>
            <strong>LeaveFlow</strong>
            <small>People operations</small>
          </div>
        </div>
        <div className="nav-label">WORKSPACE</div>
        <button type="button" className={`nav-item ${page === 'dashboard' ? 'active' : ''}`} onClick={() => navigate('dashboard')}>Dashboard</button>
        <button type="button" className={`nav-item ${page === 'requests' ? 'active' : ''}`} onClick={() => navigate('requests')}>Leave requests</button>
        <button type="button" className={`nav-item ${page === 'calendar' ? 'active' : ''}`} onClick={() => navigate('calendar')}>Calendar</button>
        <button type="button" className={`nav-item ${page === 'policy' ? 'active' : ''}`} onClick={() => navigate('policy')}>Leave policy</button>
        <div className="nav-label">DEMO</div>
        <div className="side-note">Switch roles to explore both employee and manager workflows.</div>
        <button type="button" className="ghost sidebar-reset" onClick={() => dispatch(resetDemo())}>Reset demo data</button>
        <div className="sidebar-bottom">● <span>Demo environment</span></div>
      </aside>
      {mobileOpen && <button type="button" className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
      <main className="main">
        <header className="topbar">
          <div className="topbar-title">
            <button
              type="button"
              className="mobile-menu"
              aria-label="Toggle navigation"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((open) => !open)}
            >
              <span /><span /><span />
            </button>
            <span className="crumb">Workspace /</span> {page[0].toUpperCase() + page.slice(1)}
          </div>
          <div className="user-area">
            <ThemeToggle />
            <NotificationBell />
            <span className="avatar">{manager ? 'AS' : 'SJ'}</span>
            <div>
              <strong>{manager ? 'Avinash Sharma' : 'Swathi Jayakumar'}</strong>
              <small>{manager ? 'Manager' : 'Employee'}</small>
            </div>
            <select
              aria-label="Switch demo role"
              value={role}
              onChange={(e) => dispatch(setRole(e.target.value as 'EMPLOYEE' | 'MANAGER'))}
            >
              <option value="EMPLOYEE">Employee view</option>
              <option value="MANAGER">Manager view</option>
            </select>
          </div>
        </header>
        <div className="page">
          {error && <div className="error-banner">{error}</div>}
          {page === 'dashboard' && (manager ? <ManagerDashboard /> : <EmployeeDashboard />)}
          {page === 'requests' && <LeaveTable manager={manager} />}
          {page === 'calendar' && <TeamCalendar />}
          {page === 'policy' && <LeavePolicy />}
          <footer>LeaveFlow · Employee leave management demo</footer>
        </div>
      </main>
    </div>
  );
}
