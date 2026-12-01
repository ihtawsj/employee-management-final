import { runSaga } from 'redux-saga';
import { mockFetchLeaves, mockSubmitLeave } from '../../services/leaveService';
import { fetchLeavesSuccess, submitLeave } from './leaveSlice';
import { fetchWorker, submitWorker } from './leaveSaga';
import type { LeaveDraft, LeaveRequest } from './leaveTypes';

jest.mock('../../services/leaveService', () => ({
  mockFetchLeaves: jest.fn(),
  mockSubmitLeave: jest.fn()
}));

const mockedFetch = mockFetchLeaves as jest.MockedFunction<typeof mockFetchLeaves>;
const mockedSubmit = mockSubmitLeave as jest.MockedFunction<typeof mockSubmitLeave>;

const draft: LeaveDraft = {
  employeeId: 'emp-1',
  employeeName: 'Swathi Jayakumar',
  leaveType: 'Casual Leave',
  startDate: '2026-12-21',
  endDate: '2026-12-22',
  reason: 'Personal work commitment'
};

test('fetch leave Saga successfully retrieves data and dispatches the success action', async () => {
  const requests: LeaveRequest[] = [{
    id: 'L-2001', employeeId: 'emp-1', employeeName: 'Swathi Jayakumar',
    leaveType: 'Casual Leave', startDate: '2026-12-21', endDate: '2026-12-22',
    reason: 'Personal work commitment', status: 'PENDING'
  }];
  mockedFetch.mockResolvedValue(requests);
  const dispatched: unknown[] = [];
  await runSaga({
    dispatch: (action) => dispatched.push(action),
    getState: () => ({ leave: { requests } })
  }, fetchWorker).toPromise();
  expect(mockedFetch).toHaveBeenCalledWith(requests);
  expect(dispatched).toContainEqual(fetchLeavesSuccess(requests));
});

test('leave submission Saga handles successful service submission correctly', async () => {
  const result: LeaveRequest = { ...draft, id: 'L-2002', status: 'PENDING' };
  mockedSubmit.mockResolvedValue(result);
  const dispatched: unknown[] = [];
  await runSaga({ dispatch: (action) => dispatched.push(action) }, submitWorker, submitLeave(draft)).toPromise();
  expect(mockedSubmit).toHaveBeenCalledWith(draft);
  expect(dispatched).toContainEqual(expect.objectContaining({ payload: result }));
});

test('leave submission Saga handles service failure and dispatches the failure action', async () => {
  mockedSubmit.mockRejectedValue(new Error('Network unavailable'));
  const dispatched: unknown[] = [];
  await runSaga({ dispatch: (action) => dispatched.push(action) }, submitWorker, submitLeave(draft)).toPromise();
  expect(mockedSubmit).toHaveBeenCalledWith(draft);
  expect(dispatched).toContainEqual(expect.objectContaining({ payload: 'Network unavailable' }));
});