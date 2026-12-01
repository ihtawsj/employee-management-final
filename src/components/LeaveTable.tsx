import { useMemo, useState, useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { updateStatus, cancelLeave } from '../features/leave/leaveSlice';
import StatusBadge from './StatusBadge';
import { requestDays } from '../utils/leaveMath';
import { formatShort, todayISO } from '../utils/dates';
import type { LeaveRequest, LeaveType } from '../features/leave/leaveTypes';

function toCsv(rows: LeaveRequest[], manager: boolean) {
  const headers = manager
    ? ['ID', 'Employee', 'Type', 'Start', 'End', 'Days', 'Reason', 'Status', 'Urgent']
    : ['ID', 'Type', 'Start', 'End', 'Days', 'Reason', 'Status', 'Note'];
  const body = rows.map((r) => {
    const cols = manager
      ? [r.id, r.employeeName, r.leaveType, r.startDate, r.endDate, requestDays(r), r.reason, r.status, r.urgent ? 'Yes' : 'No']
      : [r.id, r.leaveType, r.startDate, r.endDate, requestDays(r), r.reason, r.status, r.managerNote ?? ''];
    return cols.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',');
  });
  return [headers.join(','), ...body].join('\n');
}

export default function LeaveTable({ manager = false }: { manager?: boolean }) {
  const requests = useAppSelector((s) => s.leave.requests);
  const user = useAppSelector((s) => s.auth);
  const dispatch = useAppDispatch();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [type, setType] = useState('ALL');
  const [sort, setSort] = useState<'start' | 'created'>('start');
  const [rejecting, setRejecting] = useState<LeaveRequest | null>(null);
  const [note, setNote] = useState('');
  const [detail, setDetail] = useState<LeaveRequest | null>(null);

  const filtered = useMemo(() => {
    const list = requests.filter((r) =>
      (manager || r.employeeId === user.id) &&
      `${r.employeeName} ${r.leaveType} ${r.reason} ${r.id}`.toLowerCase().includes(search.toLowerCase()) &&
      (status === 'ALL' || r.status === status) &&
      (type === 'ALL' || r.leaveType === type)
    );
    return [...list].sort((a, b) => {
      if (sort === 'created') return (b.createdAt ?? '').localeCompare(a.createdAt ?? '');
      return a.startDate.localeCompare(b.startDate);
    });
  }, [requests, user.id, manager, search, status, type, sort]);

  const approve = useCallback((id: string) => dispatch(updateStatus({ id, status: 'APPROVED' })), [dispatch]);

  const confirmReject = () => {
    if (!rejecting) return;
    if (!note.trim()) return;
    dispatch(updateStatus({ id: rejecting.id, status: 'REJECTED', managerNote: note.trim() }));
    setRejecting(null);
    setNote('');
  };

  const exportCsv = () => {
    const blob = new Blob([toCsv(filtered, manager)], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = manager ? 'team-leave-requests.csv' : 'my-leave-requests.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const today = todayISO();

  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h2>{manager ? 'Requests for approval' : 'My leave requests'}</h2>
          <p>{filtered.length} request(s)</p>
        </div>
        <button type="button" className="ghost" onClick={exportCsv}>Export CSV</button>
      </div>
      <div className="filters">
        <input aria-label="Search requests" placeholder="Search name, type or reason" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select aria-label="Filter status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="ALL">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
        <select aria-label="Filter leave type" value={type} onChange={(e) => setType(e.target.value as LeaveType | 'ALL')}>
          <option value="ALL">All types</option>
          <option>Casual Leave</option>
          <option>Sick Leave</option>
          <option>Earned Leave</option>
        </select>
        <select aria-label="Sort requests" value={sort} onChange={(e) => setSort(e.target.value as 'start' | 'created')}>
          <option value="start">Sort by start date</option>
          <option value="created">Sort by newest</option>
        </select>
      </div>
      {filtered.length === 0 ? (
        <div className="empty">No requests match your filters.</div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {manager && <th>Employee</th>}
                <th>Type</th>
                <th>Dates</th>
                <th>Days</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id} className={r.urgent && r.status === 'PENDING' ? 'urgent-row' : undefined}>
                  {manager && <td>{r.employeeName}</td>}
                  <td>
                    {r.leaveType}
                    {r.halfDay && <span className="chip">Half</span>}
                    {r.urgent && r.status === 'PENDING' && <span className="chip urgent">Urgent</span>}
                  </td>
                  <td>{formatShort(r.startDate)} → {formatShort(r.endDate)}</td>
                  <td>{requestDays(r)}</td>
                  <td>
                    <button type="button" className="linkish" onClick={() => setDetail(r)}>{r.reason}</button>
                  </td>
                  <td><StatusBadge status={r.status} /></td>
                  <td className="actions">
                    {manager && r.status === 'PENDING' && (
                      <>
                        <button className="mini approve" onClick={() => approve(r.id)}>Approve</button>
                        <button className="mini reject" onClick={() => { setRejecting(r); setNote(''); }}>Reject</button>
                      </>
                    )}
                    {!manager && r.status === 'PENDING' && (
                      <button className="mini cancel" onClick={() => dispatch(cancelLeave(r.id))}>Cancel</button>
                    )}
                    {!manager && r.status === 'APPROVED' && r.startDate >= today && (
                      <button className="mini cancel" onClick={() => dispatch(cancelLeave(r.id))}>Cancel</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {rejecting && (
        <div className="modal-backdrop" role="dialog" aria-label="Reject leave">
          <div className="modal">
            <h3>Reject {rejecting.employeeName}&apos;s request</h3>
            <p>Add a short note so the employee knows why.</p>
            <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Reason for rejection" />
            <div className="modal-actions">
              <button type="button" className="ghost" onClick={() => setRejecting(null)}>Back</button>
              <button type="button" className="mini reject" disabled={!note.trim()} onClick={confirmReject}>Confirm reject</button>
            </div>
          </div>
        </div>
      )}

      {detail && (
        <div className="modal-backdrop" role="dialog" aria-label="Request details" onClick={() => setDetail(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>{detail.id} · {detail.leaveType}</h3>
            <p><strong>{detail.employeeName}</strong> · {detail.startDate} → {detail.endDate} · {requestDays(detail)} day(s)</p>
            <p>{detail.reason}</p>
            {detail.managerNote && <p className="note">Manager note: {detail.managerNote}</p>}
            <div className="modal-actions">
              <button type="button" className="ghost" onClick={() => setDetail(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
