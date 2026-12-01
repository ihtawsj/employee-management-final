import { fireEvent, screen } from '@testing-library/react';
import LeaveForm from './LeaveForm';
import { renderWithStore } from '../test/testUtils';

test('leave form renders all required fields', () => {
  renderWithStore(<LeaveForm />);
  expect(screen.getByRole('heading', { name: 'Apply for leave' })).toBeInTheDocument();
  expect(screen.getByLabelText('Leave type')).toBeInTheDocument();
  expect(screen.getByLabelText('Start date')).toBeInTheDocument();
  expect(screen.getByLabelText('End date')).toBeInTheDocument();
  expect(screen.getByLabelText(/Reason/)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Submit request' })).toBeInTheDocument();
});

test('missing required fields display a validation error', () => {
  renderWithStore(<LeaveForm />);
  fireEvent.click(screen.getByRole('button', { name: 'Submit request' }));
  expect(screen.getByRole('alert')).toHaveTextContent('Please select both dates.');
});

test('invalid date range is rejected', () => {
  renderWithStore(<LeaveForm />);
  fireEvent.change(screen.getByLabelText('Start date'), { target: { value: '2026-12-22' } });
  fireEvent.change(screen.getByLabelText('End date'), { target: { value: '2026-12-20' } });
  fireEvent.change(screen.getByLabelText(/Reason/), { target: { value: 'Family personal work' } });
  fireEvent.click(screen.getByRole('button', { name: 'Submit request' }));
  expect(screen.getByRole('alert')).toHaveTextContent('End date must be on or after start date');
});

test('insufficient leave balance is handled correctly', () => {
  renderWithStore(<LeaveForm />);
  fireEvent.change(screen.getByLabelText('Start date'), { target: { value: '2026-12-21' } });
  fireEvent.change(screen.getByLabelText('End date'), { target: { value: '2026-12-31' } });
  fireEvent.change(screen.getByLabelText(/Reason/), { target: { value: 'Extended family vacation' } });
  fireEvent.click(screen.getByRole('button', { name: 'Submit request' }));
  expect(screen.getByRole('alert')).toHaveTextContent('Only 6 day(s) remaining for Casual Leave.');
});

test('valid leave application is successfully submitted', () => {
  const { store } = renderWithStore(<LeaveForm />);
  fireEvent.change(screen.getByLabelText('Start date'), { target: { value: '2026-12-21' } });
  fireEvent.change(screen.getByLabelText('End date'), { target: { value: '2026-12-22' } });
  fireEvent.change(screen.getByLabelText(/Reason/), { target: { value: 'Personal work commitment' } });
  fireEvent.click(screen.getByRole('button', { name: 'Submit request' }));
  expect(screen.getByRole('status')).toHaveTextContent('Leave request submitted!');
  expect(store.getState().leave.submitting).toBe(true);
});