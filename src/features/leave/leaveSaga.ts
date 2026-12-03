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
      yield select((s: RootState) => s.leave.requests)//This reads the existing leave requests from the Redux Store.
    );
    yield put(fetchLeavesSuccess(data));//This dispatches the fetchLeavesSuccess action.The reducer handles fetchLeavesSuccess and updates state.requests.
    
  } catch (e) {
    yield put(fetchLeavesFailure(e instanceof Error ? e.message : 'Could not fetch requests'));
  }//If something goes wrong, the catch block dispatches fetchLeavesFailure.
}

export function* submitWorker(action: PayloadAction<LeaveDraft>) {
  try {
    const result: LeaveRequest = yield call(mockSubmitLeave, action.payload);//Contains the submitted form information. and It calls the service function and waits for the result.
    yield put(submitLeaveSuccess(result));//It dispatches the success action.The reducer then adds the new request to the leave requests list.
  } catch (e) {
    yield put(submitLeaveFailure(e instanceof Error ? e.message : 'Could not submit leave'));
  }//If unsuccessful, it dispatches submitLeaveFailure.
}

export function* leaveSaga() {
  yield takeLatest(fetchLeaves.type, fetchWorker);//Whenever fetchLeaves is dispatched, run fetchWorker.
  yield takeLatest(submitLeave.type, submitWorker);//Whenever submitLeave is dispatched, run submitWorker.
}


//call-	Run a function and wait for its result
//put	-Dispatch an action
//select-	Read information from the Redux Store
//takeLatest-	Watch for an action and run its worker; if another arrives, keep the latest one