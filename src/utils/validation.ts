import type { LeaveBalances, LeaveRequest, LeaveType } from '../features/leave/leaveTypes';
import { leaveDayCount, rangesOverlap, todayISO } from './dates';
import { isActiveStatus, typeKey } from './leaveMath';

export function daysInclusive(start: string, end: string) {
  if (!start || !end) return 0;
  return Math.floor((Date.parse(end) - Date.parse(start)) / 86400000) + 1;
}

type ValidateInput = {
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
  halfDay?: boolean;
};

type ValidateOptions = {
  requests?: LeaveRequest[];
  employeeId?: string;
  remaining?: LeaveBalances;
  today?: string;
};

export function validateLeave(form: ValidateInput, options: ValidateOptions = {}): string | null {
  if (!form.startDate || !form.endDate) return 'Please select both dates.';
  if (form.endDate < form.startDate) return 'End date must be on or after start date.';
  if (!form.reason.trim()) return 'Please provide a reason.';
  if (form.reason.trim().length < 8) return 'Please provide a slightly more detailed reason.';
  const today = options.today ?? todayISO();
  if (form.startDate < today) return 'Start date cannot be in the past.';
  if (form.halfDay && form.startDate !== form.endDate) return 'Half-day leave must be a single date.';
  const days = leaveDayCount(form.startDate, form.endDate, form.halfDay);
  if (days <= 0) return 'The selected range has no working days.';
  if (options.remaining) {
    const left = options.remaining[typeKey(form.leaveType)];
    if (days > left) return `Only ${left} day(s) remaining for ${form.leaveType}.`;
  }
  if (options.requests && options.employeeId) {
    const overlap = options.requests.find((request) =>
      request.employeeId === options.employeeId &&
      isActiveStatus(request.status) &&
      rangesOverlap(form.startDate, form.endDate, request.startDate, request.endDate)
    );
    if (overlap) return `This overlaps an existing ${overlap.status.toLowerCase()} request (${overlap.startDate} → ${overlap.endDate}).`;
  }
  return null;
}
