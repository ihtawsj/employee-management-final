import type { LeaveDraft, LeaveRequest } from '../features/leave/leaveTypes';

let nextId = 1100;

export const mockFetchLeaves = async (data: LeaveRequest[]): Promise<LeaveRequest[]> => {
  await delay(250);
  return data;
};

export const mockSubmitLeave = async (payload: LeaveDraft): Promise<LeaveRequest> => {
  await delay(250);
  return {
    ...payload,
    id: `L-${nextId++}`,
    status: 'PENDING',
    createdAt: new Date().toISOString()
  };
};

export const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
