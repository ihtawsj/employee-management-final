import reducer, { setRole } from './authSlice';

test('authentication Redux slice initializes with an employee user', () => {
  const state = reducer(undefined, { type: 'unknown' });
  expect(state.role).toBe('EMPLOYEE');
  expect(state.id).toBe('emp-1');
  expect(state.name).toBe('Swathi Jayakumar');
});

test('switching to Manager updates the authenticated role and identity', () => {
  const state = reducer(undefined, setRole('MANAGER'));
  expect(state.role).toBe('MANAGER');
  expect(state.id).toBe('mgr-1');
  expect(state.name).toBe('Avinash Sharma');
});