import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { AppNotification, LeaveDraft, LeaveRequest, LeaveState, LeaveStatus } from './leaveTypes';
import { todayISO } from '../../utils/dates';

const demo: LeaveRequest[] = [
  { id: 'L-1001', employeeId: 'emp-1', employeeName: 'Swathi Jayakumar', leaveType: 'Casual Leave', startDate: '2026-12-08', endDate: '2026-12-09', reason: 'Personal work', status: 'PENDING', createdAt: '2026-11-20T09:00:00.000Z' },
  { id: 'L-1002', employeeId: 'emp-2', employeeName: 'Rahul Nair', leaveType: 'Sick Leave', startDate: '2026-11-20', endDate: '2026-11-20', reason: 'Not feeling well', status: 'APPROVED', createdAt: '2026-11-18T09:00:00.000Z' },
  { id: 'L-1003', employeeId: 'emp-3', employeeName: 'Priya Menon', leaveType: 'Earned Leave', startDate: '2026-12-15', endDate: '2026-12-17', reason: 'Family trip', status: 'PENDING', createdAt: '2026-11-21T09:00:00.000Z' },
  { id: 'L-1004', employeeId: 'emp-1', employeeName: 'Swathi Jayakumar', leaveType: 'Sick Leave', startDate: '2026-10-14', endDate: '2026-10-14', reason: 'Fever', status: 'REJECTED', managerNote: 'Please attach a medical note for sick leave.', createdAt: '2026-10-13T09:00:00.000Z' },
  { id: 'L-1005', employeeId: 'emp-2', employeeName: 'Rahul Nair', leaveType: 'Casual Leave', startDate: '2026-11-26', endDate: '2026-11-27', reason: 'Family function', status: 'APPROVED', createdAt: '2026-11-10T09:00:00.000Z' },
  { id: 'L-1006', employeeId: 'emp-3', employeeName: 'Priya Menon', leaveType: 'Sick Leave', startDate: '2026-11-30', endDate: '2026-12-01', reason: 'Medical appointment', status: 'APPROVED', createdAt: '2026-11-22T09:00:00.000Z' }
];

const seedNotifications: AppNotification[] = [
  { id: 'n-1', message: 'Priya Menon submitted earned leave for 15–17 Dec.', createdAt: '2026-11-21T09:00:00.000Z', read: false, audience: 'MANAGER' },
  { id: 'n-2', message: 'Your sick leave on 14 Oct was rejected.', createdAt: '2026-10-13T10:00:00.000Z', read: false, audience: 'EMPLOYEE', employeeId: 'emp-1' }
];

export const initialLeaveState: LeaveState = {
  requests: demo,
  balances: {
    'emp-1': { casual: 8, sick: 6, earned: 12 },
    'emp-2': { casual: 7, sick: 5, earned: 10 },
    'emp-3': { casual: 10, sick: 6, earned: 15 }
  },
  notifications: seedNotifications,
  loading: false,
  submitting: false,
  error: null
};

function pushNote(state: LeaveState, note: Omit<AppNotification, 'id' | 'createdAt' | 'read'>) {
  state.notifications.unshift({
    ...note,
    id: `n-${Date.now()}`,
    createdAt: new Date().toISOString(),
    read: false
  });
}

const slice = createSlice({
  name: 'leave',
  initialState: initialLeaveState,
  reducers: {
    fetchLeaves(state) {
      state.loading = true;
      state.error = null;
    },
    fetchLeavesSuccess(state, action: PayloadAction<LeaveRequest[]>) {
      state.requests = action.payload;
      state.loading = false;
    },
    fetchLeavesFailure(state, action: PayloadAction<string>) {
      state.loading = false;
      state.error = action.payload;
    },
    submitLeave(state, _action: PayloadAction<LeaveDraft>) {
      state.submitting = true;
      state.error = null;
    },
    submitLeaveSuccess(state, action: PayloadAction<LeaveRequest>) {
      state.requests.unshift(action.payload);
      state.submitting = false;
      pushNote(state, {
        audience: 'MANAGER',
        message: `${action.payload.employeeName} submitted ${action.payload.leaveType.toLowerCase()} for ${action.payload.startDate} → ${action.payload.endDate}.`
      });
    },
    submitLeaveFailure(state, action: PayloadAction<string>) {
      state.submitting = false;
      state.error = action.payload;
    },
    updateStatus(state, action: PayloadAction<{ id: string; status: LeaveStatus; managerNote?: string }>) {
      const request = state.requests.find((item) => item.id === action.payload.id);
      if (!request) return;
      request.status = action.payload.status;
      if (action.payload.managerNote) request.managerNote = action.payload.managerNote;
      const verb = action.payload.status === 'APPROVED' ? 'approved' : 'rejected';
      pushNote(state, {
        audience: 'EMPLOYEE',
        employeeId: request.employeeId,
        message: `Your ${request.leaveType.toLowerCase()} (${request.startDate} → ${request.endDate}) was ${verb}.`
      });
    },
    cancelLeave(state, action: PayloadAction<string>) {
      const request = state.requests.find((item) => item.id === action.payload);
      if (!request) return;
      const startInFuture = request.startDate >= todayISO();
      if (request.status === 'PENDING' || (request.status === 'APPROVED' && startInFuture)) {
        request.status = 'CANCELLED';
        pushNote(state, {
          audience: 'MANAGER',
          message: `${request.employeeName} cancelled ${request.leaveType.toLowerCase()} (${request.startDate} → ${request.endDate}).`
        });
      }
    },
    markNotificationRead(state, action: PayloadAction<string>) {
      const note = state.notifications.find((item) => item.id === action.payload);
      if (note) note.read = true;
    },
    markAllNotificationsRead(state, action: PayloadAction<{ audience: 'EMPLOYEE' | 'MANAGER'; employeeId?: string }>) {
      state.notifications.forEach((note) => {
        if (note.audience !== action.payload.audience) return;
        if (note.audience === 'EMPLOYEE' && note.employeeId && note.employeeId !== action.payload.employeeId) return;
        note.read = true;
      });
    },
    resetDemo() {
      return initialLeaveState;
    }
  }
});

export const {
  fetchLeaves,
  fetchLeavesSuccess,
  fetchLeavesFailure,
  submitLeave,
  submitLeaveSuccess,
  submitLeaveFailure,
  updateStatus,
  cancelLeave,
  markNotificationRead,
  markAllNotificationsRead,
  resetDemo
} = slice.actions;

export default slice.reducer;
