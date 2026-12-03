import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from './store';
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;


//There are two hooks here.

//1. useAppDispatch()

//This allows a React component to send an action to Redux.

//For example, when an employee submits a leave application, the component can write: 

//2. useAppSelector()

//This allows a React component to read information from the Redux Store.