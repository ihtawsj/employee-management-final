import { useAppSelector } from '../app/hooks';
export function usePermissions() {
    const role = useAppSelector((s) => s.auth.role);
  
    return {
      canApplyLeave: role === 'EMPLOYEE',
      canApproveLeave: role === 'MANAGER',
      canCancelLeave: role === 'EMPLOYEE',
      isManager: role === 'MANAGER'
    };
  }


//This hook checks whether the current user is an employee or a manager.