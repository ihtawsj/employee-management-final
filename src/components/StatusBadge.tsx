import type { LeaveStatus } from '../features/leave/leaveTypes';

export default function StatusBadge({ status }: { status: LeaveStatus }) {
  return <span className={`badge ${status.toLowerCase()}`}>{status}</span>;
}
