# Employee Leave Management System

React + TypeScript demo project for the assignment. It includes Employee and Manager roles, leave application/history, balance cards, cancellation, approvals/rejections, search/status filtering, Redux Toolkit, Redux-Saga, two custom hooks, memoization, validation, and Jest/React Testing Library tests.

## Run
1. Install Node.js (LTS).
2. Extract this folder and open it in VS Code.
3. In the terminal, run:
   ```bash
   npm install
   npm run dev
   ```
4. Open the Vite URL printed in the terminal.

## Tests
```bash
npm test
npm run test:coverage
```

## Demo roles
Use the role toggle in the header to switch between Employee and Manager. This is intentionally a mock role selector, not production authentication.

## Notes
Data is held in Redux and seeded with demo requests. The service uses a small simulated delay; no backend/database is required. Refreshing resets data to the demo seed. See `src/features/leave/leaveSaga.ts` and `src/services/leaveService.ts` for the asynchronous flow.
