import { all } from 'redux-saga/effects';
import { leaveSaga } from '../features/leave/leaveSaga';
export default function* rootSaga() { yield all([leaveSaga()]); }