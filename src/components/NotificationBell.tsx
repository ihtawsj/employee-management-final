import { useMemo, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { markAllNotificationsRead, markNotificationRead } from '../features/leave/leaveSlice';

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth);
  const notifications = useAppSelector((s) => s.leave.notifications);
  const mine = useMemo(
    () => notifications.filter((n) => {
      if (user.role === 'MANAGER') return n.audience === 'MANAGER';
      return n.audience === 'EMPLOYEE' && (!n.employeeId || n.employeeId === user.id);
    }),
    [notifications, user]
  );
  const unread = mine.filter((n) => !n.read).length;

  return (
    <div className="bell-wrap">
      <button type="button" className="bell" aria-label="Notifications" onClick={() => setOpen((v) => !v)}>
        🔔
        {unread > 0 && <span className="bell-count">{unread}</span>}
      </button>
      {open && (
        <div className="bell-panel">
          <div className="bell-head">
            <strong>Notifications</strong>
            <button
              type="button"
              className="linkish"
              onClick={() => dispatch(markAllNotificationsRead({ audience: user.role, employeeId: user.id }))}
            >
              Mark all read
            </button>
          </div>
          {mine.length === 0 && <p className="empty">No notifications yet.</p>}
          {mine.map((n) => (
            <button
              type="button"
              key={n.id}
              className={`bell-item ${n.read ? '' : 'unread'}`}
              onClick={() => dispatch(markNotificationRead(n.id))}
            >
              {n.message}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
