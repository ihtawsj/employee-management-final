import { useMemo } from 'react';
import { useAppSelector } from '../app/hooks';
import { remainingBalances, usedBalances } from '../utils/leaveMath';

const empty = { casual: 0, sick: 0, earned: 0 };

export function useLeaveBalance(employeeId?: string) {
  const user = useAppSelector((s) => s.auth);
  const all = useAppSelector((s) => s.leave.balances);
  const requests = useAppSelector((s) => s.leave.requests);
  const id = employeeId ?? user.id;
  const allocated = all[id] ?? empty;
  const used = useMemo(() => usedBalances(requests, id), [requests, id]);
  const balances = useMemo(() => remainingBalances(allocated, used), [allocated, used]);
  const totalLeaves = useMemo(
    () => balances.casual + balances.sick + balances.earned,
    [balances]
  );
  return { balances, allocated, used, totalLeaves };
}
