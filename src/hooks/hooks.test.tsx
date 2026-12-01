import React from 'react';
import { Provider } from 'react-redux';
import { renderHook } from '@testing-library/react';
import { makeStore } from '../test/testUtils';
import { useLeaveBalance } from './useLeaveBalance';
import { usePermissions } from './usePermissions';

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={makeStore()}>{children}</Provider>
);

test('usePermissions returns the correct permissions for an Employee', () => {
  const { result } = renderHook(() => usePermissions(), { wrapper });
  expect(result.current.canApplyLeave).toBe(true);
  expect(result.current.canApproveLeave).toBe(false);
  expect(result.current.canCancelLeave).toBe(true);
});

test('usePermissions returns the correct permissions for a Manager', () => {
  const store = makeStore();
  store.dispatch({ type: 'auth/setRole', payload: 'MANAGER' });
  const managerWrapper = ({ children }: { children: React.ReactNode }) => (
    <Provider store={store}>{children}</Provider>
  );
  const { result } = renderHook(() => usePermissions(), { wrapper: managerWrapper });
  expect(result.current.canApplyLeave).toBe(false);
  expect(result.current.canApproveLeave).toBe(true);
  expect(result.current.canCancelLeave).toBe(false);
});

test('useLeaveBalance correctly calculates remaining leave balance', () => {
  const { result } = renderHook(() => useLeaveBalance(), { wrapper });
  expect(result.current.allocated.casual).toBe(8);
  expect(result.current.used.casual).toBe(2);
  expect(result.current.balances.casual).toBe(6);
});