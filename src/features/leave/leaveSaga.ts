import { call, put, select, takeLatest } from 'redux-saga/effects';
import type { PayloadAction } from '@reduxjs/toolkit';
import {
  fetchLeaves,
  fetchLeavesSuccess,
  fetchLeavesFailure,
  submitLeave,
  submitLeaveSuccess,
  submitLeaveFailure
} from './leaveSlice';
import { mockFetchLeaves, mockSubmitLeave } from '../../services/leaveService';
import type { LeaveDraft, LeaveRequest } from './leaveTypes';
import type { RootState } from '../../app/store';

export function* fetchWorker() {
  try {
    const data: LeaveRequest[] = yield call(
      mockFetchLeaves,
      yield select((s: RootState) => s.leave.requests)
    );
    yield put(fetchLeavesSuccess(data));
  } catch (e) {
    yield put(fetchLeavesFailure(e instanceof Error ? e.message : 'Could not fetch requests'));
  }
}

export function* submitWorker(action: PayloadAction<LeaveDraft>) {
  try {
    const result: LeaveRequest = yield call(mockSubmitLeave, action.payload);
    yield put(submitLeaveSuccess(result));
  } catch (e) {
    yield put(submitLeaveFailure(e instanceof Error ? e.message : 'Could not submit leave'));
  }
}

export function* leaveSaga() {
  yield takeLatest(fetchLeaves.type, fetchWorker);
  yield takeLatest(submitLeave.type, submitWorker);
}
