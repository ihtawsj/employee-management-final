export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
export type LeaveType = 'Casual Leave' | 'Sick Leave' | 'Earned Leave';

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
  status: LeaveStatus;
  halfDay?: boolean;
  urgent?: boolean;
  managerNote?: string;
  createdAt?: string;
}

export interface LeaveBalances {
  casual: number;
  sick: number;
  earned: number;
}

export interface AppNotification {
  id: string;
  message: string;
  createdAt: string;
  read: boolean;
  audience: 'EMPLOYEE' | 'MANAGER';
  employeeId?: string;
}

export interface LeaveState {
  requests: LeaveRequest[];
  balances: Record<string, LeaveBalances>;
  notifications: AppNotification[];
  loading: boolean;
  submitting: boolean;
  error: string | null;
}

export type LeaveDraft = Omit<LeaveRequest, 'id' | 'status' | 'managerNote' | 'createdAt'>;
