import { fireEvent, screen } from '@testing-library/react';
import LeaveTable from './LeaveTable';
import { renderWithStore } from '../test/testUtils';

test('manager successfully approves a pending leave request', () => {
  const { store } = renderWithStore(<LeaveTable manager />);
  fireEvent.click(screen.getAllByRole('button', { name: 'Approve' })[0]);
  expect(store.getState().leave.requests.find((request) => request.id === 'L-1001')?.status).toBe('APPROVED');
});

test('manager successfully rejects a pending leave request', () => {
  const { store } = renderWithStore(<LeaveTable manager />);
  fireEvent.click(screen.getAllByRole('button', { name: 'Reject' })[0]);
  fireEvent.change(screen.getByPlaceholderText('Reason for rejection'), { target: { value: 'Coverage missing' } });
  fireEvent.click(screen.getByRole('button', { name: 'Confirm reject' }));
  const request = store.getState().leave.requests.find((item) => item.id === 'L-1001');
  expect(request?.status).toBe('REJECTED');
  expect(request?.managerNote).toBe('Coverage missing');
});

test('employee cancellation of a pending leave request works correctly', () => {
  const { store } = renderWithStore(<LeaveTable />);
  fireEvent.click(screen.getAllByRole('button', { name: 'Cancel' })[0]);
  expect(store.getState().leave.requests.find((request) => request.id === 'L-1001')?.status).toBe('CANCELLED');
});

test('search functionality filters leave requests', () => {
  renderWithStore(<LeaveTable manager />);
  fireEvent.change(screen.getByLabelText('Search requests'), { target: { value: 'Rahul' } });
  expect(screen.getAllByText('Rahul Nair').length).toBeGreaterThan(0);
  expect(screen.queryByText('Priya Menon')).not.toBeInTheDocument();
});

test('status filter displays only requests matching the selected status', () => {
  renderWithStore(<LeaveTable manager />);
  fireEvent.change(screen.getByLabelText('Filter status'), { target: { value: 'APPROVED' } });
  expect(screen.getByText('Not feeling well')).toBeInTheDocument();
  expect(screen.queryByText('Personal work')).not.toBeInTheDocument();
});