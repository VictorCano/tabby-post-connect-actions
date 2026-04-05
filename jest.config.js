module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/test'],
  testMatch: ['**/*.spec.ts'],
  collectCoverageFrom: ['src/**/*.ts', '!src/index.ts'],
  moduleNameMapper: {
    '^tabby-core$': '<rootDir>/test/__mocks__/tabby-core',
    '^tabby-terminal$': '<rootDir>/test/__mocks__/tabby-terminal',
    '^@angular/core$': '<rootDir>/test/__mocks__/@angular/core',
    '^@angular/common$': '<rootDir>/test/__mocks__/@angular/common',
  },
};
