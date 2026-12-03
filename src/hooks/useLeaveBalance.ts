import { useMemo } from 'react';
import { useAppSelector } from '../app/hooks';
import { remainingBalances, usedBalances } from '../utils/leaveMath';

const empty = { casual: 0, sick: 0, earned: 0 };

export function useLeaveBalance(employeeId?: string) {
  const user = useAppSelector((s) => s.auth);//Get the current employee
  const all = useAppSelector((s) => s.leave.balances);//Get the leave balances
  const requests = useAppSelector((s) => s.leave.requests);//This reads the leave request list.
  const id = employeeId ?? user.id;
  const allocated = all[id] ?? empty;
  const used = useMemo(() => usedBalances(requests, id), [requests, id]);//his calculates how many leaves the employee has used, using the usedBalances function from utils/leaveMath.ts.
  const balances = useMemo(() => remainingBalances(allocated, used), [allocated, used]);//This calculates the remaining balance using the allocated and used amounts.
  const totalLeaves = useMemo(
    () => balances.casual + balances.sick + balances.earned,
    [balances]//This adds all the remaining leave types.
  );
  return { balances, allocated, used, totalLeaves };
}

//useLeaveBalance.ts — calculates remaining leaves(custom hook)