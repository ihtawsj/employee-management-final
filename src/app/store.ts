import { configureStore } from '@reduxjs/toolkit';
import createSagaMiddleware from 'redux-saga';
import leaveReducer from '../features/leave/leaveSlice';
import authReducer from '../features/auth/authSlice';
import rootSaga from './rootSaga';

const STORAGE_KEY = 'leaveflow-state-v1';

type PersistedState = {
  leave: ReturnType<typeof leaveReducer>;
  auth: ReturnType<typeof authReducer>;
};

function loadState(): PersistedState | undefined {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) as PersistedState : undefined;
  } catch {
    return undefined;
  }
}

const sagaMiddleware = createSagaMiddleware();
export const store = configureStore({
  reducer: { leave: leaveReducer, auth: authReducer },
  preloadedState: loadState(),
  middleware: (getDefaultMiddleware) => getDefaultMiddleware({ thunk: false }).concat(sagaMiddleware)
});
sagaMiddleware.run(rootSaga);

store.subscribe(() => {
  try {
    const { leave, auth } = store.getState();
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ leave, auth }));
  } catch {
    /* ignore quota errors in demo */
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
