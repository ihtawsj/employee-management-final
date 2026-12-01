module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'jsdom',
  testMatch: ['**/?(*.)+(spec|test).ts?(x)'],
  setupFilesAfterEnv: ['<rootDir>/src/test/setup.ts'],
  moduleNameMapper: { '\\.(css)$': '<rootDir>/src/test/styleMock.cjs' },
  transform: { '^.+\\.(ts|tsx)$': ['ts-jest', { tsconfig: { module: 'CommonJS', jsx: 'react-jsx' } }] }
};
