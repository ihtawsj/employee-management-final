import { createSlice, PayloadAction } from '@reduxjs/toolkit';
export type UserRole = 'EMPLOYEE' | 'MANAGER';
export interface User { id: string; name: string; role: UserRole; }
const initialState: User = { id: 'emp-1', name: 'Swathi Jayakumar', role: 'EMPLOYEE' };
const authSlice = createSlice({
  name: 'auth', initialState,
  reducers: { setRole(state, action: PayloadAction<UserRole>) { state.role = action.payload; state.id = action.payload === 'MANAGER' ? 'mgr-1' : 'emp-1'; state.name = action.payload === 'MANAGER' ? 'Avinash Sharma' : 'Swathi Jayakumar'; } }
});
export const { setRole } = authSlice.actions;
export default authSlice.reducer;