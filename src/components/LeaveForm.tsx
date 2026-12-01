import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { submitLeave } from '../features/leave/leaveSlice';
import { validateLeave } from '../utils/validation';
import { leaveDayCount } from '../utils/dates';
import type { LeaveType } from '../features/leave/leaveTypes';
import { useLeaveBalance } from '../hooks/useLeaveBalance';
import { typeKey } from '../utils/leaveMath';

export default function LeaveForm() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth);
  const requests = useAppSelector((s) => s.leave.requests);
  const submitting = useAppSelector((s) => s.leave.submitting);
  const { balances } = useLeaveBalance();
  const [leaveType, setType] = useState<LeaveType>('Casual Leave');
  const [startDate, setStart] = useState('');
  const [endDate, setEnd] = useState('');
  const [reason, setReason] = useState('');
  const [halfDay, setHalfDay] = useState(false);
  const [urgent, setUrgent] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const days = leaveDayCount(startDate, endDate, halfDay);
  const remainingForType = balances[typeKey(leaveType)];

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateLeave(
      { leaveType, startDate, endDate, reason, halfDay },
      { requests, employeeId: user.id, remaining: balances }
    );
    if (err) {
      setError(err);
      setSuccess('');
      return;
    }
    setError('');
    dispatch(submitLeave({
      employeeId: user.id,
      employeeName: user.name,
      leaveType,
      startDate,
      endDate: halfDay ? startDate : endDate,
      reason,
      halfDay,
      urgent
    }));
    setSuccess('Leave request submitted!');
    setStart('');
    setEnd('');
    setReason('');
    setHalfDay(false);
    setUrgent(false);
  };

  return (
    <form className="panel form" onSubmit={onSubmit}>
      <div className="panel-heading">
        <div>
          <h2>Apply for leave</h2>
          <p>Submit a new leave request</p>
        </div>
      </div>
      <label>
        Leave type
        <select value={leaveType} onChange={(e) => setType(e.target.value as LeaveType)}>
          <option>Casual Leave</option>
          <option>Sick Leave</option>
          <option>Earned Leave</option>
        </select>
      </label>
      <div className="two">
        <label>
          Start date
          <input type="date" value={startDate} onChange={(e) => {
            setStart(e.target.value);
            if (halfDay) setEnd(e.target.value);
          }} />
        </label>
        <label>
          End date
          <input
            type="date"
            value={endDate}
            disabled={halfDay}
            onChange={(e) => setEnd(e.target.value)}
          />
        </label>
      </div>
      <div className="checks">
        <label className="check">
          <input
            type="checkbox"
            checked={halfDay}
            onChange={(e) => {
              const next = e.target.checked;
              setHalfDay(next);
              if (next && startDate) setEnd(startDate);
            }}
          />
          Half day
        </label>
        <label className="check">
          <input type="checkbox" checked={urgent} onChange={(e) => setUrgent(e.target.checked)} />
          Mark as urgent
        </label>
      </div>
      {startDate && endDate && endDate >= startDate && (
        <small>
          {days} working day(s) · {remainingForType} {leaveType.toLowerCase()} remaining
        </small>
      )}
      <label>
        Reason
        <textarea
          rows={3}
          placeholder="Briefly explain your reason..."
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      {success && <p className="success" role="status">{success}</p>}
      <button className="primary" disabled={submitting}>
        {submitting ? 'Submitting...' : 'Submit request'}
      </button>
    </form>
  );
}
