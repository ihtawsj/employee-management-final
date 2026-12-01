import type { LeaveBalances, LeaveRequest, LeaveType } from '../features/leave/leaveTypes';
import { leaveDayCount } from './dates';

export function typeKey(type: LeaveType): keyof LeaveBalances {
  if (type === 'Casual Leave') return 'casual';
  if (type === 'Sick Leave') return 'sick';
  return 'earned';
}

export function isActiveStatus(status: LeaveRequest['status']) {
  return status === 'PENDING' || status === 'APPROVED';
}

export function requestDays(request: Pick<LeaveRequest, 'startDate' | 'endDate' | 'halfDay'>) {
  return leaveDayCount(request.startDate, request.endDate, request.halfDay);
}

export function usedBalances(requests: LeaveRequest[], employeeId: string): LeaveBalances {
  const used: LeaveBalances = { casual: 0, sick: 0, earned: 0 };
  requests.forEach((request) => {
    if (request.employeeId !== employeeId || !isActiveStatus(request.status)) return;
    used[typeKey(request.leaveType)] += requestDays(request);
  });
  return used;
}

export function remainingBalances(allocated: LeaveBalances, used: LeaveBalances): LeaveBalances {
  return {
    casual: Math.max(0, roundHalf(allocated.casual - used.casual)),
    sick: Math.max(0, roundHalf(allocated.sick - used.sick)),
    earned: Math.max(0, roundHalf(allocated.earned - used.earned))
  };
}

function roundHalf(n: number) {
  return Math.round(n * 2) / 2;
}
