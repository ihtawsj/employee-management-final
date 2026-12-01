import { useMemo } from 'react';
import { useAppSelector } from '../app/hooks';
import { useLeaveBalance } from '../hooks/useLeaveBalance';
import LeaveForm from '../components/LeaveForm';
import LeaveTable from '../components/LeaveTable';
import { todayISO } from '../utils/dates';

export default function EmployeeDashboard() {
  const user = useAppSelector((s) => s.auth);
  const requests = useAppSelector((s) => s.leave.requests);
  const { balances, allocated, used, totalLeaves } = useLeaveBalance();
  const today = todayISO();
  const upcoming = useMemo(
    () => requests
      .filter((r) => r.employeeId === user.id && r.status === 'APPROVED' && r.endDate >= today)
      .sort((a, b) => a.startDate.localeCompare(b.startDate))[0],
    [requests, user.id, today]
  );

  return (
    <>
      <div className="welcome">
        <div>
          <p className="eyebrow">EMPLOYEE WORKSPACE</p>
          <h1>Welcome back, {user.name.split(' ')[0]} 👋</h1>
          <p>Manage your time off and keep track of your requests.</p>
        </div>
        {upcoming && (
          <div className="next-leave">
            Next approved leave<br />
            <strong>{upcoming.startDate} → {upcoming.endDate}</strong>
            <small>{upcoming.leaveType}</small>
          </div>
        )}
      </div>
      <div className="cards">
        <BalanceCard label="Casual leave" remaining={balances.casual} allocated={allocated.casual} used={used.casual} />
        <BalanceCard label="Sick leave" remaining={balances.sick} allocated={allocated.sick} used={used.sick} />
        <BalanceCard label="Earned leave" remaining={balances.earned} allocated={allocated.earned} used={used.earned} />
        <div className="balance-card total">
          <span>Total available</span>
          <strong>{totalLeaves}</strong>
          <small>days across leave types</small>
        </div>
      </div>
      <div className="content-grid">
        <LeaveForm />
        <LeaveTable />
      </div>
    </>
  );
}

function BalanceCard({ label, remaining, allocated, used }: { label: string; remaining: number; allocated: number; used: number }) {
  const pct = allocated === 0 ? 0 : Math.min(100, Math.round((used / allocated) * 100));
  return (
    <div className="balance-card">
      <span>{label}</span>
      <strong>{remaining}</strong>
      <small>{used} used of {allocated} allocated</small>
      <div className="meter" aria-hidden="true"><i style={{ width: `${pct}%` }} /></div>
    </div>
  );
}
