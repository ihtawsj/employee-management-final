import reducer, { submitLeaveFailure, updateStatus } from './leaveSlice';

test('leave Redux slice successfully updates a pending request status', () => {
  const state = reducer(undefined, updateStatus({ id: 'L-1001', status: 'APPROVED' }));
  expect(state.requests.find((request) => request.id === 'L-1001')?.status).toBe('APPROVED');
});

test('leave Redux slice records submission failure and stops submitting', () => {
  const submittingState = { ...reducer(undefined, { type: 'leave/submitLeave' }), submitting: true };
  const state = reducer(submittingState, submitLeaveFailure('Service unavailable'));
  expect(state.submitting).toBe(false);
  expect(state.error).toBe('Service unavailable');
});